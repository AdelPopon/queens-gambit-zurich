"""Engine lab for trying candidate positions before writing an exercise.

  python3 tools/puzzle-gen/lab.py candidates.txt [depth]

Each line:  name | position | candidate moves
  position: a FEN, or "san:1.e4 e5 2.Nf3 ..." (moves from the start), or UCI moves
  candidates: SAN or UCI moves to evaluate (from the side to move)
Prints the engine's top 4 moves, the value of each candidate, the FEN and the main line.
"""
import sys
import chess, chess.engine
from engine import open_engine


def board(spec):
    spec = spec.strip()
    if spec.startswith("san:"):
        b = chess.Board()
        for t in spec[4:].split():
            if t[0].isdigit() and "." in t: t = t.split(".")[-1]
            if t: b.push_san(t)
        return b
    if "/" in spec: return chess.Board(spec)
    b = chess.Board()
    for u in spec.split(): b.push_uci(u)
    return b


def sc(s, turn):
    v = s.pov(turn)
    return f"#{v.mate()}" if v.is_mate() else str(v.score())


def main():
    eng = open_engine()
    D = int(sys.argv[2]) if len(sys.argv) > 2 else 18
    for raw in open(sys.argv[1], encoding="utf-8"):
        if not raw.strip() or raw.startswith("#"): continue
        name, spec, cands = [x.strip() for x in raw.split("|")]
        try: b = board(spec)
        except Exception as e: print(name, "BAD POSITION", e); continue
        if not b.is_valid(): print(name, "INVALID", b.status()); continue
        info = eng.analyse(b, chess.engine.Limit(depth=D), multipv=4)
        top = " ".join(f"{b.san(i['pv'][0])}({sc(i['score'], b.turn)})" for i in info)
        out = []
        for u in cands.split():
            try:
                try: m = b.parse_san(u)
                except Exception: m = chess.Move.from_uci(u)
                assert m in b.legal_moves
            except Exception:
                out.append(f"{u}:ILLEGAL"); continue
            bb = b.copy(); bb.push(m)
            if bb.is_checkmate(): out.append(f"{u}:MATE"); continue
            i = eng.analyse(bb, chess.engine.Limit(depth=D - 2))
            v = i["score"].pov(b.turn)
            out.append(f"{u}:{'#' + str(v.mate()) if v.is_mate() else v.score()}")
        print(f"{name}: top {top} || {' '.join(out)}  [{b.fen()}] pv:{b.variation_san(info[0]['pv'][:6])}", flush=True)
    eng.quit()


if __name__ == "__main__":
    main()
