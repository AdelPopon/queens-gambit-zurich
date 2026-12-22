"""Learning Path, phase 2 (22.12.2026): new Tactics exercises, unit by unit.
Written by hand. Middlegame positions come from the project's own engine games, a few from
well-known opening traps and four from historical games (1851-1920); the small ones were made for one idea.
Checked with Stockfish 16 (tools/puzzle-gen/verify.py --module c_tac_phase2).
Solutions are written in SAN; "*" = any reply, the move after it in UCI."""
import chess
from h import T, Q, H, add, P, WHY

SINCE = 2


def _uci(b, line):
    b = b.copy(); out = []
    star = False
    for t in line.split():
        if t == "*": out.append("*"); star = True; continue
        if star: out.append(t); continue
        m = b.parse_san(t); out.append(m.uci()); b.push(m)
    return out


def _pos(fen, line):
    if fen: return chess.Board(fen)
    b = chess.Board()
    for t in line.split(): b.push_san(t)
    return b


def moves(*lines, mate=False):
    return {"k": "move", "lines": lines, "mate": mate}


def choice(*opts, explore=False):
    """opts: (id, en, de, ok, why_en, why_de, san or None)"""
    return {"k": "choice", "opts": opts, "explore": explore}


def squares(mode, sq):
    return {"k": "squares", "mode": mode, "sq": sq}


def X(id, topic, level, title, task, ans, expl, qs, hints, take, fen=None, line=None, act=None, good=None, why=None,
      fb=None, prompts=None, compare=None, game=None, cont=None, opening=None, track="tactics", since=SINCE):
    b = _pos(fen, line)
    u = lambda san: b.parse_san(san).uci()
    if ans["k"] == "move":
        a = {"type": "move", "lines": [_uci(b, l) for l in ans["lines"]]}
        if ans["mate"]: a["mate"] = True
        if good: a["goodMoves"] = [{"move": u(m), "text": T(en, de)} for m, en, de in good]
        if why: a["whyBest"] = WHY(why[0], why[1], *why[2:])
    elif ans["k"] == "choice":
        a = {"type": "choice", "options": []}
        for o in ans["opts"]:
            d = {"id": o[0], "label": T(o[1], o[2]), "ok": o[3], "why": T(o[4], o[5])}
            if len(o) > 6 and o[6]: d["move"] = u(o[6])
            a["options"].append(d)
        if ans["explore"]: a["explore"] = True
    else:
        a = {"type": "squares", "mode": ans["mode"], "squares": ans["sq"].split()}
    ln = None
    if line:
        c = chess.Board(); L = []
        for t in line.split(): m = c.parse_san(t); L.append(m.uci()); c.push(m)
        ln = " ".join(L)
    add(id, track, topic, level, T(*title), T(*task), a, T(*expl), questions=[Q(*q) for q in qs],
        hints=[H(*h) for h in hints], fen=fen, line=ln, takeaway=T(*take), opening=T(*opening) if opening else None,
        feedback={u(m): T(en, de) for m, en, de in fb} if fb else None, prompts=[T(*p) for p in prompts] if prompts else None)
    p = P[-1]
    p["since"] = since
    if act: p["activity"] = act
    if compare: p["compare"] = {"fen": compare[0], "label": T(compare[1], compare[2])}
    if game: p["game"] = game
    if cont: p["continuation"] = _uci(b, cont)


# ================= What is loose? What is threatened? =================
X("t2-safe-count-pawn", "safety", 1, ("Is this pawn free?", "Ist dieser Bauer gratis?"),
  ("Black to move. Two of your pieces attack the pawn on d4. Should you take it?", "Schwarz am Zug. Zwei deiner Figuren greifen den Bauern d4 an. Sollst du ihn schlagen?"),
  choice(("knight", "Yes, with the knight", "Ja, mit dem Springer", False, "White takes back with the knight, you with the rook, and then exd4 wins the rook.", "Weiss schlägt mit dem Springer zurück, du mit dem Turm, und dann gewinnt exd4 den Turm.", "Nxd4"),
         ("rook", "Yes, with the rook", "Ja, mit dem Turm", False, "A rook for a pawn: White simply takes back.", "Ein Turm für einen Bauern: Weiss schlägt einfach zurück.", "Rxd4"),
         ("other", "No: attack something else, for example a2 with ...Nb4", "Nein: Greif etwas anderes an, zum Beispiel a2 mit ...Sb4", True, "Right: a2 has no protector.", "Richtig: a2 hat keinen Beschützer.", "Nb4")),
  ("The pawn on d4 is attacked twice (knight and rook) and protected twice (knight and pawn). With equal numbers the attacker usually loses material, because the last piece to take is a cheap white pawn. ...Nb4 looks for a target without protection instead.",
   "Der Bauer d4 ist zweimal angegriffen (Springer und Turm) und zweimal gedeckt (Springer und Bauer). Bei gleicher Zahl verliert meist der Angreifer, denn zuletzt schlägt ein billiger weisser Bauer. ...Sb4 sucht stattdessen ein ungedecktes Ziel."),
  [("How many black pieces attack d4, and how many white ones protect it?", "Wie viele schwarze Figuren greifen d4 an, wie viele weisse decken es?", "Two against two.", "Zwei gegen zwei."),
   ("Which white pawn has no protector at all?", "Welcher weisse Bauer hat gar keinen Beschützer?", "The pawn on a2.", "Der Bauer a2.")],
  [("Play the captures to the end in your head, with values.", "Spiel die Schlagzüge im Kopf zu Ende, mit den Figurenwerten.", "d4")],
  ("To win a protected pawn you need more attackers than it has defenders.", "Um einen gedeckten Bauern zu gewinnen, brauchst du mehr Angreifer als er Verteidiger hat."),
  fen="3r2k1/pp3ppp/2n5/8/3P4/4PN2/PP3PPP/2B3K1 b - - 0 1")

X("t2-safe-pretend-guard", "safety", 2, ("The defender that only pretends", "Der Verteidiger, der nur so tut"),
  ("White to move. All black pieces look protected. One of them is not. Tap it.", "Weiss am Zug. Alle schwarzen Figuren sehen gedeckt aus. Eine ist es nicht. Tippe sie an."),
  squares("one", "f6"),
  ("The knight on f6 seems to be protected by the g7 pawn. But that pawn is pinned: behind it stands the king, in front of it your rook on g1. After Qxf6 it may not take back. The bishop on b4 has the a5 pawn, and the rooks protect each other. Always ask whether a defender is really allowed to move.",
   "Der Springer f6 scheint vom Bauern g7 gedeckt. Aber dieser Bauer ist gefesselt: Hinter ihm steht der König, vor ihm dein Turm g1. Nach Dxf6 darf er nicht zurückschlagen. Der Läufer b4 hat den Bauern a5, und die Türme decken einander. Frag dich immer, ob ein Verteidiger wirklich ziehen darf."),
  [("Who protects the bishop on b4, who the knight on f6?", "Wer deckt den Läufer b4, wer den Springer f6?", "The a5 pawn, and the g7 pawn.", "Der Bauer a5 und der Bauer g7."),
   ("Which of these pawns stands between your rook and the king?", "Welcher dieser Bauern steht zwischen deinem Turm und dem König?", "The g7 pawn.", "Der Bauer g7.")],
  [("Follow the g-file from your rook.", "Folge der g-Linie von deinem Turm aus.", None, "g1g8")],
  ("A pinned defender does not defend.", "Ein gefesselter Verteidiger verteidigt nicht."),
  fen="r4rk1/1pp2pp1/5n1p/p7/1b6/5Q2/PP3P1P/2K3R1 w - - 0 1")

X("t2-safe-last-move", "safety", 3, ("What did the last move change?", "Was hat der letzte Zug verändert?"),
  ("White to move. Black has just developed the knight to d7. It looks normal, but it blocked something. Punish it. (2 moves)", "Weiss am Zug. Schwarz hat gerade den Springer nach d7 entwickelt. Das sieht normal aus, hat aber etwas verstellt. Bestrafe es. (2 Züge)"),
  moves("Bxf7+ Kxf7 Ne6", "Bxf7+ Kf8 Ne6+"),
  ("Before ...Nd7 the bishop on c8 guarded e6. Now the knight stands in its way, and e6 is weak. Bxf7+! Kxf7 Ne6! attacks the queen, which has no safe square: on e8 the knight takes c7 and hits her again. If the king takes on e6, Qd5+ and Qf5# follow. After every move ask not only what the piece does now, but what it stopped doing or blocked.",
   "Vor ...Sd7 bewachte der Läufer c8 das Feld e6. Jetzt steht ihm der Springer im Weg, und e6 ist schwach. Lxf7+! Kxf7 Se6! greift die Dame an, die kein sicheres Feld hat: Auf e8 schlägt der Springer c7 und trifft sie noch einmal. Schlägt der König auf e6, folgen Dd5+ und Df5#. Frag dich nach jedem Zug nicht nur, was die Figur jetzt tut, sondern was sie nicht mehr tut oder verstellt."),
  [("Which line did the knight on d7 close?", "Welche Linie hat der Springer d7 geschlossen?", "The bishop's diagonal c8-h3.", "Die Läuferdiagonale c8-h3."),
   ("Which square near the black king and queen lost its guard?", "Welches Feld bei König und Dame hat seinen Wächter verloren?", "e6.", "e6."),
   ("How many squares does the black queen have?", "Wie viele Felder hat die schwarze Dame?", "Almost none: her own pieces surround her.", "Fast keine: Die eigenen Figuren stehen um sie herum.")],
  [("First draw the king out, then use the weak square.", "Zieh zuerst den König heraus, dann nutze das schwache Feld.", "f7 e6")],
  ("After every move ask: what did it leave or block?", "Frag nach jedem Zug: Was hat er verlassen oder verstellt?"),
  line="e4 e5 Nf3 d6 Bc4 Be7 d4 exd4 Nxd4 Nd7", act="mistake", prompts=[("The king has moved. Which square is now unguarded?", "Der König hat gezogen. Welches Feld ist jetzt unbewacht?")])

X("t2-safe-false-threat", "safety", 2, ("Real threat or scare?", "Echte Drohung oder nur Schreck?"),
  ("White to move. Black's queen and bishop both point at f2. Does Black really threaten to win something there?", "Weiss am Zug. Die schwarze Dame und der Läufer zielen beide auf f2. Droht Schwarz dort wirklich etwas zu gewinnen?"),
  choice(("no", "No: after all captures on f2 Black has given queen and bishop for rook and pawn", "Nein: Nach allen Schlagzügen auf f2 hat Schwarz Dame und Läufer für Turm und Bauer gegeben", True, "Right: two attackers against two defenders, and the last black piece to take is the queen.", "Richtig: zwei Angreifer gegen zwei Verteidiger, und als letzte schwarze Figur schlägt die Dame."),
         ("mate", "Yes: ...Bxf2+ leads to mate", "Ja: ...Lxf2+ führt zum Matt", False, "After Rxf2 the king is safe on g1, and the rook is protected.", "Nach Txf2 steht der König auf g1 sicher, und der Turm ist gedeckt."),
         ("pawn", "Yes: Black wins the f2 pawn", "Ja: Schwarz gewinnt den Bauern f2", False, "Count to the end: ...Bxf2+ Rxf2 Qxf2+ Kxf2. The queen is gone.", "Zähle bis zum Ende: ...Lxf2+ Txf2 Dxf2+ Kxf2. Die Dame ist weg.")),
  ("Two arrows at one square look frightening. But f2 is protected by rook and king: ...Bxf2+ Rxf2 Qxf2+ Kxf2 costs Black far too much. So White does not need a defensive move and can play Na4 or Bg5 with tempo. If you defend against threats that do not exist, you give your opponent free moves.",
   "Zwei Pfeile auf ein Feld sehen beängstigend aus. Aber f2 ist von Turm und König gedeckt: ...Lxf2+ Txf2 Dxf2+ Kxf2 kostet Schwarz viel zu viel. Weiss braucht also keinen Verteidigungszug und kann mit Sa4 oder Lg5 aktiv spielen. Wer Drohungen abwehrt, die es nicht gibt, schenkt dem Gegner Züge."),
  [("Who attacks f2, who protects it?", "Wer greift f2 an, wer deckt es?", "Queen and bishop against rook and king.", "Dame und Läufer gegen Turm und König."),
   ("Write down the captures in order. Who has lost more?", "Geh die Schlagzüge der Reihe nach durch. Wer hat mehr verloren?", "Black: queen and bishop for rook and pawn.", "Schwarz: Dame und Läufer für Turm und Bauer.")],
  [("Add up the values after four captures.", "Zähle die Werte nach vier Schlagzügen zusammen.", "f2")],
  ("Check a threat by playing it to the end.", "Prüfe eine Drohung, indem du sie zu Ende spielst."),
  fen="r4rk1/pp1b1ppp/1qn2n2/2b5/8/2N2N2/PPB2PPP/R1BQ1RK1 w - - 0 1", act="opponent")

X("t2-safe-both-problems", "safety", 3, ("Your bishop is attacked, so is theirs", "Dein Läufer ist angegriffen, der andere auch"),
  ("White to move. Your bishop on c6 can be taken by two pawns, and you attack the bishop on c3. Find the retreat that keeps everything.", "Weiss am Zug. Dein Läufer c6 kann von zwei Bauern geschlagen werden, und du greifst den Läufer c3 an. Finde den Rückzug, der alles behält."),
  moves("Bd5"),
  ("Bd5! The bishop looks at f7, and the pressure on c3 stays. If ...e6 attacks it, it still has a good retreat on c4. After trades on d2 White is simply a knight ahead. Ba4 also saves the bishop, but ...b5 attacks it again and wins it back, and Bxd7+ gives back the extra piece. Among several safe squares choose the one that leaves a second retreat.",
   "Ld5! Der Läufer schaut nach f7, und der Druck auf c3 bleibt. Greift ...e6 ihn an, hat er auf c4 noch ein gutes Feld. Nach dem Tausch auf d2 hat Weiss einfach einen Springer mehr. Auch La4 rettet den Läufer, aber ...b5 greift ihn wieder an und gewinnt ihn zurück, und Lxd7+ gibt die Mehrfigur zurück. Wähle unter mehreren sicheren Feldern das, von dem aus es noch einen weiteren Rückzug gibt."),
  [("Count the pieces: who is ahead right now?", "Zähle die Figuren: Wer hat im Moment mehr?", "White, by a knight, if the bishop survives.", "Weiss, um einen Springer, wenn der Läufer überlebt."),
   ("On which squares could the b-pawn take or chase the bishop next?", "Auf welchen Feldern könnte der b-Bauer den Läufer als Nächstes schlagen oder vertreiben?", "On a4 and b5.", "Auf a4 und b5.")],
  [("Look for a square in the centre.", "Such ein Feld im Zentrum.", "c6")],
  ("Safe now is not enough: if it is attacked again, does it still have a square?", "Jetzt sicher genügt nicht: Hat die Figur noch ein Feld, wenn sie wieder angegriffen wird?"),
  fen="r1b1k2r/1p1ppp1p/p1B3p1/q1p5/4P3/1Pb4P/P1PB1PP1/R2QK1NR w KQkq - 2 10", act="candidates",
  good=[("Bxd7+", "You get a pawn and then the bishop on c3, but Black takes your bishop: only equal. Can you keep the extra piece?", "Du bekommst einen Bauern und dann den Läufer c3, aber Schwarz schlägt deinen Läufer: nur ausgeglichen. Kannst du die Mehrfigur behalten?")],
  why=("Why is Bd5 better than Bxd7+?", "Warum ist Ld5 besser als Lxd7+?",
       ("piece", "It keeps the bishop, so White stays a piece ahead.", "Der Läufer bleibt, also behält Weiss eine Figur mehr.", True),
       ("mate", "It threatens mate on f7.", "Es droht Matt auf f7.", False, "No: f7 is only one attacked pawn. The point is the material.", "Nein: f7 ist nur ein angegriffener Bauer. Es geht um das Material."),
       ("castle", "It stops Black from castling.", "Es verhindert die Rochade.", False, "No: Black may still castle. The point is the material.", "Nein: Schwarz darf noch rochieren. Es geht um das Material.")),
  fb=[("Ba4", "Safe for one move: ...b5 attacks the bishop again.", "Für einen Zug sicher: ...b5 greift den Läufer wieder an.")])

X("t2-safe-queen-square", "safety", 2, ("The queen went shopping", "Die Dame war einkaufen"),
  ("Black to move. Your queen took a pawn on b2, and now a rook attacks her. Find the only safe square.", "Schwarz am Zug. Deine Dame hat auf b2 einen Bauern geholt, und jetzt greift ein Turm sie an. Finde das einzige sichere Feld."),
  moves("Qa3"),
  ("...Qa3 is the only way out. On b4 and b6 the rook on b1 takes her, and on b1 White's queen takes back. On a3 she is safe, but she has spent several moves for one pawn while White developed. A pawn on b2 often costs time. Before you take it, count the queen's escape squares.",
   "...Da3 ist der einzige Ausweg. Auf b4 und b6 schlägt sie der Turm b1, und auf b1 schlägt die weisse Dame zurück. Auf a3 ist sie sicher, aber sie hat für einen Bauern mehrere Züge verbraucht, während Weiss sich entwickelte. Ein Bauer auf b2 kostet oft Zeit. Zähle die Fluchtfelder der Dame, bevor du ihn schlägst."),
  [("Which squares on the b-file does the rook on b1 control?", "Welche Felder der b-Linie beherrscht der Turm b1?", "All of them up to the first piece.", "Alle bis zur ersten Figur."),
   ("Which squares can the queen reach that are not on the b-file?", "Welche Felder ausserhalb der b-Linie erreicht die Dame?", "a3; on a2 and c3 White takes her.", "a3; auf a2 und c3 schlägt Weiss sie.")],
  [("Leave the b-file.", "Verlass die b-Linie.", "b2")],
  ("Before the queen takes a pawn, count her way back.", "Bevor die Dame einen Bauern schlägt, zähle ihre Rückwege."),
  fen="rn2kb1r/p4ppp/2p1pn2/3p4/3P4/2N1PN2/Pq1B1PPP/1R1QK2R b Kkq - 1 11",
  fb=[("Qb6", "Still on the b-file: Rxb6.", "Immer noch auf der b-Linie: Txb6."), ("Qb4", "Still on the b-file: Rxb4.", "Immer noch auf der b-Linie: Txb4."), ("Qxc3", "The bishop on d2 takes the queen.", "Der Läufer d2 schlägt die Dame.")])

