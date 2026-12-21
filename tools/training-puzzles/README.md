# Training puzzles (Puzzles mode)

Source of `data/training-puzzles.json`, the puzzles of the **Puzzles** mode on
`/en/puzzles/` and `/aufgaben/`. The teaching exercises of the Learning Path and
Class Mode (`data/puzzles.json`, `tools/puzzle-gen/`) are separate and are not
touched by these tools.

## How the puzzles are made

1. `mine.py` lets Stockfish play games against itself with occasional mistakes
   (from varied openings) and keeps positions where one move is clearly better
   than every other (or where only one move holds). `mate` mode keeps only short
   forced mates.
2. `classify.py` checks each candidate with a deeper multi-PV search, builds the
   solution line (the learner's moves must be the only good move, the opponent
   answers with the engine's best reply) and sorts it into one goal:
   Checkmate, Win material, Best move, Defence (a null-move check confirms the threat).
3. `select_puzzles.py` removes duplicates and positions that occur inside another
   puzzle's line, leaves out elementary cases (taking a hanging piece, recapturing,
   mate in one with a capture), grades the difficulty inside each goal and picks
   the target distribution (500: Checkmate 170, Win material 170, Best move 100,
   Defence 60; Easy 20 %, Medium 45 %, Hard 35 %).
4. `validate.py` checks the final file again with Stockfish at a higher depth
   (legal positions, side to move, legal moves, solution, replies, goal,
   alternatives, duplicates) and writes `validation-report.json`. A puzzle
   that fails is removed or replaced before publishing.

Difficulty is graded by the number of own moves, a quiet or forcing first move,
sacrifices, the number of legal moves, the search depth at which the engine
settles on the key move and how busy the position is.

## Setup and commands

```sh
pip install chess
# any Stockfish; e.g. the official Linux build from GitHub releases
export QGZ_STOCKFISH=/path/to/stockfish
python3 mine.py cand.jsonl 1000 1          # candidates (add "mate" for mates only, "win" to skip defence positions)
python3 classify.py cand.jsonl classified.jsonl 400000
python3 select_puzzles.py ../../data/training-puzzles.json classified.jsonl
python3 validate.py ../../data/training-puzzles.json validation-report.json 1500000
```

## Data format

```json
{"version": 1, "puzzles": [
  {"id": "qp-1a2b3c4d", "fen": "...", "last": "e7e5", "moves": ["f3e5", "d8e7", "e5c6"],
   "goal": "mate|material|best|defence", "level": "easy|medium|hard"}]}
```

`id` comes from the position (stable: saved progress keeps working when puzzles
are added). `moves` alternate learner and opponent, starting and ending with the
learner. Any move that mates at once is also accepted. New puzzles can be added
to the file at any time; the page picks them up in the next random cycle.
