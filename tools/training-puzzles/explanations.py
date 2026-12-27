"""Explanations of the Puzzles mode: tools/training-puzzles/explanations/*.txt -> data/training-explanations.json.

Each puzzle has three lines: the id without "qp-", the English text, the German text. Called by
tools/build.py; it stops when a puzzle has no text, a text has no puzzle, or an id comes twice."""
import json
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]


def build():
    ids = [p["id"] for p in json.loads((ROOT / "data" / "training-puzzles.json").read_text())["puzzles"]]
    texts, bad = {}, []
    for f in sorted((HERE / "explanations").glob("*.txt")):
        lines = [x.strip() for x in f.read_text().splitlines() if x.strip()]
        if len(lines) % 3:
            sys.exit(f"{f.name}: each puzzle needs three lines (id, English, German)")
        for i in range(0, len(lines), 3):
            key = "qp-" + lines[i]
            if not re.fullmatch(r"qp-[0-9a-f]{8}", key) or key in texts:
                bad.append(f"{f.name}: {lines[i]} is not an id or comes twice")
            texts[key] = {"en": lines[i + 1], "de": lines[i + 2]}
    bad += [f"{i}: no explanation" for i in ids if i not in texts]
    bad += [f"{i}: no such puzzle" for i in texts if i not in set(ids)]
    if bad:
        sys.exit("Explanations of the Puzzles mode:\n  - " + "\n  - ".join(bad))
    out = {"version": 1, "texts": {i: texts[i] for i in ids}}
    (ROOT / "data" / "training-explanations.json").write_text(
        json.dumps(out, ensure_ascii=False, separators=(",", ":")) + "\n")


if __name__ == "__main__":
    build()
