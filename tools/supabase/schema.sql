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

-- ---------------------------------------------------------------------------
-- "Report puzzle" (Puzzles mode, Settings menu). Anyone may send a report,
-- with or without an account; only the administrator reads them (Supabase
-- dashboard -> Table Editor -> puzzle_reports). No read policy = no reading
-- through the public key.
create table if not exists public.puzzle_reports (
  id          bigint generated always as identity primary key,
  created_at  timestamptz not null default now(),
  puzzle_id   text not null check (char_length(puzzle_id) between 1 and 40),
  kind        text not null check (kind in ('mate', 'material', 'best', 'defence')),
  level       text not null check (level in ('easy', 'medium', 'hard')),
  fen         text not null check (char_length(fen) between 15 and 100),
  solution    text not null check (char_length(solution) <= 200),
  user_moves  text not null default '' check (char_length(user_moves) <= 400),
  comment     text not null default '' check (char_length(comment) <= 500),
  lang        text not null default 'en' check (lang in ('en', 'de')),
  client_date timestamptz,
  sender      text                      -- hashed network address, only for the limits below
);

alter table public.puzzle_reports enable row level security;
drop policy if exists "anyone: send report" on public.puzzle_reports;
create policy "anyone: send report" on public.puzzle_reports for insert to anon, authenticated with check (true);
revoke all on public.puzzle_reports from anon, authenticated;
grant insert (puzzle_id, kind, level, fen, solution, user_moves, comment, lang, client_date) on public.puzzle_reports to anon, authenticated;

-- Abuse protection: at most 5 reports per sender in 10 minutes, the same
-- puzzle once per sender per day, and 300 reports per day in total.
-- A random value kept outside the public API, so the stored sender cannot be
-- turned back into a network address.
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;
create table if not exists private.report_salt (salt text not null);
insert into private.report_salt (salt) select gen_random_uuid()::text where not exists (select 1 from private.report_salt);

create or replace function public.puzzle_reports_guard()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  ip text := split_part(coalesce((current_setting('request.headers', true)::json ->> 'x-forwarded-for'), ''), ',', 1);
  s text := (select salt from private.report_salt limit 1);
begin
  new.sender := md5(s || ':' || ip);
  new.created_at := now();
  if (select count(*) from public.puzzle_reports where sender = new.sender and created_at > now() - interval '10 minutes') >= 5 then
    raise exception 'too many reports' using errcode = 'P0001';
  end if;
  if exists (select 1 from public.puzzle_reports where sender = new.sender and puzzle_id = new.puzzle_id and created_at > now() - interval '1 day') then
    raise exception 'already reported' using errcode = 'P0001';
  end if;
  if (select count(*) from public.puzzle_reports where created_at > now() - interval '1 day') >= 300 then
    raise exception 'daily limit' using errcode = 'P0001';
  end if;
  return new;
end;
$$;
revoke all on function public.puzzle_reports_guard() from public, anon, authenticated;
drop trigger if exists puzzle_reports_guard on public.puzzle_reports;
create trigger puzzle_reports_guard before insert on public.puzzle_reports for each row execute function public.puzzle_reports_guard();
create index if not exists puzzle_reports_sender on public.puzzle_reports (sender, created_at);
create index if not exists puzzle_reports_created on public.puzzle_reports (created_at);
