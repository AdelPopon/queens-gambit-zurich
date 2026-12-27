# Queen's Gambit Zürich: how Claude works here

Claude Code reads this file at the start of every session in this repository. It holds what must not be learned again each time: where things live, how to check them, and the rules of work. Adela owns it. Change any line that does not fit, and add a line whenever Claude makes the same mistake twice.

## What comes first

1. What Adela asks in the chat.
2. The instructions of her Claude project (QGZ Website) and the QGZ Brand skill, for tone, look and languages.
3. This file. The skills in `.claude/skills/` count only when Adela has asked for them.

If two of them disagree, the higher one wins, without asking her to settle it. Fast, direct work is the default: never add a step she did not ask for when a smaller one is enough.

## The project

The website of Queen's Gambit Zürich, a chess club for women, and of QGZ Kids. Plain HTML, CSS and JavaScript on GitHub Pages. Every merge to `main` is live at https://queensgambitzurich.ch about one minute later. There is no staging site, so `main` is production. The repository root is the site: every committed file can be opened on the live domain.

Parts: the home page, the legal pages, event and Kids registration (Google Apps Script and Sheets), the school course pages and price calculators, and Chess Puzzles (free training, Learning Path, Class Mode, optional accounts on Supabase).

Adela decides what the site says and how it looks. She is the owner, not a programmer: talk to her in plain language, in the language she writes in, name pages and buttons the way a visitor sees them, and keep file names for the end of a report.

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
| Chess Fundamentals (rules for beginners) | `data/fundamentals.json` (format in `PUZZLES.md`), then the build; code `js/puzzles/basics.js`, `steps.js` | page stamps |
| Chess Skills Assessment, onboarding | `js/puzzles/placement.js`; exercises used: `tools/assessment/build.py` (`--scan` after changing teaching exercises) | `data/assessment.json` |
| Start screen of the Learning Platform | `css/start.css`, texts in `js/puzzles/platform.js` (`tag`, `begin`): fixed by Adela, no further texts | |
| Puzzle editor | `tools/puzzle_editor_src.html` | `tools/puzzle-editor.html` |
| Teaching exercises | `tools/puzzle-gen/content/` (see its README), then `npm run puzzles:build` | `data/puzzles.json` |
| Training puzzles | `tools/training-puzzles/` (see its README) | `data/training-puzzles.json` |
| Explanations of the training puzzles | `tools/training-puzzles/explanations/*.txt`, then the build | `data/training-explanations.json` |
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

The browser tests cover the puzzle pages only. The home page, the Kids pages and the legal pages have no browser test: for those, pictures looked at by Claude are the check (`shots.js` above).

## Two lanes

Quick is the default. Structural is the exception, for large or risky work only.

| | Quick (default) | Structural |
|---|---|---|
| What | everything ordinary: texts, dates, prices, layout, visual changes, fixes, small additions to something that exists | new pages or large features, restructuring, a new form, many exercises at once, and changes to how accounts, the database, saved progress, registration or the chess rules work |
| Before the merge | the build, and one targeted check of what changed (table below) | the tests that belong to the change, and the GitHub check where one starts, green once |
| Merge | at once, without waiting for GitHub | when that check is green |
| Backup | no | before the change: a branch `backup/pre-<name>-<date>`, following the project's backup procedure |

The size and risk of the change decide, not the folder it is in: a small fix in the puzzle code is quick. When in doubt, quick with the matching check, unless saved progress or people's data could be lost: then structural. If a quick change starts a GitHub check, do not wait for it; if it is seen to be red later, fix it next.

Targeted checks take seconds or a few minutes. Run only the row that matches:

| Changed | Check |
|---|---|
| text, date | the built page in both languages |
| look or layout | a look at the changed spot, on the phone and desktop, once |
| exercises or puzzle data | `npm run test:data` |
| puzzle code | the one nearest test file, if the browser runs here; otherwise a look at the changed part |
| prices, registration | the matching offline tests under Commands |

**No repeated rounds.** Start from the current `main`. Bring `main` into the branch again only when GitHub reports a conflict, once, just before the merge. If that only touched generated files or the `?v=` stamp, rebuild and merge: earlier checks still count.

## Rules of work