X("t2-safe-shield", "safety", 4, ("Two pieces hang: close the line", "Zwei Figuren hängen: Schliess die Linie"),
  ("White to move. The bishop on d5 and the rook on f2 are both attacked. You cannot save both by moving them. Find the resource.", "Weiss am Zug. Der Läufer d5 und der Turm f2 sind beide angegriffen. Durch Wegziehen rettest du nicht beide. Finde die Rettung."),
  moves("Nd4"),
  ("Nd4! closes the diagonal from b6 to f2 and uncovers nothing for free: if ...exd4, the e-file opens and Re2+ comes with check; if ...Nxf2, the knight continues with Nf5+ and Be3 against the queen. Black's best is ...Nxd5 Re2 with a small edge. All normal moves lose a rook or a bishop for nothing. When you cannot protect or move everything, put something in between.",
   "Sd4! schliesst die Diagonale von b6 nach f2: Nach ...exd4 öffnet sich die e-Linie, und Te2+ kommt mit Schach; nach ...Sxf2 geht der Springer mit Sf5+ und Le3 gegen die Dame weiter. Am besten ist ...Sxd5 Te2 mit kleinem Vorteil für Schwarz. Alle normalen Züge verlieren einen Turm oder Läufer für nichts. Wenn du nicht alles decken oder wegziehen kannst, stell etwas dazwischen."),
  [("Which two black pieces attack f2?", "Welche zwei schwarzen Figuren greifen f2 an?", "The queen on b6 and the knight on d3.", "Die Dame b6 und der Springer d3."),
   ("Which square lies between the queen and f2?", "Welche Felder liegen zwischen der Dame und f2?", "c5, d4 and e3.", "c5, d4 und e3."),
   ("If a black pawn leaves e5, what does your rook get?", "Wenn der schwarze Bauer e5 verlässt: Was bekommt dein Turm?", "A check on the e-file.", "Ein Schach auf der e-Linie.")],
  [("Block, and offer the blocker as bait.", "Stell etwas dazwischen und biete es als Köder an.", "b6 f2")],
  ("Two pieces attacked: look for a block that creates a threat.", "Zwei Figuren angegriffen: Such ein Dazwischenziehen mit Drohung."),
  fen="2r4r/4kpp1/pq3n1p/3Bp3/Q7/N2n2P1/PP2NR1P/R1B3K1 w - - 1 19", act="candidates",
  fb=[("Be3", "A good idea, but the queen simply takes the bishop on e3.", "Gute Idee, aber die Dame schlägt den Läufer auf e3 einfach."), ("Kh1", "The king is safe, but ...Nxf2+ wins the rook with check.", "Der König steht sicher, aber ...Sxf2+ gewinnt den Turm mit Schach.")])

# ================= Active defence =================
X("t2-def-block-gain", "defence", 1, ("Three answers to a check", "Drei Antworten auf ein Schach"),
  ("White to move. The queen on c5 gives check. You can move away or put something in between. Which answer gains time?", "Weiss am Zug. Die Dame c5 gibt Schach. Du kannst weggehen oder etwas dazwischenstellen. Welche Antwort gewinnt Zeit?"),
  moves("Be3"),
  ("Be3! blocks the check, develops a bishop and attacks the queen. The rook on e1 protects it, so Black must move the queen again. Kh1 is safe too, but passive. Against a check you always have three questions: can I take it, block it, or must I move? A block that attacks is the best of all.",
   "Le3! blockt das Schach, entwickelt einen Läufer und greift die Dame an. Der Turm e1 deckt ihn, also muss Schwarz die Dame noch einmal ziehen. Auch Kh1 ist sicher, aber passiv. Gegen ein Schach gibt es immer drei Fragen: Kann ich schlagen, blocken, oder muss ich ziehen? Ein Block mit Angriff ist am besten."),
  [("Can you take the queen?", "Kannst du die Dame schlagen?", "No.", "Nein."), ("Which squares lie between the queen and your king?", "Welche Felder liegen zwischen der Dame und deinem König?", "d4, e3 and f2.", "d4, e3 und f2."), ("Which piece would be protected there?", "Welche Figur wäre dort gedeckt?", "The bishop on e3, by the rook.", "Der Läufer auf e3, durch den Turm.")],
  [("Develop a piece into the line of the check.", "Entwickle eine Figur in die Schachlinie.", "c1")],
  ("Check? Take, block or move: a block with a threat is best.", "Schach? Schlagen, blocken oder ziehen: Ein Block mit Drohung ist am besten."),
  fen="r4rk1/pp3ppp/2n5/2q5/8/2N2B2/PPP3PP/R1BQR1K1 w - - 0 1",
  good=[("Kh1", "Safe. But the queen keeps her good square. Can you answer the check and attack her?", "Sicher. Aber die Dame behält ihr gutes Feld. Kannst du das Schach beantworten und sie angreifen?")],
  why=("Why is Be3 better than Kh1?", "Warum ist Le3 besser als Kh1?",
       ("tempo", "It develops a piece and attacks the queen, so Black loses a move.", "Es entwickelt eine Figur und greift die Dame an, also verliert Schwarz einen Zug.", True),
       ("danger", "On h1 the king would be mated.", "Auf h1 würde der König matt gesetzt.", False, "No: h1 is safe. The bishop move simply does more.", "Nein: h1 ist sicher. Der Läuferzug leistet einfach mehr."),
       ("queen", "It wins the queen.", "Es gewinnt die Dame.", False, "No: the queen can move away, but Black loses time.", "Nein: Die Dame kann wegziehen, aber Schwarz verliert Zeit.")))

X("t2-def-king-hits-back", "defence", 1, ("The king is a fighting piece", "Der König kann kämpfen"),
  ("Black to move. The rook on d5 gives check and wants your c5 pawn. Which king move solves both problems?", "Schwarz am Zug. Der Turm d5 gibt Schach und will deinen Bauern c5. Welcher Königszug löst beide Probleme?"),
  moves("Kc6"),
  ("...Kc6! leaves the check, protects c5 and attacks the rook. After ...Ke6 the king also attacks the rook, but it leaves the pawn alone, and Rxc5 follows. With few pieces on the board the king is a strong defender: use it.",
   "...Kc6! verlässt das Schach, deckt c5 und greift den Turm an. Nach ...Ke6 greift der König zwar auch den Turm an, lässt aber den Bauern allein, und Txc5 folgt. Mit wenigen Figuren auf dem Brett ist der König ein starker Verteidiger: Nutze ihn."),
  [("Which squares next to the king also touch the rook?", "Welche Felder beim König berühren auch den Turm?", "c6 and e6.", "c6 und e6."), ("Which of them protects c5?", "Welches davon deckt c5?", "c6.", "c6.")],
  [("Attack the rook and stay close to your pawn.", "Greif den Turm an und bleib bei deinem Bauern.", "d5 c5")],
  ("When you must move the king, let it do a job.", "Wenn der König ziehen muss, gib ihm eine Aufgabe."),
  fen="r6r/3k2pp/8/2pR4/1p6/1P4P1/2PP1P1P/5K1R b - - 0 22",
  fb=[("Ke6", "The rook is attacked, but it takes on c5 and is safe.", "Der Turm ist angegriffen, schlägt aber auf c5 und ist sicher.")])

X("t2-def-first-trade", "defence", 2, ("Two captures, one right order", "Zwei Schlagzüge, eine richtige Reihenfolge"),
  ("Black to move. You can take the queen on c6. But your rook on e7 is attacked too. Find the order that loses nothing. (2 moves)", "Schwarz am Zug. Du kannst die Dame c6 schlagen. Aber auch dein Turm e7 ist angegriffen. Finde die Reihenfolge, bei der du nichts verlierst. (2 Züge)"),
  moves("Rxe1+ Rxe1 Bxc6"),
  ("First ...Rxe1+! The rook leaves danger with check, White must take back, and only then ...Bxc6 wins the queen. If you take the queen at once, Rxe7 wins your rook. Such a move in the middle of an exchange is called an in-between move. A check in between costs no time.",
   "Zuerst ...Txe1+! Der Turm verlässt die Gefahr mit Schach, Weiss muss zurückschlagen, und erst dann gewinnt ...Lxc6 die Dame. Schlägst du sofort die Dame, gewinnt Txe7 deinen Turm. Ein solcher Zug mitten in einem Abtausch heisst Zwischenzug. Ein Zwischenschach kostet keine Zeit."),
  [("What does White take after ...Bxc6?", "Was schlägt Weiss nach ...Lxc6?", "The rook on e7.", "Den Turm e7."), ("Can the queen on c6 run away if you give check first?", "Kann die Dame c6 weglaufen, wenn du zuerst Schach gibst?", "No: White must answer the check.", "Nein: Weiss muss das Schach beantworten.")],
  [("Which of your captures comes with check?", "Welcher deiner Schlagzüge kommt mit Schach?", "e7 e1")],
  ("Before you take back, look for a check in between.", "Bevor du zurückschlägst, such ein Zwischenschach."),
  fen="r5k1/pp2r1bp/2Q3p1/2pb4/5pN1/3P3P/PPPB1PP1/R3R1K1 b - - 0 24",
  fb=[("Bxc6", "You win the queen, but Rxe7 takes your rook. Can the rook leave first, with check?", "Du gewinnst die Dame, aber Txe7 schlägt deinen Turm. Kann der Turm zuerst mit Schach weg?"), ("bxc6", "You win the queen, but Rxe7 takes your rook. Can the rook leave first, with check?", "Du gewinnst die Dame, aber Txe7 schlägt deinen Turm. Kann der Turm zuerst mit Schach weg?")],
  prompts=[("White took back. Is the queen still there?", "Weiss hat zurückgeschlagen. Steht die Dame noch da?")])

X("t2-def-take-with-check", "defence", 2, ("The queen can wait", "Die Dame kann warten"),
  ("White to move. Black's queen on b3 can be taken in two ways. But your knight on e5 hangs. Find the best order. (2 moves)", "Weiss am Zug. Die schwarze Dame b3 kann auf zwei Arten geschlagen werden. Aber dein Springer e5 hängt. Finde die beste Reihenfolge. (2 Züge)"),
  moves("Nxc6+ bxc6 axb3", "Nxc6+ bxc6 Bxb3"),
  ("Nxc6+! The knight takes a piece with check before it can be taken itself. Black must answer, and the queen on b3 is still attacked. Taking the queen at once is good, but then ...Nxe5 wins the knight. Ask in every exchange: what hangs on both sides, and which capture forces a reply?",
   "Sxc6+! Der Springer schlägt mit Schach eine Figur, bevor er selbst geschlagen wird. Schwarz muss antworten, und die Dame b3 ist immer noch angegriffen. Sofort die Dame zu schlagen ist gut, aber dann gewinnt ...Sxe5 den Springer. Frag dich bei jedem Abtausch: Was hängt auf beiden Seiten, und welcher Schlagzug erzwingt eine Antwort?"),
  [("What does Black take after axb3?", "Was schlägt Schwarz nach axb3?", "The knight on e5.", "Den Springer e5."), ("Can your knight take something with check?", "Kann dein Springer etwas mit Schach schlagen?", "Yes, the knight on c6.", "Ja, den Springer c6.")],
  [("Let the endangered knight act first.", "Lass den gefährdeten Springer zuerst handeln.", "e5 c6")],
  ("Your hanging piece may take something with check first.", "Deine hängende Figur darf zuerst etwas mit Schach schlagen."),
  fen="r1bk2nr/ppp1bBpp/2n5/4N3/8/1qN1P3/PP1P1PPP/R1B1K2R w KQ - 0 10",
  fb=[("axb3", "The queen is won, but ...Nxe5 takes your knight. Can the knight do something useful first?", "Die Dame ist gewonnen, aber ...Sxe5 schlägt deinen Springer. Kann der Springer zuerst etwas Nützliches tun?"), ("Bxb3", "The queen is won, but ...Nxe5 takes your knight. Can the knight do something useful first?", "Die Dame ist gewonnen, aber ...Sxe5 schlägt deinen Springer. Kann der Springer zuerst etwas Nützliches tun?")],
  prompts=[("Black took back. What is still attacked?", "Schwarz hat zurückgeschlagen. Was ist noch angegriffen?")])

X("t2-def-queens-hang", "defence", 3, ("Both queens can be taken", "Beide Damen können geschlagen werden"),
  ("White to move. The queens attack each other, and the black queen also attacks your knight on e5. Find the move that wins the most.", "Weiss am Zug. Die Damen greifen einander an, und die schwarze Dame greift auch deinen Springer e5 an. Finde den Zug, der am meisten gewinnt."),
  moves("Qxf7+"),
  ("Qxf7+! Your queen leaves the attack, takes a pawn with check and keeps Black's king in the middle. After ...Kd8 you have a free move for the knight. The simple Qxd4 cxd4 brings Black's pawn to d4 and gives nothing. When queens stand face to face, look for a queen move with check before you trade.",
   "Dxf7+! Deine Dame verlässt den Angriff, schlägt mit Schach einen Bauern und hält den schwarzen König in der Mitte. Nach ...Kd8 hast du einen freien Zug für den Springer. Das einfache Dxd4 cxd4 bringt nur den schwarzen Bauern nach d4. Stehen sich die Damen gegenüber, such zuerst einen Damenzug mit Schach, bevor du tauschst."),
  [("Which of your pieces are attacked by the black queen?", "Welche deiner Figuren greift die schwarze Dame an?", "The queen on c4 and the knight on e5.", "Die Dame c4 und den Springer e5."), ("Who protects f7?", "Wer deckt f7?", "Only the king, and your knight on e5 attacks it too.", "Nur der König, und dein Springer e5 greift es auch an.")],
  [("Queen and knight look at the same square.", "Dame und Springer schauen auf dasselbe Feld.", "f7")],
  ("Queens attack each other? First look for a queen check that takes something.", "Die Damen greifen sich an? Such zuerst ein Damenschach, das etwas schlägt."),
  fen="rnb1k2r/pp2ppbp/5np1/2p1N3/2Qq4/6P1/PP2PPBP/RNB1K2R w KQkq - 0 9", act="candidates",
  fb=[("Qxd4", "An equal trade. The queen could do more on her way.", "Ein gleicher Tausch. Die Dame könnte unterwegs mehr tun."), ("Qb5+", "The queen is safe, but Black develops with ...Nbd7.", "Die Dame ist sicher, aber Schwarz entwickelt sich mit ...Sbd7.")])

X("t2-def-queen-back", "defence", 2, ("Is the queen really lost?", "Ist die Dame wirklich verloren?"),
  ("Black to move. White has just taken your queen on d8. Do not take back yet. Find the check that wins her back. (2 moves)", "Schwarz am Zug. Weiss hat gerade deine Dame auf d8 geschlagen. Schlag nicht vorschnell, sondern finde das Schach, das sie zurückgewinnt. (2 Züge)"),
  moves("Bb4+ Qd2 Bxd2+"),
  ("...Bb4+! The bishop checks and at the same time opens the back row: now your rook on h8 attacks the queen on d8. White must answer the check, and the best is Qd2 Bxd2+ with equal material. That is why Black could allow Bxf7+ and Qxd8 in this line of the Danish Gambit. Before you give up a piece for lost, look for a check that uncovers something.",
   "...Lb4+! Der Läufer gibt Schach und öffnet zugleich die Grundreihe: Jetzt greift dein Turm h8 die Dame d8 an. Weiss muss das Schach beantworten, am besten mit Dd2 Lxd2+ und gleichem Material. Darum durfte Schwarz in dieser Variante des Nordischen Gambits Lxf7+ und Dxd8 zulassen. Bevor du eine Figur aufgibst, such ein Schach, das etwas aufdeckt."),
  [("Which piece stands between your rook on h8 and the white queen?", "Welche Figur steht zwischen deinem Turm h8 und der weissen Dame?", "The bishop on f8.", "Der Läufer f8."), ("Can it leave with check?", "Kann er mit Schach wegziehen?", "Yes, to b4.", "Ja, nach b4.")],
  [("Move the bishop so that White has no time.", "Zieh den Läufer so, dass Weiss keine Zeit hat.", "f8 h8")],
  ("A check that opens a line can win back a lost piece.", "Ein Schach, das eine Linie öffnet, kann eine verlorene Figur zurückgewinnen."),
  line="e4 e5 d4 exd4 c3 dxc3 Bc4 cxb2 Bxb2 d5 Bxd5 Nf6 Bxf7+ Kxf7 Qxd8", opening=("Danish Gambit", "Nordisches Gambit"),
  prompts=[("White gives the queen back. Take her.", "Weiss gibt die Dame zurück. Schlag sie.")])

X("t2-def-perpetual", "defence", 2, ("Checks without end", "Schachs ohne Ende"),
  ("Black to move. You are far behind, and g7 is about to fall. Save the draw. (3 moves)", "Schwarz am Zug. Du liegst weit zurück, und g7 fällt gleich. Rette das Remis. (3 Züge)"),
  moves("Qe1+ Kh2 Qh4+ Kg1 Qe1+", "Qe1+ Kh2 Qh4+ Kg1 Qd4+"),
  ("...Qe1+ Kh2 Qh4+ Kg1 Qe1+ and so on: the king has only two squares, and the queen reaches it from both. This is perpetual check. It is a draw, because the same position keeps coming back. If you are losing, count the squares of the enemy king: with an open h-file two may be enough for you.",
   "...De1+ Kh2 Dh4+ Kg1 De1+ und so weiter: Der König hat nur zwei Felder, und die Dame erreicht ihn auf beiden. Das ist Dauerschach. Es ist remis, weil sich dieselbe Stellung immer wiederholt. Wenn du auf Verlust stehst, zähle die Felder des gegnerischen Königs: Bei offener h-Linie genügen dir vielleicht zwei."),
  [("What does White threaten?", "Was droht Weiss?", "Qxg7 mate.", "Dxg7 matt."), ("Which squares can the white king use after a check on the first row?", "Welche Felder hat der weisse König nach einem Schach auf der ersten Reihe?", "Only h2.", "Nur h2."), ("Which squares does your queen need for the next check?", "Welches Feld braucht deine Dame für das nächste Schach?", "h4.", "h4.")],
  [("Go back and forth between two squares.", "Pendle zwischen zwei Feldern.", "e1 h4")],
  ("Losing? Look for a check that you can repeat for ever.", "Auf Verlust? Such ein Schach, das du immer wiederholen kannst."),
  fen="8/R1Q3pk/7p/8/8/5P2/PP2q1P1/6K1 b - - 0 1",
  prompts=[("The king went to h2. Which check brings it back?", "Der König ging nach h2. Welches Schach holt ihn zurück?"), ("The same position is near. Repeat!", "Gleich entsteht dieselbe Stellung. Wiederhole!")])

X("t2-def-stalemate", "defence", 3, ("No moves left can be good news", "Keine Züge mehr: manchmal eine gute Nachricht"),
  ("Black to move. A rook down, but look at your king and pawns: which of your pieces can still move? Save the draw.", "Schwarz am Zug. Ein Turm weniger, aber schau auf deinen König und deine Bauern: Welche deiner Figuren kann noch ziehen? Rette das Remis."),
  moves("Qg2+", "Qh2+", "Qb1+"),
  ("Your king has no square, and your pawns are blocked. Only the queen can still move, so give her away with check: ...Qg2+! (or ...Qh2+, ...Qb1+). Whoever takes her, Black has no legal move and is not in check: stalemate, a draw. In a lost position ask whether you can get rid of your last mobile piece.",
   "Dein König hat kein Feld, und deine Bauern sind blockiert. Nur die Dame kann noch ziehen, also gib sie mit Schach her: ...Dg2+! (oder ...Dh2+, ...Db1+). Wer sie auch schlägt, Schwarz hat keinen legalen Zug und steht nicht im Schach: Patt, remis. Frag dich in verlorener Stellung, ob du deine letzte bewegliche Figur loswerden kannst."),
  [("Which squares can your king go to?", "Auf welche Felder kann dein König?", "None: g8 and g7 are covered.", "Auf keines: g8 und g7 sind gedeckt."), ("Which black pieces can still move?", "Welche schwarzen Figuren können noch ziehen?", "Only the queen.", "Nur die Dame.")],
  [("Force White to take the queen.", "Zwing Weiss, die Dame zu schlagen.", "b2")],
  ("King without squares: can you give away everything else?", "König ohne Felder: Kannst du alles andere hergeben?"),
  fen="7k/7p/p6P/P7/4Q3/6R1/1q6/7K b - - 0 1")

