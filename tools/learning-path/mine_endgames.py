"""Find quiet, instructive positions for the Learning Path (strategy, defence,
decisions): engine games with small mistakes; keep positions where the best move
is quiet and clearly better than most alternatives, without a forced material win.

Usage: python3 mine_quiet.py OUT.jsonl GAMES SEED
Each line: fen, last, ply, pv list [(uci, score)], threat (opponent's best if we
could pass: uci and score for us), phase.
"""
import sys, json, random
import chess
from common import open_engine, multipv, material, is_mate_score

out, games, seed = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
rng = random.Random(seed)
eng = open_engine(hash_mb=128)
f = open(out, "a")
seen = set()
for g in range(games):
    b = chess.Board()
    last = None
    for ply in range(150):
        if b.is_game_over(claim_draw=True):
            break
        opening = ply < 10
        pv = multipv(eng, b, 5 if opening else 4, 8000 if opening else 60000)
        if not pv:
            break
        if not opening and ply >= 40 and len(pv) >= 4 and len(b.piece_map()) <= 13:
            s = [x[1] for x in pv]
            m0 = pv[0][0]
            quiet = not b.is_capture(m0) and not b.gives_check(m0) and m0.promotion is None
            if quiet and abs(s[0]) <= 300 and not is_mate_score(s[0]) and s[0] - s[2] >= 60 and not b.is_check():
                key = b.board_fen() + str(b.turn)
                if key not in seen:
                    seen.add(key)
                    deep = multipv(eng, b, 4, 400000)
                    ds = [x[1] for x in deep]
                    if len(deep) >= 3 and deep[0][0] == m0 and ds[0] - ds[2] >= 60 and abs(ds[0]) <= 300:
                        # material along the main line: no forced material win
                        bb = b.copy(); me = b.turn; m_0 = material(b, me); gain = 0
                        for i, m in enumerate(deep[0][2][:6]):
                            bb.push(m)
                            if i % 2 == 1: gain = max(gain, material(bb, me) - m_0)
                        thr = None
                        nb = b.copy(); nb.push(chess.Move.null())
                        if nb.is_valid():
                            t = multipv(eng, nb, 1, 200000)
                            if t: thr = [t[0][0].uci(), -t[0][1]]
                        pieces = len(b.piece_map())
                        f.write(json.dumps({"fen": b.fen(), "last": last, "ply": ply, "gain": gain,
                                            "pv": [[x[0].uci(), x[1], [m.uci() for m in x[2][:8]]] for x in deep],
                                            "threat": thr, "pieces": pieces,
                                            "phase": "endgame" if pieces <= 12 else "middlegame"}) + "\n")
                        f.flush()
        r = rng.random()
        if opening:
            best = pv[0][1]
            mv = rng.choice([m for m, sc, _ in pv if sc >= best - 50])
        elif r < 0.88:
            mv = pv[0][0]
        elif r < 0.97:
            mv = rng.choice([m for m, sc, _ in pv[:3] if sc >= pv[0][1] - 120] or [pv[0][0]])
        else:
            mv = rng.choice([m for m, _, _ in pv])
        last = mv.uci()
        b.push(mv)
    print("game", g, file=sys.stderr, flush=True)
