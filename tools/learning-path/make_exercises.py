"""Build Learning Path exercises from engine-checked positions.

Usage: python3 make_exercises.py OUT.json POOL.jsonl [POOL.jsonl ...]
Pools: quiet positions (mine_quiet.py, mine_endgames.py, mine_openings.py) and
tactical positions (../training-puzzles/classify.py output, "goal" field).

Every exercise uses the existing formats (move / choice, questions, hints,
good moves, "why is it better", wrong-move feedback, guided sequences) and
one of the Learning Path activities. Texts are written from facts that the
engine and analyse.py establish for that position: the theme of each move,
the concrete reply the engine gives, the threat found by a null move.
Each candidate is re-checked with Stockfish here (NODES) before it is used.
"""
import sys, json, hashlib, random
import chess
from common import open_engine, multipv, material, is_mate_score, MATE
from analyse import theme, TEXT, NAME, ACC_DE, COLOR, san, san_de, line_san, facts, real_threat, outpost

NODES = 150000
rng = random.Random(21122026)
eng = open_engine(hash_mb=256)
import atexit



def T(en, de):
    return {"en": en, "de": de}


def Q(en, de, aen=None, ade=None):
    q = {"q": T(en, de)}
    if aen:
        q["a"] = T(aen, ade)
    return q


def H(en, de, sq=None, ar=None):
    h = {"text": T(en, de)}
    if sq: h["squares"] = sq
    if ar: h["arrows"] = ar
    return h


def pawns(cp):
    return abs(cp) / 100.0


def S(board, uci):
    """SAN in EN and DE"""
    s = san(board, uci)
    return s, san_de(s)


def col(b, lang, other=False):
    return COLOR[lang][b.turn != other] if not other else COLOR[lang][not b.turn]


def reply_effect(board, uci):
    """What the opponent's best reply to `uci` does, in words (EN, DE), and the reply SAN."""
    b = board.copy(); b.push_uci(uci)
    pv = multipv(eng, b, 1, NODES)
    if not pv:
        return None
    r = pv[0][0]
    rs = b.san(r)
    me = board.turn
    m0 = material(b, me)
    bb = b.copy(); gain = 0
    for i, m in enumerate(pv[0][2][:6]):
        bb.push(m)
        if i % 2 == 0:
            gain = max(gain, m0 - material(bb, me))
    if is_mate_score(pv[0][1]) and pv[0][1] > 0:
        en, de = "and you are mated", "und du wirst mattgesetzt"
    elif gain >= 2:
        en, de = f"and you lose material (about {gain} points)", f"und du verlierst Material (etwa {gain} Punkte)"
    elif b.gives_check(r):
        en, de = "with check, and you lose time", "mit Schach, und du verlierst Zeit"
    else:
        en, de = "and the opponent takes over the initiative", "und der Gegner übernimmt die Initiative"
    return rs, san_de(rs), en, de, -pv[0][1]