X("t2-def-give-queen", "defence", 2, ("Pay the price", "Den Preis zahlen"),
  ("Black to move. White threatens mate on g7, and no move can protect it. What do you do?", "Schwarz am Zug. Weiss droht Matt auf g7, und kein Zug kann das Feld decken. Was machst du?"),
  moves("Qxf6"),
  ("...Qxf6! gives the queen for a rook and the dangerous pawn. After Rxf6 Black has rooks and bishop against queen and rook, and plays on with ...Bf5. Every other move is mate on g7 at once. Giving material back is a normal defence when the alternative is mate, especially if you were ahead.",
   "...Dxf6! gibt die Dame für einen Turm und den gefährlichen Bauern. Nach Txf6 kämpft Schwarz mit Türmen und Läufer gegen Dame und Turm und spielt mit ...Lf5 weiter. Jeder andere Zug erlaubt sofort Matt auf g7. Material zurückzugeben ist eine normale Verteidigung, wenn sonst Matt droht."),
  [("Which white pawn makes the mate possible?", "Welcher weisse Bauer macht das Matt möglich?", "The pawn on f6: it protects g7.", "Der Bauer f6: Er deckt g7."), ("Which of your pieces can remove it?", "Welche deiner Figuren kann ihn beseitigen?", "Only the queen.", "Nur die Dame.")],
  [("Remove the pawn that supports the mate.", "Beseitige den Bauern, der das Matt stützt.", "f6 g7")],
  ("Better to give material than to be mated: compare the prices.", "Lieber Material geben als matt werden: Vergleiche die Preise."),
  fen="r1bq1rk1/p4p1p/1p3PpQ/8/8/8/PPP3PP/5R1K b - - 0 1")

X("t2-def-close-line", "defence", 3, ("Close the diagonal", "Schliess die Diagonale"),
  ("Black to move. Queen and rook aim at h6. If White takes there with the queen, mate is near. Find the only defence.", "Schwarz am Zug. Dame und Turm zielen auf h6. Schlägt die weisse Dame dort, ist das Matt nah. Finde die einzige Verteidigung."),
  moves("Bg5"),
  ("...Bg5! closes the diagonal from c1 to h6 and attacks the queen at the same time. If Nxg5 Qxg5, or Rxh6 Bxc1, White's attack is over. The check ...Bh4+ looks forcing, but Rxh4 only brings another attacker. Against two attackers, close the line of the more dangerous one.",
   "...Lg5! schliesst die Diagonale von c1 nach h6 und greift gleichzeitig die Dame an. Nach Sxg5 Dxg5 oder Txh6 Lxc1 ist der weisse Angriff vorbei. Das Schach ...Lh4+ sieht zwingend aus, aber Txh4 bringt nur einen weiteren Angreifer. Schliess bei zwei Angreifern die Linie des gefährlicheren."),
  [("How do the queen and the rook reach h6?", "Wie erreichen Dame und Turm h6?", "Along the diagonal from c1 and the h-file.", "Über die Diagonale von c1 und die h-Linie."), ("On which square can a protected piece stand in the queen's way?", "Auf welchem Feld kann eine gedeckte Figur der Dame im Weg stehen?", "On g5.", "Auf g5.")],
  [("Let your bishop stand in the way.", "Stell deinen Läufer in den Weg.", None, "c1h6")],
  ("Two attackers on one square: cut the line of one.", "Zwei Angreifer auf ein Feld: Unterbrich die Linie von einem."),
  fen="1r1q1rk1/pp1bbp2/2p1p2p/3p4/2PP4/5N2/PP2PKB1/R1Q4R b - - 0 15",
  fb=[("Bh4+", "Rxh4: the rook comes closer and the diagonal stays open.", "Txh4: Der Turm kommt näher, und die Diagonale bleibt offen."), ("Bf6", "Qxh6 follows, and the king is alone.", "Es folgt Dxh6, und der König ist allein.")])

X("t2-def-block-attack", "defence", 4, ("A block with teeth", "Ein Block mit Biss"),
  ("Black to move. You are in check, and your bishop on f6 is attacked. Compare the king moves and the blocks: which one gives real chances?", "Schwarz am Zug. Du stehst im Schach, und dein Läufer f6 ist angegriffen. Vergleiche Königszüge und Blocks: Was gibt echte Chancen?"),
  moves("Be5"),
  ("...Be5! The attacked bishop blocks the check, attacks the queen and helps to threaten mate on b2: if White grabs with Nxf3, then ...Qxb2#. White must keep checking with Qf7+ and stays only a little better. ...Ne5 also blocks, but it leaves the bishop to gxf6. A good block solves the check and creates a threat of its own.",
   "...Le5! Der angegriffene Läufer blockt das Schach, greift die Dame an und droht mit Matt auf b2: Greift Weiss mit Sxf3 zu, folgt ...Dxb2#. Weiss muss mit Df7+ weiter Schach geben und steht nur etwas besser. Auch ...Se5 blockt, lässt aber den Läufer dem Bauern (gxf6). Ein guter Block beantwortet das Schach und schafft eine eigene Drohung."),
  [("Which pieces can stand between the queen on f4 and your king?", "Welche Figuren können zwischen die Dame f4 und deinen König ziehen?", "Bishop or knight on e5.", "Läufer oder Springer auf e5."), ("What does your queen on b6 look at?", "Worauf schaut deine Dame b6?", "The pawn on b2 next to the king.", "Auf den Bauern b2 beim König."), ("Which piece would then protect b2 for you from far away?", "Welche Figur würde das Matt auf b2 von weitem stützen?", "The bishop on the long diagonal.", "Der Läufer auf der langen Diagonale.")],
  [("Save the bishop with the block.", "Rette den Läufer mit dem Block.", "f6 b2")],
  ("Compare blocks: which one also threatens something?", "Vergleiche die Blocks: Welcher droht auch etwas?"),
  fen="8/2k3p1/1q3b2/6P1/3N1Q2/P4n1P/1PP5/1K6 b - - 2 38", act="candidates",
  fb=[("Ne5", "The check is blocked, but gxf6 wins the bishop.", "Das Schach ist geblockt, aber gxf6 gewinnt den Läufer.")])

# ================= Discovered attacks =================
X("t2-disc-load-battery", "discovered", 1, ("Load the battery", "Lade die Batterie"),
  ("White to move. The black queen stands on e7, your bishop on e3. Tap the square where a rook would create a hidden attack.", "Weiss am Zug. Die schwarze Dame steht auf e7, dein Läufer auf e3. Tippe das Feld an, auf dem ein Turm einen versteckten Angriff schafft."),
  squares("one", "e1"),
  ("On e1 the rook stands behind the bishop and looks through it at the queen. From then on every bishop move uncovers an attack on her. Such a pair is called a battery. It is not yet a win, but Black must always count with it. Discovered attacks do not fall from the sky: you build them one move earlier.",
   "Auf e1 steht der Turm hinter dem Läufer und schaut durch ihn hindurch auf die Dame. Ab jetzt deckt jeder Läuferzug einen Angriff auf sie auf. Ein solches Paar heisst Batterie. Sie gewinnt noch nichts, aber Schwarz muss immer damit rechnen. Abzugsangriffe fallen nicht vom Himmel: Du baust sie einen Zug vorher auf."),
  [("On which file do the queen and your bishop stand?", "Auf welcher Linie stehen die Dame und dein Läufer?", "On the e-file.", "Auf der e-Linie."), ("Which piece attacks along files?", "Welche Figur greift auf Linien an?", "The rook.", "Der Turm.")],
  [("Behind the bishop, on your first row.", "Hinter dem Läufer, auf deiner ersten Reihe.", "e3 e7")],
  ("Put a rook behind your own piece and in front of a target.", "Stell einen Turm hinter die eigene Figur, wenn davor ein Ziel steht."),
  fen="r4rk1/pp2qppp/2n2n2/8/8/2N1B3/PPP2PPP/R2Q1RK1 w - - 0 1")

X("t2-disc-double", "discovered", 2, ("Two checks and a bonus", "Zwei Schachs und ein Geschenk"),
  ("White to move. Several knight moves uncover the bishop on g5. Which one wins a piece by force? (2 moves)", "Weiss am Zug. Mehrere Springerzüge öffnen den Läufer g5. Welcher gewinnt zwingend eine Figur? (2 Züge)"),
  moves("Nd5+ * d5b4"),
  ("Nd5+ is a double check: the bishop checks along the diagonal, and the knight checks too. Black cannot block or capture, only the king may move, and then Nxb4 takes the bishop. After Ng4+ or Ne4+ Black answers with ...f6 and has time. The best square for the uncovering piece is the one where it attacks something itself.",
   "Sd5+ ist ein Doppelschach: Der Läufer gibt auf der Diagonale Schach und der Springer auch. Schwarz kann weder blocken noch schlagen, nur der König darf ziehen, und dann holt Sxb4 den Läufer. Nach Sg4+ oder Se4+ antwortet Schwarz mit ...f6 und hat Zeit. Das beste Feld für die Abzugsfigur ist das, von dem aus sie selbst etwas angreift."),
  [("Which black pieces are loose?", "Welche schwarzen Figuren sind ungedeckt oder wenig gedeckt?", "The bishop on b4 has only the queen.", "Der Läufer b4 hat nur die Dame."), ("From which square does the knight attack e7 and b4?", "Von welchem Feld greift der Springer e7 und b4 an?", "From d5.", "Von d5.")],
  [("The knight should give check as well.", "Der Springer soll auch Schach geben.", "e7 b4")],
  ("Compare all squares of the uncovering piece: where does it attack most?", "Vergleiche alle Felder der Abzugsfigur: Wo greift sie am meisten an?"),
  fen="rnb4r/pp2kppp/4pN2/q5B1/1b1N4/8/PPPQ1PPP/R3KB1R w KQ - 1 10", act="candidates",
  fb=[("Ne4+", "A discovered check, but ...f6 blocks it. Can the knight check too?", "Ein Abzugsschach, aber ...f6 blockt. Kann der Springer auch Schach geben?"), ("Ng4+", "A discovered check, but ...f6 blocks it. Can the knight check too?", "Ein Abzugsschach, aber ...f6 blockt. Kann der Springer auch Schach geben?")],
  prompts=[("The king had to move. What does the knight attack?", "Der König musste ziehen. Was greift der Springer an?")])

X("t2-disc-no-check", "discovered", 3, ("Two threats, no check", "Zwei Drohungen, kein Schach"),
  ("White to move. There is no good check. Find a knight move that creates two threats at once.", "Weiss am Zug. Es gibt kein gutes Schach. Finde einen Springerzug, der zwei Drohungen auf einmal schafft."),
  moves("Nb5"),
  ("Nb5! attacks the queen on c7, and at the same moment your queen on d2 attacks the knight on d5. Black cannot save both: even ...Qc6, which protects the knight, fails to Qxd5 Qxd5 Nc7+ with a fork. A discovered attack does not need a check. It is enough that both threats are bigger than anything the opponent can threaten in return.",
   "Sb5! greift die Dame c7 an, und im selben Moment greift deine Dame d2 den Springer d5 an. Schwarz kann nicht beides retten: Auch ...Dc6, das den Springer deckt, scheitert an Dxd5 Dxd5 Sc7+ mit Gabel. Ein Abzugsangriff braucht kein Schach. Es genügt, dass beide Drohungen grösser sind als alles, was der Gegner selbst drohen kann."),
  [("Which piece stands between your queen and the knight on d5?", "Welche Figur steht zwischen deiner Dame und dem Springer d5?", "Your knight on d4.", "Dein Springer d4."), ("Is the knight on d5 protected?", "Ist der Springer d5 gedeckt?", "No.", "Nein."), ("Which knight move attacks something big?", "Welcher Springerzug greift etwas Grosses an?", "The one that hits the queen on c7.", "Der auf die Dame c7.")],
  [("Open the d-file and attack the queen.", "Öffne die d-Linie und greif die Dame an.", "d2 d5 c7")],
  ("Without check, a discovered attack needs two real threats.", "Ohne Schach braucht ein Abzugsangriff zwei echte Drohungen."),
  fen="r3k2r/ppq1pp1p/3p2p1/3nn3/1P1N3P/P7/2PQBPP1/2R1K2R w Kkq - 0 15",
  fb=[("c4", "One threat only: the knight on d5 moves away.", "Nur eine Drohung: Der Springer d5 zieht weg.")])

X("t2-disc-black-bishop", "discovered", 3, ("The bishop leaves the rook's file", "Der Läufer verlässt die Turmlinie"),
  ("Black to move. Your rook on e8 looks at White's king, but your own bishop is in the way. Find the best bishop move and the follow-up. (2 moves)", "Schwarz am Zug. Dein Turm e8 schaut zum weissen König, aber dein eigener Läufer steht im Weg. Finde den besten Läuferzug und die Fortsetzung. (2 Züge)"),
  moves("Bc5+ Be3 d4"),
  ("...Bc5+! uncovers the rook and attacks the bishop on d4. After Be3 the bishop is pinned on the e-file, and ...d4 attacks it with a pawn. ...Bd6+ or ...Bxa3+ also give check, but then Nge2 blocks and White is fine. A discovered check gives you a free move: use it where it hurts most.",
   "...Lc5+! öffnet den Turm und greift den Läufer d4 an. Nach Le3 ist der Läufer auf der e-Linie gefesselt, und ...d4 greift ihn mit einem Bauern an. Auch ...Ld6+ oder ...Lxa3+ geben Schach, aber dann blockt Sge2, und Weiss steht gut. Ein Abzugsschach schenkt dir einen Zug: Nutze ihn dort, wo er am meisten wehtut."),
  [("Which white piece on the d-file is only weakly protected?", "Welche weisse Figur auf der d-Linie ist schlecht gedeckt?", "The bishop on d4.", "Der Läufer d4."), ("If it blocks on e3, can it move again?", "Wenn er auf e3 blockt: Kann er wieder ziehen?", "No, it is pinned to the king.", "Nein, er ist an den König gefesselt.")],
  [("Check and attack the bishop on d4 at the same time.", "Gib Schach und greif gleichzeitig den Läufer d4 an.", "e8 d4")],
  ("Discovered check: put the moving piece where it attacks too.", "Abzugsschach: Stell die ziehende Figur dorthin, wo sie auch angreift."),
  fen="r1bqr1k1/pp2bppp/5n2/3p4/3B4/P1NB3P/1PQ2PP1/R3K1NR b KQ - 0 12",
  fb=[("Bd6+", "A check, but no threat: Nge2 blocks calmly.", "Ein Schach, aber keine Drohung: Sge2 blockt ruhig.")],
  prompts=[("The bishop is pinned. What is the cheapest attacker?", "Der Läufer ist gefesselt. Was ist der billigste Angreifer?")])

X("t2-disc-and-fork", "discovered", 3, ("First uncover, then fork", "Erst abziehen, dann gabeln"),
  ("Black to move. Your rook on c4 stands behind the knight. Win material with two knight moves.", "Schwarz am Zug. Dein Turm c4 steht hinter dem Springer. Gewinne mit zwei Springerzügen Material."),
  moves("Nd3+ Re4 Nf2+"),
  ("...Nd3+! uncovers a check from the rook and attacks the rook on e1. If the king steps to f5, ...Rf4 is mate, so White blocks with Re4. Now ...Nf2+ forks king and rook. The same knight first uncovers and then forks: many combinations are two simple motifs in a row.",
   "...Sd3+! deckt ein Schach des Turms auf und greift den Turm e1 an. Geht der König nach f5, ist ...Tf4 matt, also blockt Weiss mit Te4. Jetzt gabelt ...Sf2+ König und Turm. Derselbe Springer zieht erst ab und gabelt dann: Viele Kombinationen sind zwei einfache Motive hintereinander."),
  [("What do you attack from d3?", "Was greifst du von d3 aus an?", "The rook on e1.", "Den Turm e1."), ("Which squares lie between your rook and the king?", "Welche Felder liegen zwischen deinem Turm und dem König?", "d4, e4 and f4.", "d4, e4 und f4."), ("From f2, what does a knight attack?", "Was greift ein Springer von f2 aus an?", "Among others g4 and e4.", "Unter anderem g4 und e4.")],
  [("Attack the rook with the uncovering move.", "Greif mit dem Abzug den Turm an.", "d3 e1")],
  ("After a discovered check, the same piece often strikes again.", "Nach einem Abzugsschach schlägt dieselbe Figur oft noch einmal zu."),
  fen="8/1pp2p1k/p4P1p/2P5/1Br2nK1/P4P2/1PP5/4R3 b - - 2 37",
  prompts=[("The rook blocks on e4. Which jump attacks king and rook?", "Der Turm blockt auf e4. Welcher Sprung greift König und Turm an?")])

X("t2-disc-mill", "discovered", 3, ("The windmill", "Die Zwickmühle"),
  ("White to move. Your rook on g7 can leave with check and come back with check, again and again. Tap every black piece or pawn that it can collect on the 7th row.", "Weiss am Zug. Dein Turm g7 kann mit Schach wegziehen und mit Schach zurückkehren, immer wieder. Tippe alles an, was er dabei auf der 7. Reihe einsammeln kann."),
  squares("all", "f7 b7 a7"),
  ("Rxf7+ Kg8 Rg7+ Kh8 Rxb7+ Kg8 Rg7+ Kh8 Rxa7+: each time the bishop on f6 gives the check when the rook leaves g7, and the king can only step back and forth. This is called a windmill. A famous example is Torre against Lasker, Moscow 1925. The bishop does the work, and the rook collects.",
   "Txf7+ Kg8 Tg7+ Kh8 Txb7+ Kg8 Tg7+ Kh8 Txa7+: Jedes Mal gibt der Läufer f6 Schach, wenn der Turm g7 verlässt, und der König kann nur hin und her gehen. Das heisst Zwickmühle. Ein berühmtes Beispiel ist Torre gegen Lasker, Moskau 1925. Der Läufer arbeitet, der Turm sammelt ein."),
  [("What happens to the black king when the rook leaves g7?", "Was passiert mit dem schwarzen König, wenn der Turm g7 verlässt?", "The bishop on f6 gives check.", "Der Läufer f6 gibt Schach."), ("Where must the king go, and which check follows?", "Wohin muss der König, und welches Schach folgt?", "To g8, then Rg7+.", "Nach g8, dann Tg7+."), ("Who stands on the 7th row?", "Wer steht auf der 7. Reihe?", "Two pawns and a bishop.", "Zwei Bauern und ein Läufer.")],
  [("Everything on the 7th row that the rook can reach.", "Alles auf der 7. Reihe, was der Turm erreicht.", "g7 f6")],
  ("A discovered check that repeats can clear a whole row.", "Ein Abzugsschach, das sich wiederholt, räumt eine ganze Reihe ab."),
  fen="r4n1k/pb3pR1/4pB1p/8/8/6P1/5P1P/6K1 w - - 0 1")

X("t2-disc-defuse", "discovered", 2, ("Defuse the battery", "Entschärfe die Batterie"),
  ("Black to move. White's queen on e2 stands behind the knight on e5 and attacks your knight. Which move defuses the danger on the e-file best?", "Schwarz am Zug. Die weisse Dame e2 steht hinter dem Springer e5 und greift deinen Springer an. Welcher Zug entschärft die Gefahr auf der e-Linie am besten?"),
  choice(("qe7", "...Qe7", "...De7", True, "Right: the queen blocks the file. White wins a pawn at most.", "Richtig: Die Dame verstellt die Linie. Weiss gewinnt höchstens einen Bauern.", "Qe7"),
         ("nf6", "...Nf6, the knight retreats", "...Sf6, der Springer zieht sich zurück", False, "Then Nc6+ is a discovered check that wins your queen.", "Dann ist Sc6+ ein Abzugsschach, das deine Dame gewinnt.", "Nf6"),
         ("f5", "...f5, protecting the knight", "...f5, den Springer decken", False, "Protected, but Qh5+ opens your king: ...g6 Nxg6 wins material.", "Gedeckt, aber Dh5+ reisst deinen König auf: ...g6 Sxg6 gewinnt Material.", "f5")),
  ("With ...Qe7 Black puts a piece between the white queen and the king, so no knight move from e5 gives a discovered check any more. White wins a pawn, but Black can play on. The natural retreat ...Nf6?? opens the file and loses the queen to Nc6+. If the opponent has a battery against your king, close the line first and count pawns later.",
   "Mit ...De7 stellt Schwarz eine Figur zwischen die weisse Dame und den König, darum gibt kein Springerzug von e5 mehr Abzugsschach. Weiss gewinnt einen Bauern, aber Schwarz kann weiterspielen. Der natürliche Rückzug ...Sf6?? öffnet die Linie und verliert wegen Sc6+ die Dame. Hat der Gegner eine Batterie gegen deinen König, schliess zuerst die Linie und zähle später die Bauern."),
  [("Which piece stands between White's queen and your king?", "Welche Figuren stehen zwischen der weissen Dame und deinem König?", "Your knight on e4 and the white knight on e5.", "Dein Springer e4 und der weisse Springer e5."), ("What happens when your knight leaves?", "Was passiert, wenn dein Springer wegzieht?", "Only White's knight is left on the file: a battery.", "Nur noch der weisse Springer steht auf der Linie: eine Batterie.")],
  [("Do not open the e-file.", "Öffne die e-Linie nicht.", None, "e2e8")],
  ("Against a battery: close the line or move the target away.", "Gegen eine Batterie: Schliess die Linie oder bring das Ziel weg."),
  line="e4 e5 Nf3 Nf6 Nxe5 Nxe4 Qe2", opening=("Petroff Defence", "Russische Verteidigung"))

