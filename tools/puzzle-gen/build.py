"""Build data/puzzles.json from the content modules.

  python3 tools/puzzle-gen/build.py            write data/puzzles.json
  python3 tools/puzzle-gen/build.py --check    only compare with data/puzzles.json (exit 1 if different)
  python3 tools/puzzle-gen/build.py --out F    write to another file

After writing, run `python3 tools/build.py` (site pages + validation) and the tests.
Note: exercises edited in tools/puzzle-editor.html must also be changed here,
otherwise the next build overwrites them.
"""
import argparse, json, os, sys
import chess
from load import load
from engine import ROOT, position


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", default=os.path.join(ROOT, "data", "puzzles.json"))
    ap.add_argument("--check", action="store_true")
    a = ap.parse_args()
    col, _ = load()
    ids = [p["id"] for p in col["puzzles"]]
    assert len(set(ids)) == len(ids), "duplicate ids"
    for p in col["puzzles"]:
        assert position(p).is_valid(), p["id"]
    text = json.dumps(col, ensure_ascii=False, indent=1)
    if a.check:
        cur = open(a.out, encoding="utf-8").read().rstrip("\n")
        if cur != text:
            print("data/puzzles.json differs from the generator output"); sys.exit(1)
        print("data/puzzles.json matches the generator (%d exercises)" % len(ids)); return
    with open(a.out, "w", encoding="utf-8") as f:
        f.write(text)
    print("%d exercises written to %s" % (len(ids), os.path.relpath(a.out, ROOT)))


if __name__ == "__main__":
    main()
