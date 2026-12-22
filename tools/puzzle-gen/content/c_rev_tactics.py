"""Learning Path, phase 2 (22.12.2026): revision of existing exercises.
Applied in load.py after all modules. Ids never change; only the fields named here are replaced.
R(id, level=...) records the earlier level in "was", so that saved progress keeps its value
(see CATALOGUE in load.py and keepProgress() in js/puzzles/path.js).
Contents: the four chess errors found in phase 1, and own texts, levels and answers for the
generated Tactics exercises of the units (checkpoints and Review & Practice: phase 7)."""
from h import T, Q, H, MOVE, CHOICE, OPT, WHY

REV = {}


def R(id, title=None, task=None, qs=None, hints=None, expl=None, take=None, level=None, drop=(), **kw):
    d = dict(kw)
    if title: d["title"] = T(*title)
    if task: d["task"] = T(*task)
    if qs: d["questions"] = [Q(*q) for q in qs]
    if hints: d["hints"] = [H(*h) for h in hints]
    if expl: d["explanation"] = T(*expl)
    if take: d["takeaway"] = T(*take)
    REV[id] = (d, level, tuple(drop))


def good(*g):
    return [{"move": m, "text": T(en, de)} for m, en, de in g]


def fb(**k):
    return {m: T(*t) for m, t in k.items()}


def apply(puzzles):
    by = {p["id"]: p for p in puzzles}
    for pid, (d, level, drop) in REV.items():
        p = by[pid]
        for k in drop: p.pop(k, None)
        p.update(d)
        # template question of the generator ("After ... you win even faster"): removed from revised exercises
        why = p["answer"].get("whyBest")
        if why and any("win even faster" in o.get("why", {}).get("en", "") for o in why["options"]): del p["answer"]["whyBest"]
        if level and level != p["level"]:
            p["was"] = dict(p.get("was", {}), **{"1": p["level"]})
            p["level"] = level


# ---------------- Chess errors found in phase 1 ----------------
R("colle-sacrifice-works",
  line="d2d4 d7d5 g1f3 g8f6 e2e3 e7e6 f1d3 c7c5 c2c3 b8c6 b1d2 f8d6 e1g1 e8g8 d4c5 d6c5 e3e4 d8c7 f1e1 b7b6 e4e5 f6d7".split(),
  answer=dict(MOVE("d3h7"), goodMoves=good(
      ("d1e2", "Solid: the queen comes closer. But the h7 pawn has lost its best defender right now. Is there something more forcing?",
       "Solide: Die Dame kommt näher. Aber der Bauer h7 hat gerade seinen besten Verteidiger verloren. Gibt es etwas Zwingenderes?"),
      ("d2b3", "The knight hits the bishop on c5, but ...Ncxe5 takes a pawn. What does h7 look like now?",
       "Der Springer greift den Läufer c5 an, aber ...Scxe5 schlägt einen Bauern. Wie steht es jetzt um h7?")),
      whyBest=WHY("Why does the sacrifice work here?", "Warum funktioniert das Opfer hier?",
          ("g5", "Nothing black covers g5, so Ng5+ comes with check, and the rook on e1 protects e5.", "Keine schwarze Figur deckt g5, also kommt Sg5+ mit Schach, und der Turm e1 deckt e5.", True),
          ("mate", "It is mate at once.", "Es ist sofort matt.", False, "No: Black can decline with ...Kh8. White then keeps an extra pawn and the attack.", "Nein: Schwarz kann mit ...Kh8 ablehnen. Weiss behält dann einen Mehrbauern und den Angriff."),
          ("free", "The h7 pawn is not protected.", "Der Bauer h7 ist nicht gedeckt.", False, "The king protects it. White gives the bishop on purpose.", "Der König deckt ihn. Weiss gibt den Läufer mit Absicht."))),
  hints=[("Compare with the exercise before: who can cover g5 now?", "Vergleiche mit der Aufgabe davor: Wer kann g5 jetzt decken?", "g5 h7")],
  expl=("Bxh7+! This time nothing black covers g5. After 12...Kxh7 13.Ng5+ the knight and the queen (Qg4 or Qh5) attack a bare king, and the rook on e1 keeps e5 safe. Black does better with 12...Kh8, but White is a pawn up and the king stays open. The difference to the previous exercise is one square: the black queen no longer guards g5.",
        "Lxh7+! Diesmal deckt keine schwarze Figur das Feld g5. Nach 12...Kxh7 13.Sg5+ greifen Springer und Dame (Dg4 oder Dh5) einen nackten König an, und der Turm e1 hält e5 sicher. Besser ist 12...Kh8, aber Weiss hat einen Bauern mehr und der König bleibt offen. Der Unterschied zur vorigen Aufgabe ist ein einziges Feld: Die schwarze Dame bewacht g5 nicht mehr."),
  drop=("feedback",))
R("combo-trade-then-fork",
  answer=dict(MOVE("d1d7 d8d7 e4f6 * f6d7"), goodMoves=good(
      ("e4f6", "A good fork, but after ...Kf8 you must still choose the right capture: 2.Nxd7+ Ke7 only equalises. Which first move makes it simple?",
       "Eine gute Gabel, aber nach ...Kf8 musst du noch richtig schlagen: 2.Sxd7+ Ke7 gleicht nur aus. Welcher erste Zug macht es einfach?"))),
  expl=("Rxd7! Rxd7 and only then Nf6+: the knight checks the king and attacks the last rook, which nobody protects any more. The black g-pawn stands on g6, so nothing can take the knight. The other order is trickier: after 1.Nf6+ Kf8 the capture 2.Nxd7+? Ke7 leaves the knight pinned and attacked, and only 2.Rxd7 wins. Trade first, then fork.",
        "Txd7! Txd7 und erst dann Sf6+: Der Springer gibt Schach und greift den letzten Turm an, den niemand mehr deckt. Der schwarze g-Bauer steht auf g6, darum kann nichts den Springer schlagen. Die andere Reihenfolge ist heikler: Nach 1.Sf6+ Kf8 lässt 2.Sxd7+? Ke7 den Springer gefesselt und angegriffen stehen, nur 2.Txd7 gewinnt. Erst tauschen, dann gabeln."),
  take=("First remove the protector, then give the fork.", "Zuerst den Beschützer abtauschen, dann gabeln."))
R("pin-rook", fen="4k3/pp3pp1/2n5/4n3/8/8/PP3PKP/4R3 w - - 0 1",
  answer=MOVE("f2f4"), drop=("steps", "prompts"),   # one move: afterwards several captures win
  task=("Black's knight on e5 is protected, but it cannot move. Win it.", "Der schwarze Springer auf e5 ist gedeckt, aber er kann nicht ziehen. Gewinne ihn."),
  qs=[("Why can't the knight on e5 move?", "Warum kann der Springer auf e5 nicht ziehen?", "The rook on e1 would give check to the king behind it.", "Der Turm e1 würde dem König dahinter Schach geben."),
      ("Your rook could take, but the other knight takes back. Which cheaper piece can attack e5?", "Dein Turm könnte schlagen, aber der andere Springer schlägt zurück. Welche billigere Figur kann e5 angreifen?", "The f-pawn.", "Der f-Bauer.")],
  expl=("The knight on e5 is pinned: if it moved, your rook would give check to the king, and that is not allowed. Taking with the rook at once only trades it for the knight, because the knight on c6 takes back. f4 attacks the pinned piece with a pawn: it cannot run away, and next fxe5 wins it.",
        "Der Springer auf e5 ist gefesselt: Würde er ziehen, gäbe dein Turm dem König Schach, und das ist nicht erlaubt. Schlägst du sofort mit dem Turm, schlägt der Springer c6 zurück und du verlierst den Turm. f4 greift die gefesselte Figur mit einem Bauern an: Sie kann nicht weglaufen, und als Nächstes gewinnt fxe5."),
  feedback=fb(e1e5=("The knight on c6 takes back: a rook for a knight. Attack the pinned knight with something cheaper.", "Der Springer c6 schlägt zurück: ein Turm für einen Springer. Greif den gefesselten Springer mit etwas Billigerem an.")))
R("pin-bishop", fen="4k3/pp3ppp/2n5/1B6/3P4/8/5PPP/6K1 w - - 0 1",
  qs=[("What stands behind the knight on the diagonal from b5?", "Was steht hinter dem Springer auf der Diagonale von b5?", "The king on e8.", "Der König auf e8."),
      ("After Bxc6+ Black takes back. How can you win the knight without giving the bishop?", "Nach Lxc6+ schlägt Schwarz zurück. Wie gewinnst du den Springer, ohne den Läufer zu geben?", "Attack it with a pawn.", "Greif ihn mit einem Bauern an.")],
  expl=("d5 attacks the pinned knight on c6 with a pawn. It cannot move without exposing the king, so it is lost. Taking it at once with Bxc6+ bxc6 would only be an equal trade: a pinned piece does not run away, so you have time to attack it again.",
        "d5 greift den gefesselten Springer auf c6 mit einem Bauern an. Er kann nicht ziehen, ohne den König blosszustellen, also geht er verloren. Sofort Lxc6+ bxc6 wäre nur ein gleicher Tausch: Eine gefesselte Figur läuft nicht weg, du hast also Zeit, sie noch einmal anzugreifen."),
  feedback=fb(b5c6=("That only trades bishop for knight: ...bxc6. The knight is pinned and cannot run, so attack it once more.", "Das tauscht nur Läufer gegen Springer: ...bxc6. Der Springer ist gefesselt und kann nicht weg, also greif ihn noch einmal an.")))

# ---------------- What is loose? What is threatened? ----------------
R("lp-tac-bdab87", ("Two pieces under fire", "Zwei Figuren im Feuer"),
  ("White to move. Your queen on a7 and your rook on a5 are both attacked. Find the move that solves the problem.", "Weiss am Zug. Deine Dame a7 und dein Turm a5 sind beide angegriffen. Finde den Zug, der das Problem löst."),
  [("Which black piece attacks your queen, and is it protected?", "Welche schwarze Figur greift deine Dame an, und ist sie gedeckt?", "The bishop on d4; nobody protects it.", "Der Läufer d4; niemand deckt ihn."),
   ("If Black then takes your rook, which of your pieces stand on the diagonal a5-e1?", "Wenn Schwarz danach deinen Turm schlägt: Welche deiner Figuren stehen auf der Diagonale a5-e1?", "The knight on c3 and behind it the bishop on d2.", "Der Springer c3 und dahinter der Läufer d2.")],
  [("Can you take the attacker?", "Kannst du den Angreifer schlagen?", "a7 d4")],
  ("Qxd4! removes the attacker. Black may take the rook with ...Qxa5, but then the black queen stands opposite your bishop on d2: any knight move from c3 would uncover an attack on her, and Qxd6 is a threat as well. When two pieces hang, look first for a move that takes one of the attackers.",
   "Dxd4! beseitigt den Angreifer. Schwarz darf mit ...Dxa5 den Turm nehmen, aber dann steht seine Dame deinem Läufer d2 gegenüber: Jeder Springerzug von c3 deckt einen Angriff auf sie auf, und auch Dxd6 droht. Wenn zwei Figuren hängen, suche zuerst einen Zug, der einen der Angreifer schlägt."),
  ("Two pieces attacked? First check whether you can take an attacker.", "Zwei Figuren angegriffen? Prüfe zuerst, ob du einen Angreifer schlagen kannst."), level=3)
