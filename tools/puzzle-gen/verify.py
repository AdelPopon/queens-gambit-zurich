"""Engine check of exercises (Stockfish). Prints FLAGS to review by hand.

  python3 tools/puzzle-gen/verify.py --module c_stage1      all exercises of one content module
  python3 tools/puzzle-gen/verify.py --ids a,b,c            selected exercises
  python3 tools/puzzle-gen/verify.py --topic endgames/technique
  python3 tools/puzzle-gen/verify.py --all                  everything (slow)

What it checks
- move answers: engine alternatives that are as good as the solution but not accepted
  (add them as lines, or as goodMoves if they are clearly worse);
- goodMoves that are not really worse than the solution;
- every later learner move of each line, after every listed reply ("*" = all replies);
- choice options with moves: the gap between right and wrong options (at least 40 cp);
- the start position is legal and the game is not over.
A flag is a question, not always an error: e.g. two winning moves where the line's move
is slightly better is fine. Decide, then fix the content and run it again.
"""
import argparse, sys
import chess, chess.engine
from load import load
from engine import open_engine, cp, position


def main():
    ap = argparse.ArgumentParser()
    g = ap.add_mutually_exclusive_group(required=True)
    g.add_argument("--module"); g.add_argument("--ids"); g.add_argument("--topic"); g.add_argument("--all", action="store_true")
    ap.add_argument("--depth", type=int, default=18)
    a = ap.parse_args()
    col, owner = load()
    P = col["puzzles"]
    if a.module:
        want = set(owner[a.module])
    elif a.ids:
        want = set(a.ids.split(","))
    elif a.topic:
        tr, tp = a.topic.split("/")
        want = {p["id"] for p in P if p["track"] == tr and p["topic"] == tp}
    else:
        want = {p["id"] for p in P}
    todo = [p for p in P if p["id"] in want]
    missing = want - {p["id"] for p in todo}
    if missing:
        sys.exit("unknown ids: " + ", ".join(sorted(missing)))
    eng = open_engine()
    flags = []
    D = a.depth

    def ev(b, u, d=D - 2):
        bb = b.copy(); bb.push_uci(u)
        if bb.is_checkmate(): return 10000
        return -cp(eng.analyse(bb, chess.engine.Limit(depth=d))["score"], bb.turn)

    for p in todo:
        b = position(p); ans = p["answer"]; pid = p["id"]
        if not b.is_valid() or b.is_game_over():
            flags.append(f"{pid}: start position invalid or game over"); continue
        if ans["type"] == "move":
            acc = {l[0] for l in ans["lines"]} | {g["move"] for g in ans.get("goodMoves", [])}
            info = eng.analyse(b, chess.engine.Limit(depth=D), multipv=4)
            sol = max(ev(b, l[0]) for l in ans["lines"])
            for i in info:
                u = i["pv"][0].uci(); v = cp(i["score"], b.turn)
                if u not in acc and v >= sol - 30 and not (ans.get("mate") and v >= 9000):
                    flags.append(f"{pid}: unaccepted alternative {b.san(i['pv'][0])} ({v}) vs solution ({sol})")
            for gm in ans.get("goodMoves", []):
                gv = ev(b, gm["move"])
                if gv > sol - 5: flags.append(f"{pid}: good move {gm['move']} ({gv}) not worse than best ({sol})")
            for line in ans["lines"]:
                def walk(bd, i):
                    if i >= len(line): return
                    tok = line[i]
                    if i % 2 == 1:
                        reps = [m.uci() for m in bd.legal_moves] if tok == "*" else [tok]
                        for r in reps[:12]:
                            b2 = bd.copy(); b2.push_uci(r); walk(b2, i + 1)
                        return
                    if tok not in [m.uci() for m in bd.legal_moves] and tok + "q" not in [m.uci() for m in bd.legal_moves]:
                        flags.append(f"{pid}: illegal line move {tok} in {bd.fen()}"); return
                    if i > 0:
                        inf = eng.analyse(bd, chess.engine.Limit(depth=D - 4), multipv=3)
                        lv = ev(bd, tok, D - 6)
                        for x in inf:
                            u = x["pv"][0].uci(); v = cp(x["score"], bd.turn)
                            if (u != tok and v >= lv - 30 and not (ans.get("mate") and v >= 9000) and v < 9000) or (u != tok and v > lv + 150):
                                flags.append(f"{pid}: ply {i} after {bd.peek().uci()}: {bd.san(x['pv'][0])} ({v}) vs line {tok} ({lv})")
                    b2 = bd.copy(); b2.push_uci(tok if tok in [m.uci() for m in bd.legal_moves] else tok + "q"); walk(b2, i + 1)
                walk(b.copy(), 0)
        elif ans["type"] == "choice":
            vals = {o["id"]: (ev(b, o["move"]), o["ok"]) for o in ans["options"] if "move" in o}
            if vals:
                oks = [v for v, ok in vals.values() if ok]; bads = [v for v, ok in vals.values() if not ok]
                if oks and bads and max(bads) > min(oks) - 40:
                    flags.append(f"{pid}: choice margin small {vals}")
        print(pid, "checked", flush=True)
    eng.quit()
    print("\nFLAGS:\n" + ("\n".join(flags) if flags else "none"))


if __name__ == "__main__":
    main()
