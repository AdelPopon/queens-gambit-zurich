"""Search random king and pawn endings with exactly one winning move (raw material for endgame exercises).

  python3 tools/puzzle-gen/search_pawn_endings.py kpk  [seed] [count]   king + pawn vs king
  python3 tools/puzzle-gen/search_pawn_endings.py kpkp [seed] [count]   king + pawn vs king + pawn

Every result still needs a human look: is the idea instructive, and can it be explained truthfully?
"""
import random, sys
import chess, chess.engine
from engine import open_engine, cp

SQ = chess.parse_square


def kpk(rnd):
    p = rnd.choice(["e3", "e4", "d4", "d3", "c4"]); pf = SQ(p)
    wk = rnd.choice([s for s in chess.SQUARES if chess.square_distance(s, pf) <= 2 and s != pf])
    bk = rnd.choice([s for s in chess.SQUARES if chess.square_distance(s, pf) <= 3 and chess.square_rank(s) > chess.square_rank(pf) and chess.square_distance(s, wk) > 1])
    b = chess.Board(None)
    b.set_piece_at(wk, chess.Piece(chess.KING, True)); b.set_piece_at(bk, chess.Piece(chess.KING, False))
    b.set_piece_at(pf, chess.Piece(chess.PAWN, True)); b.turn = True
    return b


def kpkp(rnd):
    wp = SQ(rnd.choice(["a4", "b4", "g4", "h4", "a5", "b5", "c4", "f4"]))
    bp = SQ(rnd.choice(["a5", "b5", "g5", "h5", "c5", "f5", "d5", "e5", "a4", "h4"]))
    if bp == wp or chess.square_file(bp) == chess.square_file(wp): return None
    sqs = [s for s in chess.SQUARES if s not in (wp, bp) and 0 < chess.square_rank(s) < 7]
    wk, bk = rnd.sample(sqs, 2)
    if chess.square_distance(wk, bk) < 2: return None
    b = chess.Board(None)
    b.set_piece_at(wk, chess.Piece(chess.KING, True)); b.set_piece_at(bk, chess.Piece(chess.KING, False))
    b.set_piece_at(wp, chess.Piece(chess.PAWN, True)); b.set_piece_at(bp, chess.Piece(chess.PAWN, False)); b.turn = True
    return b


def main():
    kind = sys.argv[1]; rnd = random.Random(int(sys.argv[2]) if len(sys.argv) > 2 else 1)
    want = int(sys.argv[3]) if len(sys.argv) > 3 else 8
    make = {"kpk": kpk, "kpkp": kpkp}[kind]
    eng = open_engine(); found = tries = 0
    while found < want and tries < 40 * want:
        tries += 1
        b = make(rnd)
        if b is None or not b.is_valid(): continue
        res = []
        for m in b.legal_moves:
            bb = b.copy(); bb.push(m)
            res.append((b.san(m), -cp(eng.analyse(bb, chess.engine.Limit(depth=16))["score"], bb.turn)))
        win = [r for r in res if r[1] > 800]; draw = [r for r in res if abs(r[1]) < 60]
        if len(win) == 1 and len(draw) >= 2:
            found += 1
            print(b.fen(), "WIN:", win[0][0], " ".join(f"{s}:{v}" for s, v in sorted(res, key=lambda x: -x[1])), flush=True)
    eng.quit()


if __name__ == "__main__":
    main()
