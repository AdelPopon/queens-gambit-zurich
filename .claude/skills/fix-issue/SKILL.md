---
name: fix-issue
description: "Handles a reported fault the careful way: see it first, find the cause, find the same fault elsewhere, fix it once, add a test, prove it. Use when Adela reports something broken, wrong, ugly or \"a small issue\", when a test fails, or when a fix did not hold. Not for the next round of visual changes: that is normal iterative work."
---

# Fix an issue

A small issue fixed at the place it showed up usually comes back somewhere else: in German, in the dark theme, on a phone, in another mode. That is what makes small issues feel endless. This skill fixes the cause once.

## Steps

1. **Take it in.** A small text or visual fix goes straight through the quick lane in `CLAUDE.md`. When several issues come in one message, keep track of all of them; group those with the same cause only if that makes the work simpler. Never ask Adela to collect issues first.

2. **See it.** Reproduce before reading any code:
   - a visible fault: take pictures of the page (`node .claude/skills/design-review/shots.js <path>`) or open it in a browser at the width and theme reported, and look for errors in the console;
   - a behaviour fault: do the clicks, or write the failing steps as a browser test in `tests/e2e/` and watch it fail;
   - a data fault: run `npm run test:data` or `python3 tools/build.py`.
   If it cannot be reproduced, say so and ask Adela for the device, browser, language and a screenshot. Never fix a fault that was not seen: that is a guess.

3. **Find the cause, not the spot.** Ask "why" until the answer is a rule that was broken, not a line that was wrong. For example: "the panel is cut off on phones" → why → "its height is fixed in pixels" → why → "every panel sets its own height instead of using the shared one". The fix belongs at the last answer.

4. **Find the siblings.** Search the code for other places with the same cause, where it can plausibly reach: the other language (`aufgaben/` and `en/puzzles/` come from one source, but texts inside the scripts exist twice), the other theme (`html[data-pz-theme="dark"]`), the three modes (Puzzles, Learning Path, Class Mode), phone, tablet and desktop, with and without an account. Fix the same fault there in the same change. A different fault found on the way is one line in the report, not a change.

5. **Fix once, upstream.** Prefer the one change in the shared place over five patches downstream. Edit sources, never generated pages (see the table in `CLAUDE.md`), bump the `?v=` stamp for a CSS or JS change, then run `python3 tools/build.py`.

6. **Pin it with a test** when behaviour, data or logic was wrong; a text or a small visual touch needs none. If a browser test or a data test can catch this fault, add it, and confirm it fails without the fix and passes with it. For the home, Kids and legal pages, which have no browser tests, the before and after pictures are the proof.

7. **Prove it**: the checks in `verify` that belong to this change, no more.

## Stop rules

- **Second time lucky is the limit.** If a fix for the same fault has failed twice, stop patching. Say so to Adela, go back to step 3, and consider whether the design itself is the cause. If it is, tell her what you would change and why.
- **A fix that needs a test loosened is not a fix.** Change a test only when what it expects is truly out of date, and say that in the report.
- **A fix that grows** (more than a few files, or touches saved data, accounts, prices or registration) moves to the structural lane: a short list of claims (`ideal-state`) and green checks before the merge.
- **Fix what was reported.** Do not turn one report into a tour of the site.
