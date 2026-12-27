"""Learning Path, language revision (27.12.2026): simple, exact language, also for children of 7 to 9.
"Simplify the language, not the learning." Applied last in load.py, so these texts win over all others.
c_lang_auto(2).py: the 146 exercises whose texts were made by a formula. c_lang_easy.py: the Easy exercises.
Only texts change: ids, positions, moves, answers, option labels and levels stay as they are."""
import copy, re
from h import T
from c_lang_auto import AUTO, SHARED
from c_lang_auto2 import AFTER
from c_lang_easy import EASY


def apply(puzzles):
    for p in puzzles:   # some exercises share one question object: a change must reach only its own exercise
        if p["id"] in AUTO or p["id"] in EASY:
            p.update({k: copy.deepcopy(p[k]) for k in ("questions", "hints", "answer") if k in p})
    by = {p["id"]: p for p in puzzles}
    for pid, r in AUTO.items():
        auto(by[pid], r)
    for pid, r in EASY.items():
        easy(by[pid], r)


def shared(t):
    """A shared sentence in plain words; a first sentence such as "White to move." is kept."""
    if t["en"] in SHARED:
        return T(*SHARED[t["en"]])
    for en, new in SHARED.items():
        if t["en"].endswith(". " + en):
            return T(t["en"][:-len(en)] + new[0], t["de"].split(". ", 1)[0] + ". " + new[1])
    m = re.match(r"What did (\S+) change\?", t["en"])
    if m:
        de = re.match(r"Was hat (\S+) verändert\?", t["de"]).group(1)
        return T(f"What did {m.group(1)} change? What is attacked or unprotected now?",
                 f"Was hat {de} verändert? Was ist jetzt angegriffen oder ungedeckt?")
    return t


def auto(p, r):
    a = p["answer"]
    p["task"] = shared(p["task"])
    for q in p["questions"]:
        q["q"] = shared(q["q"])
    for h in p["hints"]:
        h["text"] = shared(h["text"])
    p["explanation"], p["takeaway"] = T(*r["expl"]), T(*r["take"])
    if a["type"] == "choice":
        assert set(r["w"]) == {o["id"] for o in a["options"]}, p["id"]
        for o in a["options"]:
            o["why"] = T(*r["w"][o["id"]])
    assert set(r["f"]) == set(p.get("feedback", {})), p["id"]
    if r["f"]:
        p["feedback"] = {m: T(*t) for m, t in r["f"].items()}
    good = a.get("goodMoves", [])
    assert len(good) == (1 if r["g"] else 0), p["id"]
    if good:
        good[0]["text"] = T(*r["g"])
    if p["id"] in AFTER:
        q_en, q_de, new = AFTER[p["id"]]
        a["whyBest"]["q"] = T(q_en, q_de)
        for o in a["whyBest"]["options"]:
            en, de, why_en, why_de = new[o["id"]]
            if en: o["label"] = T(en, de)
            o["why"] = T(why_en, why_de)
    elif a.get("whyBest"):
        ok, win, lose = a["whyBest"]["options"]
        ok["label"] = T(*(x.lstrip(".") for x in r["why"]))   # "d5 ...", as in the question above it
        best = [win["label"][x].split(" ")[0] for x in ("en", "de")]
        other = [lose["label"][x].split(" ")[0] for x in ("en", "de")]
        win["label"] = T(f"{best[0]} wins a piece at once.", f"{best[1]} gewinnt sofort eine Figur.")
        win["why"] = T("No: nobody wins a piece by force here.", "Nein: Hier gewinnt niemand zwingend eine Figur.")
        lose["label"] = T(f"{other[0]} loses the game.", f"{other[1]} verliert die Partie.")
        lose["why"] = T(f"No: {other[0]} is a possible move too. {best[0]} only does more.",
                        f"Nein: Auch {other[1]} ist ein möglicher Zug. {best[1]} leistet nur mehr.")


def easy(p, r):
    """r: only the fields that change. t task, e explanation, r rule, q {index: (q en, q de, a en, a de)},
    h {index: text}, o {option id: comment}, f / g {move: comment}, w {id: (label en, label de[, why en, why de])}"""
    a = p["answer"]
    if "t" in r: p["task"] = T(*r["t"])
    if "e" in r: p["explanation"] = T(*r["e"])
    if "r" in r: p["takeaway"] = T(*r["r"])
    for i, q in r.get("q", {}).items():
        p["questions"][i]["q"] = T(q[0], q[1])
        if len(q) > 2: p["questions"][i]["a"] = T(q[2], q[3])
    for i, t in r.get("h", {}).items():
        p["hints"][i]["text"] = T(*t)
    options = {o["id"]: o for o in a.get("options", [])}
    for i, t in r.get("o", {}).items():
        options[i]["why"] = T(*t)
    for m, t in r.get("f", {}).items():
        assert m in p["feedback"], (p["id"], m)
        p["feedback"][m] = T(*t)
    good = {g["move"]: g for g in a.get("goodMoves", [])}
    for m, t in r.get("g", {}).items():
        good[m]["text"] = T(*t)
    why = {o["id"]: o for o in a.get("whyBest", {}).get("options", [])}
    for i, t in r.get("w", {}).items():
        why[i]["label"] = T(t[0], t[1])
        if len(t) > 2: why[i]["why"] = T(t[2], t[3])