R("lp-opp-51f4e8", ("The knight has gone too far", "Der Springer ist zu weit gegangen"),
  ("White to move. First find what Black threatens, then the move that saves the most.", "Weiss am Zug. Finde zuerst, was Schwarz droht, und dann den Zug, der am meisten rettet."),
  [("Which black pawn attacks the knight on e5?", "Welcher schwarze Bauer greift den Springer e5 an?", "The pawn on d6.", "Der Bauer d6."),
   ("Is it enough to protect a knight that a pawn attacks?", "Reicht es, einen Springer zu decken, den ein Bauer angreift?", "No: Black happily gives a pawn for a knight.", "Nein: Schwarz gibt gern einen Bauern für einen Springer.")],
  [("The knight must leave. Which square also attacks something?", "Der Springer muss weg. Welches Feld greift auch etwas an?", "e5 g5")],
  ("Nf3 brings the knight to safety and hits the pawn on g5. f4 looks active because it protects the knight, but ...dxe5 fxe5 is a whole knight for a pawn. Protecting helps against an equal piece, not against a cheaper attacker.",
   "Sf3 bringt den Springer in Sicherheit und greift den Bauern g5 an. f4 sieht aktiv aus, weil es den Springer deckt, aber ...dxe5 fxe5 kostet einen ganzen Springer für einen Bauern. Decken hilft gegen eine gleichwertige Figur, nicht gegen einen billigeren Angreifer."),
  ("Attacked by a pawn: move the piece, protecting is not enough.", "Von einem Bauern angegriffen: Figur wegziehen, Decken reicht nicht."), level=2,
  answer=MOVE("e5f3"), feedback=fb(f2f4=("Now the knight is protected, but ...dxe5 still wins a knight for a pawn.", "Jetzt ist der Springer gedeckt, aber ...dxe5 gewinnt trotzdem einen Springer für einen Bauern."),
                                  e5f7=("Kxf7: the king simply takes the knight.", "Kxf7: Der König schlägt den Springer einfach.")), drop=("activity",))
R("lp-opp-8451cd", ("Three ideas, one real threat", "Drei Ideen, eine echte Drohung"),
  ("White to move. Three black moves look dangerous. Which one is the real threat?", "Weiss am Zug. Drei schwarze Züge sehen gefährlich aus. Welcher ist die echte Drohung?"),
  [("For each capture: what would you take back with?", "Bei jedem Schlagzug: Womit würdest du zurückschlagen?", "Qxc4 or Qxf2+ is answered by a queen capture.", "Dxc4 oder Dxf2+ wird mit einem Damenschlag beantwortet."),
   ("What would a black pawn on f3 attack?", "Was würde ein schwarzer Bauer auf f3 angreifen?", "The queen on e2 and the pawn on g2.", "Die Dame e2 und den Bauern g2.")],
  [("The threat is not a capture.", "Die Drohung ist kein Schlagzug.", "e2 g2")],
  ("The quiet pawn move ...f3 is the threat: it attacks the queen and g2 at the same time and tears open the king's shelter. The two queen captures only lose the queen. White's best answer is Be6: the bishop leaves the c-file and is ready for Bf5+. Judge a threat by what happens after your reply, not by how loud the move is.",
   "Der stille Bauernzug ...f3 ist die Drohung: Er greift gleichzeitig die Dame und g2 an und reisst die Deckung des Königs auf. Die beiden Damenschläge verlieren nur die Dame. Am besten antwortet Weiss mit Le6: Der Läufer verlässt die c-Linie und ist bereit für Lf5+. Beurteile eine Drohung danach, was nach deiner Antwort passiert, nicht danach, wie laut der Zug ist."),
  ("A capture you can answer is not a threat. A quiet double attack is.", "Ein Schlagzug mit guter Antwort ist keine Drohung. Ein stiller Doppelangriff schon."),
  answer=CHOICE(OPT("a", "...Qxc4", "...Dxc4", False, "Your queen on e2 protects the bishop: Qxc4 wins the queen.", "Deine Dame e2 deckt den Läufer: Dxc4 gewinnt die Dame."),
                OPT("b", "...Qxf2+", "...Dxf2+", False, "Your queen takes back on f2: Black has lost the queen for a pawn.", "Deine Dame schlägt auf f2 zurück: Schwarz hat die Dame für einen Bauern verloren."),
                OPT("c", "...f3", "...f3", True, "Yes: queen and g2 are attacked by one pawn.", "Ja: Dame und g2 werden von einem Bauern angegriffen.")))
R("lp-opp-af33f4", ("What is White building?", "Was baut Weiss auf?"),
  ("Black to move. White has just put a knight on g5. Which white move would hurt most if you did nothing?", "Schwarz am Zug. Weiss hat gerade einen Springer auf g5 gestellt. Welcher weisse Zug täte am meisten weh, wenn du nichts tust?"),
  [("Which square next to your king does the knight already attack?", "Welches Feld bei deinem König greift der Springer schon an?", "h7.", "h7."),
   ("Who protects that square, and which white piece could attack it too?", "Wer deckt dieses Feld, und welche weisse Figur könnte es auch angreifen?", "Only the king; the queen from h5.", "Nur der König; die Dame von h5 aus.")],
  [("Count attackers and defenders of h7 after each option.", "Zähle nach jeder Option Angreifer und Verteidiger von h7.", "h5 h7")],
  ("Qh5 brings a second attacker against h7, which only the king protects. Black's calm answer is ...Bd7 (or ...Bc8): with the bishop off e6, ...h6 can chase the knight without allowing Nxe6. A single attacker near your king is a visitor; a second one is a threat.",
   "Dh5 bringt einen zweiten Angreifer gegen h7, das nur der König deckt. Die ruhige Antwort ist ...Ld7 (oder ...Lc8): Steht der Läufer nicht mehr auf e6, kann ...h6 den Springer vertreiben, ohne Sxe6 zu erlauben. Ein einzelner Angreifer beim König ist ein Besucher, ein zweiter ist eine Drohung."),
  ("Count attackers near your king: the second one makes the threat.", "Zähle die Angreifer beim König: Der zweite macht die Drohung."),
  answer=CHOICE(OPT("a", "b4", "b4", False, "It takes space on the queenside, but you can answer calmly.", "Das gewinnt Raum am Damenflügel, aber du kannst ruhig antworten."),
                OPT("b", "Nxe6", "Sxe6", False, "...fxe6 takes back: bishop for knight, and the attacker is gone.", "...fxe6 schlägt zurück: Läufer gegen Springer, und der Angreifer ist weg."),
                OPT("c", "Qh5", "Dh5", True, "Yes: queen and knight both hit h7.", "Ja: Dame und Springer greifen beide h7 an.")))
R("lp-opp-7e950a", ("Your queen is attacked", "Deine Dame ist angegriffen"),
  ("White to move. The pawn on f5 attacks your queen. Many squares are possible. Which one leaves Black no time?", "Weiss am Zug. Der Bauer f5 greift deine Dame an. Viele Felder sind möglich. Welches lässt Schwarz keine Zeit?"),
  [("Which black piece stands on the diagonal from g5?", "Welche schwarze Figur steht auf der Diagonale von g5?", "The queen on e7.", "Die Dame e7."),
   ("What does Black want after a normal retreat like Qf3?", "Was will Schwarz nach einem normalen Rückzug wie Df3?", "...f4, hitting the bishop on e3 and gaining time.", "...f4 mit Angriff auf den Läufer e3 und Zeitgewinn.")],
  [("Move the queen and attack the other queen.", "Zieh die Dame und greif die andere Dame an.", "g4 g5 e7")],
  ("Qg5! escapes and offers a queen trade. Without queens Black's active pieces have no attack, and your pawns on a6 and e6 become strong. After Qf3 Black gains time with ...f4. An attacked piece should move to a square where it asks a question.",
   "Dg5! entkommt und bietet Damentausch an. Ohne Damen haben die aktiven schwarzen Figuren keinen Angriff mehr, und deine Bauern a6 und e6 werden stark. Nach Df3 gewinnt Schwarz mit ...f4 Zeit. Eine angegriffene Figur sollte auf ein Feld ziehen, auf dem sie eine Frage stellt."),
  ("Retreat with a question: attack something when you move away.", "Rückzug mit Frage: Greif beim Wegziehen etwas an."),
  answer=MOVE("g4g5"), feedback=fb(g4f3=("Safe, but ...f4 attacks your bishop with tempo.", "Sicher, aber ...f4 greift deinen Läufer mit Tempo an."), d4f5=("Bold: after ...Bxf5 the queen is attacked again and Black gets full play.", "Mutig: Nach ...Lxf5 ist die Dame wieder angegriffen, und Schwarz hat volles Spiel.")), drop=("activity",))