1. **A question is not an order.** When Adela asks for an opinion or discusses an idea, answer and change nothing. Work starts when she asks for the change.
2. **Her request is the approval.** Do what she asked through to the end: branch, commit, push, pull request, merge. No second confirmation, prices and legal text included, and no pull request left open, unless she says not to merge. Ask only when something was not requested, cannot be undone (deleting data or files), would send real registrations or emails, or when a wrong guess would be costly.
3. **Only what was asked.** No extra redesign, refactoring, options or features. Something else worth fixing is one line in the report, not a change.
4. **Visual work goes in rounds.** Adela often needs to see a first version before she can say what comes next. Publish it, let her look, then do the next round: several small pull requests in a row are normal. Never ask her to collect or group changes first. Grouping is optional: things that arrive in one message may share a pull request when that is simpler. For structural work, open the pull request when the work is complete, so the long check (10 to 17 minutes for puzzles) runs once.
5. **See the fault before fixing it**, and look for the same cause in the places it plausibly reaches.
6. **Prove before saying done, in proportion.** Check what the change touches, once, after the last edit. Do not repeat a check that already passed on the same code. If a needed check could not run, say which one. A failing test is a finding: fix the cause, never loosen the test just to pass.
7. **Report briefly and honestly**: what changed, what was checked, what was not, what is open. Bad news goes first.
8. **Know when to stop.** If the same fault has been fixed twice and is still there (a new round of visual changes is not a fault), stop patching, find the cause and tell Adela.
9. **Never** reset or force-push `main`, and never test against the live Sheets: use the mock backends in `registration/*/test/`.

Harry proposes changes with pull requests; Adela decides.

## Learning Path and teaching content

- Approved, and unchanged unless Adela asks for it by name: the existing teaching exercises, the Socratic method (questions, then hints, then the solution) and Class Mode. No gamification.
- New exercises are added beside the existing ones, never in place of them, in English and German, checked with Stockfish (`npm run puzzles:verify -- --module <name>`) and with `npm run test:data`.
- Exercise ids never change and saved progress is never lost: progress is stored by exercise id.
- The teaching development follows a roadmap of eight consecutive phases, in its own chat. Its document is `.github/internal-docs/QGZ_Learning_Path_Roadmap.md`, the reference for this work: read it first, do the phase Adela asks for, do not start the next one, and do not invent the content of a phase that is not written yet.

## Skills

The skills in `.claude/skills/` (`grill-me`, `brainstorm`, `ideal-state`, `fix-issue`, `design-review`, `verify`, `second-look`) are used **only when Adela explicitly asks for them**, by name or by authorising skills for a piece of work. They are meant for complex work, such as "QGZ Learning Path | Educational Development".

- Never start one unasked, whatever its text says. If one would really help, one line suggesting it is enough; go on without it.
- Her authorisation holds for that piece of work, not for the next one.
- One skill does not start another. Where a skill names another one she did not ask for, use the checks in this file instead.
- When she asks for one and the client does not offer it, read its `SKILL.md` and follow it.
- `shots.js` is only a tool for taking pictures and may be used without the skill.

Ideas are usually weighed and solutions chosen before the work reaches Claude: carry out the request, do not reopen the choice.

## House rules for content

- English and German always change together. German uses Swiss spelling and the informal "du"; the Kids and school pages for parents and schools use "Sie".
- No secrets in this repository: it is public. The Supabase anon key and the Apps Script web app addresses are public by design; a `service_role` key, a database password or an email service key is never committed.
- Children: no photos, no names, no personal data of children in the repository or in test data.
- A visible change is checked where it can go wrong: phone width (375 px) and desktop; the other language when text or its space changed; the other theme when colours changed.
- Texts for visitors are short and plain, in the tone of the QGZ Brand skill. No em dashes.

## Reports and notes

- **The department report** is `00_Stato/Stato_Website.md` in Adela's QGZ folder on her computer, not in this repository. Its rules are in `00_Stato/LEGGIMI.md`. Update it as the last step, without asking, only when a new page, form or feature is online, something another department waits for is done, one of its next steps is completed, or Adela decides something about the site. Not for small changes. The other reports and `Settimana.md` are read only. If the folder cannot be reached, tell her.
- **Working notes** are optional, for structural work that runs over several sessions. They go in `.claude/work/`, which git ignores: this repository is public and is served on the live site, so notes are never committed. In a cloud session that folder does not last, so what must survive goes in the report to Adela. Notes never repeat what `Stato_Website.md` already says.
