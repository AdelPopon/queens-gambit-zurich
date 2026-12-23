"""Learning Path, phase 5 (23.12.2026): own texts for the generated Endgames exercises in the units.
Same helper as c_rev_principles (positions and ids stay). Changed levels go to "was" {"4": old level}.
The checkpoints and the final units are revised in phase 7."""
from c_rev_principles import apply_rev

REV = {}


def R(id, title, task, qs, hint, expl, take, level=None, opts=None, good=None, why=None, fb=None, act=None, skill=None):
    REV[id] = dict(title=title, task=task, qs=qs, hint=hint, expl=expl, take=take, level=level, opts=opts, good=good, why=why, fb=fb, act=act, skill=skill)


def apply(puzzles):
    apply_rev(puzzles, REV, "4")


# ================= Pawn endgames =================
R("lp-ass-5c12d6", ("Who is first?", "Wer ist zuerst?"),
  ("Black to move. Both sides have a passed pawn. White has an extra pawn. Who stands better?", "Schwarz am Zug. Beide Seiten haben einen Freibauern. Weiss hat einen Bauern mehr. Wer steht besser?"),
  [("How many moves does each runner need to promote?", "Wie viele Züge braucht jeder Bauer bis zur Umwandlung?", "Both need two: g3 and d6.", "Beide zwei: g3 und d6."), ("Whose king helps the pawns?", "Wessen König hilft den Bauern?", "Black's. White's king is far away.", "Der schwarze. Der weisse steht weit weg.")],
  [("Count, and remember whose move it is.", "Zähle, und denk daran, wer am Zug ist.", "g3 d6 h3")],
  ("Black is better. Both pawns need two moves, but Black moves first, and after ...g2 d7 g1=Q d8=Q the black queen, the king and the f-pawn work together, while White's king stands alone. Counting pawns gives the wrong answer here. In a race count moves, and then look at the position after both sides have promoted.",
   "Schwarz steht besser. Beide Bauern brauchen zwei Züge, aber Schwarz ist zuerst am Zug, und nach ...g2 d7 g1=D d8=D arbeiten schwarze Dame, König und f-Bauer zusammen, während der weisse König allein steht. Bauern zählen führt hier zur falschen Antwort. Zähle in einem Wettlauf die Züge und schau dann auf die Stellung, nachdem beide umgewandelt haben."),
  ("In a race count moves, not pawns.", "Zähle im Wettlauf Züge, nicht Bauern."), level=3,
  opts=[("w", "White: an extra pawn", "Weiss: ein Mehrbauer", False, "The pawns on b4 and d3 are too slow to matter.", "Die Bauern b4 und d3 sind zu langsam, um zu zählen."),
        ("e", "Equal: both promote at the same time", "Ausgeglichen: Beide wandeln gleichzeitig um", False, "Look at the board after both queens have appeared: whose king is exposed?", "Schau auf das Brett, nachdem beide Damen da sind: Wessen König steht frei?"),
        ("b", "Black: first to promote, and the king helps", "Schwarz: zuerst bei der Umwandlung, und der König hilft", True, "Right: ...g2 comes first.", "Richtig: Zuerst kommt ...g2.")])

R("lp-tac-504dd7", ("Which pawn is the dangerous one?", "Welcher Bauer ist der gefährliche?"),
  ("White to move. Your king can take on g6, but look at the whole board first.", "Weiss am Zug. Dein König kann auf g6 schlagen, aber schau zuerst auf das ganze Brett."),
  [("What does Black play if you take on g6?", "Was spielt Schwarz, wenn du auf g6 schlägst?", "...d3, and nobody can catch the pawn.", "...d3, und niemand holt den Bauern mehr ein."), ("Which of your pawns can take the dangerous one?", "Welcher deiner Bauern kann den gefährlichen schlagen?", "The e-pawn.", "Der e-Bauer.")],
  [("Your king is far from the d-file.", "Dein König ist weit von der d-Linie weg.", "d4 e3")],
  ("exd4! removes the only pawn that can promote, and gives you a passed pawn of your own. The pawn on g6 will not run away. After Kxg6 d3 Black's pawn is two moves from promotion, and your king is outside its square. In pawn endgames the first question is never 'what can I win?' but 'what can run?'.",
   "exd4! beseitigt den einzigen Bauern, der umwandeln kann, und gibt dir selbst einen Freibauern. Der Bauer g6 läuft nicht davon. Nach Kxg6 d3 ist der schwarze Bauer zwei Züge vor der Umwandlung, und dein König steht ausserhalb seines Quadrats. Die erste Frage im Bauernendspiel heisst nie «Was kann ich gewinnen?», sondern «Was kann laufen?»."),
  ("First stop what can run, then collect.", "Zuerst stoppen, was laufen kann, dann einsammeln."), level=2,
  fb=[("Kxg6", "A pawn, but ...d3 runs, and your king is too far away.", "Ein Bauer, aber ...d3 läuft los, und dein König ist zu weit weg.")])

R("lp-tac-dfb713", ("Take, or be taken", "Schlagen oder geschlagen werden"),
  ("White to move. The pawns on h4 and g5 look at each other. What happens if you wait?", "Weiss am Zug. Die Bauern h4 und g5 schauen sich an. Was passiert, wenn du wartest?"),
  [("Which dangerous pawn does Black get after ...gxh4?", "Welchen gefährlichen Bauern bekommt Schwarz nach ...gxh4?", "The h-pawn, far from your king.", "Den h-Bauern, weit weg von deinem König."), ("Which one do you get if you take first?", "Welchen bekommst du, wenn du zuerst schlägst?", "The g-pawn.", "Den g-Bauern.")],
  [("The capture decides who gets the outside passed pawn.", "Das Schlagen entscheidet, wer den entfernten Freibauern bekommt.", "g5 h4")],
  ("hxg5! and the outside passed pawn is yours: Black's king must go after it, and your king takes e5. If you play g4 or a king move, ...gxh4 turns everything round, and Black wins. One tempo decides who has the dangerous pawn. When pawns face each other in a pawn endgame, always check the capture first.",
   "hxg5! und der entfernte Freibauer gehört dir: Der schwarze König muss ihm nachlaufen, und dein König nimmt e5. Spielst du g4 oder einen Königszug, dreht ...gxh4 alles um, und Schwarz gewinnt. Ein einziges Tempo entscheidet, wer den gefährlichen Bauern hat. Stehen sich Bauern im Bauernendspiel gegenüber, prüfe immer zuerst das Schlagen."),
  ("The outside passed pawn drags the king away.", "Der entfernte Freibauer lockt den König weg."), level=2,
  fb=[("g4", "It looks solid, but ...gxh4 follows, and the h-pawn runs.", "Das sieht solide aus, aber es folgt ...gxh4, und der h-Bauer läuft.")])

R("lp-mis-6c26b9", ("The king went the wrong way", "Der König ging in die falsche Richtung"),
  ("Black to move. White's king has just stepped to c3. Which pawn can it no longer stop?", "Schwarz am Zug. Der weisse König ist gerade nach c3 gegangen. Welchen Bauern kann er nicht mehr aufhalten?"),
  [("Draw the square of the f-pawn. Is the white king inside?", "Zeichne das Quadrat des f-Bauern. Steht der weisse König darin?", "Yes, but Black's king guards the last squares.", "Ja, aber der schwarze König bewacht die letzten Felder."), ("What does your own king do for the pawn?", "Was tut dein eigener König für den Bauern?", "It controls g2 and keeps White's king away.", "Er kontrolliert g2 und hält den weissen König fern.")],
  [("The pawn furthest forward runs first.", "Der vorderste Bauer läuft zuerst.", "f4", "f4f1")],
  ("...f3! and the pawn needs only two more moves, supported by the king on h3. White's d-pawn needs four. ...g4 wins too, but more slowly, and ...Kh2 even lets White promote in time. White's king can still come near, for example Kd2 f2 Ke2, but then ...Kg2 pushes the pawn through. A runner with its king beside it cannot be stopped by the other king alone.",
   "...f3! und der Bauer braucht nur noch zwei Züge, gestützt vom König h3. Der weisse d-Bauer braucht vier. ...g4 gewinnt auch, aber langsamer, und ...Kh2 lässt Weiss sogar rechtzeitig umwandeln. Der weisse König kommt noch in die Nähe, zum Beispiel Kd2 f2 Ke2, aber dann bringt ...Kg2 den Bauern durch. Ein Freibauer mit seinem König daneben ist vom anderen König allein nicht aufzuhalten."),
  ("Push the pawn that has the shortest way.", "Stoss den Bauern mit dem kürzesten Weg."), level=2,
  good=[("g4", "It wins as well, but which pawn is already closer to the last row?", "Das gewinnt auch, aber welcher Bauer ist der letzten Reihe schon näher?")],
  fb=[("Kh2", "Your king loses a move, and White's d-pawn promotes in time.", "Dein König verliert einen Zug, und der weisse d-Bauer wandelt rechtzeitig um.")])

# ================= Rook endgames =================
R("lp-ass-ea1d72", ("Two pawns, but where?", "Zwei Bauern, aber wo?"),
  ("Black to move. White has five pawns against three. Black's king is active. Who stands better?", "Schwarz am Zug. Weiss hat fünf Bauern gegen drei. Der schwarze König ist aktiv. Wer steht besser?"),
  [("Which black pawn is in danger?", "Welcher schwarze Bauer ist in Gefahr?", "The one on h5: the rook attacks it.", "Der auf h5: Der Turm greift ihn an."), ("What does Black's king attack?", "Was greift der schwarze König an?", "The pawn on f4.", "Den Bauern f4.")],
  [("Activity helps, but count what remains.", "Aktivität hilft, aber zähle, was bleibt.", "h7 h5 f4")],
  ("White is clearly better. Black's king can win the pawn on f4, but then Rxh5 follows, and White keeps two extra pawns. The best try is ...Kg4, which attacks and defends at the same time. An active king can be worth one pawn in a rook endgame, but not two. First count, then judge the activity.",
   "Weiss steht klar besser. Der schwarze König kann den Bauern f4 gewinnen, aber dann folgt Txh5, und Weiss behält zwei Mehrbauern. Der beste Versuch ist ...Kg4, das zugleich angreift und deckt. Ein aktiver König kann im Turmendspiel einen Bauern wert sein, aber nicht zwei. Zuerst zählen, dann die Aktivität beurteilen."),
  ("An active king is worth about a pawn, not two.", "Ein aktiver König ist etwa einen Bauern wert, nicht zwei."),
  opts=[("w", "White: two extra pawns, and h5 is weak", "Weiss: zwei Mehrbauern, und h5 ist schwach", True, "Right: activity alone does not make up for that.", "Richtig: Aktivität allein gleicht das nicht aus."),
        ("e", "Equal: rook endgames are always drawn", "Ausgeglichen: Turmendspiele sind immer remis", False, "Many are, with one pawn less on one wing. Here it is two.", "Viele schon, mit einem Bauern weniger auf einem Flügel. Hier sind es zwei."),
        ("b", "Black: the active king decides", "Schwarz: Der aktive König entscheidet", False, "It attacks one pawn, but White's rook takes one in return.", "Er greift einen Bauern an, aber der weisse Turm nimmt dafür einen anderen.")])

