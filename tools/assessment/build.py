#!/usr/bin/env python3
"""Chooses the exercises for the Chess Skills Assessment and writes data/assessment.json.

  python3 tools/assessment/build.py --scan     evaluates the exercises with Stockfish (about 15 minutes; engine as in
                                               tools/puzzle-gen/engine.py) and keeps the numbers in scan.json
  python3 tools/assessment/build.py            chooses from scan.json

An exercise of the Learning Path is used only if it is clear without any help:
- one move or one answer to give (no tapping of squares), and at most one chance in three by guessing;
- no two answers that read the same;
- a move: no other move is as good as the ones accepted (winning chances within 6 points of 100; for "mate"
  exercises any mate is accepted anyway);
- answers that are moves of the side to play: the right one is really the best by the same measure.
The exercises themselves are not changed. After changes to exercises run --scan again: exercises without numbers are left out.
"""
import collections, json, math, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, "..", "..")
SCAN = os.path.join(HERE, "scan.json"); OUT = os.path.join(ROOT, "data", "assessment.json")
sys.path.insert(0, os.path.join(ROOT, "tools", "puzzle-gen"))


def win(cp):
    return 100 / (1 + math.exp(-0.00368208 * cp))


def key(p):
    """changes when the position or the answers change"""
    import hashlib
    a = p["answer"]
    return hashlib.md5(json.dumps([p.get("fen"), p.get("line"), a.get("lines"), a.get("goodMoves") and [g["move"] for g in a["goodMoves"]], [[o["label"]["en"], bool(o.get("ok"))] for o in a.get("options", [])]], sort_keys=True).encode()).hexdigest()[:8]


def scan(P):
    import chess, chess.engine
    from engine import open_engine, cp, position
    old = json.load(open(SCAN)) if os.path.exists(SCAN) else {}
    eng = open_engine()

    def ev(b, m):
        b = b.copy(); b.push(m)
        if b.is_checkmate(): return 9999
        if b.is_game_over(): return 0
        return -cp(eng.analyse(b, chess.engine.Limit(depth=15, time=2))["score"], b.turn)

    def san(b, s):
        s = re.sub(r"^\.\.\.|^\d+\.+", "", s.strip())
        m = re.match(r"(O-O-O|O-O|[NBRQK]?[a-h]?[1-8]?x?[a-h][1-8](=[NBRQ])?)[+#]?", s)
        try: return b.parse_san(m.group(0)) if m else None
        except ValueError: return None

    for p in P:
        a = p["answer"]; k = key(p)
        if a["type"] == "squares" or old.get(p["id"], {}).get("key") == k: continue
        b = position(p); r = {"key": k}
        if a["type"] == "move":
            r["top"] = [[x["pv"][0].uci(), cp(x["score"], b.turn)] for x in eng.analyse(b, chess.engine.Limit(depth=16, time=4), multipv=5)]
            r["acc"] = {}
            for u in {l[0] for l in a["lines"]} | {g["move"] for g in a.get("goodMoves", [])}:
                m = chess.Move.from_uci(u); m = m if m in b.legal_moves else chess.Move.from_uci(u + "q")
                r["acc"][u] = ev(b, m)
        else:
            ms = [(o["id"], bool(o.get("ok")), san(b, o["label"]["en"])) for o in a["options"]]
            if p.get("activity") != "opponent" and all(m for _, _, m in ms): r["opt"] = [[i, ok, ev(b, m)] for i, ok, m in ms]
        old[p["id"]] = r
        json.dump(old, open(SCAN, "w"), separators=(",", ":"), sort_keys=True)
    eng.quit()


def kind(p):
    a, tr, move = p.get("activity"), p["track"], p["answer"]["type"] == "move"
    if a in ("assessment", "compare"): return "position"
    if a == "candidates": return "candidates"
    if a == "plan": return "plan"
    if a in ("opponent", "prophylaxis"): return "opponent"
    if tr == "tactics": return "tactics" if move else "position"
    if a == "mistake": return "tactics"
    if move: return "best"
    return {"endgames": "endgame", "openings": "opening"}.get(tr, "position")


def why_not(p, s):
    a = p["answer"]
    if a["type"] == "squares": return "squares"
    if s.get("key") != key(p): return "not evaluated"
    if a["type"] == "choice":
        o = a["options"]; labels = [x["label"]["en"] for x in o]
        if len(set(labels)) < len(labels): return "same answer twice"
        if sum(bool(x.get("ok")) for x in o) * 3 > len(o): return "easy to guess"
        if "opt" in s:
            ok = min(v for _, k, v in s["opt"] if k); bad = max(v for _, k, v in s["opt"] if not k)
            if win(bad) > win(ok) - 3: return "answers too close"
        return None
    top = dict(s["top"]); best = max(top.get(u, v) for u, v in s["acc"].items())
    counted = re.search(r"mate in|in one move|\(\d moves\)", p["task"]["en"].lower())
    for u, v in s["top"]:
        if any(u == x or u[:4] == x for x in s["acc"]): continue
        if v >= 9000 and best >= 9000 and (v == 9999 and a.get("mate") or counted and v < best): continue      # a longer mate is not what is asked
        if win(v) >= win(best) - 6: return "another move is as good"
    if win(s["top"][0][1]) > win(best) + 6: return "a better move exists"
    return None


def main():
    P = json.load(open(os.path.join(ROOT, "data", "puzzles.json"), encoding="utf-8"))["puzzles"]
    if "--scan" in sys.argv: scan(P)
    S = json.load(open(SCAN)); items = {}; no = collections.Counter()
    for p in P:
        w = why_not(p, S.get(p["id"], {}))
        if w: no[w] += 1
        else: items[p["id"]] = kind(p)
    json.dump({"version": 1, "items": items}, open(OUT, "w", encoding="utf-8"), separators=(",", ":")); open(OUT, "a").write("\n")
    by = {p["id"]: p for p in P}
    print(len(items), "exercises;", "left out:", dict(no))
    for t in ("principles", "tactics", "endgames", "openings"):
        I = [by[i] for i in items if by[i]["track"] == t]
        print(t, len(I), "levels", dict(sorted(collections.Counter(p["level"] for p in I).items())), "kinds", dict(collections.Counter(items[p["id"]] for p in I)), "units", dict(collections.Counter(p["topic"] for p in I)))


if __name__ == "__main__":
    main()