R("lp-opp-766754", ("The pawn that holds everything", "Der Bauer, der alles hält"),
  ("Black to move. Which capture is White really threatening?", "Schwarz am Zug. Welchen Schlagzug droht Weiss wirklich?"),
  [("How many white pieces attack the pawn on d4?", "Wie viele weisse Figuren greifen den Bauern d4 an?", "Three: queen, rook and knight.", "Drei: Dame, Turm und Springer."),
   ("Start with the cheapest attacker. What would the knight attack from d4?", "Beginne mit dem billigsten Angreifer. Was würde der Springer von d4 aus angreifen?", "The pawns on c6 and f5.", "Die Bauern c6 und f5.")],
  [("Compare what White gives and gets with each capture.", "Vergleiche bei jedem Schlagzug, was Weiss gibt und bekommt.", "d4")],
  ("Nxd4 is the threat: White captures with the cheapest piece, and from d4 the knight hits c6 and f5. Taking with the rook costs the exchange after ...Bxd4. Qxf5 is a second threat to keep in mind. Black's best answer is ...Qb5: a queen trade takes the sting out of the attack. When several pieces can capture, the cheapest one shows the real threat.",
   "Sxd4 ist die Drohung: Weiss schlägt mit der billigsten Figur, und von d4 aus trifft der Springer c6 und f5. Schlägt der Turm, kostet das nach ...Lxd4 die Qualität. Dxf5 ist eine zweite Drohung, die du im Blick behalten musst. Am besten antwortet Schwarz mit ...Db5: Ein Damentausch nimmt dem Angriff die Kraft. Wenn mehrere Figuren schlagen können, zeigt die billigste die echte Drohung."),
  ("Ask first what the cheapest attacker can take.", "Frag zuerst, was der billigste Angreifer schlagen kann."),
  answer=CHOICE(OPT("a", "Nxd4", "Sxd4", True, "Yes: a pawn is won, and the knight stands beautifully.", "Ja: Ein Bauer ist gewonnen, und der Springer steht wunderbar."),
                OPT("b", "Rxd4", "Txd4", False, "...Bxd4 takes back: a rook for bishop and pawn.", "...Lxd4 schlägt zurück: ein Turm für Läufer und Bauer."),
                OPT("c", "Qxc6", "Dxc6", False, "It wins a pawn too, but the queen leaves the centre and d4 stays strong. It is the smaller problem.", "Das gewinnt auch einen Bauern, aber die Dame verlässt das Zentrum und d4 bleibt stark. Es ist das kleinere Problem.")))
R("lp-opp-0e343f", ("King and rook on one file", "König und Turm auf einer Linie"),
  ("Black to move. White's king stands behind its own rook. Find the move that uses it.", "Schwarz am Zug. Der weisse König steht hinter seinem eigenen Turm. Finde den Zug, der das ausnutzt."),
  [("Why can't the rook on d5 leave the d-file if a black rook stands on d8?", "Warum kann der Turm d5 die d-Linie nicht verlassen, wenn ein schwarzer Turm auf d8 steht?", "The king on d1 would be in check.", "Der König d1 stünde im Schach."),
   ("Which of your rooks is not working yet?", "Welcher deiner Türme arbeitet noch nicht?", "The rook on h8.", "Der Turm h8.")],
  [("Bring the lazy rook to the file of the white king.", "Bring den faulen Turm auf die Linie des weissen Königs.", "h8 d8")],
  ("...Rhd8! brings the last piece into play and pins the rook on d5 to the king. After Rxd8 Rxd8+ the white king must step aside, and the black rook enters on d2. The rook on c8 keeps an eye on the knight on c7 at the same time. A pin often starts with a simple developing move.",
   "...Thd8! bringt die letzte Figur ins Spiel und fesselt den Turm d5 an den König. Nach Txd8 Txd8+ muss der weisse König ausweichen, und der schwarze Turm dringt auf d2 ein. Der Turm c8 behält gleichzeitig den Springer c7 im Auge. Eine Fesselung beginnt oft mit einem einfachen Entwicklungszug."),
  ("King behind a piece on an open file: put a rook there.", "König hinter einer Figur auf offener Linie: Stell einen Turm dorthin."),
  answer=MOVE("h8d8"), feedback=fb(c8d8=("The right idea with the wrong rook: this one was busy watching the knight on c7.", "Die richtige Idee mit dem falschen Turm: Dieser hat den Springer c7 bewacht.")), drop=("activity",))
R("lp-opp-a89684", ("A bishop on a busy square", "Ein Läufer auf einem heissen Feld"),
  ("White to move. The rook on c4 attacks your bishop. Find the retreat that gains time.", "Weiss am Zug. Der Turm c4 greift deinen Läufer an. Finde den Rückzug, der Zeit gewinnt."),
  [("Which squares can the bishop reach safely?", "Welche Felder erreicht der Läufer sicher?", "Among others d3, b1 and b7.", "Unter anderem d3, b1 und b7."),
   ("From which of them does it attack the rook?", "Von welchem aus greift er den Turm an?", "From d3.", "Von d3.")],
  [("Attack the attacker.", "Greif den Angreifer an.", "c4 e4")],
  ("Bd3 saves the bishop, and now the rook on c4 is attacked and must move. White is a little worse, but every gained move helps. The pawn on e2 protects the bishop, so the rook on d8 cannot take it.",
   "Ld3 rettet den Läufer, und jetzt ist der Turm c4 angegriffen und muss ziehen. Weiss steht etwas schlechter, aber jeder gewonnene Zug hilft. Der Bauer e2 deckt den Läufer, darum kann der Turm d8 ihn nicht schlagen."),
  ("The best retreat attacks the attacker.", "Der beste Rückzug greift den Angreifer an."), level=2,
  answer=dict(MOVE("e4d3"), goodMoves=good(("e4b7", "Playable: the bishop is safe and takes a pawn. But which retreat also attacks the rook?", "Spielbar: Der Läufer ist sicher und schlägt einen Bauern. Aber welcher Rückzug greift auch den Turm an?"))), drop=("activity",))
R("lp-opp-867429", ("One move from disaster", "Ein Zug vor der Katastrophe"),
  ("Black to move. Your b-pawn wants to run. But first: what does White threaten?", "Schwarz am Zug. Dein b-Bauer will laufen. Aber zuerst: Was droht Weiss?"),
  [("Which squares does your king still have?", "Welche Felder hat dein König noch?", "None at the moment.", "Im Moment keines."),
   ("Which rook move prepares a check on the back rank?", "Welcher Turmzug bereitet ein Schach auf der Grundreihe vor?", "The one along the 7th rank to the h-file.", "Der auf der 7. Reihe zur h-Linie.")],
  [("The pawn on f6 and the bishop on g6 take squares from your king.", "Der Bauer f6 und der Läufer g6 nehmen deinem König Felder.", "f8 h8")],
  ("Rh7 threatens Rh8 mate, and after ...Kg8 White continues f7+ Kf8 Rh8+. ...e5 opens the 6th row for the rook on d6 and gives counterplay. The natural ...b2 is weaker because of Rf7+ Kg8 Ra7. In a race, first check whether your opponent needs fewer moves than you.",
   "Th7 droht Th8 matt, und nach ...Kg8 geht Weiss mit f7+ Kf8 Th8+ weiter. ...e5 öffnet dem Turm d6 die 6. Reihe und gibt Gegenspiel. Das natürliche ...b2 ist schwächer wegen Tf7+ Kg8 Ta7. Prüfe im Wettlauf zuerst, ob dein Gegner weniger Züge braucht als du."),
  ("Before you race, count your opponent's moves to mate.", "Bevor du losläufst: Zähle die Züge bis zum Matt deines Gegners."),
  answer=CHOICE(OPT("a", "Rb7", "Tb7", False, "It attacks the pawn, but the king gets time to breathe.", "Das greift den Bauern an, aber der König bekommt Zeit zum Atmen."),
                OPT("b", "f3", "f3", False, "It guards e4, but threatens nothing yet.", "Das deckt e4, droht aber noch nichts."),
                OPT("c", "Rh7", "Th7", True, "Yes: it threatens Rh8 mate.", "Ja: Es droht Th8 matt.")))

# ---------------- Active defence ----------------
R("lp-tac-071ee2", ("First the simple question", "Zuerst die einfache Frage"),
  ("Black to move. A white bishop stands on b7. Clever moves and simple moves are possible. What is right?", "Schwarz am Zug. Ein weisser Läufer steht auf b7. Schlaue und einfache Züge sind möglich. Was ist richtig?"),
  [("Who protects the bishop on b7?", "Wer deckt den Läufer b7?", "Nobody.", "Niemand."), ("What does White threaten if you wait?", "Was droht Weiss, wenn du wartest?", "To take on a6 and push the c-pawn.", "Auf a6 zu schlagen und den c-Bauern vorzustossen.")],
  [("Check the simplest capture first.", "Prüfe zuerst den einfachsten Schlagzug.", "c7 b7")],
  ("...Rxb7 takes the bishop, and material is level again. Moves like ...Rb8 look active, but the bishop then takes on a6 and White's pawns run. The first defensive question is always the simplest: can I just take the piece?",
   "...Txb7 schlägt den Läufer, und das Material ist wieder ausgeglichen. Züge wie ...Tb8 sehen aktiv aus, aber dann schlägt der Läufer auf a6 und die weissen Bauern laufen. Die erste Frage in der Verteidigung ist immer die einfachste: Kann ich die Figur einfach nehmen?"),
  ("First question in defence: can I simply take it?", "Erste Frage in der Verteidigung: Kann ich einfach schlagen?"), level=1,
  feedback=fb(f8b8=("The bishop escapes with Bxa6, and White is four pawns up.", "Der Läufer entkommt mit Lxa6, und Weiss hat vier Bauern mehr.")))
R("lp-tac-a9ac12", ("Which piece takes?", "Womit schlagen?"),
  ("Black to move. Both the queen on d6 and the bishop on e5 can be taken. Only one capture keeps the balance.", "Schwarz am Zug. Die Dame d6 und der Läufer e5 können beide geschlagen werden. Nur ein Schlagzug hält das Gleichgewicht."),
  [("What happens after ...Bxe5? Who takes back?", "Was passiert nach ...Lxe5? Wer schlägt zurück?", "The white queen takes back and stays on the board.", "Die weisse Dame schlägt zurück und bleibt auf dem Brett."),
   ("After ...Qxd6 Bxd6, what is on the long diagonal from f6?", "Was steht nach ...Dxd6 Lxd6 auf der langen Diagonale von f6?", "The rook on a1, no longer covered.", "Der Turm a1, nicht mehr abgeschirmt.")],
  [("Play it through: which capture opens the diagonal to a1?", "Spiel es durch: Welcher Schlagzug öffnet die Diagonale nach a1?", "f6 a1")],
  ("...Qxd6! Bxd6 moves the white bishop off the long diagonal, and ...Bxa1 follows. White takes on f8, and the material is equal. ...Bxe5? Qxe5 loses a piece for nothing. In defence do not only ask whether you can take, but what the recapture opens.",
   "...Dxd6! Lxd6 lenkt den weissen Läufer von der langen Diagonale weg, und ...Lxa1 folgt. Weiss schlägt auf f8, und das Material ist gleich. ...Lxe5? Dxe5 verliert eine Figur für nichts. Frag in der Verteidigung nicht nur, ob du schlagen kannst, sondern was das Zurückschlagen öffnet."),
  ("Look at what the recapture opens.", "Schau, was das Zurückschlagen öffnet."), level=2,
  feedback=fb(f6e5=("Qxe5 takes back, and White has won a piece.", "Dxe5 schlägt zurück, und Weiss hat eine Figur gewonnen.")))
