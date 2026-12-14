-- Go-Trips: cuenta cuántas consultas de IA hace cada persona por día (para poner un límite).
-- Pegar en Supabase → SQL Editor → Run.
create table if not exists public.ai_usage (
  user_id uuid not null references auth.users on delete cascade,
  day date not null default current_date,
  n int not null default 0,
  primary key (user_id, day)
);
alter table public.ai_usage enable row level security;
drop policy if exists "Ver mi uso de IA" on public.ai_usage;
create policy "Ver mi uso de IA" on public.ai_usage for select to authenticated using (user_id = (select auth.uid()));
grant select on public.ai_usage to authenticated;

create or replace function public.ai_bump(lim int default 80) returns int
language plpgsql security definer set search_path = '' as $$
declare k int;
begin
  if auth.uid() is null then return 999999; end if;
  insert into public.ai_usage (user_id, day, n) values (auth.uid(), current_date, 1)
    on conflict (user_id, day) do update set n = public.ai_usage.n + 1
    returning n into k;
  return k;
end $$;
revoke execute on function public.ai_bump(int) from public, anon;
grant execute on function public.ai_bump(int) to authenticated;

-- Devuelve una consulta al cupo cuando la IA falló (la app reintenta sola y los intentos fallidos no deben contar).
-- Solo la puede usar la función de IA del servidor (service_role), no los usuarios.
create or replace function public.ai_unbump(uid uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  update public.ai_usage set n = greatest(n - 1, 0) where user_id = uid and day = current_date;
end $$;
revoke execute on function public.ai_unbump(uuid) from public, anon, authenticated;
grant execute on function public.ai_unbump(uuid) to service_role;