THEME_EXPL = {
    "castle": ("The king goes to safety and the rook joins the game: in a position with open lines, that comes first.",
               "Der König kommt in Sicherheit und der Turm ins Spiel: In einer Stellung mit offenen Linien geht das vor."),
    "king": ("In the endgame the king is a strong piece: walking it towards the pawns and the centre wins time and squares.",
             "Im Endspiel ist der König eine starke Figur: Der Weg zu den Bauern und ins Zentrum gewinnt Zeit und Felder."),
    "passed": ("A passed pawn must be pushed: every step makes it more dangerous and ties down the opponent's pieces.",
               "Ein Freibauer muss laufen: Jeder Schritt macht ihn gefährlicher und bindet die gegnerischen Figuren."),
    "break": ("The pawn break attacks the opponent's pawn chain and opens lines for your pieces.",
              "Der Bauernhebel greift die gegnerische Bauernkette an und öffnet Linien für deine Figuren."),
    "space": ("The pawn takes space in the centre and takes good squares away from the opponent's pieces.",
              "Der Bauer gewinnt Raum im Zentrum und nimmt den gegnerischen Figuren gute Felder weg."),
    "openfile": ("A rook belongs on an open file: from there it can enter the opponent's position.",
                 "Ein Turm gehört auf eine offene Linie: Von dort kann er in die gegnerische Stellung eindringen."),
    "halfopen": ("On the half-open file the rook presses against the opponent's pawn and prepares to attack it.",
                 "Auf der halboffenen Linie drückt der Turm gegen den gegnerischen Bauern und bereitet einen Angriff vor."),
    "outpost": ("The square is protected by your pawn and no enemy pawn can ever drive the piece away: a strong outpost.",
                "Das Feld wird von deinem Bauern gedeckt, und kein gegnerischer Bauer kann die Figur je vertreiben: ein starker Vorposten."),
    "prophylaxis": ("Before following your own plan, you deal with the opponent's threat: the move keeps your position safe.",
                    "Bevor du deinem eigenen Plan folgst, kümmerst du dich um die Drohung des Gegners: Der Zug hält deine Stellung sicher."),
    "develop": ("A new piece joins the game and helps to control the centre.",
                "Eine neue Figur kommt ins Spiel und hilft, das Zentrum zu kontrollieren."),
    "activate": ("The piece moves from a passive square to one where it controls many more squares.",
                 "Die Figur zieht von einem passiven Feld auf eines, von dem aus sie viel mehr Felder kontrolliert."),
}
THEME_Q = {
    "castle": [Q("Where is your king safest?", "Wo ist dein König am sichersten?"), Q("Which piece is not in the game yet?", "Welche Figur ist noch nicht im Spiel?")],
    "king": [Q("Where can your king do the most work?", "Wo kann dein König am meisten bewirken?"), Q("Which pawns need the king's help?", "Welche Bauern brauchen die Hilfe des Königs?")],
    "passed": [Q("Which pawn has no enemy pawn in front of it or on the files next to it?", "Welcher Bauer hat keinen gegnerischen Bauern vor sich oder auf den Nachbarlinien?"),
               Q("Who can stop it?", "Wer kann ihn aufhalten?")],
    "break": [Q("Where do the pawns touch?", "Wo berühren sich die Bauern?"), Q("Which line would open for your pieces?", "Welche Linie würde sich für deine Figuren öffnen?")],
    "space": [Q("Which central squares can you take with a pawn?", "Welche Zentrumsfelder kannst du mit einem Bauern besetzen?"), Q("Which enemy pieces would lose good squares?", "Welche gegnerischen Figuren würden gute Felder verlieren?")],
    "openfile": [Q("Which file has no pawns at all?", "Welche Linie hat überhaupt keine Bauern?"), Q("Which piece wants to stand there?", "Welche Figur will dort stehen?")],
    "halfopen": [Q("On which file is there only an enemy pawn?", "Auf welcher Linie steht nur ein gegnerischer Bauer?"), Q("What can a rook attack from there?", "Was kann ein Turm von dort angreifen?")],
    "outpost": [Q("Which square in the opponent's half can no enemy pawn attack?", "Welches Feld in der gegnerischen Hälfte kann kein gegnerischer Bauer angreifen?"),
                Q("Which piece would be strongest there?", "Welche Figur wäre dort am stärksten?")],
    "prophylaxis": [Q("What would your opponent play if it were their move?", "Was würde dein Gegner spielen, wenn er am Zug wäre?"), Q("Which move stops that and keeps your position healthy?", "Welcher Zug verhindert das und hält deine Stellung gesund?")],
    "develop": [Q("Which pieces are still at home?", "Welche Figuren stehen noch zu Hause?"), Q("Where would they help in the centre?", "Wo würden sie im Zentrum helfen?")],
    "activate": [Q("Which of your pieces does the least?", "Welche deiner Figuren tut am wenigsten?"), Q("Where would it control more squares?", "Wo würde sie mehr Felder kontrollieren?")],
}
TAKE = {
    "castle": T("Safety first when lines open: castle, then attack.", "Sicherheit zuerst, wenn sich Linien öffnen: rochieren, dann angreifen."),
    "king": T("In the endgame, use your king.", "Im Endspiel: Setz deinen König ein."),
    "passed": T("Passed pawns must be pushed.", "Freibauern müssen laufen."),
    "break": T("Open lines with a pawn break where your pieces are ready.", "Öffne Linien mit einem Bauernhebel dort, wo deine Figuren bereit sind."),
    "space": T("Space in the centre takes squares from the opponent's pieces.", "Raum im Zentrum nimmt den gegnerischen Figuren Felder weg."),
    "openfile": T("Rooks belong on open files.", "Türme gehören auf offene Linien."),
    "halfopen": T("A rook on a half-open file attacks the pawn at its end.", "Ein Turm auf der halboffenen Linie greift den Bauern an ihrem Ende an."),
    "outpost": T("Put pieces on squares that pawns cannot attack.", "Stell Figuren auf Felder, die kein Bauer angreifen kann."),
    "prophylaxis": T("Ask first: what does my opponent want?", "Frag zuerst: Was will mein Gegner?"),
    "develop": T("Bring every piece into the game before you attack.", "Bring jede Figur ins Spiel, bevor du angreifst."),
    "activate": T("Improve your worst piece.", "Verbessere deine schlechteste Figur."),
}


def M_VAL(board, move):
    p = board.piece_at(move.to_square)
    return {chess.PAWN: 1, chess.KNIGHT: 3, chess.BISHOP: 3, chess.ROOK: 5, chess.QUEEN: 9}.get(p.piece_type, 0) if p else 0


