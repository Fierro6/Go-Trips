-- Go-Trips: viajes compartidos con compañeros y link para la familia.
-- Pegar todo en Supabase → SQL Editor → Run (se puede correr más de una vez).

-- La fecha de cada viaje la pone el servidor (así no importa la hora de cada teléfono)
create or replace function public.touch_updated() returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at = now(); return new; end $$;
drop trigger if exists trips_touch on public.trips;
create trigger trips_touch before insert or update on public.trips for each row execute function public.touch_updated();

-- Compañeros de cada viaje
create table if not exists public.trip_members (
  trip_owner uuid not null references auth.users on delete cascade,
  trip_id text not null,
  member_id uuid not null default auth.uid() references auth.users on delete cascade,
  member_email text,
  owner_email text,
  joined_at timestamptz not null default now(),
  primary key (trip_owner, trip_id, member_id)
);
alter table public.trip_members enable row level security;

create or replace function public.is_trip_member(o uuid, t text) returns boolean
language sql security definer stable set search_path = '' as $$
  select exists (select 1 from public.trip_members m
    where m.trip_owner = o and m.trip_id = t and m.member_id = (select auth.uid()));
$$;

drop policy if exists "Ver compañeros" on public.trip_members;
create policy "Ver compañeros" on public.trip_members for select to authenticated
  using (trip_owner = (select auth.uid()) or public.is_trip_member(trip_owner, trip_id));
drop policy if exists "Quitar o salir" on public.trip_members;
create policy "Quitar o salir" on public.trip_members for delete to authenticated
  using (trip_owner = (select auth.uid()) or member_id = (select auth.uid()));
grant select, delete on public.trip_members to authenticated;

-- Invitaciones con código (las crea quien armó el viaje)
create table if not exists public.trip_invites (
  code text primary key,
  trip_owner uuid not null default auth.uid() references auth.users on delete cascade,
  trip_id text not null,
  created_at timestamptz not null default now()
);
alter table public.trip_invites enable row level security;
drop policy if exists "Mis invitaciones" on public.trip_invites;
create policy "Mis invitaciones" on public.trip_invites for all to authenticated
  using (trip_owner = (select auth.uid())) with check (trip_owner = (select auth.uid()));
grant select, insert, delete on public.trip_invites to authenticated;

create or replace function public.join_trip(c text) returns table (trip_owner uuid, trip_id text)
language plpgsql security definer set search_path = '' as $$
#variable_conflict use_column
declare inv public.trip_invites;
begin
  select * into inv from public.trip_invites i
    where i.code = upper(regexp_replace(c, '[^A-Za-z0-9]', '', 'g')) and i.created_at > now() - interval '14 days';
  if not found then raise exception 'codigo invalido'; end if;
  if inv.trip_owner = auth.uid() then raise exception 'viaje propio'; end if;
  insert into public.trip_members (trip_owner, trip_id, member_id, member_email, owner_email)
    values (inv.trip_owner, inv.trip_id, auth.uid(),
      (select email from auth.users where id = auth.uid()),
      (select email from auth.users where id = inv.trip_owner))
    on conflict do nothing;
  return query select inv.trip_owner, inv.trip_id;
end $$;
revoke execute on function public.join_trip(text) from public, anon;
grant execute on function public.join_trip(text) to authenticated;

-- Los compañeros ven y editan el viaje compartido
drop policy if exists "Compañeros ven el viaje" on public.trips;
create policy "Compañeros ven el viaje" on public.trips for select to authenticated
  using (public.is_trip_member(user_id, id));
drop policy if exists "Compañeros editan el viaje" on public.trips;
create policy "Compañeros editan el viaje" on public.trips for update to authenticated
  using (public.is_trip_member(user_id, id)) with check (public.is_trip_member(user_id, id));

-- Fotos: cada uno ve las suyas y las de sus compañeros de viaje
create or replace function public.can_see_photos(folder text) returns boolean
language sql security definer stable set search_path = '' as $$
  select folder = (select auth.uid())::text or exists (
    select 1 from public.trip_members a where
      (a.trip_owner::text = folder and a.member_id = (select auth.uid()))
      or (a.member_id::text = folder and a.trip_owner = (select auth.uid()))
      or (a.member_id::text = folder and exists (select 1 from public.trip_members b
            where b.trip_owner = a.trip_owner and b.trip_id = a.trip_id and b.member_id = (select auth.uid()))));
$$;
drop policy if exists "Fotos propias: ver" on storage.objects;
drop policy if exists "Fotos: propias y de compañeros" on storage.objects;
create policy "Fotos: propias y de compañeros" on storage.objects for select to authenticated
  using (bucket_id = 'photos' and public.can_see_photos((storage.foldername(name))[1]));

-- Link de solo lectura para la familia (guarda solo el itinerario, sin gastos ni reservas)
create table if not exists public.trip_links (
  token text primary key,
  trip_owner uuid not null default auth.uid() references auth.users on delete cascade,
  trip_id text not null,
  data jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.trip_links enable row level security;
drop policy if exists "Links: el dueño" on public.trip_links;
create policy "Links: el dueño" on public.trip_links for all to authenticated
  using (trip_owner = (select auth.uid())) with check (trip_owner = (select auth.uid()));
drop policy if exists "Links: los compañeros ven" on public.trip_links;
create policy "Links: los compañeros ven" on public.trip_links for select to authenticated
  using (public.is_trip_member(trip_owner, trip_id));
drop policy if exists "Links: los compañeros actualizan" on public.trip_links;
create policy "Links: los compañeros actualizan" on public.trip_links for update to authenticated
  using (public.is_trip_member(trip_owner, trip_id)) with check (public.is_trip_member(trip_owner, trip_id));
grant select, insert, update, delete on public.trip_links to authenticated;
drop trigger if exists links_touch on public.trip_links;
create trigger links_touch before update on public.trip_links for each row execute function public.touch_updated();

create or replace function public.get_trip_link(tk text) returns jsonb
language sql security definer stable set search_path = '' as $$
  select jsonb_build_object('data', l.data, 'updated_at', l.updated_at) from public.trip_links l where l.token = tk;
$$;
grant usage on schema public to anon;
grant execute on function public.get_trip_link(text) to anon, authenticated;
