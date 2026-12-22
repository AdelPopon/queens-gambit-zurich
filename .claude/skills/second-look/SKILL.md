---
name: second-look
description: "An independent review of a finished change by a reviewer that did not write it, before it is merged. Use when Adela asks for it (\"review this\", \"check your own work\"), or once after a large change to accounts, database, saved progress, registration or prices. Not for texts, small visual touches or small fixes: a second reviewer uses extra credits."
---

# Second look

Whoever built something reads it the way they meant it, not the way it is. So the builder never approves their own build. This skill gets a fresh pair of eyes on the change.

One reviewer, one round. Findings that were fixed are re-checked by the builder with the matching test, not by a new reviewer.

## How to run it

1. **Use a fresh reviewer.** If the client can start a sub-agent, start one that does not share this conversation. If it cannot, do the review yourself after writing down the brief and reading only what it names, and say so in the report.
2. **The brief carries the goal, not the story.** Give the reviewer:
   - Adela's request in her own words;
   - the claims, if they were written;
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

Every finding gets one of three answers, named in the report: fixed (and re-checked), not a problem (with the reason), or later (with the reason). Where the reviewer and the builder disagree on something a visitor would notice, show both views to Adela. Never drop a finding silently.
