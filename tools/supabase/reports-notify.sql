-- Email to the administrator for every new row in public.puzzle_reports.
-- insert -> trigger (pg_net) -> Edge Function notify-report -> Resend.
-- The report is always saved first: nothing here can stop or undo it.
create extension if not exists pg_net;
create extension if not exists pg_cron;

-- Sender and recipient. Change them here, no new deployment needed.
create table if not exists private.report_mail_settings (
  one       boolean primary key default true check (one),
  mail_from text not null,
  mail_to   text not null
);
-- One row per report: the primary key is what prevents a second email.
create table if not exists private.report_notifications (
  report_id   bigint primary key references public.puzzle_reports (id) on delete cascade,
  status      text not null default 'pending' check (status in ('pending', 'sending', 'sent', 'failed')),
  attempts    int not null default 0,
  created_at  timestamptz not null default now(),
  claimed_at  timestamptz,
  sent_at     timestamptz,
  provider_id text,
  last_error  text
);
alter table private.report_mail_settings enable row level security;
alter table private.report_notifications enable row level security;
revoke all on private.report_mail_settings, private.report_notifications from public, anon, authenticated;

-- Secret shared by the database and the function: random, only in Vault.
do $$ begin
  if not exists (select 1 from vault.secrets where name = 'report_notifier_secret') then
    perform vault.create_secret(encode(extensions.gen_random_bytes(32), 'hex'), 'report_notifier_secret');
  end if;
end $$;

create or replace function private.call_report_notifier(p_report_id bigint)
returns void language sql security definer set search_path = '' as $$
  select net.http_post(
    url := 'https://ihuflifdsrgkaezhmvip.supabase.co/functions/v1/notify-report',
    body := jsonb_build_object('report_id', p_report_id),
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-report-secret',
      (select decrypted_secret from vault.decrypted_secrets where name = 'report_notifier_secret')),
    timeout_milliseconds := 20000);
$$;
revoke all on function private.call_report_notifier(bigint) from public, anon, authenticated;

create or replace function public.puzzle_reports_notify()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  begin
    insert into private.report_notifications (report_id) values (new.id) on conflict do nothing;
  exception when others then raise warning 'report %: not queued: %', new.id, sqlerrm;
  end;
  begin
    perform private.call_report_notifier(new.id);
  exception when others then raise warning 'report %: notifier not called: %', new.id, sqlerrm;
  end;
  return null;
end;
$$;
revoke all on function public.puzzle_reports_notify() from public, anon, authenticated;
drop trigger if exists puzzle_reports_notify on public.puzzle_reports;
create trigger puzzle_reports_notify after insert on public.puzzle_reports
  for each row execute function public.puzzle_reports_notify();

-- Used by the function (service role only). Claiming is atomic: two calls for
-- the same report cannot both get it. The hashed sender is never handed out.
create or replace function public.claim_report_notification(p_report_id bigint, p_secret text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  res jsonb;
begin
  if p_secret is distinct from (select decrypted_secret from vault.decrypted_secrets where name = 'report_notifier_secret') then
    return null;
  end if;
  update private.report_notifications
     set status = 'sending', attempts = attempts + 1, claimed_at = now()
   where report_id = p_report_id and attempts < 12
     and (status in ('pending', 'failed') or (status = 'sending' and claimed_at < now() - interval '5 minutes'));
  if not found then return null; end if;
  select jsonb_build_object('mail_from', s.mail_from, 'mail_to', s.mail_to, 'report', jsonb_build_object(
      'id', r.id, 'created_at', r.created_at, 'source', r.source, 'puzzle_id', r.puzzle_id, 'kind', r.kind,
      'level', r.level, 'problem', r.problem, 'comment', r.comment, 'fen', r.fen, 'lang', r.lang))
    into res from public.puzzle_reports r cross join private.report_mail_settings s where r.id = p_report_id;
  return res;
end;
$$;
create or replace function public.finish_report_notification(p_report_id bigint, p_ok boolean, p_provider_id text, p_error text)
returns void language sql security definer set search_path = '' as $$
  update private.report_notifications
     set status = case when p_ok then 'sent' else 'failed' end, sent_at = case when p_ok then now() end,
         provider_id = p_provider_id, last_error = p_error
   where report_id = p_report_id and status = 'sending';
$$;
revoke all on function public.claim_report_notification(bigint, text) from public, anon, authenticated;
revoke all on function public.finish_report_notification(bigint, boolean, text, text) from public, anon, authenticated;
grant execute on function public.claim_report_notification(bigint, text) to service_role;
grant execute on function public.finish_report_notification(bigint, boolean, text, text) to service_role;

-- Every 10 minutes: try again what was not sent, with growing pauses (about two days).
create or replace function private.retry_report_notifications()
returns void language sql security definer set search_path = '' as $$
  select private.call_report_notifier(q.report_id) from (
    select report_id from private.report_notifications
     where attempts < 12 and (
           (status = 'pending' and created_at < now() - interval '2 minutes')
        or (status = 'failed'  and claimed_at < now() - attempts * attempts * interval '5 minutes')
        or (status = 'sending' and claimed_at < now() - interval '5 minutes'))
     order by report_id limit 3) q;
$$;
revoke all on function private.retry_report_notifications() from public, anon, authenticated;
select cron.schedule('retry-report-notifications', '*/10 * * * *', 'select private.retry_report_notifications()');
select cron.schedule('clean-cron-log', '15 3 * * *', $$delete from cron.job_run_details where end_time < now() - interval '7 days'$$);