R("lp-tac-67a9ba", ("The queen gives a check", "Die Dame gibt Schach"),
  ("White to move. Black's queen on a5 gives check and also looks at your knight on b5. Solve both problems.", "Weiss am Zug. Die schwarze Dame a5 gibt Schach und schielt auf deinen Springer b5. Löse beide Probleme."),
  [("Which moves answer the check?", "Welche Züge beantworten das Schach?", "Blocks on c3 or d2, or a king move.", "Dazwischenziehen auf c3 oder d2 oder ein Königszug."),
   ("Which block also takes the knight out of danger?", "Welches Dazwischenziehen bringt auch den Springer aus der Gefahr?", "The one with the knight itself.", "Das mit dem Springer selbst.")],
  [("Let the endangered piece do the blocking.", "Lass die gefährdete Figur selbst dazwischenziehen.", "b5 c3")],
  ("Nc3! blocks the check with the piece that was in danger. After c3 or Nd2 the check is also answered, but ...Qxb5 wins the knight. A good defence solves two problems with one move.",
   "Sc3! blockt das Schach mit genau der Figur, die in Gefahr war. Auch c3 oder Sd2 beantworten das Schach, aber dann gewinnt ...Dxb5 den Springer. Eine gute Verteidigung löst zwei Probleme mit einem Zug."),
  ("Block with the piece that is in danger.", "Blocke mit der Figur, die in Gefahr ist."), level=2,
  feedback=fb(c2c3=("The check is answered, but ...Qxb5 takes the knight.", "Das Schach ist beantwortet, aber ...Dxb5 schlägt den Springer."), f3d2=("The check is answered, but ...Qxb5 takes the knight.", "Das Schach ist beantwortet, aber ...Dxb5 schlägt den Springer.")))
R("lp-tac-fa4de6", ("A knight in your camp", "Ein Springer in deinem Lager"),
  ("White to move. The black knight on c4 looks strong. What do you do about it?", "Weiss am Zug. Der schwarze Springer c4 sieht stark aus. Was machst du mit ihm?"),
  [("Does any black piece protect the knight?", "Deckt eine schwarze Figur den Springer?", "No.", "Nein."), ("What does it do to your b2 pawn and your pieces if it stays?", "Was macht er mit deinem Bauern b2 und deinen Figuren, wenn er bleibt?", "It can take b2 or jump to e5 and b6 safely.", "Er kann b2 schlagen oder sicher nach e5 und b6 springen.")],
  [("Follow your queen's diagonal.", "Folge der Diagonale deiner Dame.", "e2 c4")],
  ("Qxc4 simply wins the knight back. If White plays an attacking move such as f4 or Bg5 first, the knight steps to safety and Black stays a piece up. Before starting your own plan, collect what is offered.",
   "Dxc4 gewinnt den Springer einfach zurück. Spielt Weiss zuerst einen Angriffszug wie f4 oder Lg5, bringt sich der Springer in Sicherheit, und Schwarz behält eine Figur mehr. Nimm zuerst, was angeboten wird, und beginne dann deinen Plan."),
  ("A strong-looking piece without protection is just loose.", "Eine stark aussehende Figur ohne Deckung hängt einfach."), level=1)
R("lp-tac-835184", ("The knight next to your king", "Der Springer neben deinem König"),
  ("Black to move. The white knight on c6 is about to jump away with check. Find the right answer.", "Schwarz am Zug. Der weisse Springer c6 will gleich mit Schach wegspringen. Finde die richtige Antwort."),
  [("Which white piece stands behind the knight on the c-file?", "Welche weisse Figur steht auf der c-Linie hinter dem Springer?", "The rook on c2.", "Der Turm c2."), ("Which of your pieces can take on c6?", "Welche deiner Figuren kann auf c6 schlagen?", "The b7 pawn, and the king only if c6 were not covered by the rook.", "Der Bauer b7; der König nicht, denn der Turm deckt c6.")],
  [("Take with the piece that also closes the file.", "Schlag mit der Figur, die auch die Linie schliesst.", "b7 c6")],
  ("...bxc6 takes the knight and closes the c-file at the same time. A king move only helps White: the knight leaves with a double purpose and Black stays a piece down. A pawn that takes near the king often closes the dangerous line too.",
   "...bxc6 schlägt den Springer und schliesst gleichzeitig die c-Linie. Ein Königszug hilft nur Weiss: Der Springer zieht mit Gewinn weg, und Schwarz bleibt eine Figur im Nachteil. Ein Bauer, der beim König schlägt, schliesst oft auch die gefährliche Linie."),
  ("Take the attacker and close the line.", "Schlag den Angreifer und schliess die Linie."), level=1)
R("lp-tac-ea55fc", ("The strong knight", "Der starke Springer"),
  ("White to move. The knight on e4 protects Black's whole centre. Find the capture that takes the strength out of the position.", "Weiss am Zug. Der Springer e4 stützt das ganze schwarze Zentrum. Finde den Schlagzug, der der Stellung die Kraft nimmt."),
  [("What would Black play if you did nothing?", "Was würde Schwarz spielen, wenn du nichts tust?", "...f5, and the knight stays on e4 for good.", "...f5, und der Springer bleibt für immer auf e4."),
   ("Your bishop on d3 has two tasks. Which one matters now?", "Dein Läufer d3 hat zwei Aufgaben. Welche zählt jetzt?", "Removing the knight.", "Den Springer zu beseitigen.")],
  [("Take before Black supports the knight.", "Schlag, bevor Schwarz den Springer stützt.", "d3 e4")],
  ("Bxe4 removes Black's best piece before ...f5 protects it. The rook on e8 can take back, but the king on d7 stands in the middle, and Qa4+ or a rook on the d-file comes with tempo. Clever sacrifices like c5 are not needed: the direct capture is the strongest defence.",
   "Lxe4 beseitigt die beste schwarze Figur, bevor ...f5 sie deckt. Der Turm e8 kann zurückschlagen, aber der König d7 steht in der Mitte, und Da4+ oder ein Turm auf der d-Linie kommt mit Tempo. Schlaue Opfer wie c5 braucht es nicht: Der direkte Schlagzug ist die stärkste Verteidigung."),
  ("Trade the opponent's best piece before it gets support.", "Tausche die beste Figur des Gegners, bevor sie gestützt wird."), level=2)
R("lp-tac-dc4e1a", ("Captures everywhere", "Überall Schlagzüge"),
  ("White to move. Rooks and bishops attack each other. Work out which capture must come first.", "Weiss am Zug. Türme und Läufer greifen sich gegenseitig an. Finde heraus, welcher Schlagzug zuerst kommen muss."),
  [("What happens after Bxb7: which black capture comes with check?", "Was passiert nach Lxb7: Welcher schwarze Schlagzug kommt mit Schach?", "...Rxc1+.", "...Txc1+."), ("Which capture takes that check away?", "Welcher Schlagzug nimmt dieses Schach weg?", "The one on c6.", "Der auf c6.")],
  [("Remove the piece that can take with check.", "Beseitige die Figur, die mit Schach schlagen kann.", "c6 c1")],
  ("Rxc6! comes first, because the rook on c6 was the only black piece that could capture with check. After ...Bxc6 Bxb7 Bxb7 Nxh5 material is about equal. The natural Bxb7? runs into ...Rxc1+, and Black wins. When many captures are possible, deal with the one that gives check.",
   "Txc6! kommt zuerst, denn der Turm c6 war die einzige schwarze Figur, die mit Schach schlagen konnte. Nach ...Lxc6 Lxb7 Lxb7 Sxh5 ist das Material etwa gleich. Das natürliche Lxb7? läuft in ...Txc1+, und Schwarz gewinnt. Sind viele Schlagzüge möglich, kümmere dich zuerst um den mit Schach."),
  ("Many captures? The one with check decides the order.", "Viele Schlagzüge? Der mit Schach bestimmt die Reihenfolge."),
  feedback=fb(a6b7=("...Rxc1+ comes with check, and you have no time to take anything else.", "...Txc1+ kommt mit Schach, und du hast keine Zeit, noch etwas zu schlagen.")))
R("lp-tac-f0ac60", ("Checks that bring something home", "Schachs, die etwas einbringen"),
  ("White to move. You are behind and need checks. Which check drives the king to a square where the next one wins a piece?", "Weiss am Zug. Du liegst zurück und brauchst Schachs. Welches Schach treibt den König auf ein Feld, auf dem das nächste eine Figur gewinnt?"),
  [("Which black piece has no protection?", "Welche schwarze Figur ist ungedeckt?", "The knight on h4.", "Der Springer h4."), ("From which corner would the queen attack king and knight on different lines?", "Von welcher Ecke aus greift die Dame König und Springer auf verschiedenen Linien an?", "From h8.", "Von h8.")],
  [("The first check must let the queen reach the h-file.", "Das erste Schach muss der Dame den Weg zur h-Linie öffnen.", "h8 h4")],
  ("Qf8+! The king usually goes to e5, then Qh8+ checks along the diagonal and looks down the h-file at the loose knight. After one more king move the queen collects it. Checks from the wrong side, like Qa1+ or Qb2+, only help Black to play ...e5. In defence choose checks with a target, not just any check.",
   "Df8+! Der König geht meist nach e5, dann gibt Dh8+ auf der Diagonale Schach und schaut auf der h-Linie zum ungedeckten Springer. Nach dem nächsten Königszug holt die Dame ihn ab. Schachs von der falschen Seite, wie Da1+ oder Db2+, helfen Schwarz nur zu ...e5. Wähle in der Verteidigung Schachs mit einem Ziel, nicht irgendeines."),
  ("Choose the check that has a target.", "Wähle das Schach, das ein Ziel hat."),
  feedback=fb(a3a1=("...e5 blocks, and the check has achieved nothing.", "...e5 blockt, und das Schach hat nichts erreicht."), a3b2=("...e5 blocks, and the check has achieved nothing.", "...e5 blockt, und das Schach hat nichts erreicht.")))

# ---------------- Checkmate patterns ----------------
def P1(en, de): return [T(en, de)]