R("lp-plan-d6cccb", ("Stop the runner first", "Zuerst den Freibauern stoppen"),
  ("Black to move. White's pawns on e6 and f5 are dangerous, and you are worse. Which move makes it hardest for White?", "Schwarz am Zug. Die weissen Bauern e6 und f5 sind gefährlich, und du stehst schlechter. Welcher Zug macht es Weiss am schwersten?"),
  [("Which square must you control?", "Welches Feld musst du kontrollieren?", "e7, in front of the passed pawn.", "e7, vor dem Freibauern."), ("Which piece is the best blocker?", "Welche Figur ist der beste Blockierer?", "The king, because the rook should stay active.", "Der König, denn der Turm soll aktiv bleiben.")],
  [("Bring the king in front of the pawn.", "Bring den König vor den Bauern.", "e6 e7")],
  ("...Kf8 brings the king in front of the e-pawn, and the rook stays free for checks. White is still winning, but has to work for it. After ...Re1 the check on b8 drives your king to h7, far from the pawn. ...h5+ gives a pawn for nothing. Even in a bad position there is a best move: the one that asks the most questions.",
   "...Kf8 bringt den König vor den e-Bauern, und der Turm bleibt frei für Schachs. Weiss steht immer noch auf Gewinn, muss aber arbeiten. Nach ...Te1 treibt das Schach auf b8 deinen König nach h7, weit weg vom Bauern. ...h5+ gibt einen Bauern ohne Gegenwert. Auch in schlechter Stellung gibt es einen besten Zug: den, der die meisten Fragen stellt."),
  ("The king blocks, the rook stays active.", "Der König blockiert, der Turm bleibt aktiv."), level=2,
  opts=[("kf8", "...Kf8, towards the passed pawn", "...Kf8, zum Freibauern", True, "Right: the king goes where it is needed.", "Richtig: Der König geht dorthin, wo er gebraucht wird.", "Kf8"),
        ("re1", "...Re1, attacking the pawn from behind", "...Te1, den Bauern von hinten angreifen", False, "Rb8+ comes first and pushes your king away from e7.", "Zuerst kommt Tb8+ und drängt deinen König von e7 weg.", "Re1"),
        ("h5", "...h5+, a check", "...h5+, ein Schach", False, "Kxh5 simply wins a pawn, and White's king comes closer.", "Kxh5 gewinnt einfach einen Bauern, und der weisse König kommt näher.", "h5+")])

R("lp-plan-a4534c", ("First the threat, then the rule", "Zuerst die Drohung, dann die Regel"),
  ("Black to move. Your rook on e3 is attacked, and the rook on a7 holds your king on the last row. Which moves defend in time?", "Schwarz am Zug. Dein Turm e3 ist angegriffen, und der Turm a7 hält deinen König auf der letzten Reihe fest. Welche Züge verteidigen rechtzeitig?"),
  [("Your rook on e3 is attacked. What happens on b8 if it leaves the e-file?", "Dein Turm e3 ist angegriffen. Was passiert auf b8, wenn er die e-Linie verlässt?", "Rb8 is mate: no rook can come back to e8.", "Tb8 ist matt: Kein Turm kommt mehr nach e8 zurück."), ("Which rows must your rooks watch?", "Welche Reihen müssen deine Türme bewachen?", "The 7th and the 8th.", "Die siebte und die achte.")],
  [("One rook has to come home.", "Ein Turm muss nach Hause.", "e7 e8")],
  ("...Re7 challenges the rook on the 7th row at once, and ...Re8 guards the last row; both hold. ...Ra3 follows the rule that rooks belong behind passed pawns, but the threat comes first: Rb8 is mate. A rule tells you where a piece stands well in general. What the opponent threatens tells you what matters now.",
   "...Te7 stellt den Turm auf der siebten Reihe sofort zur Rede, und ...Te8 bewacht die letzte Reihe; beides hält. ...Ta3 folgt der Regel, dass Türme hinter Freibauern gehören, aber die Drohung geht vor: Tb8 ist matt. Eine Regel sagt dir, wo eine Figur im Allgemeinen gut steht. Was der Gegner droht, sagt dir, was jetzt zählt."),
  ("A threat comes before any rule.", "Eine Drohung geht vor jeder Regel."),
  opts=[("re8", "...Re8, guarding the last row", "...Te8, die letzte Reihe bewachen", True, "Good: there is no mate any more.", "Gut: Es gibt kein Matt mehr.", "Re8"),
        ("re7", "...Re7, offering a trade", "...Te7, einen Tausch anbieten", True, "Good: the most active defence.", "Gut: die aktivste Verteidigung.", "Re7"),
        ("ra3", "...Ra3, behind the passed pawn", "...Ta3, hinter den Freibauern", False, "A good square on another day, but now Rb8 is mate.", "An einem anderen Tag ein gutes Feld, aber jetzt ist Tb8 matt.", "Ra3")])

R("lp-tac-d083b8", ("Connected or lost", "Verbunden oder verloren"),
  ("White to move. You have a passed pawn on h6. How do you get a second one next to it?", "Weiss am Zug. Du hast einen Freibauern auf h6. Wie bekommst du einen zweiten daneben?"),
  [("What happens to h6 without help?", "Was passiert mit h6 ohne Hilfe?", "Black's king takes it sooner or later.", "Der schwarze König schlägt ihn früher oder später."), ("Which capture brings a neighbour?", "Welches Schlagen bringt einen Nachbarn?", "The f-pawn takes on g5.", "Der f-Bauer schlägt auf g5.")],
  [("Pawns protect each other best side by side.", "Bauern schützen sich am besten nebeneinander.", "g5 h6")],
  ("fxg5! gives two connected passed pawns with king and rook behind them, and that wins. f5 leaves the pawns apart, and Black's rook gets behind them with ...Rc4. The check on b8 only helps the black king to h7. Two connected passed pawns on the 5th and 6th row are often stronger than a rook.",
   "fxg5! gibt zwei verbundene Freibauern mit König und Turm dahinter, und das gewinnt. f5 lässt die Bauern getrennt, und der schwarze Turm kommt mit ...Tc4 dahinter. Das Schach auf b8 hilft nur dem schwarzen König nach h7. Zwei verbundene Freibauern auf der fünften und sechsten Reihe sind oft stärker als ein Turm."),
  ("Connect your passed pawns.", "Verbinde deine Freibauern."), level=1,
  fb=[("f5", "Now the pawns are apart, and the black rook attacks them one by one.", "Jetzt sind die Bauern getrennt, und der schwarze Turm greift sie einzeln an."), ("Rb8+", "The check drives the king to h7, where it blocks and attacks your pawn.", "Das Schach treibt den König nach h7, wo er deinen Bauern blockiert und angreift.")])

R("lp-ass-9e250c", ("The pawn on the edge", "Der Bauer am Rand"),
  ("White to move. White has a passed pawn on a6, and Black's rook stands behind it. Who stands better?", "Weiss am Zug. Weiss hat einen Freibauern auf a6, und der schwarze Turm steht dahinter. Wer steht besser?"),
  [("How many pawns does each side have?", "Wie viele Bauern hat jede Seite?", "White four, Black three.", "Weiss vier, Schwarz drei."), ("What may Black's rook not do?", "Was darf der schwarze Turm nicht tun?", "Leave the a-file, or the pawn runs.", "Die a-Linie verlassen, sonst läuft der Bauer.")],
  [("Who is tied to the pawn?", "Wer ist an den Bauern gebunden?", "a6 a5")],
  ("White is better: an extra pawn, and it is a passed pawn far from Black's king. Black's rook must stay on the a-file, so White can improve the other wing with h4 first. a7 at once would be hasty: the king could never hide in front of the pawn any more. A passed pawn does not have to run at once. Its threat alone ties a piece down.",
   "Weiss steht besser: ein Mehrbauer, und zwar ein Freibauer weit weg vom schwarzen König. Der schwarze Turm muss auf der a-Linie bleiben, darum kann Weiss zuerst mit h4 den anderen Flügel verbessern. Sofort a7 wäre voreilig: Der König könnte sich nie mehr vor dem Bauern verstecken. Ein Freibauer muss nicht gleich laufen. Schon seine Drohung bindet eine Figur."),
  ("A passed pawn ties a piece down: use the time elsewhere.", "Ein Freibauer bindet eine Figur: Nutze die Zeit anderswo."), level=2,
  opts=[("w", "White: an extra passed pawn that binds the rook", "Weiss: ein Mehrfreibauer, der den Turm bindet", True, "Right: and there is no hurry.", "Richtig: Und es eilt nicht."),
        ("e", "Equal: Black's rook stands behind the pawn", "Ausgeglichen: Der schwarze Turm steht hinter dem Bauern", False, "It is the best square, but the rook is tied there, and a pawn is missing.", "Das ist das beste Feld, aber der Turm ist dort gebunden, und es fehlt ein Bauer."),
        ("b", "Black: the central king decides", "Schwarz: Der zentrale König entscheidet", False, "It cannot leave the kingside pawns alone.", "Er kann die Bauern am Königsflügel nicht allein lassen.")])

R("lp-plan-aed7bd", ("The king joins the rooks", "Der König hilft den Türmen"),
  ("Black to move. White's rook on d4 attacks your e-pawn. Checks are tempting. Which move does most?", "Schwarz am Zug. Der weisse Turm d4 greift deinen e-Bauern an. Schachs sind verlockend. Welcher Zug leistet am meisten?"),
  [("Who protects e4 now?", "Wer deckt e4 im Moment?", "Only the rook on g4.", "Nur der Turm g4."), ("Which square attacks d4 and protects e4?", "Welches Feld greift d4 an und deckt e4?", "e5.", "e5.")],
  [("Your king is a strong piece now.", "Dein König ist jetzt eine starke Figur.", "d4 e4 e5")],
  ("...Ke5! attacks the rook and protects the pawn in one move. The rook has to leave, and Black's rooks and king go for White's king together. After ...Rg2+ or ...Rf4+ White's king simply steps to e3 and becomes active itself. A check is not an aim: ask what it improves. Here it improves only White's king.",
   "...Ke5! greift den Turm an und deckt in einem Zug den Bauern. Der Turm muss weg, und die schwarzen Türme gehen zusammen mit dem König auf den weissen König los. Nach ...Tg2+ oder ...Tf4+ geht der weisse König einfach nach e3 und wird selbst aktiv. Ein Schach ist kein Ziel: Frag, was es verbessert. Hier verbessert es nur den weissen König."),
  ("Do not chase the king to a better square.", "Jage den König nicht auf ein besseres Feld."),
  opts=[("rg2", "...Rg2+, a check first", "...Tg2+, zuerst ein Schach", False, "Ke3 comes with an attack on e4.", "Ke3 kommt mit Angriff auf e4.", "Rg2+"),
        ("ke5", "...Ke5, attacking the rook", "...Ke5, den Turm angreifen", True, "Right: attack and defence in one move.", "Richtig: Angriff und Verteidigung in einem Zug.", "Ke5"),
        ("rf4", "...Rf4+, a check from the front", "...Tf4+, ein Schach von vorn", False, "Ke3 attacks your rook and the pawn.", "Ke3 greift deinen Turm und den Bauern an.", "Rf4+")])

