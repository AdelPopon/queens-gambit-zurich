# QGZ Chess Puzzles

Public pages: `/aufgaben/` (German) and `/en/puzzles/` (English).
Exercises: `data/puzzles.json` (format version 2). Editor: `tools/puzzle-editor.html`.

## Three learning paths

| Path (`track`) | Topics | Idea |
|---|---|---|
| `principles` Principles and Plans | centre, development, king, activity, plans | What to do when there is no tactic: centre, development, king safety, active pieces, simple plans |
| `openings` Openings: Understand, Don't Memorise | italian, queens-gambit, flexibility | Italian Game and Queen's Gambit from both sides: the plan behind the moves, the right answers, and what to do when the opponent leaves your preparation |
| `tactics` Tactics, Step by Step | safety, mate, fork, lines, combos | Loose pieces and threats, mating patterns, forks, pins/skewers/discoveries, first combinations |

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
| ← / → | Previous / Next | Other exercises (when the board does not have focus) |
| Esc | Exit | Back to the normal page |

The menu at the top jumps to any exercise of any path. "Moves on the board"
switches pupils' moves on the projected board on or off.

## Files

| Part | File |
|---|---|
| Exercises | `data/puzzles.json`, loaded at runtime (no build needed to publish new puzzles) |
| Page | `tools/puzzles.html` → `aufgaben/` and `en/puzzles/` (built by `tools/build.py`; German texts in `i18n/de.json`) |
| Page logic and class mode | `js/puzzles/app.js` (interface texts EN/DE inside) |
| Exercise logic and validation | `js/puzzles/core.js` (shared by page, editor and build check) |
| Board | `js/puzzles/board.js` (shared with the home page board; arrows added) |
| Chess rules | `js/vendor/chess.js` (chess.js 1.4.0, BSD-2, no engine) |
| Pieces | `js/puzzles/pieces.js` (cburnett, BSD) |
| Styles | `css/puzzles.css` (+ `css/board.css`) |
| Check | `tools/validate_puzzles.js` (run by `tools/build.py`) |

No accounts, cookies, browser storage or external services on the public page.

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

Answer types:

- `{"type": "move", "lines": [["f6d5","g5d8","f8b4"]], "mate": false}` — learner
  and opponent moves alternate; a line starts and ends with the learner's move.
  Several lines = several right answers. `"*"` = any opponent reply (every reply
  is checked). `"mate": true` = every line ends in mate, and any mating move is accepted.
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