R("lp-tac-c77e6f", ("Mate in one in a real game", "Matt in einem Zug in einer echten Partie"),
  ("White to move. Your rook on c1 is attacked, but you do not need to defend it.", "Weiss am Zug. Dein Turm c1 ist angegriffen, aber du musst ihn nicht verteidigen."),
  [("What closes in the black king?", "Was sperrt den schwarzen König ein?", "Its own pawns on g7 and h7.", "Die eigenen Bauern g7 und h7."), ("Who protects the rook on e8?", "Wer deckt den Turm e8?", "Nobody.", "Niemand.")],
  [("Think of the back-rank mate.", "Denk an das Grundreihenmatt.", "e8 h8")],
  ("Qxe8# is a back-rank mate: the queen takes the only guard of the last row, and g7 and h7 are blocked by Black's own pawns. In a real position the pattern is hidden among many pieces, but the picture is the same as in the simple exercise.",
   "Dxe8# ist ein Grundreihenmatt: Die Dame schlägt den einzigen Wächter der letzten Reihe, und g7 und h7 sind von den eigenen Bauern versperrt. In einer echten Stellung versteckt sich das Bild zwischen vielen Figuren, aber es ist dasselbe wie in der einfachen Aufgabe."),
  ("Your piece is attacked? First check whether you can give mate.", "Deine Figur ist angegriffen? Prüfe zuerst, ob du matt setzen kannst."), level=1)
R("lp-tac-0d6748", ("A net on the edge", "Ein Netz am Rand"),
  ("White to move. Drive the king to the edge of the board and close the net. (3 moves)", "Weiss am Zug. Treib den König an den Rand und schliess das Netz. (3 Züge)"),
  [("Which piece takes b8, c8 and the whole last row away?", "Welche Figur nimmt b8, c8 und die ganze letzte Reihe weg?", "The rook on e8 after the first check.", "Der Turm auf e8 nach dem ersten Schach."), ("Which rook waits for the king on the a-file?", "Welcher Turm wartet auf der a-Linie auf den König?", "The rook on c4.", "Der Turm c4.")],
  [("Rook, knight, rook: every check takes more squares.", "Turm, Springer, Turm: Jedes Schach nimmt mehr Felder.", "e8 d6 a4")],
  ("Re8+ Kb7 Nd6+ Ka6 Ra4#. The rook closes the last row, the knight covers b7 and b5, and the second rook gives mate on the edge. No single check wins, but each one leaves the king fewer squares. That is how a mating net is built.",
   "Te8+ Kb7 Sd6+ Ka6 Ta4#. Der Turm sperrt die letzte Reihe, der Springer deckt b7 und b5, und der zweite Turm setzt am Rand matt. Kein einzelnes Schach gewinnt, aber jedes lässt dem König weniger Felder. So entsteht ein Mattnetz."),
  ("Do not chase the king: take squares away from it.", "Jage den König nicht: Nimm ihm Felder weg."),
  prompts=[T("The king has b7 only. Which piece joins with check?", "Der König hatte nur b7. Welche Figur kommt mit Schach dazu?"), T("The king is on the edge. Who closes the a-file?", "Der König steht am Rand. Wer schliesst die a-Linie?")])
R("lp-tac-0e3016", ("Two bishops, two diagonals", "Zwei Läufer, zwei Diagonalen"),
  ("White to move. Mate in 2 with the bishop pair.", "Weiss am Zug. Matt in 2 mit dem Läuferpaar."),
  [("Which squares does the knight on d7 take from the black king?", "Welche Felder nimmt der Springer d7 dem schwarzen König?", "f8 and f6.", "f8 und f6."), ("Which diagonal leads to g8?", "Welche Diagonale führt nach g8?", "The one from d5.", "Die von d5.")],
  [("First the long diagonal, then the one to g8.", "Zuerst die lange Diagonale, dann die nach g8.", "e5 d5")],
  ("Bxe5+ Kg8 Bd5#. One bishop covers g7 and h8, the other g8 and f7, and the knight closes f8. Two bishops on neighbouring diagonals leave the king in the corner no square of either colour.",
   "Lxe5+ Kg8 Ld5#. Ein Läufer deckt g7 und h8, der andere g8 und f7, und der Springer sperrt f8. Zwei Läufer auf benachbarten Diagonalen lassen dem König in der Ecke kein Feld, weder ein helles noch ein dunkles."),
  ("The bishop pair covers both colours around the king.", "Das Läuferpaar deckt beide Farben um den König."), level=2,
  prompts=P1("Now the king stands on a light square. Which bishop is responsible?", "Jetzt steht der König auf einem hellen Feld. Welcher Läufer ist zuständig?"))
R("lp-tac-99d74e", ("Queen and bishop at the door", "Dame und Läufer vor der Tür"),
  ("Black to move. White's queen attacks your bishop on f5. Mate in 2.", "Schwarz am Zug. Die weisse Dame greift deinen Läufer f5 an. Matt in 2."),
  [("Where can the white king go now?", "Wohin kann der weisse König jetzt gehen?", "Nowhere: the queen on h2 covers g1 and the second row as far as e2.", "Nirgendwohin: Die Dame h2 deckt g1 und die zweite Reihe bis e2."), ("Which move gives check and protects the square next to the king?", "Welcher Zug gibt Schach und deckt ein Feld neben dem König?", "The bishop capture on h3 covers g2.", "Das Läuferschlagen auf h3 deckt g2.")],
  [("The attacked bishop can move with check.", "Der angegriffene Läufer kann mit Schach ziehen.", "h3 g2")],
  ("...Bxh3+ Bg2 Qxg2#. The attacked bishop leaves with check and supports the queen on g2. White can only block, and the queen, protected by the bishop, gives mate next to the king. Queen plus a supporter right beside the king: that is the most common mate of all.",
   "...Lxh3+ Lg2 Dxg2#. Der angegriffene Läufer zieht mit Schach weg und stützt die Dame auf g2. Weiss kann nur dazwischenziehen, und die gedeckte Dame setzt neben dem König matt. Dame mit Unterstützung direkt beim König: Das ist das häufigste Matt überhaupt."),
  ("Queen next to the king, protected: look for that picture.", "Dame neben dem König, gedeckt: Such dieses Bild."), level=2,
  prompts=P1("White has blocked. Is the blocking piece safe?", "Weiss hat dazwischengezogen. Steht die Figur sicher?"))
R("lp-tac-7f27b9", ("The king in the middle of the board", "Der König mitten auf dem Brett"),
  ("Black to move. White's king on f4 has wandered too far. Find the forced mate. (3 moves)", "Schwarz am Zug. Der weisse König auf f4 hat sich zu weit vorgewagt. Finde das erzwungene Matt. (3 Züge)"),
  [("Which squares does the queen on e2 already take away?", "Welche Felder nimmt die Dame e2 schon weg?", "e4, e3 and e5 among others.", "Unter anderem e4, e3 und e5."), ("Which white piece could you force onto the flight square g4?", "Welche weisse Figur könntest du auf das Fluchtfeld g4 zwingen?", "The bishop from f5.", "Den Läufer von f5.")],
  [("Give the rook to block the king's own exit.", "Gib den Turm, damit der König seinen eigenen Ausgang versperrt.", "g4 h6")],
  ("...Rxg4+! Bxg4 forces the white bishop onto g4, where it blocks its own king. Then ...Bh6+ Rg5 fxg5# closes the net, and a pawn gives mate. The idea is the same as in the smothered mate: make the opponent's pieces take squares from their own king.",
   "...Txg4+! Lxg4 zwingt den weissen Läufer nach g4, wo er seinem eigenen König im Weg steht. Dann schliesst ...Lh6+ Tg5 fxg5# das Netz, und ein Bauer setzt matt. Die Idee ist dieselbe wie beim erstickten Matt: Die gegnerischen Figuren nehmen ihrem eigenen König die Felder."),
  ("A sacrifice can block the king's exit with its own piece.", "Ein Opfer kann den Ausgang des Königs mit der eigenen Figur versperren."), level=4,
  prompts=[T("The bishop now stands on g4. Which diagonal is open to the king?", "Der Läufer steht jetzt auf g4. Welche Diagonale zum König ist offen?"), T("The rook has blocked. Who can take it with mate?", "Der Turm hat dazwischengezogen. Wer schlägt ihn mit Matt?")])
R("lp-tac-7782d0", ("Give the knight, keep the net", "Gib den Springer, behalte das Netz"),
  ("White to move. Mate in 2. You may leave a piece behind.", "Weiss am Zug. Matt in 2. Du darfst eine Figur stehen lassen."),
  [("After the queen check, what is the king's most tempting move?", "Was ist nach dem Damenschach der verlockendste Königszug?", "To take the knight on e6.", "Den Springer e6 zu schlagen."), ("Which diagonal to e6 can your bishop reach?", "Welche Diagonale nach e6 kann dein Läufer erreichen?", "The one from c4.", "Die von c4.")],
  [("Let the king come to e6.", "Lass den König nach e6 kommen.", "c7 e6 c4")],
  ("Qxc7+! Kxe6 Bc4#. The knight on e6 is bait: when the king takes it, it leaves its pawns, and the bishop gives mate from c4 while the queen covers d6, d7, e7 and e5. Taking with the knight on c7 also wins, but slowly. When the king has to capture, ask where it will stand.",
   "Dxc7+! Kxe6 Lc4#. Der Springer e6 ist ein Köder: Schlägt der König ihn, verlässt er seine Bauern, und der Läufer setzt von c4 matt, während die Dame d6, d7, e7 und e5 deckt. Auch das Springerschlagen auf c7 gewinnt, aber langsam. Wenn der König schlagen muss, frag dich, wo er dann steht."),
  ("Let the king capture its way into the net.", "Lass den König sich ins Netz hineinschlagen."),
  prompts=P1("The king took the bait. Which diagonal is open?", "Der König hat den Köder genommen. Welche Diagonale ist offen?"))
R("lp-tac-186567", ("The last defender falls", "Der letzte Verteidiger fällt"),
  ("White to move. The queens attack each other. Find the move after which mate cannot be stopped.", "Weiss am Zug. Die Damen greifen sich an. Finde den Zug, nach dem das Matt nicht mehr zu verhindern ist."),
  [("Which square does the knight on c7 protect next to the king?", "Welches Feld neben dem König deckt der Springer c7?", "e8.", "e8."), ("Which black piece still guards e8 and f8?", "Welche schwarze Figur bewacht noch e8 und f8?", "Only the queen.", "Nur die Dame.")],
  [("Take, and look at the last row.", "Schlag und schau auf die letzte Reihe.", "f7 e8")],
  ("Qxf7! wins the queen and threatens Qe8#, supported by the knight. If Black takes the knight with ...Rxc7, the queen gives mate on f8 instead. Checks such as Qh4+ let Black's queen interpose on e7. Here a quiet-looking capture is stronger than a check, because it removes the only defender.",
   "Dxf7! gewinnt die Dame und droht De8#, gestützt vom Springer. Nimmt Schwarz mit ...Txc7 den Springer, setzt die Dame stattdessen auf f8 matt. Schachs wie Dh4+ erlauben der schwarzen Dame, sich auf e7 dazwischenzustellen. Hier ist ein still wirkender Schlagzug stärker als ein Schach, weil er den einzigen Verteidiger beseitigt."),
  ("Not every mating attack starts with a check: remove the last defender.", "Nicht jeder Mattangriff beginnt mit einem Schach: Beseitige den letzten Verteidiger."),
  prompts=P1("Black has made a move. Where is the last row unprotected?", "Schwarz hat gezogen. Wo ist die letzte Reihe ungeschützt?"))
