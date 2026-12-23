"""Learning Path, phase 3 (22.12.2026): revision of existing exercises, mostly Principles and Plans.
Applied in load.py after c_rev_tactics. Ids never change; only the fields named here are replaced.
A new level is noted in "was" (see CATALOGUE in load.py). Moves are written in SAN.
Contents: own texts, levels and answers for the generated exercises of the units, and the six
"which plan" exercises whose options were too close (part 2: c_rev_principles2.py)."""
import chess
from h import T, Q, H

REV = {}


def R(id, title, task, qs, hint, expl, take, level=None, opts=None, good=None, why=None, fb=None, act=None, skill=None):
    REV[id] = dict(title=title, task=task, qs=qs, hint=hint, expl=expl, take=take, level=level, opts=opts, good=good, why=why, fb=fb, act=act, skill=skill)


def board(p):
    if p.get("fen"): return chess.Board(p["fen"])
    b = chess.Board()
    L = p["line"]
    for u in (L.split() if isinstance(L, str) else L): b.push_uci(u)
    return b


def apply(puzzles):
    import c_rev_principles2  # noqa: F401 (adds to REV)
    apply_rev(puzzles, REV, "2")


def apply_rev(puzzles, rev, cat):
    """rev: new texts by id; cat: the catalogue in which the old levels were last valid ("was")"""
    by = {p["id"]: p for p in puzzles}
    for pid, r in rev.items():
        p = by[pid]; b = board(p)
        u = lambda san: b.parse_san(san).uci()
        p.update(title=T(*r["title"]), task=T(*r["task"]), questions=[Q(*q) for q in r["qs"]],
                 hints=[H(*h) for h in r["hint"]], explanation=T(*r["expl"]), takeaway=T(*r["take"]))
        p.pop("feedback", None)
        if r["opts"]:
            # (id, en, de, ok, why en, why de[, move that can be shown])
            p["answer"] = {"type": "choice", "options": [dict({"id": o[0], "label": T(o[1], o[2]), "ok": o[3], "why": T(o[4], o[5])},
                           **({"move": u(o[6])} if len(o) > 6 else {})) for o in r["opts"]]}
        a = p["answer"]
        if a["type"] == "move":
            a.pop("goodMoves", None); a.pop("whyBest", None)
            if r["good"]: a["goodMoves"] = [{"move": u(m), "text": T(en, de)} for m, en, de in r["good"]]
            if r["why"]:
                q, *os = r["why"]
                a["whyBest"] = {"q": T(*q), "options": [dict({"id": "abc"[i], "label": T(o[0], o[1]), "ok": i == 0},
                                **({"why": T(o[2], o[3])} if len(o) > 2 else {})) for i, o in enumerate(os)]}
        if r["fb"]: p["feedback"] = {u(m): T(en, de) for m, en, de in r["fb"]}
        if r["act"]: p["activity"] = r["act"]
        if r["skill"]: p["skill"] = r["skill"]
        if r["level"] and r["level"] != p["level"]:
            p["was"] = dict(p.get("was", {}), **{cat: p["level"]})
            p["level"] = r["level"]


# ================= Centre =================
R("lp-ass-773357", ("The rolling pawns", "Die rollenden Bauern"),
  ("Black to move. Who stands better, and because of what?", "Schwarz am Zug. Wer steht besser, und weshalb?"),
  [("Which pawn can reach the centre next?", "Welcher Bauer kann als Nächstes ins Zentrum?", "Black's d-pawn: ...d5, next to c5.", "Der schwarze d-Bauer: ...d5, neben c5."),
   ("Which pawn protects White's e5?", "Welcher Bauer deckt den weissen Bauern e5?", "None.", "Keiner.")],
  [("Imagine Black's pawns on c5 and d5.", "Stell dir die schwarzen Bauern auf c5 und d5 vor.", "c5 d5 e5")],
  ("Black has an extra pawn, and after ...d5 the pawns on c5 and d5 take squares from White's knight and bishops. White is a little ahead in development, but the pawn on e5 has no pawn beside it. A lead in development runs out; a mobile centre stays.",
   "Schwarz hat einen Mehrbauern, und nach ...d5 nehmen die Bauern c5 und d5 dem weissen Springer und den Läufern Felder. Weiss ist etwas besser entwickelt, aber der Bauer e5 hat keinen Bauern neben sich. Ein Entwicklungsvorsprung vergeht, ein bewegliches Zentrum bleibt."),
  ("Two centre pawns side by side are worth more than one that stands alone.", "Zwei Zentrumsbauern nebeneinander sind mehr wert als einer, der allein steht."),
  opts=[("w", "White: more pieces are developed", "Weiss: Mehr Figuren sind entwickelt", False, "True, but there is nothing to attack yet, and Black wins time with the pawns.", "Das stimmt, aber es gibt noch nichts anzugreifen, und Schwarz gewinnt mit den Bauern Zeit."),
        ("e", "Nobody: extra pawn and development balance out", "Niemand: Mehrbauer und Entwicklung gleichen sich aus", False, "Look at what ...d5 does: the centre becomes Black's, too.", "Schau, was ...d5 bewirkt: Auch das Zentrum gehört dann Schwarz."),
        ("b", "Black: an extra pawn and a mobile centre", "Schwarz: ein Mehrbauer und ein bewegliches Zentrum", True, "Right: ...d5 comes next.", "Richtig: Als Nächstes kommt ...d5.")])

R("lp-ass-8067d6", ("Two pawns against time", "Zwei Bauern gegen Zeit"),
  ("White to move. Black has two extra pawns. Does White have enough for them?", "Weiss am Zug. Schwarz hat zwei Mehrbauern. Hat Weiss genug dafür?"),
  [("Which black piece can a pawn hit at once?", "Welche schwarze Figur kann ein Bauer sofort treffen?", "The queen on d6: c5 attacks her.", "Die Dame d6: c5 greift sie an."),
   ("What can White's queen take after that?", "Was kann die weisse Dame danach schlagen?", "The pawn on d4.", "Den Bauern d4.")],
  [("Look for a pawn move with tempo.", "Such einen Bauernzug mit Tempo.", "c4 d6 d4")],
  ("c5! gains time against the queen, and after ...Qc7 Qxd4 one pawn is back and g7 is attacked. Black is behind in development, so the game is about level. After a quiet move such as Nf3 Black keeps the extra material. Compensation often lasts only one move: use it now.",
   "c5! gewinnt Zeit gegen die Dame, und nach ...Dc7 Dxd4 ist ein Bauer zurück und g7 angegriffen. Schwarz ist schlechter entwickelt, darum steht es etwa ausgeglichen. Nach einem ruhigen Zug wie Sf3 behält Schwarz das Mehrmaterial. Kompensation besteht oft nur für einen Zug: Nutze sie sofort."),
  ("Compensation needs a concrete next move. Which one is it?", "Kompensation braucht einen konkreten nächsten Zug. Welcher ist es?"), level=3,
  opts=[("w", "Yes, more than enough: Black is lost", "Ja, mehr als genug: Schwarz ist verloren", False, "Black's development is slow, but the position is not lost: two pawns are something.", "Schwarz ist langsam entwickelt, aber nicht verloren: Zwei Bauern sind etwas."),
        ("e", "Just enough, if White plays c5 at once", "Gerade genug, wenn Weiss sofort c5 spielt", True, "Right: the tempo against the queen wins a pawn back.", "Richtig: Das Tempo gegen die Dame gewinnt einen Bauern zurück."),
        ("b", "No: two pawns are two pawns", "Nein: Zwei Bauern sind zwei Bauern", False, "Counting is only the first step. Look at the queen on d6 and at the d4 pawn.", "Zählen ist nur der erste Schritt. Schau auf die Dame d6 und den Bauern d4.")])

R("lp-plan-059c3a", ("Close the long diagonal", "Schliess die lange Diagonale"),
  ("Black to move. White's queen on b2 looks quiet. Where does she look, and which move answers that?", "Schwarz am Zug. Die weisse Dame auf b2 wirkt ruhig. Wohin schaut sie, und welcher Zug antwortet darauf?"),
  [("Which squares near your king does the queen reach?", "Welche Felder bei deinem König erreicht die Dame?", "e5, g7 and h8.", "e5, g7 und h8."),
   ("Which pawn can stand in her way?", "Welcher Bauer kann sich ihr in den Weg stellen?", "The f-pawn.", "Der f-Bauer.")],
  [("Follow the line from b2.", "Folge der Linie von b2 aus.", None, "b2h8")],
  ("...f6! shuts the diagonal and takes e5 from White's pieces. After that Black keeps the better game. ...f5 looks more active, but it leaves the diagonal open: Qh8+ comes at once. After ...Kf8 the queen goes to e5. The same pawn, one square further, does the opposite job.",
   "...f6! schliesst die Diagonale und nimmt den weissen Figuren das Feld e5. Danach behält Schwarz die bessere Partie. ...f5 sieht aktiver aus, lässt die Diagonale aber offen: Sofort kommt Dh8+. Nach ...Kf8 geht die Dame nach e5. Derselbe Bauer, ein Feld weiter, bewirkt das Gegenteil."),
  ("Before you push a pawn, ask which lines it opens and which it closes.", "Frag vor jedem Bauernzug: Welche Linien öffnet er, welche schliesst er?"),
  opts=[("f5", "...f5, gaining space", "...f5, um Raum zu gewinnen", False, "It gains space but leaves b2-h8 open: Qh8+ and your king runs.", "Das gewinnt Raum, lässt aber b2-h8 offen: Dh8+, und dein König läuft.", "f5"),
        ("kf8", "...Kf8, leaving the corner", "...Kf8, weg von der Ecke", False, "Then Qe5 takes the centre and offers a trade on White's terms.", "Dann nimmt De5 das Zentrum und bietet einen Tausch zu weissen Bedingungen an.", "Kf8"),
        ("f6", "...f6, closing the diagonal", "...f6, um die Diagonale zu schliessen", True, "Right: solid, and e5 is taken away.", "Richtig: solide, und e5 ist weg.", "f6")])

