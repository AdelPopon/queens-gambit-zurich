"""Learning Path, second stage (21.12.2026): 243 exercises for Medium, Hard and
Extra Hard (level 4) with the Learning Path activities (assessment, candidate
moves, plans, mistakes, the opponent's view, prophylaxis, playing a position,
comparing positions, real games) and the unit checkpoints.
Generated and checked with Stockfish by tools/learning-path (see its README);
the hand-written ones (games, comparisons) are in tools/learning-path/hand.py.
The exercises themselves are in lp2.json next to this file."""
import json, os
from h import P

with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "lp2.json"), encoding="utf-8") as f:
    P.extend(json.load(f))
