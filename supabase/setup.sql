-- Go-Trips: tablas y reglas de seguridad. Pegar todo en Supabase → SQL Editor → Run.

-- Viajes de cada usuario (cada fila es un viaje completo)
create table if not exists public.trips (
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  id text not null,
  data jsonb not null,
  updated_at timestamptz not null default now(),
  deleted boolean not null default false,
  primary key (user_id, id)
);
alter table public.trips enable row level security;
-- Permisos para la app (los proyectos nuevos de Supabase no los dan solos)
grant usage on schema public to authenticated;
grant select, insert, update, delete on public.trips to authenticated;
drop policy if exists "Cada usuario ve y edita solo sus viajes" on public.trips;
create policy "Cada usuario ve y edita solo sus viajes" on public.trips
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- Fotos (privadas): cada usuario guarda en su propia carpeta
insert into storage.buckets (id, name, public) values ('photos', 'photos', false)
  on conflict (id) do nothing;
drop policy if exists "Fotos propias: ver" on storage.objects;
drop policy if exists "Fotos propias: subir" on storage.objects;
drop policy if exists "Fotos propias: cambiar" on storage.objects;
drop policy if exists "Fotos propias: borrar" on storage.objects;
create policy "Fotos propias: ver" on storage.objects for select to authenticated
  using (bucket_id = 'photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "Fotos propias: subir" on storage.objects for insert to authenticated
  with check (bucket_id = 'photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "Fotos propias: cambiar" on storage.objects for update to authenticated
  using (bucket_id = 'photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "Fotos propias: borrar" on storage.objects for delete to authenticated
  using (bucket_id = 'photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