R("lp-plan-49f89e", ("Who is allowed to stay in the centre?", "Wer darf im Zentrum bleiben?"),
  ("White to move. Black's knight on e4 is the best black piece. Which move asks it to leave?", "Weiss am Zug. Der Springer e4 ist die beste schwarze Figur. Welcher Zug schickt ihn weg?"),
  [("Which pawn can attack the knight?", "Welcher Bauer kann den Springer angreifen?", "The f-pawn.", "Der f-Bauer."),
   ("What does Black get for ...Nxg3?", "Was bekommt Schwarz für ...Sxg3?", "Two pawns for a piece.", "Zwei Bauern für eine Figur.")],
  [("Use the pawn that can also support e4 later.", "Nimm den Bauern, der später auch e4 stützen kann.", "e4")],
  ("f3! drives the knight away and prepares e4, so the centre becomes White's. The sacrifice ...Nxg3 is not dangerous: hxg3 Bxg3 gives Black two pawns for a piece. Moves like a4 or Qe3 leave the knight in place, and Black continues with ...Bh7 and ...g5. Exchange or drive off a strong piece in the centre before you make other plans.",
   "f3! vertreibt den Springer und bereitet e4 vor, dann gehört das Zentrum Weiss. Das Opfer ...Sxg3 ist nicht gefährlich: hxg3 Lxg3 gibt Schwarz zwei Bauern für eine Figur. Züge wie a4 oder De3 lassen den Springer stehen, und Schwarz macht mit ...Lh7 und ...g5 weiter. Tausche oder vertreib eine starke Figur im Zentrum, bevor du andere Pläne machst."),
  ("Challenge the piece in the centre first, then follow your own plan.", "Befrage zuerst die Figur im Zentrum, dann verfolge deinen eigenen Plan."), level=2,
  opts=[("qe3", "Qe3, bringing the queen to the centre", "De3, die Dame ins Zentrum", False, "The queen blocks the e2 pawn, and the knight stays where it is.", "Die Dame blockiert den Bauern e2, und der Springer bleibt, wo er ist.", "Qe3"),
        ("a4", "a4, starting play on the queenside", "a4, Spiel am Damenflügel", False, "Too early: Black first gets ...Bh7 and ...g5 against your knight on h4.", "Zu früh: Schwarz kommt zuerst zu ...Lh7 und ...g5 gegen deinen Springer h4.", "a4"),
        ("f3", "f3, attacking the knight", "f3, den Springer angreifen", True, "Right: the knight must go, and e4 is prepared.", "Richtig: Der Springer muss gehen, und e4 ist vorbereitet.", "f3")])

R("lp-plan-505982", ("A pawn as a wall", "Ein Bauer als Mauer"),
  ("White to move. Your king is still on e1, and all black pieces look towards it. Which move closes the most lines?", "Weiss am Zug. Dein König steht noch auf e1, und alle schwarzen Figuren schauen in seine Richtung. Welcher Zug schliesst am meisten Linien?"),
  [("Which black pieces look at your king or at f3?", "Welche schwarzen Figuren schauen auf deinen König oder auf f3?", "The rook on e8 and the bishop on c6.", "Der Turm e8 und der Läufer c6."),
   ("On which square can one pawn stop both?", "Auf welchem Feld hält ein Bauer beide auf?", "On e4.", "Auf e4.")],
  [("One pawn move, two closed lines.", "Ein Bauernzug, zwei geschlossene Linien.", "e4", "c6f3 e8e1")],
  ("e4! closes the diagonal of the bishop on c6 and the e-file in front of your king. ...Bxe4 fxe4 Rxe4+ costs Black a piece for two pawns. After Bc1 the bishop simply takes on f3, and after Kf2 Black doubles rooks with ...Rd6. When your king is stuck in the centre, close the centre.",
   "e4! schliesst die Diagonale des Läufers c6 und die e-Linie vor deinem König. ...Lxe4 fxe4 Txe4+ kostet Schwarz eine Figur für zwei Bauern. Nach Lc1 schlägt der Läufer einfach auf f3, und nach Kf2 verdoppelt Schwarz mit ...Td6 die Türme. Steckt dein König in der Mitte fest, schliess die Mitte."),
  ("King in the centre: keep the lines to it closed.", "König in der Mitte: Halte die Linien zu ihm geschlossen."),
  opts=[("e4", "e4, a pawn in the way of bishop and rook", "e4, ein Bauer im Weg von Läufer und Turm", True, "Right: two lines closed with one move.", "Richtig: zwei Linien mit einem Zug geschlossen.", "e4"),
        ("bc1", "Bc1, inviting a rook trade", "Lc1, um Türme zu tauschen", False, "The f3 pawn falls: ...Bxf3 also attacks the rook on h1, and the e2 pawn is pinned.", "Der Bauer f3 fällt: ...Lxf3 greift auch den Turm h1 an, und der Bauer e2 ist gefesselt.", "Bc1"),
        ("kf2", "Kf2, protecting f3 with the king", "Kf2, f3 mit dem König decken", False, "Now the pressure comes on the d-file: ...Rd6 and the second rook behind it.", "Jetzt kommt der Druck auf der d-Linie: ...Td6 und der zweite Turm dahinter.", "Kf2")])

R("lp-cand-fd5355", ("Ask the knight a question", "Stell dem Springer eine Frage"),
  ("Black to move. ...Nb6 and ...c6 are both possible. Which one keeps the initiative?", "Schwarz am Zug. ...Sb6 und ...c6 sind beide möglich. Welcher Zug behält die Initiative?"),
  [("Which white pieces are active in your half?", "Welche weissen Figuren sind in deiner Hälfte aktiv?", "The knights on b5 and g5.", "Die Springer b5 und g5."), ("Which of them can a pawn attack at once?", "Welchen davon kann ein Bauer sofort angreifen?", "The one on b5.", "Den auf b5.")],
  [("Attack a piece while you build your centre.", "Greif eine Figur an, während du dein Zentrum baust.", "b5 c6")],
  ("...c6! attacks the knight on b5, which normally goes back to a3, and supports a later ...d5. Only then does ...Nb6 follow with full value. ...Nb6 at once moves your own piece back and gives White the free move Qb3. With two useful moves, play the forcing one first.",
   "...c6! greift den Springer b5 an, der normalerweise nach a3 zurückgeht, und stützt ein späteres ...d5. Erst dann folgt ...Sb6 mit vollem Wert. Sofort ...Sb6 zieht die eigene Figur zurück und schenkt Weiss den Zug Db3. Hast du zwei nützliche Züge, spiel zuerst den zwingenden."),
  ("Two good moves? The one that forces a reply comes first.", "Zwei gute Züge? Der, der eine Antwort erzwingt, kommt zuerst."), level=3,
  good=[("Nb6", "A sound retreat. But the white knight on b5 stays, and Qb3 comes. Can you gain a move first?", "Ein solider Rückzug. Aber der weisse Springer b5 bleibt, und Db3 kommt. Kannst du zuerst einen Zug gewinnen?")],
  why=(("Why is ...c6 better than ...Nb6?", "Warum ist ...c6 besser als ...Sb6?"), ("It gains time: the knight must retreat.", "Es gewinnt Zeit: Der Springer muss zurück."),
       ("It wins the knight.", "Es gewinnt den Springer.", "No: the knight has the square a3.", "Nein: Der Springer hat das Feld a3."), ("It protects the knight on c4.", "Es deckt den Springer c4.", "No: the point is the tempo.", "Nein: Es geht um das Tempo.")))

R("lp-cand-019c55", ("Hit the centre before the storm", "Triff das Zentrum vor dem Sturm"),
  ("Black to move. White's pawns are coming on the kingside. ...a5 and ...c5 both start play. Which one is faster?", "Schwarz am Zug. Am Königsflügel rollen die weissen Bauern. ...a5 und ...c5 beginnen beide ein Spiel. Welcher Zug ist schneller?"),
  [("Which white piece can a pawn attack at once?", "Welche weisse Figur kann ein Bauer sofort angreifen?", "The bishop on d4.", "Den Läufer d4."), ("What does White want to play next?", "Was will Weiss als Nächstes spielen?", "g5 and f5.", "g5 und f5.")],
  [("A blow in the centre with tempo.", "Ein Schlag im Zentrum mit Tempo.", "d4 c5")],
  ("...c5! attacks the bishop on d4, and White has no free move for the pawn storm. The c-pawn also opens the way towards White's king. ...a5 is a sensible idea against a king on b1, but it asks nothing: White plays g5 and f5 first. Meet an attack on the wing with play in the centre that comes with tempo.",
   "...c5! greift den Läufer d4 an, und Weiss hat keinen freien Zug für den Bauernsturm. Der c-Bauer öffnet auch den Weg zum weissen König. ...a5 ist eine vernünftige Idee gegen einen König auf b1, stellt aber keine Frage: Weiss spielt zuerst g5 und f5. Beantworte einen Flügelangriff mit Spiel im Zentrum, das mit Tempo kommt."),
  ("Storm on the wing? Strike in the centre, best with tempo.", "Sturm am Flügel? Schlag im Zentrum zu, am besten mit Tempo."),
  good=[("a5", "The right wing, but slow: White gets g5 and f5 in first. Which move asks a question at once?", "Der richtige Flügel, aber langsam: Weiss kommt zuerst zu g5 und f5. Welcher Zug stellt sofort eine Frage?")],
  why=(("Why is ...c5 better than ...a5?", "Warum ist ...c5 besser als ...a5?"), ("It attacks the bishop, so White has no time for the storm.", "Es greift den Läufer an, darum hat Weiss keine Zeit für den Sturm."),
       ("It wins the bishop on d4.", "Es gewinnt den Läufer d4.", "No: the bishop moves away, but that costs time.", "Nein: Der Läufer zieht weg, aber das kostet Zeit."), ("It protects the king.", "Es schützt den König.", "Only indirectly: it keeps White busy.", "Nur indirekt: Es beschäftigt Weiss.")))

