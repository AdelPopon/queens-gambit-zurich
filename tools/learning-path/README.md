# Learning Path, second stage (243 exercises)

Source of the exercises in `tools/puzzle-gen/content/lp2.json` (module `c_lp2`):
Medium 22, Hard 121, Extra Hard 100 (level 4), in all four paths, with the
Learning Path activities and the unit checkpoints. The 256 earlier exercises are unchanged.

| Step | File |
|---|---|
| Quiet, instructive positions from engine games (strategy, defence, decisions) | `mine_quiet.py`, `mine_endgames.py`, `mine_openings.py` (from typical lines of the site's openings) |
| Tactical positions | `../training-puzzles/classify.py` output (positions not used in the Puzzles mode) |
| Facts about a position: theme of a move (open file, outpost, pawn break, castling, king activity, passed pawn, development, piece improvement, prophylaxis), threats (null move), assessment facts | `analyse.py` |
| Exercise templates EN/DE: plan, candidate moves (good / best / why), opponent's perspective, prophylaxis, assessment, find the mistake, combination / defence / play the position, "best defence?" for Extra Hard | `make_exercises.py` |
| Real games (1851–1912, public domain) and compare-two-positions, written by hand | `hand.py` |
| Build and choose, checkpoints (two per topic) | `build_set.py`, `select_lp.py` |

Every text states only what the engine line and `analyse.py` establish for that
position (the concrete reply, the threat, the material, the theme of the move).
Checks: `python3 tools/puzzle-gen/verify.py --module c_lp2` (Stockfish: no
unaccepted equal alternatives, good moves really worse, choice margins), the shared
validator in `tools/build.py` and `npm run test:data`. Flagged exercises were replaced.

Activities (field `activity`): assessment, candidates, plan, mistake, opponent,
prophylaxis, play, compare (field `compare`: second position), game (fields `game`
and `continuation`: the game's moves after the exercise). Field `skill` sets the
skill indicator; `checkpoint: true` puts the exercise into the unit's checkpoint.

## Final units: Review & Practice (100 exercises, 21.12.2026)

`tools/puzzle-gen/content/lp3.json` (module `c_lp3`): 25 exercises per path, levels
Easy 5, Medium 7, Hard 7, Extra Hard 6, all with `final: true`. Built with
`build_set.py` (pools in `LP_POOLS`) and chosen so that the activities and topics vary
and no position repeats one already on the site (FEN check against all of `data/`).
Easy ones are the simplest Medium candidates (opponent's view, assessment, one-move
tactics). Final exercises are used only by the final unit of their path
(`js/puzzles/path.js`, `finalList`), never in units, checkpoints, the personal
review's new picks or Class Mode. Check: `python3 tools/puzzle-gen/verify.py --module c_lp3`.
