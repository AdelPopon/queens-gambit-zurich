"""Helpers for writing QGZ puzzle content (generator, not part of the site)."""
P = []

def T(en, de):
    return {"en": en, "de": de}

def Q(en, de, aen=None, ade=None):
    q = {"q": T(en, de)}
    if aen:
        q["a"] = T(aen, ade)
    return q

def H(en, de, sq=None, ar=None):
    h = {"text": T(en, de)}
    if sq: h["squares"] = sq.split()
    if ar: h["arrows"] = ar.split()
    return h

def MOVE(*lines, mate=False):
    a = {"type": "move", "lines": [l.split() for l in lines]}
    if mate: a["mate"] = True
    return a

def OPT(id, en, de, ok, wen=None, wde=None, move=None):
    o = {"id": id, "label": T(en, de), "ok": ok}
    if wen: o["why"] = T(wen, wde)
    if move: o["move"] = move
    return o

def CHOICE(*opts):
    return {"type": "choice", "options": list(opts)}

def SQUARES(mode, sqs):
    return {"type": "squares", "mode": mode, "squares": sqs.split()}

def add(id, track, topic, level, title, task, answer, explanation, questions=(), hints=(),
        fen=None, line=None, takeaway=None, opening=None, feedback=None, steps=None, arrows=None, prompts=None, good=None, why=None):
    p = {"id": id, "track": track, "topic": topic, "level": level}
    if fen: p["fen"] = fen
    if line: p["line"] = line.split()
    if opening: p["opening"] = opening
    p["title"] = title
    p["task"] = task
    if arrows: p["arrows"] = arrows.split()
    p["questions"] = list(questions)
    p["hints"] = list(hints)
    if good: answer = dict(answer, goodMoves=[{"move": m, "text": t} for m, t in good])
    if why: answer = dict(answer, whyBest=why)
    p["answer"] = answer
    if feedback: p["feedback"] = feedback
    if steps: p["steps"] = steps
    if prompts: p["prompts"] = prompts
    p["explanation"] = explanation
    if takeaway: p["takeaway"] = takeaway
    P.append(p)


def WHY(q_en, q_de, *opts):
    """whyBest: opts = (id, en, de, ok, why_en, why_de)"""
    out = []
    for o in opts:
        d = {"id": o[0], "label": T(o[1], o[2]), "ok": o[3]}
        if len(o) > 4 and o[4]: d["why"] = T(o[4], o[5])
        out.append(d)
    return {"q": T(q_en, q_de), "options": out}

def EXPLORE(*opts):
    c = CHOICE(*opts); c["explore"] = True; return c

def L(san, fen=None):
    """SAN move list (with or without numbers) -> space separated UCI."""
    import chess
    b = chess.Board(fen) if fen else chess.Board()
    out = []
    for t in san.split():
        if t[0].isdigit() and "." in t: t = t.split(".")[-1]
        if not t: continue
        m = b.parse_san(t); out.append(m.uci()); b.push(m)
    return " ".join(out)
