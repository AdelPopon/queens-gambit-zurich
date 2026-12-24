# Supabase: optional accounts for the Chess Puzzles

Hosting stays on GitHub Pages. Without an account everything works as before
(progress in the browser, localStorage). With an account (sign-in link by email,
no password) the learning data is also saved in Supabase and synced between devices.
Teaching content stays in this repository; Supabase holds only each person's data.

## What you do once (about 10 minutes)

1. supabase.com → sign in → **New project** (Free plan), name `qgz-puzzles`,
   region in the EU (the project `qgz-learning-platform` runs in **West EU, Ireland**), choose a database password and keep it safe.
2. **SQL Editor** → New query → paste `schema.sql` from this folder → **Run**.
3. **Authentication → Sign In / Providers → Email**: enabled. Leave "Confirm email" on.
4. **Authentication → URL Configuration**:
   Site URL `https://queensgambitzurich.ch`, Redirect URLs
   `https://queensgambitzurich.ch/aufgaben/**` and `https://queensgambitzurich.ch/en/puzzles/**`.
5. **Project Settings → API**: copy the **Project URL** and the **anon public** key
   (never the `service_role` key) and send them to Claude, or put them into
   `data/config.js` → `supabase: { url: "...", anonKey: "..." }`. The account
   button appears on the puzzle page as soon as they are set.

Optional: Authentication → Emails → edit the "Magic Link" text (EN/DE).
**Before accounts are offered to many people:** Supabase's own mail service sends only 2 emails per
hour for the whole project; after that nobody can sign in until the hour is over (seen on
24.12.2026). Connect a mail service under Authentication → Emails → SMTP Settings, for example
Resend (host `smtp.resend.com`, port 465, user `resend`, password = the Resend API key, sender on a
domain verified there). The limit is then 30 emails per hour and can be raised under Authentication →
Rate Limits. Then set `accountInvite: true` in `data/config.js`: the Learning Path offers an account
once, after the first completed unit. The key is entered in Supabase only, never in this repository.

## Security

- Row Level Security: each signed-in person reads and writes only their own row;
  people without an account cannot read the table at all.
- Only the public anon key is in the website. The service_role key and the
  database password never go into the repository.
- Stored per person: email (for the sign-in link) and the learning data
  (progress, results for Review & Practice, skills, settings). No name, no tracking.
- "Delete account and data" on the puzzle page removes the login and the data row.
- Privacy policy: section "Chess puzzles" in /datenschutz/ and /en/privacy/.
  Children under 16 are asked to create an account only with a parent's consent.

## Free plan limits

500 MB database (one row per person, a few KB each), 50,000 monthly active users,
a limited number of auth emails per hour. **A free project is paused after one
week without activity**: open the dashboard and press "Restore" if that happens.
While paused, the puzzle page keeps working from the browser copy and syncs again later.
The free plan has no downloadable automatic backups: use the weekly backup below.

## Weekly backup (manual)

On your Mac, once a week:

```sh
sh tools/supabase/backup.sh
```

It asks for the connection string (dashboard → **Connect** → Session pooler; it
contains the database password) and writes to `~/QGZ-Backups/supabase-YYYY-MM-DD/`:
`schema.sql` (tables, policies, function), `data.sql` (all progress rows) and
`users.csv` (account ids and emails). Keep the folder on your computer or a private
drive; never put it in this repository (it is public). Delete backups older than
3 months (the privacy policy says so).

### Restore

1. In a new or empty project run `schema.sql` from this folder (or the backup's `schema.sql`).
2. Accounts cannot be copied with their logins: Supabase does not allow inserting
   into `auth.users` from a dump in a supported way. People sign in again with the
   same email (a new sign-in link creates the account again).
3. Restore the data: `psql "<new connection string>" -f data.sql` works directly
   when the project is the same (same user ids). For a new project, each person's
   row has a new id: map old to new ids by email with `users.csv`, e.g.
   `update public.progress set user_id = '<new id>' where user_id = '<old id>';`
   before the people sign in, or let the browser copies sync up again (they merge,
   nothing is lost on a device that still has its data).
4. Settings (URL configuration, email texts) are not in the dump: repeat steps 3-4 above.

## Puzzle reports ("Report puzzle")

Reports from the Puzzles mode go to the table `puzzle_reports` (see
`schema.sql`). Anyone can send one; nobody can read them through the website.
Read them in the dashboard: Table Editor → `puzzle_reports`. Limits against
misuse: 5 reports per sender in 10 minutes, the same puzzle once a day per
sender, 300 a day in total (trigger `puzzle_reports_guard`). Delete reports
once the puzzle is checked, at the latest after 12 months (privacy policy).

## Current project

`qgz-learning-platform` (ref `ihuflifdsrgkaezhmvip`, West EU / Ireland). The
schema in `schema.sql` is applied (migrations `qgz_progress_and_puzzle_reports`
and `puzzle_reports_salted_sender`). `data/config.js` holds only the URL and
the public anon key. In the dashboard, Authentication → URL Configuration:
Site URL `https://queensgambitzurich.ch`, Redirect URLs
`https://queensgambitzurich.ch/aufgaben/**` and
`https://queensgambitzurich.ch/en/puzzles/**`.

## Sign-in on phones and in the installed app (`handoff.sql`, applied 21.12.2026)

The sign-in link remembers which browser asked for it (`qgzpair` in the link).
If the email is opened in another browser (on iPhone the installed app never
receives links, they open in Safari; the Gmail app uses its own browser), that
page hands the session to the waiting device through `put_sign_in_handoff` /
`claim_sign_in_handoff` (one use, 10 minutes, stored in `private`). In the same
browser (desktop) nothing changes.

## Learning Path reports (`reports-path.sql`, applied 21.12.2026)

"Report a problem" in the Learning Path writes to the same table
`puzzle_reports` with `source = 'path'` and `problem` (position, question,
answer, explanation, translation, other). Puzzles reports have `source = 'puzzles'`.

## Email for every new report (`reports-notify.sql`, applied 22.12.2026)

New row in `puzzle_reports` -> trigger with `pg_net` -> Edge Function
`notify-report` (`functions/notify-report/`) -> Resend -> administrator's inbox.
Subject: "QGZ Learning Platform | New Report". Free plans only.

- The report is saved first. If the email fails it stays saved, and the email is
  tried again every 10 minutes with growing pauses (up to 12 tries).
- No duplicates: one row per report in `private.report_notifications`
  (pending, sending, sent, failed), claimed once, plus Resend's idempotency key.
- The email never contains the hashed sender.
- `RESEND_API_KEY`: only in the dashboard, Edge Functions -> Secrets. Never in
  this repository. The secret between database and function is in Vault.
- Sender and recipient: table `private.report_mail_settings` (one row, to be
  filled once after running the SQL). `onboarding@resend.dev` works without a
  domain, but only to the address of the Resend account itself.
- Resend free plan: 100 emails a day, 3,000 a month.

State of the emails (SQL Editor):

```sql
select * from private.report_notifications order by report_id desc;
```
