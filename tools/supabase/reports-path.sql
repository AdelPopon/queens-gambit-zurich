-- Learning Path reports ("Report a problem"), same table as the Puzzles reports.
-- source: puzzles | path. problem: what is wrong (Learning Path only).
alter table public.puzzle_reports
  drop constraint if exists puzzle_reports_kind_check,
  drop constraint if exists puzzle_reports_level_check,
  drop constraint if exists puzzle_reports_solution_check;
alter table public.puzzle_reports
  add column if not exists source text not null default 'puzzles',
  add column if not exists problem text not null default '';
alter table public.puzzle_reports
  drop constraint if exists puzzle_reports_source_check,
  drop constraint if exists puzzle_reports_problem_check,
  drop constraint if exists puzzle_reports_kind_len,
  drop constraint if exists puzzle_reports_level_len,
  drop constraint if exists puzzle_reports_solution_len;
alter table public.puzzle_reports
  add constraint puzzle_reports_source_check check (source in ('puzzles', 'path')),
  add constraint puzzle_reports_problem_check check (problem in ('', 'position', 'question', 'answer', 'explanation', 'translation', 'other')),
  add constraint puzzle_reports_kind_len check (char_length(kind) between 1 and 40),
  add constraint puzzle_reports_level_len check (char_length(level) between 1 and 20),
  add constraint puzzle_reports_solution_len check (char_length(solution) <= 400);
grant insert (source, problem) on public.puzzle_reports to anon, authenticated;