R("lp-tac-96ff1b", ("Two rooks close in", "Zwei Türme schliessen den Kreis"),
  ("Black to move. White's rooks threaten your king. You are faster: mate in 2.", "Schwarz am Zug. Die weissen Türme bedrohen deinen König. Du bist schneller: Matt in 2."),
  [("What does White threaten?", "Was droht Weiss?", "Rbxg7+ or Rgxg7+ with an attack.", "Tbxg7+ oder Tgxg7+ mit Angriff."), ("Which two rows must your rooks control?", "Welche zwei Reihen müssen deine Türme beherrschen?", "The first and the second.", "Die erste und die zweite.")],
  [("The ladder mate works upside down too.", "Das Treppenmatt funktioniert auch umgekehrt.", "f1 f2")],
  ("...Rf1+ Kh2 R8f2#. One rook takes the first row, the other the second: it is the ladder mate, seen from Black's side. The pawn on g4 takes h3 away. White threatened a lot, but a forced mate always comes first.",
   "...Tf1+ Kh2 T8f2#. Ein Turm nimmt die erste Reihe, der andere die zweite: das Treppenmatt aus der Sicht von Schwarz. Der Bauer g4 nimmt das Feld h3 weg. Weiss drohte viel, aber ein erzwungenes Matt kommt immer zuerst."),
  ("Both sides attack? Count who gives mate first.", "Beide greifen an? Zähle, wer zuerst matt setzt."), level=2,
  prompts=P1("The king is on the second row. Which rook is free?", "Der König steht auf der zweiten Reihe. Welcher Turm ist frei?"))
R("lp-tac-57bd23", ("Bishop and rook share the work", "Läufer und Turm teilen sich die Arbeit"),
  ("White to move. A rook capture is obvious. See the mate behind it. (2 moves)", "Weiss am Zug. Ein Turmschlagen liegt nahe. Sieh das Matt dahinter. (2 Züge)"),
  [("Which squares next to the king does the bishop on h6 control?", "Welche Felder beim König kontrolliert der Läufer h6?", "f8 and g7.", "f8 und g7."), ("After ...Kf7, which check cannot be answered?", "Welches Schach ist nach ...Kf7 nicht zu beantworten?", "The rook check on f8, protected by the bishop.", "Das Turmschach auf f8, vom Läufer gedeckt.")],
  [("The bishop protects f8.", "Der Läufer deckt f8.", "a8 f8")],
  ("Rxa8+ Kf7 Rf8#. The rook wins a rook and then, protected by the bishop, gives mate on f8: e7, e6 and g6 are full of Black's own pawns. Taking the rook on e3 also wins material, but do not stop at the first good move.",
   "Txa8+ Kf7 Tf8#. Der Turm gewinnt einen Turm und setzt dann, vom Läufer gedeckt, auf f8 matt: e7, e6 und g6 sind mit eigenen Bauern besetzt. Auch das Schlagen auf e3 gewinnt Material, aber bleib nicht beim ersten guten Zug stehen."),
  ("A good capture may hide something better: look one move further.", "Hinter einem guten Schlagzug kann etwas Besseres stecken: Schau einen Zug weiter."), level=2,
  prompts=P1("The king has one square less. Which protected square is next to it?", "Der König hat ein Feld weniger. Welches gedeckte Feld liegt neben ihm?"))
R("lp-tac-af2a2d", ("Bring the last rook", "Hol den letzten Turm"),
  ("Black to move. White's king sits between your pieces. Mate in 2.", "Schwarz am Zug. Der weisse König steht zwischen deinen Figuren. Matt in 2."),
  [("Which of your pieces is not attacking yet?", "Welche deiner Figuren greift noch nicht an?", "The rook on a8.", "Der Turm a8."), ("Which squares does the rook on c2 take from the king?", "Welche Felder nimmt der Turm c2 dem König?", "The whole second row and c1.", "Die ganze zweite Reihe und c1.")],
  [("Check on the open d-file first.", "Gib zuerst auf der offenen d-Linie Schach.", "d8 c3")],
  ("...Rd8+ Ke1 Bxc3#. The unused rook joins with check and takes the d-file; the bishop then checks along c3-e1, and the rook on c2 covers the second row. Before you look for brilliant moves, ask which piece is not playing yet.",
   "...Td8+ Ke1 Lxc3#. Der unbenutzte Turm kommt mit Schach und nimmt die d-Linie; dann gibt der Läufer auf der Diagonale c3-e1 Schach, und der Turm c2 deckt die zweite Reihe. Bevor du nach glänzenden Zügen suchst, frag dich, welche Figur noch nicht mitspielt."),
  ("The missing attacker often sits at home.", "Der fehlende Angreifer steht oft noch zu Hause."), level=3,
  prompts=P1("The d-file is closed. Which diagonal leads to e1?", "Die d-Linie ist gesperrt. Welche Diagonale führt nach e1?"))
R("lp-tac-b77f97", ("The king takes a pawn too many", "Der König schlägt einen Bauern zu viel"),
  ("White to move. The black king is on h5. Mate in 2.", "Weiss am Zug. Der schwarze König steht auf h5. Matt in 2."),
  [("Which files and diagonals lead to the black king?", "Welche Linien und Diagonalen führen zum schwarzen König?", "The diagonal d1-h5 and the h-file.", "Die Diagonale d1-h5 und die h-Linie."), ("Which rook can reach the h-file in one move?", "Welcher Turm erreicht die h-Linie in einem Zug?", "The rook on e1.", "Der Turm e1.")],
  [("Check with the queen, then use the open h-file.", "Schach mit der Dame, dann die offene h-Linie.", "e2 h1")],
  ("Qe2+! Kxh4 Rh1#. The queen covers g4 and h5, the bishop on f4 and the pawn on f5 close g5 and g6, and the rook gives mate on the h-file that the king opened itself. A hungry king often opens the file for the attacker.",
   "De2+! Kxh4 Th1#. Die Dame deckt g4 und h5, der Läufer f4 und der Bauer f5 sperren g5 und g6, und der Turm setzt auf der h-Linie matt, die der König selbst geöffnet hat. Ein hungriger König öffnet oft dem Angreifer die Linie."),
  ("When the king takes a pawn, look at the file it opens.", "Wenn der König einen Bauern schlägt, schau auf die Linie, die er öffnet."), level=3,
  prompts=P1("The h-file is open. Who uses it?", "Die h-Linie ist offen. Wer nutzt sie?"))
R("lp-tac-4e8078", ("Who mates first?", "Wer setzt zuerst matt?"),
  ("Black to move. Your rooks on d3 and g2 are both attacked. Forget defending: mate in 2.", "Schwarz am Zug. Deine Türme d3 und g2 sind beide angegriffen. Vergiss die Verteidigung: Matt in 2."),
  [("Which white piece guards the first row?", "Welche weisse Figur bewacht die erste Reihe?", "The rook on d1.", "Der Turm d1."), ("Why can't the white king take on g2?", "Warum kann der weisse König nicht auf g2 schlagen?", "The knight on f4 protects the rook.", "Der Springer f4 deckt den Turm.")],
  [("Take the guard with check.", "Schlag den Wächter mit Schach.", "d1 e1")],
  ("...Rxd1+ Ne1 Rxe1#. The rook on g2, protected by the knight, holds the king in the corner; the other rook takes the guard of the first row and then the piece that blocks. Two attacked rooks, and still Black is winning: forcing moves come before saving pieces.",
   "...Txd1+ Se1 Txe1#. Der vom Springer gedeckte Turm g2 hält den König in der Ecke; der andere Turm schlägt den Wächter der ersten Reihe und dann die Figur, die sich dazwischenstellt. Zwei angegriffene Türme, und trotzdem gewinnt Schwarz: Zwingende Züge kommen vor dem Retten."),
  ("Before you save a piece, look for a check that wins.", "Bevor du eine Figur rettest, such ein Schach, das gewinnt."), level=2,
  prompts=P1("The knight blocks. Is it protected?", "Der Springer stellt sich dazwischen. Ist er gedeckt?"))
R("lp-tac-2ed46f", ("Queen and knight work together", "Dame und Springer arbeiten zusammen"),
  ("White to move. Mate in 2 with queen and knight.", "Weiss am Zug. Matt in 2 mit Dame und Springer."),
  [("Which pawn is attacked twice?", "Welcher Bauer ist zweimal angegriffen?", "f7, by queen and knight.", "f7, von Dame und Springer."), ("The king goes to the corner. From which square does the knight attack h8?", "Der König geht in die Ecke. Von welchem Feld greift der Springer h8 an?", "From g6.", "Von g6.")],
  [("Push the king into the corner first.", "Treib den König zuerst in die Ecke.", "f7 g6")],
  ("Qxf7+ Kh8 Ng6#. The queen covers g7, g8 and h7, and the knight gives a check that cannot be blocked. Qxf5 or Qg5+ keep the attack too, but they give Black time. Queen and knight are dangerous together because the knight checks where the queen cannot.",
   "Dxf7+ Kh8 Sg6#. Die Dame deckt g7, g8 und h7, und der Springer gibt ein Schach, das man nicht blocken kann. Auch Dxf5 oder Dg5+ halten den Angriff, geben Schwarz aber Zeit. Dame und Springer sind zusammen gefährlich, weil der Springer dort Schach gibt, wo die Dame es nicht kann."),
  ("Queen takes the squares, knight gives the check.", "Die Dame nimmt die Felder, der Springer gibt das Schach."), level=3,
  prompts=P1("The king has no square. Which piece can give check?", "Der König hat kein Feld mehr. Welche Figur kann Schach geben?"))
