---
name: verify
description: "The gate between \"I changed it\" and \"it is done\": runs the build and the tests, looks at the changed pages, and holds the merge until the GitHub checks are green. Use before telling Adele that anything is done, fixed or ready, before opening or merging a pull request, and after a merge to check the live site."
---

# Verify

`main` is the live site. There is no staging. So every claim of "done" needs proof from this session, and every merge waits for the checks.

## Part 1: before saying done

Run what the change touches. When in doubt, run it all.

| Changed | Run |
|---|---|
| any source of a generated page, `i18n/de.json`, `data/events.js`, `tools/build.py` | `python3 tools/build.py`, then `git status`: the generated files it changed belong in the same commit. Say so if the build also changed pages your change did not touch (event blocks follow the date) |
| any CSS or JS file | the `?v=` stamp in `en/index.html` is bumped, then the build. Stamp not changed: not done |
| exercises or puzzle data | `npm run test:data` |
| anything under `js/puzzles/`, `css/platform.css`, `css/puzzles.css`, `tools/puzzles.html` | `npm run test:data` and `npm run test:e2e` |
| school courses, Kids registration, prices | `node registration/school-courses/test/run-tests.js`, `node registration/kids-chess/test/run-tests.js`, `node tools/test_parent_pricing.js`, `node tools/test_school_pricing.js` |
| anything a visitor can see | pictures at phone, tablet and desktop width, both languages, both themes where they exist (`design-review`), opened and looked at |
| home, Kids, legal pages | no browser tests exist: the pictures and a click through the changed part are the check |

Rules:

- **Proof is from now.** A test run from before the last edit does not count. Run again after the final change.
- **Read the result, do not assume it.** Quote the last lines: how many passed, how many failed. A failed or skipped test is named.
- **A picture counts only if it was opened and looked at.** Say what was seen in it. An element existing in the HTML says nothing about how it looks.
- **A check that cannot run is said out loud.** In a cloud session the browser for the tests often cannot be downloaded: then write "browser tests not run here" and rely on the GitHub check in part 2. Pictures may still work there, since the picture script also tries an installed Chrome. Never replace a missing check with confidence.
- **A failing test is a finding.** Find out whether the code or the test is wrong. Never delete, skip or loosen a test to get to green without telling Adele what the test protected.
- **One test that fails only sometimes** is still a failure: run it three times (`npx playwright test <file> --repeat-each 3`), find out why, and fix the cause or report it.

## Part 2: pull request and merge

1. One branch and one pull request per batch of related work. The description says, in plain language: what a visitor will notice, what was checked and how, what was not checked.
2. **Open the pull request and wait.** Watch the checks until they finish, with whatever this client offers: `gh pr checks --watch`, the client's own GitHub tools, or `gh api repos/<owner>/<repo>/commits/<sha>/check-runs`. If none of them works here, ask Adele to read the result on the pull request page. Puzzle changes take 10 to 17 minutes. Do not merge in the meantime; carry on with the next item on the same branch.
3. **Green: merge. Red: do not merge.** Read the failure, fix it on the branch, wait again.
4. **No check started?** The workflows only run when puzzle or school course files change. Then the local runs from part 1 are the only gate: say so in the pull request.
5. Whoever presses merge, Claude or Adele, does it after the result is known. If Adele asks to merge at once, tell her the checks are still running and what the risk is; the choice is hers.

## Part 3: after the merge

About one minute after the merge, open the changed page on https://queensgambitzurich.ch (not the local copy) and look at it. The address ending `?v=...` on the script and style links shows whether the new version is out. If the live site cannot be reached from here, ask Adele to look, and say so in the report. If the live page is wrong, say so at once and offer to undo that one merge with a revert pull request (GitHub's Revert button, or `git revert -m 1 <merge commit>` on a branch). With Adele's yes, a revert may merge without waiting for the checks. Never reset or force-push `main`. Say first if the bad version may already have written new data into visitors' browsers: a revert does not undo that.

## The report

End every piece of work with this, in plain language:

```
Changed: what a visitor will notice, per page.
Proven: build clean; data tests 21 passed; browser tests 1311 passed; pictures of /en/puzzles/ and /aufgaben/ at phone and desktop, light and dark, looked at.
Not checked: <anything skipped, and why>.
Open: <claims or backlog items still open>.
Files: <list, last>.
```

If "Proven" is empty, the work is not done, and the report says "not verified".
