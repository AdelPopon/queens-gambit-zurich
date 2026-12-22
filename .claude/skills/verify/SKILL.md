---
name: verify
description: "The gate between \"I changed it\" and \"it is done\": the checks that belong to each kind of change, and when a merge waits for GitHub. Quick lane (texts, small visual touches): a targeted check, then publish. Structural lane (features, teaching content, chess logic, accounts, database, saved progress, forms, prices): the relevant tests green before the merge. Use before a merge and before saying that structural work is done."
---

# Verify

`main` is the live site. There is no staging. So "done" needs proof, in proportion to the change.

## Which lane

- **Quick** (texts, dates, small visual touches): build, look at the changed spot, merge. For a visual touch: one picture at phone and one at desktop width, plus the other language or theme only if the change can reach it. For a text: the built page in both languages, no pictures unless the length changed a lot. Do not wait for the GitHub checks and do not run the full browser tests.
- **Structural** (features, teaching content, chess logic, accounts, database, saved progress, forms, prices): the rows of the table that match, and the merge waits until the checks are green.

## Part 1: before the merge

Run the rows that match the change, not the whole table. In the quick lane, pictures are only those named above.

| Changed | Run |
|---|---|
| any source of a generated page, `i18n/de.json`, `data/events.js`, `tools/build.py` | `python3 tools/build.py`, then `git status`: the generated files it changed belong in the same commit. Say so if the build also changed pages your change did not touch (event blocks follow the date) |
| any CSS or JS file | the `?v=` stamp in `en/index.html` is bumped, then the build. Stamp not changed: not done |
| exercises or puzzle data | `npm run test:data` |
| anything under `js/puzzles/`, `css/platform.css`, `css/puzzles.css`, `tools/puzzles.html` | structural: `npm run test:data` and the test files nearest the change (`npx playwright test tests/e2e/<file>`); GitHub runs the full set on the pull request, so do not run it twice. Quick: no full run |
| school courses, Kids registration, prices | `node registration/school-courses/test/run-tests.js`, `node registration/kids-chess/test/run-tests.js`, `node tools/test_parent_pricing.js`, `node tools/test_school_pricing.js` |
| anything a visitor can see | pictures of the changed screens at the widths, languages and themes the change can reach, opened and looked at |
| home, Kids, legal pages | no browser tests exist: the pictures and a click through the changed part are the check |

Rules:

- **Proof is from now.** A test run from before the last edit does not count. Run again after the final change.
- **Read the result, do not assume it.** Quote the last lines: how many passed, how many failed. A failed or skipped test is named.
- **A picture counts only if it was opened and looked at.** Say what was seen in it. An element existing in the HTML says nothing about how it looks.
- **A check that cannot run is said out loud.** In a cloud session the browser for the tests often cannot be downloaded: then write "browser tests not run here" and rely on the GitHub check in part 2. Pictures may still work there, since the picture script also tries an installed Chrome. Never replace a missing check with confidence, and in the structural lane never merge without the relevant one.
- **A failing test is a finding.** Find out whether the code or the test is wrong. Never delete, skip or loosen a test to get to green without telling Adela what the test protected.
- **One test that fails only sometimes** is still a failure: run it three times (`npx playwright test <file> --repeat-each 3`), find out why, and fix the cause or report it.

## Part 2: pull request and merge

1. One branch and one pull request per request or round of changes; grouping is optional. The description says, in plain language: what a visitor will notice, what was checked and how, what was not checked.
2. **Structural lane: open the pull request and wait.** Watch the checks until they finish, with whatever this client offers: `gh pr checks --watch`, the client's own GitHub tools, or `gh api repos/<owner>/<repo>/commits/<sha>/check-runs`. If none of them works here, ask Adela to read the result on the pull request page. Puzzle changes take 10 to 17 minutes. Do not merge in the meantime, and do not push again without need: each push starts the check from zero. **Quick lane: merge at once**, and read the result if a check started.
3. **Green: merge. Red: do not merge.** Read the failure, fix it on the branch, wait again.
4. **No check started?** The workflows only run when puzzle or school course files change. Then the local runs from part 1 are the only gate: green there, merge. A database change is checked with a read-only query, or with test data in a transaction that is rolled back.
5. Claude merges as soon as the lane allows it, without asking again, unless Adela said not to merge. If she asks to merge structural work before the checks end, tell her the risk in one line; the choice is hers.

## Part 3: after the merge

About one minute after the merge, check that the new version is out. After structural work, also open the changed page on https://queensgambitzurich.ch (not the local copy) and look at it once. The address ending `?v=...` on the script and style links shows whether the new version is out. If the live site cannot be reached from here, say so in the report. If the live page is wrong, say so at once and offer to undo that one merge with a revert pull request (GitHub's Revert button, or `git revert -m 1 <merge commit>` on a branch). With Adela's yes, a revert may merge without waiting for the checks. Never reset or force-push `main`. Say first if the bad version may already have written new data into visitors' browsers: a revert does not undo that.

## The report

End with a short summary in Adela's language, in plain words. A quick change needs one or two sentences. Structural work covers these points:

```
Changed: what a visitor will notice, per page.
Proven: <the checks that ran, with their result>.
Not checked: <anything skipped, and why>.
Open: <what is still open>.
```

If a needed check did not run, the report says "not verified". Then update `00_Stato/Stato_Website.md` if one of its conditions applies (`CLAUDE.md`, Reports and notes).