R("lp-tac-543e2b", ("Queen and knight hunt the king", "Dame und Springer jagen den König"),
  ("Black to move. Many captures win something. One leads to a forced mate. (3 moves)", "Schwarz am Zug. Viele Schlagzüge gewinnen etwas. Einer führt zu einem erzwungenen Matt. (3 Züge)"),
  [("Which square next to the white king does your knight protect?", "Welches Feld beim weissen König deckt dein Springer?", "e2.", "e2."), ("After ...Kg1, from which square does the knight give check and cover h2?", "Von welchem Feld gibt der Springer nach Kg1 Schach und deckt h2?", "From f3.", "Von f3.")],
  [("The knight on d4 protects e2 and can go to f3.", "Der Springer d4 deckt e2 und kann nach f3.", "e2 f3 h2")],
  ("...Qxe2+ Kg1 Nf3+ Kh1 Qh2#. The knight first protects the queen and then drives the king into the corner, where it covers h2 for the mate. ...Qxc1+ also wins, but it lets the king out. Compare: which capture leaves the king the fewest squares?",
   "...Dxe2+ Kg1 Sf3+ Kh1 Dh2#. Der Springer deckt zuerst die Dame und treibt dann den König in die Ecke, wo er h2 für das Matt deckt. Auch ...Dxc1+ gewinnt, lässt den König aber heraus. Vergleiche: Welcher Schlagzug lässt dem König am wenigsten Felder?"),
  ("Choose the capture that keeps the king in the box.", "Wähle den Schlagzug, der den König eingesperrt lässt."), level=3,
  prompts=[T("The king stepped to g1. How does the knight join in?", "Der König ging nach g1. Wie kommt der Springer dazu?"), T("The knight covers h2. Finish!", "Der Springer deckt h2. Setz matt!")])
R("lp-tac-700acf", ("The strongest move is not a check", "Der stärkste Zug ist kein Schach"),
  ("Black to move. Checks do not finish it at once. Find the quiet capture that creates an unstoppable mate threat.", "Schwarz am Zug. Schachs beenden es nicht sofort. Finde den ruhigen Schlagzug, der ein unabwendbares Matt droht."),
  [("Which pawn protects White's king from your queen on the diagonal to h3?", "Welcher Bauer schützt den weissen König auf der Diagonale nach h3 vor deiner Dame?", "The pawn on g2: it protects h3.", "Der Bauer g2: Er deckt h3."), ("If the king takes on g2, which check follows?", "Wenn der König auf g2 schlägt: Welches Schach folgt?", "...Qe2+ and mate on g2.", "...De2+ und Matt auf g2.")],
  [("Take the pawn that protects h3.", "Schlag den Bauern, der h3 deckt.", "g2 h3")],
  ("...Rxg2! threatens ...Qxh3#. If Kxg2, then ...Qe2+ and ...Qg2# with the help of the knight on f4. White has no check of his own, so one quiet move is enough. When the opponent cannot give check, a threat is as strong as a check.",
   "...Txg2! droht ...Dxh3#. Nach Kxg2 folgt ...De2+ und ...Dg2# mit Hilfe des Springers f4. Weiss hat selbst kein Schach, darum reicht ein ruhiger Zug. Wenn der Gegner kein Schach geben kann, ist eine Drohung so stark wie ein Schach."),
  ("No checks for the opponent? Then a mate threat is enough.", "Kein Schach für den Gegner? Dann genügt eine Mattdrohung."),
  prompts=P1("White had one move. Is h3 protected?", "Weiss hatte einen Zug. Ist h3 gedeckt?"))
R("lp-tac-6ec356", ("Your bishops hold the king", "Deine Läufer halten den König fest"),
  ("Black to move. The knight on b4 attacks your bishop. Which piece should capture it?", "Schwarz am Zug. Der Springer b4 greift deinen Läufer an. Welche Figur soll ihn schlagen?"),
  [("Which squares do the bishops on a2 and c3 take from the king on c1?", "Welche Felder nehmen die Läufer a2 und c3 dem König c1?", "b1, b2 and d2.", "b1, b2 und d2."), ("Which file leads to b1?", "Welche Linie führt nach b1?", "The b-file.", "Die b-Linie.")],
  [("The bishops must stay where they are.", "Die Läufer müssen bleiben, wo sie sind.", "b4 b1")],
  ("...Rxb4! and ...Rb1# cannot be stopped: the bishop on a2 protects b1, the bishop on c3 covers b2 and d2. Taking with the bishop looks equal, but it lets the king out. Ask which piece is already doing an important job, and capture with the other one.",
   "...Txb4! und ...Tb1# ist nicht zu verhindern: Der Läufer a2 deckt b1, der Läufer c3 deckt b2 und d2. Das Läuferschlagen sieht gleichwertig aus, lässt den König aber heraus. Frag dich, welche Figur schon eine wichtige Aufgabe hat, und schlag mit der anderen."),
  ("Capture with the piece that has no other job.", "Schlag mit der Figur, die keine andere Aufgabe hat."), level=3,
  prompts=P1("White has moved. Is b1 protected?", "Weiss hat gezogen. Ist b1 gedeckt?"),
  feedback=fb(c3b4=("Now the king escapes through b2. Which piece has no guarding job?", "Jetzt entkommt der König über b2. Welche Figur hat keine Bewachungsaufgabe?")))
R("lp-tac-c5c090", ("Rooks on the seventh", "Türme auf der siebten Reihe"),
  ("White to move. Your rook on a7 is attacked, and Black threatens a check. Mate in 2.", "Weiss am Zug. Dein Turm a7 ist angegriffen, und Schwarz droht ein Schach. Matt in 2."),
  [("Which squares does the black king have?", "Welche Felder hat der schwarze König?", "None now; after a capture on h7 only g8.", "Jetzt keines; nach einem Schlagen auf h7 nur g8."), ("Which rook then protects g7?", "Welcher Turm deckt dann g7?", "The rook on h7.", "Der Turm h7.")],
  [("Use the 7th row like a railway.", "Nutze die 7. Reihe wie eine Schiene.", "h7 g7")],
  ("Rxh7+ Kg8 Rag7#. Two rooks on the 7th row protect each other, and the rook on f8 blocks its own king. Any other move gives Black time for ...Rb8+. Two rooks on the 7th row are often stronger than extra material.",
   "Txh7+ Kg8 Tag7#. Zwei Türme auf der 7. Reihe decken einander, und der Turm f8 steht dem eigenen König im Weg. Jeder andere Zug gibt Schwarz Zeit für ...Tb8+. Zwei Türme auf der 7. Reihe sind oft stärker als Mehrmaterial."),
  ("Two rooks on the 7th row: look for mate first.", "Zwei Türme auf der 7. Reihe: Such zuerst das Matt."), level=2,
  prompts=P1("The other rook is protected on g7.", "Der andere Turm wäre auf g7 gedeckt."))

# ---------------- Forks ----------------
R("lp-tac-e5950d", ("Run away with a check", "Flucht mit Schach"),
  ("White to move. The g6 pawn attacks your queen. Find the move that turns defence into attack.", "Weiss am Zug. Der Bauer g6 greift deine Dame an. Finde den Zug, der aus Verteidigung Angriff macht."),
  [("Which black pawn could take back on g6?", "Welcher schwarze Bauer könnte auf g6 zurückschlagen?", "None: there are no pawns on f7 and h7.", "Keiner: Auf f7 und h7 stehen keine Bauern."), ("What does the queen attack from g6?", "Was greift die Dame von g6 aus an?", "The king and both rooks.", "Den König und beide Türme.")],
  [("The attacker itself is unprotected.", "Der Angreifer selbst ist ungedeckt.", "g6")],
  ("Qxg6+! takes the attacker with check. The queen now hits the king and both rooks, which must keep protecting each other, and Rd7 will bring the next attacker. A quiet retreat such as Qe2 leaves Black time for ...Rxh4. If your piece is attacked by an unprotected pawn, check whether you can take it.",
   "Dxg6+! schlägt den Angreifer mit Schach. Die Dame greift jetzt den König und beide Türme an, die sich gegenseitig decken müssen, und Td7 bringt den nächsten Angreifer. Ein ruhiger Rückzug wie De2 lässt Schwarz Zeit für ...Txh4. Greift ein ungedeckter Bauer deine Figur an, prüfe, ob du ihn schlagen kannst."),
  ("Attacked by something loose? Take it, best with check.", "Von etwas Ungedecktem angegriffen? Schlag es, am besten mit Schach."))
R("lp-tac-9db057", ("The queen answers a knight", "Die Dame antwortet dem Springer"),
  ("Black to move. The knight on d7 attacks your queen. Save her and win something. (2 moves)", "Schwarz am Zug. Der Springer d7 greift deine Dame an. Rette sie und gewinne etwas. (2 Züge)"),
  [("Which unprotected pawn can your queen take with check?", "Welchen ungedeckten Bauern kann deine Dame mit Schach schlagen?", "The pawn on d4.", "Der Bauer d4."), ("Which two pieces does the queen attack from d4?", "Welche zwei Figuren greift die Dame von d4 aus an?", "The king on g1 and the rook on a1.", "Den König g1 und den Turm a1.")],
  [("Find the square on both diagonals: to g1 and to a1.", "Finde das Feld auf beiden Diagonalen: nach g1 und nach a1.", "d4 g1 a1")],
  ("...Qxd4+! escapes from the knight and forks king and rook along two diagonals. After Kf1 Qxa1+ Black has won a rook. Two problems for you, two for White, but yours are solved with check.",
   "...Dxd4+! entkommt dem Springer und gabelt König und Turm auf zwei Diagonalen. Nach Kf1 Dxa1+ hat Schwarz einen Turm gewonnen. Zwei Probleme für dich, zwei für Weiss, aber deine werden mit Schach gelöst."),
  ("When you must move the queen, look for a double attack first.", "Wenn die Dame ziehen muss, such zuerst einen Doppelangriff."), level=2,
  prompts=P1("The king moved. What does the queen still attack?", "Der König ist gezogen. Was greift die Dame noch an?"))
R("lp-tac-1f0e47", ("A rook check with support", "Ein Turmschach mit Rückendeckung"),
  ("Black to move. King and queen stand on the same row. Win the queen. (2 moves)", "Schwarz am Zug. König und Dame stehen auf derselben Reihe. Gewinne die Dame. (2 Züge)"),
  [("On which row do White's king and queen stand?", "Auf welcher Reihe stehen der weisse König und die Dame?", "On the first.", "Auf der ersten."), ("Who protects your rook on c1?", "Wer deckt deinen Turm auf c1?", "Your queen on c8.", "Deine Dame c8.")],
  [("Put the rook between them, protected from behind.", "Stell den Turm zwischen sie, von hinten gedeckt.", "c1")],
  ("...Rc1+! attacks king and queen in two directions. If Qxc1, your queen takes back with check; if White blocks with Rf1, you take the queen on a1. The double attack works only because the queen on c8 protects the rook: check that before you place a piece between two enemies.",
   "...Tc1+! greift König und Dame in zwei Richtungen an. Nach Dxc1 schlägt deine Dame mit Schach zurück; blockt Weiss mit Tf1, nimmst du die Dame a1. Der Doppelangriff funktioniert nur, weil die Dame c8 den Turm deckt: Prüfe das, bevor du eine Figur zwischen zwei Gegner stellst."),
  ("A fork between two pieces needs protection.", "Eine Gabel zwischen zwei Figuren braucht Deckung."),
  prompts=P1("White blocked the check. What is still attacked?", "Weiss hat das Schach geblockt. Was ist noch angegriffen?"))
