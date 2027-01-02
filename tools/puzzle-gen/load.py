"""Load all exercise content and return the collection exactly as it is written to data/puzzles.json."""
import importlib, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
sys.path.insert(0, os.path.join(HERE, "content"))

import h  # noqa: E402
from content import MODULES  # noqa: E402

# Choice exercises written before "explore" existed as a field: marked here (kept for identical output).
EXPLORE = {"centre-first-move", "dev-early-queen", "dev-stop-scholars-mate", "king-castle", "plan-open-file",
           "plan-king-endgame", "ita-b-third", "ita-b-ng5", "qg-b-answers", "flex-philidor", "flex-blackburne",
           "flex-scandinavian", "flex-scandinavian-tempo", "flex-qgd-bb4", "flex-spanish-surprise",
           "flex-centre-queen", "safety-back-rank"}


# Raise by one whenever exercises are added to the units or change level, and mark them:
# "since": N on new exercises, "was": {"N-1": old level} on exercises with a new level.
# js/puzzles/path.js (keepProgress) uses this so that no completed or open unit is lost.
CATALOGUE = 5   # 1: up to 22.12.2026, 2: phase 2 (Tactics), 3: phase 3 (Principles and Plans), 4: phase 4 (Openings), 5: phase 5 (Endgames)


def load():
    """Returns (collection, {module name: [exercise ids]})."""
    owner = {}
    for name in MODULES:
        before = len(h.P)
        importlib.import_module(name)
        owner[name] = [p["id"] for p in h.P[before:]]
    for p in h.P:
        if p["id"] in EXPLORE:
            assert p["answer"]["type"] == "choice", p["id"]
            p["answer"]["explore"] = True
    import c_best
    c_best.apply(h.P)
    import c_rev_tactics
    c_rev_tactics.apply(h.P)
    import c_rev_principles
    c_rev_principles.apply(h.P)
    import c_rev_openings
    c_rev_openings.apply(h.P)
    import c_rev_endgames
    c_rev_endgames.apply(h.P)
    import c_lang
    c_lang.apply(h.P)
    import c_terms
    c_terms.apply(h.P)
    from tracks import TRACKS
    return {"version": 2, "catalogue": CATALOGUE, "tracks": TRACKS, "puzzles": h.P}, owner
