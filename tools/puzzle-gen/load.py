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
    from tracks import TRACKS
    return {"version": 2, "tracks": TRACKS, "puzzles": h.P}, owner