R("lp-plan-094687", ("Forward out of danger", "Vorwärts aus der Gefahr"),
  ("Black to move. You are two pawns down, and White threatens to tighten the net. Which move gives you real chances?", "Schwarz am Zug. Du hast zwei Bauern weniger, und Weiss droht, das Netz zuzuziehen. Welcher Zug gibt dir echte Chancen?"),
  [("Which white pawn can your king attack?", "Welchen weissen Bauern kann dein König angreifen?", "The one on f4.", "Den auf f4."), ("What happens at the edge after Rg6?", "Was passiert am Rand nach Tg6?", "The king is cut off, and Kf3 and Rg5 threaten a net.", "Der König ist abgeschnitten, und Kf3 und Tg5 drohen ein Netz.")],
  [("The edge is dangerous for a king.", "Der Rand ist für einen König gefährlich.", "f4 h4")],
  ("...Kg4! attacks f4, protects h5 and escapes from the edge. White is only a little better, although two pawns up. After ...c5 Rg6 the king is shut in, and White wins easily. In rook endgames an active king often saves half a point: going forward can be safer than staying at home.",
   "...Kg4! greift f4 an, deckt h5 und entkommt dem Rand. Weiss steht nur etwas besser, obwohl er zwei Bauern mehr hat. Nach ...c5 Tg6 ist der König eingesperrt, und Weiss gewinnt leicht. Im Turmendspiel rettet ein aktiver König oft einen halben Punkt: Vorwärtsgehen kann sicherer sein als Abwarten."),
  ("In the endgame the active king is the safer king.", "Im Endspiel ist der aktive König der sicherere König."),
  opts=[("c5", "...c5, pushing the c-pawn", "...c5, den c-Bauern vorstossen", False, "Rg6 cuts your king off at the edge.", "Tg6 schneidet deinen König am Rand ab.", "c5"),
        ("rc7", "...Rc7, protecting c6", "...Tc7, c6 decken", False, "Passive: Kf3 comes, and your king is in a net.", "Passiv: Kf3 kommt, und dein König steckt im Netz.", "Rc7"),
        ("kg4", "...Kg4, attacking f4", "...Kg4, f4 angreifen", True, "Right: active and safe at once.", "Richtig: aktiv und sicher zugleich.", "Kg4")])

R("lp-cand-fe392e", ("Which black pawn is the key?", "Welcher schwarze Bauer ist der Schlüssel?"),
  ("White to move. Black's a-pawn will run. Your king can go for the pawns on f5 and h5. Check first, or king first?", "Weiss am Zug. Der schwarze a-Bauer wird laufen. Dein König kann die Bauern f5 und h5 angreifen. Zuerst Schach oder zuerst König?"),
  [("How many moves does the a-pawn need?", "Wie viele Züge braucht der a-Bauer?", "Four, and your rook can go behind it.", "Vier, und dein Turm kann dahinter gehen."), ("What do you get if you take h5?", "Was bekommst du, wenn du h5 schlägst?", "A passed pawn of your own.", "Einen eigenen Freibauern.")],
  [("Every tempo counts for your h-pawn.", "Jedes Tempo zählt für deinen h-Bauern.", "h5 h4", "f4g5 g5h5")],
  ("Kg5! wins h5 and gives White a runner on the h-file. After ...a4 Kxh5 White is in time, and the rook goes behind the a-pawn with Ra8. Rb8+ first drives Black's king closer to its pawn and costs a move. When you are behind in material, create your own passed pawn: it turns defence into a race.",
   "Kg5! gewinnt h5 und gibt Weiss einen Freibauern auf der h-Linie. Nach ...a4 Kxh5 kommt Weiss rechtzeitig, und der Turm geht mit Ta8 hinter den a-Bauern. Zuerst Tb8+ treibt den schwarzen König näher zu seinem Bauern und kostet einen Zug. Hast du weniger Material, schaff dir einen eigenen Freibauern: Er macht aus Verteidigung einen Wettlauf."),
  ("Behind in material? Make your own runner.", "Weniger Material? Schaff dir einen eigenen Freibauern."), level=3,
  fb=[("Kxf5", "A pawn, but the wrong one: ...Rc4 attacks your last pawn, and the a-pawn runs.", "Ein Bauer, aber der falsche: ...Tc4 greift deinen letzten Bauern an, und der a-Bauer läuft.")],
  good=[("Rb8+", "The rook gets active, but the king moves closer to its pawn. What can your own king win?", "Der Turm wird aktiv, aber der König kommt seinem Bauern näher. Was kann dein eigener König gewinnen?")],
  why=(("Why is Kg5 better than the check on b8?", "Warum ist Kg5 besser als das Schach auf b8?"), ("The h-pawn starts to run one move earlier.", "Der h-Bauer läuft einen Zug früher los."),
       ("The check loses the rook.", "Das Schach verliert den Turm.", "No: it only helps Black's king.", "Nein: Es hilft nur dem schwarzen König."), ("Kg5 stops the a-pawn.", "Kg5 stoppt den a-Bauern.", "No: it starts a counter-attack.", "Nein: Es beginnt einen Gegenangriff.")))

R("lp-cand-072e7b", ("The rook that is attacked", "Der angegriffene Turm"),
  ("Black to move. The g4 pawn attacks your rook on f5. Where does it stay useful?", "Schwarz am Zug. Der Bauer g4 greift deinen Turm f5 an. Wo bleibt er nützlich?"),
  [("Which of your pawns does this rook protect?", "Welchen deiner Bauern deckt dieser Turm?", "The one on d5, along the 5th row.", "Den auf d5, entlang der fünften Reihe."), ("Which white pawn can it attack?", "Welchen weissen Bauern kann er angreifen?", "The one that attacked it.", "Den, der ihn angegriffen hat.")],
  [("Stay on the 5th row.", "Bleib auf der fünften Reihe.", "d5 g4")],
  ("...Rg5! keeps d5 protected and attacks g4, so White's king must defend. ...Rg6 uses the pin on the g-file and is playable, too, but it leaves the rook on f5 hanging in a sharp position. If an attacked piece has a job, look for a square from which it still does it, and does something extra.",
   "...Tg5! hält d5 gedeckt und greift g4 an, sodass der weisse König verteidigen muss. ...Tg6 nutzt die Fesselung auf der g-Linie und ist auch spielbar, lässt aber den Turm f5 in einer scharfen Stellung hängen. Hat eine angegriffene Figur eine Aufgabe, such ein Feld, von dem sie sie weiter erfüllt und noch etwas mehr."),
  ("Move away, but keep the job.", "Geh weg, aber behalte die Aufgabe."), level=3,
  good=[("Rg6", "Possible: the g-pawn is pinned. But can the attacked rook itself do the work?", "Möglich: Der g-Bauer ist gefesselt. Aber kann der angegriffene Turm die Arbeit selbst tun?")],
  why=(("Why is ...Rg5 the clearest move?", "Warum ist ...Tg5 der klarste Zug?"), ("It protects d5 and attacks g4 at the same time.", "Es deckt d5 und greift gleichzeitig g4 an."),
       ("It gives check.", "Es gibt Schach.", "No: the g-pawn stands in between.", "Nein: Der g-Bauer steht dazwischen."), ("It wins a rook.", "Es gewinnt einen Turm.", "No: it keeps everything together.", "Nein: Es hält alles zusammen.")))

R("lp-mis-dc8a30", ("Both pawns promote", "Beide Bauern wandeln um"),
  ("White to move. Black's rook has gone to h1 to support the a-pawn. Calculate: what happens if both sides promote?", "Weiss am Zug. Der schwarze Turm ist nach h1 gegangen, um den a-Bauern zu stützen. Rechne: Was passiert, wenn beide Seiten umwandeln?"),
  [("What can your rook do after ...a1=Q?", "Was kann dein Turm nach ...a1=D tun?", "Take the new queen.", "Die neue Dame schlagen."), ("What is left on the board after ...Rxa1?", "Was bleibt nach ...Txa1 auf dem Brett?", "Your pawn promotes on e8.", "Dein Bauer wandelt auf e8 um.")],
  [("Do not stop Black's pawn, outrun it.", "Stopp den schwarzen Bauern nicht, sei schneller.", "e6", "e6e8")],
  ("e7! a1=Q Rxa1 Rxa1 e8=Q, and White has a queen against a rook. Ra4+ also keeps the win, but asks for more care. Black's mistake was to put the rook where it takes back on a1 but no longer watches the e-file. In a race calculate to the very end: who has what when the dust has settled?",
   "e7! a1=D Txa1 Txa1 e8=D, und Weiss hat eine Dame gegen einen Turm. Auch Ta4+ hält den Gewinn fest, verlangt aber mehr Genauigkeit. Der schwarze Fehler war, den Turm dorthin zu stellen, wo er auf a1 zurückschlägt, aber die e-Linie nicht mehr bewacht. Rechne in einem Wettlauf bis ganz zum Schluss: Wer hat was, wenn sich der Staub gelegt hat?"),
  ("Calculate the race until both pawns have promoted.", "Rechne den Wettlauf, bis beide Bauern umgewandelt haben."), level=3,
  good=[("Ra4+", "It wins, too, but there is a direct way. What if you let Black promote?", "Das gewinnt auch, aber es geht direkter. Was, wenn du Schwarz umwandeln lässt?"),
        ("g3+", "It leads to the same race. Do you need the check first?", "Das führt zum gleichen Wettlauf. Brauchst du das Schach zuerst?")])

R("lp-mis-1c8a72", ("Checked, but where to?", "Im Schach, aber wohin?"),
  ("White to move. The rook gives check. Only one king move keeps the extra pawn safe. Look at g4.", "Weiss am Zug. Der Turm gibt Schach. Nur ein Königszug hält den Mehrbauern fest. Schau auf g4."),
  [("Which of your pawns needs the king?", "Welcher deiner Bauern braucht den König?", "The one on g4.", "Der auf g4."), ("What does Black do after Kf4?", "Was macht Schwarz nach Kf4?", "...Rf1+, and the checks never end.", "...Tf1+, und die Schachs hören nicht auf.")],
  [("Stay next to g4 and avoid the next check.", "Bleib neben g4 und weiche dem nächsten Schach aus.", "g4 f3")],
  ("Kf3! protects g4, and after ...Rf1+ the king steps to e2 with gain of time against the rook. Then Rxf6+ wins. On f4 the king is driven back to g3 by checks until g4 falls, and Kd5 leaves the pawns to Black's king. In rook endgames the best shelter from checks is often closer to the checking rook.",
   "Kf3! deckt g4, und nach ...Tf1+ geht der König mit Tempo gegen den Turm nach e2. Dann gewinnt Txf6+. Auf f4 wird der König mit Schachs nach g3 und weiter getrieben, bis g4 fällt, und Kd5 überlässt die Bauern dem schwarzen König. Im Turmendspiel ist der beste Schutz vor Schachs oft näher beim schachgebenden Turm."),
  ("Walk towards the checking rook.", "Geh auf den schachgebenden Turm zu."), level=3,
  fb=[("Kf4", "...Rf1+ and ...Rg1+ follow, and the g-pawn falls.", "Es folgen ...Tf1+ und ...Tg1+, und der g-Bauer fällt."), ("Kd5", "Now ...Kg5 blocks and attacks your pawns.", "Jetzt blockiert ...Kg5 deine Bauern und greift sie an.")])

