"""One word for one idea (02.01.2027): the vocabulary shared by Chess Fundamentals, Learning Path and Puzzles.
The table of terms is in PUZZLES.md, "Chess vocabulary". Applied last in load.py.
terms.tsv: exact replacements, one per line: exercise id, old EN, new EN, old DE, new DE (a pair may be empty).
RULES: replacements that are safe in every text. Only texts change, never ids, positions, moves or answers."""
import copy, pathlib, re

NTH = {"first": "1st", "second": "2nd", "third": "3rd", "fourth": "4th", "fifth": "5th", "sixth": "6th", "seventh": "7th", "eighth": "8th"}
NTE = {"erste": 1, "zweite": 2, "dritte": 3, "vierte": 4, "fünfte": 5, "sechste": 6, "siebte": 7, "achte": 8}

RULES = {
    "en": [
        (r"\b(%s) (?:row|rank)\b" % "|".join(NTH), lambda m: NTH[m[1]] + " rank"),
        (r"\bback(-| )row(s?)\b", r"back\1rank\2"), (r"\bBack row\b", "Back rank"),
        (r"(?<!in a )\brow(s?)\b", r"rank\1"), (r"\bRow(s?)\b", r"Rank\1"),
        (r"\bprotector(s?)\b", r"defender\1"),
        (r"\bcover(s|ed|ing)?\b", r"guard\1"), (r"\bCover(s|ed|ing)?\b", r"Guard\1"),
        (r"\b(pawn|rook|queen|piece) ending(s?)\b", r"\1 endgame\2"), (r"\b(the|this) ending\b(?! the (?:pin|game))", r"\1 endgame"),
        (r"\b([Cc])ounter-attack", r"\1ounterattack"),
    ],
    "de": [
        (r"\b(%s)[nr]? Reihe\b" % "|".join(NTE), lambda m: "%d. Reihe" % NTE[m[1]]),
        (r"\bBeschützer", "Verteidiger"),
        (r"\bAbtausch(s|es|e|en)?\b", r"Tausch\1"), (r"\babtauschen\b", "tauschen"), (r"\babzutauschen\b", "zu tauschen"),
        (r"\babgetauscht", "getauscht"),
        (r"\bweissfeldrig", "hellfeldrig"), (r"\bschwarzfeldrig", "dunkelfeldrig"),
    ],
}


def tidy(text, lang):
    for old, new in RULES[lang]:
        text = re.sub(old, new, text)
    return text


def texts(o):
    """every {en, de} pair inside one exercise"""
    if isinstance(o, dict):
        if isinstance(o.get("en"), str) and isinstance(o.get("de"), str):
            yield o
        for v in o.values():
            yield from texts(v)
    elif isinstance(o, list):
        for v in o:
            yield from texts(v)


def apply(puzzles):
    for p in puzzles:   # some exercises share one question object: a change must reach only its own exercise
        p.update({k: copy.deepcopy(v) for k, v in p.items() if isinstance(v, (dict, list))})
    by = {p["id"]: p for p in puzzles}
    missing = []
    for line in (pathlib.Path(__file__).parent / "terms.tsv").read_text(encoding="utf-8").splitlines():
        pid, *c = line.split("\t")
        c += [""] * (4 - len(c))
        for lang, old, new in (("en", c[0], c[1]), ("de", c[2], c[3])):
            if not old:
                continue
            hits = [t for t in texts(by[pid]) if old in t[lang]]
            if not hits:
                missing.append(f"{pid} {lang}: {old}")
            for t in hits:
                t[lang] = t[lang].replace(old, new)
    assert not missing, "terms.tsv: text not found:\n" + "\n".join(missing)
    for p in puzzles:
        for t in texts(p):
            t["en"], t["de"] = tidy(t["en"], "en"), tidy(t["de"], "de")
