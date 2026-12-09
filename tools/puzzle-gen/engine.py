"""Find and start Stockfish for the puzzle tools.

Order:
1. QGZ_STOCKFISH environment variable: the command to run, e.g.
   QGZ_STOCKFISH="stockfish" or QGZ_STOCKFISH="node /path/stockfish-nnue-16.js"
2. the npm package in this repository: node_modules/stockfish/src/stockfish-nnue-16.js
   (install it once with: npm install --no-save stockfish@16.0.0)
3. a `stockfish` binary on the PATH
"""
import os, shlex, shutil
import chess, chess.engine

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))


def command():
    env = os.environ.get("QGZ_STOCKFISH")
    if env:
        return shlex.split(env)
    js = os.path.join(ROOT, "node_modules", "stockfish", "src", "stockfish-nnue-16.js")
    if os.path.exists(js):
        return ["node", js]
    exe = shutil.which("stockfish")
    if exe:
        return [exe]
    raise SystemExit("Stockfish not found. Run `npm install --no-save stockfish@16.0.0` "
                     "or set QGZ_STOCKFISH to a Stockfish command.")


def open_engine():
    return chess.engine.SimpleEngine.popen_uci(command(), timeout=60)


def cp(score, turn):
    """Centipawns from the point of view of `turn` (mate = +-10000 minus distance)."""
    return score.pov(turn).score(mate_score=10000)


def position(p):
    """Start position of an exercise (fen or line of UCI moves)."""
    if "line" in p:
        b = chess.Board()
        for u in p["line"]:
            b.push_uci(u)
        return b
    return chess.Board(p["fen"])
