# Puzzle generator and engine checks

The exercises in `data/puzzles.json` are written as Python content files and
checked with Stockfish. This folder is the source of those exercises.

## Setup (once)

```sh
pip install chess                       # python-chess
npm install --no-save stockfish@16.0.0  # engine (about 90 MB, not a project dependency)
```

Instead of the npm package you can point to any Stockfish:
`export QGZ_STOCKFISH="stockfish"` (or `"node /path/to/stockfish-nnue-16.js"`).

## Files

| File | Purpose |
|---|---|
| `h.py` | helpers to write exercises: `T` (EN/DE text), `Q`, `H`, `MOVE`, `CHOICE`, `EXPLORE`, `OPT`, `SQUARES`, `WHY`, `L` (SAN line to UCI), `add` |
| `tracks.py` | paths and topics (titles and intros EN/DE) |
| `content/` | the exercises, one module per batch; `content/__init__.py` lists the order |
| `content/c_best.py` | good-but-not-best moves for older exercises |
| `content/c_rev_tactics.py` | phase 2: corrected and rewritten texts, levels and answers of existing Tactics exercises (applied last) |
| `content/c_rev_principles.py`, `content/c_rev_principles2.py` | phase 3: the same for Principles and Plans |
| `content/c_rev_openings.py` | phase 4: the same for Openings |
| `content/c_rev_endgames.py` | phase 5: the same for Endgames |
| `content/c_lang.py`, `c_lang_auto.py`, `c_lang_auto2.py`, `c_lang_easy.py` | language revision of 27.12.2026: plain texts for the Easy exercises, and own explanations for the 146 exercises whose texts were made by a formula (applied last of all, texts only) |
| `content/c_tac_phase2.py` | phase 2: 68 new Tactics exercises (ids `t2-...`) |
| `content/c_prin_phase3.py` | phase 3: 38 new Principles and Plans exercises (ids `p3-...`) |
| `content/c_open_phase4.py` | phase 4: 59 new Openings exercises (ids `o4-...`) |
| `content/c_end_phase5.py` | phase 5: 46 new Endgames exercises (ids `e5-...`), with the unit Queen endgames |
| `build.py` | writes `data/puzzles.json` (`--check` only compares) |
| `verify.py` | engine check of exercises: alternatives, replies, choice margins |
| `lab.py` | try candidate positions and moves before writing an exercise |
| `allmoves.py` | evaluate every legal move of a FEN (endgames: is the solution unique?) |
| `search_pawn_endings.py` | find king and pawn endings with exactly one winning move |
| `engine.py`, `load.py` | shared code |

## Adding a batch of exercises

1. Try positions: write candidates to a text file and run
   `python3 tools/puzzle-gen/lab.py cand.txt` (format in `lab.py`).
2. Write the exercises in a new module, e.g. `content/c_stage2.py`
   (`from h import *`, then `add(...)` calls; see `content/c_stage1.py`), and add
   the module name at the end of `MODULES` in `content/__init__.py`.
   Raise `CATALOGUE` in `load.py` by one and give each new exercise `"since": <that number>`;
   a changed level is noted in `"was"`. Without this, players could lose a completed unit.
3. Check them: `python3 tools/puzzle-gen/verify.py --module c_stage2`.
   Every flag needs a decision: accept the alternative as a line, make it a
   good move, change the position, or note why the line is still right.
4. Build: `python3 tools/puzzle-gen/build.py`, then `python3 tools/build.py`.
5. Test: `npm run test:data` and `npm run test:e2e`.

Rules for content (project instructions): EN and DE for every text, Socratic
questions and hints, no move or square from the solution in the title, a short
rule at the end, good moves with a "why is it better?" question where it fits,
guided sequences of 2–3 moves where there is a natural reply.

## Note on the puzzle editor

`tools/puzzle-editor.html` edits `data/puzzles.json` directly. A change made
there must also be made in the content module here, otherwise the next
`build.py` overwrites it. `build.py --check` shows whether the two agree.