R("lp-cand-976a62", ("A net on the last row", "Ein Netz auf der letzten Reihe"),
  ("Black to move. White threatens to push f6 and then mate on a8. Where does your king escape?", "Schwarz am Zug. Weiss droht f6 und danach matt auf a8. Wohin entkommt dein König?"),
  [("Which squares would the pawn on f6 take from your king?", "Welche Felder nähme ein Bauer auf f6 deinem König?", "g7 and e7.", "g7 und e7."), ("In which direction is there room?", "In welcher Richtung ist Platz?", "Towards e8 and d7.", "Richtung e8 und d7.")],
  [("Leave the corner before it closes.", "Verlass die Ecke, bevor sie sich schliesst.", "a8 f8 e8")],
  ("...Kf8! leaves the net in time: after f6 the king goes to e8 and on to d7. ...f6 stops the pawn with a pawn, but Ra8+ and Rxa5 win material while your king is chased. A king in the corner behind its own pawns needs an exit in every rook endgame. Look for it before the check comes.",
   "...Kf8! verlässt das Netz rechtzeitig: Nach f6 geht der König nach e8 und weiter nach d7. ...f6 hält den Bauern mit einem Bauern auf, aber Ta8+ und Txa5 gewinnen Material, während dein König gejagt wird. Ein König in der Ecke hinter den eigenen Bauern braucht in jedem Turmendspiel einen Ausgang. Such ihn, bevor das Schach kommt."),
  ("Give your king an exit before the check.", "Gib deinem König einen Ausgang vor dem Schach."), level=3,
  good=[("f6", "It stops the mate, but Ra8+ and Rxa5 follow. Can the king leave the corner instead?", "Das verhindert das Matt, aber es folgen Ta8+ und Txa5. Kann der König stattdessen die Ecke verlassen?")],
  why=(("Why is ...Kf8 better than ...f6?", "Warum ist ...Kf8 besser als ...f6?"), ("The king gets out towards e8, and a5 costs White time.", "Der König entkommt Richtung e8, und a5 kostet Weiss Zeit."),
       ("...f6 is mate in one for White.", "Nach ...f6 setzt Weiss sofort matt.", "No: but the king stays in trouble.", "Nein: Aber der König bleibt in Schwierigkeiten."), ("...Kf8 attacks the rook.", "...Kf8 greift den Turm an.", "No: it runs from the net.", "Nein: Er läuft aus dem Netz.")))

R("lp-cand-6d23e3", ("Give a pawn, win a pawn", "Gib einen Bauern, gewinn einen Bauern"),
  ("Black to move. White's rook will attack a7 or e5. Do you defend everything, or attack c4?", "Schwarz am Zug. Der weisse Turm wird a7 oder e5 angreifen. Verteidigst du alles, oder greifst du c4 an?"),
  [("Which white pawn has no pawn protection?", "Welcher weisse Bauer hat keinen Bauernschutz?", "c4.", "c4."), ("What will White take after Ra5?", "Was schlägt Weiss nach Ta5?", "The pawn on e5.", "Den Bauern e5.")],
  [("Attack is the best defence in rook endgames.", "Angriff ist im Turmendspiel die beste Verteidigung.", "c4 e5")],
  ("...Rc7! attacks c4 at once. After Ra5 Rxc4 Rxe5 the game is open, and Black's rook gets behind White's pawns. ...Rd7 looks for checks first, and White gains one important move. A passive rook that guards a pawn loses slowly. An active rook that gives one pawn for another keeps the chances alive.",
   "...Tc7! greift sofort c4 an. Nach Ta5 Txc4 Txe5 ist das Spiel offen, und der schwarze Turm kommt hinter die weissen Bauern. ...Td7 sucht zuerst Schachs, und Weiss gewinnt einen wichtigen Zug. Ein passiver Turm, der einen Bauern bewacht, verliert langsam. Ein aktiver Turm, der einen Bauern gegen einen anderen gibt, hält die Chancen am Leben."),
  ("Better an active rook than a guarded pawn.", "Lieber ein aktiver Turm als ein gedeckter Bauer."), level=3,
  good=[("Rd7", "Active, but the check on d3 can wait. Which pawn can you attack at once?", "Aktiv, aber das Schach auf d3 kann warten. Welchen Bauern kannst du sofort angreifen?")],
  why=(("Why is ...Rc7 better than ...Rd7?", "Warum ist ...Tc7 besser als ...Td7?"), ("It attacks c4 without losing a move.", "Es greift c4 ohne Zeitverlust an."),
       ("It protects e5.", "Es deckt e5.", "No: e5 will be exchanged for c4.", "Nein: e5 wird gegen c4 getauscht."), ("...Rd7 loses the rook.", "...Td7 verliert den Turm.", "No: it is only one move slower.", "Nein: Es ist nur einen Zug langsamer.")))

R("lp-mis-fad06e", ("The rook left the wrong pawn", "Der Turm verliess den falschen Bauern"),
  ("White to move. Black's rook has gone to e2 to attack your pawns. Which of Black's own pawns is weak now?", "Weiss am Zug. Der schwarze Turm ist nach e2 gegangen, um deine Bauern anzugreifen. Welcher schwarze Bauer ist jetzt schwach?"),
  [("Which black pawn blocks your king?", "Welcher schwarze Bauer hält deinen König auf?", "The one on f5.", "Der auf f5."), ("How can your rook and king attack it together?", "Wie können ihn dein Turm und dein König zusammen angreifen?", "The rook along the 5th row.", "Der Turm entlang der fünften Reihe.")],
  [("Use the 5th row.", "Nutze die fünfte Reihe.", "f5 b5", "b5f5")],
  ("Rb5! attacks f5 twice, and Black's king alone cannot hold it. After Rxf5 White is two pawns up and pushes e4. Other rook moves let Black counter-attack with ...Rb2 or ...Rc2, and the game is equal. A counter-attack is only good if your own weak point can wait. Here it could not.",
   "Tb5! greift f5 zweimal an, und der schwarze König allein kann ihn nicht halten. Nach Txf5 hat Weiss zwei Bauern mehr und stösst e4 vor. Andere Turmzüge erlauben Schwarz Gegenangriff mit ...Tb2 oder ...Tc2, und das Spiel ist ausgeglichen. Ein Gegenangriff ist nur gut, wenn die eigene Schwäche warten kann. Hier konnte sie es nicht."),
  ("Before you attack, ask what your piece was guarding.", "Frag vor dem Angriff, was deine Figur bewacht hat."), level=2)

# ================= Minor pieces =================
R("lp-ass-ea24f2", ("Three pieces, one prisoner", "Drei Figuren, ein Gefangener"),
  ("White to move. White has two knights against a bishop and two pawns. Look at the knight on h4. Who stands better?", "Weiss am Zug. Weiss hat zwei Springer gegen Läufer und zwei Bauern. Schau auf den Springer h4. Wer steht besser?"),
  [("Where can the knight on h4 go?", "Wohin kann der Springer h4?", "Nowhere safe: king and pawns cover all squares.", "Nirgends sicher hin: König und Bauern decken alle Felder."), ("Who attacks it?", "Wer greift ihn an?", "Black's king.", "Der schwarze König.")],
  [("Count only the pieces that will survive.", "Zähle nur die Figuren, die überleben.", "h4 g5")],
  ("Black is better, because the knight on h4 is attacked and has no safe square. g3 is the best try and saves it for a pawn, but Black's bishop and passed pawns stay strong. Material on paper is not material on the board: a piece that is trapped counts as lost.",
   "Schwarz steht besser, weil der Springer h4 angegriffen ist und kein sicheres Feld hat. g3 ist der beste Versuch und rettet ihn für einen Bauern, aber der schwarze Läufer und die Freibauern bleiben stark. Material auf dem Papier ist nicht Material auf dem Brett: Eine gefangene Figur zählt als verloren."),
  ("A trapped piece does not count.", "Eine gefangene Figur zählt nicht."), level=3,
  opts=[("w", "White: two pieces against one", "Weiss: zwei Figuren gegen eine", False, "One of them is about to be lost.", "Eine davon geht gleich verloren."),
        ("e", "Equal: two pawns make up for the piece", "Ausgeglichen: Zwei Bauern gleichen die Figur aus", False, "They would, but the knight on h4 is attacked.", "Das täten sie, aber der Springer h4 ist angegriffen."),
        ("b", "Black: the knight on h4 is trapped", "Schwarz: Der Springer h4 ist gefangen", True, "Right: look at its squares.", "Richtig: Schau auf seine Felder.")])

R("lp-tac-f1d7f8", ("The king attacks two", "Der König greift zwei an"),
  ("Black to move. White's pawns on c6 and d5 are far advanced. Find the only move that saves the game.", "Schwarz am Zug. Die weissen Bauern c6 und d5 stehen weit vorn. Finde den einzigen Zug, der die Partie rettet."),
  [("What supports the knight on e6 and the pawn on c6?", "Was stützt den Springer e6 und den Bauern c6?", "The pawn on d5.", "Der Bauer d5."), ("What can you give for the last pawn?", "Was kannst du für den letzten Bauern geben?", "Your bishop on c7.", "Deinen Läufer auf c7.")],
  [("Take the pawn that holds everything.", "Schlag den Bauern, der alles hält.", "d5 c7")],
  ("...Kxd5! After c7 Bxc7 Nxc7+ Black has lost the bishop, but both dangerous pawns have gone, and with pawns on e4 and h6 against one White cannot win. ...Kd6 looks natural but lets c7 through. When you defend, count which pawns the opponent needs to win. If they disappear, a piece is a fair price.",
   "...Kxd5! Nach c7 Lxc7 Sxc7+ hat Schwarz den Läufer verloren, aber beide gefährlichen Bauern sind weg, und mit Bauern auf e4 und h6 gegen einen kann Weiss nicht gewinnen. ...Kd6 sieht natürlich aus, lässt aber c7 durch. Zähle in der Verteidigung, welche Bauern der Gegner zum Gewinnen braucht. Verschwinden sie, ist eine Figur ein fairer Preis."),
  ("Without pawns the extra piece does not win.", "Ohne Bauern gewinnt die Mehrfigur nicht."),
  fb=[("Kd6", "c7 follows at once, and the pawn cannot be stopped.", "Es folgt sofort c7, und der Bauer ist nicht mehr zu stoppen.")])

R("lp-tac-94f42d", ("Do not take, pass", "Nicht schlagen, vorbeigehen"),
  ("White to move. You can take on e5 with king or pawn. Is there something better?", "Weiss am Zug. Du kannst mit König oder Bauer auf e5 schlagen. Gibt es etwas Besseres?"),
  [("Which of your pawns could become a protected passed pawn?", "Welcher deiner Bauern könnte ein gedeckter Freibauer werden?", "The d-pawn, protected by e4.", "Der d-Bauer, von e4 gedeckt."), ("Whose way does the black e-pawn block?", "Wem versperrt der schwarze e-Bauer den Weg?", "Its own bishop on c3.", "Dem eigenen Läufer c3.")],
  [("Leave the black pawn where it is.", "Lass den schwarzen Bauern stehen.", "d4 e5")],
  ("d5! creates a protected passed pawn, and Black's own pawn on e5 shuts the bishop out. Your king goes to e6 and escorts the pawn home. After dxe5 or Kxe5 the bishop gets open lines and can stop the pawns. A pawn that blocks an enemy piece can be worth more on the board than in your hand.",
   "d5! schafft einen gedeckten Freibauern, und der eigene schwarze Bauer e5 sperrt den Läufer aus. Dein König geht nach e6 und begleitet den Bauern ins Ziel. Nach dxe5 oder Kxe5 bekommt der Läufer offene Linien und kann die Bauern stoppen. Ein Bauer, der eine gegnerische Figur versperrt, kann auf dem Brett mehr wert sein als in deiner Hand."),
  ("Leave the pawn that blocks their piece.", "Lass den Bauern stehen, der ihre Figur versperrt."),
  fb=[("dxe5", "Now the diagonal is open, and bishop and king stop the e-pawns.", "Jetzt ist die Diagonale offen, und Läufer und König stoppen die e-Bauern."), ("Kxe5", "A pawn up, but the bishop becomes active. Which push keeps it shut in?", "Ein Bauer mehr, aber der Läufer wird aktiv. Welcher Vorstoss hält ihn eingesperrt?")])

