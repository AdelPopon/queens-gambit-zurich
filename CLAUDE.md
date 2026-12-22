# Queen's Gambit Zürich: how Claude works here

Claude Code reads this file at the start of every session in this repository. It holds what must not be learned again each time: where things live, how to check them, and the rules of work. Adele owns it. Change any line that does not fit, and add a line whenever Claude makes the same mistake twice.

## The project

The website of Queen's Gambit Zürich, a chess club for women, and of QGZ Kids. Plain HTML, CSS and JavaScript on GitHub Pages. Every merge to `main` is live at https://queensgambitzurich.ch about one minute later. There is no staging site, so `main` is production. The repository root is the site: every committed file can be opened on the live domain.

Parts: the home page, the legal pages, event and Kids registration (Google Apps Script and Sheets), the school course pages and price calculators, and Chess Puzzles (free training, Learning Path, Class Mode, optional accounts on Supabase).

Adele decides what the site says and how it looks. She is the owner, not a programmer: talk to her in plain language, in the language she writes in, name pages and buttons the way a visitor sees them, and keep file names for the end of a report.

## What to edit and what is generated

Never edit a generated file by hand. Edit the source, then run `python3 tools/build.py`.

| To change | Edit | Generated from it |
|---|---|---|
| Home page text | `en/index.html` (English is the source) | `index.html` (German) |
| German wording | `i18n/de.json` (key is the English text; Swiss spelling, ss and never ß) | every German page |
| Short labels made by JavaScript | `js/i18n.js`, and the EN/DE texts inside `js/puzzles/*.js` | |
| Home page code and look | `js/site.js`, `js/hero-board.js`, `css/site.css`, `css/glass.css`, `css/features.css` | |
| **Any CSS or JS change** | bump the stamp `?v=YYYYMMDD-HHMM` in `en/index.html` (every occurrence, one value) | all pages and both `sw.js`: without it visitors and the installed app keep the old files |
| Links, contact, endpoints | `data/config.js` | |
| Events | `data/events.js` | event blocks in the pages, `sitemap.xml` |
| Legal texts | inside `tools/build.py` | `impressum/`, `datenschutz/`, `en/impressum/`, `en/privacy/` |
| Kids and school pages | `tools/kids_*.html`, `tools/school_course.html` | `kids/`, `en/kids/` |
| Puzzle page | `tools/puzzles.html` | `aufgaben/`, `en/puzzles/`, their `sw.js` and manifest |
| Puzzle editor | `tools/puzzle_editor_src.html` | `tools/puzzle-editor.html` |
| Teaching exercises | `tools/puzzle-gen/content/` (see its README), then `npm run puzzles:build` | `data/puzzles.json` |
| Training puzzles | `tools/training-puzzles/` (see its README) | `data/training-puzzles.json` |
| Puzzle code and styles | `js/puzzles/*.js`, `css/platform.css`, `css/puzzles.css` | |
| Registration backends | the `Code.gs` files under `registration/` (deployed by hand in Google, see each README) | |
| Accounts and reports | `tools/supabase/` (SQL is run by hand in Supabase, see its README) | |

The stamp touches about twenty generated files, so two branches always conflict there. On a conflict in a generated file, never resolve it by hand: take either side, run the build again, commit the result.

More detail: `README.md` (site), `PUZZLES.md` (puzzles and data format), the README in each `tools/` and `registration/` folder. Where a README and the code disagree, the code is right: say so and offer to fix the README.

## Commands

```sh
python3 tools/build.py        # rebuild generated pages; stops on a missing German text or a bad puzzle
npm run puzzles:build         # rebuild data/puzzles.json from tools/puzzle-gen, then the pages (puzzles:check only compares)
npm run test:data             # every exercise checked: texts, legal moves, solutions (seconds)
npm run test:e2e              # browser tests of the puzzle pages (about 3 minutes; needs: npm ci, npx playwright install chromium)
npx playwright test tests/e2e/platform.spec.js   # one test file while working
node registration/school-courses/test/run-tests.js && node tools/test_parent_pricing.js   # school courses and prices
node registration/kids-chess/test/run-tests.js   # Kids workshop registration
node tools/test_school_pricing.js                # school price calculator
python3 -m http.server 8000   # local preview at http://localhost:8000
node .claude/skills/design-review/shots.js "/en/puzzles/?mode=path"   # pictures of a page: phone, tablet, desktop
```

