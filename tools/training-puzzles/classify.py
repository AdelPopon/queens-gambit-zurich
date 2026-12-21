"""Verify and classify mined candidates with Stockfish.

Usage: python3 classify.py IN.jsonl OUT.jsonl [NODES]
For every candidate it builds the solution line (the learner's moves must be
"only moves"; the opponent answers with the engine's best reply), sorts it
into one of four goals and records features for the difficulty grading:

  mate      the line ends in checkmate (any mating move is accepted at the end)
  material  the line wins at least 2 points of material that cannot be won back
  defence   the side to move faces a threat (null-move check) and only one
            move holds the position
  best      one clearly best move gives a winning advantage without a direct
            material gain in the line (positional or quiet key move)
"""
import sys, json
import chess, chess.engine
from common import open_engine, multipv, material, is_mate_score, sc, VAL, MATE

inp, outp = sys.argv[1], sys.argv[2]
NODES = int(sys.argv[3]) if len(sys.argv) > 3 else 600000
eng = open_engine(hash_mb=128)


def unique(pv, final_mate_ok=False):
    """Is pv[0] the only good move? Returns (ok, reason)."""
    if not pv:
        return False
    s1 = pv[0][1]
    if len(pv) < 2:
        return True  # only one legal move: not a puzzle step, handled by caller
    s2 = pv[1][1]
    if is_mate_score(s1) and s1 > 0:
        # another mate is fine only if it is at least two moves slower
        if is_mate_score(s2) and s2 > 0:
            return (MATE - s2) >= (MATE - s1) + 2
        return True
    return s1 >= 200 and s2 <= min(s1 - 250, 150)


def discovery_depth(board, move, maxd=12):
    found = {}
    with eng.analysis(board, chess.engine.Limit(depth=maxd)) as an:
        for info in an:
            if "depth" in info and "pv" in info and info.get("multipv", 1) == 1:
                found[info["depth"]] = info["pv"][0]
    d_ok = maxd + 1
    for d in sorted(found, reverse=True):
        if found[d] == move:
            d_ok = d
        else:
            break
    return d_ok


def is_sacrifice(board, move):
    """After the move, can the opponent take the moved piece and come out ahead?"""
    mover = board.turn
    m0 = material(board, mover)
    b = board.copy()
    b.push(move)
    to = move.to_square
    caps = [m for m in b.legal_moves if m.to_square == to]
    worst = None
    for c in caps:
        b.push(c)
        # best recapture for the mover (one ply), else just material
        best = material(b, mover)
        for r in b.legal_moves:
            if r.to_square == to:
                b.push(r)
                best = max(best, material(b, mover))
                b.pop()
        b.pop()
        worst = best if worst is None else min(worst, best)
    return worst is not None and worst < m0


def threat(board):
    """Score (for the side to move) if it could pass: big negative = a threat."""
    if board.is_check():
        return None
    b = board.copy()
    b.push(chess.Move.null())
    if not b.is_valid():
        return None
    pv = multipv(eng, b, 1, NODES // 2)
    return -pv[0][1] if pv else None


def build(board):
    """Return dict with the solution line and goal, or None."""
    me = board.turn
    m0 = material(board, me)
    b = board.copy()
    line = []
    first = None
    for step in range(4):
        pv = multipv(eng, b, 3, NODES)
        if len(pv) < 2:
            return None
        if step == 0:
            first = pv
        s1 = pv[0][1]
        mv = pv[0][0]
        # final mating move: every mate is accepted, so no uniqueness needed
        bb = b.copy(); bb.push(mv)
        if bb.is_checkmate():
            line.append(mv.uci())
            return {"line": line, "goal": "mate", "s1": first[0][1], "s2": first[1][1]}
        if not unique(pv):
            return {"partial": line, "s1": first[0][1], "s2": first[1][1],
                    "pvgain": pv_gain(board, first[0][2]) if line else 0}
        line.append(mv.uci())
        b.push(mv)
        if is_mate_score(s1) and s1 > 0:
            # mate line: continue with the best defence
            rep = multipv(eng, b, 1, NODES)
            if not rep:
                return None
            line.append(rep[0][0].uci()); b.push(rep[0][0])
            continue
        rep = multipv(eng, b, 1, NODES)
        if not rep:
            return None
        after = b.copy(); after.push(rep[0][0])
        if material(after, me) - m0 >= 2:
            # gain holds after the best reply: the line ends with the learner's move
            return {"line": line, "goal": "material", "s1": first[0][1], "s2": first[1][1],
                    "gain": material(after, me) - m0}
        line.append(rep[0][0].uci()); b.push(rep[0][0])
    return {"partial": line, "s1": first[0][1], "s2": first[1][1], "pvgain": pv_gain(board, first[0][2])}


def pv_gain(board, pv, plies=8):
    """Largest material gain (after an opponent move) along the engine's line."""
    me = board.turn
    m0 = material(board, me)
    b = board.copy()
    best = 0
    for i, m in enumerate(pv[:plies]):
        b.push(m)
        if i % 2 == 1:
            best = max(best, material(b, me) - m0)
    return best


fo = open(outp, "a")
for raw in open(inp):
    c = json.loads(raw)
    board = chess.Board(c["fen"])
    if not board.is_valid():
        continue
    try:
        r = build(board)
        if r is None:
            continue
        goal = r.get("goal")
        line = r.get("line")
        if goal is None:
            first_line = r["partial"][:1]
            if not first_line:
                # first move not unique: maybe a defence position
                pv = multipv(eng, board, 3, NODES)
                if len(pv) < 2:
                    continue
                s1, s2 = pv[0][1], pv[1][1]
                if -150 <= s1 <= 200 and s2 <= s1 - 250 and not is_mate_score(s1):
                    tv = threat(board)
                    legal = board.legal_moves.count()
                    if (tv is not None and tv <= s1 - 250 and tv <= -200) or (board.is_check() and legal >= 3):
                        goal, line = "defence", [pv[0][0].uci()]
                        r["s1"], r["s2"] = s1, s2
                if goal is None:
                    continue
            else:
                s1 = r["s1"]
                if is_mate_score(s1) or s1 > 900:
                    continue
                if r.get("pvgain", 0) >= 2:
                    goal, line = "material", r["partial"]
                    r["gain"] = r["pvgain"]
                    if len(line) % 2 == 0:
                        line = line[:-1]
                else:
                    goal, line = "best", first_line
        if goal == "best":
            tv = threat(board)
            if tv is not None and tv <= -200 and r["s1"] <= 250:
                goal = "defence"
        mv = chess.Move.from_uci(line[0])
        feat = {
            "n": (len(line) + 1) // 2,
            "capture": board.is_capture(mv),
            "check": board.gives_check(mv),
            "sac": is_sacrifice(board, mv),
            "legal": board.legal_moves.count(),
            "depth": discovery_depth(board, mv),
            "pieces": len(board.piece_map()),
        }
        if feat["legal"] < 5:
            continue
        # hanging piece taken in one move: too elementary
        if goal == "material" and feat["n"] == 1 and feat["capture"] and feat["depth"] <= 2:
            target = board.piece_at(mv.to_square)
            if target and not board.is_attacked_by(not board.turn, mv.to_square):
                continue
        out = dict(c, goal=goal, line=line, s1=r["s1"], s2=r["s2"], gain=r.get("gain"), **feat)
        fo.write(json.dumps(out) + "\n"); fo.flush()
        print(goal, feat, file=sys.stderr, flush=True)
    except chess.engine.EngineError as e:
        print("engine error", e, file=sys.stderr)
eng.quit()
