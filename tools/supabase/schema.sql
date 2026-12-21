-- QGZ Chess Puzzles: optional accounts (Supabase free plan).
-- Run once in the Supabase dashboard: SQL Editor -> New query -> paste -> Run.
-- One row per person with their learning data (progress, results for
-- Review & Practice, skills, settings). Teaching content stays in GitHub.

create table if not exists public.progress (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  data       jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  constraint progress_size check (pg_column_size(data) < 400000)   -- keeps the free plan small
);

-- Row Level Security: each person can read and change only their own row.
alter table public.progress enable row level security;

drop policy if exists "own row: read" on public.progress;
drop policy if exists "own row: insert" on public.progress;
drop policy if exists "own row: update" on public.progress;
drop policy if exists "own row: delete" on public.progress;
create policy "own row: read"   on public.progress for select to authenticated using ((select auth.uid()) = user_id);
create policy "own row: insert" on public.progress for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "own row: update" on public.progress for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "own row: delete" on public.progress for delete to authenticated using ((select auth.uid()) = user_id);

-- Nobody without an account can touch the table.
revoke all on public.progress from anon;
grant select, insert, update, delete on public.progress to authenticated;

-- "Delete account and data" in the puzzle page: removes the person's login;
-- their progress row goes with it (on delete cascade).
create or replace function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'not signed in';
  end if;
  delete from auth.users where id = auth.uid();
end;
$$;
revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