X("t2-disc-compare", "discovered", 2, ("One square makes the difference", "Ein Feld macht den Unterschied"),
  ("White wants to play Bxh7 and uncover the rook against the queen on d8. The two positions differ only in the black king. Where does the idea win?", "Weiss möchte Lxh7 spielen und den Turm gegen die Dame d8 öffnen. Die zwei Stellungen unterscheiden sich nur durch den schwarzen König. Wo gewinnt die Idee?"),
  choice(("first", "Only here, with the king on g8", "Nur hier, mit dem König auf g8", True, "Right: here the bishop gives check, and Black has no time for the queen.", "Richtig: Hier gibt der Läufer Schach, und Schwarz hat keine Zeit für die Dame."),
         ("both", "In both positions", "In beiden Stellungen", False, "With the king on h8 the capture is no check, and ...Qxd1+ comes first.", "Mit dem König auf h8 ist der Schlagzug kein Schach, und ...Dxd1+ kommt zuerst."),
         ("second", "Only in the second position", "Nur in der zweiten Stellung", False, "There the king attacks the bishop, and the queen is free to move or take on d1.", "Dort greift der König den Läufer an, und die Dame darf ziehen oder auf d1 schlagen.")),
  ("With the king on g8, Bxh7+ is check: Black must react, and Rxd8 wins the queen for a bishop. With the king on h8 the same capture gives no check, and Black simply plays ...Qxd1+ and wins a rook. A discovered attack works when the moving piece forces the opponent, and fails when the opponent gets one free move. Check that before you calculate anything else.",
   "Steht der König auf g8, ist Lxh7+ Schach: Schwarz muss reagieren, und Txd8 gewinnt die Dame für einen Läufer. Steht er auf h8, ist derselbe Schlagzug kein Schach, und Schwarz spielt einfach ...Dxd1+ und gewinnt einen Turm. Ein Abzugsangriff funktioniert, wenn die ziehende Figur den Gegner zwingt, und scheitert, wenn der Gegner einen freien Zug bekommt. Prüfe das, bevor du weiterrechnest."),
  [("In which position is the capture on h7 a check?", "In welcher Stellung ist das Schlagen auf h7 ein Schach?", "Only with the king on g8.", "Nur mit dem König auf g8."), ("If it is not check, what can the black queen do?", "Wenn es kein Schach ist: Was kann die schwarze Dame tun?", "Take the rook on d1 with check.", "Den Turm d1 mit Schach schlagen.")],
  [("Ask what Black does with a free move.", "Frag dich, was Schwarz mit einem freien Zug macht.", "d8 d1")],
  ("Does the uncovering move force a reply? If not, check the counter-capture.", "Erzwingt der Abzug eine Antwort? Wenn nicht, prüfe den Gegenschlag."),
  fen="3q2k1/pp3ppp/1n6/8/8/3B3P/PP3PP1/3R2K1 w - - 0 1", act="compare",
  compare=("3q3k/pp3ppp/1n6/8/8/3B3P/PP3PP1/3R2K1 w - - 0 1", "the same position with the king on h8", "dieselbe Stellung mit dem König auf h8"))

X("t2-disc-pawn-opens", "discovered", 4, ("A pawn opens the file", "Ein Bauer öffnet die Linie"),
  ("White to move. Your rook on e1 faces the queen on e6, with your own pawn in between. Find the pawn move and judge what Black gets for the queen.", "Weiss am Zug. Dein Turm e1 steht der Dame e6 gegenüber, dazwischen dein eigener Bauer. Finde den Bauernzug und beurteile, was Schwarz für die Dame bekommt."),
  moves("exd6"),
  ("exd6! uncovers the rook. If the queen retreats, White takes on e8 or pushes d7. Black's best is to give her for two rooks: ...Qxe1+ Rxe1 Rxe1+ Kh2. On paper that is not much for White, but the pawn on d6 runs, the knight on c5 has lost its protection, and Qf6 threatens mate because of the bishop on h6. When you calculate a discovered attack, also look at what your other pieces do afterwards.",
   "exd6! öffnet den Turm. Zieht die Dame weg, schlägt Weiss auf e8 oder zieht d7. Am besten gibt Schwarz sie für zwei Türme: ...Dxe1+ Txe1 Txe1+ Kh2. Auf dem Papier ist das wenig für Weiss, aber der Bauer d6 läuft, der Springer c5 hat seine Deckung verloren, und Df6 droht wegen des Läufers h6 Matt. Schau beim Abzugsangriff auch, was deine übrigen Figuren danach tun."),
  [("What does the rook see when the pawn leaves e5?", "Was sieht der Turm, wenn der Bauer e5 verlässt?", "The queen on e6.", "Die Dame e6."), ("What can Black get for the queen?", "Was kann Schwarz für die Dame bekommen?", "Two rooks.", "Zwei Türme."), ("Which mate does the bishop on h6 make possible?", "Welches Matt macht der Läufer h6 möglich?", "Qf6 and Qg7.", "Df6 und Dg7.")],
  [("The pawn should take something as it leaves.", "Der Bauer soll beim Wegziehen etwas schlagen.", "e1 e6")],
  ("Count what you get, then look at the position that is left.", "Zähle, was du bekommst, und beurteile dann die Stellung, die übrig bleibt."),
  fen="r3r1k1/2p2p1p/p2pq1pB/P1n1P3/2p2P2/2P2Q1P/6P1/3RR1K1 w - - 2 24", act="candidates")

# ================= Deflection and decoy =================
X("t2-defl-promote-black", "deflection", 1, ("The blocker must leave", "Der Blockierer muss weg"),
  ("Black to move. Your pawn is one step from promotion, but a rook blocks it. Lure it away. (2 moves)", "Schwarz am Zug. Dein Bauer steht einen Schritt vor der Umwandlung, aber ein Turm blockiert ihn. Lock ihn weg. (2 Züge)"),
  moves("Ra1 Rxa1 bxa1=Q#"),
  ("...Ra1! attacks the blocker. If the rook takes, the pawn takes back and promotes with mate on the back row. If the rook does not take, ...Rxb1+ wins it. The white rook had one job, stopping the pawn, and you forced it to choose.",
   "...Ta1! greift den Blockierer an. Schlägt der Turm, schlägt der Bauer zurück und wandelt mit Matt auf der Grundreihe um. Schlägt er nicht, gewinnt ...Txb1+ ihn. Der weisse Turm hatte eine einzige Aufgabe, den Bauern zu stoppen, und du hast ihn vor die Wahl gestellt."),
  [("What is the only job of the white rook?", "Was ist die einzige Aufgabe des weissen Turms?", "To block the b-pawn.", "Den b-Bauern zu blockieren."), ("Which move attacks it on its own row?", "Welcher Zug greift ihn auf seiner Reihe an?", "The rook move to a1.", "Der Turmzug nach a1.")],
  [("Offer your rook next to the blocker.", "Biete deinen Turm neben dem Blockierer an.", "a1 b1")],
  ("A blocker is a guard with one job: attack it.", "Ein Blockierer ist ein Wächter mit einer Aufgabe: Greif ihn an."),
  fen="r5k1/5ppp/8/8/8/8/1p3PPP/1R4K1 b - - 0 1", prompts=[("The rook took. What can the pawn do now?", "Der Turm hat geschlagen. Was kann der Bauer jetzt?")])

X("t2-defl-two-jobs", "deflection", 2, ("Who has two jobs?", "Wer hat zwei Aufgaben?"),
  ("White to move. Do not look for a move yet. Tap the black piece that must protect two things at once.", "Weiss am Zug. Such noch keinen Zug. Tippe die schwarze Figur an, die zwei Dinge gleichzeitig decken muss."),
  squares("one", "f6"),
  ("The knight on f6 protects h7, where your queen and bishop aim, and it protects the bishop on d5, which your rook attacks. It cannot do both: Rxd5! Nxd5 Qxh7 is mate. A piece with two jobs is called overloaded. Find it first, and the combination almost plays itself.",
   "Der Springer f6 deckt h7, worauf deine Dame und dein Läufer zielen, und er deckt den Läufer d5, den dein Turm angreift. Beides geht nicht: Txd5! Sxd5 Dxh7 ist matt. Eine Figur mit zwei Aufgaben heisst überlastet. Finde sie zuerst, dann spielt sich die Kombination fast von selbst."),
  [("Which two black points do your pieces attack?", "Welche zwei schwarzen Punkte greifen deine Figuren an?", "h7 and d5.", "h7 und d5."), ("Who protects each of them?", "Wer deckt sie jeweils?", "h7: king and knight; d5: only the knight.", "h7: König und Springer; d5: nur der Springer.")],
  [("Write the protector next to each attacked point.", "Notiere zu jedem angegriffenen Punkt den Verteidiger.", "h7 d5")],
  ("First find the piece with two jobs, then the move.", "Finde zuerst die Figur mit zwei Aufgaben, dann den Zug."),
  fen="r4rk1/pp3ppp/1q3n2/3bR3/7Q/3B4/PPP2PPP/5RK1 w - - 0 1")

X("t2-defl-cut-bishop", "deflection", 3, ("Cut the long diagonal", "Unterbrich die lange Diagonale"),
  ("White to move. If you promote at once, the bishop on f3 takes the new queen. Find a better first move.", "Weiss am Zug. Wandelst du sofort um, schlägt der Läufer f3 die neue Dame. Finde einen besseren ersten Zug."),
  moves("Nd5"),
  ("Nd5! puts the knight on the bishop's diagonal. If ...Bxd5, cxd5 and nobody stops the pawn any more. If Black does nothing, a8=Q follows. This is interference: you do not lure the guard away, you cut its line. Ne4 looks similar, but there ...Bxe4 keeps the diagonal.",
   "Sd5! stellt den Springer auf die Diagonale des Läufers. Nach ...Lxd5 cxd5 hält niemand mehr den Bauern auf. Tut Schwarz nichts, folgt a8=D. Das ist eine Verstellung: Du lockst den Wächter nicht weg, sondern unterbrichst seine Linie. Se4 sieht ähnlich aus, aber dort behält ...Lxe4 die Diagonale."),
  [("Which black piece guards the promotion square, and along which line?", "Welche schwarze Figur bewacht das Umwandlungsfeld, und auf welcher Linie?", "The bishop, along f3-a8.", "Der Läufer, auf der Diagonale f3-a8."), ("On which square of this line is your knight protected?", "Auf welchem Feld dieser Linie ist dein Springer gedeckt?", "On d5, by the c4 pawn.", "Auf d5, durch den Bauern c4.")],
  [("Step between the bishop and the corner.", "Stell dich zwischen den Läufer und die Ecke.", None, "f3a8")],
  ("If you cannot remove the guard, cut its line with a protected piece.", "Kannst du den Wächter nicht entfernen, unterbrich seine Linie mit einer gedeckten Figur."),
  fen="8/P4pkp/6p1/8/2P5/2N2b2/5P1P/6K1 w - - 0 1",
  fb=[("a8=Q", "...Bxa8 takes the queen. First deal with the bishop's line.", "...Lxa8 schlägt die Dame. Kümmere dich zuerst um die Linie des Läufers."), ("Ne4", "...Bxe4, and the bishop still guards the corner.", "...Lxe4, und der Läufer bewacht die Ecke weiter.")])

X("t2-defl-clear-file", "deflection", 3, ("Your own rook is in the way", "Dein eigener Turm steht im Weg"),
  ("White to move. Your queen would like to be on the h-file. Clear the way so that Black has no time. (3 moves)", "Weiss am Zug. Deine Dame möchte auf die h-Linie. Mach den Weg so frei, dass Schwarz keine Zeit hat. (3 Züge)"),
  moves("Rh8+ Kxh8 Qh5+ Kg8 Qh7#", mate=True),
  ("Rh8+! Kxh8 Qh5+ Kg8 Qh7#. The rook has two tasks: it lures the king into the corner and clears the file for the queen. If the queen goes to h5 first, Black gets a check on c8 and the king runs to f8. The pawn on g6 takes h7 and f7 from the king and protects the queen. When your own piece stands on the best line, give it away with check.",
   "Th8+! Kxh8 Dh5+ Kg8 Dh7#. Der Turm hat zwei Aufgaben: Er lockt den König in die Ecke und räumt die Linie für die Dame. Geht zuerst die Dame nach h5, bekommt Schwarz ein Schach auf c8, und der König läuft nach f8. Der Bauer g6 nimmt dem König h7 und f7 und deckt die Dame. Steht deine eigene Figur auf der besten Linie, gib sie mit Schach her."),
  [("What does the pawn on g6 do near the king?", "Was macht der Bauer g6 beim König?", "It covers h7 and f7.", "Er deckt h7 und f7."), ("What if the queen stood on h7 right now?", "Was wäre, wenn die Dame jetzt auf h7 stünde?", "It would be mate.", "Es wäre matt."), ("How can the rook leave the file with tempo?", "Wie kann der Turm die Linie mit Tempo verlassen?", "By giving itself on h8.", "Indem er sich auf h8 opfert.")],
  [("Give the rook in the corner.", "Gib den Turm in der Ecke.", "h8 h7")],
  ("Clear a line with check: then the opponent has no time.", "Räume eine Linie mit Schach: Dann hat der Gegner keine Zeit."),
  fen="5rk1/pp3pp1/4p1P1/8/8/8/PP2QP2/2K4R w - - 0 1",
  fb=[("Qh5", "Too slow: ...Rc8+ gives check, and the king escapes to f8.", "Zu langsam: ...Tc8+ gibt Schach, und der König entkommt nach f8.")],
  prompts=[("The file is free. Bring the queen with check.", "Die Linie ist frei. Bring die Dame mit Schach."), ("The king is back on g8. Finish!", "Der König ist wieder auf g8. Setz matt!")])

X("t2-defl-busy-knight", "deflection", 3, ("The busy knight", "Der beschäftigte Springer"),
  ("Black to move. The white knight on e2 does two jobs. Find out which, and use it. (2 moves)", "Schwarz am Zug. Der weisse Springer e2 hat zwei Aufgaben. Finde heraus, welche, und nutze es aus. (2 Züge)"),
  moves("Nxd4 Nxd4 Qxc1+"),
  ("...Nxd4! The knight on e2 protects d4 and also the bishop on c1. If it takes on d4, ...Qxc1+ wins the bishop with check, and the rook on h1 falls next. The knight also attacks the queen on b3. If she moves away, ...Nc2+ can follow. Black's queen on c8 looked passive, but she was watching c1 all the time.",
   "...Sxd4! Der Springer e2 deckt d4 und auch den Läufer c1. Schlägt er auf d4, gewinnt ...Dxc1+ den Läufer mit Schach, und als Nächstes fällt der Turm h1. Der Springer greift auch die Dame b3 an. Zieht sie weg, kann ...Sc2+ folgen. Die schwarze Dame c8 sah passiv aus, aber sie hatte die ganze Zeit c1 im Blick."),
  [("What does the knight on e2 protect?", "Was deckt der Springer e2?", "d4 and c1.", "d4 und c1."), ("What stands between your queen and the bishop on c1?", "Was steht zwischen deiner Dame und dem Läufer c1?", "After your knight leaves c6, nothing.", "Nichts mehr, sobald dein Springer c6 verlässt.")],
  [("Open the c-file with a capture.", "Öffne die c-Linie mit einem Schlagzug.", "c8 c1 d4")],
  ("Force an overloaded piece to do one of its jobs.", "Zwing eine überlastete Figur, eine ihrer Aufgaben zu erfüllen."),
  fen="r1q1kbnr/5ppp/p1n1p3/1p2P3/3P4/1Q6/PP2NPPP/RNB1K2R b KQkq - 1 12",
  prompts=[("The knight has left e2. What is unprotected now?", "Der Springer hat e2 verlassen. Was ist jetzt ungedeckt?")])

X("t2-defl-compare-luft", "deflection", 3, ("When the guard may leave", "Wenn der Wächter gehen darf"),
  ("White wants to take the bishop on d4 with the queen, because Black's queen must guard e8. The two positions differ only in the pawn on h7 or h6. Where is Qxd4 good?", "Weiss möchte mit der Dame den Läufer d4 schlagen, weil die schwarze Dame e8 bewachen muss. Die zwei Stellungen unterscheiden sich nur durch den Bauern auf h7 oder h6. Wo ist Dxd4 gut?"),
  choice(("first", "Only here, with the pawn on h7", "Nur hier, mit dem Bauern auf h7", True, "Right: after ...Qxd4 comes Re8 mate.", "Richtig: Nach ...Dxd4 folgt Te8 matt."),
         ("both", "In both positions", "In beiden Stellungen", False, "With the pawn on h6 the king escapes to h7, and White has lost the queen.", "Mit dem Bauern auf h6 entkommt der König nach h7, und Weiss hat die Dame verloren."),
         ("none", "In neither: the bishop is protected", "In keiner: Der Läufer ist gedeckt", False, "It is protected only on paper: here the queen may not leave the back row.", "Nur auf dem Papier: Hier darf die Dame die Grundreihe nicht verlassen.")),
  ("Black's queen has two jobs: she protects d4 and guards e8. In the first position ...Qxd4 allows Re8#, so the bishop is free. In the second the pawn has moved to h6: after Qxd4 Qxd4 Re8+ Kh7 there is no mate, and White is a queen down. Overloading works only while the second job is really necessary. One small pawn move can end it.",
   "Die schwarze Dame hat zwei Aufgaben: Sie deckt d4 und bewacht e8. In der ersten Stellung erlaubt ...Dxd4 Te8#, also ist der Läufer gratis. In der zweiten steht der Bauer auf h6: Nach Dxd4 Dxd4 Te8+ Kh7 gibt es kein Matt, und Weiss hat die Dame weniger. Überlastung funktioniert nur, solange die zweite Aufgabe wirklich nötig ist. Ein kleiner Bauernzug kann sie beenden."),
  [("What happens in each position after ...Qxd4 and Re8+?", "Was passiert in jeder Stellung nach ...Dxd4 und Te8+?", "Mate in the first, ...Kh7 in the second.", "Matt in der ersten, ...Kh7 in der zweiten."), ("Which move would you play as Black to prevent such tricks?", "Welchen Zug würdest du als Schwarz spielen, um solche Tricks zu verhindern?", "A small pawn move that gives the king air.", "Einen kleinen Bauernzug, der dem König Luft gibt.")],
  [("Look for the king's escape square.", "Such das Fluchtfeld des Königs.", "h7 e8")],
  ("Before you use an overloaded guard, check the king's escape square.", "Bevor du einen überlasteten Wächter ausnutzt, prüfe das Fluchtfeld des Königs."),
  fen="6k1/pp1q1ppp/8/8/3b4/2Q5/PP3PPP/4R1K1 w - - 0 1", act="compare",
  compare=("6k1/pp1q1pp1/7p/8/3b4/2Q5/PP3PPP/4R1K1 w - - 0 1", "the same position with the pawn on h6", "dieselbe Stellung mit dem Bauern auf h6"))

