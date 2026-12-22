---
name: fix-issue
description: "Handles a reported fault the careful way: see it first, find the cause, find the same fault elsewhere, fix it once, add a test, prove it. Use when Adele reports something broken, wrong, ugly or \"a small issue\", when a test fails, when a fix did not hold, or when the same area has needed several fixes in a row."
---

# Fix an issue

A small issue fixed at the place it showed up usually comes back somewhere else: in German, in the dark theme, on a phone, in another mode. That is what makes small issues feel endless. This skill fixes the cause once.

## Steps

1. **Write it down.** A single tiny fix (one text, one value) needs no entry: fix it by the tiny lane in `CLAUDE.md`. Otherwise add the issue to `docs/work/backlog.md` in Adele's words, with the page, the device and the theme if known. When several come in at once, write them all down before touching any. Then group those that look like one cause.

2. **See it.** Reproduce before reading any code:
   - a visible fault: take pictures of the page (`node .claude/skills/design-review/shots.js <path>`) or open it in a browser at the width and theme reported, and look for errors in the console;
   - a behaviour fault: do the clicks, or write the failing steps as a browser test in `tests/e2e/` and watch it fail;
   - a data fault: run `npm run test:data` or `python3 tools/build.py`.
   If it cannot be reproduced, say so and ask Adele for the device, browser, language and a screenshot. Never fix a fault that was not seen: that is a guess.

3. **Find the cause, not the spot.** Ask "why" until the answer is a rule that was broken, not a line that was wrong. For example: "the panel is cut off on phones" → why → "its height is fixed in pixels" → why → "every panel sets its own height instead of using the shared one". The fix belongs at the last answer.

4. **Find the siblings.** Search the code for every other place with the same cause, and list them: the other language (`aufgaben/` and `en/puzzles/` come from one source, but texts inside the scripts exist twice), the other theme (`html[data-pz-theme="dark"]`), the three modes (Puzzles, Learning Path, Class Mode), phone, tablet and desktop, with and without an account. Fix them in the same change or note each one in the backlog.

5. **Fix once, upstream.** Prefer the one change in the shared place over five patches downstream. Edit sources, never generated pages (see the table in `CLAUDE.md`), bump the `?v=` stamp for a CSS or JS change, then run `python3 tools/build.py`.

6. **Pin it with a test.** If a browser test or a data test can catch this fault, add it, and confirm it fails without the fix and passes with it. For the home, Kids and legal pages, which have no browser tests, the before and after pictures are the proof.

7. **Prove it** with the `verify` skill, and tick the item in the backlog with one line of proof.

## Stop rules

- **Second time lucky is the limit.** If a fix for the same fault has failed twice, stop patching. Say so to Adele, go back to step 3, and consider whether the design itself is the cause (`brainstorm`).
- **A fix that needs a test loosened is not a fix.** Change a test only when what it expects is truly out of date, and say that in the report.
- **A fix that grows** (more than a few files, or touches saved data, accounts, prices or registration) becomes planned work: write the claims with `ideal-state` first.
- **Not everything must be fixed today.** Offer Adele the choice: fix now, batch with related items, or leave in the backlog. The site being live with a known small flaw is normal.

## Backlog shape

```
# Backlog
## Open
- [ ] 2026-12-22 Account panel cut off at the bottom on iPhone (EN, light). Seen: yes. Group: panel heights.
## Done
- [x] 2026-12-22 Report text hidden behind keyboard. Cause: fixed panel height. Proof: test "report keeps text in view", pictures.
```