R("lp-tac-a1f2b2", ("Before the knight jumps", "Bevor der Springer springt"),
  ("Black to move. The pawn on f7 wants to promote, and the knight on f8 will move with check. How do you stop both?", "Schwarz am Zug. Der Bauer f7 will umwandeln, und der Springer f8 wird mit Schach ziehen. Wie stoppst du beides?"),
  [("What does Ng6+ threaten?", "Was droht Sg6+?", "Promotion on f8 with check.", "Die Umwandlung auf f8 mit Schach."), ("Which square attacks pawn and knight?", "Welches Feld greift Bauer und Springer an?", "g7.", "g7.")],
  [("Use the king, now.", "Nutze den König, jetzt.", "f7 f8")],
  ("...Kg7! attacks f7 and f8. The knight may give check on e6, but then ...Kxf7 follows, and Black holds with the b-pawn. After any knight move by Black, Ng6+ and f8=Q win at once. If a pawn is one step from promotion, nothing else matters: stop it first.",
   "...Kg7! greift f7 und f8 an. Der Springer darf auf e6 Schach geben, aber dann folgt ...Kxf7, und Schwarz hält sich mit dem b-Bauern. Nach jedem schwarzen Springerzug gewinnen Sg6+ und f8=D sofort. Steht ein Bauer einen Schritt vor der Umwandlung, zählt nichts anderes: Stopp ihn zuerst."),
  ("One step from promotion: stop it at once.", "Einen Schritt vor der Umwandlung: sofort stoppen."), level=2)

R("lp-tac-915a36", ("The attacked knight attacks", "Der angegriffene Springer greift an"),
  ("Black to move. White's king attacks your knight. Move it to a square where it wins something.", "Schwarz am Zug. Der weisse König greift deinen Springer an. Zieh ihn auf ein Feld, wo er etwas gewinnt."),
  [("Which white pawn is far from its king?", "Welcher weisse Bauer ist weit vom König weg?", "The one on h4.", "Der auf h4."), ("Can White's bishop protect it?", "Kann der weisse Läufer ihn decken?", "No: it moves on light squares, h4 is dark.", "Nein: Er zieht auf hellen Feldern, h4 ist dunkel.")],
  [("Look at the h-file.", "Schau auf die h-Linie.", "h4 g6")],
  ("...Ng6! attacks h4, and the bishop can never protect a pawn on a dark square. After Bf3 Nxh4 Bxh5 Black has an extra pawn, an active king and White's weak pawn on a4 as a target. The check on d5 gives White's king time. A bishop guards only half of the board: put your targets on the other half.",
   "...Sg6! greift h4 an, und der Läufer kann einen Bauern auf einem dunklen Feld nie decken. Nach Lf3 Sxh4 Lxh5 hat Schwarz einen Mehrbauern, einen aktiven König und den schwachen weissen Bauern a4 als Ziel. Das Schach auf d5 gibt dem weissen König Zeit. Ein Läufer bewacht nur das halbe Brett: Such deine Ziele auf der anderen Hälfte."),
  ("Attack on the colour the bishop cannot reach.", "Greif auf der Farbe an, die der Läufer nicht erreicht."), level=2,
  fb=[("Nd5+", "A check, but the knight does not win anything there. Which pawn can nobody protect?", "Ein Schach, aber dort gewinnt der Springer nichts. Welchen Bauern kann niemand decken?")])

R("lp-ass-ccab79", ("Extra pawn against active pieces", "Mehrbauer gegen aktive Figuren"),
  ("White to move. Black has a pawn more. White has a bishop, an active king and a passed b-pawn. How do you judge it?", "Weiss am Zug. Schwarz hat einen Bauern mehr. Weiss hat einen Läufer, einen aktiven König und einen freien b-Bauern. Wie beurteilst du das?"),
  [("Which pawn is a passed pawn?", "Welcher Bauer ist ein Freibauer?", "White's pawn on b2.", "Der weisse Bauer b2."), ("What do Black's knights attack?", "Was greifen die schwarzen Springer an?", "The pawn on g4.", "Den Bauern g4.")],
  [("Compare the runner with the majority.", "Vergleiche den Freibauern mit der Mehrheit.", "b2 g4 e6")],
  ("The chances are about equal. Black has an extra pawn, but the four pawns on the kingside make a passed pawn only slowly. White's bishop looks at both wings, and the b-pawn can become dangerous. White must first protect g4, best with Kf4. In endgames with play on two wings a bishop makes up for a lot.",
   "Die Chancen sind etwa gleich. Schwarz hat einen Mehrbauern, aber die vier Bauern am Königsflügel ergeben nur langsam einen Freibauern. Der weisse Läufer schaut auf beide Flügel, und der b-Bauer kann gefährlich werden. Weiss muss zuerst g4 decken, am besten mit Kf4. In Endspielen mit Spiel auf zwei Flügeln gleicht ein Läufer vieles aus."),
  ("Two wings: the bishop is worth something extra.", "Zwei Flügel: Der Läufer ist etwas mehr wert."),
  opts=[("w", "White: the passed pawn wins", "Weiss: Der Freibauer gewinnt", False, "It is still on b2, and Black's knights can stop it.", "Er steht noch auf b2, und die schwarzen Springer können ihn stoppen."),
        ("e", "About equal: activity for a pawn", "Etwa ausgeglichen: Aktivität für einen Bauern", True, "Right: both sides have something to play for.", "Richtig: Beide Seiten haben etwas, wofür sie spielen."),
        ("b", "Black: a pawn up wins", "Schwarz: Ein Mehrbauer gewinnt", False, "Not automatically: compare the pieces, too.", "Nicht automatisch: Vergleiche auch die Figuren.")])

R("lp-tac-5ad37a", ("Pawn or knight?", "Bauer oder Springer?"),
  ("Black to move. You are in check, and the pawn on f7 is about to promote. What do you take?", "Schwarz am Zug. Du stehst im Schach, und der Bauer f7 wandelt gleich um. Was schlägst du?"),
  [("Which white piece gives check?", "Welche weisse Figur gibt Schach?", "The knight on e6.", "Der Springer e6."), ("What happens if you attack the knight instead?", "Was passiert, wenn du stattdessen den Springer angreifst?", "The pawn promotes.", "Der Bauer wandelt um.")],
  [("Remove the bigger danger.", "Beseitige die grössere Gefahr.", "f7")],
  ("...Kxf7! removes the pawn, and the knight goes on living. After ...Kf6 f8=Q+ you take the knight, but White has a queen. After ...Kxf7, however, Black holds the draw with knight and b-pawn, because White has only two pawns left. Out of two targets take the one that becomes stronger with every move.",
   "...Kxf7! beseitigt den Bauern, und der Springer bleibt am Leben. Nach ...Kf6 f8=D+ schlägst du zwar den Springer, aber Weiss hat eine Dame. Nach ...Kxf7 dagegen hält Schwarz mit Springer und b-Bauer remis, weil Weiss nur noch zwei Bauern hat. Nimm von zwei Zielen das, das mit jedem Zug stärker wird."),
  ("Take the target that grows.", "Nimm das Ziel, das wächst."), level=1,
  fb=[("Kf6", "You attack the knight, but f8=Q+ comes first.", "Du greifst den Springer an, aber zuerst kommt f8=D+.")])

R("lp-mis-6fa668", ("The forgotten neighbour", "Der vergessene Nachbar"),
  ("White to move. Black has just pushed a pawn from g5 to g4. Which black pawn has no protection?", "Weiss am Zug. Schwarz hat gerade einen Bauern von g5 nach g4 gezogen. Welcher schwarze Bauer hat keinen Schutz?"),
  [("Which pawns can your knight reach?", "Welche Bauern erreicht dein Springer?", "The one on h6.", "Den auf h6."), ("What does the knight attack from there?", "Was greift der Springer von dort an?", "The other pawn on g4.", "Den anderen Bauern auf g4.")],
  [("Look at the pawn that stayed behind.", "Schau auf den Bauern, der zurückgeblieben ist.", "h6 g4")],
  ("Nxh6! wins a pawn and attacks the next one. White keeps bishop and knight against a knight, and Black's last pawn becomes weak. Quiet moves like Be4 allow ...h5, and the pawns protect each other again. Black pushed the pawn and forgot what was weak already. After every move of your opponent look for unprotected pieces and pawns.",
   "Sxh6! gewinnt einen Bauern und greift gleich den nächsten an. Weiss behält Läufer und Springer gegen einen Springer, und der letzte schwarze Bauer wird schwach. Ruhige Züge wie Le4 erlauben ...h5, und die Bauern decken sich wieder. Schwarz ist mit dem Bauern vorgegangen und hat vergessen, was schon schwach war. Such nach jedem Zug des Gegners nach ungedeckten Figuren und Bauern."),
  ("After every move: what is unprotected?", "Nach jedem Zug: Was ist ungedeckt?"), level=1)

R("lp-mis-02f2b2", ("Can you afford to take?", "Kannst du dir das Schlagen leisten?"),
  ("White to move. Black's king has gone to h7, and e6 is unprotected. But Black has a pawn on c3. Is there time to take?", "Weiss am Zug. Der schwarze König ist nach h7 gegangen, und e6 ist ungedeckt. Aber Schwarz hat einen Bauern auf c3. Ist Zeit zum Schlagen?"),
  [("Which square must Black's pawn pass?", "Über welches Feld muss der schwarze Bauer?", "c2 and then c1.", "c2 und dann c1."), ("Which of your pieces watches c1?", "Welche deiner Figuren bewacht c1?", "The bishop on e3.", "Der Läufer e3.")],
  [("Check the promotion square first.", "Prüfe zuerst das Umwandlungsfeld.", "c1 e6", "e3c1")],
  ("Kxe6! is safe, because the bishop on e3 controls c1. Now White has a passed e-pawn with the king beside it, and h6 ties Black's king down. f4 wins, too, because the e-pawn gets a helper. Bg5 is slower and lets Black's king come back. Before you take in an endgame, check the opponent's passed pawn. If one piece can hold it from afar, your king is free.",
   "Kxe6! ist sicher, weil der Läufer e3 das Feld c1 kontrolliert. Jetzt hat Weiss einen freien e-Bauern mit dem König daneben, und h6 bindet den schwarzen König. Auch f4 gewinnt, weil der e-Bauer einen Helfer bekommt. Lg5 ist langsamer und lässt den schwarzen König zurückkommen. Prüfe vor dem Schlagen im Endspiel den gegnerischen Freibauern. Hält ihn eine Figur aus der Ferne auf, ist dein König frei."),
  ("A bishop stops a pawn from far away and frees your king.", "Ein Läufer stoppt einen Bauern von weitem und macht deinen König frei."), level=2,
  good=[("f4", "It wins as well. But is there a pawn you can simply take?", "Das gewinnt auch. Aber gibt es einen Bauern, den du einfach schlagen kannst?")])