R("lp-mis-f83c31", ("Look before you plan", "Erst schauen, dann planen"),
  ("White to move. Black's queen has just landed on e3. Do not plan anything yet. What do you see?", "Weiss am Zug. Die schwarze Dame ist gerade auf e3 gelandet. Plane noch nichts. Was siehst du?"),
  [("Is the black queen protected?", "Ist die schwarze Dame gedeckt?", "No.", "Nein."), ("Which of your pieces can take her?", "Welche deiner Figuren kann sie schlagen?", "Your own queen.", "Deine eigene Dame.")],
  [("Check all captures first.", "Prüfe zuerst alle Schlagzüge.", "e2 e3")],
  ("Qxe3 simply wins the queen. Black forgot that your queen looks along the e-file. In long strategic games such moves happen when players think only about plans. So before every plan come three quick questions: which checks, which captures, which threats?",
   "Dxe3 gewinnt einfach die Dame. Schwarz hat vergessen, dass deine Dame auf der e-Linie schaut. In langen strategischen Partien passiert das, wenn man nur an Pläne denkt. Darum kommen vor jedem Plan drei schnelle Fragen: Welche Schachs, welche Schlagzüge, welche Drohungen?"),
  ("Before every plan: checks, captures, threats.", "Vor jedem Plan: Schachs, Schlagzüge, Drohungen."), level=1)

# ================= Development =================
R("lp-ass-2eee7d", ("Queens are off", "Die Damen sind weg"),
  ("White to move. Black's king stands on d8 and cannot castle any more. How much is that worth here?", "Weiss am Zug. Der schwarze König steht auf d8 und kann nicht mehr rochieren. Wie viel ist das hier wert?"),
  [("Which pieces could attack the king on d8 now?", "Welche Figuren könnten den König d8 jetzt angreifen?", "None: almost everything is still at home.", "Keine: Fast alles steht noch zu Hause."), ("Which pawns can become weak?", "Welche Bauern können schwach werden?", "White's c5 and e5, Black's e4.", "Die weissen c5 und e5, der schwarze e4.")],
  [("Ask what a king in the centre fears without queens.", "Frag dich, was ein König in der Mitte ohne Damen zu fürchten hat.", "d8")],
  ("Without queens the king on d8 is hardly in danger, and for the endgame it already stands near the centre. Material is level, and both sides have advanced pawns that need care: c5, e5 and e4. Nobody has a clear advantage. The practical answer is development: Nc3 attacks e4 at once. A king in the centre is a problem only when there is something to attack it.",
   "Ohne Damen ist der König d8 kaum in Gefahr, und fürs Endspiel steht er schon nahe am Zentrum. Das Material ist gleich, und beide Seiten haben vorgerückte Bauern, die Pflege brauchen: c5, e5 und e4. Niemand hat klaren Vorteil. Praktisch heisst das: entwickeln, Sc3 greift sofort e4 an. Ein König in der Mitte ist nur dann ein Problem, wenn ihn etwas angreifen kann."),
  ("Lost castling matters less when the queens are gone.", "Verlorene Rochade zählt weniger, wenn die Damen weg sind."),
  opts=[("w", "White is clearly better: Black's king is stuck", "Weiss steht klar besser: Der schwarze König steckt fest", False, "Without queens and developed pieces there is no attack.", "Ohne Damen und entwickelte Figuren gibt es keinen Angriff."),
        ("e", "No clear advantage: develop and look after the pawns", "Kein klarer Vorteil: entwickeln und die Bauern pflegen", True, "Right: Nc3 develops and attacks e4.", "Richtig: Sc3 entwickelt und greift e4 an."),
        ("b", "Black is clearly better: the e4 pawn gives space", "Schwarz steht klar besser: Der Bauer e4 gibt Raum", False, "The e4 pawn takes f3 from the knight, but after Nc3 it is a target, too.", "Der Bauer e4 nimmt dem Springer f3, aber nach Sc3 ist er auch ein Ziel.")])

R("lp-cand-0dd2d0", ("Who is ready for open lines?", "Wer ist bereit für offene Linien?"),
  ("Black to move. ...dxc4 opens the game, ...Ne7 develops. Compare the two kings before you choose.", "Schwarz am Zug. ...dxc4 öffnet das Spiel, ...Se7 entwickelt. Vergleiche die beiden Könige, bevor du wählst."),
  [("How many moves do you need before you can castle?", "Wie viele Züge brauchst du bis zur Rochade?", "One: the knight from g8.", "Einen: den Springer von g8."), ("Who can castle at once if lines open?", "Wer kann sofort rochieren, wenn Linien aufgehen?", "White.", "Weiss.")],
  [("Do not open the centre before your king is safe.", "Öffne das Zentrum nicht, bevor dein König sicher ist.", "g8")],
  ("...Ne7! completes the kingside, prepares castling and helps to hold d5. ...dxc4 wins a pawn for a moment, but White castles and has the more active pieces for the open c-file. The question is not only what a capture wins, but who is better prepared for the open lines.",
   "...Se7! schliesst die Entwicklung am Königsflügel ab, bereitet die Rochade vor und hilft, d5 zu halten. ...dxc4 gewinnt kurz einen Bauern, aber Weiss rochiert und hat für die offene c-Linie die aktiveren Figuren. Frag nicht nur, was ein Schlagzug gewinnt, sondern wer auf die offenen Linien besser vorbereitet ist."),
  ("Open the game when you are ready, not when you can.", "Öffne das Spiel, wenn du bereit bist, nicht wenn du kannst."), level=3,
  good=[("dxc4", "Playable, but White castles while your king is in the centre. What is missing on your kingside?", "Spielbar, aber Weiss rochiert, während dein König in der Mitte steht. Was fehlt am Königsflügel?")],
  why=(("Why is ...Ne7 better than ...dxc4?", "Warum ist ...Se7 besser als ...dxc4?"), ("Black castles next, before lines open.", "Schwarz rochiert als Nächstes, bevor Linien aufgehen."),
       ("...dxc4 loses a piece.", "...dxc4 verliert eine Figur.", "No: it only gives White easy play.", "Nein: Es gibt Weiss nur leichtes Spiel."), ("...Ne7 attacks the bishop on b5.", "...Se7 greift den Läufer b5 an.", "No: it prepares castling.", "Nein: Es bereitet die Rochade vor.")))

# ================= King safety =================
R("lp-opp-9954a4", ("Two attackers in the centre", "Zwei Angreifer im Zentrum"),
  ("White to move. Your king is safe, but look at the centre. What does Black threaten?", "Weiss am Zug. Dein König steht sicher, aber schau ins Zentrum. Was droht Schwarz?"),
  [("How many black pieces attack your knight on d4, and who protects it?", "Wie viele schwarze Figuren greifen deinen Springer d4 an, und wer deckt ihn?", "Knight and queen against your queen.", "Springer und Dame gegen deine Dame."), ("Where could the knight go with a threat?", "Wohin könnte der Springer mit einer Drohung ziehen?", "To b5: it attacks d6 and c7.", "Nach b5: Er greift d6 und c7 an.")],
  [("Count attackers and defenders of one square.", "Zähle Angreifer und Verteidiger eines Feldes.", "d4")],
  ("...Nxd4 wins a piece, because Qxd4 is answered by ...Qxd4. The best defence is active: Nb5 leaves the danger and attacks the bishop on d6 and the c7 pawn, while Black's king still stands in the centre. First see the threat, then look for the answer that asks a question back.",
   "...Sxd4 gewinnt eine Figur, denn auf Dxd4 folgt ...Dxd4. Die beste Verteidigung ist aktiv: Sb5 verlässt die Gefahr und greift den Läufer d6 und den Bauern c7 an, während der schwarze König noch in der Mitte steht. Sieh zuerst die Drohung, dann such die Antwort, die eine Gegenfrage stellt."),
  ("Two attackers, one defender: something must move.", "Zwei Angreifer, ein Verteidiger: Etwas muss ziehen."), level=1,
  opts=[("nxd4", "...Nxd4, winning a piece", "...Sxd4 mit Figurengewinn", True, "Yes: two attackers against one defender.", "Ja: zwei Angreifer gegen einen Verteidiger."),
        ("nge7", "...Nge7 and castling", "...Sge7 und Rochade", False, "Useful for Black, but no threat.", "Nützlich für Schwarz, aber keine Drohung."),
        ("bg3", "...Bxg3, opening your king", "...Lxg3, um deinen König zu öffnen", False, "You take back with a pawn: Black has given a bishop for a pawn.", "Du schlägst mit einem Bauern zurück: Schwarz hat einen Läufer für einen Bauern gegeben.")])

R("lp-opp-c75b7a", ("Endgames have threats, too", "Auch im Endspiel wird gedroht"),
  ("White to move. Few pieces are left. What does Black threaten?", "Weiss am Zug. Es sind nur noch wenige Figuren da. Was droht Schwarz?"),
  [("Which of your pieces has no protector?", "Welche deiner Figuren hat keinen Beschützer?", "The knight on c3.", "Der Springer c3."), ("From which square does it attack something itself?", "Von welchem Feld greift er selbst etwas an?", "From b5: the rook on a3 and the d6 pawn.", "Von b5: den Turm a3 und den Bauern d6.")],
  [("Look along the third row.", "Schau die dritte Reihe entlang.", "a3 c3")],
  ("...Rxc3 would simply take the unprotected knight. Nb5! answers with a counter-attack on the rook and on d6, and after ...Rxh3 Nxd6+ the knight is dangerous near the black king. Moves like ...Rb3 or ...Kd8 change little. In the endgame there are fewer pieces, so each loose one counts more.",
   "...Txc3 würde den ungedeckten Springer einfach schlagen. Sb5! antwortet mit Gegenangriff auf den Turm und auf d6, und nach ...Txh3 Sxd6+ ist der Springer beim schwarzen König gefährlich. Züge wie ...Tb3 oder ...Kd8 ändern wenig. Im Endspiel gibt es weniger Figuren, darum zählt jede ungedeckte mehr."),
  ("Fewer pieces, same question: what is unprotected?", "Weniger Figuren, dieselbe Frage: Was ist ungedeckt?"), level=1,
  opts=[("rc3", "...Rxc3, taking the knight", "...Txc3, den Springer schlagen", True, "Yes: it stands alone.", "Ja: Er steht allein."),
        ("rb3", "...Rb3, leaving the a-file", "...Tb3, weg von der a-Linie", False, "The rook still looks at c3, but it could take at once.", "Der Turm schaut weiter nach c3, könnte aber sofort schlagen."),
        ("kd8", "...Kd8, moving the king", "...Kd8, ein Königszug", False, "That attacks nothing.", "Das greift nichts an.")])

