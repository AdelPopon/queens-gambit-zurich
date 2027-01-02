# QGZ Chess Puzzles

Public pages: `/aufgaben/` (German) and `/en/puzzles/` (English).

## Platform (since 21.12.2026)

The page opens on a start screen with three equal modes. None opens by itself;
each one continues where this browser stopped (localStorage, no account).

| Mode | Content | Code |
|---|---|---|
| **Puzzles** | free training: 500 engine-checked puzzles (`data/training-puzzles.json`), random within All / Easy / Medium / Hard, no repeat before the cycle is used up | `js/puzzles/training.js`, generator `tools/training-puzzles/` |
| **Learning Path** | the QGZ teaching exercises below (`data/puzzles.json`, unchanged) as a map of units (one unit per topic), level filter, progress, Continue learning | `js/puzzles/path.js` (exercise player: `app.js`) |
| **Class Mode** | the group-lesson view described below, unchanged | `js/puzzles/app.js` |

Two more parts open from the start screen ("Find your starting point", two small cards under the modes, description
only behind the info icon), from the choice after creating an account and from two quiet links in the Learning Path
(beside or under the map, never above it). Order of the start screen: title (computers and tablets only), account
buttons with Settings at their right (phones), the three modes, Find your starting point, install section. Its texts
are fixed (`css/start.css`, `platform.js`: `tag`, `begin`):

| Part | Content | Code |
|---|---|---|
| **Chess Fundamentals** (`?mode=basics`) | from the board to a first whole game, for people who have never played: six topics, 30 lessons and 6 checkpoints, 157 steps (`data/fundamentals.json`), nothing locked. Not part of the Learning Path, never counted in Skills or exercise statistics | `js/puzzles/basics.js`, player `steps.js` |
| **Chess Skills Assessment** (`?mode=assess`) | adaptive test, 5 to 12 exercises per category, can be paused; also the test that opens one locked unit (4 to 8 exercises) | `js/puzzles/placement.js`, player `steps.js` |

**The assessment.** The method, with every threshold, is described at the top of `placement.js`. In short: a general
ability per category plus, for every unit, how far the person is above or below it there, worked out again from all
answers after each one; the next exercise comes from the unit that matters most now, at the level that tells most;
the starting point is the first unit not known, and every unit before it has been asked. `node tools/assessment/simulate.js 1000` tries it out with simulated learners
(beginners, people in the middle, strong ones, one gap, guessing; it shows consistency, not proof with real people); the limits are in
`tests/data/assessment.test.js`.
- Result screen: overall level, competency profile with one percentage for each category, details that open. The percentage
  (`Model.score`) estimates the share of the whole category, all units and all four levels counting the same, that the
  person would solve today by knowing. It uses the answers of the test only (right or wrong, difficulty, how well they fit
  together, topics asked), never the Skills or the progress, and changes nothing about which units open. `lo` and `hi`: the
  range that holds the true value in about 8 of 10 simulated cases. Simulated learners: correlation about 0.9, mean error
  about 9 points, the same person tested twice about 0.8; less when answers follow ability more loosely (range right in 7 to 8 of 10).
  Endgames has fewer units and a shorter test, so very strong results stay about 3 points lower there. The difficulty steps
  between levels are an assumption, not measured with real people. `mix`: units with right and wrong answers. `ans`: the
  answers, so that a better method can work out the result again. Results from before 26.12.2026 have no `p` and show none.
- **No Elo estimate.** The exercises have no rating and no rated player has taken the test, so any number would be made up.
  Tests that do estimate Elo (Amsterdam Chess Test, Elometer) were first solved by many rated players. What it would take
  here: results (`ans`) of some hundred players with a known rating, given with their consent; then fit the
  difficulty of each exercise, check the estimate on players not used for the fit, and show a range.
- Exercises: `data/assessment.json`, a choice from the existing exercises with their kind of thinking, made by
  `tools/assessment/build.py` (rules there; `--scan` evaluates new or changed exercises with Stockfish, numbers in `scan.json`).
  **After changing exercises run `python3 tools/assessment/build.py --scan`**, otherwise the changed ones are left out.
