"""Pick the published set of new Learning Path exercises and mark checkpoints.

Usage: python3 select_lp.py GENERATED.json OUT.json [--exclude ids.txt]
Targets per path (Medium, Hard, Extra Hard), 243 in total with the
hand-written exercises (hand.py). Topics are filled in turn so every unit
grows; activities are mixed. Two exercises per topic become the unit's
checkpoint (new positions, tested after the unit).
"""
import sys, json, random, collections
from hand import HAND
import os
TARGET = {"principles": (6, 40, 34), "tactics": (6, 32, 22), "endgames": (5, 28, 22), "openings": (5, 21, 22)}
_old = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../data/puzzles.json")))
TOPICS = {t["id"]: [x["id"] for x in t["topics"]] for t in _old["tracks"]}

gen = json.load(open(sys.argv[1]))
out = sys.argv[2]
excl = set()
if "--exclude" in sys.argv:
    excl = set(open(sys.argv[sys.argv.index("--exclude") + 1]).read().split())
rng = random.Random(7)
LEVEL = {2: 0, 3: 1, 4: 2}

chosen = list(HAND)
have = collections.Counter((p["track"], p["level"]) for p in chosen)
pool = collections.defaultdict(list)
for p in gen:
    if p["id"] in excl or p["id"] in {h["id"] for h in HAND}:
        continue
    pool[(p["track"], p["level"])].append(p)

def pick(track, level, need):
        cands = pool[(track, level)]
        rng.shuffle(cands)
        pool[(track, level)] = []
        by_topic = collections.defaultdict(list)
        for p in cands:
            by_topic[p["topic"]].append(p)
        # alternate activities inside a topic
        for t in by_topic:
            by_topic[t].sort(key=lambda p: (collections.Counter(q.get("activity") for q in by_topic[t])[p.get("activity")], rng.random()))
        order = [t for t in TOPICS[track] if by_topic.get(t)]
        picked = []
        while len(picked) < need and any(by_topic[t] for t in order):
            for t in order:
                if by_topic[t] and len(picked) < need:
                    picked.append(by_topic[t].pop(0))
        for t in by_topic:
            pool[(track, level)].extend(by_topic[t])
        return picked


# per level the total is fixed (22 / 121 / 100); a path that runs short passes
# the rest to the paths with more good candidates (principles, endgames first)
for level, li in ((2, 0), (3, 1), (4, 2)):
    short = 0
    for track in TARGET:
        need = TARGET[track][li] - have[(track, level)]
        got = pick(track, level, max(need, 0))
        chosen.extend(got)
        short += max(need, 0) - len(got)
    for track in ("principles", "endgames", "tactics", "openings"):
        if short <= 0:
            break
        got = pick(track, level, short)
        chosen.extend(got)
        short -= len(got)
    if short:
        print(f"WARNING level {level}: {short} missing", file=sys.stderr)

# checkpoints: two per topic, preferably Hard, different activities
by_t = collections.defaultdict(list)
for p in chosen:
    by_t[(p["track"], p["topic"])].append(p)
for key, lst in by_t.items():
    lst = sorted(lst, key=lambda p: (p["level"] != 3, p.get("activity") == "game", rng.random()))
    used_act = set()
    n = 0
    for p in lst:
        if n == 2:
            break
        if p.get("activity") in used_act and len(lst) > 3:
            continue
        p["checkpoint"] = True
        used_act.add(p.get("activity"))
        n += 1

json.dump(chosen, open(out, "w"), ensure_ascii=False, indent=1)
c = collections.Counter((p["track"], p["level"]) for p in chosen)
print(sorted(c.items()), len(chosen), "checkpoints", sum(1 for p in chosen if p.get("checkpoint")))
print(collections.Counter(p.get("activity") for p in chosen))