def pid(prefix, fen):
    return prefix + "-" + hashlib.sha1(fen.encode()).hexdigest()[:6]


def describe(board, uci):
    """Short label for a candidate move: SAN plus what it does (EN, DE)."""
    k, d = theme(board, uci)
    s_en, s_de = S(board, uci)
    if k in TEXT:
        return f"{s_en}: {TEXT[k][0]}", f"{s_de}: {TEXT[k][1]}", k
    p = board.piece_at(chess.Move.from_uci(uci).from_square)
    to = uci[2:4]
    return (f"{s_en}: the {NAME['en'][p.piece_type]} goes to {to}", f"{s_de}: {NAME['de'][p.piece_type]} nach {to}", None)


def base(id_, track, topic, level, activity, skill, title, task, answer, expl, qs, hs, fen=None, line=None, take=None, **kw):
    p = {"id": id_, "track": track, "topic": topic, "level": level, "activity": activity, "skill": skill}
    if line:
        p["line"] = line
    else:
        p["fen"] = fen
    p.update({"title": title, "task": task, "questions": qs, "hints": hs, "answer": answer, "explanation": expl})
    if take: p["takeaway"] = take
    p.update({k: v for k, v in kw.items() if v})
    return p


def where(src):
    return ({"line": src["line"]} if src.get("line") else {"fen": src["fen"]})


# ----------------------------------------------------------------- templates
def plan_choice(src, track, topic, level, skill):
    """Find the plan: three candidate plans, one clearly best (choice)."""
    b = chess.Board(src["fen"])
    pv = src["pv"]
    best = pv[0]
    k, d = theme(b, best[0], src.get("threat"), best[1])
    if k is None:
        return None
    decoys = []
    for x in pv[2:]:
        if best[1] - 260 <= x[1] <= best[1] - 70:
            r = reply_effect(b, x[0])
            if r and "material" not in r[2] and "mated" not in r[2]:
                decoys.append((x, r))
    decoys = decoys[:2]
    if len(decoys) < 2:
        return None
    opts = []
    be, bd, _ = describe(b, best[0])
    opts.append({"id": "a", "label": T(be, bd), "ok": True, "move": best[0],
                 "why": T("Yes. " + THEME_EXPL[k][0], "Ja. " + THEME_EXPL[k][1])})
    for i, (x, r) in enumerate(decoys):
        e, dd, _ = describe(b, x[0])
        opts.append({"id": "bc"[i], "label": T(e, dd), "ok": False, "move": x[0],
                     "why": T(f"After {e.split(':')[0]} the opponent answers {r[0]} {r[2]}.",
                              f"Nach {dd.split(':')[0]} antwortet der Gegner {r[1]} {r[3]}.")})
    rng.shuffle(opts)
    for i, o in enumerate(opts):
        o["id"] = "abc"[i]
    cont_en = line_san(b, best[2][:4])
    cont_de = san_de(cont_en)
    me_en, me_de = COLOR["en"][b.turn], COLOR["de"][b.turn]
    return base(pid("lp-plan", src["fen"]), track, topic, level, "plan", skill,
                T("Which plan?", "Welcher Plan?") if level < 4 else T("Choose the plan", "Wähle den Plan"),
                T(f"{me_en} to move. There is no direct tactic. Which plan fits the position best?",
                  f"{me_de} am Zug. Es gibt keine direkte Taktik. Welcher Plan passt am besten zur Stellung?"),
                {"type": "choice", "options": opts},
                T(f"{THEME_EXPL[k][0]} A likely continuation: {cont_en}.", f"{THEME_EXPL[k][1]} Eine mögliche Fortsetzung: {cont_de}."),
                THEME_Q[k], [H("Look at each plan from the opponent's side: what is their best answer?",
                                "Schau dir jeden Plan aus Sicht des Gegners an: Was ist seine beste Antwort?")],
                take=TAKE[k], **where(src))