- Saved apart from the progress: `qgz-pz-assess` `{ res: {category: { at, n, unit, lv, q, sure, more, good, bad, mix, p, lo, hi, ans, use }}, run, urun, ended, asked, hist }`; `hist` holds the last 10 tests (`{ at, res }`) for "Your past results"
  (results, the tests being done, tests that are over, exercises asked). In `qgz-pz-path` only `un` (units opened, `"track/unit"`: time),
  `place` (starting point chosen per category) and `onb` (choice made after creating an account) are written, and `un` and `place`
  only when the person uses the result or passes the test for a unit. `done`, `stats` and the Skills are never touched.

`fundamentals.json`: `topics[] { id, piece, title, desc, lessons[] { id, title, steps[] } }`. The last lesson of a topic
is its checkpoint (`check: true`, `about`: the lesson to look at again after a mistake; it never blocks), the lesson before
it ends with the `recap`. Every step has a `phase`: discover, understand, practise, play, remember, check. Types:

| type | what | fields besides `task`, `hints`, `why` |
|---|---|---|
| `learn` | text on a position; `try`: the piece can be moved about; `demo`: moves to watch | `text`, `marks`, `arrows` |
| `tap` | tap squares | `squares`, `mode` all/one |
| `seq` | several squares, one after the other; with `pc` the piece is set up there | `items[] { ask, squares, pc }` |
| `move` | play a move or a line | `lines`, `mate`, `prompts` after each reply |
| `choice` | question with answers, each with its own explanation | `options[]` |
| `collect` | mini game: only White moves; capture everything, or bring the king to `to` | `line` (the shortest way, tested) |
| `play` | mini game against simple replies: `promote` (pawn race), `mate` (two rooks) | `goal` |
| `recap` | what to remember | `points[]` |

Feedback on mistakes: `wrong` per move, `wrongAll` for the rest. Positions may leave the kings out. Step ids never change
(progress is stored by id); steps may move to another lesson. `npm run test:data` checks every chess statement it can.

Puzzles, second filter: the four missions, "Endgames" (positions with at most 13 points of pieces a side, `isEndgame()` in
`training.js`: 119 of the 500, each keeps its own mission) and "To try again".

"Your training" (`js/puzzles/stats.js`): statistics, missions and a summary of each year, worked out from saved data.

Shared: `js/puzzles/platform.js` (start screen, navigation, theme, storage),
`css/platform.css` (both themes: `html[data-pz-theme="light"|"dark"]`, all colours
as `--x-*` variables). Theme: Light / Dark / System, saved and the same in all modes.
Light theme surfaces follow the glass of the home page (`css/atmosphere.css`); Contrast changes them in a
linear way (never plain white, borders and shadows always visible).

Links: `?mode=puzzles|path|class|basics|assess`. The open exercise is in the address (`&ex=<id>`), so reload,
language and the browser's Back keep the place. Old links keep working: `?p=<id>` opens that
exercise in the Learning Path, `?p=<id>&class=1` in Class Mode.

Browser storage (never sent anywhere): `qgz-pz-theme`, `qgz-pz-settings` (board
settings, shared), `qgz-pz-training` (difficulty, cycles, current puzzle and moves),
`qgz-pz-path` (solved exercises by id, level, path, unit, last exercise),
`qgz-pz-class` (exercise, board input, board only, flipped), and with an account
`qgz-pz-session`, `qgz-pz-synced`, `qgz-pz-owner` (whose progress this browser holds). Also `qgz-pz-basics`
(Chess Fundamentals: steps done, last step, checkpoint results), `qgz-pz-assess` (assessment) and `qgz-pz-activity` (training minutes). Saved progress is always joined with
what another tab or a sync has stored meanwhile (`Store.join`), never overwritten. Progress is stored by
exercise id, so EN/DE and every level share it.