X("t2-defl-king-out", "deflection", 3, ("Lure the king, trap the queen", "Lock den König, fang die Dame"),
  ("White to move. Black has just moved the knight from f6 to e8. Lure the king forward and use the queen's bad position. (2 moves)", "Weiss am Zug. Schwarz hat gerade den Springer von f6 nach e8 gezogen. Lock den König nach vorn und nutze die schlechte Lage der Dame. (2 Züge)"),
  moves("Bxf7+ Kxf7 Ne6", "Bxf7+ Rxf7 Ne6"),
  ("Bxf7+! Kxf7 Ne6! and the queen has no safe square, because her own pieces surround her. If ...dxe6, Qxd8. If the king takes on e6, Qd5+ starts a mating hunt. After ...Rxf7 the same Ne6 works. The knight on e8 closed the queen in, so the decoy on f7 decides. Fischer won with this idea in 1958.",
   "Lxf7+! Kxf7 Se6!, und die Dame hat kein sicheres Feld, weil die eigenen Figuren sie einschliessen. Nach ...dxe6 folgt Dxd8. Schlägt der König auf e6, beginnt mit Dd5+ eine Mattjagd. Auch nach ...Txf7 geht Se6. Der Springer e8 hat die Dame eingesperrt, darum entscheidet die Hinlenkung auf f7. Fischer gewann 1958 mit dieser Idee."),
  [("How many free squares does the black queen have?", "Wie viele freie Felder hat die schwarze Dame?", "Only b6 and c7. When your knight leaves d4, the bishop on e3 sees b6; from e6 the knight sees c7.", "Nur b6 und c7. Verlässt dein Springer d4, sieht der Läufer e3 nach b6; von e6 aus sieht der Springer nach c7."), ("Which white piece could attack her, and from where?", "Welche weisse Figur könnte sie angreifen, und von wo?", "The knight from e6.", "Der Springer von e6."), ("Who takes on e6 if the f7 pawn is gone?", "Wer schlägt auf e6, wenn der Bauer f7 weg ist?", "The d7 pawn, but then the d-file opens.", "Der Bauer d7, aber dann öffnet sich die d-Linie.")],
  [("Remove the f7 pawn with check first.", "Beseitige zuerst den Bauern f7 mit Schach.", "f7 e6")],
  ("An enclosed queen is a target: look for the decoy that opens the way to her.", "Eine eingesperrte Dame ist ein Ziel: Such die Hinlenkung, die den Weg zu ihr öffnet."),
  line="e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 g6 Nc3 Bg7 Be3 Nf6 Bc4 O-O Bb3 Na5 e5 Ne8", opening=("Sicilian Defence", "Sizilianisch"), act="mistake",
  prompts=[("f7 is gone. Which square is weak now?", "f7 ist weg. Welches Feld ist jetzt schwach?")])

X("t2-defl-adams", "deflection", 4, ("Take me, if you can", "Schlag mich, wenn du kannst"),
  ("White to move. Black's queen on d7 and the rook on c8 must both guard e8. Find the first of a famous series of queen offers.", "Weiss am Zug. Die schwarze Dame d7 und der Turm c8 müssen beide e8 bewachen. Finde das erste einer berühmten Reihe von Damenopfern."),
  moves("Qg4"),
  ("Qg4! The queen cannot be taken: after ...Qxg4 comes Rxe8+ and mate on the back row. Black must keep both guards of e8, so White chases them: 18...Qb5 19.Qc4! Qd7 20.Qc7! Qb5 21.a4! Qxa4 22.Re4! Qb5 23.Qxb7, and the guard is lost. Deflection here is not one blow but a long pursuit: every move asks the same question.",
   "Dg4! Die Dame darf nicht geschlagen werden: Nach ...Dxg4 folgt Txe8+ und Matt auf der Grundreihe. Schwarz muss beide Wächter von e8 behalten, darum jagt Weiss sie: 18...Db5 19.Dc4! Dd7 20.Dc7! Db5 21.a4! Dxa4 22.Te4! Db5 23.Dxb7, und die Bewachung bricht zusammen. Die Ablenkung ist hier kein einzelner Schlag, sondern eine lange Verfolgung: Jeder Zug stellt dieselbe Frage."),
  [("How often is e8 attacked, and how often is it guarded?", "Wie oft ist e8 angegriffen, wie oft bewacht?", "Twice each.", "Je zweimal."), ("What happens if one guard leaves?", "Was passiert, wenn ein Wächter weggeht?", "White takes on e8 and gives mate.", "Weiss schlägt auf e8 und setzt matt."), ("Which queen move attacks the guard on d7?", "Welcher Damenzug greift den Wächter d7 an?", "One along the diagonal c8-g4.", "Einer auf der Diagonale c8-g4.")],
  [("Attack the queen with the queen.", "Greif die Dame mit der Dame an.", "d7 e8")],
  ("If a guard may not leave, attack it again and again.", "Wenn ein Wächter nicht wegdarf, greif ihn immer wieder an."),
  fen="2r1r1k1/1p1q1ppp/3p1b2/p2P4/3Q4/5N2/PP2RPPP/4R1K1 w - - 0 18", act="game",
  game={"white": "Edwin Adams", "black": "Carlos Torre", "year": 1920, "event": "New Orleans"},
  cont="Qg4 Qb5 Qc4 Qd7 Qc7 Qb5 a4 Qxa4 Re4 Qb5 Qxb7")

# ================= Forks =================
X("t2-fork-rook-rank", "fork", 2, ("A rook can fork too", "Auch ein Turm kann gabeln"),
  ("Black to move. Two white pieces stand on the same row and do not protect each other. Attack both.", "Schwarz am Zug. Zwei weisse Figuren stehen auf derselben Reihe und decken einander nicht. Greif beide an."),
  moves("Re4"),
  ("...Re4! attacks the bishop on b4 and the knight on h4 in two directions. White can save only one: after Bd2 comes ...Rxh4. Any piece can give a double attack, not only knights. Loose pieces on one row are an invitation for a rook.",
   "...Te4! greift den Läufer b4 und den Springer h4 in zwei Richtungen an. Weiss kann nur einen retten: Nach Ld2 folgt ...Txh4. Jede Figur kann einen Doppelangriff geben, nicht nur der Springer. Ungedeckte Figuren auf einer Reihe sind eine Einladung für einen Turm."),
  [("Which white pieces are unprotected?", "Welche weissen Figuren sind ungedeckt?", "The bishop on b4 and the knight on h4.", "Der Läufer b4 und der Springer h4."), ("On which row do both stand?", "Auf welcher Reihe stehen beide?", "On the 4th.", "Auf der 4.")],
  [("Put the rook between them.", "Stell den Turm zwischen sie.", "b4 h4")],
  ("Two loose pieces on one line: look for the square between them.", "Zwei ungedeckte Figuren auf einer Linie: Such das Feld dazwischen."),
  fen="4r1k1/5ppp/8/8/1B5N/8/5PPP/6K1 b - - 0 1")

X("t2-fork-save-and-win", "fork", 2, ("Your queen is attacked. Good!", "Deine Dame ist angegriffen. Gut so!"),
  ("White to move. The rook on b8 attacks your queen on b3, and the bishop on a6 attacks your rook. Solve everything with one check.", "Weiss am Zug. Der Turm b8 greift deine Dame b3 an, und der Läufer a6 greift deinen Turm an. Löse alles mit einem Schach."),
  moves("Qa4+"),
  ("Qa4+! gives check along the diagonal and attacks the bishop on a6. Black must answer the check. If ...Qd7, then Qxa6; if ...Bb5, then Nxb5. The unprotected bishop was the reason why it works. When your queen has to move anyway, look first for a check that hits something loose.",
   "Da4+! gibt auf der Diagonale Schach und greift den Läufer a6 an. Schwarz muss das Schach beantworten. Nach ...Dd7 folgt Dxa6, nach ...Lb5 folgt Sxb5. Der ungedeckte Läufer ist der Grund, warum es funktioniert. Wenn deine Dame ohnehin ziehen muss, such zuerst ein Schach, das etwas Ungedecktes trifft."),
  [("Which black piece has no protection?", "Welche schwarze Figur ist ungedeckt?", "The bishop on a6.", "Der Läufer a6."), ("From which square does the queen see the king and the bishop?", "Von welchem Feld sieht die Dame den König und den Läufer?", "From a4.", "Von a4.")],
  [("Look along the diagonal to e8.", "Schau auf die Diagonale nach e8.", "e8 a6")],
  ("Queen attacked? Search for a check that also hits a loose piece.", "Dame angegriffen? Such ein Schach, das auch eine ungedeckte Figur trifft."),
  fen="1r1qkn1r/4b1pp/b2ppn2/2p5/4PB2/1QN2N2/PP3PPP/R4RK1 w k - 0 15",
  fb=[("Qc2", "The queen is safe, but ...Bxf1 wins the exchange.", "Die Dame ist sicher, aber ...Lxf1 gewinnt die Qualität.")])

X("t2-fork-check-first", "fork", 2, ("King and knight on one file", "König und Springer auf einer Linie"),
  ("Black to move. White's king on b5 is active, but it stands badly. Win a piece. (2 moves)", "Schwarz am Zug. Der weisse König b5 ist aktiv, steht aber schlecht. Gewinne eine Figur. (2 Züge)"),
  moves("Rb4+ Kc6 Rxb3"),
  ("...Rb4+! The rook, protected by the bishop, stands between king and knight and attacks both. The king must go, and the knight falls. Quiet rook moves allow Nxc5 with equality. In the endgame an active king is strong, but on an open line it can become half of a fork.",
   "...Tb4+! Der vom Läufer gedeckte Turm steht zwischen König und Springer und greift beide an. Der König muss gehen, und der Springer fällt. Ruhige Turmzüge erlauben Sxc5 mit Ausgleich. Im Endspiel ist ein aktiver König stark, aber auf einer offenen Linie kann er die eine Hälfte einer Gabel werden."),
  [("Which white pieces stand on the b-file?", "Welche weissen Figuren stehen auf der b-Linie?", "King b5 and knight b3.", "König b5 und Springer b3."), ("Which square between them is protected by your bishop?", "Welches Feld dazwischen deckt dein Läufer?", "b4.", "b4.")],
  [("Use the bishop's support.", "Nutze die Unterstützung des Läufers.", "b5 b3")],
  ("A protected rook between king and piece attacks both.", "Ein gedeckter Turm zwischen König und Figur greift beide an."),
  fen="6k1/5pp1/1p6/1Kb4p/r1P5/1N5P/6P1/3R4 b - - 1 42", prompts=[("The king moved. Collect.", "Der König ist gezogen. Hol dir die Figur.")])

X("t2-fork-when-not", "fork", 2, ("Fork now?", "Jetzt gabeln?"),
  ("White to move. Nc7 would attack both rooks. What happens if you play it now?", "Weiss am Zug. Sc7 würde beide Türme angreifen. Was passiert, wenn du es jetzt spielst?"),
  choice(("mate", "Black ignores the fork: ...Re1 is mate", "Schwarz beachtet die Gabel nicht: ...Te1 ist matt", True, "Right: your back row is empty.", "Richtig: Deine Grundreihe ist leer."),
         ("wins", "White wins a rook", "Weiss gewinnt einen Turm", False, "Only if Black has nothing stronger. Look at your own king.", "Nur wenn Schwarz nichts Stärkeres hat. Schau auf deinen eigenen König."),
         ("trade", "Black must give a rook for the knight", "Schwarz muss einen Turm für den Springer geben", False, "Black does not have to react at all.", "Schwarz muss gar nicht reagieren.")),
  ("The fork is correct on the board and still loses: ...Re1 is mate, because the rook on b2 does not guard the first row and your king has no air. A fork without check gives the opponent one free move. First ask what that move could be. A small pawn move such as h3 or g3 would have to come first.",
   "Die Gabel stimmt auf dem Brett und verliert trotzdem: ...Te1 ist matt, weil der Turm b2 die erste Reihe nicht bewacht und dein König keine Luft hat. Eine Gabel ohne Schach schenkt dem Gegner einen Zug. Frag zuerst, was er damit anfangen könnte. Ein kleiner Bauernzug wie h3 oder g3 müsste zuerst kommen."),
  [("Is Nc7 a check?", "Ist Sc7 ein Schach?", "No.", "Nein."), ("What is Black's most forcing move?", "Was ist der zwingendste Zug von Schwarz?", "A rook check on the first row.", "Ein Turmschach auf der ersten Reihe.")],
  [("Look at your first row.", "Schau auf deine erste Reihe.", "e1 g1")],
  ("A fork without check: look at the opponent's best free move first.", "Gabel ohne Schach: Schau zuerst, was der Gegner mit einem freien Zug macht."),
  fen="r3r1k1/5ppp/8/1N6/8/8/1R3PPP/6K1 w - - 0 1", act="opponent")

X("t2-fork-answer-block", "fork", 2, ("How to answer a fork", "Wie man auf eine Gabel antwortet"),
  ("Black to move. White's queen checks your king and attacks the rook on c2. You are a rook ahead: find the move that keeps it.", "Schwarz am Zug. Die weisse Dame gibt Schach und greift den Turm c2 an. Du hast einen Turm mehr: Finde den Zug, der ihn behält."),
  moves("Qg6"),
  ("...Qg6! blocks the check and attacks the queen. If Qxc2, ...Qxc2 wins the queen; if Qxg6+ Kxg6, the rook has survived. Every other move, such as ...g6 or ...Kg8, loses the rook. When you are forked, look for one move that answers both attacks, and remember that a trade helps the side that is ahead.",
   "...Dg6! blockt das Schach und greift die Dame an. Nach Dxc2 gewinnt ...Dxc2 die Dame, nach Dxg6+ Kxg6 hat der Turm überlebt. Jeder andere Zug, etwa ...g6 oder ...Kg8, verliert den Turm. Wenn du in einer Gabel stehst, such einen Zug, der beide Angriffe beantwortet, und denk daran: Ein Tausch hilft der Seite mit mehr Material."),
  [("Which two pieces does the queen attack?", "Welche zwei Figuren greift die Dame an?", "The king on h7 and the rook on c2.", "Den König h7 und den Turm c2."), ("Which piece can stand on the diagonal and look at c2 as well?", "Welche Figur kann sich auf die Diagonale stellen und auch nach c2 schauen?", "Your queen.", "Deine Dame.")],
  [("Block with your strongest piece.", "Blocke mit deiner stärksten Figur.", None, "e4h7")],
  ("Forked? Look for a move that answers both threats.", "In der Gabel? Such einen Zug, der beide Drohungen beantwortet."),
  fen="8/pp4pk/3q3p/8/4Q3/8/PPr3PP/6K1 b - - 0 1",
  fb=[("g6", "The check is blocked, but Qxc2 takes the rook.", "Das Schach ist geblockt, aber Dxc2 schlägt den Turm."), ("Kg8", "The king is safe, but Qxc2 takes the rook.", "Der König ist sicher, aber Dxc2 schlägt den Turm.")])

X("t2-fork-answer-counter", "fork", 3, ("Forked by a knight", "Vom Springer gegabelt"),
  ("Black to move. The knight on c6 attacks your queen and your rook. Do not move the queen away: let her strike first. (2 moves)", "Schwarz am Zug. Der Springer c6 greift deine Dame und deinen Turm an. Zieh die Dame nicht weg: Lass sie zuerst zuschlagen. (2 Züge)"),
  moves("Qxe3+ Qxe3 Rxe3"),
  ("...Qxe3+! Qxe3 Rxe3. The queen leaves the fork by capturing with check, White must trade, and the other rook takes over on the e-file. White still wins the rook on b8 with the knight, but Black gets the bishop on c3 and keeps a clear advantage. ...Qe6 saves only the queen. A forked piece that can capture with check is not lost.",
   "...Dxe3+! Dxe3 Txe3. Die Dame verlässt die Gabel mit einem Schlagzug und Schach, Weiss muss tauschen, und der andere Turm übernimmt die e-Linie. Weiss gewinnt zwar mit dem Springer den Turm b8, aber Schwarz holt sich den Läufer c3 und behält klaren Vorteil. ...De6 rettet nur die Dame. Eine gegabelte Figur, die mit Schach schlagen kann, ist nicht verloren."),
  [("Which white pawn can your queen take with check?", "Welchen weissen Bauern kann deine Dame mit Schach schlagen?", "The pawn on e3.", "Den Bauern e3."), ("Who protects your queen there?", "Wer deckt deine Dame dort?", "The rook on e8.", "Der Turm e8.")],
  [("Look along the e-file.", "Schau auf die e-Linie.", "e8 e3")],
  ("Before a forked piece runs, let it capture with check.", "Bevor eine gegabelte Figur flieht, lass sie mit Schach schlagen."),
  fen="1rb1rnk1/2p1qp1p/p1Nb2p1/7n/2PP1P2/2B1PQ2/P5PP/R4RK1 b - - 1 20",
  fb=[("Qe6", "The queen is safe, but Nxb8 takes the rook for nothing.", "Die Dame ist sicher, aber Sxb8 schlägt den Turm umsonst.")],
  prompts=[("White took. Who continues on the e-file?", "Weiss hat geschlagen. Wer macht auf der e-Linie weiter?")])

# ================= Pins and skewers =================
X("t2-lines-which-pin", "lines", 1, ("Two pins, one real prison", "Zwei Fesselungen, ein echtes Gefängnis"),
  ("Black to move. Two of your knights are pinned. Tap the one that is really not allowed to move.", "Schwarz am Zug. Zwei deiner Springer sind gefesselt. Tippe den an, der wirklich nicht ziehen darf."),
  squares("one", "c6"),
  ("The knight on c6 is pinned to the king: moving it would be illegal. This is an absolute pin. The knight on f6 is pinned to the queen: it may move, but usually that costs the queen. This is a relative pin, and sometimes it can be broken with a stronger move. Always ask what stands behind the pinned piece.",
   "Der Springer c6 ist an den König gefesselt: Ein Zug wäre verboten. Das ist eine absolute Fesselung. Der Springer f6 ist an die Dame gefesselt: Er darf ziehen, aber meist kostet das die Dame. Das ist eine relative Fesselung, und manchmal kann man sie mit einem stärkeren Zug brechen. Frag dich immer, was hinter der gefesselten Figur steht."),
  [("What stands behind the knight on f6?", "Was steht hinter dem Springer f6?", "The queen on d8.", "Die Dame d8."), ("What stands behind the knight on c6?", "Was steht hinter dem Springer c6?", "The king on e8.", "Der König e8.")],
  [("Follow both bishops through the knights.", "Folge beiden Läufern durch die Springer hindurch.", None, "b5e8 g5d8")],
  ("Pinned to the king: may not move. Pinned to the queen: should not, usually.", "An den König gefesselt: darf nicht ziehen. An die Dame gefesselt: sollte meist nicht."),
  line="e4 e5 Nf3 Nc6 Bb5 Nf6 d3 d6 Bg5")

