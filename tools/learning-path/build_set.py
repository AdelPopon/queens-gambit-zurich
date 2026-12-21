"""Choose and write the new Learning Path exercises.

Usage: python3 build_set.py OUT.json
Reads the position pools in /tmp/mine (or LP_POOLS), builds exercises with
make_exercises.py, assigns path, topic, level and checkpoints, and writes a
JSON list that tools/puzzle-gen/content/c_lp2.py adds to data/puzzles.json.

Targets (QGZ, 21.12.2026): 243 new exercises, Medium 22, Hard 121, Extra Hard 100,
spread over the four paths with weight on strategy, defence and decisions.
Hand-written exercises (real games, compare positions) come from hand.py.
"""
import sys, json, glob, os, random, collections
import chess
import make_exercises as M
from analyse import theme, material, outpost

OUT = sys.argv[1]
POOL = os.environ.get("LP_POOLS", "/tmp/mine")
rng = random.Random(2112)
TRAIN = {p["fen"] for p in json.load(open(os.path.join(os.path.dirname(__file__), "../../data/training-puzzles.json")))["puzzles"]}
OLD = json.load(open(os.path.join(os.path.dirname(__file__), "../../data/puzzles.json")))
OLD_FEN = {p.get("fen") for p in OLD["puzzles"]}

# target per path: (Medium, Hard, Extra Hard) — includes the hand-written ones
TARGET = {"principles": (6, 40, 34), "tactics": (6, 32, 22), "endgames": (5, 28, 22), "openings": (5, 21, 22)}
TOPICS = {t["id"]: [x["id"] for x in t["topics"]] for t in OLD["tracks"]}

THEME_TOPIC = {"castle": "king", "develop": "development", "space": "centre", "break": "structure", "openfile": "activity",
               "halfopen": "activity", "outpost": "activity", "activate": "activity", "passed": "conversion", "prophylaxis": "prophylaxis"}


def load(pattern):
    out = []
    for f in sorted(glob.glob(os.path.join(POOL, pattern))):
        for l in open(f):
            d = json.loads(l)
            if d["fen"] in TRAIN or d["fen"] in OLD_FEN:
                continue
            out.append(d)
    return out


def endgame_topic(b):
    pcs = [p.piece_type for p in b.piece_map().values() if p.piece_type not in (chess.KING, chess.PAWN)]
    if not pcs:
        return "pawn-endings"
    if set(pcs) == {chess.ROOK}:
        return "rook-endings"
    if set(pcs) <= {chess.KNIGHT, chess.BISHOP}:
        return "minor-endings"
    return "technique"


def tactic_topic(c):
    b = chess.Board(c["fen"]); m = chess.Move.from_uci(c["line"][0])
    if c["goal"] == "mate":
        return "mate"
    if c["goal"] == "defence":
        return "defence"
    after = b.copy(); after.push(m)
    me = b.turn
    piece = after.piece_at(m.to_square)
    targets = [s for s in after.attacks(m.to_square) if after.piece_at(s) and after.piece_at(s).color != me and
               (after.piece_at(s).piece_type == chess.KING or M.VAL.get(after.piece_at(s).piece_type, 0) >= 3)] if hasattr(M, "VAL") else []
    if len(targets) >= 2:
        return "fork"
    # discovered: a line piece behind the moved piece now attacks something valuable
    for s, p in after.piece_map().items():
        if p.color == me and s != m.to_square and p.piece_type in (chess.BISHOP, chess.ROOK, chess.QUEEN):
            before = set(b.attacks(s)); now = set(after.attacks(s))
            new = [t for t in now - before if after.piece_at(t) and after.piece_at(t).color != me and after.piece_at(t).piece_type in (chess.KING, chess.QUEEN, chess.ROOK)]
            if new:
                return "discovered"
    if piece.piece_type in (chess.BISHOP, chess.ROOK, chess.QUEEN) and any(after.is_pinned(not me, s) for s in after.attacks(m.to_square)):
        return "lines"
    if b.is_capture(m) and c.get("n", 1) >= 2:
        return "removal"
    if c.get("sac") and c.get("n", 1) >= 2:
        return "deflection"
    if c.get("n", 1) >= 3:
        return "combos"
    return "safety"


M.VAL = {chess.PAWN: 1, chess.KNIGHT: 3, chess.BISHOP: 3, chess.ROOK: 5, chess.QUEEN: 9, chess.KING: 0}