# ================= Technique =================
R("lp-ass-70de85", ("Pawns close to the goal", "Bauern kurz vor dem Ziel"),
  ("White to move. The pieces are equal: rook and bishop each. Compare the passed pawns. Who stands better?", "Weiss am Zug. Die Figuren sind gleich: je Turm und Läufer. Vergleiche die Freibauern. Wer steht besser?"),
  [("How far is each passed pawn from promotion?", "Wie weit ist jeder Freibauer von der Umwandlung weg?", "White's a-pawn three steps, Black's d-pawn one.", "Der weisse a-Bauer drei Schritte, der schwarze d-Bauer einen."), ("Which white pieces are tied to d1?", "Welche weissen Figuren sind an d1 gebunden?", "The bishop and the rook.", "Der Läufer und der Turm.")],
  [("Which side can move freely?", "Welche Seite kann sich frei bewegen?", "d2 a5")],
  ("Black is better: three pawns against one, and the d-pawn on d2 ties down bishop and rook. White's hope is the a-pawn, so a6 is the best try. A passed pawn on the last row but one works like an extra piece, because the opponent needs one or two pieces to hold it.",
   "Schwarz steht besser: drei Bauern gegen einen, und der d-Bauer auf d2 bindet Läufer und Turm. Die weisse Hoffnung ist der a-Bauer, darum ist a6 der beste Versuch. Ein Freibauer auf der vorletzten Reihe wirkt wie eine zusätzliche Figur, weil der Gegner ein bis zwei Figuren braucht, um ihn zu halten."),
  ("A pawn on the 7th row ties pieces down.", "Ein Bauer auf der siebten Reihe bindet Figuren."),
  opts=[("w", "White: the a-pawn is faster", "Weiss: Der a-Bauer ist schneller", False, "It needs three moves, and Black's bishop reaches a7 in time.", "Er braucht drei Züge, und der schwarze Läufer kommt rechtzeitig nach a7."),
        ("e", "Equal: rook and bishop on both sides", "Ausgeglichen: Turm und Läufer auf beiden Seiten", False, "Now compare the pawns and the freedom of the pieces.", "Vergleiche nun die Bauern und die Freiheit der Figuren."),
        ("b", "Black: more pawns, and one of them on d2", "Schwarz: mehr Bauern, und einer steht auf d2", True, "Right: two white pieces must watch it.", "Richtig: Zwei weisse Figuren müssen ihn bewachen.")])

R("lp-plan-bfed87", ("Hold the first row", "Halte die erste Reihe"),
  ("White to move. Black's pawns are close to your king, and the queen wants to check on b1. Which move defends best?", "Weiss am Zug. Die schwarzen Bauern stehen nahe bei deinem König, und die Dame will auf b1 Schach geben. Welcher Zug verteidigt am besten?"),
  [("Which row is weak?", "Welche Reihe ist schwach?", "Your first row, around the king.", "Deine erste Reihe, um den König."), ("Which piece can protect it and attack e3?", "Welche Figur kann sie schützen und e3 angreifen?", "The knight from f1.", "Der Springer von f1.")],
  [("A retreat can cover the king.", "Ein Rückzug kann den König decken.", "f1 e3")],
  ("Nf1! shields the king and attacks e3. White holds, although Black's queen can still give checks. Kf1 or Ra1 allow ...d3, and Black's pawns join the attack. In sharp endgames with a queen against pieces the first duty is to protect your king. The attack on the pawns comes after.",
   "Sf1! schirmt den König ab und greift e3 an. Weiss hält sich, auch wenn die schwarze Dame noch Schachs geben kann. Kf1 oder Ta1 erlauben ...d3, und die schwarzen Bauern greifen mit an. In scharfen Endspielen mit einer Dame gegen Figuren kommt zuerst der Schutz deines Königs. Der Angriff auf die Bauern folgt danach."),
  ("Against a queen: first protect your king.", "Gegen eine Dame: Schütz zuerst deinen König."),
  opts=[("kf1", "Kf1, stepping aside", "Kf1, zur Seite gehen", False, "...d3 comes, and Black's pawns and queen break through together.", "...d3 kommt, und die schwarzen Bauern und die Dame brechen zusammen durch.", "Kf1"),
        ("nf1", "Nf1, back to protect the king", "Sf1, zurück zum Schutz des Königs", True, "Right: one move with two jobs.", "Richtig: ein Zug mit zwei Aufgaben.", "Nf1"),
        ("ra1", "Ra1, protecting the first row", "Ta1, die erste Reihe decken", False, "It guards the row, but ...d3 comes, and nothing attacks Black's pawns.", "Das deckt die Reihe, aber ...d3 kommt, und nichts greift die schwarzen Bauern an.", "Ra1")])

R("lp-plan-25a5b0", ("Close the bishop's door", "Schliess dem Läufer die Tür"),
  ("White to move. Black's bishop wants to go to d3 and f1, close to your king. How do you stop it?", "Weiss am Zug. Der schwarze Läufer will nach d3 und f1, nahe an deinen König. Wie verhinderst du das?"),
  [("Which square does the bishop need first?", "Welches Feld braucht der Läufer zuerst?", "d3.", "d3."), ("Which file controls it?", "Welche Linie kontrolliert es?", "The d-file.", "Die d-Linie.")],
  [("Put the rook on the right file.", "Stell den Turm auf die richtige Linie.", "d3 f1", "d7d3")],
  ("Rd7! takes the square d3 from the bishop. White is still worse, because Black has a bishop for a pawn, but there is no quick attack. After a4 or Ra5 the bishop reaches f1 by way of d3, and White's king is in danger. When you are worse, find your opponent's best plan and make it difficult.",
   "Td7! nimmt dem Läufer das Feld d3. Weiss steht weiterhin schlechter, weil Schwarz einen Läufer für einen Bauern hat, aber es gibt keinen schnellen Angriff. Nach a4 oder Ta5 kommt der Läufer über d3 nach f1, und der weisse König ist in Gefahr. Stehst du schlechter, finde den besten Plan des Gegners und erschwere ihn."),
  ("Worse? Make the opponent's best plan difficult.", "Schlechter? Erschwere den besten Plan des Gegners."),
  opts=[("rd7", "Rd7, guarding d3", "Td7, d3 bewachen", True, "Right: the bishop's road is closed.", "Richtig: Der Weg des Läufers ist versperrt.", "Rd7"),
        ("ra5", "Ra5, active on the 5th row", "Ta5, aktiv auf der fünften Reihe", False, "...Bd3 comes, and the bishop reaches f1.", "...Ld3 kommt, und der Läufer erreicht f1.", "Ra5"),
        ("a4", "a4, running with the passed pawn", "a4, mit dem Freibauern laufen", False, "Too slow: ...Bd3 and ...Bf1 bring your king into trouble first.", "Zu langsam: ...Ld3 und ...Lf1 bringen zuerst deinen König in Not.", "a4")])

R("lp-plan-fc33eb", ("Which rook square stops the pawn?", "Welches Turmfeld stoppt den Bauern?"),
  ("Black to move. White wants to play Bg7 and run with the h-pawn. How does your rook get back in time?", "Schwarz am Zug. Weiss will Lg7 spielen und mit dem h-Bauern laufen. Wie kommt dein Turm rechtzeitig zurück?"),
  [("Which side of the board needs your rook?", "Welche Seite des Bretts braucht deinen Turm?", "The kingside, near the h-pawn.", "Der Königsflügel, beim h-Bauern."), ("Which row leads there?", "Welche Reihe führt dorthin?", "The 5th, as long as no pawn stands on it.", "Die fünfte, solange kein Bauer darauf steht.")],
  [("Go across the 5th row.", "Geh über die fünfte Reihe.", "f5 h6", "b5h5")],
  ("...Rb5! keeps the 5th row open. If White plays Bg7, ...Kf7! follows, and the check Rf3+ is answered by ...Rf5: Black holds. ...d5 blocks this road with your own pawn, and after Bg7 the h-pawn runs. ...Rb1 aims at the h-file, too, but Bg7 e5 Kg6 follows, and White is faster. Before you push a passed pawn, make sure your pieces can still stop the other one.",
   "...Tb5! hält die fünfte Reihe offen. Spielt Weiss Lg7, folgt ...Kf7!, und auf das Schach Tf3+ antwortet ...Tf5: Schwarz hält sich. ...d5 versperrt diesen Weg mit dem eigenen Bauern, und nach Lg7 läuft der h-Bauer. Auch ...Tb1 zielt auf die h-Linie, aber es folgt Lg7 e5 Kg6, und Weiss ist schneller. Bevor du einen Freibauern vorstösst, prüfe, ob deine Figuren den anderen noch stoppen können."),
  ("Keep the road open for your rook.", "Halte deinem Turm den Weg frei."),
  opts=[("d5", "...d5, running with the pawn", "...d5, mit dem Bauern laufen", False, "It closes the 5th row for your rook. Bg7 follows.", "Das schliesst die fünfte Reihe für deinen Turm. Es folgt Lg7.", "d5"),
        ("rb5", "...Rb5, ready for the kingside", "...Tb5, bereit für den Königsflügel", True, "Right: from here it reaches f5 or h5 when needed.", "Richtig: Von hier erreicht er bei Bedarf f5 oder h5.", "Rb5"),
        ("rb1", "...Rb1, behind the pawn", "...Tb1, hinter den Bauern", False, "One move too slow: Bg7 and Kg6 support the pawn.", "Einen Zug zu langsam: Lg7 und Kg6 stützen den Bauern.", "Rb1")])

R("lp-plan-6a8867", ("The knight finds the best road", "Der Springer findet den besten Weg"),
  ("White to move. Black's rook attacks your knight. From which square does it threaten the most next move?", "Weiss am Zug. Der schwarze Turm greift deinen Springer an. Von welchem Feld droht er im nächsten Zug am meisten?"),
  [("Which square attacks f5 and b3 at once?", "Welches Feld greift f5 und b3 zugleich an?", "d4.", "d4."), ("Which knight moves lead there?", "Welche Springerzüge führen dorthin?", "The one over c6.", "Der über c6.")],
  [("Think two knight moves ahead.", "Denk zwei Springerzüge voraus.", "d4 f5 b3")],
  ("Nc6! threatens mate on b8, and the next stop is d4, where the knight attacks the rook on f5 and the dangerous pawn on b3. White is a little worse but fights on. After Nc4 or Nf7 the knight stands safe but far from its targets, and Black's king comes out with ...Ke7. Knights are slow, so plan their journey: ask where you want to be in two moves.",
   "Sc6! droht matt auf b8, und die nächste Station ist d4, wo der Springer den Turm f5 und den gefährlichen Bauern b3 angreift. Weiss steht etwas schlechter, kämpft aber weiter. Auf c4 oder f7 steht der Springer zwar sicher, aber weit weg von seinen Zielen, und der schwarze König kommt mit ...Ke7 heraus. Springer sind langsam, also plane ihre Reise: Frag, wo du in zwei Zügen sein willst."),
  ("Plan a knight two moves ahead.", "Plane einen Springer zwei Züge voraus."),
  opts=[("nc4", "Nc4, protecting b2", "Sc4, b2 decken", False, "Solid, but the knight attacks nothing. ...Ke7 follows.", "Solide, aber der Springer greift nichts an. Es folgt ...Ke7.", "Nc4"),
        ("nf7", "Nf7, attacking near the king", "Sf7, in Königsnähe angreifen", False, "The knight is alone there, and ...Ke7 comes.", "Der Springer ist dort allein, und ...Ke7 kommt.", "Nf7"),
        ("nc6", "Nc6, on the way to d4", "Sc6, unterwegs nach d4", True, "Right: d4 is the dream square.", "Richtig: d4 ist das Traumfeld.", "Nc6")])

