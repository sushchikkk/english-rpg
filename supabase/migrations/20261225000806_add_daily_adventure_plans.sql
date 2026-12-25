create table public.rpg_daily_plans (
  user_id uuid not null references auth.users(id) on delete cascade,
  day date not null,
  minutes smallint not null check (minutes in (5,10,15,20,30,45,60,90,120,180)),
  checked text[] not null default '{}' check (
    cardinality(checked) <= 64
    and coalesce(array_ndims(checked), 1) = 1
    and array_position(checked, null) is null
    and length(array_to_string(checked, ',')) <= 5200
  ),
  note text not null default '' check (char_length(note) <= 800),
  revision integer not null default 1 check (revision >= 1),
  primary key (user_id, day)
);

alter table public.rpg_daily_plans enable row level security;
revoke all on public.rpg_daily_plans from public, anon, authenticated;
grant select, insert on public.rpg_daily_plans to authenticated;
grant update (minutes, checked, note, revision) on public.rpg_daily_plans to authenticated;

create policy daily_plans_read_own on public.rpg_daily_plans
  for select to authenticated using ((select auth.uid()) = user_id);
create policy daily_plans_insert_own on public.rpg_daily_plans
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy daily_plans_update_own on public.rpg_daily_plans
  for update to authenticated using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