def candidates(src, track, topic, level, skill):
    """Candidate moves: a good move and a better one; why is it better? (move + good move + whyBest)"""
    b = chess.Board(src["fen"])
    pv = src["pv"]
    best, second = pv[0], pv[1]
    if not (best[1] - second[1] >= 30 and best[1] - second[1] <= 90 and len(pv) > 2 and pv[2][1] <= best[1] - 70):
        return None
    k, _ = theme(b, best[0], src.get("threat"), best[1])
    k2, _ = theme(b, second[0], None, second[1])
    if k is None or k == k2:
        return None
    be, bd = S(b, best[0]); se, sd = S(b, second[0])
    t2e = ("would " + TEXT[k2][0]) if k2 else "is a sensible move"
    t2d = ("würde " + TEXT[k2][1]) if k2 else "ist ein vernünftiger Zug"
    feedback = {}
    for x in pv[2:]:
        if x[1] <= best[1] - 120:
            r = reply_effect(b, x[0])
            if r:
                xe, xd = S(b, x[0])
                feedback[x[0]] = T(f"{xe} is weaker: the opponent answers {r[0]} {r[2]}.", f"{xd} ist schwächer: Der Gegner antwortet {r[1]} {r[3]}.")
    why = {"q": T(f"Why is {be} better than {se}?", f"Warum ist {bd} besser als {sd}?"), "options": [
        {"id": "a", "label": T(f"{be} will {TEXT[k][0]}; that matters more here.", f"{bd} will {TEXT[k][1]}; das ist hier wichtiger."), "ok": True},
        {"id": "b", "label": T(f"{be} wins material by force.", f"{bd} gewinnt zwangsläufig Material."), "ok": False,
         "why": T("No: in the main line no material changes hands. The difference is positional.", "Nein: In der Hauptvariante wechselt kein Material. Der Unterschied ist positionell.")},
        {"id": "c", "label": T(f"{se} is a mistake that loses the game.", f"{sd} ist ein Fehler, der die Partie verliert."), "ok": False,
         "why": T(f"No: {se} is a good move too, only a little less precise.", f"Nein: Auch {sd} ist ein guter Zug, nur etwas weniger genau.")}]}
    me_en, me_de = COLOR["en"][b.turn], COLOR["de"][b.turn]
    return base(pid("lp-cand", src["fen"]), track, topic, level, "candidates", skill,
                T("Good, better, best", "Gut, besser, am besten"),
                T(f"{me_en} to move. Several moves are playable. Compare the candidates and find the best one.",
                  f"{me_de} am Zug. Mehrere Züge sind spielbar. Vergleiche die Kandidaten und finde den besten."),
                {"type": "move", "lines": [[best[0]]], "goodMoves": [{"move": second[0], "text": T(
                    f"Good move: {se} {t2e}. But one move does more. What else does the position ask for?",
                    f"Guter Zug: {sd} {t2d}. Aber ein Zug leistet mehr. Was verlangt die Stellung sonst noch?")}], "whyBest": why},
                T(f"{be}! {THEME_EXPL[k][0]} {se} was a reasonable alternative, but it does less. Engine line: {line_san(b, best[2][:4])}.",
                  f"{bd}! {THEME_EXPL[k][1]} {sd} war eine vernünftige Alternative, leistet aber weniger. Motorvariante: {san_de(line_san(b, best[2][:4]))}."),
                [Q("Which moves are possible candidates? Name at least two.", "Welche Züge kommen in Frage? Nenne mindestens zwei."),
                 THEME_Q[k][0]],
                [H("Compare what each candidate does, not only whether it is safe.", "Vergleiche, was jeder Kandidat bewirkt, nicht nur, ob er sicher ist.")],
                take=T("Look for candidates, then compare them. A good move is not always the best one.",
                       "Suche Kandidaten und vergleiche sie. Ein guter Zug ist nicht immer der beste."),
                feedback=feedback or None, **where(src))