R("lp-opp-b27ab3", ("Your queen protects and is attacked", "Deine Dame deckt und wird angegriffen"),
  ("Black to move. White's rook, bishop and queen are close to your king. What is the threat?", "Schwarz am Zug. Turm, Läufer und Dame von Weiss stehen nahe bei deinem König. Was ist die Drohung?"),
  [("Which square next to your king is attacked twice?", "Welches Feld bei deinem König ist zweimal angegriffen?", "f7, by the rook and the bishop.", "f7, von Turm und Läufer."), ("What else would the bishop attack from there?", "Was würde der Läufer von dort aus noch angreifen?", "Your queen on d5.", "Deine Dame d5.")],
  [("Which capture hits your queen at the same time?", "Welcher Schlagzug trifft gleichzeitig deine Dame?", "f7 d5")],
  ("Bxf7 takes a pawn, attacks the queen and opens g6 for White's own queen: Qg6+ follows. ...Rd7! offers to trade the rook on c7 and holds the 7th row. Near your king it is not enough to count pieces: ask what a capture there opens for the next one.",
   "Lxf7 schlägt einen Bauern, greift die Dame an und macht g6 für die weisse Dame frei: Es folgt Dg6+. ...Td7! bietet den Tausch des Turms c7 an und hält die siebte Reihe. In der Nähe deines Königs genügt es nicht, Figuren zu zählen: Frag, was ein Schlagzug dort für den nächsten öffnet."),
  ("After a capture near your king, look at the line it opens.", "Schau nach einem Schlagzug bei deinem König, welche Linie er öffnet."),
  opts=[("bf7", "Bxf7, with an attack on the queen", "Lxf7 mit Angriff auf die Dame", True, "Yes: and Qg6+ comes next.", "Ja: Und danach kommt Dg6+."),
        ("qb7", "Qxb7, trading queens", "Dxb7 mit Damentausch", False, "After the trade your king is out of danger.", "Nach dem Tausch ist dein König ausser Gefahr."),
        ("a4", "a4, running with the pawn", "a4, der Bauer läuft", False, "That takes many moves. The danger is on f7.", "Das dauert viele Züge. Die Gefahr liegt auf f7.")])

R("lp-opp-01135a", ("The capture that opens a file", "Der Schlagzug, der eine Linie öffnet"),
  ("White to move. Your bishop on d3 looks protected. What does Black threaten?", "Weiss am Zug. Dein Läufer d3 sieht gedeckt aus. Was droht Schwarz?"),
  [("Which black pieces look at d3, and what is in the way?", "Welche schwarzen Figuren schauen auf d3, und was steht im Weg?", "The rook c3 and, behind the d4 pawn, the queen d8.", "Der Turm c3 und, hinter dem Bauern d4, die Dame d8."), ("Which white piece stands offside?", "Welche weisse Figur steht abseits?", "The knight on a7.", "Der Springer a7.")],
  [("What happens when the d4 pawn leaves the file?", "Was passiert, wenn der Bauer d4 die Linie verlässt?", None, "d8d3")],
  ("...dxe3! opens the d-file: now queen and rook both attack the bishop on d3. The best defence is Nb5: the knight comes back and hits the rook on c3. The threat is not on the board yet, it hides behind a pawn. Look through pawns that can leave with a capture.",
   "...dxe3! öffnet die d-Linie: Jetzt greifen Dame und Turm den Läufer d3 an. Die beste Verteidigung ist Sb5: Der Springer kommt zurück und trifft den Turm c3. Die Drohung steht noch nicht auf dem Brett, sie versteckt sich hinter einem Bauern. Schau durch Bauern hindurch, die mit einem Schlagzug weggehen können."),
  ("A pawn that can capture is a door that can open.", "Ein Bauer, der schlagen kann, ist eine Tür, die aufgehen kann."),
  opts=[("de3", "...dxe3, opening the d-file", "...dxe3, um die d-Linie zu öffnen", True, "Yes: d3 is then attacked twice.", "Ja: d3 ist dann zweimal angegriffen."),
        ("kg7", "...Kg7, making the king safer", "...Kg7, ein sicherer König", False, "A useful move, but no threat.", "Ein nützlicher Zug, aber keine Drohung."),
        ("rc5", "...Rc5, saving the rook", "...Tc5, den Turm sichern", False, "The rook is not even attacked now.", "Der Turm ist im Moment gar nicht angegriffen.")])

R("lp-opp-1135ac", ("A rook without a way back", "Ein Turm ohne Rückweg"),
  ("White to move. Your rook on f5 looks active. How would Black trouble it?", "Weiss am Zug. Dein Turm f5 wirkt aktiv. Wie würde Schwarz ihn in Not bringen?"),
  [("What blocks the rook's way back?", "Was versperrt dem Turm den Rückweg?", "Your own knight on f3.", "Dein eigener Springer f3."), ("Which quiet black move attacks the rook?", "Welcher stille schwarze Zug greift den Turm an?", "A king move.", "Ein Königszug.")],
  [("The king can attack, too.", "Auch der König kann angreifen.", "f5 g6")],
  ("...Kg6 attacks the rook, and it has no good square: White would have to trade it with Rf6+ and lose a pawn. Nd2! opens the f-file behind the rook and brings the knight towards c4. A piece deep in enemy land needs an exit. Check the way back before you admire how active it is.",
   "...Kg6 greift den Turm an, und er hat kein gutes Feld: Weiss müsste ihn mit Tf6+ tauschen und verliert dabei einen Bauern. Sd2! macht hinter dem Turm die f-Linie frei und bringt den Springer Richtung c4. Eine Figur tief im gegnerischen Gebiet braucht einen Ausgang. Prüfe den Rückweg, bevor du dich über ihre Aktivität freust."),
  ("Active pieces need an exit.", "Aktive Figuren brauchen einen Ausgang."),
  opts=[("kg6", "...Kg6, attacking the rook", "...Kg6, den Turm angreifen", True, "Yes: the rook has nowhere good to go.", "Ja: Der Turm hat kein gutes Feld."),
        ("a5", "...a5, opening the a-file", "...a5, um die a-Linie zu öffnen", False, "That can wait: White answers calmly.", "Das eilt nicht: Weiss antwortet ruhig."),
        ("rd8", "...Rd8, going back", "...Td8, ein Rückzug", False, "That gives White time.", "Das schenkt Weiss Zeit.")])

R("lp-opp-75d175", ("Close together, badly protected", "Dicht beisammen, schlecht gedeckt"),
  ("Black to move. Your bishop and knight stand close together. What can White win?", "Schwarz am Zug. Dein Läufer und dein Springer stehen dicht beisammen. Was kann Weiss gewinnen?"),
  [("Which of your pieces has no protection?", "Welche deiner Figuren hat keinen Schutz?", "The knight on e4.", "Der Springer e4."), ("Which knight move attacks something itself?", "Welcher Springerzug greift selbst etwas an?", "...Nd2: it hits b1 and f3.", "...Sd2: Er trifft b1 und f3.")],
  [("Start with the piece in the middle.", "Beginne mit der Figur in der Mitte.", "e4 f3")],
  ("Bxe4 wins the unprotected knight. ...Nd2! turns the problem around: the knight attacks the rook on b1 and the bishop on f3, and after Bxc3 Nxf3+ Black takes a bishop with check. When your piece hangs, ask first where it can do damage, and only then where it is safe.",
   "Lxe4 gewinnt den ungedeckten Springer. ...Sd2! dreht das Problem um: Der Springer greift den Turm b1 und den Läufer f3 an, und nach Lxc3 Sxf3+ schlägt Schwarz mit Schach einen Läufer. Hängt deine Figur, frag zuerst, wo sie Schaden anrichten kann, und erst dann, wo sie sicher ist."),
  ("A hanging piece may jump with a threat.", "Eine hängende Figur darf mit Drohung springen."), level=2,
  opts=[("h4", "h4, stopping your h-pawn", "h4, um deinen h-Bauern zu stoppen", False, "That wins nothing.", "Das gewinnt nichts."),
        ("b5", "b5, attacking your pawns", "b5, Angriff auf deine Bauern", False, "The pawn move is slower than the capture in the middle.", "Der Bauernzug ist langsamer als der Schlagzug in der Mitte."),
        ("be4", "Bxe4, taking the knight", "Lxe4, den Springer schlagen", True, "Yes: nobody protects it.", "Ja: Niemand deckt ihn.")])

