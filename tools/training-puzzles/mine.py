"""Mine candidate puzzle positions from engine games with occasional mistakes.

Usage: python3 mine.py OUT.jsonl GAMES SEED
Each line: {"fen", "last", "s1", "s2", "kind"} where s1/s2 are the best and
second-best scores (centipawns, side to move) from a fast multi-PV search.
Candidates are verified and classified later by verify.py.
"""
import sys, json, random
import chess
from common import open_engine, multipv, material

out, games, seed = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
# optional: "mate" = keep only short forced mates (mate in 2-5), with more mistakes in the games
KEEP_HOLD = not (len(sys.argv) > 4 and sys.argv[4] == "win")
MATE_ONLY = len(sys.argv) > 4 and sys.argv[4] == "mate"
P_BEST, P_MULTI = (0.62, 0.86) if MATE_ONLY else (0.78, 0.92)
rng = random.Random(seed)
eng = open_engine()
seen = set()
f = open(out, "a")
for g in range(games):
    b = chess.Board()
    weak = rng.choice([chess.WHITE, chess.BLACK])  # mate mode: one side makes many more mistakes
    last = None
    for ply in range(160):
        if b.is_game_over(claim_draw=True):
            break
        opening = ply < 10
        pv = multipv(eng, b, 5 if opening else (2 if MATE_ONLY else 3), 8000 if opening else (9000 if MATE_ONLY else 14000))
        if not pv:
            break
        if not opening and len(pv) >= 2 and ply >= 12:
            s1, s2 = pv[0][1], pv[1][1]
            kind = None
            if MATE_ONLY:
                from common import is_mate_score, MATE
                moves = MATE - s1  # python-chess: mate in n moves scores MATE - n
                if is_mate_score(s1) and s1 > 0 and 2 <= moves <= 4 and not (is_mate_score(s2) and s2 > 0):
                    kind = "win"
            elif s1 >= 150 and s2 <= s1 - 200:
                kind = "win"
            elif -250 <= s1 < 150 and s2 <= s1 - 220:
                kind = "hold"
            bal = material(b, b.turn)
            lim = 9 if MATE_ONLY else 4
            if kind and -lim <= bal <= lim and len(b.piece_map()) >= 7:
                key = b.board_fen() + (" w" if b.turn else " b")
                if key not in seen:
                    seen.add(key)
                    f.write(json.dumps({"fen": b.fen(), "last": last, "s1": s1, "s2": s2, "kind": kind}) + "\n")
                    f.flush()
        # choose the move
        r = rng.random()
        if opening:
            best = pv[0][1]
            good = [m for m, s, _ in pv if s >= best - 60]
            mv = rng.choice(good)
        elif MATE_ONLY and b.turn == weak and r < 0.5:
            mv = pv[0][0]
        elif MATE_ONLY and b.turn == weak:
            mv = rng.choice(list(b.legal_moves)) if r > 0.8 else rng.choice([m for m, _, _ in pv])
        elif MATE_ONLY and r < 0.9:
            mv = pv[0][0]
        elif r < P_BEST:
            mv = pv[0][0]
        elif r < P_MULTI:
            mv = rng.choice([m for m, _, _ in pv])
        else:
            mv = rng.choice(list(b.legal_moves))
        last = mv.uci()
        b.push(mv)
    print("game", g, "plies", b.ply(), file=sys.stderr, flush=True)
eng.quit()
