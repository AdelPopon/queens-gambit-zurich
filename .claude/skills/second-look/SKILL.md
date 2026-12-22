---
name: second-look
description: "An independent review of a finished change by a reviewer that did not write it, before it is merged. Use after a large change, after any change to saved progress, accounts, sync, registration, prices, legal or privacy text, or the Supabase setup, and when Adele asks \"are you sure\", \"review this\" or \"check your own work\"."
---

# Second look

Whoever built something reads it the way they meant it, not the way it is. So the builder never approves their own build. This skill gets a fresh pair of eyes on the change.

## How to run it

1. **Use a fresh reviewer.** If the client can start a sub-agent, start one that does not share this conversation. If it cannot, ask Adele to open a new session and paste the brief, or, as a last resort, do the review yourself after writing down the brief and reading only what it names.
2. **The brief carries the goal, not the story.** Give the reviewer:
   - Adele's request in her own words;
   - the claims from the `docs/work/` file, if one exists;
   - how to see the change (`git fetch origin`, then `git diff origin/main...HEAD`);
   - how to run things (`CLAUDE.md`, section Commands);
   - the questions below.
   Do not tell the reviewer what you did, why it is right, or what result to expect. A reviewer told what a pass looks like finds a pass.
3. **The reviewer only reads and runs.** It changes no file.

## What the reviewer checks

- Does the change do what was asked, all of it, and nothing that was not asked?
- For each claim: is the proof real? Run the command again, open the picture, try to make the claim fail.
- What breaks for someone who already uses the site: progress saved in the browser (`qgz-pz-*` keys), an installed app with an old offline copy, an old shared link (`?p=<id>`), an account that last synced a week ago?
- The other language, the other theme, a phone, no account, slow or no network.
- Was a generated file edited by hand? Was a test removed, skipped or loosened?
- Anything secret or personal in the diff? This repository is public.
- For registration, prices, legal text: do page, confirmation email, Sheet and tests still say the same thing?
- What is the worst thing that could happen when this goes live, and how would anyone notice?

## What comes back

A list of findings, worst first. Each one: what is wrong, where, how it was seen (the command or the steps), and how sure the reviewer is. "Looks good" with nothing run is not a review.

## What to do with it

Every finding gets one of three answers, written into the work file under Decisions: fixed (and re-checked), not a problem (with the reason), or later (added to `docs/work/backlog.md`). Where the reviewer and the builder disagree, show both views to Adele. Never drop a finding silently.