R("lp-opp-170384", ("The pawn that may not take", "Der Bauer, der nicht schlagen darf"),
  ("White to move. You attack the bishop on e4, but Black is faster. What is the threat near your king?", "Weiss am Zug. Du greifst den Läufer e4 an, aber Schwarz ist schneller. Was droht bei deinem König?"),
  [("What happens to d1 if the f3 pawn takes on e4?", "Was passiert mit d1, wenn der Bauer f3 auf e4 schlägt?", "The queen on h5 takes the rook with check.", "Die Dame h5 schlägt den Turm mit Schach."), ("Who protects f3?", "Wer deckt f3?", "Nobody.", "Niemand.")],
  [("Follow the diagonal from h5.", "Folge der Diagonale von h5 aus.", "f3", "h5d1")],
  ("...Qxf3 comes next to the king and attacks the rook on d1. The f3 pawn is tied: if it takes the bishop, ...Qxd1+ follows. Rf1 is the toughest defence, but Black stays better. White's problem began earlier: the g-pawn has gone, and no piece replaced it as a guard.",
   "...Dxf3 kommt neben den König und greift den Turm d1 an. Der Bauer f3 ist gebunden: Schlägt er den Läufer, folgt ...Dxd1+. Tf1 ist die zäheste Verteidigung, aber Schwarz steht besser. Das Problem von Weiss begann früher: Der g-Bauer fehlt, und keine Figur hat ihn als Wächter ersetzt."),
  ("When a pawn in front of the king is missing, a piece must stand guard.", "Fehlt ein Bauer vor dem König, muss eine Figur Wache stehen."),
  opts=[("h6", "...h6, making air", "...h6, Luft für den König", False, "Useful one day, but Black has something better.", "Irgendwann nützlich, aber Schwarz hat Besseres."),
        ("qf3", "...Qxf3, entering next to your king", "...Dxf3, direkt neben deinen König", True, "Yes: the king is open, and the rook on d1 is attacked.", "Ja: Der König steht offen, und der Turm d1 ist angegriffen."),
        ("c6", "...c6, protecting the c-pawn", "...c6, den c-Bauern decken", False, "Too slow for Black, and no threat.", "Zu langsam für Schwarz, und keine Drohung.")])

R("lp-opp-099051", ("A pawn at the king's door", "Ein Bauer an der Königstür"),
  ("Black to move. Your king is still at home, and White's pawn stands on e6. What is White's strongest threat?", "Schwarz am Zug. Dein König steht noch zu Hause, und der weisse Bauer steht auf e6. Was ist die stärkste weisse Drohung?"),
  [("Which pawn next to your king can be taken with check?", "Welcher Bauer bei deinem König kann mit Schach geschlagen werden?", "f7.", "f7."), ("What would your king lose?", "Was würde dein König verlieren?", "Its shelter.", "Seinen Schutz.")],
  [("Start with captures that give check.", "Beginne mit Schlagzügen, die Schach geben.", "e6 f7")],
  ("exf7+ takes a pawn with check, and your king loses its shelter for good. So remove the pawn yourself with ...fxe6, or develop with ...Bc5 and a counter-attack on d4. Nxb5 looks forcing, but ...Nc2+ wins for Black. An enemy pawn on the 6th row next to an uncastled king is an alarm signal.",
   "exf7+ schlägt mit Schach einen Bauern, und dein König verliert seinen Schutz für immer. Darum schlag den Bauern selbst mit ...fxe6 oder entwickle dich mit ...Lc5 und Gegenangriff auf d4. Sxb5 sieht zwingend aus, aber ...Sc2+ gewinnt für Schwarz. Ein gegnerischer Bauer auf der sechsten Reihe neben einem unrochierten König ist ein Alarmzeichen."),
  ("Enemy pawn next to your king: deal with it at once.", "Gegnerischer Bauer neben deinem König: Kümmere dich sofort darum."), level=2,
  opts=[("nb5", "Nxb5, taking a pawn", "Sxb5, einen Bauern schlagen", False, "Then ...Nc2+ is a check, and the rook on a1 falls.", "Dann ist ...Sc2+ ein Schach, und der Turm a1 fällt."),
        ("ef7", "exf7+, a capture with check", "exf7+, ein Schlagzug mit Schach", True, "Yes: your king loses its cover.", "Ja: Dein König verliert seinen Schutz."),
        ("be2", "Be2 and castling", "Le2 und Rochade", False, "Good for White, but it does not threaten you directly.", "Gut für Weiss, bedroht dich aber nicht direkt.")])

R("lp-opp-db0828", ("Nobody guards the g-pawn", "Niemand bewacht den g-Bauern"),
  ("Black to move. Your queen went to a5, your king is still at home. What does White's queen want?", "Schwarz am Zug. Deine Dame ist nach a5 gegangen, dein König steht noch zu Hause. Was will die weisse Dame?"),
  [("Which pawn on your kingside is unprotected?", "Welcher Bauer an deinem Königsflügel ist ungedeckt?", "g7, unless the king goes to f8.", "g7, solange der König nicht nach f8 geht."), ("What stands in the corner behind it?", "Was steht in der Ecke dahinter?", "The rook on h8.", "Der Turm h8.")],
  [("Follow the g-file.", "Folge der g-Linie.", "g7 h8")],
  ("Qxg7 wins a pawn and then the rook on h8. ...Ngf6! is the right answer: it attacks the queen, and after Qxg7 Rg8 the rook is active on the open file. While the kingside is undeveloped, g7 is the first weak point. Developing moves are often the best defence.",
   "Dxg7 gewinnt einen Bauern und dann den Turm h8. ...Sgf6! ist die richtige Antwort: Es greift die Dame an, und nach Dxg7 Tg8 wird der Turm auf der offenen Linie aktiv. Solange der Königsflügel nicht entwickelt ist, ist g7 der erste schwache Punkt. Entwicklungszüge sind oft die beste Verteidigung."),
  ("Undeveloped kingside: watch the g-pawn.", "Unentwickelter Königsflügel: Achte auf den g-Bauern."), level=2,
  opts=[("h6", "h6, attacking the g-pawn", "h6, Angriff auf den g-Bauern", False, "...Ngf6 answers that, too. There is something more direct.", "Auch darauf antwortet ...Sgf6. Es gibt etwas Direkteres."),
        ("qe4", "Qxe4, taking the centre pawn", "Dxe4, den Zentrumsbauern schlagen", False, "One pawn, but no attack. Look closer to your king.", "Ein Bauer, aber kein Angriff. Schau näher bei deinem König."),
        ("qg7", "Qxg7, pawn and rook", "Dxg7, Bauer und Turm", True, "Yes: the rook on h8 is next.", "Ja: Der Turm h8 ist der Nächste.")])

# ================= Active pieces =================
R("lp-ass-51bb42", ("Fight for the open file", "Der Kampf um die offene Linie"),
  ("Black to move. You have an extra pawn, but White's rooks are active. How do you judge the position?", "Schwarz am Zug. Du hast einen Mehrbauern, aber die weissen Türme sind aktiv. Wie beurteilst du die Stellung?"),
  [("Which files are open?", "Welche Linien sind offen?", "The e-file and the h-file.", "Die e- und die h-Linie."), ("Which knight stands better, g3 or c7?", "Welcher Springer steht besser, g3 oder c7?", "The white one: it goes to e4.", "Der weisse: Er geht nach e4.")],
  [("Compare the rooks and the knights, not only the pawns.", "Vergleiche Türme und Springer, nicht nur die Bauern.", "e3 h1 a8 c7")],
  ("Black's extra pawn is doubled on the g-file, and White has the h-file and a knight that wants to go to e4. That is worth about one pawn, so the chances are equal, but only if Black trades rooks on the e-file at once, with ...Rae8 or ...Rxe3. Almost any other move lets the knight in. Active pieces are real value, but you can reduce them by exchanges.",
   "Der schwarze Mehrbauer ist auf der g-Linie verdoppelt, und Weiss hat die h-Linie und einen Springer, der nach e4 will. Das ist etwa einen Bauern wert, also sind die Chancen gleich, aber nur, wenn Schwarz sofort auf der e-Linie die Türme tauscht, mit ...Tae8 oder ...Txe3. Fast jeder andere Zug lässt den Springer herein. Aktive Figuren sind echter Wert, aber du kannst ihn durch Abtausch verkleinern."),
  ("Facing active pieces? Offer to trade them.", "Aktive Figuren gegen dich? Biete den Tausch an."),
  opts=[("w", "White is winning: the h-file decides", "Weiss gewinnt: Die h-Linie entscheidet", False, "Only if Black forgets the e-file.", "Nur wenn Schwarz die e-Linie vergisst."),
        ("e", "Equal, if Black contests the e-file now", "Ausgeglichen, wenn Schwarz jetzt um die e-Linie kämpft", True, "Right: ...Rae8 holds the balance.", "Richtig: ...Tae8 hält das Gleichgewicht."),
        ("b", "Black is better: a pawn is a pawn", "Schwarz steht besser: Bauer ist Bauer", False, "The extra pawn is doubled, and the pieces behind it are passive.", "Der Mehrbauer ist verdoppelt, und die Figuren dahinter sind passiv.")])

R("lp-plan-655adc", ("From the rim to the centre", "Vom Rand ins Zentrum"),
  ("White to move. Your knight on a3 does little. Which move changes that, even if a pawn falls?", "Weiss am Zug. Dein Springer a3 tut wenig. Welcher Zug ändert das, auch wenn dabei ein Bauer fällt?"),
  [("What would the knight attack from c4?", "Was würde der Springer von c4 aus angreifen?", "d6 and a5.", "d6 und a5."), ("Which white piece already looks at d6?", "Welche weisse Figur schaut schon auf d6?", "The bishop on g3.", "Der Läufer g3.")],
  [("Two pieces against one pawn.", "Zwei Figuren gegen einen Bauern.", "d6", "a3c4 g3d6")],
  ("Nc4! brings the worst piece to an active square: with the bishop on g3 it attacks d6. If ...Nxb2, then Nxd6, and White's pieces stand in Black's position. Quiet moves lose the b2 pawn or a tempo without anything in return. An active piece is often worth more than the pawn it leaves behind.",
   "Sc4! bringt die schlechteste Figur auf ein aktives Feld: Zusammen mit dem Läufer g3 greift er d6 an. Nach ...Sxb2 folgt Sxd6, und die weissen Figuren stehen in der schwarzen Stellung. Ruhige Züge verlieren den Bauern b2 oder ein Tempo ohne Gegenwert. Eine aktive Figur ist oft mehr wert als der Bauer, den sie zurücklässt."),
  ("Improve the worst piece, best with a target.", "Verbessere die schlechteste Figur, am besten mit einem Ziel."),
  opts=[("rad1", "Rad1, protecting d4", "Tad1, d4 decken", False, "...Nxb2 wins a pawn with an attack on the rook.", "...Sxb2 gewinnt einen Bauern mit Angriff auf den Turm.", "Rad1"),
        ("qe2", "Qe2, protecting b2", "De2, b2 decken", False, "The knight stays on the rim, and ...b5 takes c4 away from it.", "Der Springer bleibt am Rand, und ...b5 nimmt ihm c4.", "Qe2"),
        ("nc4", "Nc4, attacking d6", "Sc4 mit Angriff auf d6", True, "Right: the knight and the bishop work together.", "Richtig: Springer und Läufer arbeiten zusammen.", "Nc4")])