def opponent(src, track, topic, level, skill):
    """Opponent's perspective: what does the opponent threaten? (choice)"""
    b = chess.Board(src["fen"])
    thr = src.get("threat")
    if not real_threat(b, thr, src["pv"][0][1]):
        return None
    nb = b.copy(); nb.push(chess.Move.null())
    opp = multipv(eng, nb, 4, NODES)
    if not opp or opp[0][0].uci() != thr[0]:
        return None
    decoys = [x for x in opp[1:] if x[1] <= opp[0][1] - 200][:2]
    if len(decoys) < 2:
        # natural-looking moves that are no threat: captures or checks the engine dislikes
        others = [m for m in nb.legal_moves if m.uci() != thr[0] and (nb.is_capture(m) or nb.gives_check(m))]
        rng.shuffle(others)
        decoys = [(m, None, None) for m in others[:2 - len(decoys)]] + decoys
    if len(decoys) < 2:
        return None
    te = nb.san(chess.Move.from_uci(thr[0])); td = san_de(te)
    gain = 0; bb = nb.copy(); me = b.turn; m0 = material(b, me)
    for i, m in enumerate(opp[0][2][:6]):
        bb.push(m)
        if i % 2 == 0: gain = max(gain, m0 - material(bb, me))
    if is_mate_score(opp[0][1]) and opp[0][1] > 0:
        cen, cde = "mates", "setzt matt"
    elif gain >= 2:
        cen, cde = f"wins material (about {gain} points)", f"gewinnt Material (etwa {gain} Punkte)"
    else:
        cen, cde = "gets a strong attack", "bekommt einen starken Angriff"
    opts = [{"id": "a", "label": T(te, td), "ok": True, "why": T(f"Yes: {te} {cen}.", f"Ja: {td} {cde}.")}]
    for i, x in enumerate(decoys):
        de_en = nb.san(x[0]); de_de = san_de(de_en)
        opts.append({"id": "bc"[i], "label": T(de_en, de_de), "ok": False,
                     "why": T(f"{de_en} is possible, but it is not the real danger.", f"{de_de} ist möglich, aber nicht die echte Gefahr.")})
    rng.shuffle(opts)
    for i, o in enumerate(opts):
        o["id"] = "abc"[i]
    be, bd = S(b, src["pv"][0][0])
    me_en, me_de = COLOR["en"][b.turn], COLOR["de"][b.turn]
    op_en, op_de = COLOR["en"][not b.turn], COLOR["de"][not b.turn]
    return base(pid("lp-opp", src["fen"]), track, topic, level, "opponent", "defensive",
                T("What does your opponent want?", "Was will dein Gegner?"),
                T(f"{me_en} to move. Before you choose a move, look at the position from {op_en}'s side: what is {op_en} threatening?",
                  f"{me_de} am Zug. Bevor du einen Zug wählst, schau die Stellung aus der Sicht von {op_de} an: Was droht {op_de}?"),
                {"type": "choice", "options": opts},
                T(f"{op_en} threatens {te}, which {cen}. The best answer is {be}, which deals with the threat. Asking \"what does my opponent want?\" before every move prevents most blunders.",
                  f"{op_de} droht {td}, was {cde}. Die beste Antwort ist {bd}, die sich um die Drohung kümmert. Die Frage «Was will mein Gegner?» vor jedem Zug verhindert die meisten Fehler."),
                [Q("Which of your pieces are attacked or unprotected?", "Welche deiner Figuren sind angegriffen oder ungedeckt?"),
                 Q(f"If {op_en} could move twice, what would they play?", f"Wenn {op_de} zweimal ziehen dürfte: Was würde er spielen?")],
                [H("Check every capture and every check for your opponent.", "Prüfe jedes Schlagen und jedes Schach deines Gegners.")],
                take=T("Every move: first ask what your opponent wants.", "Bei jedem Zug: Frag zuerst, was dein Gegner will."), **where(src))


def prophylaxis(src, track, topic, level, skill):
    """Prophylactic thinking: find the move that deals with the threat (move, good moves allowed)."""
    b = chess.Board(src["fen"])
    thr = src.get("threat"); pv = src["pv"]
    if not real_threat(b, thr, pv[0][1]):
        return None
    best = pv[0]
    goods = [x for x in pv[1:] if x[1] >= best[1] - 40]
    if len(goods) > 1:
        return None
    nb = b.copy(); nb.push(chess.Move.null())
    tm = chess.Move.from_uci(thr[0])
    if nb.is_capture(tm) and M_VAL(nb, tm) >= 3:
        return None
    te = nb.san(tm); td = san_de(te)
    be, bd = S(b, best[0])
    feedback = {}
    for x in pv[1 + len(goods):]:
        if x[1] <= best[1] - 150:
            r = reply_effect(b, x[0])
            if r:
                xe, xd = S(b, x[0])
                feedback[x[0]] = T(f"After {xe} the opponent plays {r[0]} {r[2]}. What did you overlook?",
                                   f"Nach {xd} spielt der Gegner {r[1]} {r[3]}. Was hast du übersehen?")
    gm = [{"move": x[0], "text": T(f"Also a good answer to {te}. Is there one that does even more?", f"Auch eine gute Antwort auf {td}. Gibt es eine, die noch mehr leistet?")} for x in goods[:1]]
    me_en, me_de = COLOR["en"][b.turn], COLOR["de"][b.turn]
    tsq = thr[0][2:4]
    ans = {"type": "move", "lines": [[best[0]]]}
    if gm: ans["goodMoves"] = gm
    return base(pid("lp-pro", src["fen"]), track, topic, level, "prophylaxis", "defensive",
                T("First stop the idea", "Zuerst die Idee verhindern"),
                T(f"{me_en} to move. Your opponent has an idea. Find the move that stops it.",
                  f"{me_de} am Zug. Dein Gegner hat eine Idee. Finde den Zug, der sie verhindert."),
                ans,
                T(f"If {me_en} ignored it, {te} would follow. {be} stops this, and your position stays healthy. Engine line: {line_san(b, best[2][:4])}.",
                  f"Wenn {me_de} das ignorierte, käme {td}. {bd} verhindert das, und deine Stellung bleibt gesund. Motorvariante: {san_de(line_san(b, best[2][:4]))}."),
                THEME_Q["prophylaxis"],
                [H("Look at the square your opponent is aiming at.", "Schau auf das Feld, auf das dein Gegner zielt.", [tsq])],
                take=TAKE["prophylaxis"], feedback=feedback or None, **where(src))


