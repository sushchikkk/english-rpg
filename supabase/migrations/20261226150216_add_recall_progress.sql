create table public.rpg_recall_progress (
  user_id uuid primary key references auth.users(id) on delete cascade,
  outcomes jsonb not null default '{}'::jsonb
    check (jsonb_typeof(outcomes) = 'object' and octet_length(outcomes::text) <= 262144),
  revision integer not null default 1 check (revision >= 1)
);

alter table public.rpg_recall_progress enable row level security;
revoke all on public.rpg_recall_progress from public, anon, authenticated;
grant select, insert on public.rpg_recall_progress to authenticated;
grant update (outcomes, revision) on public.rpg_recall_progress to authenticated;

create policy recall_progress_read_own on public.rpg_recall_progress
  for select to authenticated using ((select auth.uid()) = user_id);
create policy recall_progress_insert_own on public.rpg_recall_progress
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy recall_progress_update_own on public.rpg_recall_progress
  for update to authenticated using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