X("t2-lines-pile-up", "lines", 3, ("Add pressure to the pin", "Erhöhe den Druck auf die Fesselung"),
  ("Black to move. White's knight on f3 is pinned to the queen. White has just spent a move on a3. Attack the pinned piece once more.", "Schwarz am Zug. Der weisse Springer f3 ist an die Dame gefesselt. Weiss hat gerade einen Zug für a3 verbraucht. Greif die gefesselte Figur noch einmal an."),
  moves("Nd4"),
  ("...Nd4! is the second attacker against f3. White cannot chase the knight easily, and after ...Bxf3 gxf3 the king's shelter is broken. Black wins no piece by force, but gets a lasting advantage. A pin is not always for winning material at once: it is a weakness you can press on until something gives way.",
   "...Sd4! ist der zweite Angreifer gegen f3. Weiss kann den Springer nicht leicht vertreiben, und nach ...Lxf3 gxf3 ist die Königsstellung zerrissen. Schwarz gewinnt nicht zwingend eine Figur, aber einen dauerhaften Vorteil. Eine Fesselung muss nicht sofort Material gewinnen: Sie ist eine Schwäche, auf die du drückst, bis etwas nachgibt."),
  [("How often is f3 attacked, and how often protected?", "Wie oft ist f3 angegriffen, wie oft gedeckt?", "Once attacked; protected by queen and g2 pawn.", "Einmal angegriffen; gedeckt von Dame und Bauer g2."), ("What happens to White's king if the g-pawn has to take back?", "Was passiert mit dem weissen König, wenn der g-Bauer zurückschlagen muss?", "The g-file opens in front of it.", "Die g-Linie vor ihm öffnet sich.")],
  [("Which knight can join against f3?", "Welcher Springer kann gegen f3 helfen?", "f3")],
  ("A pinned piece cannot run: attack it again.", "Eine gefesselte Figur kann nicht weglaufen: Greif sie noch einmal an."),
  line="e4 e5 Nf3 Nc6 Bc4 Bc5 O-O Nf6 d3 d6 Nc3 Bg4 a3", opening=("Italian Game", "Italienische Partie"), act="plan",
  fb=[("O-O", "A normal move, but it gives White time to play h3 and get rid of the pin.", "Ein normaler Zug, aber er gibt Weiss Zeit für h3 und das Ende der Fesselung.")])

X("t2-lines-pin-queen", "lines", 3, ("Even a queen can be pinned", "Auch eine Dame kann gefesselt sein"),
  ("White to move. Black's queen has just come to g6 and attacks your queen. Do not trade: look at what stands behind her.", "Weiss am Zug. Die schwarze Dame ist gerade nach g6 gekommen und greift deine Dame an. Tausche nicht: Schau, was hinter ihr steht."),
  moves("Rg5"),
  ("Rg5! pins the queen to the king. She may take the rook, but then your queen takes back with check, and the knight on f6 is in trouble too. The trade Qxg6+ also keeps an advantage, but far less. If the opponent offers a trade, first check whether their piece stands on a line with the king.",
   "Tg5! fesselt die Dame an den König. Sie darf den Turm schlagen, aber dann schlägt deine Dame mit Schach zurück, und auch der Springer f6 ist in Not. Der Tausch Dxg6+ behält auch Vorteil, aber viel weniger. Bietet der Gegner einen Tausch an, prüfe zuerst, ob seine Figur mit dem König auf einer Linie steht."),
  [("On which file do Black's queen and king stand?", "Auf welcher Linie stehen die schwarze Dame und der König?", "On the g-file.", "Auf der g-Linie."), ("Who protects your rook on g5?", "Wer deckt deinen Turm auf g5?", "The queen on h6 and the h4 pawn.", "Die Dame h6 und der Bauer h4.")],
  [("Bring the rook to the g-file.", "Bring den Turm auf die g-Linie.", "g6 g8")],
  ("Queen in front of her king: pin her with a protected rook.", "Dame vor dem eigenen König: Fessle sie mit einem gedeckten Turm."),
  fen="r5k1/5p2/p2B1nqQ/2p1R3/1p4pP/P7/1PP2PP1/6K1 w - - 2 35", act="candidates",
  good=[("Qxg6+", "Playable: you stay a pawn or two ahead. But what if the queen could not leave the g-file at all?", "Spielbar: Du behältst einen oder zwei Bauern mehr. Aber was, wenn die Dame die g-Linie gar nicht verlassen könnte?"),
        ("Qf4", "This wins too, but it lets her go. What if the queen could not leave the g-file at all?", "Auch das gewinnt, lässt sie aber gehen. Was, wenn die Dame die g-Linie gar nicht verlassen könnte?"),
        ("Qe3", "This wins too, but it lets her go. What if the queen could not leave the g-file at all?", "Auch das gewinnt, lässt sie aber gehen. Was, wenn die Dame die g-Linie gar nicht verlassen könnte?")])

X("t2-lines-unpin-castle", "lines", 3, ("Break the pin with a threat", "Brich die Fesselung mit einer Drohung"),
  ("White to move. Your knight on c3 is pinned by the bishop on b4 and cannot take the queen on d5. Find the move that ends the pin and creates a threat.", "Weiss am Zug. Dein Springer c3 ist vom Läufer b4 gefesselt und kann die Dame d5 nicht schlagen. Finde den Zug, der die Fesselung beendet und droht."),
  moves("O-O-O"),
  ("O-O-O! The king leaves the line of the pin, so the knight suddenly attacks the queen, and the rook on d1 supports the pawn on d4. Black must move the queen, and White gains time for d5. A pin lives from what stands behind the piece: move that away, and the pinned piece wakes up.",
   "O-O-O! Der König verlässt die Linie der Fesselung, darum greift der Springer plötzlich die Dame an, und der Turm d1 stützt den Bauern d4. Schwarz muss die Dame ziehen, und Weiss gewinnt Zeit für d5. Eine Fesselung lebt von dem, was hinter der Figur steht: Zieh das weg, und die gefesselte Figur erwacht."),
  [("What stands behind the knight on c3?", "Was steht hinter dem Springer c3?", "The king on e1.", "Der König e1."), ("What would the knight attack if it were free?", "Was würde der Springer angreifen, wenn er frei wäre?", "The queen on d5.", "Die Dame d5."), ("Which king move also activates a rook?", "Welcher Königszug aktiviert auch einen Turm?", "Castling.", "Die Rochade.")],
  [("Move the king, not the knight.", "Zieh den König, nicht den Springer.", "e1 c3 d5")],
  ("To break a pin, move the piece behind, best with a threat.", "Um eine Fesselung zu brechen, zieh die Figur dahinter weg, am besten mit Drohung."),
  fen="r1b1k2r/ppp2ppp/2n1n3/P2q4/Qb1P4/2N1B3/1P2NPPP/R3KB1R w KQkq - 0 14",
  good=[("Qxb4", "Playable: queens go off and White keeps a small plus. But can you end the pin and keep the tension?", "Spielbar: Die Damen verschwinden, und Weiss behält ein kleines Plus. Aber kannst du die Fesselung beenden und die Spannung halten?")])

X("t2-lines-step-between", "lines", 2, ("Your queen is pinned", "Deine Dame ist gefesselt"),
  ("Black to move. The bishop on b5 pins your queen to the king. Find the move that saves her.", "Schwarz am Zug. Der Läufer b5 fesselt deine Dame an den König. Finde den Zug, der sie rettet."),
  moves("c6"),
  ("...c6! puts a pawn between bishop and queen and attacks the bishop. Taking on b5 costs the queen, because White's queen takes back with check. Against a pin there are three tools: put something in between, move the piece behind, or attack the pinning piece. ...c6 uses two of them at once.",
   "...c6! stellt einen Bauern zwischen Läufer und Dame und greift den Läufer an. Auf b5 zu schlagen kostet die Dame, weil die weisse Dame mit Schach zurückschlägt. Gegen eine Fesselung gibt es drei Mittel: etwas dazwischenstellen, die Figur dahinter wegziehen oder die fesselnde Figur angreifen. ...c6 nutzt zwei davon auf einmal."),
  [("Can the queen simply take the bishop?", "Kann die Dame einfach den Läufer schlagen?", "No: the queen on a4 protects it.", "Nein: Die Dame a4 deckt ihn."), ("Which cheap piece can stand on the diagonal?", "Welche billige Figur kann sich auf die Diagonale stellen?", "The c-pawn.", "Der c-Bauer.")],
  [("Block and attack with the same pawn.", "Blocke und greif mit demselben Bauern an.", None, "b5d7")],
  ("Against a pin: block, move the piece behind, or attack the pinner.", "Gegen eine Fesselung: blocken, die Figur dahinter wegziehen oder den Fessler angreifen."),
  fen="r3k1nr/pbpq1ppp/8/1B2b3/Q3p3/4P3/PP1N1PPP/R1B1K2R b KQkq - 3 12",
  fb=[("Qxb5", "Qxb5+ takes back with check: the queen is lost for a bishop.", "Dxb5+ schlägt mit Schach zurück: Die Dame ist für einen Läufer weg."), ("O-O-O", "The king is gone, but Bxd7+ still wins the queen.", "Der König ist weg, aber Lxd7+ gewinnt die Dame trotzdem.")])

X("t2-lines-xray", "lines", 2, ("The rook behind the queen", "Der Turm hinter der Dame"),
  ("Black to move. The rook on d7 is protected by White's queen. Count again: who stands behind your queen's target?", "Schwarz am Zug. Der Turm d7 ist von der weissen Dame gedeckt. Zähle noch einmal: Wer schaut von hinten auf d7?"),
  moves("Qxd7"),
  ("...Qxd7! works because your rook on d8 also looks at d7. If Qxd7 Rxd7, Black has won a rook. So White must take on g5 instead, and Black keeps rook for bishop. A piece that supports another one through the same line gives x-ray protection. Always count the pieces standing one behind the other.",
   "...Dxd7! geht, weil auch dein Turm d8 auf d7 schaut. Nach Dxd7 Txd7 hat Schwarz einen Turm gewonnen. Weiss muss also auf g5 schlagen, und Schwarz behält einen Turm für den Läufer. Stützt eine Figur eine andere auf derselben Linie von hinten, nennt man das Röntgendeckung. Zähle immer auch die Figuren, die hintereinander stehen."),
  [("Which black pieces attack d7?", "Welche schwarzen Figuren greifen d7 an?", "The queen on f5 and the rook on d8.", "Die Dame f5 und der Turm d8."), ("Your bishop on g5 hangs in the end. Is the trade still good?", "Am Ende hängt dein Läufer g5. Lohnt sich der Tausch trotzdem?", "Yes: a rook for a bishop.", "Ja: ein Turm für einen Läufer.")],
  [("Two against one on d7.", "Zwei gegen einen auf d7.", "d7 d8")],
  ("Count pieces that stand behind each other on a line.", "Zähle auch Figuren, die auf einer Linie hintereinander stehen."),
  fen="3r1rk1/pp1R1ppp/8/3Q1qb1/8/5BP1/PP3P1P/R5K1 b - - 3 21",
  good=[("Qxd5", "An equal trade of queens. But why not take the rook, when your own rook helps?", "Ein gleicher Damentausch. Aber warum nicht den Turm schlagen, wenn dein eigener Turm hilft?")])

X("t2-lines-back-row-pin", "lines", 2, ("The queen in front of nothing", "Die Dame auf der Grundreihe"),
  ("Black to move. White's queen and king stand on the first row. Use the open a-file.", "Schwarz am Zug. Die weisse Dame und der König stehen auf der ersten Reihe. Nutze die offene a-Linie."),
  moves("Ra1"),
  ("...Ra1! pins the queen to the king. The knight on b3 protects the rook, so the queen cannot take it without loss. White must give up a lot of material. The knight looked attacked, but if Bxb3, then ...Rxe1+ comes with check. A pin on the back row is as strong as a check, if the pinning piece is protected.",
   "...Ta1! fesselt die Dame an den König. Der Springer b3 deckt den Turm, darum kann die Dame ihn nicht ohne Verlust schlagen. Weiss muss viel Material hergeben. Der Springer sah angegriffen aus, aber nach Lxb3 folgt ...Txe1+ mit Schach. Eine Fesselung auf der Grundreihe ist so stark wie ein Schach, wenn die fesselnde Figur gedeckt ist."),
  [("What does the knight on b3 protect?", "Was deckt der Springer b3?", "Among others a1.", "Unter anderem a1."), ("If the rook attacks the queen on the first row, may she leave it?", "Wenn der Turm die Dame auf der ersten Reihe angreift: Darf sie die Reihe verlassen?", "No, the king stands behind her.", "Nein, hinter ihr steht der König.")],
  [("Go to the corner that the knight protects.", "Geh in die Ecke, die der Springer deckt.", "e1 g1")],
  ("Queen and king on the back row: attack them from the side.", "Dame und König auf der Grundreihe: Greif sie von der Seite an."),
  fen="r2q2k1/5p1p/4p1p1/8/7P/1n2PR2/2B2PP1/4Q1K1 b - - 0 27")

X("t2-lines-through-queen", "lines", 3, ("Through the queen", "Durch die Dame hindurch"),
  ("White to move. The queens face each other. Taking her wins nothing special. Find the mate that uses the rook behind her. (2 moves)", "Weiss am Zug. Die Damen stehen sich gegenüber. Sie einfach zu schlagen ist nicht das Beste. Finde das Matt, das den Turm hinter ihr nutzt. (2 Züge)"),
  moves("Qxc8+ Qxc8 Rxc8#", mate=True),
  ("Qxc8+! Qxc8 Rxc8#. Your rook on c1 looks through Black's queen at c8: as soon as she takes on c8, the line is free. The back row has no other guard, and the king has no air. X-ray attacks are easy to miss, because an enemy piece stands in the way, but that piece may have to leave.",
   "Dxc8+! Dxc8 Txc8#. Dein Turm c1 schaut durch die schwarze Dame hindurch nach c8: Sobald sie auf c8 schlägt, ist die Linie frei. Die Grundreihe hat keinen anderen Wächter, und der König hat keine Luft. Röntgenangriffe übersieht man leicht, weil eine gegnerische Figur im Weg steht, aber diese Figur muss vielleicht weg."),
  [("Which pieces stand on the c-file, one behind the other?", "Welche Figuren stehen auf der c-Linie hintereinander?", "Your rook, the black queen, the black rook.", "Dein Turm, die schwarze Dame, der schwarze Turm."), ("Which two of your pieces look at c8?", "Welche zwei deiner Figuren schauen nach c8?", "The queen on the diagonal and the rook through the queen.", "Die Dame auf der Diagonale und der Turm durch die Dame hindurch.")],
  [("Give your queen on the back row.", "Gib deine Dame auf der Grundreihe.", "c1 c8")],
  ("Look through pieces: what happens when they must move?", "Schau durch Figuren hindurch: Was passiert, wenn sie wegmüssen?"),
  fen="2r3k1/5ppp/8/1p6/2q3Q1/7P/5PP1/2R3K1 w - - 0 1",
  prompts=[("The queen had to take. Is the c-file open?", "Die Dame musste schlagen. Ist die c-Linie offen?")])

# ================= Removing the defender =================
X("t2-rem-trade-guard", "removal", 2, ("Make room for the fork", "Schaff Platz für die Gabel"),
  ("White to move. The king on d7 attacks your rook on e6. Win material with two captures. (2 moves)", "Weiss am Zug. Der König d7 greift deinen Turm e6 an. Gewinne mit zwei Schlagzügen Material. (2 Züge)"),
  moves("Rxe7+ Nxe7 Nxb6+"),
  ("Rxe7+! The attacked rook takes the bishop with check. After ...Nxe7 or ...Kxe7 the knight captures on b6: with the king on d7 it is even a check. White has won a bishop and a rook for one rook. If your piece is attacked, compare: retreat, or sell it as dearly as possible?",
   "Txe7+! Der angegriffene Turm schlägt mit Schach den Läufer. Nach ...Sxe7 oder ...Kxe7 schlägt der Springer auf b6: Steht der König auf d7, sogar mit Schach. Weiss hat Läufer und Turm für einen Turm gewonnen. Wenn deine Figur angegriffen ist, vergleiche: Rückzug, oder sie so teuer wie möglich verkaufen?"),
  [("Which black pieces can your rook and your knight take?", "Welche schwarzen Figuren können dein Turm und dein Springer schlagen?", "The bishop on e7 and the rook on b6.", "Den Läufer e7 und den Turm b6."), ("Which capture comes with check?", "Welcher Schlagzug kommt mit Schach?", "First the one on e7.", "Zuerst der auf e7.")],
  [("The rook goes first.", "Der Turm geht zuerst.", "e7 b6")],
  ("Attacked piece: sell it for the highest price.", "Angegriffene Figur: Verkauf sie zum höchsten Preis."),
  fen="7r/3kb3/1rn1Rp2/2p4p/2N5/5N2/P4PPP/R5K1 w - - 3 24",
  prompts=[("Black took back. What does the knight hit now?", "Schwarz hat zurückgeschlagen. Was trifft der Springer jetzt?")])

X("t2-rem-chase-guard", "removal", 2, ("Chase the guard away", "Verjage den Wächter"),
  ("Black to move. Your queen and bishop aim at h2, but the knight on f3 guards it. You cannot capture the knight. What else?", "Schwarz am Zug. Dame und Läufer zielen auf h2, aber der Springer f3 bewacht das Feld. Schlagen kannst du ihn nicht. Was sonst?"),
  moves("e4"),
  ("...e4! attacks the guard with a pawn. If the knight moves, ...Qxh2 is mate. So White must look after the king first, for example with g3, and ...exf3 wins the knight. A defender does not have to be captured: you can also chase it away or block its line. The rook on e8 supports the pawn, otherwise Qxe4 would spoil everything.",
   "...e4! greift den Wächter mit einem Bauern an. Zieht der Springer weg, ist ...Dxh2 matt. Weiss muss sich also zuerst um den König kümmern, zum Beispiel mit g3, und ...exf3 gewinnt den Springer. Einen Verteidiger muss man nicht immer schlagen: Man kann ihn auch verjagen oder seine Linie verstellen. Der Turm e8 stützt den Bauern, sonst würde Dxe4 alles verderben."),
  [("Which piece guards h2 besides the king?", "Welche Figur deckt h2 ausser dem König?", "The knight on f3.", "Der Springer f3."), ("What is the cheapest way to attack it?", "Wie greifst du ihn am billigsten an?", "With the e-pawn.", "Mit dem e-Bauern."), ("Who protects the pawn on e4?", "Wer deckt den Bauern auf e4?", "The rook on e8.", "Der Turm e8.")],
  [("Attack the knight on f3 with a pawn.", "Greif den Springer f3 mit einem Bauern an.", "f3 h2")],
  ("Remove a guard by capturing it, chasing it or blocking it.", "Einen Wächter kannst du schlagen, verjagen oder verstellen."),
  fen="r3r1k1/ppb2ppp/2pq4/4p3/8/2P2N2/PPQ2PPP/R4RK1 b - - 0 1")

X("t2-rem-attacked-rook", "removal", 2, ("The attacked rook strikes first", "Der angegriffene Turm schlägt zuerst zu"),
  ("White to move. Your rook on d3 and your knight on b5 are both attacked. Find the capture that removes the most important black piece.", "Weiss am Zug. Dein Turm d3 und dein Springer b5 sind beide angegriffen. Finde den Schlagzug, der die wichtigste schwarze Figur beseitigt."),
  moves("Rxd6"),
  ("Rxd6! removes the bishop, and the rook is protected by the knight. If ...Rxd6 Nxd6, White has won a bishop; if ...axb5, the rook takes on d8 with check. Moving the rook away would lose the knight. When two of your pieces hang, a capture with one of them often protects the other.",
   "Txd6! beseitigt den Läufer, und der Springer deckt den Turm. Nach ...Txd6 Sxd6 hat Weiss einen Läufer gewonnen; nach ...axb5 schlägt der Turm mit Schach auf d8. Zieht der Turm nur weg, geht der Springer verloren. Hängen zwei deiner Figuren, deckt ein Schlagzug mit der einen oft die andere."),
  [("What attacks your rook, and what attacks your knight?", "Was greift deinen Turm an, was deinen Springer?", "The knight on b2, and the a6 pawn.", "Der Springer b2 und der Bauer a6."), ("What does your knight on b5 protect?", "Was deckt dein Springer b5?", "Among others d6.", "Unter anderem d6.")],
  [("The rook and the knight can work together on d6.", "Turm und Springer arbeiten auf d6 zusammen.", "d6")],
  ("Two pieces hanging: look for a capture that connects them.", "Zwei hängende Figuren: Such einen Schlagzug, der sie verbindet."),
  fen="1r1r2k1/5pp1/p2b3p/1N6/1P2B3/P2RP3/1n4PP/R5K1 w - - 0 26")