The browser tests cover the puzzle pages only. The home page, the Kids pages and the legal pages have no browser test: for those, pictures looked at by Claude are the check (skill `design-review`).

## Size the work first

- **Tiny** (one text, one value, one page): fix, build, one phone picture of that page in both languages, report. No backlog entry, no claims file.
- **Normal**: the rules below.
- **Large** (a new screen, saved progress, accounts, prices, registration, legal text): claims first (`ideal-state`), and a `second-look` before the merge.

## Rules of work

These exist because small issues never end when work goes straight from an idea to `main`.

1. **One branch, one pull request, one wait.** The GitHub checks for puzzle changes take 10 to 17 minutes, and `main` is live. So the work of a session is collected on one branch and merged once, after the checks are green. Never merge before the checks finish, and never on red. While they run, carry on with the next item on the same branch, or stop; do not open a second branch beside it. Before opening the pull request, run the test file nearest the change locally, so the long check is a confirmation and not a first try. A pull request that starts no check (the workflows only watch puzzle and school course files) needs the local runs instead.
2. **Collect, then batch.** When Adele reports several small things, put them all in `docs/work/backlog.md` first, group the ones with the same cause, and fix a group together. One pull request per pixel is how a day disappears.
3. **Done is written down before building.** For normal and large work, write the claims first (skill `ideal-state`): short statements that a test, a command or a picture can prove wrong. Show them to Adele in plain words. If the request is vague, ask before building: up to three questions for a small change, the full `grill-me` interview for a new feature.
4. **Reproduce before fixing.** Open the page or run the command and see the fault before reading code (skill `fix-issue`). Then look for the same fault in sibling places: the other language, the other theme, the other modes, phone width.
5. **Prove before saying done.** Run the build and the tests, and look at pictures of the changed page (skill `verify`). "Should work" is not a report. If a check could not run, say which one and why, and call the work unverified. A failing test is a finding: fix the cause, never loosen the test just to pass.
6. **Report honestly.** Each report says what changed, what was proven and how, what was not checked, and what is still open. Bad news goes first.
7. **Know when to stop.** If the same thing has been fixed twice and is still wrong, stop patching: find the cause (skill `fix-issue`) or step back and rethink the design (skill `brainstorm`). At the end of a session, write the state to `docs/work/now.md` so the next session starts from there, not from memory.
8. **Ask before anything that cannot be taken back**: deleting data or files, changing a Supabase table, changing prices or legal text, sending real registrations or emails. Tests use the mock backends in `registration/*/test/`, never the live Sheets. Never reset or force-push `main`.

## Skills

Skills live in `.claude/skills/`. Claude loads one when the work calls for it; Adele can also name one ("use grill-me on this idea").

| Skill | When |
|---|---|
| `grill-me` | an idea is still fuzzy: questions first, one at a time |
| `brainstorm` | options are wanted before choosing: names, layouts, features |
| `ideal-state` | before building: write what done means as checkable claims |
| `fix-issue` | something is broken or looks wrong |
| `design-review` | a change a visitor can see |
| `verify` | before saying "done", and before every merge |
| `second-look` | after a large or risky change: a fresh reviewer that did not write it |

## House rules for content

- English and German always change together. German uses Swiss spelling and the informal "du"; the Kids and school pages for parents and schools use "Sie".
- No secrets in this repository: it is public. The Supabase anon key and the Apps Script web app addresses are public by design; a `service_role` key, a database password or an email service key is never committed.
- Children: no photos, no names, no personal data of children in the repository or in test data.
- Each visible change is checked in both languages, in the light and the dark theme where the page has them, and at phone width (375 px).
- Texts for visitors are short and plain. No em dashes.

## Notes between sessions

`docs/work/` holds Claude's working notes: `now.md` (where things stand), `backlog.md` (collected small issues), and one file per larger piece of work (`YYYY-MM-DD-name.md`, written by `ideal-state`). Read `now.md` first in a new session if it exists. The folder is public and is also served on the live site: nothing private goes in it, and nothing Adele would not want a member to read.
