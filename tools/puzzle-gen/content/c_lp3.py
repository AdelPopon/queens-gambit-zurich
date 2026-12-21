"""Learning Path, final units (21.12.2026): 100 exercises for the "Review & Practice"
unit at the end of each path, 25 per path (Principles and Plans, Openings, Tactics,
Endgames) over Easy, Medium, Hard and Extra Hard. They are marked "final": they are not
part of the units, checkpoints or Class Mode, only of the final unit, together with a
review of exercises already done in the path.
Original didactic exercises made with tools/learning-path (see its README) from
positions of the site's own engine games and opening lines and from tactical positions
not used in the Puzzles mode; checked with Stockfish. No position repeats one used
elsewhere on the site. The exercises themselves are in lp3.json next to this file."""
import json, os
from h import P

with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "lp3.json"), encoding="utf-8") as f:
    P.extend(json.load(f))