def assessment(src, track, topic, level, skill):
    """Position assessment: who stands better, from facts that can be checked (choice)."""
    b = chess.Board(src["fen"])
    s = src["pv"][0][1] if b.turn == chess.WHITE else -src["pv"][0][1]   # White's view
    if 50 < abs(s) < 130 or abs(s) > 300:
        return None
    side = "w" if s >= 130 else "b" if s <= -130 else "eq"
    f = facts(b)
    w, bl = f[chess.WHITE], f[chess.BLACK]

    def cmp(key, en, de, higher_better=True):
        a, c = w[key], bl[key]
        if a == c:
            return None
        better_white = (a > c) == higher_better
        return (f"{en}: White {a}, Black {c} (better for {'White' if better_white else 'Black'})",
                f"{de}: Weiss {a}, Schwarz {c} (besser für {'Weiss' if better_white else 'Schwarz'})")
    pts = [x for x in [cmp("mobility", "Squares controlled by the pieces", "Von den Figuren kontrollierte Felder"),
                       cmp("shelter", "Pawns next to the king", "Bauern neben dem König"),
                       cmp("passed", "Passed pawns", "Freibauern"),
                       cmp("isolated", "Isolated pawns", "Isolierte Bauern", False),
                       cmp("doubled", "Doubled pawns", "Doppelbauern", False)] if x]
    if len(pts) < 2:
        return None
    mat = f["material"]
    mat_en = "Material is equal." if mat == 0 else f"Material: {'White' if mat > 0 else 'Black'} is ahead by {abs(mat)}."
    mat_de = "Das Material ist ausgeglichen." if mat == 0 else f"Material: {'Weiss' if mat > 0 else 'Schwarz'} hat {abs(mat)} mehr."
    labels = {"w": T("White is better", "Weiss steht besser"), "eq": T("The chances are about equal", "Die Chancen sind etwa ausgeglichen"), "b": T("Black is better", "Schwarz steht besser")}
    whys = {"w": ("White has the more useful advantages here.", "Weiss hat hier die nützlicheren Vorteile."),
            "eq": ("The advantages of both sides balance out.", "Die Vorteile beider Seiten halten sich die Waage."),
            "b": ("Black has the more useful advantages here.", "Schwarz hat hier die nützlicheren Vorteile.")}
    opts = [{"id": k, "label": labels[k], "ok": k == side,
             "why": T(("Yes. " if k == side else "Not quite. ") + whys[side][0], ("Ja. " if k == side else "Nicht ganz. ") + whys[side][1])} for k in ("w", "eq", "b")]
    be, bd = S(b, src["pv"][0][0])
    k, _ = theme(b, src["pv"][0][0], src.get("threat"), src["pv"][0][1])
    plan_en = f" The best way to continue is {be}" + (f" ({TEXT[k][0]})." if k else ".")
    plan_de = f" Am besten geht es mit {bd} weiter" + (f" ({TEXT[k][1]})." if k else ".")
    me_en, me_de = COLOR["en"][b.turn], COLOR["de"][b.turn]
    return base(pid("lp-ass", src["fen"]), track, topic, level, "assessment", "positional",
                T("Assess the position", "Bewerte die Stellung"),
                T(f"{me_en} to move. Before you look for a move: who stands better? Compare material, king safety, pawns and piece activity.",
                  f"{me_de} am Zug. Bevor du einen Zug suchst: Wer steht besser? Vergleiche Material, Königssicherheit, Bauern und Figurenaktivität."),
                {"type": "choice", "options": opts},
                T(mat_en + " " + "; ".join(p[0] for p in pts) + "." + plan_en, mat_de + " " + "; ".join(p[1] for p in pts) + "." + plan_de),
                [Q("Count the material. Is it equal?", "Zähle das Material. Ist es ausgeglichen?"),
                 Q("Which king is safer, and whose pieces are more active?", "Welcher König steht sicherer, und wessen Figuren sind aktiver?"),
                 Q("Which pawns are weak, and are there passed pawns?", "Welche Bauern sind schwach, und gibt es Freibauern?")],
                [H("Compare the two sides point by point before you decide.", "Vergleiche beide Seiten Punkt für Punkt, bevor du entscheidest.")],
                take=T("Assess first, then choose a plan that fits the assessment.", "Zuerst bewerten, dann einen Plan wählen, der zur Bewertung passt."), **where(src))


