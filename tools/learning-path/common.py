"""Shared helpers for the training-puzzle pipeline (Puzzles mode).

Engine: QGZ_STOCKFISH (command) or a `stockfish` binary on the PATH.
"""
import os, shlex, shutil
import chess, chess.engine

VAL = {chess.PAWN: 1, chess.KNIGHT: 3, chess.BISHOP: 3, chess.ROOK: 5, chess.QUEEN: 9, chess.KING: 0}
MATE = 10000


def engine_cmd():
    env = os.environ.get("QGZ_STOCKFISH")
    if env:
        return shlex.split(env)
    exe = shutil.which("stockfish")
    if exe:
        return [exe]
    raise SystemExit("Stockfish not found: set QGZ_STOCKFISH")


def open_engine(threads=1, hash_mb=64):
    e = chess.engine.SimpleEngine.popen_uci(engine_cmd(), timeout=120)
    e.configure({"Threads": threads, "Hash": hash_mb})
    return e


def material(board, color):
    s = 0
    for p in board.piece_map().values():
        v = VAL[p.piece_type]
        s += v if p.color == color else -v
    return s


def sc(score, color):
    """Score (PovScore) as centipawns for `color`; mate = +-(10000 - plies)."""
    return score.pov(color).score(mate_score=MATE)


def is_mate_score(v):
    return abs(v) >= MATE - 500


def multipv(engine, board, n, nodes):
    infos = engine.analyse(board, chess.engine.Limit(nodes=nodes), multipv=n)
    out = []
    for i in infos:
        if "pv" not in i or not i["pv"]:
            continue
        out.append((i["pv"][0], sc(i["score"], board.turn), i["pv"]))
    return out
