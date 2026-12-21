"""Opening positions for the Learning Path: start from typical lines of the
openings taught on the site, let the engine continue with small variety and
keep positions (move 6-14) where one quiet move is clearly better.
Usage: python3 mine_openings.py OUT.jsonl ROUNDS SEED"""
import sys, json, random
import chess
from common import open_engine, multipv, material, is_mate_score

SEEDS = {
    "italian": ["e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3", "e4 e5 Nf3 Nc6 Bc4 Bc5 O-O Nf6 d3 d6", "e4 e5 Nf3 Nc6 Bc4 Nf6 d3 Be7"],
    "queens-gambit": ["d4 d5 c4 e6 Nc3 Nf6 Bg5 Be7", "d4 d5 c4 c6 Nf3 Nf6 Nc3 e6", "d4 d5 c4 dxc4 Nf3 Nf6 e3 e6", "d4 d5 c4 e6 Nc3 Nf6 cxd5 exd5"],
    "sicilian": ["e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6", "e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 Nf6 Nc3 e5", "e4 c5 Nf3 e6 d4 cxd4 Nxd4 Nc6"],
    "french-caro": ["e4 e6 d4 d5 e5 c5 c3 Nc6", "e4 e6 d4 d5 Nc3 Nf6 Bg5 Be7", "e4 c6 d4 d5 e5 Bf5", "e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5"],
    "london": ["d4 d5 Bf4 Nf6 e3 e6 Nf3 c5 c3 Nc6", "d4 Nf6 Bf4 g6 e3 Bg7 Nf3 O-O", "d4 d5 Nf3 Nf6 Bf4 c5 e3 Nc6"],
    "colle": ["d4 d5 Nf3 Nf6 e3 e6 Bd3 c5 c3 Nc6 Nbd2", "d4 Nf6 Nf3 e6 e3 d5 Bd3 Bd6 O-O O-O"],
    "grand-prix": ["e4 c5 Nc3 Nc6 f4 g6 Nf3 Bg7 Bc4 e6", "e4 c5 Nc3 d6 f4 Nc6 Nf3 g6 Bb5"],
    "flexibility": ["e4 e5 Nf3 Nf6 Nxe5 d6 Nf3 Nxe4 d4 d5", "e4 e5 f4 exf4 Nf3 d6 d4 g5", "e4 e5 Nf3 Nc6 Bc4 Nd4 Nxe5 Qg5", "d4 d5 c4 e5 dxe5 d4 Nf3 Nc6"],
}

out, rounds, seed = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
if len(sys.argv) > 4:   # only these topics, e.g. "queens-gambit,italian,london"
    SEEDS = {k: v for k, v in SEEDS.items() if k in sys.argv[4].split(",")}
rng = random.Random(seed)
eng = open_engine(hash_mb=128)
f = open(out, "a")
seen = set()
for r in range(rounds):
    for topic, lines in SEEDS.items():
        b = chess.Board(); hist = []
        for san in rng.choice(lines).split():
            m = b.parse_san(san); hist.append(m.uci()); b.push(m)
        for ply in range(14):
            if b.is_game_over() or b.ply() > 30:
                break
            pv = multipv(eng, b, 4, 60000)
            if len(pv) >= 3 and b.ply() >= 10:
                s = [x[1] for x in pv]; m0 = pv[0][0]
                quiet = not b.is_capture(m0) and not b.gives_check(m0)
                key = b.board_fen() + str(b.turn)
                if quiet and abs(s[0]) <= 250 and s[0] - s[2] >= 50 and key not in seen and not b.is_check():
                    seen.add(key)
                    deep = multipv(eng, b, 4, 400000)
                    ds = [x[1] for x in deep]
                    if len(deep) >= 3 and deep[0][0] == m0 and ds[0] - ds[2] >= 50:
                        thr = None
                        nb = b.copy(); nb.push(chess.Move.null())
                        if nb.is_valid():
                            t = multipv(eng, nb, 1, 200000)
                            if t: thr = [t[0][0].uci(), -t[0][1]]
                        f.write(json.dumps({"topic": topic, "line": hist[:], "fen": b.fen(), "last": hist[-1],
                                            "pv": [[x[0].uci(), x[1], [m.uci() for m in x[2][:8]]] for x in deep],
                                            "threat": thr, "pieces": len(b.piece_map()), "phase": "opening"}) + "\n")
                        f.flush()
            sc0 = pv[0][1]
            mv = pv[0][0] if rng.random() < 0.7 else rng.choice([m for m, sc, _ in pv if sc >= sc0 - 60] or [pv[0][0]])
            hist.append(mv.uci()); b.push(mv)
    print("round", r, file=sys.stderr, flush=True)