Learning Path levels: All; Easy/Medium = level 1; Medium = level 2; Hard = level 3;
Extra Hard = level 4 (since phase 5, 23.12.2026: 710 exercises in units and checkpoints,
121 / 271 / 267 / 51, and 100 in the final Review & Practice units). A unit
opens when the unit before it is complete, or by the assessment; an exercise counts as done when it is
solved (not when the solution was shown), exactly as before.

**When the catalogue grows**, nothing already reached is lost: `data/puzzles.json` has a
`catalogue` number, new exercises have `since`, exercises with a changed level have `was`.
`keepProgress()` in `js/puzzles/path.js` looks once at saved progress with the earlier
catalogue and notes completed units (`ud`), open units (`op`) and the level of each result
(`lv`). `cat` and `seen` mark what has been looked at: if a device that still runs an older
page adds or joins results, the numbers no longer agree and it is looked at again. Raise `CATALOGUE` in `tools/puzzle-gen/load.py` with every batch.
Test: `tests/e2e/progress-keep.spec.js`.

**Activities** (field `activity`, shown as a tag): position assessment, candidate
moves, find the plan, find the mistake, opponent's perspective, prophylactic thinking,
play the position, compare positions (`compare`: a second, small board) and game
analysis (`game`, `continuation`: real games, the game continues after solving).
Source and checks: `tools/learning-path/README.md`.

**Checkpoints**: two exercises per topic are marked `checkpoint` (new positions);
they appear as a small node after each unit, open when the unit is complete, can be
retried, and record their result.

**Review & Practice**: each exercise result is kept (alone at the first try = 1;
with mistakes, questions or hints less; solution shown = 0). Exercises that needed
help come back sooner (boxes 0-5: again after 0, 1, 3, 7, 14, 30 days), each followed by a
not yet seen exercise of the same topic, so the idea is practised in a new position.

**Skills** (method 2, since 22.12.2026; code and full rule in `skillScores()` in
`js/puzzles/path.js` and `App.prototype.quality` in `js/puzzles/app.js`): six indicators
(Positional Understanding, Tactical Awareness, Strategic Planning, Defensive Thinking,
Opening Understanding, Endgame Technique). Each is the share of the whole programme of
its area that has been mastered: every Learning Path exercise of the area plus the
Puzzles puzzles of goal mate/material (tactical) and defence (defensive), weighted by
level (1 / 1.5 / 2 / 2.5; Puzzles half). Per exercise 0.75 x first try + 0.25 x latest
try; not tried = 0; a wrong pick in a choice is negative (-1/(n-1)), so guessing averages
0. 100% only when every exercise of the area is right at the first try with no help;
rounded down. Shown from 8 exercises in 2 topics, provisional below 20. Results from
before method 2 are converted from the recorded result only. Separate from the
completion percentages.

**Optional account** (Supabase, `js/puzzles/sync.js`, setup and backup in
`tools/supabase/README.md`): the same data synced between devices; off while
`supabase.url` in `data/config.js` is null.

## Teaching exercises (Learning Path and Class Mode)

Exercises: `data/puzzles.json` (format version 2). Editor: `tools/puzzle-editor.html`.

## Four learning paths

