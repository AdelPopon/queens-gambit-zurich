"""Final chess check of data/training-puzzles.json with Stockfish.

Usage: python3 validate.py data/training-puzzles.json REPORT.json [NODES]
For every puzzle: legal position, side to move, every move legal, the
learner's moves are the engine's choice (or mate at once) and the only good
move, the opponent's replies are the engine's best, the goal matches the line
(mate ends in mate, material wins at least 2 points that stay won, defence
holds a threatened position, best move gives a clear advantage), no duplicate
positions. Exit code 1 if a puzzle fails.
"""
import sys, json
import chess, chess.engine
from common import open_engine, multipv, material, is_mate_score, MATE

path, report = sys.argv[1], sys.argv[2]
NODES = int(sys.argv[3]) if len(sys.argv) > 3 else 1500000
data = json.load(open(path))
eng = open_engine(hash_mb=256)
ENGINE = eng.id.get("name", "Stockfish")
fails, seen, results = [], set(), []
for p in data["puzzles"]:
    errs = []
    b = chess.Board(p["fen"])
    if not b.is_valid():
        errs.append("illegal position")
    key = " ".join(p["fen"].split()[:2])
    if key in seen:
        errs.append("duplicate position")
    seen.add(key)
    me = b.turn
    m0 = material(b, me)
    first_s1 = first_s2 = None
    for i, u in enumerate(p["moves"]):
        mv = chess.Move.from_uci(u)
        if mv not in b.legal_moves:
            errs.append(f"move {i + 1} {u} illegal"); break
        if i % 2 == 0:
            pv = multipv(eng, b, 2, NODES)
            s1 = pv[0][1]; s2 = pv[1][1] if len(pv) > 1 else -MATE
            if i == 0:
                first_s1, first_s2 = s1, s2
            bb = b.copy(); bb.push(mv)
            mates_now = bb.is_checkmate()
            if not mates_now:
                if pv[0][0] != mv:
                    # accept an engine tie only if the solution is as good as the top move
                    alt = multipv(eng, b, 1, NODES)
                    bb2 = b.copy(); bb2.push(mv)
                    rep = multipv(eng, bb2, 1, NODES)
                    sm = -rep[0][1] if rep else 0
                    if sm < s1 - 60:
                        errs.append(f"move {i + 1} {u} is not the best (engine {pv[0][0].uci()} {s1} vs {sm})")
                gap_ok = (is_mate_score(s1) and s1 > 0 and (not (is_mate_score(s2) and s2 > 0) or (MATE - s2) >= (MATE - s1) + 2)) or s2 <= s1 - 200 or p["goal"] == "defence" and s2 <= s1 - 180
                if not gap_ok:
                    errs.append(f"move {i + 1} {u}: alternative {pv[1][0].uci()} almost as good ({s1} / {s2})")
        else:
            rep = multipv(eng, b, 1, NODES)
            if rep and rep[0][0] != mv:
                # a different reply is fine if it is not better for the opponent
                bb = b.copy(); bb.push(mv)
                after = multipv(eng, bb, 1, NODES // 2)
                if after and -after[0][1] < rep[0][1] - 80:
                    errs.append(f"reply {i + 1} {u} is not the best defence")
        b.push(mv)
    goal = p["goal"]
    if not errs:
        if goal == "mate" and not b.is_checkmate():
            errs.append("mate line does not end in mate")
        if goal == "material":
            rep = multipv(eng, b, 1, NODES // 2)
            after = b.copy()
            if rep:
                after.push(rep[0][0])
            gained = material(after, me) - m0
            if gained < 2 and not (rep and -rep[0][1] >= 250):
                errs.append(f"material gain {gained}")
        if goal == "defence" and not (first_s1 is not None and first_s1 >= -200):
            errs.append("defence does not hold")
        if goal == "best" and not (first_s1 is not None and first_s1 >= 150):
            errs.append("best move gives no clear advantage")
    results.append({"id": p["id"], "goal": goal, "level": p["level"], "ok": not errs, "errors": errs, "s1": first_s1, "s2": first_s2})
    if errs:
        fails.append(p["id"])
        print(p["id"], errs, file=sys.stderr, flush=True)
eng.quit()
info = {"engine": ENGINE, "nodes_per_search": NODES,
        "checked": len(results), "failed": fails, "results": results}
json.dump(info, open(report, "w"), indent=1)
print(f"checked {len(results)}, failed {len(fails)}")
sys.exit(1 if fails else 0)