R("lp-plan-5e7620", ("Get behind the runner", "Hinter den Freibauern"),
  ("White to move. Black's king attacks your rook, and the b-pawn wants to run. Where does the rook belong?", "Weiss am Zug. Der schwarze König greift deinen Turm an, und der b-Bauer will laufen. Wohin gehört der Turm?"),
  [("From which side does a rook stop a passed pawn best?", "Von welcher Seite stoppt ein Turm einen Freibauern am besten?", "From behind.", "Von hinten."), ("Which file is that?", "Welche Linie ist das?", "The b-file.", "Die b-Linie.")],
  [("Behind the pawn, not in front of it.", "Hinter den Bauern, nicht davor.", "b4", "b6b4")],
  ("Rb6! goes behind the pawn: when it moves forward, the rook's line gets longer. White is still worse, but the pawn does not run through. After Rc4 or Rc5 the answer ...b3 runs, supported by the bishop on g7, and b2 comes next. Rooks belong behind passed pawns, your own and those of your opponent.",
   "Tb6! geht hinter den Bauern: Zieht er vorwärts, wird die Linie des Turms länger. Weiss steht weiterhin schlechter, aber der Bauer läuft nicht durch. Nach Tc4 oder Tc5 läuft ...b3, vom Läufer g7 gestützt, und als Nächstes kommt b2. Türme gehören hinter Freibauern, hinter die eigenen und die gegnerischen."),
  ("Rooks belong behind passed pawns.", "Türme gehören hinter Freibauern."), level=2,
  opts=[("rc5", "Rc5, active on the 5th row", "Tc5, aktiv auf der fünften Reihe", False, "...b3 runs at once.", "...b3 läuft sofort los.", "Rc5"),
        ("rc4", "Rc4, attacking the pawn from the side", "Tc4, den Bauern von der Seite angreifen", False, "...b3, and the pawn has escaped.", "...b3, und der Bauer ist entkommen.", "Rc4"),
        ("rb6", "Rb6, behind the pawn", "Tb6, hinter den Bauern", True, "Right: now every step makes your rook stronger.", "Richtig: Jetzt macht jeder Schritt deinen Turm stärker.", "Rb6")])

R("lp-cand-965ea0", ("King or rook forward?", "König oder Turm nach vorn?"),
  ("Black to move. You are a pawn up with an active knight. Which piece still has to come into play?", "Schwarz am Zug. Du hast einen Bauern mehr und einen aktiven Springer. Welche Figur muss noch ins Spiel?"),
  [("Which pawn is your strongest?", "Welcher Bauer ist dein stärkster?", "The passed pawn on e4.", "Der Freibauer e4."), ("Who can support it best?", "Wer kann ihn am besten stützen?", "The king, from e5 and d4.", "Der König, von e5 und d4.")],
  [("Bring the king in front.", "Bring den König nach vorn.", "e4 d4")],
  ("...Ke5! After Nc4+ Kd4 White can take a5, but Black's king, knight and e-pawn are close to White's king: ...e3 comes with threats. ...Re8 supports the pawn from behind and is solid, but slower. In endgames the side with the active king may often give a pawn, if its own passed pawn gets faster.",
   "...Ke5! Nach Sc4+ Kd4 kann Weiss a5 schlagen, aber der schwarze König, der Springer und der e-Bauer stehen nahe beim weissen König: ...e3 kommt mit Drohungen. ...Te8 stützt den Bauern von hinten und ist solide, aber langsamer. Im Endspiel darf die Seite mit dem aktiven König oft einen Bauern geben, wenn der eigene Freibauer dadurch schneller wird."),
  ("The king escorts the passed pawn.", "Der König begleitet den Freibauern."), level=3,
  good=[("Re8", "Solid, but your king is still waiting. Which square brings it next to the passed pawn?", "Solide, aber dein König wartet noch. Welches Feld bringt ihn neben den Freibauern?")],
  why=(("Why is ...Ke5 stronger than ...Re8?", "Warum ist ...Ke5 stärker als ...Te8?"), ("King, knight and pawn attack together.", "König, Springer und Bauer greifen zusammen an."),
       ("It protects a5.", "Es deckt a5.", "No: a5 may fall. Speed matters more.", "Nein: a5 darf fallen. Tempo zählt mehr."), ("...Re8 loses the e-pawn.", "...Te8 verliert den e-Bauern.", "No: it protects it, but slowly.", "Nein: Es deckt ihn, aber langsam.")))

R("lp-cand-ad8133", ("Who guards the king?", "Wer bewacht den König?"),
  ("Black to move. White threatens Qxg7 mate. Which moves defend and keep the queen useful?", "Schwarz am Zug. Weiss droht Dxg7 matt. Welche Züge verteidigen und halten die Dame nützlich?"),
  [("How often is g7 attacked, and by whom?", "Wie oft ist g7 angegriffen, und von wem?", "Twice: queen and bishop.", "Zweimal: Dame und Läufer."), ("What will your b-pawn do later?", "Was macht dein b-Bauer später?", "Run, as soon as the king is safe.", "Laufen, sobald der König sicher ist.")],
  [("Protect g7 from the g-file.", "Deck g7 von der g-Linie aus.", "g7", "g6g7")],
  ("...Qg6 and ...Qg4 both protect g7 from the g-file. White takes on a5, but the b-pawn runs with ...b3 and gives Black enough play. ...Kg6 moves the king into the open: Qxg7+ comes with check, and White hunts it. Protect with the queen, not with the king, as long as the enemy queen is on the board.",
   "...Dg6 und ...Dg4 decken g7 beide von der g-Linie aus. Weiss schlägt auf a5, aber der b-Bauer läuft mit ...b3 und gibt Schwarz genug Spiel. ...Kg6 stellt den König ins Freie: Dxg7+ kommt mit Schach, und Weiss jagt ihn. Decke mit der Dame, nicht mit dem König, solange die gegnerische Dame auf dem Brett ist."),
  ("With queens on the board keep your king covered.", "Mit Damen auf dem Brett: Halte deinen König gedeckt."), level=3,
  opts=[("qg6", "...Qg6, protecting closely", "...Dg6, aus der Nähe decken", True, "Good: king and g7 are safe.", "Gut: König und g7 sind sicher.", "Qg6"),
        ("qg4", "...Qg4, protecting from afar", "...Dg4, von weitem decken", True, "Good: the queen also stays active against White's king.", "Gut: Die Dame bleibt auch gegen den weissen König aktiv.", "Qg4"),
        ("kg6", "...Kg6, protecting with the king", "...Kg6, mit dem König decken", False, "Qxg7+ Kf5, and your king is chased across the board.", "Dxg7+ Kf5, und dein König wird über das Brett gejagt.", "Kg6")])

R("lp-mis-353c62", ("The bishop that cannot take", "Der Läufer, der nicht schlagen kann"),
  ("White to move. Black has just played ...f6 and thinks the bishop protects it. Is that true?", "Weiss am Zug. Schwarz hat gerade ...f6 gespielt und glaubt, der Läufer decke den Bauern. Stimmt das?"),
  [("What stands behind the bishop on the g-file?", "Was steht auf der g-Linie hinter dem Läufer?", "The king.", "Der König."), ("Which white piece pins it?", "Welche weisse Figur fesselt ihn?", "The rook on g3.", "Der Turm g3.")],
  [("A pinned piece does not protect.", "Eine gefesselte Figur deckt nicht.", "f6 g7", "g3g8")],
  ("Qxf6! The bishop is pinned by the rook on g3 and may not take. Now the queen attacks g7 a second time and the rook on d8, and Black loses material. Whenever you see a pin, ask what the pinned piece pretends to protect. These squares are free for you.",
   "Dxf6! Der Läufer ist vom Turm g3 gefesselt und darf nicht schlagen. Jetzt greift die Dame g7 ein zweites Mal und den Turm d8 an, und Schwarz verliert Material. Siehst du eine Fesselung, frag, was die gefesselte Figur nur scheinbar deckt. Diese Felder gehören dir."),
  ("A pinned piece is a poor protector.", "Eine gefesselte Figur ist ein schlechter Beschützer."), level=2)

R("lp-mis-bcdb79", ("Free, but check once more", "Gratis, aber prüfe noch einmal"),
  ("White to move. Black's rook has gone to f3, onto your bishop's diagonal. Can you take it, or does Black promote?", "Weiss am Zug. Der schwarze Turm ist nach f3 gegangen, auf die Diagonale deines Läufers. Kannst du ihn schlagen, oder wandelt Schwarz um?"),
  [("Who watches d1 if the bishop leaves?", "Wer bewacht d1, wenn der Läufer weggeht?", "The rook on a1, and the bishop from f3.", "Der Turm a1 und der Läufer von f3 aus."), ("What does your a-pawn do meanwhile?", "Was macht dein a-Bauer inzwischen?", "It is two steps from promotion.", "Er ist zwei Schritte vor der Umwandlung.")],
  [("The diagonal f3-d1 stays yours.", "Die Diagonale f3-d1 bleibt deine.", "f3 d1", "d1f3 a1d1")],
  ("Bxf3! wins a rook, and nothing goes wrong: from f3 the bishop still sees d1, and the rook does, too. If Black takes back, a7 decides. When something seems free, one short check is enough: what did my piece hold before, and who holds it now?",
   "Lxf3! gewinnt einen Turm, und nichts geht schief: Von f3 sieht der Läufer immer noch d1, und der Turm auch. Schlägt Schwarz zurück, entscheidet a7. Scheint etwas gratis, genügt eine kurze Prüfung: Was hielt meine Figur vorher, und wer hält es jetzt?"),
  ("Before you take: what did this piece hold?", "Vor dem Schlagen: Was hielt diese Figur?"), level=1)

R("lp-cand-5ab4e5", ("Run or collect?", "Laufen oder einsammeln?"),
  ("Black to move. Your h-pawn is two steps from promotion. There is also a free pawn on a4. What comes first?", "Schwarz am Zug. Dein h-Bauer ist zwei Schritte vor der Umwandlung. Auf a4 steht auch ein Gratisbauer. Was kommt zuerst?"),
  [("Which white piece can stop the h-pawn?", "Welche weisse Figur kann den h-Bauern stoppen?", "The rook on the h-file, or the queen on h1.", "Der Turm auf der h-Linie oder die Dame auf h1."), ("What happens to the h-pawn if you take on a4?", "Was passiert mit dem h-Bauern, wenn du auf a4 schlägst?", "Rxh3 takes it.", "Txh3 schlägt ihn.")],
  [("Do not let White take the h-pawn for free.", "Lass Weiss den h-Bauern nicht gratis schlagen.", "h3", "h3h1")],
  ("...h2! keeps the pawn alive and ties White's rook and queen to it. After Rh3 the pieces are stuck on the h-file, and Black's queen gets checks: the game is balanced. After ...Qxa4 Rxh3 your best trump is gone. A passed pawn close to promotion is worth more than any pawn you can win.",
   "...h2! hält den Bauern am Leben und bindet Turm und Dame von Weiss. Nach Th3 stecken die Figuren auf der h-Linie fest, und die schwarze Dame bekommt Schachs: Das Spiel ist ausgeglichen. Nach ...Dxa4 Txh3 ist dein bester Trumpf weg. Ein Freibauer kurz vor der Umwandlung ist mehr wert als jeder Bauer, den du gewinnen kannst."),
  ("Do not swap your best pawn for any other.", "Tausche deinen besten Bauern nicht gegen irgendeinen."), level=3,
  good=[("Qxa4", "It wins a pawn, but Rxh3 takes your runner. Which move keeps it?", "Das gewinnt einen Bauern, aber Txh3 schlägt deinen Freibauern. Welcher Zug behält ihn?")],
  why=(("Why is ...h2 better than ...Qxa4?", "Warum ist ...h2 besser als ...Dxa4?"), ("The passed pawn stays and ties down White's pieces.", "Der Freibauer bleibt und bindet die weissen Figuren."),
       ("...h2 promotes by force.", "...h2 wandelt zwangsläufig um.", "No: White can stop it, but at a price.", "Nein: Weiss kann ihn stoppen, aber zu einem Preis."), ("...Qxa4 loses the queen.", "...Dxa4 verliert die Dame.", "No: it loses the h-pawn.", "Nein: Es verliert den h-Bauern.")))