X("t2-rem-exchange", "removal", 4, ("A rook for the right bishop", "Ein Turm für den richtigen Läufer"),
  ("Black to move. Your rook on c2 is attacked. Instead of retreating, find out which white bishop holds the dark squares together. (2 moves)", "Schwarz am Zug. Dein Turm c2 ist angegriffen. Statt ihn wegzuziehen: Finde heraus, welcher weisse Läufer die dunklen Felder zusammenhält. (2 Züge)"),
  moves("Rxd2 Kxd2 Bb4+"),
  ("...Rxd2! gives a rook for the bishop that guarded b4 and e3. After Kxd2 Bb4+ the king has no good square: Ke2 allows ...Bc4 mate, and after Kc1 the knight takes on f2 and forks rook and bishop. This is an exchange sacrifice: a rook is worth more on paper, but this bishop was the only defender. Ask what a piece does, not only what it costs.",
   "...Txd2! gibt einen Turm für den Läufer, der b4 und e3 deckte. Nach Kxd2 Lb4+ hat der König kein gutes Feld: Ke2 erlaubt ...Lc4 matt, und nach Kc1 schlägt der Springer auf f2 und gabelt Turm und Läufer. Das ist ein Qualitätsopfer: Auf dem Papier ist ein Turm mehr wert, aber dieser Läufer war der einzige Verteidiger. Frag, was eine Figur leistet, nicht nur, was sie kostet."),
  [("Which squares does the bishop on d2 guard?", "Welche Felder bewacht der Läufer d2?", "b4, c3 and e3.", "b4, c3 und e3."), ("Which black piece would like to use one of them with check?", "Welche schwarze Figur möchte eines davon mit Schach nutzen?", "The bishop on e7.", "Der Läufer e7."), ("Where can the king go after that check?", "Wohin kann der König nach diesem Schach?", "c1 or e2, both bad.", "c1 oder e2, beides schlecht.")],
  [("Take the bishop that guards b4.", "Schlag den Läufer, der b4 bewacht.", "d2 b4")],
  ("Give the exchange when the minor piece is the only defender.", "Gib die Qualität, wenn die Leichtfigur der einzige Verteidiger ist."),
  fen="5rk1/p3bpp1/7p/P2P4/4p1n1/1b2P2P/1PrB1PP1/R2BK2R b KQ - 2 21", act="candidates",
  prompts=[("The king took. Which diagonal is open?", "Der König hat geschlagen. Welche Diagonale ist offen?")])

# ================= Combinations =================
X("t2-comb-final-picture", "combos", 2, ("Start from the final picture", "Beginne beim Schlussbild"),
  ("White to move. Imagine your bishop on e7: it would be mate, if one black piece did not guard that square. Make it leave. (2 moves)", "Weiss am Zug. Stell dir deinen Läufer auf e7 vor: Es wäre matt, wenn nicht eine schwarze Figur dieses Feld bewachen würde. Lock sie weg. (2 Züge)"),
  moves("Qf6+ Nxf6 Be7#", mate=True),
  ("Qf6+! Nxf6 Be7#. Anderssen saw the final picture first: knights on d5 and g7, bishop on e7, and a king without squares. Only the knight on g8 spoiled it, so he gave the queen to pull it away. Combinations are often found backwards: see the mate, name the obstacle, remove it.",
   "Df6+! Sxf6 Le7#. Anderssen sah zuerst das Schlussbild: Springer auf d5 und g7, Läufer auf e7, ein König ohne Felder. Nur der Springer g8 störte, also gab er die Dame, um ihn wegzulenken. Kombinationen findet man oft rückwärts: das Matt sehen, das Hindernis benennen, es beseitigen."),
  [("Which squares do your knights take from the king on d8?", "Welche Felder nehmen deine Springer dem König d8?", "c7 and e7 from d5, e8 from g7.", "c7 und e7 von d5 aus, e8 von g7 aus."), ("Which black piece guards e7?", "Welche schwarze Figur bewacht e7?", "The knight on g8.", "Der Springer g8."), ("Which check can only this knight answer?", "Auf welches Schach kann nur dieser Springer antworten?", "A queen check on f6.", "Auf ein Damenschach auf f6.")],
  [("Give the biggest piece to the guard.", "Gib dem Wächter die grösste Figur.", "g8 e7")],
  ("See the mate first, then remove what is in the way.", "Zuerst das Matt sehen, dann beseitigen, was stört."),
  fen="r1bk2nr/p2p1pNp/n2B4/1p1NP2P/6P1/3P1Q2/P1P1K3/q5b1 w - - 1 22", act="game",
  game={"white": "Adolf Anderssen", "black": "Lionel Kieseritzky", "year": 1851, "event": "London"},
  prompts=[("The guard is gone. Finish.", "Der Wächter ist weg. Vollende.")])

X("t2-comb-bring-last", "combos", 3, ("The last piece joins", "Die letzte Figur kommt dazu"),
  ("White to move. Black's rook on d7 is pinned and protected. You have sacrificed material. Which move makes the attack decisive?", "Weiss am Zug. Der schwarze Turm d7 ist gefesselt und gedeckt. Du hast Material geopfert. Welcher Zug macht den Angriff entscheidend?"),
  moves("Rd1"),
  ("Rd1! brings the last piece against the pinned rook on d7. Black's knight and rook are tied, and the pieces on f8 and h8 do not play at all. Morphy finished with 14...Qe6 15.Bxd7+ Nxd7 16.Qb8+! Nxb8 17.Rd8#. Before a combination strikes, all pieces must take part. The quiet move is often the key to it.",
   "Td1! bringt die letzte Figur gegen den gefesselten Turm d7. Springer und Turm von Schwarz sind gebunden, und die Figuren auf f8 und h8 spielen gar nicht mit. Morphy beendete die Partie mit 14...De6 15.Lxd7+ Sxd7 16.Db8+! Sxb8 17.Td8#. Bevor eine Kombination zuschlägt, müssen alle Figuren mitmachen. Der ruhige Zug ist oft ihr Schlüssel."),
  [("Which white piece is not attacking yet?", "Welche weisse Figur greift noch nicht an?", "The rook on h1.", "Der Turm h1."), ("Which black pieces are not playing?", "Welche schwarzen Figuren spielen nicht mit?", "The bishop on f8 and the rook on h8.", "Der Läufer f8 und der Turm h8."), ("Where is Black weakest?", "Wo ist Schwarz am schwächsten?", "On d7, because of the pin.", "Auf d7, wegen der Fesselung.")],
  [("Aim one more piece at d7.", "Richte noch eine Figur auf d7.", "d7")],
  ("Before you strike, bring the last piece.", "Bevor du zuschlägst, hol die letzte Figur dazu."),
  fen="4kb1r/p2rqppp/5n2/1B2p1B1/4P3/1Q6/PPP2PPP/2K4R w k - 0 14", act="game",
  game={"white": "Paul Morphy", "black": "Duke Karl of Brunswick and Count Isouard", "year": 1858, "event": "Paris"},
  cont="Rd1 Qe6 Bxd7+ Nxd7 Qb8+ Nxb8 Rd8#")

X("t2-comb-blackburne", "combos", 3, ("Greed is punished", "Gier wird bestraft"),
  ("Black to move. White's knight has forked your queen and rook on f7. Do not defend: attack. (3 moves)", "Schwarz am Zug. Der weisse Springer hat auf f7 deine Dame und deinen Turm gegabelt. Verteidige nicht: Greif an. (3 Züge)"),
  moves("Qxg2 Rf1 Qxe4+ Be2 Nf3#"),
  ("...Qxg2! Rf1 Qxe4+ Be2 Nf3#. The queen leaves the fork and attacks the rook, then checks on the open e-file, and the knight gives a smothered mate: the bishop on e2 is pinned and cannot take. Three simple ideas in a row: counterattack, check, mate. White took a pawn and a rook was promised, but nobody looked after the king.",
   "...Dxg2! Tf1 Dxe4+ Le2 Sf3#. Die Dame verlässt die Gabel und greift den Turm an, gibt dann auf der offenen e-Linie Schach, und der Springer setzt erstickt matt: Der Läufer e2 ist gefesselt und kann nicht schlagen. Drei einfache Ideen hintereinander: Gegenangriff, Schach, Matt. Weiss nahm einen Bauern und hoffte auf den Turm, aber niemand schaute nach dem König."),
  [("Which white pieces still stand at home around the king?", "Welche weissen Figuren stehen noch zu Hause um den König?", "Queen, bishop c1, knight b1 and both rooks.", "Dame, Läufer c1, Springer b1 und beide Türme."), ("What can your queen take with a threat?", "Was kann deine Dame mit Drohung schlagen?", "The pawn on g2: the rook on h1 is next.", "Den Bauern g2: Der Turm h1 ist der Nächste."), ("Which square does your knight on d4 dream of?", "Von welchem Feld träumt dein Springer d4?", "f3.", "Von f3.")],
  [("The queen escapes with a threat.", "Die Dame entkommt mit einer Drohung.", "g2 h1")],
  ("Counterattack can be stronger than defence when the king is boxed in.", "Gegenangriff kann stärker sein als Verteidigung, wenn der König eingesperrt ist."),
  line="e4 e5 Nf3 Nc6 Bc4 Nd4 Nxe5 Qg5 Nxf7", opening=("Blackburne Shilling Gambit", "Blackburne-Shilling-Gambit"), act="play",
  prompts=[("The rook moved. Which file leads to the king?", "Der Turm ist gezogen. Welche Linie führt zum König?"), ("The bishop on e2 is pinned. Who gives the last check?", "Der Läufer e2 ist gefesselt. Wer gibt das letzte Schach?")])

X("t2-comb-legal-fails", "combos", 3, ("The famous trick, one detail different", "Der berühmte Trick, ein Detail anders"),
  ("White to move. You know Légal's mate: Nxe5 gives the queen and mates. Does it work in this position?", "Weiss am Zug. Du kennst das Matt von Légal: Sxe5 gibt die Dame und setzt matt. Funktioniert es in dieser Stellung?"),
  choice(("no", "No: ...Nxe5 takes the knight and protects the bishop on g4", "Nein: ...Sxe5 schlägt den Springer und deckt den Läufer g4", True, "Right: the knight on c6 changes everything.", "Richtig: Der Springer c6 ändert alles."),
         ("mate", "Yes: after ...Bxd1 White mates", "Ja: Nach ...Lxd1 setzt Weiss matt", False, "Only if Black takes the queen. Black has a better capture.", "Nur wenn Schwarz die Dame nimmt. Schwarz hat einen besseren Schlagzug."),
         ("pawn", "Yes: at least a pawn is won with Qxg4", "Ja: Mit Dxg4 gewinnt man wenigstens einen Bauern", False, "After ...Nxe5 the knight protects g4, so Qxg4 loses the queen.", "Nach ...Sxe5 deckt der Springer g4, darum verliert Dxg4 die Dame.")),
  ("In Légal's mate the knight on e5 could not be taken well. Here ...Nxe5! captures it, protects the bishop on g4 and attacks the bishop on c4: White is a piece down. First h3 would be useful, to ask the bishop a question. Patterns help you to find ideas, but the proof is always in the position: look for the opponent's best answer, not for the one you hope for.",
   "Beim Matt von Légal konnte der Springer e5 nicht gut geschlagen werden. Hier schlägt ...Sxe5! ihn, deckt den Läufer g4 und greift den Läufer c4 an: Weiss hat eine Figur weniger. Zuerst wäre h3 nützlich, um den Läufer zu befragen. Muster helfen dir, Ideen zu finden, aber der Beweis liegt immer in der Stellung: Such die beste Antwort des Gegners, nicht die erhoffte."),
  [("Which black pieces can take on e5?", "Welche schwarzen Figuren können auf e5 schlagen?", "The d6 pawn and the knight on c6.", "Der Bauer d6 und der Springer c6."), ("After ...Nxe5, what does that knight protect and attack?", "Was deckt und was greift dieser Springer nach ...Sxe5 an?", "It protects g4 and attacks c4.", "Er deckt g4 und greift c4 an.")],
  [("Do not stop at ...Bxd1. What else can Black take?", "Bleib nicht bei ...Lxd1 stehen. Was kann Schwarz sonst schlagen?", "c6 e5")],
  ("Test a known trick against the best reply.", "Prüfe einen bekannten Trick gegen die beste Antwort."),
  line="e4 e5 Nf3 Nc6 Bc4 d6 Nc3 Bg4", opening=("Italian Game", "Italienische Partie"), act="assessment")

X("t2-comb-three-motifs", "combos", 4, ("Three motifs in a row", "Drei Motive hintereinander"),
  ("Black to move. Look at the bishop on c1, which only the queen protects, and look for a fork at the end. (3 moves)", "Schwarz am Zug. Achte auf den Läufer c1, den nur die Dame deckt, und auf eine Gabel am Schluss. (3 Züge)"),
  moves("Nxf2 Kxf2 Qxc1 Qxc1 Nxd3+"),
  ("...Nxf2! Kxf2 Qxc1! Qxc1 Nxd3+ and ...Nxc1. First a decoy pulls the king to f2, then the queen is given to bring White's queen to c1, and now the knight forks both. When the smoke clears, Black has two extra pawns and both bishops. If White declines with Rxf2, ...Nxd3 wins material as well. Read such a combination backwards: the fork on d3 is the goal, the sacrifices put the targets in place.",
   "...Sxf2! Kxf2 Dxc1! Dxc1 Sxd3+ und ...Sxc1. Zuerst lockt eine Hinlenkung den König nach f2, dann holt das Damenopfer die weisse Dame nach c1, und jetzt gabelt der Springer beide. Am Ende hat Schwarz zwei Mehrbauern und beide Läufer. Lehnt Weiss mit Txf2 ab, gewinnt ...Sxd3 ebenfalls Material. Lies eine solche Kombination rückwärts: Die Gabel auf d3 ist das Ziel, die Opfer stellen die Ziele an ihren Platz."),
  [("Where would king and queen have to stand for a knight fork from d3?", "Wo müssten König und Dame stehen, damit ein Springer sie von d3 gabelt?", "For example on f2 and c1.", "Zum Beispiel auf f2 und c1."), ("Who protects the bishop on c1?", "Wer deckt den Läufer c1?", "Only the queen on d1.", "Nur die Dame d1."), ("Which sacrifice brings the king to f2?", "Welches Opfer bringt den König nach f2?", "The knight capture there.", "Das Springerschlagen dort.")],
  [("Think of the fork on d3 first.", "Denk zuerst an die Gabel auf d3.", "d3 f2 c1")],
  ("Plan from the end: put the targets where the fork can hit them.", "Plane vom Ende her: Stell die Ziele dorthin, wo die Gabel sie trifft."),
  fen="r1b1kb1r/p1qp1ppp/1p2p3/3P4/1n2n3/3B1N2/PP3PPP/RNBQ1RK1 b kq - 2 10", act="play",
  prompts=[("The king is on f2. How does the white queen get to c1?", "Der König steht auf f2. Wie kommt die weisse Dame nach c1?"), ("Both targets are in place.", "Beide Ziele stehen am richtigen Ort.")])

X("t2-comb-check-knight", "combos", 3, ("Queen and knight again", "Wieder Dame und Springer"),
  ("Black to move. White's queen on d5 stands well. Find two checks that force her to give herself up. (2 moves)", "Schwarz am Zug. Die weisse Dame d5 steht gut. Finde zwei Schachs, die sie zwingen, sich herzugeben. (2 Züge)"),
  moves("Qe2+ Kg1 Nf3+"),
  ("...Qe2+ Kg1 Nf3+! If the king goes to h1, ...Qf1 is mate, so White must play Qxf3, and Black wins the queen for a knight. Other checks like ...Qd3+ only lead to a draw. Look not only for mate: a mating threat can also cost the opponent the queen.",
   "...De2+ Kg1 Sf3+! Geht der König nach h1, ist ...Df1 matt, also muss Weiss Dxf3 spielen, und Schwarz gewinnt die Dame für einen Springer. Andere Schachs wie ...Dd3+ führen nur zum Remis. Such nicht nur das Matt: Eine Mattdrohung kann den Gegner auch die Dame kosten."),
  [("Which squares does the white king have after the check on e2?", "Welche Felder hat der weisse König nach dem Schach auf e2?", "Only g1.", "Nur g1."), ("From which square does the knight attack g1?", "Von welchem Feld greift der Springer g1 an?", "From f3, where the queen protects it.", "Von f3, wo die Dame ihn deckt."), ("Which white piece can take on f3?", "Welche weisse Figur kann auf f3 schlagen?", "Only the queen.", "Nur die Dame.")],
  [("First bring the king to g1.", "Bring zuerst den König nach g1.", "e2 f3")],
  ("If only the queen can stop the mate, you win the queen.", "Wenn nur die Dame das Matt verhindern kann, gewinnst du die Dame."),
  fen="8/6pk/7p/2PQ4/3n4/4q1B1/P6P/5K2 b - - 8 45", prompts=[("The king is on g1. Add the knight.", "Der König steht auf g1. Hol den Springer dazu.")])

X("t2-comb-collect", "combos", 3, ("Checks that collect", "Schachs, die einsammeln"),
  ("White to move. You are behind in material, and your king is not safe. Force the black queen into a pin and collect with check. (3 moves)", "Weiss am Zug. Du hast weniger Material, und dein König steht nicht sicher. Zwing die schwarze Dame in eine Fesselung und sammle mit Schach ein. (3 Züge)"),
  moves("Qf8+ Qg8 Qxf6+ Qg7 Qd8+"),
  ("Qf8+ Qg8 Qxf6+ Qg7 Qd8+ and next Qxd4+. Each time Black's queen must block on the g-file, and each time she stands pinned in front of her king. White takes a pawn, then the knight, always with check. The simple cxd4 gives Black a free move and the attack. When your king is in danger, keep checking as long as every check brings something.",
   "Df8+ Dg8 Dxf6+ Dg7 Dd8+ und dann Dxd4+. Jedes Mal muss die schwarze Dame auf der g-Linie blocken und steht gefesselt vor ihrem König. Weiss holt einen Bauern und dann den Springer, immer mit Schach. Das einfache cxd4 gibt Schwarz einen freien Zug und den Angriff. Wenn dein König in Gefahr ist, gib Schach, solange jedes Schach etwas einbringt."),
  [("How can Black answer a check on the back row?", "Wie kann Schwarz ein Schach auf der Grundreihe beantworten?", "Only by blocking with the queen.", "Nur, indem die Dame blockt."), ("What is badly protected in Black's camp?", "Was ist im schwarzen Lager schlecht gedeckt?", "The knight on d4 is loose, and only the queen protects the pawn on f6.", "Der Springer d4 ist ungedeckt, und den Bauern f6 deckt nur die Dame."), ("From which square does the queen see both h8 and d4?", "Von welchem Feld sieht die Dame h8 und d4?", "From d8.", "Von d8.")],
  [("Every move must be a check.", "Jeder Zug muss ein Schach sein.", "f8 f6 d8")],
  ("Series of checks: plan the route so that each one attacks more.", "Schachserie: Plane den Weg so, dass jedes Schach mehr angreift."),
  fen="r1b4k/pp3Q1p/5p2/6q1/3np3/2P5/P5PP/R3N2K w - - 0 25", act="play",
  fb=[("cxd4", "You win the knight, but Black gets a free move for ...Bf5 and an attack.", "Du gewinnst den Springer, aber Schwarz bekommt einen freien Zug für ...Lf5 und Angriff.")],
  prompts=[("The queen blocks and is pinned. What hangs with check?", "Die Dame blockt und ist gefesselt. Was hängt mit Schach?"), ("Which check also looks at the knight on d4?", "Welches Schach schaut auch auf den Springer d4?")])