R("lp-tac-883e9e", ("The knight jumps to the side", "Der Springer springt seitwärts"),
  ("White to move. Material is level. Find the knight check that wins a rook. (2 moves)", "Weiss am Zug. Das Material ist ausgeglichen. Finde das Springerschach, das einen Turm gewinnt. (2 Züge)"),
  [("From which square would the knight attack both f7 and b7?", "Von welchem Feld greift der Springer f7 und b7 an?", "From d8.", "Von d8."), ("Can a black piece take on that square?", "Kann eine schwarze Figur auf diesem Feld schlagen?", "No, and your rook on d1 covers it too.", "Nein, und dein Turm d1 deckt es ebenfalls.")],
  [("Look at the last row.", "Schau auf die letzte Reihe.", "d8")],
  ("Nd8+ forks king and rook from the edge of the board. A knight on the rim is usually weak, but a fork needs only two targets. Look at all eight jumps, not only the ones towards the centre.",
   "Sd8+ gabelt König und Turm vom Brettrand aus. Ein Springer am Rand ist meist schwach, aber eine Gabel braucht nur zwei Ziele. Schau alle acht Sprünge an, nicht nur die zum Zentrum."),
  ("Check all knight jumps, also those to the edge.", "Prüfe alle Springersprünge, auch die an den Rand."), level=2, drop=("activity",),
  prompts=P1("The king moved. Collect the rook.", "Der König ist gezogen. Hol den Turm ab."))
R("lp-tac-6ef2af", ("Mate is threatened, but it is your move", "Es droht Matt, aber du bist am Zug"),
  ("Black to move. White's rooks and bishop are closing in on your king. Find the check that ends the danger. (2 moves)", "Schwarz am Zug. Die weissen Türme und der Läufer umzingeln deinen König. Finde das Schach, das die Gefahr beendet. (2 Züge)"),
  [("What does White threaten?", "Was droht Weiss?", "Rb8+ and mate.", "Tb8+ und Matt."), ("Which two white pieces stand on the b-file?", "Welche zwei weissen Figuren stehen auf der b-Linie?", "The king on b1 and the bishop on b5.", "Der König b1 und der Läufer b5.")],
  [("The bishop on c3 protects a square on the b-file.", "Der Läufer c3 deckt ein Feld auf der b-Linie.", "b2 b5")],
  ("...Rb2+! The rook, protected by the bishop, checks the king and attacks the bishop on b5 behind it. After Kc1 Rxb5 the most dangerous attacker is gone, and Black has bishop and knight for a rook. The best defence is often a double attack on the attacker.",
   "...Tb2+! Der vom Läufer gedeckte Turm gibt Schach und greift gleichzeitig den Läufer b5 an. Nach Kc1 Txb5 ist der gefährlichste Angreifer weg, und Schwarz hat Läufer und Springer für einen Turm. Die beste Verteidigung ist oft ein Doppelangriff auf den Angreifer."),
  ("Under attack: look for a check that also hits an attacker.", "Unter Angriff: Such ein Schach, das auch einen Angreifer trifft."), level=3,
  prompts=P1("The king stepped aside. Which attacker can you take?", "Der König ist ausgewichen. Welchen Angreifer kannst du schlagen?"))
R("lp-tac-4e160e", ("Two pieces attacked: in which order?", "Zwei Figuren angegriffen: in welcher Reihenfolge?"),
  ("White to move. Your queen on e6 and Black's rook on a3 can both be taken. Find the right order. (2 moves)", "Weiss am Zug. Deine Dame e6 und der schwarze Turm a3 können beide geschlagen werden. Finde die richtige Reihenfolge. (2 Züge)"),
  [("What happens if you take the rook first?", "Was passiert, wenn du zuerst den Turm schlägst?", "...Qxe6 wins your queen.", "...Dxe6 gewinnt deine Dame."), ("Which capture forces Black to reply at once?", "Welcher Schlagzug zwingt Schwarz zu einer sofortigen Antwort?", "The queen trade with check.", "Der Damentausch mit Schach.")],
  [("First the move with check.", "Zuerst der Zug mit Schach.", "e7 a3")],
  ("Qxe7+! Rxe7 and now Rxa3. The queen trade comes with check, so Black must take back and has no time to save the rook. In the other order Rxa3? Qxe6 loses the queen. If you have two captures, play the one that forces the answer first.",
   "Dxe7+! Txe7 und jetzt Txa3. Der Damentausch kommt mit Schach, darum muss Schwarz zurückschlagen und hat keine Zeit, den Turm zu retten. In der anderen Reihenfolge verliert Txa3? Dxe6 die Dame. Hast du zwei Schlagzüge, spiel zuerst den, der die Antwort erzwingt."),
  ("Two captures? First the one that forces a reply.", "Zwei Schlagzüge? Zuerst der, der eine Antwort erzwingt."), level=3,
  prompts=P1("Black had to take back. What is still loose?", "Schwarz musste zurückschlagen. Was hängt noch?"),
  feedback=fb(a1a3=("...Qxe6 takes your queen. Which capture comes with check?", "...Dxe6 schlägt deine Dame. Welcher Schlagzug kommt mit Schach?")))

# ---------------- Pins and skewers / Removing the defender ----------------
R("lp-tac-06cf81", ("Queen against rook", "Dame gegen Turm"),
  ("Black to move. White's queen attacks your rook on a8. The queen is protected. Does that matter?", "Schwarz am Zug. Die weisse Dame greift deinen Turm a8 an. Die Dame ist gedeckt. Spielt das eine Rolle?"),
  [("What stands between your rook and the queen?", "Was steht zwischen deinem Turm und der Dame?", "Nothing: the a-file is open.", "Nichts: Die a-Linie ist offen."), ("What do you give and what do you get?", "Was gibst du, und was bekommst du?", "A rook for a queen.", "Einen Turm für eine Dame.")],
  [("Compare the values of the two pieces.", "Vergleiche den Wert der beiden Figuren.", "a8 a1")],
  ("...Rxa1! Rxa1 costs a rook and wins the queen, and after that c2 falls too. Protection helps only when the attacker is worth as much as the piece. On an open line always see who looks at whom.",
   "...Txa1! Txa1 kostet einen Turm und gewinnt die Dame, und danach fällt auch noch c2. Deckung hilft nur, wenn der Angreifer mindestens so viel wert ist wie die Figur. Schau auf einer offenen Linie immer, wer wen ansieht."),
  ("A protected queen can still be taken by a cheaper piece.", "Auch eine gedeckte Dame kann von einer billigeren Figur geschlagen werden."), level=1)
R("lp-tac-47e4ce", ("The king in front of the rook", "Der König vor dem Turm"),
  ("White to move. You are a rook down. Win it back at once. (2 moves)", "Weiss am Zug. Du hast einen Turm weniger. Gewinne ihn sofort zurück. (2 Züge)"),
  [("Which black pieces stand on the e-file?", "Welche schwarzen Figuren stehen auf der e-Linie?", "The king on e4 and the rook on e7.", "Der König e4 und der Turm e7."), ("Is the rook on e7 protected?", "Ist der Turm e7 gedeckt?", "No, by nobody.", "Nein, von niemandem.")],
  [("Check along the e-file.", "Gib auf der e-Linie Schach.", "e1 e7")],
  ("Re1+ is a skewer: the king must leave the e-file, and Rxe7 wins the rook. In rook endings kings walk to the centre and forget what stands behind them. Before moving your own king onto a file with your rook, look for this check.",
   "Te1+ ist ein Spiess: Der König muss die e-Linie verlassen, und Txe7 gewinnt den Turm. Im Turmendspiel laufen Könige ins Zentrum und vergessen, was hinter ihnen steht. Bevor du deinen eigenen König vor deinen Turm stellst, such dieses Schach."),
  ("King in front of rook on one file: that is a target.", "König vor Turm auf einer Linie: Das ist ein Ziel."), level=2, drop=("activity",),
  prompts=P1("The king left the file. What stands behind?", "Der König hat die Linie verlassen. Was steht dahinter?"))
R("lp-tac-9bd0a7", ("Which bishop problem comes first?", "Welches Läuferproblem kommt zuerst?"),
  ("White to move. You can take a bishop with the king or a pawn with the bishop. Only one of them wins.", "Weiss am Zug. Du kannst mit dem König einen Läufer oder mit dem Läufer einen Bauern schlagen. Nur eines gewinnt."),
  [("What does the pawn on e3 attack?", "Was greift der Bauer e3 an?", "Your bishop on f2.", "Deinen Läufer f2."), ("If you take the bishop, where does the pawn go?", "Wenn du den Läufer schlägst: Wohin geht der Bauer?", "...exf2 and then f1.", "...exf2 und dann nach f1.")],
  [("Count the moves of the e-pawn.", "Zähle die Züge des e-Bauern.", "e3 f2 f1")],
  ("Bxe3! removes the dangerous pawn. The bishop on c2 can leave, but White's pawns on a5 and b5 then decide the game. The greedy Kxc2? loses to ...exf2, and the pawn promotes. The value of a piece depends on what it is about to do: here the pawn is worth more than the bishop.",
   "Lxe3! beseitigt den gefährlichen Bauern. Der Läufer c2 darf weg, aber dann entscheiden die weissen Bauern a5 und b5 die Partie. Das gierige Kxc2? verliert wegen ...exf2, und der Bauer wandelt um. Der Wert einer Figur hängt davon ab, was sie gleich tun wird: Hier ist der Bauer mehr wert als der Läufer."),
  ("A pawn close to promotion can be worth more than a piece.", "Ein Bauer kurz vor der Umwandlung kann mehr wert sein als eine Figur."),
  answer=MOVE("f2e3"), feedback=fb(c3c2=("...exf2 and the pawn cannot be stopped.", "...exf2, und der Bauer ist nicht mehr aufzuhalten.")), drop=("prompts",))