R("lp-cand-d0ce9a", ("One step or a check?", "Ein Schritt oder ein Schach?"),
  ("Black to move. White's rook on a6 attacks your passed pawn. ...Bd2+ is a check. What helps the pawn most?", "Schwarz am Zug. Der weisse Turm a6 greift deinen Freibauern an. ...Ld2+ ist ein Schach. Was hilft dem Bauern am meisten?"),
  [("Which of your pieces can protect the pawn one step further?", "Welche deiner Figuren kann den Bauern einen Schritt weiter decken?", "The bishop on b4 covers a3.", "Der Läufer b4 deckt a3."), ("Who protects the a-pawn if the bishop leaves?", "Wer deckt den a-Bauern, wenn der Läufer weggeht?", "Only the rook on d4, along the 4th row. It is tied down then.", "Nur der Turm d4, entlang der vierten Reihe. Er ist dann gebunden.")],
  [("The bishop already guards the next square.", "Der Läufer bewacht schon das nächste Feld.", "a4 a3", "b4a3")],
  ("...a3! brings the pawn one step closer to promotion, and the bishop protects it there. So the rook on d4 is free. After ...Bd2+ Kg3 the pawn still stands on a4, and the rook has to guard it. That is playable, but nothing has moved forward. A check feels strong because the opponent must answer, but the answer often improves the king. Ask what is left when the check is over.",
   "...a3! bringt den Bauern einen Schritt näher zur Umwandlung, und der Läufer deckt ihn dort. So ist der Turm d4 frei. Nach ...Ld2+ Kg3 steht der Bauer immer noch auf a4, und der Turm muss ihn bewachen. Das ist spielbar, aber nichts ist vorangekommen. Ein Schach fühlt sich stark an, weil der Gegner antworten muss, aber die Antwort verbessert oft seinen König. Frag, was bleibt, wenn das Schach vorbei ist."),
  ("What is left after the check?", "Was bleibt nach dem Schach?"), level=2,
  good=[("Bd2+", "Playable, but the pawn stays where it is, and your rook must guard it. Which move brings it forward?", "Spielbar, aber der Bauer bleibt stehen, und dein Turm muss ihn bewachen. Welcher Zug bringt ihn voran?")],
  why=(("Why is ...a3 better than the check?", "Warum ist ...a3 besser als das Schach?"), ("The pawn gains a step, and the bishop protects it, so the rook is free.", "Der Bauer gewinnt einen Schritt, und der Läufer deckt ihn, also ist der Turm frei."),
       ("The check loses the bishop.", "Das Schach verliert den Läufer.", "No: it only gains nothing.", "Nein: Es bringt nur nichts ein."), ("...a3 attacks a rook.", "...a3 greift einen Turm an.", "No: it runs towards promotion.", "Nein: Er läuft Richtung Umwandlung.")))

R("lp-mis-b79742", ("The king stops the pawn", "Der König stoppt den Bauern"),
  ("White to move. Black's pawn has reached h2 and wants to promote. Which calm move solves it without scattering your pieces?", "Weiss am Zug. Der schwarze Bauer hat h2 erreicht und will umwandeln. Welcher ruhige Zug löst das, ohne deine Figuren zu zerstreuen?"),
  [("Who watches h1 now?", "Wer bewacht h1 im Moment?", "The rook on d1, if the first row is free.", "Der Turm d1, wenn die erste Reihe frei ist."), ("What stands in its way?", "Was steht ihm im Weg?", "Your own king.", "Dein eigener König.")],
  [("Open the first row and come closer.", "Öffne die erste Reihe und komm näher.", "h1 e1", "d1h1")],
  ("Kf2! opens the first row for the rook on d1 and brings the king towards g3 and h2. Black has nothing better than ...Kf5 Kg3, and White keeps an extra bishop. The check on d6 or Rh4 give up the bishop on f4, and the win is gone. When a pawn is close to promotion, look first at your king: it often stops it for free.",
   "Kf2! macht dem Turm d1 die erste Reihe frei und bringt den König Richtung g3 und h2. Schwarz hat nichts Besseres als ...Kf5 Kg3, und Weiss behält einen Läufer mehr. Das Schach auf d6 oder Th4 geben den Läufer f4 her, und der Gewinn ist weg. Steht ein Bauer kurz vor der Umwandlung, schau zuerst auf deinen König: Oft stoppt er ihn gratis."),
  ("Let the king stop the pawn, and keep your pieces.", "Lass den König den Bauern stoppen und behalte deine Figuren."), level=3)

R("lp-mis-cad05e", ("The rook that went too far", "Der Turm, der zu weit ging"),
  ("White to move. Black's rook has taken on f2, right next to your king. Black hopes for your bishop on c4. Who wins material?", "Weiss am Zug. Der schwarze Turm hat auf f2 geschlagen, direkt neben deinem König. Schwarz hofft auf deinen Läufer c4. Wer gewinnt Material?"),
  [("Is the rook on f2 protected?", "Ist der Turm f2 gedeckt?", "No.", "Nein."), ("Who protects your bishop if the knight takes it?", "Wer deckt deinen Läufer, wenn der Springer ihn schlägt?", "The rook on c1 and the d-pawn.", "Der Turm c1 und der d-Bauer.")],
  [("Look next to your king.", "Schau neben deinen König.", "f2 c4", "c1c4")],
  ("Kxf2! wins a whole rook. ...Nxc4 is no problem, because pawn and rook take back. The checks on b5 and e6 win as well, but give the bishop first, and there is no need for that. In the endgame your king is a fighting piece: before you look for clever moves, look at the squares around it.",
   "Kxf2! gewinnt einen ganzen Turm. ...Sxc4 ist kein Problem, denn Bauer und Turm schlagen zurück. Die Schachs auf b5 und e6 gewinnen auch, geben aber zuerst den Läufer, und das ist nicht nötig. Im Endspiel ist dein König eine kämpfende Figur: Schau zuerst auf die Felder um ihn herum, bevor du nach schlauen Zügen suchst."),
  ("Your king takes, too.", "Auch dein König schlägt."), level=1)

R("lp-mis-08b376", ("The calm centre of the board", "Die ruhige Mitte"),
  ("White to move. You are a pawn up, but your king is exposed. Checks do not lead far. Which queen move protects and attacks?", "Weiss am Zug. Du hast einen Bauern mehr, aber dein König steht frei. Schachs führen nicht weit. Welcher Damenzug schützt und greift an?"),
  [("Which black pawns are weak?", "Welche schwarzen Bauern sind schwach?", "h6 and f6.", "h6 und f6."), ("Would Black like to trade queens?", "Würde Schwarz gern die Damen tauschen?", "No: the d-pawn would win.", "Nein: Der d-Bauer würde gewinnen.")],
  [("Offer a trade on the f-file.", "Biete auf der f-Linie einen Tausch an.", "f4 h6", "f4h6 f4f2")],
  ("Qf4! offers a trade that Black cannot accept, because the pawn ending with the passed d-pawn is lost. So Black's queen must leave, and Qxh6+ wins a pawn with check. d6 at once lets Black's king and queen get active. With an extra pawn in a queen endgame, use the offer of a trade as a weapon: it drives the enemy queen from good squares.",
   "Df4! bietet einen Tausch an, den Schwarz nicht annehmen kann, weil das Bauernendspiel mit dem freien d-Bauern verloren ist. Die schwarze Dame muss also weg, und Dxh6+ gewinnt einen Bauern mit Schach. Sofort d6 lässt König und Dame von Schwarz aktiv werden. Mit einem Mehrbauern im Damenendspiel ist das Tauschangebot eine Waffe: Es vertreibt die gegnerische Dame von guten Feldern."),
  ("A pawn up: the offer to trade queens gains time.", "Mit Mehrbauer: Das Tauschangebot gewinnt Zeit."), level=3)

R("lp-mis-e917b4", ("The right order", "Die richtige Reihenfolge"),
  ("White to move. You can take a rook on c4 or a knight on f5. Do both, but in the right order.", "Weiss am Zug. Du kannst auf c4 einen Turm oder auf f5 einen Springer schlagen. Tu beides, aber in der richtigen Reihenfolge."),
  [("Which capture comes with check?", "Welches Schlagen kommt mit Schach?", "The one on f5.", "Das auf f5."), ("What does Black's knight do if you take the rook first?", "Was macht der schwarze Springer, wenn du zuerst den Turm nimmst?", "Its king comes to protect it.", "Sein König kommt und deckt ihn.")],
  [("Begin with the forcing move.", "Beginne mit dem zwingenden Zug.", "f5 c4", "g4d7")],
  ("Bxf5+! comes with check, and Black must move the king. Then dxc4 takes the rook, too, and White is a piece up. After dxc4 at once ...Ke6 protects the knight, and the ending is hard to win. When two captures are possible, begin with the one that gives your opponent no choice.",
   "Lxf5+! kommt mit Schach, und Schwarz muss den König ziehen. Danach nimmt dxc4 auch den Turm, und Weiss hat eine Figur mehr. Nach sofortigem dxc4 deckt ...Ke6 den Springer, und das Endspiel ist kaum noch zu gewinnen. Sind zwei Schlagzüge möglich, beginne mit dem, der dem Gegner keine Wahl lässt."),
  ("Two captures: the one with check first.", "Zwei Schlagzüge: zuerst der mit Schach."), level=2,
  fb=[("dxc4", "A rook, but now ...Ke6 protects the knight. Which capture comes with check?", "Ein Turm, aber jetzt deckt ...Ke6 den Springer. Welches Schlagen kommt mit Schach?")])

R("lp-mis-de5012", ("A sacrifice against the queen", "Ein Opfer gegen die Dame"),
  ("White to move. Black's queen has gone to c5 and guards her knight on d4. Which quiet blow drives her away?", "Weiss am Zug. Die schwarze Dame ist nach c5 gegangen und deckt ihren Springer d4. Welcher stille Schlag vertreibt sie?"),
  [("Which white piece protects c6?", "Welche weisse Figur deckt c6?", "The bishop on d5.", "Der Läufer d5."), ("What happens to c5 when the queen takes on c6?", "Was passiert mit c5, wenn die Dame auf c6 schlägt?", "Your own queen gets there with check.", "Deine eigene Dame kommt mit Schach dorthin.")],
  [("Attack the queen on a protected square.", "Greif die Dame auf einem gedeckten Feld an.", "c5 c6", "g1c5")],
  ("Rc6! attacks the queen. If she takes, Bxc6 Nxc6 Qc5+ follows, and White's queen is stronger than Black's scattered pieces. If she leaves, the knight on d4 falls. The square c6 only looks safe for Black: the bishop on d5 covers it. A protected piece may attack even the queen.",
   "Tc6! greift die Dame an. Schlägt sie, folgt Lxc6 Sxc6 Dc5+, und die weisse Dame ist stärker als die verstreuten schwarzen Figuren. Geht sie weg, fällt der Springer d4. Das Feld c6 sieht nur sicher aus für Schwarz: Der Läufer d5 deckt es. Eine gedeckte Figur darf sogar die Dame angreifen."),
  ("Attack the queen with a protected piece.", "Greif die Dame mit einer gedeckten Figur an."),
  good=[("Qf2", "Strong, too: the queen gets active. Can a rook hit Black's queen at once?", "Auch stark: Die Dame wird aktiv. Kann ein Turm die schwarze Dame sofort angreifen?"),
        ("Qh2", "Strong, too: the queen gets active. Can a rook hit Black's queen at once?", "Auch stark: Die Dame wird aktiv. Kann ein Turm die schwarze Dame sofort angreifen?"),
        ("Bxf7", "It wins a piece and is good. But the bishop on d5 has an even stronger job.", "Das gewinnt eine Figur und ist gut. Aber der Läufer d5 hat eine noch stärkere Aufgabe.")])
