-- Sign-in hand-off (run once, after schema.sql).
-- The device that asked for the sign-in link (e.g. the app installed on a phone)
-- gets the session even when the email link opens in another browser
-- (Safari instead of the installed app, the Gmail app, another device).
create table if not exists private.sign_in_handoff (
  pair_hash     text primary key,
  user_id       uuid not null references auth.users (id) on delete cascade,
  refresh_token text not null,
  created_at    timestamptz not null default now()
);
revoke all on private.sign_in_handoff from public, anon, authenticated;

-- called by the page the link opened (signed in): keeps the token for 10 minutes
create or replace function public.put_sign_in_handoff(pair text, refresh text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  if char_length(pair) < 32 or char_length(pair) > 100 or char_length(refresh) > 200 then raise exception 'bad input'; end if;
  delete from private.sign_in_handoff where created_at < now() - interval '10 minutes';
  insert into private.sign_in_handoff (pair_hash, user_id, refresh_token)
  values (encode(sha256(convert_to(pair, 'UTF8')), 'hex'), auth.uid(), refresh)
  on conflict (pair_hash) do update set refresh_token = excluded.refresh_token, user_id = excluded.user_id, created_at = now();
end;
$$;
revoke all on function public.put_sign_in_handoff(text, text) from public, anon;
grant execute on function public.put_sign_in_handoff(text, text) to authenticated;

-- called by the device that asked for the link: returns the token once, then deletes it
create or replace function public.claim_sign_in_handoff(pair text)
returns text language plpgsql security definer set search_path = '' as $$
declare t text;
begin
  if char_length(pair) < 32 or char_length(pair) > 100 then return null; end if;
  delete from private.sign_in_handoff
   where pair_hash = encode(sha256(convert_to(pair, 'UTF8')), 'hex') and created_at > now() - interval '10 minutes'
  returning refresh_token into t;
  return t;
end;
$$;
revoke all on function public.claim_sign_in_handoff(text) from public;
grant execute on function public.claim_sign_in_handoff(text) to anon, authenticated;