def mistake(src, track, topic, level, skill):
    """Find the mistake: a natural but bad move was just played; punish it (move)."""
    b = chess.Board(src["fen"])
    pv = src["pv"]
    bad = [x for x in pv[2:] if x[1] <= pv[0][1] - 180]
    if not bad:
        return None
    x = bad[0]
    after = b.copy(); after.push_uci(x[0])
    if after.is_game_over():
        return None
    ref = multipv(eng, after, 2, NODES)
    if len(ref) < 2 or ref[0][1] < 150 or ref[1][1] > ref[0][1] - 150 or is_mate_score(ref[0][1]) and False:
        return None
    r0 = ref[0][0].uci()
    xe, xd = S(b, x[0]); re_, rd = S(after, r0)
    k, _ = theme(b, pv[0][0], src.get("threat"), pv[0][1])
    be, bd = S(b, pv[0][0])
    me_en, me_de = COLOR["en"][after.turn], COLOR["de"][after.turn]
    op_en, op_de = COLOR["en"][b.turn], COLOR["de"][b.turn]
    res = {"fen": after.fen()} if not src.get("line") else {"line": src["line"] + [x[0]]}
    exp_en = f"{op_en} played {xe}, a natural-looking move, but it allowed {re_}. Better was {be}" + (f" ({TEXT[k][0]})." if k else ".") + f" Engine line after {re_}: {line_san(after, [m.uci() for m in ref[0][2][:4]])}."
    exp_de = f"{op_de} spielte {xd}, einen natürlich aussehenden Zug, aber er erlaubte {rd}. Besser war {bd}" + (f" ({TEXT[k][1]})." if k else ".") + f" Motorvariante nach {rd}: {san_de(line_san(after, [m.uci() for m in ref[0][2][:4]]))}."
    return base(pid("lp-mis", after.fen()), track, topic, level, "mistake", skill,
                T("Punish the mistake", "Bestrafe den Fehler"),
                T(f"{op_en} just played {xe}. It was a mistake. Find out why and punish it.",
                  f"{op_de} hat gerade {xd} gespielt. Das war ein Fehler. Finde heraus, warum, und bestrafe ihn."),
                {"type": "move", "lines": [[r0]]}, T(exp_en, exp_de),
                [Q(f"What did {xe} change? Which square or piece did it leave unprotected?", f"Was hat {xd} verändert? Welches Feld oder welche Figur ist jetzt ungeschützt?"),
                 Q("Which forcing moves do you have: checks, captures, threats?", "Welche forcierenden Züge hast du: Schachs, Schlagzüge, Drohungen?")],
                [H("Look at the piece that just moved and what it stopped guarding.", "Schau auf die Figur, die gerade gezogen hat, und was sie nicht mehr deckt.", [x[0][2:4], x[0][:2]])],
                take=T("After every opponent move ask: what did it change, what did it leave behind?", "Frag nach jedem gegnerischen Zug: Was hat er verändert, was hat er zurückgelassen?"),
                **res)