R("lp-plan-d6dfa7", ("Worse, but not finished", "Schlechter, aber nicht am Ende"),
  ("White to move. Black has the bishop pair and two pawns in the centre. Which move gives White the best practical chances?", "Weiss am Zug. Schwarz hat das Läuferpaar und zwei Bauern im Zentrum. Welcher Zug gibt Weiss die besten praktischen Chancen?"),
  [("Which white pieces have not moved yet?", "Welche weissen Figuren haben noch nicht gezogen?", "The bishop on f1 and the rook on h1.", "Der Läufer f1 und der Turm h1."), ("Where is your king safest?", "Wo ist dein König am sichersten?", "On g1.", "Auf g1.")],
  [("Two moves until castling.", "Zwei Züge bis zur Rochade.", "f1 e1")],
  ("Bc4 develops the last minor piece to an open diagonal and prepares castling. White is still worse, but all pieces take part. f3 and g3 open lines while the king stands on e1: that helps the side with more active pieces. In a worse position finish your development first, and do not open the game.",
   "Lc4 entwickelt die letzte Leichtfigur auf eine offene Diagonale und bereitet die Rochade vor. Weiss steht immer noch schlechter, aber alle Figuren spielen mit. f3 und g3 öffnen Linien, während der König auf e1 steht: Das hilft der Seite mit den aktiveren Figuren. In schlechterer Stellung schliess zuerst die Entwicklung ab und öffne das Spiel nicht."),
  ("Worse position: develop and castle, do not open lines.", "Schlechtere Stellung: entwickeln und rochieren, keine Linien öffnen."), level=2,
  opts=[("g3", "g3, attacking the f4 pawn", "g3 mit Angriff auf f4", False, "It opens the position before your king is safe.", "Das öffnet die Stellung, bevor dein König sicher ist.", "g3"),
        ("f3", "f3, attacking the centre", "f3 mit Angriff auf das Zentrum", False, "...Bf6 hits your knight, and the e-file can open against your own king.", "...Lf6 trifft deinen Springer, und die e-Linie kann sich gegen deinen eigenen König öffnen.", "f3"),
        ("bc4", "Bc4 and castling next", "Lc4 und dann Rochade", True, "Right: the last piece joins.", "Richtig: Die letzte Figur kommt dazu.", "Bc4")])

R("lp-plan-77ef5a", ("Stop it before it gets help", "Stopp ihn, bevor er Hilfe bekommt"),
  ("Black to move. White's c5 pawn is passed. Which plan deals with it?", "Schwarz am Zug. Der weisse Bauer c5 ist ein Freibauer. Welcher Plan hilft gegen ihn?"),
  [("What does White play if you do nothing?", "Was spielt Weiss, wenn du nichts tust?", "c6, and the bishop protects the pawn.", "c6, und der Läufer deckt den Bauern."), ("Who protects c5 now?", "Wer deckt c5 im Moment?", "Nobody.", "Niemand.")],
  [("Put the rook on its file.", "Stell den Turm auf seine Linie.", "c5 c8")],
  ("...Rc8! attacks c5 at the only moment when it is unprotected, and White must react. White stays a little better, but the pawn is under control. After ...Kg6 or ...h3 White plays c6, the bishop on b5 protects it, and the bishop on b7 must step back. A passed pawn grows stronger with each step.",
   "...Tc8! greift c5 im einzigen Moment an, in dem er ungedeckt ist, und Weiss muss reagieren. Weiss steht weiterhin etwas besser, aber der Bauer ist unter Kontrolle. Nach ...Kg6 oder ...h3 spielt Weiss c6, der Läufer b5 deckt ihn, und der Läufer b7 muss weichen. Ein Freibauer wird mit jedem Schritt stärker."),
  ("Attack a passed pawn before it is protected.", "Greif einen Freibauern an, bevor er gedeckt ist."), level=2,
  opts=[("kg6", "...Kg6, activating the king", "...Kg6, den König aktivieren", False, "c6 comes with tempo against your bishop.", "c6 kommt mit Tempo gegen deinen Läufer.", "Kg6"),
        ("h3", "...h3, opening White's king", "...h3, den weissen König öffnen", False, "White ignores it: c6 and the pawn runs.", "Weiss beachtet das nicht: c6, und der Bauer läuft.", "h3"),
        ("rc8", "...Rc8, attacking the passed pawn", "...Tc8, den Freibauern angreifen", True, "Right: now White must react.", "Richtig: Jetzt muss Weiss reagieren.", "Rc8")])

R("lp-ass-e2be43", ("Lead in development or pawns?", "Entwicklung oder Bauern?"),
  ("White to move. Black's king has come out to f7, and the rook on h8 is asleep. Is that enough for White?", "Weiss am Zug. Der schwarze König steht auf f7, und der Turm h8 schläft. Reicht das für Weiss?"),
  [("How many pawns does each side have?", "Wie viele Bauern hat jede Seite?", "White four, Black six.", "Weiss vier, Schwarz sechs."), ("Does White have a quick threat?", "Hat Weiss eine schnelle Drohung?", "No.", "Nein.")],
  [("Compare what stays with what disappears.", "Vergleiche, was bleibt, mit dem, was verschwindet.", "e4 f8 f7")],
  ("Black has two extra pawns and the bishop pair. White's lead in development is real, but there are no queens and no quick threats, so Black gets the rook out with ...Re8. White should play Rad1 and look for activity, but Black is better. A lead in development counts only as long as you can create threats with it.",
   "Schwarz hat zwei Mehrbauern und das Läuferpaar. Der Entwicklungsvorsprung von Weiss ist echt, aber es gibt keine Damen und keine schnellen Drohungen, also kommt der Turm mit ...Te8 ins Spiel. Weiss sollte Tad1 spielen und Aktivität suchen, aber Schwarz steht besser. Entwicklungsvorsprung zählt nur, solange du damit Drohungen schaffst."),
  ("Time runs out, pawns stay. Do you have threats?", "Zeit vergeht, Bauern bleiben. Hast du Drohungen?"),
  opts=[("w", "Yes: White has a winning attack", "Ja: Weiss hat einen Gewinnangriff", False, "Without queens there is no attack on f7.", "Ohne Damen gibt es keinen Angriff auf f7."),
        ("e", "Yes: the chances are equal", "Ja: Die Chancen sind gleich", False, "Two pawns and the bishop pair weigh more than two moves.", "Zwei Bauern und das Läuferpaar wiegen mehr als zwei Züge."),
        ("b", "No: Black finishes development and keeps the pawns", "Nein: Schwarz entwickelt fertig und behält die Bauern", True, "Right: White has no quick threats.", "Richtig: Weiss hat keine schnellen Drohungen.")])

R("lp-plan-ff479a", ("The rook move with a question", "Der Turmzug mit einer Frage"),
  ("White to move. Black's queen is on b2, inside your position. Which rook move uses that?", "Weiss am Zug. Die schwarze Dame steht auf b2 in deiner Stellung. Welcher Turmzug nutzt das?"),
  [("What does Black want to do with the rooks?", "Was will Schwarz mit den Türmen?", "Attack c3 with ...Rac8.", "Mit ...Tac8 den Bauern c3 angreifen."), ("Which black pawn stands on the same file as the queen?", "Welcher schwarze Bauer steht auf derselben Linie wie die Dame?", "The pawn on b7.", "Der Bauer b7.")],
  [("Attack the queen and look behind her.", "Greif die Dame an und schau hinter sie.", "b2 b7")],
  ("Rb1! attacks the queen, so Black has no time for ...Rac8. After ...Qxa2 the b-file is yours: b7 hangs, and the rook gets to the 7th row. Rd1 and Rf1 look natural, but they ask nothing, and c3 comes under pressure. The best file is the one where the rook has something to do now.",
   "Tb1! greift die Dame an, darum hat Schwarz keine Zeit für ...Tac8. Nach ...Dxa2 gehört dir die b-Linie: b7 hängt, und der Turm kommt auf die siebte Reihe. Td1 und Tf1 sehen natürlich aus, stellen aber keine Frage, und c3 gerät unter Druck. Die beste Linie ist die, auf der der Turm sofort etwas zu tun hat."),
  ("Choose the file where the rook works at once.", "Wähle die Linie, auf der der Turm sofort arbeitet."),
  opts=[("rf1", "Rf1, supporting an attack", "Tf1, einen Angriff stützen", False, "Too slow: ...Rac8 attacks c3.", "Zu langsam: ...Tac8 greift c3 an.", "Rf1"),
        ("rd1", "Rd1, looking at d5", "Td1 mit Blick auf d5", False, "The d5 pawn is protected, and ...Rac8 comes first.", "Der Bauer d5 ist gedeckt, und ...Tac8 kommt zuerst.", "Rd1"),
        ("rb1", "Rb1, attacking the queen", "Tb1, die Dame angreifen", True, "Right: and b7 is next.", "Richtig: Und b7 ist als Nächstes dran.", "Rb1")])