def main():
    quiet = load("q*.jsonl")
    ends = load("e*.jsonl")
    opens = load("op*.jsonl")
    tac = load("cls_*.jsonl")
    rng.shuffle(quiet); rng.shuffle(ends); rng.shuffle(opens); rng.shuffle(tac)
    made = []
    seen = set()

    per = collections.Counter()
    CAP = int(os.environ.get("LP_CAP", "7"))       # per path, topic and level

    def full(track, topic, level):
        return per[(track, topic, level)] >= CAP or sum(v for (t, _, _), v in per.items() if t == track) >= 3 * sum(TARGET[track])

    def add(p, track, topic):
        if not p or p["id"] in seen or full(track, topic, p["level"]):
            return False
        per[(track, topic, p["level"])] += 1
        p["track"], p["topic"] = track, topic
        seen.add(p["id"])
        made.append(p)
        print(len(made), track, topic, p.get("activity"), p["level"], file=sys.stderr, flush=True)
        return True

    # ---------------- Principles (quiet middlegame) ----------------
    for src in quiet:
        if src["phase"] != "middlegame":
            continue
        b = chess.Board(src["fen"])
        k, _ = theme(b, src["pv"][0][0], src.get("threat"), src["pv"][0][1])
        topic = THEME_TOPIC.get(k)
        if src["pv"][0][1] >= 160 and k not in ("prophylaxis",):
            topic = "conversion"
        r = rng.random()
        if k == "prophylaxis":
            p = M.prophylaxis(src, "principles", "prophylaxis", 4 if r < .45 else 3, "defensive") if r < .7 else M.opponent(src, "principles", "king", 2 if r < .78 else 3, "defensive")
            add(p, "principles", p and p["topic"] or "prophylaxis")
            continue
        if topic is None:
            p = M.assessment(src, "principles", "plans", 3, "positional") if r < .5 else M.mistake(src, "principles", "plans", 4, "strategic")
            add(p, "principles", "plans")
            continue
        if r < .35:
            p = M.candidates(src, "principles", topic, 4, "strategic")
        elif r < .7:
            p = M.plan_choice(src, "principles", "plans" if r < .5 else topic, 3, "strategic")
        elif r < .85:
            p = M.mistake(src, "principles", topic, 4, "positional")
        else:
            p = M.assessment(src, "principles", topic, 2 if r < .9 else 3, "positional")
        add(p, "principles", p and p["topic"] or topic)

    # ---------------- Endgames ----------------
    for src in ends + [q for q in quiet if q["phase"] == "endgame"]:
        b = chess.Board(src["fen"])
        topic = endgame_topic(b)
        k, _ = theme(b, src["pv"][0][0], src.get("threat"), src["pv"][0][1])
        if k == "king" and topic == "pawn-endings":
            topic = "opposition"
        r = rng.random()
        if r < .12:
            p = M.opponent(src, "endgames", topic, 2, "endgame") or M.assessment(src, "endgames", topic, 2, "endgame")
            if add(p, "endgames", topic):
                continue
        if k is None:
            p = M.mistake(src, "endgames", topic, 4, "endgame") if r < .5 else M.assessment(src, "endgames", topic, 3, "endgame")
        elif r < .4:
            p = M.candidates(src, "endgames", topic, 4, "endgame")
        elif r < .75:
            p = M.plan_choice(src, "endgames", topic, 3, "endgame")
        else:
            p = M.mistake(src, "endgames", topic, 4, "endgame")
        add(p, "endgames", topic)
    for c in tac:
        b = chess.Board(c["fen"])
        if len(b.piece_map()) <= 10 and c["goal"] in ("material", "best", "defence"):
            add(M.tactic(c, "endgames", endgame_topic(b), 4 if c["n"] >= 2 else 3, "endgame", xh=c["n"] >= 2), "endgames", endgame_topic(b))

    # ---------------- Openings ----------------
    for src in opens:
        r = rng.random()
        topic = src["topic"]
        if r < .3:
            p = M.candidates(src, "openings", topic, 4, "opening")
        elif r < .55:
            p = M.plan_choice(src, "openings", topic, 3, "opening")
        elif r < .8:
            p = M.mistake(src, "openings", topic, 4 if r < .7 else 3, "opening")
        else:
            p = M.opponent(src, "openings", topic, 2, "opening")
        if p:
            p["opening"] = OPENING_NAME.get(topic)
        add(p, "openings", topic)

    # ---------------- Tactics (and defence) ----------------
    for c in tac:
        b = chess.Board(c["fen"])
        if len(b.piece_map()) <= 10:
            continue
        topic = tactic_topic(c)
        xh = c["n"] >= 2 and rng.random() < .55
        lvl = 4 if xh else (3 if c["n"] >= 2 or c["goal"] == "defence" else 2)
        add(M.tactic(c, "tactics", topic, lvl, "defensive" if c["goal"] == "defence" else "tactical", xh=xh), "tactics", topic)
    # opponent's perspective for loose pieces (tactics/safety)
    for src in quiet:
        if src["phase"] == "middlegame":
            add(M.opponent(src, "tactics", "safety", 2 if rng.random() < .5 else 3, "defensive"), "tactics", "safety")

    json.dump(made, open(OUT, "w"), ensure_ascii=False, indent=0)
    cnt = collections.Counter((p["track"], p["level"]) for p in made)
    print(sorted(cnt.items()), len(made))


OPENING_NAME = {
    "italian": M.T("Italian Game", "Italienische Partie"), "queens-gambit": M.T("Queen's Gambit", "Damengambit"),
    "sicilian": M.T("Sicilian Defence", "Sizilianische Verteidigung"), "french-caro": M.T("French / Caro-Kann", "Französisch / Caro-Kann"),
    "london": M.T("London System", "Londoner System"), "colle": M.T("Colle System", "Colle-System"),
    "grand-prix": M.T("Grand Prix Attack", "Grand-Prix-Angriff"), "flexibility": M.T("Off the beaten track", "Abseits der Theorie"),
}

if __name__ == "__main__":
    main()
    sys.stdout.flush(); os._exit(0)
