"""Evaluate every legal move of one or more FENs (useful for endgames: is the solution unique?).

  python3 tools/puzzle-gen/allmoves.py "FEN" ["FEN" ...]
"""
import sys
import chess, chess.engine
from engine import open_engine, cp


def main():
    eng = open_engine()
    for fen in sys.argv[1:]:
        b = chess.Board(fen)
        if not b.is_valid(): print(fen, "INVALID"); continue
        res = []
        for m in b.legal_moves:
            bb = b.copy(); bb.push(m)
            if bb.is_checkmate(): res.append((b.san(m), 10000)); continue
            i = eng.analyse(bb, chess.engine.Limit(depth=20))
            res.append((b.san(m), -cp(i["score"], bb.turn)))
        res.sort(key=lambda x: -x[1])
        print(fen, " ".join(f"{s}:{v}" for s, v in res), flush=True)
    eng.quit()


if __name__ == "__main__":
    main()