R("lp-cand-ce3a8c", ("Trade the attacker", "Tausche die Angreiferin"),
  ("White to move. You are worse, and Black's queen and rook look at your king. g3 or Qc7?", "Weiss am Zug. Du stehst schlechter, und die schwarze Dame und der Turm schauen auf deinen König. g3 oder Dc7?"),
  [("Which black piece is the most dangerous for your king?", "Welche schwarze Figur ist für deinen König am gefährlichsten?", "The queen on b7.", "Die Dame b7."), ("Where would your rook stand after a queen trade on c7?", "Wo stünde dein Turm nach einem Damentausch auf c7?", "On the 7th row.", "Auf der siebten Reihe.")],
  [("Offer a trade that also improves your rook.", "Biete einen Tausch an, der auch deinen Turm verbessert.", "c7")],
  ("Qc7! offers the queens. After ...Qxc7 Rxc7 the attack is over, and the white rook stands on the 7th row. g3 covers g2 but weakens the light squares, and ...Rg6 with ...Nh4 follows. When your king is in danger, a trade of the strongest attacker is worth more than a pawn move.",
   "Dc7! bietet die Damen an. Nach ...Dxc7 Txc7 ist der Angriff vorbei, und der weisse Turm steht auf der siebten Reihe. g3 deckt zwar g2, schwächt aber die hellen Felder, und es folgt ...Tg6 mit ...Sh4. Ist dein König in Gefahr, ist der Tausch der stärksten Angreiferin mehr wert als ein Bauernzug."),
  ("Under attack: trade the piece that attacks best.", "Unter Druck: Tausche die Figur, die am besten angreift."), level=3,
  good=[("g3", "It covers g2, but the light squares f3 and h3 become weak. Could you remove the attacker instead?", "Das deckt g2, aber die hellen Felder f3 und h3 werden schwach. Könntest du stattdessen die Angreiferin beseitigen?")],
  why=(("Why is Qc7 better than g3?", "Warum ist Dc7 besser als g3?"), ("It removes the queen that attacks g2.", "Es beseitigt die Dame, die g2 angreift."),
       ("It wins the exchange.", "Es gewinnt die Qualität.", "No: material stays the same.", "Nein: Das Material bleibt gleich."), ("g3 loses at once to mate.", "g3 verliert sofort durch Matt.", "No: but the holes around the king stay.", "Nein: Aber die Löcher beim König bleiben.")))

R("lp-cand-6b3443", ("One pawn up and still worse", "Ein Bauer mehr und doch schlechter"),
  ("White to move. White has an extra pawn. Who stands better, and why?", "Weiss am Zug. Weiss hat einen Mehrbauern. Wer steht besser, und warum?"),
  [("What can Black's pawns on e4 and f4 do next?", "Was können die schwarzen Bauern e4 und f4 als Nächstes tun?", "...f3 or ...e3 opens your king.", "...f3 oder ...e3 öffnet deinen König."), ("Is your extra pawn safe?", "Ist dein Mehrbauer sicher?", "No: the queen attacks c5.", "Nein: Die Dame greift c5 an.")],
  [("Look at the pawns in front of your king and the black bishops.", "Schau auf die Bauern vor deinem König und die schwarzen Läufer.", "e4 f4 c6 g7")],
  ("Black is better. The pawns on e4 and f4 take squares from your pieces and can open your king with ...f3, and both bishops have long diagonals. The pawn on c5 is attacked, so even the extra pawn will not stay. White should hold tight and trade pieces. Material tells you what you have; activity tells you what you can do with it.",
   "Schwarz steht besser. Die Bauern e4 und f4 nehmen deinen Figuren Felder und können mit ...f3 deinen König öffnen, und beide Läufer haben lange Diagonalen. Der Bauer c5 ist angegriffen, also bleibt auch der Mehrbauer nicht. Weiss sollte sich fest aufstellen und Figuren tauschen. Das Material sagt dir, was du hast; die Aktivität, was du damit tun kannst."),
  ("Count activity as well as pawns.", "Zähle die Aktivität, nicht nur die Bauern."), level=3, act="assessment", skill="strategic",
  opts=[("w", "White: the extra pawn on c5 decides", "Weiss: Der Mehrbauer c5 entscheidet", False, "The c5 pawn is attacked and will fall.", "Der Bauer c5 ist angegriffen und wird fallen."),
        ("e", "Equal: a pawn against the bishop pair", "Ausgeglichen: ein Bauer gegen das Läuferpaar", False, "You forgot the centre pawns: they threaten to open your king.", "Du hast die Zentrumsbauern vergessen: Sie drohen, deinen König zu öffnen."),
        ("b", "Black: centre pawns and two strong bishops", "Schwarz: Zentrumsbauern und zwei starke Läufer", True, "Right: and c5 hangs.", "Richtig: Und c5 hängt.")])

R("lp-cand-470251", ("Before the storm arrives", "Bevor der Sturm kommt"),
  ("White to move. Black wants to play ...g4. Ne5 and Nec1 are possible. Which one uses the centre?", "Weiss am Zug. Schwarz will ...g4 spielen. Se5 und Sec1 sind möglich. Welcher Zug nutzt das Zentrum?"),
  [("Which strong square does your d4 pawn protect?", "Welches starke Feld deckt dein Bauer d4?", "e5.", "e5."), ("Can a black pawn chase a knight from there?", "Kann ein schwarzer Bauer einen Springer von dort vertreiben?", "No: the d- and f-pawns have gone past.", "Nein: Der d- und der f-Bauer sind schon vorbei.")],
  [("Occupy the strong square in front of Black's king.", "Besetze das starke Feld vor dem schwarzen König.", "e5 g4")],
  ("Ne5! takes the outpost and covers g4. No black pawn can chase the knight. Nec1 also protects d3 and is solid, but after ...Nxd3 Black gets ...g4 with an attack. Against a storm on the wing, a strong piece in the centre is the best brake.",
   "Se5! nimmt den Vorposten und deckt g4. Kein schwarzer Bauer kann den Springer vertreiben. Sec1 deckt d3 noch einmal und ist solide, aber nach ...Sxd3 kommt Schwarz zu ...g4 mit Angriff. Gegen einen Sturm am Flügel ist eine starke Figur im Zentrum die beste Bremse."),
  ("A piece on an outpost slows down an attack on the wing.", "Eine Figur auf einem Vorposten bremst einen Flügelangriff."), level=3,
  good=[("Nec1", "Solid, but Black trades on d3 and plays ...g4. Is there a square where a knight also covers g4?", "Solide, aber Schwarz tauscht auf d3 und spielt ...g4. Gibt es ein Feld, von dem ein Springer auch g4 deckt?")],
  why=(("Why is Ne5 better than Nec1?", "Warum ist Se5 besser als Sec1?"), ("The knight stands safely in the centre and covers g4.", "Der Springer steht sicher im Zentrum und deckt g4."),
       ("It attacks the black queen.", "Es greift die schwarze Dame an.", "No: from e5 the knight looks at g4, g6, f7 and d7.", "Nein: Von e5 schaut der Springer nach g4, g6, f7 und d7."), ("It wins the f4 pawn.", "Es gewinnt den Bauern f4.", "No: the point is the square.", "Nein: Es geht um das Feld.")))

R("lp-cand-0b06e1", ("The tied rook", "Der gebundene Turm"),
  ("White to move. The queens attack each other. Do you take the f4 pawn, or is there something bigger?", "Weiss am Zug. Die Damen greifen einander an. Nimmst du den Bauern f4, oder gibt es Grösseres?"),
  [("What is weak about Black's back row?", "Was ist an der schwarzen Grundreihe schwach?", "The rook on d8 is its main guard, and the king has no air.", "Der Turm d8 ist ihr wichtigster Wächter, und der König hat keine Luft."), ("What does your a6 pawn want?", "Was will dein Bauer a6?", "To run to a8.", "Nach a8 laufen.")],
  [("Challenge the rook on d8.", "Fordere den Turm d8 heraus.", "d8 a6")],
  ("Rd1! challenges the main guard of the back row. If the rook leaves the d-file, White's rook owns it, and if ...Rxd1+ Qxd1 White's queen controls it, while the a-pawn is ready to run. Qxf4 wins a pawn, but ...Nd3 attacks the queen and b2. A rook belongs on the open file most of all when the enemy rook is tied down.",
   "Td1! fordert den wichtigsten Wächter der Grundreihe heraus. Verlässt der Turm die d-Linie, gehört sie dem weissen Turm, und nach ...Txd1+ Dxd1 beherrscht sie die weisse Dame, während der a-Bauer bereit ist zu laufen. Dxf4 gewinnt einen Bauern, aber ...Sd3 greift Dame und b2 an. Ein Turm gehört vor allem dann auf die offene Linie, wenn der gegnerische Turm gebunden ist."),
  ("Attack the piece that must stay where it is.", "Greif die Figur an, die dort bleiben muss."),
  good=[("Qxf4", "A pawn, but ...Nd3 comes with tempo. Which black piece must not leave the 8th row?", "Ein Bauer, aber ...Sd3 kommt mit Tempo. Welche schwarze Figur darf die achte Reihe nicht verlassen?")],
  why=(("Why is Rd1 better than Qxf4?", "Warum ist Td1 besser als Dxf4?"), ("The rook on d8 is tied to the back row, and the a-pawn is ready.", "Der Turm d8 ist an die Grundreihe gebunden, und der a-Bauer steht bereit."),
       ("It wins the rook on d8 at once.", "Es gewinnt sofort den Turm d8.", "No: Black can trade or move it, but both cost something.", "Nein: Schwarz kann tauschen oder wegziehen, beides kostet etwas."), ("Qxf4 loses the queen.", "Dxf4 verliert die Dame.", "No: it only allows ...Nd3.", "Nein: Es erlaubt nur ...Sd3.")))

R("lp-mis-612be1", ("Who takes back?", "Wer schlägt zurück?"),
  ("Black to move. White's rook has just captured on c5. Count: what now?", "Schwarz am Zug. Der weisse Turm hat gerade auf c5 geschlagen. Zähle: Was jetzt?"),
  [("Which of your pieces looks at c5?", "Welche deiner Figuren schaut nach c5?", "The bishop on d4.", "Der Läufer d4."), ("Is a rook worth more than what stood there?", "Ist ein Turm mehr wert als das, was dort stand?", "Yes.", "Ja.")],
  [("Look along the bishop's diagonal.", "Schau die Diagonale des Läufers entlang.", "c5 d4")],
  ("...Bxc5 takes the rook, and Black is winning. The active alternatives, a check or ...Rxf4, throw the chance away. White looked only at the piece that could be taken and forgot the bishop on d4. Check who takes back before you capture anything.",
   "...Lxc5 schlägt den Turm, und Schwarz steht auf Gewinn. Die aktiven Alternativen, ein Schach oder ...Txf4, verschenken die Chance. Weiss sah nur, was er schlagen konnte, und vergass den Läufer d4. Prüfe vor jedem Schlagzug, wer zurückschlägt."),
  ("Before you capture, ask who takes back.", "Frag vor dem Schlagen, wer zurückschlägt."), level=1)