| Path (`track`) | Topics | Idea |
|---|---|---|
| `principles` Principles and Plans | centre, development, king, activity, plans, structure, prophylaxis, sacrifice, conversion | What to do when there is no tactic: centre, development, king safety, active pieces, simple plans, pawn structure and weak squares, prophylaxis, positional sacrifices and compensation, converting advantages |
| `openings` Openings: Understand, Don't Memorise | italian, queens-gambit, sicilian, french-caro, london, colle, grand-prix, flexibility | Italian Game, Queen's Gambit, Sicilian, French, Caro-Kann, London, Colle System and Grand Prix Attack (mostly for White) from both sides: the plan behind the moves, the right answers, and what to do when the opponent leaves your preparation (early queen attacks, Petroff, King's Gambit, moving one piece twice) |
| `tactics` Tactics, Step by Step | safety, mate, fork, lines, discovered, defence, combos, deflection, removal | Loose pieces and threats, mating patterns, forks and double attacks, pins and skewers, discovered attacks and checks, active defence and counterattack, first combinations, deflection and decoy, removing the defender |
| `endgames` Endgames: Logic Over Theory | opposition, pawn-endings, rook-endings, minor-endings, technique | King activity and opposition, pawn endgames and promotion (square rule, key squares, races), rook endgames (rook behind the passed pawn, Philidor, Lucena), minor piece endgames (wrong bishop, opposite bishops, knight against pawn), practical technique (stalemate, tempo, simplifying) |

Every exercise is taught the Socratic way: the help button first asks the
**questions** (each can have an answer the learner reveals), then gives the
**hints** (with highlighted squares and arrows), and only then shows the solution.
After solving: comments on each move, the explanation and a short takeaway.

## Class mode (group lessons on a projector)

Button **Class mode** on the page, or add `class=1` to a link, e.g.
`/en/puzzles/?p=qgd-elephant-trap&class=1`. Full screen, big board, no site
header or distractions. The teacher controls everything by hand:

| Key | Button | What it does |
|---|---|---|
| Q | Question | Shows the next Socratic question |
| A | Answer | Reveals the answer to the last question |
| H | Hint | Next hint, with squares and arrows on the board |
| M | Next move / Show the solution | Plays the next solution move (and the reply); for other exercises reveals the answer |
| S | Explanation | Shows the explanation and takeaway |
| R | Start again | Back to the start position |
| F | Flip board | Turns the board |
| B | Board only | Hides the text ("What do you see?") |
| L | Replay the moves | Replays the opening line that led to the position |
| E | Explore position | After solving: free play with both colours (E again or Esc to return) |
| U | Undo | Takes back a move in free play |
| ← / → | Previous / Next | Other exercises (when the board does not have focus) |
| Esc | Exit | Back to the normal page |

The menu at the top jumps to any exercise of any path. "Moves on the board"
switches pupils' moves on the projected board on or off.

## Files

| Part | File |
|---|---|
| Exercises | `data/puzzles.json`, loaded at runtime. After a change run `python3 tools/build.py`: it renews `data/puzzles-index.json` (light index for the Learning Path map) and the stamps in the page |
| Page | `tools/puzzles.html` → `aufgaben/` and `en/puzzles/` (built by `tools/build.py`; German texts in `i18n/de.json`; interface texts EN/DE inside the scripts) |
| Platform, Puzzles, Learning Path | `js/puzzles/platform.js`, `training.js`, `path.js`, `css/platform.css` |
| Page logic and class mode | `js/puzzles/app.js` (interface texts EN/DE inside) |
| Exercise logic and validation | `js/puzzles/core.js` (shared by page, editor and build check) |
| Board | `js/puzzles/board.js` (shared with the home page board; arrows added) |
| Chess rules | `js/vendor/chess.js` (chess.js 1.4.0, BSD-2, no engine) |
| Pieces | `js/puzzles/pieces.js` (cburnett, BSD) |
| Styles | `css/puzzles.css` (+ `css/board.css`) |
| Check | `tools/validate_puzzles.js` (run by `tools/build.py`) |

No accounts, cookies or external services on the public page. Browser storage
holds only the keys listed under "Platform" and, for the installed app, the
offline copy kept by the service worker.

## Web app (install on the home screen)

Each language has its own `manifest.webmanifest` and `sw.js` in the page folder
(`/en/puzzles/`, `/aufgaben/`), generated by `tools/build.py` (icons:
`assets/brand/puzzles-icon-*.png`). The worker loads from the network first and
uses its copy only offline. The "Install app" button appears when the browser
offers installation (Android/Chrome); on iPhone/iPad Safari it shows how to add
the page to the home screen.

## Rotate board

Puzzles and Learning Path have a "Rotate board" button in the top bar, right after Settings. It turns the view by
180 degrees and changes nothing else (position, answers, results, saved progress). Start again / Retry keeps the
chosen view; the next exercise starts with its own again (Puzzles: "White always on bottom" is respected).
Class Mode has its own "Flip board" (key F).

## Settings

Learning Path: the gear under the board (arrows on/off, thickness, transparency).
Puzzles: the gear next to the difficulty (puzzle mission, legal moves, last move,
coordinates, animations, move method, white always on bottom, sound, arrow
opacity and thickness). The arrow settings are shared.

## Adding or changing puzzles (no code needed)

1. Open `tools/puzzle-editor.html` (double-click after downloading, or
   https://queensgambitzurich.ch/tools/puzzle-editor.html).
2. **Load from website** to start from the live collection.
3. Edit or create exercises: position (set up pieces, or play an opening line),
   answer (record the solution on the board, write the options, or pick
   squares), texts in English and German, questions, hints, feedback for
   typical wrong moves, comments on the solution moves.
   The Check box says what is missing; **Test this exercise** opens it exactly
   as on the website.
4. **Download puzzles.json** and upload it to `data/` on GitHub (commit to
   `main`, or to a branch with a pull request). Live about one minute later.

The editor saves work in progress in your own browser only.

## Chess vocabulary

One word for one idea, in Chess Fundamentals, the Learning Path and Puzzles. A term gets a short
explanation in plain words the first time it comes up. `tests/data/vocabulary.test.js` stops the retired words.

| English | German | Used for | Not |
|---|---|---|---|
| file, rank, diagonal | Linie, Reihe, Diagonale | lines of the board; ranks with digits: 7th rank, 7. Reihe | row, column; siebte Reihe |
| back rank | Grundreihe | the rank where a king starts; back-rank mate, Grundreihenmatt | back row |
| last rank | letzte Reihe | where a pawn promotes | last row |
| protect | decken | a piece or pawn, or a square where a piece of the same side can take back | cover, hold |
| guard | bewachen | a square or line the other side may not use | cover |
| defend, defence | verteidigen, Verteidigung | the general activity against an attack | |
| shelter | Schutz (König schützen) | the king behind its pawns | cover |
| defender | Verteidiger | the piece that protects | protector, Beschützer |
| unprotected | ungedeckt | no piece protects it | hanging, loose, undefended; hängt |
| trade | Tausch, tauschen | both sides take | exchange, swap; Abtausch |
| the exchange | Qualität | only rook against knight or bishop | |
| take back | zurückschlagen | | recapture |
| passed pawn | Freibauer | no enemy pawn can stop it | free pawn |
| escape square | Fluchtfeld | where the king or queen can go | air, flight square; Luft |
| light-squared, dark-squared | hellfeldrig, dunkelfeldrig | bishops | weissfeldrig, schwarzfeldrig |
| endgame | Endspiel | few pieces left | ending |
| decoy, deflection | Hinlenkung, Ablenkung | pull a piece onto a square, away from a task | |
| in-between move | Zwischenzug | | |
| heavy pieces, minor piece | Schwerfiguren, Leichtfigur | queen and rooks; knight or bishop | major piece |

"Friend" is a picture for beginners, not a term: Chess Fundamentals introduces "protected" with it, and a few
guiding questions of Easy exercises use it. Always "a friend that protects it" (ein Freund, der sie deckt), only for
pieces and pawns, never for squares; titles and explanations say protected, unprotected. Not from Medium up, not in Puzzles.

Names keep their word: Exchange Variation (Abtauschvariante), hanging pawns (hängende Bauern).
The Learning Path gets these words in `tools/puzzle-gen/content/c_terms.py` and `terms.tsv`, applied last.

## Data format (version 2)

```json
{ "version": 2,
  "tracks": [{ "id": "openings", "title": {"en","de"}, "intro": {"en","de"},
               "topics": [{ "id": "italian", "title": {"en","de"} }] }],
  "puzzles": [ { ... } ] }
```

| Field | Meaning |
|---|---|
| `id` | Lowercase with hyphens; lesson links `?p=<id>` |
| `track`, `topic`, `level` | Path, topic of that path, 1–3 |
| `fen` **or** `line` | Position, or opening moves from the start (UCI, e.g. `["e2e4","e7e5"]`). Side to move = the learner |
| `title`, `task`, `explanation` | Required, `{en, de}` |
| `takeaway`, `opening` | Optional `{en, de}`: short rule; opening name tag |
| `questions` | `[{ "q": {en,de}, "a": {en,de} }]` Socratic questions (`a` optional) |
| `hints` | `[{ "text": {en,de}, "squares": ["e4"], "arrows": ["g1f3"] }]` |
| `arrows` | Optional arrows shown from the start |
| `answer` | One of the three types below |
| `feedback` | `move` only: `{ "d7d6": {en,de} }` explanation for a typical wrong first move |
| `steps` | `move` only: `[{en,de}]` one comment per learner move of the first line |
| `prompts` | `move` only: `[{en,de}]` short Socratic question shown after each opponent reply, before the learner's next move (guided 2–3 move sequences) |

Answer types:

- `{"type": "move", "lines": [["f6d5","g5d8","f8b4"]], "mate": false}` — learner
  and opponent moves alternate; a line starts and ends with the learner's move.
  Several lines = several right answers. `"*"` = any opponent reply (every reply
  is checked). `"mate": true` = every line ends in mate, and any mating move is accepted.
  Optional on `move` exercises: `"goodMoves": [{"move": "f1d1", "text": {en,de}}]`
  are playable first moves that are not the best: the page shows the short
  Socratic text (amber) and lets the learner look for the best move. For the skills
  they count as suboptimal (less than a first-try answer, not an error); add
  `"kind": "acceptable"` to one that should not count at all. Moves as good as the
  solution belong in `lines` (fully right).
  `"whyBest": {"q": {en,de}, "options": [{"id", "label": {en,de}, "ok", "why": {en,de}}]}`
  is asked after the best move is found, before the explanation.
- `{"type": "choice", "options": [{"id":"e3", "label":{en,de}, "ok":true, "why":{en,de}, "move":"e2e3"}]}`
  — several options may be right; `move` (optional) draws an arrow and is checked for legality.
  Add `"explore": true` for "find the good moves" exercises: the learner does
  not know how many options are right. After a right option the page asks
  "Is this the only good option, or is there another one?" with an
  **Only this one** button (key O in class mode). Solved when all right options
  are found, or when "Only this one" is pressed and there was just one. A wrong
  click after finding the only right option ends it ("that was the only one").
  Only the option just clicked shows its explanation.
- `{"type": "squares", "mode": "all"|"one", "squares": ["d4","e4"]}`.

Every exercise in the collection was also checked with a chess engine (Stockfish)
when it was written, so that the "right" answers are really good moves.

## Developer notes
- `python3 tools/build.py` validates the puzzles, rebuilds the pages and bundles
  the editor (`tools/puzzle_editor_src.html` → `tools/puzzle-editor.html`).

## Automatic tests

Mechanical checks run by themselves on every push and pull request
(GitHub Actions, workflow "Puzzle tests"); only the teaching quality needs a
human eye.

| Command | What it checks |
|---|---|
| `npm run test:data` | Every exercise: EN and DE texts, legal positions, every solution line playable (any reply included), mates, good moves vs best move, choice/explore and squares logic, web app files |
| `npm run test:e2e` | Headless browser, EN and DE: every exercise played like a user (wrong answer → feedback, good move → hint, best move → solved, "why" question → explanation); arrow settings; manifest, icons and service worker; class mode keys; phone selectors and scrolling; layouts at 1440×900, 768×1024 and 375×812 in normal and class mode (no horizontal overflow, board and controls on screen, no console errors) |

Locally: `npm install`, `npx playwright install chromium`, then `npm test`.
Pages are served from the repository by the test itself (no server needed).
The workflow also checks that the built puzzle pages match `tools/build.py`.

## Generator and engine checks

The exercises are written as Python content in `tools/puzzle-gen/` and checked with Stockfish there. See `tools/puzzle-gen/README.md` for setup and for how to add a batch (`npm run puzzles:build`, `npm run puzzles:check`, `npm run puzzles:verify -- --module <name>`).