def tactic(src, track, topic, level, skill, xh=False):
    """Tactical pool: combination, defence or mate; Extra Hard adds 'what is the best defence?'"""
    b = chess.Board(src["fen"])
    line = src["line"]
    goal = src["goal"]
    me_en, me_de = COLOR["en"][b.turn], COLOR["de"][b.turn]
    first_e, first_d = S(b, line[0])
    title = {"mate": T("Find the mating attack", "Finde den Mattangriff"), "material": T("The combination", "Die Kombination"),
             "defence": T("Hold the position", "Halte die Stellung"), "best": T("The strongest move", "Der stärkste Zug")}[goal]
    task = {"mate": T(f"{me_en} to move. The opponent's king is in danger. Find the forced win.", f"{me_de} am Zug. Der gegnerische König ist in Gefahr. Finde den erzwungenen Gewinn."),
            "material": T(f"{me_en} to move. There is a combination. Find it and calculate it to the end.", f"{me_de} am Zug. Es gibt eine Kombination. Finde sie und rechne sie bis zum Ende."),
            "defence": T(f"{me_en} to move. You are under pressure. Find the only move that holds.", f"{me_de} am Zug. Du stehst unter Druck. Finde den einzigen Zug, der hält."),
            "best": T(f"{me_en} to move. One move is clearly stronger than all others. Find it.", f"{me_de} am Zug. Ein Zug ist klar stärker als alle anderen. Finde ihn.")}[goal]
    full_en = line_san(b, line); full_de = san_de(full_en)
    ans = {"type": "move", "lines": [line]}
    if goal == "mate": ans["mate"] = True
    prompts = None
    if len(line) >= 3:
        prompts = [T("The opponent answered. What changed? Continue.", "Der Gegner hat geantwortet. Was hat sich verändert? Mach weiter.")] * ((len(line) - 1) // 2)
    if xh and len(line) >= 3:
        # "what is the best defence?" after the solution
        after = b.copy(); after.push_uci(line[0])
        rep = line[1]
        alts = [m for m in after.legal_moves if m.uci() != rep]
        cands = []
        for m in alts:
            if after.is_capture(m) or after.gives_check(m) or after.piece_at(m.from_square).piece_type == chess.KING:
                cands.append(m)
        rng.shuffle(cands)
        if len(cands) >= 2:
            re_ = after.san(chess.Move.from_uci(rep)); rd = san_de(re_)
            opts = [{"id": "a", "label": T(re_, rd), "ok": True, "why": T("Yes: it is the toughest defence, and you still win by force.", "Ja: Das ist die zäheste Verteidigung, und du gewinnst trotzdem zwangsläufig.")}]
            for i, m in enumerate(cands[:2]):
                c = after.copy(); c.push(m)
                v = multipv(eng, c, 1, NODES // 2)
                if not v: continue
                me_ = after.san(m)
                worse = (is_mate_score(v[0][1]) and v[0][1] > 0)
                opts.append({"id": "bc"[i], "label": T(me_, san_de(me_)), "ok": False,
                             "why": T(f"After {me_} you win even faster" + (" (mate)." if worse else "."), f"Nach {san_de(me_)} gewinnst du noch schneller" + (" (Matt)." if worse else "."))})
            if len(opts) == 3:
                rng.shuffle(opts)
                for i, o in enumerate(opts): o["id"] = "abc"[i]
                ans["whyBest"] = {"q": T(f"After {first_e}: what is the opponent's best defence?", f"Nach {first_d}: Was ist die beste Verteidigung des Gegners?"), "options": opts}
    qs = {"mate": [Q("Which checks do you have?", "Welche Schachgebote hast du?"), Q("Which squares around the king are free and not covered?", "Welche Felder um den König sind frei und nicht gedeckt?")],
          "material": [Q("Which enemy pieces are loose or overloaded?", "Welche gegnerischen Figuren sind ungedeckt oder überlastet?"), Q("Which forcing move comes first: check, capture or threat?", "Welcher forcierende Zug kommt zuerst: Schach, Schlagen oder Drohung?")],
          "defence": [Q("What exactly is your opponent threatening?", "Was genau droht dein Gegner?"), Q("Which moves meet the threat, and which of them keeps your position together?", "Welche Züge begegnen der Drohung, und welcher hält deine Stellung zusammen?")],
          "best": [Q("Which of your pieces can do more?", "Welche deiner Figuren kann mehr leisten?"), Q("What is the opponent's weakest point?", "Was ist der schwächste Punkt des Gegners?")]}[goal]
    expl = {"mate": T(f"The solution: {full_en}. Forcing moves (checks) leave the opponent no time to defend.", f"Die Lösung: {full_de}. Forcierende Züge (Schachs) lassen dem Gegner keine Zeit zur Verteidigung."),
            "material": T(f"The solution: {full_en}. The combination works because every move forces the reply; at the end you are ahead in material.", f"Die Lösung: {full_de}. Die Kombination funktioniert, weil jeder Zug die Antwort erzwingt; am Ende hast du mehr Material."),
            "defence": T(f"The solution: {full_en}. Other moves fail to the threat; this one meets it and keeps the balance.", f"Die Lösung: {full_de}. Andere Züge scheitern an der Drohung; dieser begegnet ihr und hält das Gleichgewicht."),
            "best": T(f"The solution: {full_en}. The other moves give the opponent time to consolidate.", f"Die Lösung: {full_de}. Die anderen Züge geben dem Gegner Zeit, sich zu konsolidieren.")}[goal]
    take = {"mate": T("Checks, captures, threats: calculate the forcing moves first.", "Schach, Schlagen, Drohung: Rechne zuerst die forcierenden Züge."),
            "material": T("A combination works when each move forces the answer.", "Eine Kombination funktioniert, wenn jeder Zug die Antwort erzwingt."),
            "defence": T("Under pressure, look for the move that meets the threat and keeps your pieces together.", "Unter Druck: Suche den Zug, der der Drohung begegnet und deine Figuren zusammenhält."),
            "best": T("When nothing is forced, find the move that gives the opponent no time.", "Wenn nichts erzwungen ist, finde den Zug, der dem Gegner keine Zeit lässt.")}[goal]
    act = "play" if len(line) >= 5 else ("candidates" if ans.get("whyBest") else None)
    p = base(pid("lp-tac", src["fen"]), track, topic, level, act, skill, title, task, ans, expl, qs,
             [H("Start with the most forcing move.", "Beginne mit dem forcierendsten Zug.")],
             take=take, prompts=prompts, fen=src["fen"])
    if not act:
        del p["activity"]
    return p


TEMPLATES = {"plan": plan_choice, "candidates": candidates, "opponent": opponent, "prophylaxis": prophylaxis,
             "assessment": assessment, "mistake": mistake}

if __name__ == "__main__":
    print("module: use build_set.py", file=sys.stderr)