X("t2-comb-open-file", "combos", 3, ("Open the file behind your pawns", "Öffne die Linie hinter deinen Bauern"),
  ("White to move. Your rook on f1 and Black's queen on f6 stand on the same file. Find the pawn move that starts the combination.", "Weiss am Zug. Dein Turm f1 und die schwarze Dame f6 stehen auf derselben Linie. Finde den Bauernzug, der die Kombination einleitet."),
  moves("e5"),
  ("e5! attacks the queen. If ...dxe5 fxe5, the f-file opens, and the rook hits her from f1: she can only take it with check and is lost for rook and bishop at best. If she steps to f5, g4 chases her. The pawn move combines two motifs: attack with a cheap piece and discovered attack. Look at what stands behind your pawns before you push them.",
   "e5! greift die Dame an. Nach ...dxe5 fxe5 öffnet sich die f-Linie, und der Turm trifft sie von f1 aus: Sie kann ihn nur noch mit Schach schlagen und geht für höchstens Turm und Läufer verloren. Zieht sie nach f5, jagt g4 sie weiter. Der Bauernzug verbindet zwei Motive: Angriff mit einer billigen Figur und Abzugsangriff. Schau, was hinter deinen Bauern steht, bevor du sie vorstösst."),
  [("What stands between your rook and the black queen?", "Was steht zwischen deinem Turm und der schwarzen Dame?", "Only your pawn on f4.", "Nur dein Bauer f4."), ("How can this pawn leave the file with a capture?", "Wie kann dieser Bauer die Linie mit einem Schlagzug verlassen?", "By taking on e5.", "Indem er auf e5 schlägt.")],
  [("Offer a pawn that your f-pawn can win back.", "Biete einen Bauern an, den dein f-Bauer zurückholt.", "f1 f6")],
  ("A pawn break can uncover a rook: check the file behind it.", "Ein Bauernhebel kann einen Turm öffnen: Prüfe die Linie dahinter."),
  fen="rn2k1nr/p3pp1p/1p1p1qpB/2pP2N1/2P1PP2/1R6/P3Q1PP/5R1K w kq - 3 18", act="candidates")

X("t2-comb-quiet-rook", "combos", 4, ("A quiet move in the storm", "Ein ruhiger Zug im Sturm"),
  ("White to move. Your queen and bishop press, but no check works. Find the quiet move that attacks the last defender.", "Weiss am Zug. Dame und Läufer drücken, aber kein Schach geht. Finde den ruhigen Zug, der die letzte Verteidigerin angreift."),
  moves("Re5"),
  ("Re5! attacks the queen, which protects the knight on f6. She cannot take the rook because of Bxe5. If she leaves the knight, for example ...Qd7, then Rg5 is mate. After ...Qg6 the rook follows with Rg5 and pins her. No check, no capture, and still Black is lost: a quiet move wins when the opponent has no useful answer. Look for it when all checks run out.",
   "Te5! greift die Dame an, die den Springer f6 deckt. Wegen Lxe5 kann sie den Turm nicht schlagen. Verlässt sie den Springer, etwa mit ...Dd7, ist Tg5 matt. Nach ...Dg6 folgt Tg5 mit Fesselung. Kein Schach, kein Schlagzug, und trotzdem ist Schwarz verloren: Ein ruhiger Zug gewinnt, wenn der Gegner keine nützliche Antwort hat. Such ihn, wenn die Schachs ausgehen."),
  [("Which black piece holds the position together?", "Welche schwarze Figur hält die Stellung zusammen?", "The queen on f5.", "Die Dame f5."), ("Which rook move attacks her and is protected?", "Welcher Turmzug greift sie an und ist gedeckt?", "The one to e5, protected by the bishop on d6.", "Der nach e5, gedeckt vom Läufer d6."), ("What is the rook's next goal?", "Was ist das nächste Ziel des Turms?", "The g-file.", "Die g-Linie.")],
  [("Attack the queen with a protected rook.", "Greif die Dame mit einem gedeckten Turm an.", "f5 g5")],
  ("When no check works, attack the piece that holds everything together.", "Wenn kein Schach geht, greif die Figur an, die alles zusammenhält."),
  fen="r5k1/5p2/p2B1n1Q/2p2q2/1p4pP/P7/1PP2PP1/4R1K1 w - - 0 34", act="candidates",
  fb=[("axb4", "White stays better, but Black gets ...Ne4 and activity.", "Weiss bleibt besser, aber Schwarz bekommt ...Se4 und Aktivität.")])

X("t2-comb-marshall", "combos", 4, ("Marshall's queen", "Marshalls Dame"),
  ("Black to move. White attacks your queen and your rook. Many queen moves win. Find the one that Marshall played and that every spectator remembered.", "Schwarz am Zug. Weiss greift deine Dame und deinen Turm an. Viele Damenzüge gewinnen. Finde den, den Marshall spielte und den kein Zuschauer vergass."),
  moves("Qg3"),
  ("23...Qg3!! Three white pieces can take her, and none of them helps: hxg3 Ne2 is mate, fxg3 Ne2+ Kh1 Rxf1 is mate, and after Qxg3 Ne2+ Kh1 Nxg3+ Black comes out a piece ahead. White resigned. The queen stands on the one square where every capture opens a line for Black's knight and rooks. Calculate each capture separately: that is how you trust such a move.",
   "23...Dg3!! Drei weisse Figuren können sie schlagen, und keine hilft: hxg3 Se2 ist matt, fxg3 Se2+ Kh1 Txf1 ist matt, und nach Dxg3 Se2+ Kh1 Sxg3+ hat Schwarz eine Figur mehr. Weiss gab auf. Die Dame steht auf dem einen Feld, auf dem jeder Schlagzug eine Linie für den schwarzen Springer und die Türme öffnet. Rechne jeden Schlagzug einzeln: So lernst du, einem solchen Zug zu vertrauen."),
  [("What does your knight do from e2?", "Was macht dein Springer von e2 aus?", "It checks the king and covers g1 and g3.", "Er gibt Schach und deckt g1 und g3."), ("What happens if the h-pawn leaves the h-file?", "Was passiert, wenn der h-Bauer die h-Linie verlässt?", "The rook on h3 controls it.", "Der Turm h3 beherrscht sie."), ("What happens if the f-pawn leaves the f-file?", "Was passiert, wenn der f-Bauer die f-Linie verlässt?", "The rook on f8 reaches f1.", "Der Turm f8 erreicht f1.")],
  [("Put the queen where three pieces can take her.", "Stell die Dame dorthin, wo drei Figuren sie schlagen können.", "e2 h2 f2")],
  ("For a big sacrifice, calculate every capture one by one.", "Bei einem grossen Opfer rechne jeden Schlagzug einzeln durch."),
  fen="5rk1/pp4pp/4p3/2R3Q1/3n4/2q4r/P1P2PPP/5RK1 b - - 1 23", act="game",
  good=[("Qa3", "This wins too: the queen is safe and Black stays a piece ahead. Can you find something that ends the game at once?", "Auch das gewinnt: Die Dame ist sicher, und Schwarz behält eine Mehrfigur. Findest du etwas, das die Partie sofort beendet?"),
        ("Qb2", "This wins too: the queen is safe and Black stays a piece ahead. Can you find something that ends the game at once?", "Auch das gewinnt: Die Dame ist sicher, und Schwarz behält eine Mehrfigur. Findest du etwas, das die Partie sofort beendet?"),
        ("Qb4", "This wins too: the queen is safe and Black stays a piece ahead. Can you find something that ends the game at once?", "Auch das gewinnt: Die Dame ist sicher, und Schwarz behält eine Mehrfigur. Findest du etwas, das die Partie sofort beendet?"),
        ("Qe3", "This wins too: the queen is safe and Black stays a piece ahead. Can you find something that ends the game at once?", "Auch das gewinnt: Die Dame ist sicher, und Schwarz behält eine Mehrfigur. Findest du etwas, das die Partie sofort beendet?")],
  game={"white": "Stepan Levitsky", "black": "Frank Marshall", "year": 1912, "event": "Breslau"})

# ================= Checkmate patterns =================
X("t2-mate-epaulette", "mate", 1, ("The king between two rooks", "Der König zwischen zwei Türmen"),
  ("White to move. Black's rooks stand like shoulder pads next to the king. Mate in one.", "Weiss am Zug. Die schwarzen Türme stehen wie Schulterklappen neben dem König. Matt in einem Zug."),
  moves("Qe6#", mate=True),
  ("Qe6#. The queen covers d7, e7 and f7, and the squares d8 and f8 are taken by Black's own rooks. This is the epaulette mate, named after the shoulder pads of a uniform. Own pieces next to a king do not always protect it: sometimes they are the walls of the trap.",
   "De6#. Die Dame deckt d7, e7 und f7, und die Felder d8 und f8 sind von den eigenen Türmen besetzt. Das ist das Epaulettenmatt, benannt nach den Schulterklappen einer Uniform. Eigene Figuren neben dem König schützen ihn nicht immer: Manchmal sind sie die Wände der Falle."),
  [("Which squares are blocked by black pieces?", "Welche Felder sind durch schwarze Figuren blockiert?", "d8 and f8.", "d8 und f8."), ("From where does the queen cover d7, e7 and f7 at once?", "Von wo deckt die Dame d7, e7 und f7 gleichzeitig?", "From e6.", "Von e6.")],
  [("Check on the e-file, close to the king.", "Schach auf der e-Linie, nahe beim König.", "e8")],
  ("Rooks on both sides of the king: check from the front.", "Türme auf beiden Seiten des Königs: Schach von vorne."),
  fen="3rkr2/pp4pp/2p5/8/8/7Q/PP3PPP/6K1 w - - 0 1")

X("t2-mate-crossed-bishops", "mate", 2, ("Crossed bishops", "Gekreuzte Läufer"),
  ("Black to move. White has castled long. Your bishops can cross their fire at the king. Mate in 2.", "Schwarz am Zug. Weiss hat lang rochiert. Deine Läufer können den König ins Kreuzfeuer nehmen. Matt in 2."),
  moves("Qxc3+ bxc3 Ba3#", mate=True),
  ("...Qxc3+! bxc3 Ba3#. The queen opens the diagonal to a3. The bishop on f5 covers b1 and c2, the bishop on a3 gives check and covers b2, and White's own rook and knight block d1 and d2. This is Boden's mate. After long castling without the c-pawn, the two bishop diagonals towards c1 and b1 need special care.",
   "...Dxc3+! bxc3 La3#. Die Dame öffnet die Diagonale nach a3. Der Läufer f5 deckt b1 und c2, der Läufer a3 gibt Schach und deckt b2, und der eigene Turm und Springer versperren d1 und d2. Das ist das Boden-Matt. Nach der langen Rochade ohne c-Bauern brauchen die beiden Läuferdiagonalen nach c1 und b1 besondere Aufmerksamkeit."),
  [("Which squares next to the king does the bishop on f5 cover?", "Welche Felder beim König deckt der Läufer f5?", "b1 and c2.", "b1 und c2."), ("From where could the other bishop give check?", "Von wo könnte der andere Läufer Schach geben?", "From a3.", "Von a3."), ("Which pawn stops this check now?", "Welcher Bauer verhindert dieses Schach jetzt?", "The b2 pawn.", "Der Bauer b2.")],
  [("Make the b-pawn leave b2.", "Lock den b-Bauern von b2 weg.", "b2 a3")],
  ("Two bishops on crossing diagonals: look for the sacrifice that opens the second one.", "Zwei Läufer auf kreuzenden Diagonalen: Such das Opfer, das die zweite öffnet."),
  fen="2kr3r/ppp1bppp/8/q4b2/8/2N5/PP1N1PPP/2KR3R b - - 0 1", prompts=[("The diagonal is open.", "Die Diagonale ist offen.")])

X("t2-mate-quiet-queen", "mate", 3, ("Build the net, then close it", "Knüpfe das Netz, dann zieh es zu"),
  ("White to move. There is no mate with checks. Find the quiet queen move after which mate cannot be stopped. (2 moves)", "Weiss am Zug. Mit Schachs gibt es kein Matt. Finde den ruhigen Damenzug, nach dem das Matt nicht mehr zu verhindern ist. (2 Züge)"),
  moves("Qf6 * f6g7", mate=True),
  ("Qf6! threatens Qg7#, supported by the bishop on h6. The bishop also covers f8, so the king cannot run, and no black piece reaches g7 or f8 in time. Queen on f6 and bishop on h6 around weak dark squares: remember this picture. A mating attack does not need a check on every move, only a threat that has no answer.",
   "Df6! droht Dg7#, gestützt vom Läufer h6. Der Läufer deckt auch f8, darum kann der König nicht weglaufen, und keine schwarze Figur kommt rechtzeitig nach g7 oder f8. Dame auf f6 und Läufer auf h6 um schwache dunkle Felder: Merk dir dieses Bild. Ein Mattangriff braucht nicht bei jedem Zug ein Schach, nur eine Drohung ohne Antwort."),
  [("Which squares does the bishop on h6 cover?", "Welche Felder deckt der Läufer h6?", "g7 and f8.", "g7 und f8."), ("Where must the queen stand to give mate on g7?", "Wo muss die Dame stehen, um auf g7 matt zu setzen?", "On f6 or anywhere on the line to g7.", "Auf f6 oder sonst auf einer Linie nach g7."), ("Can Black defend g7?", "Kann Schwarz g7 decken?", "No.", "Nein.")],
  [("Go to the dark square in front of f7.", "Geh auf das dunkle Feld vor f7.", "g7 h6")],
  ("Queen and bishop on the dark squares: a quiet threat can be mate.", "Dame und Läufer auf den dunklen Feldern: Eine ruhige Drohung kann Matt bedeuten."),
  fen="2r1r1k1/5p2/1p4pB/p3p1QP/3p2P1/1q1P4/5P2/4R1K1 w - - 1 39",
  prompts=[("Nothing guards g7.", "Nichts bewacht g7.")])

X("t2-mate-compare-bishop", "mate", 2, ("Mate or only check?", "Matt oder nur Schach?"),
  ("White plays Rd8+ in both positions. Only the black bishop stands differently: on b7 here, on b4 in the second position. Where is it mate?", "Weiss spielt in beiden Stellungen Td8+. Nur der schwarze Läufer steht anders: hier auf b7, in der zweiten Stellung auf b4. Wo ist es matt?"),
  choice(("first", "Only here, with the bishop on b7", "Nur hier, mit dem Läufer auf b7", True, "Right: this bishop cannot reach e8 or f8.", "Richtig: Dieser Läufer kommt weder nach e8 noch nach f8."),
         ("both", "In both positions", "In beiden Stellungen", False, "From b4 the bishop goes back to f8 and blocks, protected by the king.", "Von b4 geht der Läufer nach f8 zurück und blockt, vom König gedeckt."),
         ("second", "Only in the second position", "Nur in der zweiten Stellung", False, "There ...Bf8 stops the mate.", "Dort verhindert ...Lf8 das Matt.")),
  ("The pattern is the same, a king behind its own pawns. But a back-rank check can be answered by blocking on e8 or f8. The bishop on b7 moves on light squares and has no way to e8 in time, while the bishop on b4 returns to f8. Before you give material for a back-rank mate, check every black piece: can it capture on d8 or step in between?",
   "Das Bild ist dasselbe: ein König hinter seinen eigenen Bauern. Aber ein Grundreihenschach kann man durch Dazwischenziehen auf e8 oder f8 beantworten. Der Läufer b7 steht auf hellen Feldern und kommt nicht rechtzeitig nach e8, der Läufer b4 kehrt nach f8 zurück. Bevor du für ein Grundreihenmatt Material gibst, prüfe jede schwarze Figur: Kann sie auf d8 schlagen oder sich dazwischenstellen?"),
  [("Which squares lie between d8 and the king?", "Welche Felder liegen zwischen d8 und dem König?", "e8 and f8.", "e8 und f8."), ("Which of the two bishops can reach one of them in one move?", "Welcher der beiden Läufer erreicht eines davon in einem Zug?", "The one on b4.", "Der auf b4.")],
  [("Look for a block.", "Such ein Dazwischenziehen.", "e8 f8")],
  ("Check for blocks and captures before you call it mate.", "Prüfe Blocks und Schlagzüge, bevor du Matt sagst."),
  fen="6k1/1b3ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1", act="compare",
  compare=("6k1/5ppp/8/8/1b6/8/5PPP/3R2K1 w - - 0 1", "the same position with the bishop on b4", "dieselbe Stellung mit dem Läufer auf b4"))

X("t2-mate-defend-h7", "mate", 2, ("Now you are the one in danger", "Jetzt bist du in Gefahr"),
  ("Black to move. White threatens Qxh7 mate. Which moves defend?", "Schwarz am Zug. Weiss droht Dxh7 matt. Welche Züge verteidigen?"),
  choice(("nf6", "...Nf6", "...Sf6", True, "Good: the knight covers h7, develops and attacks the queen.", "Gut: Der Springer deckt h7, entwickelt sich und greift die Dame an.", "Nf6"),
         ("h6", "...h6", "...h6", True, "Good: the pawn leaves the danger square and attacks the knight. Nxf7 does not work here.", "Gut: Der Bauer verlässt das gefährliche Feld und greift den Springer an. Sxf7 geht hier nicht.", "h6"),
         ("g6", "...g6", "...g6", False, "It attacks the queen, but h7 is still covered twice: Qxh7 is mate.", "Das greift die Dame an, aber h7 bleibt zweimal angegriffen: Dxh7 ist matt.", "g6"),
         ("c5", "...c5", "...c5", False, "It ignores the threat: Qxh7 is mate.", "Das beachtet die Drohung nicht: Dxh7 ist matt.", "c5"), explore=True),
  ("If you know the mating patterns, you can also stop them. White needs queen and knight against h7. ...Nf6 adds a defender with tempo; ...h6 takes the target away. ...g6 only looks active: the queen captures on h7 anyway. Learn every pattern from both sides: what does the attacker need, and which piece can break it?",
   "Wer die Mattbilder kennt, kann sie auch verhindern. Weiss braucht Dame und Springer gegen h7. ...Sf6 bringt mit Tempo einen Verteidiger; ...h6 nimmt das Ziel weg. ...g6 sieht nur aktiv aus: Die Dame schlägt trotzdem auf h7. Lerne jedes Bild von beiden Seiten: Was braucht der Angreifer, und welche Figur kann es stören?"),
  [("Which two white pieces attack h7, and who protects it?", "Welche zwei weissen Figuren greifen h7 an, wer deckt es?", "Queen and knight; only the king protects it.", "Dame und Springer; nur der König deckt es."), ("Which developing move covers h7?", "Welcher Entwicklungszug deckt h7?", "A knight move to f6.", "Ein Springerzug nach f6.")],
  [("Add a defender or remove the target.", "Hol einen Verteidiger oder nimm das Ziel weg.", "h7")],
  ("Know the pattern from the other side: which piece breaks it?", "Kenne das Bild von der anderen Seite: Welche Figur stört es?"),
  fen="r1bq1rk1/pppn1ppp/8/3p2NQ/3P4/8/PPP2PPP/R1B1K2R b KQ - 0 1", act="opponent")