R("lp-cand-5e5c68", ("Develop with an attack", "Entwickle dich mit Angriff"),
  ("Black to move. White's pieces are active, and your bishop on f8 still sleeps. ...h4 or ...Bc5?", "Schwarz am Zug. Die weissen Figuren sind aktiv, und dein Läufer f8 schläft noch. ...h4 oder ...Lc5?"),
  [("Which white piece looks at a7 and your king?", "Welche weisse Figur schaut nach a7 und zu deinem König?", "The bishop on e3.", "Der Läufer e3."), ("Which developing move attacks it?", "Welcher Entwicklungszug greift ihn an?", "The bishop from f8 to c5.", "Der Läufer von f8 nach c5.")],
  [("Bring the sleeping piece against the best attacker.", "Bring die schlafende Figur gegen den besten Angreifer.", "f8 e3")],
  ("...Bc5! wakes up the last minor piece and offers to trade the bishop that aims at your king. It also connects your rooks. ...h4 starts an attack of your own, but White is faster with Rac1 on the open c-file. When you are under pressure, a developing move with a threat is worth more than a pawn move on the other wing.",
   "...Lc5! weckt die letzte Leichtfigur und bietet den Tausch des Läufers an, der auf deinen König zielt. Ausserdem verbindet es deine Türme. ...h4 beginnt einen eigenen Angriff, aber Weiss ist mit Tac1 auf der offenen c-Linie schneller. Unter Druck ist ein Entwicklungszug mit Drohung mehr wert als ein Bauernzug am anderen Flügel."),
  ("Under pressure: develop with a threat.", "Unter Druck: Entwickle dich mit Drohung."), level=3,
  good=[("h4", "An attack of your own, but Rac1 is faster. Which piece has not played yet?", "Ein eigener Angriff, aber Tac1 ist schneller. Welche Figur hat noch nicht gespielt?")],
  why=(("Why is ...Bc5 better than ...h4?", "Warum ist ...Lc5 besser als ...h4?"), ("It develops and challenges the bishop on e3.", "Es entwickelt und fordert den Läufer e3 heraus."),
       ("It wins the bishop on e3.", "Es gewinnt den Läufer e3.", "No: it is protected. The trade helps you.", "Nein: Er ist gedeckt. Der Tausch hilft dir."), ("...h4 loses a pawn.", "...h4 verliert einen Bauern.", "No: it is only too slow.", "Nein: Es ist nur zu langsam.")))

R("lp-cand-3350f1", ("The pawn or the king?", "Der Bauer oder der König?"),
  ("White to move. Your knight can win the a5 pawn or go back to the centre. Black's queen and knight stand near your king.", "Weiss am Zug. Dein Springer kann den Bauern a5 gewinnen oder ins Zentrum zurück. Die schwarze Dame und der Springer stehen nahe bei deinem König."),
  [("Which of your pieces defend the king now?", "Welche deiner Figuren verteidigen jetzt den König?", "Queen e3 and rook g3.", "Dame e3 und Turm g3."), ("From which square does the knight help on g4 and f3?", "Von welchem Feld hilft der Springer auf g4 und f3?", "From e5.", "Von e5.")],
  [("Bring the knight closer to your king.", "Bring den Springer näher zu deinem König.", "e5 g4")],
  ("Ne5! puts the knight on a protected square from which it reaches g4 and f3 and attacks g6. Nxa5 wins a pawn, but then the knight is far away from your king, and ...Nh5 begins the attack. Decentralised pieces are slow. If your king is under pressure, a pawn on the rim can wait.",
   "Se5! stellt den Springer auf ein gedecktes Feld, von dem er g4 und f3 erreicht und g6 angreift. Sxa5 gewinnt einen Bauern, aber dann steht der Springer weit weg von deinem König, und mit ...Sh5 beginnt der Angriff. Figuren am Rand sind langsam. Steht dein König unter Druck, kann ein Randbauer warten."),
  ("King under pressure: bring pieces home before you win pawns.", "König unter Druck: Hol zuerst Figuren zurück, dann gewinne Bauern."), level=3,
  good=[("Nxa5", "You win a pawn, but ...Nh5 follows and your knight is far away. Which square is closer to your king?", "Du gewinnst einen Bauern, aber es folgt ...Sh5, und dein Springer ist weit weg. Welches Feld liegt näher bei deinem König?")],
  why=(("Why is Ne5 better than Nxa5?", "Warum ist Se5 besser als Sxa5?"), ("From e5 the knight helps to protect the king.", "Von e5 aus hilft der Springer, den König zu schützen."),
       ("It wins the d5 pawn.", "Es gewinnt den Bauern d5.", "Not directly: the point is defence.", "Nicht direkt: Es geht um die Verteidigung."), ("Nxa5 is not legal.", "Sxa5 ist nicht erlaubt.", "It is legal, but slow.", "Es ist erlaubt, aber langsam.")))

R("lp-cand-77e5e0", ("Where does the rook belong?", "Wohin gehört der Turm?"),
  ("White to move. Black's pawn on b2 wants to become a queen. Ra3 or Rb7?", "Weiss am Zug. Der schwarze Bauer b2 will Dame werden. Ta3 oder Tb7?"),
  [("Which square must stay under control?", "Welches Feld muss unter Kontrolle bleiben?", "b1.", "b1."), ("Which rook could stand behind the pawn?", "Welcher Turm könnte hinter dem Bauern stehen?", "The one on a7.", "Der auf a7.")],
  [("Behind the pawn, on the 7th row.", "Hinter den Bauern, auf der siebten Reihe.", "b7 b2")],
  ("Rb7! stands behind the passed pawn and stays on the 7th row near Black's king. After Ra3 the rook leaves its best row and becomes a passive guard. With a rook behind an enemy passed pawn, each step of the pawn gives the rook more room. That is why this rule works in attack and in defence.",
   "Tb7! steht hinter dem Freibauern und bleibt auf der siebten Reihe in der Nähe des schwarzen Königs. Mit Ta3 verlässt der Turm seine beste Reihe und wird zum passiven Wächter. Steht dein Turm hinter dem gegnerischen Freibauern, gibt ihm jeder Schritt des Bauern mehr Raum. Darum gilt diese Regel im Angriff und in der Verteidigung."),
  ("Rooks belong behind passed pawns, your own and the enemy's.", "Türme gehören hinter Freibauern, hinter eigene und gegnerische."), level=3,
  good=[("Ra3", "It gives up the 7th row. Can the rook watch the pawn from behind?", "Das gibt die siebte Reihe auf. Kann der Turm den Bauern von hinten bewachen?")],
  why=(("Why is Rb7 better than Ra3?", "Warum ist Tb7 besser als Ta3?"), ("It watches the pawn and stays active on the 7th row.", "Es bewacht den Bauern und bleibt auf der siebten Reihe aktiv."),
       ("It gives mate next move.", "Es setzt im nächsten Zug matt.", "No: but the black king stays in danger.", "Nein: Aber der schwarze König bleibt in Gefahr."), ("It wins the pawn on b2 at once.", "Es gewinnt sofort den Bauern b2.", "Not yet.", "Noch nicht.")))

R("lp-cand-962237", ("Which exit for the bishop?", "Welcher Ausgang für den Läufer?"),
  ("White to move. The g5 pawn attacks the bishop on h4, and Black presses on c3. Bg3 or Nxg5?", "Weiss am Zug. Der Bauer g5 greift den Läufer h4 an, und Schwarz drückt auf c3. Lg3 oder Sxg5?"),
  [("Which black pieces press on c3?", "Welche schwarzen Figuren drücken auf c3?", "Queen a5 and knight e4.", "Dame a5 und Springer e4."), ("What does the bishop see from g3?", "Was sieht der Läufer von g3 aus?", "e5, d6 and b8.", "e5, d6 und b8.")],
  [("Keep the bishop: you need every piece.", "Behalte den Läufer: Du brauchst jede Figur.", "g3")],
  ("Bg3 keeps the bishop on a useful diagonal towards e5 and b8. Nxg5 takes a pawn, but after ...Nxg5 White has given a knight and must spend time to win it back, while Black's pieces stay active. White is worse in both cases, so choose the line where your pieces stay active. When a piece is attacked, look first at the quiet retreat that improves it.",
   "Lg3 behält den Läufer auf einer nützlichen Diagonale nach e5 und b8. Sxg5 schlägt einen Bauern, aber nach ...Sxg5 hat Weiss einen Springer gegeben und muss Zeit aufwenden, um ihn zurückzuholen, während die schwarzen Figuren aktiv bleiben. Weiss steht in beiden Fällen schlechter, also wähl die Variante, in der deine Figuren aktiv bleiben. Wird eine Figur angegriffen, such zuerst den ruhigen Rückzug, der sie verbessert."),
  ("A retreat can improve the piece.", "Auch ein Rückzug kann eine Figur verbessern."), level=3,
  good=[("Nxg5", "You take a pawn, but ...Nxg5 costs you time. Where is the bishop useful?", "Du schlägst einen Bauern, aber ...Sxg5 kostet dich Zeit. Wo ist der Läufer nützlich?")],
  why=(("Why is Bg3 better than Nxg5?", "Warum ist Lg3 besser als Sxg5?"), ("The bishop gets a long diagonal, and nothing is lost.", "Der Läufer bekommt eine lange Diagonale, und nichts geht verloren."),
       ("It breaks the pin on c3.", "Es bricht die Fesselung auf c3.", "No: the queen on a5 still pins the knight.", "Nein: Die Dame a5 fesselt den Springer weiter."), ("It attacks the knight on e4.", "Es greift den Springer e4 an.", "No: it looks at e5 and b8.", "Nein: Er schaut nach e5 und b8.")))
