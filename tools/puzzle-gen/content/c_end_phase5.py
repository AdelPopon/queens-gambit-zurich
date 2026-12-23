"""Learning Path, phase 5 (23.12.2026): new Endgames exercises, and the new unit "Queen endgames"
with its checkpoint. Small positions made for one idea, plus two classics (Schlage-Ahues 1921, Fahrni-Alapin 1912).
Checked with Stockfish 16 (verify.py --module c_end_phase5); king and pawn endings also with an exact table."""
from c_tac_phase2 import X as _X, moves, choice, squares
from h import P


def X(*a, checkpoint=False, **k):
    _X(*a, track="endgames", since=5, **k)
    if checkpoint: P[-1]["checkpoint"] = True


# ================= King activity and opposition =================
X("e5-opp-first-king-move", "opposition", 1, ("The queens have gone", "Die Damen sind weg"),
  ("White to move. All pieces have been exchanged, only kings and pawns are left. What should White do first?", "Weiss am Zug. Alle Figuren sind getauscht, nur Könige und Bauern sind übrig. Was soll Weiss zuerst tun?"),
  choice(("king", "Bring the king towards the centre", "Den König ins Zentrum bringen", True, "Right: now it is a strong piece, not a target.", "Richtig: Jetzt ist er eine starke Figur und kein Ziel."),
         ("hide", "Keep the king safe behind its pawns", "Den König hinter den Bauern in Sicherheit lassen", False, "Safe from what? Black has no pieces that could attack it.", "Sicher wovor? Schwarz hat keine Figuren, die ihn angreifen könnten."),
         ("push", "Push all pawns as fast as possible", "Alle Bauern so schnell wie möglich vorstossen", False, "Pawns without their king become targets for the other king.", "Bauern ohne ihren König werden zu Zielen für den anderen König.")),
  ("Without queens and rooks nobody can mate your king in the middle. There it attacks pawns, protects its own and keeps the other king out. In this symmetrical position both kings run to the centre, and the one that arrives first gets the better squares. This is the first thought in almost every endgame.",
   "Ohne Damen und Türme kann niemand deinen König in der Mitte matt setzen. Dort greift er Bauern an, deckt die eigenen und hält den anderen König fern. In dieser symmetrischen Stellung laufen beide Könige ins Zentrum, und wer zuerst ankommt, bekommt die besseren Felder. Das ist in fast jedem Endspiel der erste Gedanke."),
  [("Which pieces could still give mate?", "Welche Figuren könnten noch matt setzen?", "None: there are only pawns.", "Keine: Es gibt nur noch Bauern."), ("From where does a king reach both wings?", "Von wo erreicht ein König beide Flügel?", "From the centre.", "Vom Zentrum aus.")],
  [("Ask which piece is still asleep.", "Frag, welche Figur noch schläft.", "e1 d4 e4")],
  ("Endgame begins: wake up your king.", "Endspiel beginnt: Weck deinen König."),
  fen="4k3/pp3ppp/8/8/8/8/PP3PPP/4K3 w - - 0 1", act="plan")

X("e5-opp-trebuchet", "opposition", 2, ("Nobody wants to move", "Niemand will ziehen"),
  ("White to move. Each king attacks one pawn and protects the other. Who wins?", "Weiss am Zug. Jeder König greift einen Bauern an und deckt den anderen. Wer gewinnt?"),
  choice(("w", "White, because White moves first", "Weiss, weil Weiss zuerst zieht", False, "Try it: every king move gives up a pawn.", "Probiere es: Jeder Königszug gibt einen Bauern auf."),
         ("d", "Nobody: the position is symmetrical", "Niemand: Die Stellung ist symmetrisch", False, "Symmetrical, yes. But somebody has to move.", "Symmetrisch schon. Aber jemand muss ziehen."),
         ("b", "Black, because White has to move", "Schwarz, weil Weiss ziehen muss", True, "Right: with Black to move White would win.", "Richtig: Mit Schwarz am Zug würde Weiss gewinnen.")),
  ("White's king must leave e4, Black takes the pawn and wins with the e-pawn. If Black were to move, it would be the other way round. This is mutual zugzwang: a position in which the right to move is a disadvantage for both sides. Its old name is trébuchet, the French word for a trap or a catapult.",
   "Der weisse König muss e4 verlassen, Schwarz schlägt den Bauern und gewinnt mit dem e-Bauern. Wäre Schwarz am Zug, wäre es umgekehrt. Das ist gegenseitiger Zugzwang: eine Stellung, in der das Zugrecht für beide Seiten ein Nachteil ist. Ihr alter Name ist Trébuchet, französisch für Falle oder Wurfmaschine."),
  [("Which squares may White's king go to and still protect e4?", "Auf welche Felder darf der weisse König und deckt trotzdem e4?", "None: Black's king and pawn cover them, or they are too far away.", "Auf keines: König und Bauer von Schwarz decken sie, oder sie sind zu weit weg."), ("Can White pass?", "Kann Weiss aussetzen?", "No. In chess you must move.", "Nein. Im Schach muss man ziehen.")],
  [("Imagine every possible white king move.", "Stell dir jeden möglichen weissen Königszug vor.", "e4 e5")],
  ("Sometimes the move is a burden: that is zugzwang.", "Manchmal ist der Zug eine Last: Das ist Zugzwang."),
  fen="8/8/8/3Kp3/4Pk2/8/8/8 w - - 0 1", act="assessment")

X("e5-opp-trebuchet-approach", "opposition", 3, ("Arrive second", "Als Zweiter ankommen"),
  ("White to move. Both kings want to attack a pawn. Do not hurry: who has to arrive last? (2 moves)", "Weiss am Zug. Beide Könige wollen einen Bauern angreifen. Nicht zu schnell: Wer muss zuletzt ankommen? (2 Züge)"),
  moves("Kd6 Kf4 Kd5"),
  ("Kd6! waits one step away. When Black's king reaches f4, White answers Kd5, and Black is the one who must move and give up e5. The direct Kd5? loses: ...Kf4, and now White is in zugzwang. With mutual zugzwang the art is to arrive at the critical square second.",
   "Kd6! wartet einen Schritt daneben. Kommt der schwarze König nach f4, antwortet Weiss Kd5, und Schwarz muss ziehen und e5 hergeben. Das direkte Kd5? verliert: ...Kf4, und jetzt ist Weiss im Zugzwang. Bei gegenseitigem Zugzwang besteht die Kunst darin, das kritische Feld als Zweiter zu betreten."),
  [("What happens after Kd5 Kf4?", "Was passiert nach Kd5 Kf4?", "White must move and loses e4.", "Weiss muss ziehen und verliert e4."), ("From which other square can you attack e5?", "Von welchem anderen Feld aus kannst du e5 angreifen?", "From behind, on the 6th row.", "Von hinten, auf der sechsten Reihe.")],
  [("Look for the position where the opponent must move.", "Such die Stellung, in der der Gegner ziehen muss.", "e5 f4")],
  ("Enter the critical square second.", "Betritt das kritische Feld als Zweiter."),
  fen="8/8/2K5/4p3/4P1k1/8/8/8 w - - 0 1",
  fb=[("Kd5", "Too early: ...Kf4 follows, and you are in zugzwang.", "Zu früh: Es folgt ...Kf4, und du bist im Zugzwang."), ("Kc5", "That is one step too far away. Black's king wins e4.", "Das ist einen Schritt zu weit weg. Der schwarze König gewinnt e4.")],
  prompts=[("Black's king has arrived. Now it is your turn to step in.", "Der schwarze König ist angekommen. Jetzt trittst du ein.")])

X("e5-opp-distant", "opposition", 3, ("Opposition from far away", "Opposition aus der Ferne"),
  ("White to move. The kings are still far apart. Only one king move wins. Think of the squares between the kings.", "Weiss am Zug. Die Könige stehen noch weit auseinander. Nur ein Königszug gewinnt. Denk an die Felder zwischen den Königen."),
  moves("Ke3"),
  ("Ke3! puts the kings on the same file with three squares between them. That is the distant opposition: when Black steps closer or aside, White answers and gets the near opposition, for example ...Kd6 Kd4 or ...Ke6 Ke4. After any other move Black takes the opposition and draws. An odd number of squares between the kings, and the opponent to move: that is what you want.",
   "Ke3! stellt die Könige auf dieselbe Linie mit drei Feldern dazwischen. Das ist die Fernopposition: Kommt Schwarz näher oder geht zur Seite, antwortet Weiss und bekommt die Nahopposition, zum Beispiel ...Kd6 Kd4 oder ...Ke6 Ke4. Nach jedem anderen Zug nimmt Schwarz die Opposition und hält remis. Eine ungerade Zahl Felder zwischen den Königen, und der Gegner ist am Zug: Das willst du."),
  [("How many squares lie between the kings when they are in normal opposition?", "Wie viele Felder liegen bei der normalen Opposition zwischen den Königen?", "One.", "Eines."), ("Which other numbers work the same way?", "Welche anderen Zahlen wirken gleich?", "Three and five: all odd numbers.", "Drei und fünf: alle ungeraden Zahlen.")],
  [("Go to the file of the black king.", "Geh auf die Linie des schwarzen Königs.", "e7 e5 e4")],
  ("Odd number of squares between the kings: opposition.", "Ungerade Zahl Felder zwischen den Königen: Opposition."),
  fen="8/4k3/8/8/8/8/2P2K2/8 w - - 0 1")

X("e5-opp-distant-defence", "opposition", 3, ("The defender counts, too", "Auch der Verteidiger zählt"),
  ("Black to move. White has an extra pawn. Only one king move saves the draw.", "Schwarz am Zug. Weiss hat einen Mehrbauern. Nur ein Königszug rettet das Remis."),
  moves("Kd6"),
  ("...Kd6! takes the distant opposition: three squares between the kings, White to move. Kd3 is answered by ...Kd5, Kc3 by ...Kc5, and White's king never gets in front of its pawn. If Black goes straight for the pawn with ...Kd5, Kd3 takes the opposition and wins. Defending means mirroring the white king.",
   "...Kd6! nimmt die Fernopposition: drei Felder zwischen den Königen, Weiss am Zug. Auf Kd3 folgt ...Kd5, auf Kc3 folgt ...Kc5, und der weisse König kommt nie vor seinen Bauern. Läuft Schwarz mit ...Kd5 direkt los, nimmt Kd3 die Opposition und gewinnt. Verteidigen heisst hier, den weissen König zu spiegeln."),
  [("On which file does White's king stand?", "Auf welcher Linie steht der weisse König?", "On the d-file.", "Auf der d-Linie."), ("What do you play when it moves to c3 or d3?", "Was spielst du, wenn er nach c3 oder d3 geht?", "The same file, one square between.", "Dieselbe Linie, ein Feld dazwischen.")],
  [("Do not run at the pawn. Look at the white king.", "Lauf nicht zum Bauern. Schau auf den weissen König.", "d2 d4")],
  ("Defending? Mirror the king, not the pawn.", "In der Verteidigung? Spiegle den König, nicht den Bauern."),
  fen="8/8/4k3/8/8/8/1P1K4/8 b - - 0 1",
  fb=[("Kd5", "Too direct: Kd3 takes the opposition.", "Zu direkt: Kd3 nimmt die Opposition.")])

X("e5-opp-diagonal", "opposition", 3, ("Opposition on the diagonal", "Opposition auf der Diagonale"),
  ("White to move. The kings stand neither on the same file nor on the same row. How do you still take control?", "Weiss am Zug. Die Könige stehen weder auf derselben Linie noch auf derselben Reihe. Wie übernimmst du trotzdem die Kontrolle?"),
  moves("Kd3"),
  ("Kd3! is the diagonal opposition: one square between the kings on the diagonal b5-d3. It turns into the normal one at the next move: ...Kc5 Kc3, ...Kb4 Kd4 or ...Kc6 Kc4. Kc3 looks more active, but ...Kc5 gives the opposition to Black, and the game is drawn. Do not push the pawn yet: it is your spare move.",
   "Kd3! ist die Diagonalopposition: ein Feld zwischen den Königen auf der Diagonale b5-d3. Beim nächsten Zug wird daraus die normale: ...Kc5 Kc3, ...Kb4 Kd4 oder ...Kc6 Kc4. Kc3 sieht aktiver aus, aber ...Kc5 gibt Schwarz die Opposition, und das Spiel ist remis. Zieh den Bauern noch nicht: Er ist dein Reservezug."),
  [("What does Black play after Kc3?", "Was spielt Schwarz nach Kc3?", "...Kc5, with the opposition.", "...Kc5, mit der Opposition."), ("On which diagonal does Black's king stand?", "Auf welcher Diagonale steht der schwarze König?", "On b5-c4-d3.", "Auf b5-c4-d3.")],
  [("Leave one square between the kings.", "Lass ein Feld zwischen den Königen.", "b5 c4")],
  ("Opposition also works on the diagonal.", "Opposition gibt es auch auf der Diagonale."),
  fen="8/8/8/1k6/8/8/2PK4/8 w - - 0 1",
  fb=[("Kc3", "...Kc5, and Black has the opposition.", "...Kc5, und Schwarz hat die Opposition."), ("c4+", "Black simply takes the pawn.", "Schwarz schlägt einfach den Bauern."), ("c3", "The spare move is gone too early, and Black holds.", "Der Reservezug ist zu früh weg, und Schwarz hält.")])

X("e5-opp-shoulder", "opposition", 4, ("Two jobs on the way", "Zwei Aufgaben unterwegs"),
  ("White to move. Your king wants the pawn on a7, Black's king wants to get back to c7. All your routes are equally long. Which one wins? (3 moves)", "Weiss am Zug. Dein König will den Bauern a7, der schwarze will zurück nach c7. Alle deine Wege sind gleich lang. Welcher gewinnt? (3 Züge)"),
  moves("Kd5 Kb4 Kc6 Ka5 Kb7"),
  ("Kd5! gets closer to a7 and shoulders the black king away at the same time. After ...Kb4 Kc6 Ka5 Kb7 White wins the pawn, and Black is too late for c7. The straight route Kd6? lets the black king come by way of d4 and e5: Black reaches c7 just in time and shuts White's king in. On a chessboard the shortest way is often not a straight line.",
   "Kd5! kommt näher an a7 und drängt gleichzeitig den schwarzen König ab. Nach ...Kb4 Kc6 Ka5 Kb7 gewinnt Weiss den Bauern, und Schwarz kommt für c7 zu spät. Der gerade Weg Kd6? lässt den schwarzen König über d4 und e5 kommen: Er erreicht c7 gerade rechtzeitig und sperrt den weissen König ein. Auf dem Schachbrett ist der kürzeste Weg oft keine gerade Linie."),
  [("How many moves does your king need to a7?", "Wie viele Züge braucht dein König nach a7?", "Four, also with a detour over the 5th row.", "Vier, auch mit einem Umweg über die fünfte Reihe."), ("Which way does Black's king want to take?", "Welchen Weg will der schwarze König nehmen?", "Over d4 and the centre.", "Über d4 und das Zentrum.")],
  [("Walk where you stand in the way.", "Geh dort, wo du im Weg stehst.", "d4 c4 c7")],
  ("Choose the route that also blocks the other king.", "Wähle den Weg, der auch den anderen König aufhält."),
  fen="8/p7/P3K3/8/8/2k5/8/8 w - - 0 1", game={"white": "Willi Schlage", "black": "Carl Ahues", "year": 1921, "event": "Berlin"},
  fb=[("Kd6", "The same distance, but ...Kd4 comes, and Black reaches c7 in time.", "Gleich weit, aber ...Kd4 kommt, und Schwarz erreicht c7 rechtzeitig."), ("Kd7", "The same distance, but Black's king has a free way.", "Gleich weit, aber der schwarze König hat freie Bahn.")],
  prompts=[("Black goes round you. Keep c7 out of reach.", "Schwarz geht um dich herum. Halte c7 unerreichbar."), ("Now attack the pawn.", "Jetzt greif den Bauern an.")])

X("e5-opp-triangle", "opposition", 4, ("Lose a move, win the game", "Einen Zug verlieren, die Partie gewinnen"),
  ("White to move. With Black to move White would win at once. How can White pass the move to Black?", "Weiss am Zug. Wäre Schwarz am Zug, würde Weiss sofort gewinnen. Wie kann Weiss das Zugrecht an Schwarz abgeben?"),
  choice(("tri", "Walk a triangle: Kc4, Kd4 and back to d5", "Ein Dreieck laufen: Kc4, Kd4 und zurück nach d5", True, "Right: White needs three moves, Black cannot copy that.", "Richtig: Weiss braucht drei Züge, Schwarz kann das nicht nachmachen."),
         ("kc5", "Go to c5 and attack b6", "Nach c5 gehen und b6 angreifen", False, "...Kc7 holds everything, and nothing has changed.", "...Kc7 hält alles, und nichts hat sich geändert."),
         ("kd6", "Go to d6 and support the c-pawn", "Nach d6 gehen und den c-Bauern stützen", False, "...Kd8, and c7+ Kc8 leads to stalemate or loses the pawn.", "...Kd8, und c7+ Kc8 führt zu Patt oder verliert den Bauern.")),
  ("White's king has three squares for its walk (d5, c4, d4). Black's king has only c8 and d8 or b8, because it must be able to answer Kc5 with ...Kc7 and Kd6 with ...Kd8. After Kc4 Kd8 Kd4 Kc8 Kd5 the same position is back, but now Black has to move: ...Kc7 Kc5 or ...Kd8 Kd6 wins. This trick is called triangulation.",
   "Der weisse König hat drei Felder für seinen Spaziergang (d5, c4, d4). Der schwarze hat nur c8 und d8 oder b8, denn er muss Kc5 mit ...Kc7 und Kd6 mit ...Kd8 beantworten können. Nach Kc4 Kd8 Kd4 Kc8 Kd5 steht dieselbe Stellung wieder da, aber jetzt muss Schwarz ziehen: ...Kc7 Kc5 oder ...Kd8 Kd6 gewinnt. Dieser Trick heisst Dreiecksmanöver."),
  [("What happens after ...Kc7 Kc5 with Black to move?", "Was passiert nach ...Kc7 Kc5 mit Schwarz am Zug?", "The white king gets to b6 and wins a6.", "Der weisse König kommt nach b6 und gewinnt a6."), ("How many squares can Black's king use while it waits?", "Wie viele Felder kann der schwarze König beim Warten nutzen?", "Two that touch each other.", "Zwei benachbarte.")],
  [("Two squares against three.", "Zwei Felder gegen drei.", "d5 c4 d4")],
  ("A triangle costs one move, and sometimes you want that.", "Ein Dreieck kostet einen Zug, und manchmal willst du genau das."),
  fen="2k5/8/p1P5/P2K4/8/8/8/8 w - - 0 1", act="plan", game={"white": "Hans Fahrni", "black": "Simon Alapin", "year": 1912})

# ================= Pawn endgames and promotion =================
X("e5-pawn-outside", "pawn-endings", 2, ("A pawn as bait", "Ein Bauer als Köder"),
  ("White to move. The a-pawn is far away from everything else. What is it good for?", "Weiss am Zug. Der a-Bauer ist weit weg von allem anderen. Wozu ist er gut?"),
  choice(("bait", "It draws Black's king away, and White's king takes the kingside pawns", "Er lockt den schwarzen König weg, und der weisse König nimmt die Bauern am Königsflügel", True, "Right: it may even be lost, if it costs Black enough time.", "Richtig: Er darf sogar verloren gehen, wenn das Schwarz genug Zeit kostet."),
         ("weak", "It is a weakness that White must protect", "Er ist eine Schwäche, die Weiss decken muss", False, "Black's king needs time to win it. Use that time.", "Der schwarze König braucht Zeit, um ihn zu gewinnen. Nutze sie."),
         ("king", "White's king should escort it to a8", "Der weisse König soll ihn nach a8 begleiten", False, "Then Black's king is free on the other wing.", "Dann ist der schwarze König auf dem anderen Flügel frei.")),
  ("An outside passed pawn is a bait. When it runs, Black's king must follow. At that moment your king goes to the other wing and collects the pawns there, for example a5, a6 and then Kd5-e6. One king cannot be in two places. That is why the pawn furthest from the kings is often the most valuable.",
   "Ein entfernter Freibauer ist ein Köder. Läuft er los, muss der schwarze König folgen. In diesem Moment geht dein König auf den anderen Flügel und sammelt dort die Bauern ein, zum Beispiel a5, a6 und dann Kd5-e6. Ein König kann nicht an zwei Orten sein. Darum ist der Bauer, der am weitesten weg steht, oft der wertvollste."),
  [("Who can stop the a-pawn?", "Wer kann den a-Bauern stoppen?", "Only Black's king.", "Nur der schwarze König."), ("What is left alone then?", "Was bleibt dann allein?", "f6, g6 and h5.", "f6, g6 und h5.")],
  [("Think of both wings at the same time.", "Denk an beide Flügel gleichzeitig.", "a4 f6 g6 h5")],
  ("The outside passed pawn is a bait for the king.", "Der entfernte Freibauer ist ein Köder für den König."),
  fen="8/8/3k1pp1/7p/P2K3P/5PP1/8/8 w - - 0 1", act="plan")

X("e5-pawn-protected", "pawn-endings", 2, ("Which king is free?", "Welcher König ist frei?"),
  ("White to move. White's passed pawn on d5 is protected by its neighbour. What does that change for the two kings?", "Weiss am Zug. Der weisse Freibauer d5 ist von seinem Nachbarn gedeckt. Was ändert das für die beiden Könige?"),
  choice(("both", "Nothing: both kings can move freely", "Nichts: Beide Könige können sich frei bewegen", False, "Let Black's king walk to the kingside and count the d-pawn's steps.", "Lass den schwarzen König zum Königsflügel gehen und zähle die Schritte des d-Bauern."),
         ("white", "White's king is free, Black's king is tied to the d-pawn", "Der weisse König ist frei, der schwarze an den d-Bauern gebunden", True, "Right: White can attack wherever it likes.", "Richtig: Weiss kann angreifen, wo es will."),
         ("black", "Black's king is free, because it blocks the pawn", "Der schwarze König ist frei, weil er den Bauern blockiert", False, "Blocking is a job. It cannot leave.", "Blockieren ist eine Aufgabe. Er kann nicht weg.")),
  ("Black's king can never take on d5, because the e-pawn protects it, and it must stay inside the pawn's square. White's king has no such duty and walks over to the queenside or helps on the kingside, until Black runs out of good moves. A protected passed pawn works for you for the whole endgame without costing you a move.",
   "Der schwarze König kann d5 nie schlagen, weil der e-Bauer deckt, und er muss im Quadrat des Bauern bleiben. Der weisse König hat keine solche Pflicht und spaziert zum Damenflügel oder hilft am Königsflügel, bis Schwarz die guten Züge ausgehen. Ein gedeckter Freibauer arbeitet das ganze Endspiel für dich, ohne dich einen Zug zu kosten."),
  [("Can Black's king ever capture on d5?", "Kann der schwarze König je auf d5 schlagen?", "No, the pawn on e4 protects it.", "Nein, der Bauer e4 deckt ihn."), ("How far may Black's king walk away?", "Wie weit darf der schwarze König weg?", "Not outside the pawn's square.", "Nicht aus dem Quadrat des Bauern.")],
  [("Compare the duties of the kings.", "Vergleiche die Pflichten der Könige.", "d5 e4 d6")],
  ("A protected passed pawn ties one king and frees the other.", "Ein gedeckter Freibauer bindet einen König und befreit den anderen."),
  fen="8/8/3k2pp/3Pp3/4P3/6PP/3K4/8 w - - 0 1", act="assessment")

X("e5-pawn-split", "pawn-endings", 2, ("Two against one king", "Zwei gegen einen König"),
  ("Black to move. White's king is far away, and Black's king stands between two passed pawns. Can it stop them?", "Schwarz am Zug. Der weisse König ist weit weg, und der schwarze König steht zwischen zwei Freibauern. Kann er sie aufhalten?"),
  choice(("both", "Yes: it takes one pawn and then catches the other", "Ja: Er schlägt einen Bauern und holt dann den anderen ein", False, "Count: after the capture the other pawn needs only two moves.", "Zähle: Nach dem Schlagen braucht der andere Bauer nur zwei Züge."),
         ("no", "No: whichever pawn it takes, the other one runs", "Nein: Welchen Bauern er auch schlägt, der andere läuft", True, "Right: they protect each other without touching.", "Richtig: Sie schützen sich, ohne sich zu berühren."),
         ("wait", "Yes, if it does not take and waits between them", "Ja, wenn er nicht schlägt und dazwischen wartet", False, "Black must move. After ...Kb6 d7 or ...Kd7 a7 a pawn goes through.", "Schwarz muss ziehen. Nach ...Kb6 d7 oder ...Kd7 a7 kommt ein Bauer durch.")),
  ("...Kxd6 a7 lets the a-pawn promote, and if the king goes to the a-pawn with ...Kb6, d7 follows. Two passed pawns on the 6th row with two files between them beat a lone king without any help. With only one file between them the king would still be in time: it takes one pawn and catches the other. So count the steps that remain, and bring your own king only when the pawns need it.",
   "Nach ...Kxd6 a7 wandelt der a-Bauer um, und geht der König mit ...Kb6 zum a-Bauern, folgt d7. Zwei Freibauern auf der sechsten Reihe mit zwei Linien dazwischen schlagen einen einzelnen König ohne jede Hilfe. Mit nur einer Linie dazwischen käme der König noch rechtzeitig: Er schlägt einen Bauern und holt den anderen ein. Zähle also die Schritte, die noch fehlen, und hol deinen eigenen König nur, wenn die Bauern ihn brauchen."),
  [("How many moves does the a-pawn need after ...Kxd6?", "Wie viele Züge braucht der a-Bauer nach ...Kxd6?", "Two: a7 and a8.", "Zwei: a7 und a8."), ("Does the king on d6 reach b7 in time?", "Erreicht der König von d6 aus rechtzeitig b7?", "No.", "Nein.")],
  [("Play both captures to the end in your head.", "Spiel beide Schlagzüge im Kopf zu Ende.", "a6 d6")],
  ("6th row, two files between them: the pawns beat a lone king.", "Sechste Reihe, zwei Linien dazwischen: Die Bauern schlagen den König allein."),
  fen="8/8/P1kP4/8/8/8/8/7K b - - 0 1", act="assessment")

X("e5-pawn-long-diagonal", "pawn-endings", 2, ("The new queen looks far", "Die neue Dame schaut weit"),
  ("White to move. Both sides run. Black's king is close to its pawn, yours is not. Count to the end. (3 moves)", "Weiss am Zug. Beide laufen. Der schwarze König ist nahe bei seinem Bauern, deiner nicht. Zähle bis zum Ende. (3 Züge)"),
  moves("a6 h3 a7 h2 a8=Q"),
  ("After a6 h3 a7 h2 a8=Q Black is only one step from promotion, but the new queen on a8 controls h1 along the long diagonal. Black's pawn cannot get through. If your king makes even one move first, the race is lost. When both sides promote almost together, look which square the first queen controls.",
   "Nach a6 h3 a7 h2 a8=D ist Schwarz nur einen Schritt vor der Umwandlung, aber die neue Dame auf a8 kontrolliert über die lange Diagonale h1. Der schwarze Bauer kommt nicht durch. Macht dein König vorher auch nur einen Zug, ist der Wettlauf verloren. Wandeln beide fast gleichzeitig um, schau, welches Feld die erste Dame kontrolliert."),
  [("How many moves does each pawn need?", "Wie viele Züge braucht jeder Bauer?", "Both three, and you are first.", "Beide drei, und du bist zuerst."), ("Which line leads from your promotion square to Black's?", "Welche Linie führt von deinem Umwandlungsfeld zum schwarzen?", "The long diagonal a8-h1.", "Die lange Diagonale a8-h1.")],
  [("Do not stop, run.", "Nicht stoppen, laufen.", None, "a8h1")],
  ("In a race look at what the first queen controls.", "Schau im Wettlauf, was die erste Dame kontrolliert."),
  fen="8/8/8/P7/6kp/8/8/K7 w - - 0 1",
  prompts=[("Black runs, too. Keep going.", "Schwarz läuft auch. Weiter."), ("One step left. Which square will you control?", "Noch ein Schritt. Welches Feld kontrollierst du dann?")])

X("e5-pawn-rook-pawn", "pawn-endings", 2, ("The pawn at the edge", "Der Bauer am Rand"),
  ("Black to move. White has an extra pawn on the a-file. Where must your king go to hold the draw?", "Schwarz am Zug. Weiss hat einen Mehrbauern auf der a-Linie. Wohin muss dein König, um remis zu halten?"),
  choice(("corner", "Back towards the corner a8", "Zurück Richtung Ecke a8", True, "Right: from there nobody can drive it away.", "Richtig: Von dort kann ihn niemand vertreiben.", "Kb6"),
         ("centre", "To the centre, as always in the endgame", "Ins Zentrum, wie immer im Endspiel", False, "Here the rule fails: Kb4 cuts you off, and the pawn runs.", "Hier gilt die Regel nicht: Kb4 schneidet dich ab, und der Bauer läuft.", "Kd4")),
  ("A rook pawn is the weakest pawn for winning. When Black's king reaches a8, b8 or b7, White cannot chase it out of the corner: it ends in stalemate. Even if White's king gets to a7 first, a black king on c7 or c8 can shut it in. With any other pawn the attacker with the king in front would win. So remember: rook pawn, corner, draw.",
   "Ein Randbauer ist der schwächste Bauer zum Gewinnen. Erreicht der schwarze König a8, b8 oder b7, kann Weiss ihn nicht aus der Ecke vertreiben: Es endet mit Patt. Selbst wenn der weisse König zuerst nach a7 kommt, kann ihn ein schwarzer König auf c7 oder c8 einsperren. Mit jedem anderen Bauern würde der Angreifer mit dem König davor gewinnen. Merk dir also: Randbauer, Ecke, remis."),
  [("On which square will the pawn promote?", "Auf welchem Feld wandelt der Bauer um?", "a8.", "a8."), ("Can the king be driven away from a corner?", "Kann der König aus einer Ecke vertrieben werden?", "Not here: it would be stalemate.", "Hier nicht: Es wäre Patt.")],
  [("Think of the promotion corner.", "Denk an die Umwandlungsecke.", "a8 b8 b7")],
  ("Rook pawn: reach the corner and hold.", "Randbauer: Erreiche die Ecke und halte."),
  fen="8/8/8/2k5/8/1K6/P7/8 b - - 0 1")

X("e5-pawn-step-back", "pawn-endings", 3, ("Lose the pawn the right way", "Den Bauern richtig verlieren"),
  ("Black to move. You cannot keep the d-pawn. But where must your king stand after White takes it? (2 moves)", "Schwarz am Zug. Du kannst den d-Bauern nicht halten. Aber wo muss dein König stehen, nachdem Weiss ihn schlägt? (2 Züge)"),
  moves("Kd8 Kxd5 Kd7", "Ke8 Kxd5 Kd7"),
  ("Step back to the last row! After ...Kd8 (or ...Ke8) Kxd5 Kd7 Black has the opposition, and the draw is safe. If you stay close with ...Kd7?, Kxd5 follows, White has the opposition, and Black loses. When a pawn is lost anyway, do not protect it. Plan the position after the capture.",
   "Zurück auf die letzte Reihe! Nach ...Kd8 (oder ...Ke8) Kxd5 Kd7 hat Schwarz die Opposition, und das Remis ist sicher. Bleibst du mit ...Kd7? in der Nähe, folgt Kxd5, Weiss hat die Opposition, und Schwarz verliert. Geht ein Bauer sowieso verloren, deck ihn nicht. Plane die Stellung nach dem Schlagen."),
  [("Which square do you want when White's king is on d5?", "Welches Feld willst du, wenn der weisse König auf d5 steht?", "d7, with White to move.", "d7, mit Weiss am Zug."), ("From where can you get there in one step?", "Von wo kommst du in einem Schritt dorthin?", "From the 8th row.", "Von der achten Reihe.")],
  [("Do not go to the good square too early.", "Geh nicht zu früh auf das gute Feld.", "d7 d5")],
  ("Pawn lost anyway? Plan the opposition after it.", "Bauer sowieso verloren? Plane die Opposition danach."),
  fen="8/4k3/8/3pK3/3P4/8/8/8 b - - 0 1",
  fb=[("Kd7", "The right square, but one move too early: Kxd5 gives White the opposition.", "Das richtige Feld, aber einen Zug zu früh: Kxd5 gibt Weiss die Opposition.")],
  prompts=[("White has taken. Now take the opposition.", "Weiss hat geschlagen. Nimm jetzt die Opposition.")])

X("e5-pawn-tempo", "pawn-endings", 3, ("Keep the right to wait", "Das Recht zu warten"),
  ("White to move. Black's king blocks yours. Which moves bring Black into zugzwang, and which one throws the win away?", "Weiss am Zug. Der schwarze König hält deinen auf. Welche Züge bringen Schwarz in Zugzwang, und welcher verschenkt den Gewinn?"),
  choice(("g3", "g3: a quiet pawn move", "g3: ein stiller Bauernzug", True, "Right: now Black must give way.", "Richtig: Jetzt muss Schwarz nachgeben.", "g3"),
         ("kc3", "Kc3: step aside and come back", "Kc3: zur Seite gehen und zurückkommen", True, "This wins, too: after ...Ke4 you still have g3.", "Auch das gewinnt: Nach ...Ke4 hast du immer noch g3.", "Kc3"),
         ("ke3", "Ke3: protect everything", "Ke3: alles decken", False, "...Kc4, and Black's king comes round behind d4.", "...Kc4, und der schwarze König kommt hinter d4.", "Ke3")),
  ("After g3 every black move loses something: ...Ke6 Kc4 lets White's king forward, ...Kc6 Kc4 does the same, and ...g5 fxg5 gives up a pawn. White had one harmless waiting move left, Black has none. That is why such spare moves are kept for the right moment. Before you play the last pawn move in a blocked position, check who will be in zugzwang.",
   "Nach g3 verliert jeder schwarze Zug etwas: ...Ke6 Kc4 lässt den weissen König vor, ...Kc6 Kc4 ebenso, und ...g5 fxg5 kostet einen Bauern. Weiss hatte noch einen harmlosen Wartezug übrig, Schwarz hat keinen. Darum hebt man solche Reservezüge für den richtigen Moment auf. Prüfe vor dem letzten Bauernzug in einer blockierten Stellung, wer in Zugzwang kommt."),
  [("Which pawns can still move?", "Welche Bauern können noch ziehen?", "Yours on g2, and Black's on g6, but ...g5 loses a pawn.", "Deiner auf g2 und der schwarze auf g6, aber ...g5 verliert einen Bauern."), ("What must Black's king guard?", "Was muss der schwarze König bewachen?", "The squares c4 and e4.", "Die Felder c4 und e4.")],
  [("Who must move when nothing else can?", "Wer muss ziehen, wenn sonst nichts mehr geht?", "g2 d5")],
  ("Save a spare pawn move for the zugzwang.", "Heb einen Bauernzug für den Zugzwang auf."),
  fen="8/8/6p1/3k1p2/3P1P2/3K4/6P1/8 w - - 0 1")

X("e5-pawn-king-first", "pawn-endings", 3, ("King or pawns first?", "Zuerst König oder Bauern?"),
  ("White to move. Two connected pawns against one, but your king stands far away on the h-file. What comes first?", "Weiss am Zug. Zwei verbundene Bauern gegen einen, aber dein König steht weit weg auf der h-Linie. Was kommt zuerst?"),
  moves("Kg3", "Kh3"),
  ("The king has to come first, and by the fastest route: Kg3 or Kh3. After b4 or a4 Black's king reaches the pawns before yours and stops them. Kg2 loses a whole row and also only draws. Your pawns are safe on their starting squares, because Black's king is far away, too. Pawns decide, but the king decides whether they get through.",
   "Zuerst muss der König kommen, und zwar auf dem schnellsten Weg: Kg3 oder Kh3. Nach b4 oder a4 ist der schwarze König vor deinem bei den Bauern und hält sie auf. Kg2 verliert eine ganze Reihe und reicht auch nur zum Remis. Deine Bauern sind auf ihren Startfeldern sicher, weil auch der schwarze König weit weg ist. Bauern entscheiden, aber der König entscheidet, ob sie durchkommen."),
  [("Which piece is furthest from the action?", "Welche Figur ist am weitesten vom Geschehen weg?", "Your king.", "Dein König."), ("Which row does it need?", "Welche Reihe braucht er?", "The 4th and then the 5th, ahead of the pawns.", "Die vierte und dann die fünfte, vor den Bauern.")],
  [("Do not waste a row.", "Verschenke keine Reihe.", "d4 c4")],
  ("First the king in front, then the pawns.", "Zuerst der König nach vorn, dann die Bauern."),
  fen="8/p6k/8/8/8/8/PP5K/8 w - - 0 1",
  fb=[("Kg2", "The right piece, but you lose one row, and Black's king gets there in time.", "Die richtige Figur, aber du verlierst eine Reihe, und der schwarze König kommt rechtzeitig."), ("b4", "The pawn runs alone. Black's king catches up and blocks.", "Der Bauer läuft allein. Der schwarze König holt auf und blockiert."), ("a4", "The pawn runs alone. Black's king catches up and blocks.", "Der Bauer läuft allein. Der schwarze König holt auf und blockiert.")])

X("e5-pawn-underpromotion", "pawn-endings", 2, ("Not always a queen", "Nicht immer eine Dame"),
  ("White to move. The pawn can promote. What should it become?", "Weiss am Zug. Der Bauer kann umwandeln. Was soll aus ihm werden?"),
  choice(("q", "A queen, the strongest piece", "Eine Dame, die stärkste Figur", False, "Look at Black's king: it has no square and is not in check. Stalemate.", "Schau auf den schwarzen König: Er hat kein Feld und steht nicht im Schach. Patt."),
         ("r", "A rook", "Ein Turm", True, "Right: the king may go to h6, and then the rook gives mate on h8.", "Richtig: Der König darf nach h6, und dann setzt der Turm auf h8 matt."),
         ("n", "A knight", "Ein Springer", False, "It gives check, but king and knight alone cannot win.", "Er gibt Schach, aber König und Springer allein können nicht gewinnen.")),
  ("f8=Q would take g7, g8 and h6 from the king without check: stalemate. A rook on f8 does not control h6, so Black must play ...Kh6, and Rh8 is mate. Ke7 or Ke6 also win slowly. Before the last step with a pawn ask: does my opponent still have a move?",
   "f8=D würde dem König g7, g8 und h6 nehmen, ohne Schach zu geben: Patt. Ein Turm auf f8 kontrolliert h6 nicht, also muss Schwarz ...Kh6 spielen, und Th8 ist matt. Auch Ke7 oder Ke6 gewinnen, nur langsamer. Frag vor dem letzten Bauernschritt: Hat mein Gegner danach noch einen Zug?"),
  [("Which squares can the king on h7 reach now?", "Welche Felder erreicht der König h7 jetzt?", "h6 and h8. The pawn covers g8, your king g7.", "h6 und h8. Der Bauer deckt g8, dein König g7."), ("What does a queen see that a rook does not?", "Was sieht eine Dame, was ein Turm nicht sieht?", "The diagonal f8-h6.", "Die Diagonale f8-h6.")],
  [("Check every square around the black king.", "Prüfe jedes Feld um den schwarzen König.", "g8 h8 g7 h6")],
  ("Before you promote: does the opponent still have a move?", "Vor der Umwandlung: Hat der Gegner noch einen Zug?"),
  fen="8/5P1k/5K2/8/8/8/8/8 w - - 0 1")

# ================= Rook endgames =================
X("e5-rook-seventh", "rook-endings", 1, ("The best row for a rook", "Die beste Reihe für einen Turm"),
  ("White to move. The d-file is yours. Where does your rook annoy Black most?", "Weiss am Zug. Die d-Linie gehört dir. Wo stört dein Turm Schwarz am meisten?"),
  moves("Rd7"),
  ("Rd7! attacks b7 and looks at a7. Black's pawns have not moved yet, so the 7th row is full of targets. Black's rook will be tied to them with ...Rb8, while your king walks to the centre. Rook on the 7th, king active: often these two things together win a rook endgame.",
   "Td7! greift b7 an und schaut auf a7. Die schwarzen Bauern haben noch nicht gezogen, darum ist die siebte Reihe voller Ziele. Der schwarze Turm wird mit ...Tb8 an sie gebunden, während dein König ins Zentrum geht. Turm auf der siebten Reihe, König aktiv: Diese beiden Dinge zusammen gewinnen viele Turmendspiele."),
  [("Which row holds most of Black's pawns?", "Auf welcher Reihe stehen die meisten schwarzen Bauern?", "The 7th.", "Auf der siebten."), ("What will Black's rook have to do?", "Was muss der schwarze Turm dann tun?", "Protect them.", "Sie decken.")],
  [("Go as deep as you can.", "Geh so tief wie möglich hinein.", "a7 b7")],
  ("Rooks love the 7th row.", "Türme lieben die siebte Reihe."),
  fen="2r3k1/pp3ppp/8/8/8/1P4P1/P4PKP/3R4 w - - 0 1")

X("e5-rook-active", "rook-endings", 2, ("Guard or counter-attack?", "Bewachen oder Gegenangriff?"),
  ("Black to move. White's rook attacks a5. You can guard the pawn or let it go. Which plan is easier to play?", "Schwarz am Zug. Der weisse Turm greift a5 an. Du kannst den Bauern bewachen oder hergeben. Welcher Plan ist leichter zu spielen?"),
  choice(("guard", "Put the rook on a6 and keep the pawn", "Den Turm nach a6 stellen und den Bauern behalten", False, "There the rook only watches a pawn, and White's king can choose where to go.", "Dort bewacht der Turm nur einen Bauern, und der weisse König kann in Ruhe wählen, wohin er geht."),
         ("active", "Check on e2 and go behind White's a-pawn", "Auf e2 Schach geben und hinter den weissen a-Bauern gehen", True, "Right: one pawn less, but the rook is alive.", "Richtig: ein Bauer weniger, aber der Turm lebt."),
         ("trade", "Offer a trade of rooks on e5", "Auf e5 einen Turmtausch anbieten", False, "After Rxe5 you have no rook at all: e5 is not protected.", "Nach Txe5 hast du gar keinen Turm mehr: e5 ist nicht gedeckt.")),
  ("After ...Re2+ and ...Ra2 Black's rook stands behind the a-pawn and White's king has no peace. White is a pawn up, but cannot make progress easily. A rook on a6 holds the pawn for now, but it is a prisoner there. In rook endgames activity is often worth a pawn, for both sides.",
   "Nach ...Te2+ und ...Ta2 steht der schwarze Turm hinter dem a-Bauern, und der weisse König hat keine Ruhe. Weiss hat einen Mehrbauern, kommt aber nicht leicht voran. Ein Turm auf a6 hält den Bauern vorerst, ist dort aber ein Gefangener. Im Turmendspiel ist Aktivität oft einen Bauern wert, für beide Seiten."),
  [("How many squares does a rook on a6 have if a5 must stay protected?", "Wie viele Felder hat ein Turm auf a6, wenn a5 gedeckt bleiben muss?", "Almost none.", "Fast keine."), ("Where is a rook best against a passed pawn?", "Wo steht ein Turm am besten gegen einen Freibauern?", "Behind it.", "Dahinter.")],
  [("Think of what your rook could do, not of what it must guard.", "Denk daran, was dein Turm tun könnte, nicht was er bewachen muss.", "a4 a2 e2")],
  ("An active rook is worth a pawn.", "Ein aktiver Turm ist einen Bauern wert."),
  fen="8/5pk1/4r1p1/pR5p/P6P/5PP1/6K1/8 b - - 0 1", act="plan")

X("e5-rook-one-wing", "rook-endings", 2, ("All pawns on one side", "Alle Bauern auf einer Seite"),
  ("Black to move. White has four pawns against three, all on the same wing. Your rook is active. What do you expect?", "Schwarz am Zug. Weiss hat vier Bauern gegen drei, alle auf demselben Flügel. Dein Turm ist aktiv. Was erwartest du?"),
  choice(("lost", "Black is lost: a pawn is a pawn", "Schwarz ist verloren: Ein Bauer ist ein Bauer", False, "White needs a passed pawn, and on one wing that is very hard to get.", "Weiss braucht einen Freibauern, und auf einem Flügel ist der sehr schwer zu bekommen."),
         ("draw", "Black should hold the draw, for example with ...h5", "Schwarz sollte remis halten, zum Beispiel mit ...h5", True, "Right: one king can defend everything here.", "Richtig: Ein König kann hier alles verteidigen."),
         ("win", "Black is better, because of the rook on a2", "Schwarz steht besser wegen des Turms auf a2", False, "It is a good rook, but it makes up for the pawn and no more.", "Es ist ein guter Turm, aber er gleicht nur den Bauern aus.")),
  ("With pawns on one wing only, the defending king is always near, and every trade of pawns brings the draw closer. ...h5 is the classic set-up: it makes it hard for White to win space with g4. If White had the extra pawn on the other wing, the chances would be much better. So with a pawn less, trade pawns and keep the play on one side.",
   "Stehen Bauern nur auf einem Flügel, ist der verteidigende König immer in der Nähe, und jeder Bauerntausch bringt das Remis näher. ...h5 ist der klassische Aufbau: Er erschwert Weiss, mit g4 Raum zu gewinnen. Hätte Weiss den Mehrbauern auf dem anderen Flügel, wären die Chancen viel besser. Mit einem Bauern weniger gilt also: Bauern tauschen und das Spiel auf einer Seite halten."),
  [("Is there a passed pawn?", "Gibt es einen Freibauern?", "Not yet.", "Noch nicht."), ("How far must Black's king walk to defend?", "Wie weit muss der schwarze König zum Verteidigen gehen?", "Nowhere: it is already there.", "Nirgendwohin: Er ist schon da.")],
  [("Imagine the same extra pawn on the a-file.", "Stell dir denselben Mehrbauern auf der a-Linie vor.", "e3 h7")],
  ("A pawn down? Keep all pawns on one wing.", "Ein Bauer weniger? Halte alle Bauern auf einem Flügel."),
  fen="1R6/5pkp/6p1/8/8/4P1P1/r4P1P/6K1 b - - 0 1", act="assessment")

X("e5-rook-a6-or-a7", "rook-endings", 3, ("Not one step too far", "Keinen Schritt zu weit"),
  ("White to move. Your rook stands in front of your own passed pawn. How do you make progress?", "Weiss am Zug. Dein Turm steht vor dem eigenen Freibauern. Wie kommst du voran?"),
  choice(("a7", "Push to a7, one step from promotion", "Nach a7 vorstossen, einen Schritt vor der Umwandlung", False, "Now the king has no shelter, and the rook on a8 can never leave.", "Jetzt hat der König keinen Unterschlupf, und der Turm a8 kommt nie mehr weg.", "a7"),
         ("king", "Kb4: bring the king and leave the pawn on a6", "Kb4: den König bringen und den Bauern auf a6 lassen", True, "Right: a7 stays free as a shelter from checks.", "Richtig: a7 bleibt als Schutz vor Schachs frei.", "Kb4"),
         ("rb8", "Rb8: free the way for the pawn", "Tb8: dem Bauern den Weg frei machen", False, "...Rxa6 simply takes it.", "...Txa6 schlägt ihn einfach.", "Rb8")),
  ("With the pawn on a6 White's king walks to b6 and later hides on a7 from the checks, and the rook gets free. After a7 Black's king stays on g7 or h7, and Black checks White's king away whenever it comes near b6 or b7: a draw. The most advanced pawn is not always the best one. Keep the shelter for your king.",
   "Mit dem Bauern auf a6 geht der weisse König nach b6 und versteckt sich später auf a7 vor den Schachs, und der Turm wird frei. Nach a7 bleibt der schwarze König auf g7 oder h7, und Schwarz vertreibt den weissen König mit Schachs, sobald er sich b6 oder b7 nähert: remis. Der am weitesten vorgerückte Bauer ist nicht immer der beste. Behalte den Unterschlupf für deinen König."),
  [("Where could your king hide from checks on the b-file?", "Wo könnte sich dein König vor Schachs auf der b-Linie verstecken?", "On a7, if the pawn is not there.", "Auf a7, wenn dort nicht der Bauer steht."), ("What must your rook do before the pawn can promote?", "Was muss dein Turm tun, bevor der Bauer umwandeln kann?", "Leave a8.", "a8 verlassen.")],
  [("Think of a shelter for the king.", "Denk an einen Unterschlupf für den König.", "a7 a8 b6")],
  ("Rook in front of the pawn: keep it on the 6th row.", "Turm vor dem Bauern: Lass ihn auf der sechsten Reihe."),
  fen="R7/6k1/P7/8/8/1K6/8/r7 w - - 0 1")

X("e5-rook-cut-off", "rook-endings", 3, ("Lock the king out", "Sperr den König aus"),
  ("White to move. Black's king wants to get in front of your c-pawn. Which rook move keeps it away?", "Weiss am Zug. Der schwarze König will vor deinen c-Bauern. Welcher Turmzug hält ihn fern?"),
  moves("Re1"),
  ("Re1! cuts the king off on the e-file: it can no longer reach the c-pawn. Then White's king goes forward past the checks, and the rook returns to c1 to support the pawn. After Rd1 Ke6 or Rf1+ Ke7 Black's king gets close enough to draw. In rook endgames a rook often works best as a wall, before it helps the pawn.",
   "Te1! schneidet den König auf der e-Linie ab: Er erreicht den c-Bauern nicht mehr. Danach geht der weisse König an den Schachs vorbei nach vorn, und der Turm kehrt nach c1 zurück, um den Bauern zu stützen. Nach Td1 Ke6 oder Tf1+ Ke7 kommt der schwarze König nahe genug für das Remis. Im Turmendspiel arbeitet ein Turm oft am besten als Mauer, bevor er dem Bauern hilft."),
  [("Which files must Black's king cross?", "Welche Linien muss der schwarze König überqueren?", "The e-file and the d-file.", "Die e-Linie und die d-Linie."), ("Which one can you close at once, right next to it?", "Welche kannst du sofort schliessen, direkt neben ihm?", "The e-file.", "Die e-Linie.")],
  [("Build a wall between king and pawn.", "Bau eine Mauer zwischen König und Bauer.", "f6 c4")],
  ("First cut the king off, then push.", "Zuerst den König abschneiden, dann vorstossen."),
  fen="2r5/8/5k2/8/2P5/2K5/8/7R w - - 0 1",
  fb=[("Rd1", "Also a wall, but ...Ke6 comes, and the king is one file closer.", "Auch eine Mauer, aber ...Ke6 kommt, und der König ist eine Linie näher."), ("Rf1+", "The check drives the king to e7, exactly where it wants to go.", "Das Schach treibt den König nach e7, genau dorthin, wo er hinwill."), ("Kb4", "...Ke6 comes, and nobody keeps the king away any more.", "...Ke6 kommt, und niemand hält den König mehr fern.")])

X("e5-rook-short-side", "rook-endings", 3, ("Which way should the king step?", "In welche Richtung soll der König?"),
  ("Black to move. White threatens mate on h8. Your rook stands far away on the a-file. Where does the king belong?", "Schwarz am Zug. Weiss droht matt auf h8. Dein Turm steht weit weg auf der a-Linie. Wohin gehört der König?"),
  choice(("kf8", "...Kf8, to the short side", "...Kf8, auf die kurze Seite", True, "Right: the long side stays free for your rook.", "Richtig: Die lange Seite bleibt für deinen Turm frei.", "Kf8"),
         ("kd8", "...Kd8, to the long side", "...Kd8, auf die lange Seite", False, "Rh8+ drives it to c7, where it stands in the way of your own rook.", "Th8+ treibt ihn nach c7, wo er dem eigenen Turm im Weg steht.", "Kd8"),
         ("re1", "...Re1, attacking the pawn from behind", "...Te1, den Bauern von hinten angreifen", False, "Rh8 is mate.", "Th8 ist matt.", "Re1")),
  ("The pawn divides the board into a short side (f, g, h) and a long side (a to d). The king goes to the short side, because the rook needs distance to give checks from the side. After ...Kf8 Rh8+ Kg7 the rook on a1 can check on a6, a7 or a8 later. After ...Kd8 Rh8+ Kc7 king and rook are on the same side, and White wins. King short, rook long.",
   "Der Bauer teilt das Brett in eine kurze Seite (f, g, h) und eine lange (a bis d). Der König geht auf die kurze Seite, weil der Turm Abstand braucht, um von der Seite Schach zu geben. Nach ...Kf8 Th8+ Kg7 kann der Turm von a1 später auf a6, a7 oder a8 Schach geben. Nach ...Kd8 Th8+ Kc7 stehen König und Turm auf derselben Seite, und Weiss gewinnt. König kurz, Turm lang."),
  [("How many files are there on each side of the e-pawn?", "Wie viele Linien liegen auf jeder Seite des e-Bauern?", "Three on the right, four on the left.", "Drei rechts, vier links."), ("Which side does your rook need?", "Welche Seite braucht dein Turm?", "The longer one.", "Die längere.")],
  [("Count the files.", "Zähle die Linien.", "e5 a6", "a1a8")],
  ("King to the short side, rook to the long side.", "König auf die kurze Seite, Turm auf die lange."),
  fen="4k3/7R/4K3/4P3/8/8/8/r7 b - - 0 1")

X("e5-rook-king-walk", "rook-endings", 3, ("Who helps the passed pawn?", "Wer hilft dem Freibauern?"),
  ("White to move. Black's rook blocks your a-pawn, your rook stands behind it. How do you win this?", "Weiss am Zug. Der schwarze Turm blockiert deinen a-Bauern, dein Turm steht dahinter. Wie gewinnst du das?"),
  choice(("walk", "Walk with the king to the queenside: b6 is the aim", "Mit dem König zum Damenflügel gehen: b6 ist das Ziel", True, "Right: and if Black's king follows, its pawns are alone.", "Richtig: Und folgt der schwarze König, sind seine Bauern allein."),
         ("trade", "Offer a trade of rooks", "Den Turmtausch anbieten", False, "To offer it, your rook must leave the a-file, and then ...Rxa6 takes the pawn.", "Dafür muss dein Turm die a-Linie verlassen, und dann schlägt ...Txa6 den Bauern."),
         ("wait", "Wait: Black will run out of moves", "Abwarten: Schwarz gehen die Züge aus", False, "Black's king can walk to and fro for ever.", "Der schwarze König kann ewig hin und her gehen.")),
  ("White's rook gets stronger with every step of the pawn, Black's rook is stuck in front of it. So White has in fact an extra piece: the king. It goes over e3 and d4 towards b6 and chases the rook away. If Black's king runs to c7 to stop it, White turns round and takes the kingside pawns. A passive rook in front of the pawn loses, because it can only do one thing.",
   "Der weisse Turm wird mit jedem Schritt des Bauern stärker, der schwarze steckt davor fest. Weiss hat also praktisch eine Figur mehr: den König. Er geht über e3 und d4 Richtung b6 und verjagt den Turm. Läuft der schwarze König nach c7, um das zu verhindern, dreht Weiss um und nimmt die Bauern am Königsflügel. Ein passiver Turm vor dem Bauern verliert, weil er nur eines tun kann."),
  [("Which rook can move freely?", "Welcher Turm kann sich frei bewegen?", "Only yours.", "Nur deiner."), ("What happens if Black's rook leaves the a-file?", "Was passiert, wenn der schwarze Turm die a-Linie verlässt?", "The pawn runs to a8.", "Der Bauer läuft nach a8.")],
  [("Your third piece is still at home.", "Deine dritte Figur ist noch zu Hause.", "g2 b6 a7")],
  ("Rook behind the pawn, then the king decides.", "Turm hinter dem Bauern, dann entscheidet der König."),
  fen="8/r4pk1/P5p1/7p/R6P/5PP1/6K1/8 w - - 0 1", act="plan")

X("e5-rook-from-the-side", "rook-endings", 4, ("The guard from the side", "Der Wächter von der Seite"),
  ("Black to move. White's king wants to go to b7 and free the rook. How do you hold the draw?", "Schwarz am Zug. Der weisse König will nach b7 und den Turm befreien. Wie hältst du remis?"),
  choice(("kf7", "...Kf7: bring the king to the pawn", "...Kf7: den König zum Bauern bringen", False, "a7 follows, and then Rh8 wins your rook with a check on h7.", "Es folgt a7, und dann gewinnt Th8 deinen Turm mit einem Schach auf h7.", "Kf7"),
         ("rf6", "...Rf6: attack the pawn from the side", "...Tf6: den Bauern von der Seite angreifen", True, "Right: White's rook must stay on a8.", "Richtig: Der weisse Turm muss auf a8 bleiben.", "Rf6"),
         ("rf7", "...Rf7: guard the 7th row", "...Tf7: die siebte Reihe bewachen", False, "Now the pawn is free, and Rb8 followed by a7 comes.", "Jetzt ist der Bauer frei, und es kommt Tb8 und danach a7.", "Rf7")),
  ("From f6 the rook attacks a6 and ties White's rook to a8. When White's king comes to b5 to protect the pawn, checks from the side begin: ...Rf5+, and it finds no shelter. If White plays a7, the rook goes behind the pawn to the a-file. Black's king waits on g7 and h7. This set-up is called the Vancura defence.",
   "Von f6 greift der Turm a6 an und bindet den weissen Turm an a8. Kommt der weisse König nach b5, um den Bauern zu decken, beginnen die Schachs von der Seite: ...Tf5+, und er findet keinen Schutz. Spielt Weiss a7, geht der Turm auf die a-Linie hinter den Bauern. Der schwarze König wartet auf g7 und h7. Dieser Aufbau heisst Vancura-Verteidigung."),
  [("Why can White's rook not leave a8 while a6 is attacked?", "Warum kann der weisse Turm a8 nicht verlassen, solange a6 angegriffen ist?", "The pawn would be lost.", "Der Bauer ginge verloren."), ("From where do you check the king when it reaches b5?", "Von wo gibst du Schach, wenn der König b5 erreicht?", "From the side, along the 5th row.", "Von der Seite, entlang der fünften Reihe.")],
  [("Not in front, not behind: from the side.", "Nicht davor, nicht dahinter: von der Seite.", "a6", "f6a6")],
  ("Rook pawn on the 6th row: defend from the side.", "Randbauer auf der sechsten Reihe: von der Seite verteidigen."),
  fen="R7/6k1/P7/8/5r2/8/1K6/8 b - - 0 1")

# ================= Minor piece endgames =================
X("e5-minor-last-pawn", "minor-endings", 1, ("The last pawn", "Der letzte Bauer"),
  ("Black to move. White has a bishop and one last pawn. Your knight is attacked. How do you save the game?", "Schwarz am Zug. Weiss hat einen Läufer und einen letzten Bauern. Dein Springer ist angegriffen. Wie rettest du die Partie?"),
  moves("Nxh6"),
  ("...Nxh6! Kxh6, and White has only king and bishop: nobody can give mate with that. The game is drawn. If the knight runs away, the pawn promotes. When you defend against a single last pawn, you may give a whole piece for it. Always count the opponent's pawns, not only the pieces.",
   "...Sxh6! Kxh6, und Weiss hat nur noch König und Läufer: Damit kann niemand matt setzen. Die Partie ist remis. Läuft der Springer weg, wandelt der Bauer um. Verteidigst du dich gegen einen einzigen letzten Bauern, darfst du eine ganze Figur dafür geben. Zähle immer die Bauern des Gegners, nicht nur die Figuren."),
  [("Can king and bishop alone give mate?", "Können König und Läufer allein matt setzen?", "No.", "Nein."), ("What does White need to win?", "Was braucht Weiss zum Gewinnen?", "The pawn on h6.", "Den Bauern h6.")],
  [("Give the knight for the most important thing on the board.", "Gib den Springer für das Wichtigste auf dem Brett.", "h6")],
  ("A piece for the last pawn is a good trade.", "Eine Figur für den letzten Bauern ist ein guter Tausch."),
  fen="6n1/6K1/7P/8/B7/2k5/8/8 b - - 0 1")

X("e5-minor-corral", "minor-endings", 2, ("The knight at the edge", "Der Springer am Rand"),
  ("White to move. Black's knight wants to leave the edge. Tap all squares it could jump to, and see who controls them.", "Weiss am Zug. Der schwarze Springer will den Rand verlassen. Tippe alle Felder an, auf die er springen könnte, und schau, wer sie kontrolliert."),
  squares("all", "b3 b7 c4 c6"),
  ("All four squares are controlled by the bishop on d5: b7 and c6 on one side, c4 and b3 on the other. The knight is trapped, and White's king simply walks over and takes it. A bishop that stands three squares away on the same row holds a knight at the edge completely. That is why knights belong in the centre.",
   "Alle vier Felder kontrolliert der Läufer von d5 aus: b7 und c6 auf der einen Seite, c4 und b3 auf der anderen. Der Springer ist gefangen, und der weisse König spaziert einfach hin und nimmt ihn. Ein Läufer, der auf derselben Reihe drei Felder entfernt steht, hält einen Springer am Rand vollständig fest. Darum gehören Springer ins Zentrum."),
  [("How many squares does a knight in the centre have?", "Wie viele Felder hat ein Springer im Zentrum?", "Eight.", "Acht."), ("And at the edge?", "Und am Rand?", "Four at most.", "Höchstens vier.")],
  [("Think of the L-shape in both directions.", "Denk an die L-Form in beide Richtungen.", "a5")],
  ("A knight at the edge can be caught by one bishop.", "Einen Springer am Rand kann ein einziger Läufer fangen."),
  fen="7k/8/8/n2B4/8/8/4P3/4K3 w - - 0 1")

X("e5-minor-knight-stops", "minor-endings", 2, ("One step before the goal", "Einen Schritt vor dem Ziel"),
  ("White to move. The pawn on h2 is about to promote. Your king is too late. Who else can help?", "Weiss am Zug. Der Bauer h2 wandelt gleich um. Dein König kommt zu spät. Wer kann sonst helfen?"),
  moves("Nf2"),
  ("Nf2! covers h1. If the pawn promotes, the knight takes the new queen, and White's own g-pawn wins. A knight does not have to stand in front of a pawn. It is enough to control the promotion square. A king move does not help: after h1=Q it is too late.",
   "Sf2! deckt h1. Wandelt der Bauer um, schlägt der Springer die neue Dame, und der weisse g-Bauer gewinnt. Ein Springer muss nicht vor einem Bauern stehen. Es genügt, das Umwandlungsfeld zu kontrollieren. Ein Königszug hilft nicht: Nach h1=D ist es zu spät."),
  [("From which squares does a knight attack h1?", "Von welchen Feldern greift ein Springer h1 an?", "f2 and g3.", "f2 und g3."), ("Which one is free?", "Welches ist frei?", "On g3 stands your own pawn.", "Auf g3 steht dein eigener Bauer.")],
  [("Control the corner.", "Kontrolliere die Ecke.", "h1")],
  ("Control the promotion square: that is enough.", "Kontrolliere das Umwandlungsfeld: Das genügt."),
  fen="8/8/8/5k2/8/3N2P1/4K2p/8 w - - 0 1",
  fb=[("Kf2", "The king does not attack h1 from there. The pawn promotes.", "Von dort greift der König h1 nicht an. Der Bauer wandelt um."), ("Kf3", "h1=Q comes with check.", "h1=D kommt mit Schach.")])

X("e5-minor-bad-bishop", "minor-endings", 3, ("A bishop behind bars", "Ein Läufer hinter Gittern"),
  ("White to move. All black pawns stand on light squares, like the bishop. Which move uses the weak dark squares?", "Weiss am Zug. Alle schwarzen Bauern stehen auf hellen Feldern, wie der Läufer. Welcher Zug nutzt die schwachen dunklen Felder?"),
  choice(("kd3", "Kd3: keep the king safe", "Kd3: den König in Sicherheit halten", False, "Then ...Ke7 comes, and Black can guard the entry squares.", "Dann kommt ...Ke7, und Schwarz kann die Einbruchsfelder bewachen.", "Kd3"),
         ("nd5", "Nxd5: give the knight for two pawns", "Sxd5: den Springer für zwei Bauern geben", False, "...Bxd5 keeps an extra piece, and White gets only one pawn.", "...Lxd5 behält eine Mehrfigur, und Weiss bekommt nur einen Bauern.", "Nxd5"),
         ("kc5", "Kc5: walk in on the dark squares", "Kc5: über die dunklen Felder eindringen", True, "Right: no black piece can ever stop the king there.", "Richtig: Dort kann keine schwarze Figur den König je aufhalten.", "Kc5")),
  ("Kc5! goes to b6 and a6 next. The bishop sees only light squares, and on these stand its own pawns. The knight can come to d4 later and attack c6 and e6. Ne2 with the same plan is just as good. A bad bishop is not weak by nature: its own pawns make it so.",
   "Kc5! geht als Nächstes nach b6 und a6. Der Läufer sieht nur helle Felder, und auf ihnen stehen die eigenen Bauern. Der Springer kann später nach d4 kommen und c6 und e6 angreifen. Se2 mit demselben Plan ist genauso gut. Ein schlechter Läufer ist nicht von Natur aus schwach: Die eigenen Bauern machen ihn dazu."),
  [("On which colour do Black's pawns stand?", "Auf welcher Farbe stehen die schwarzen Bauern?", "On light squares, all of them.", "Auf hellen Feldern, alle."), ("Which squares can Black's bishop never guard?", "Welche Felder kann der schwarze Läufer nie bewachen?", "The dark ones, like c5 and b6.", "Die dunklen, wie c5 und b6.")],
  [("Follow the dark squares into Black's camp.", "Folge den dunklen Feldern ins schwarze Lager.", "c5 b6")],
  ("Go in on the colour the bishop cannot see.", "Dring auf der Farbe ein, die der Läufer nicht sieht."),
  fen="8/5k2/p1b1p1p1/1p1pPp1p/1P1K1P1P/P1N3P1/8/8 w - - 0 1")

X("e5-minor-far-apart", "minor-endings", 3, ("Two extra pawns, two results", "Zwei Mehrbauern, zwei Ergebnisse"),
  ("White to move in both positions. The bishops move on different colours. White has two extra pawns each time. Where does White win?", "Weiss am Zug in beiden Stellungen. Die Läufer ziehen auf verschiedenen Farben. Weiss hat jedes Mal zwei Mehrbauern. Wo gewinnt Weiss?"),
  choice(("a", "Only in the first position: pawns on b5 and f5", "Nur in der ersten Stellung: Bauern auf b5 und f5", True, "Right: king and bishop cannot hold both.", "Richtig: König und Läufer können nicht beide halten."),
         ("b", "Only in the second position: pawns on c4 and d5", "Nur in der zweiten Stellung: Bauern auf c4 und d5", False, "They are connected, but both stand on light squares. Look at the dark ones.", "Sie sind verbunden, aber beide stehen auf hellen Feldern. Schau auf die dunklen."),
         ("ab", "In both: two extra pawns are enough", "In beiden: Zwei Mehrbauern genügen", False, "Not with bishops of different colours.", "Nicht bei verschiedenfarbigen Läufern.")),
  ("In the first position the pawns are four files apart. Black's king stops one, the bishop must stop the other, and White's king helps wherever the bishop is alone. In the second position Black blocks the dark squares d6 and c5, and White's bishop can never drive anyone away from there. With bishops of different colours the distance between passed pawns counts more than their number.",
   "In der ersten Stellung stehen die Bauern vier Linien auseinander. Der schwarze König stoppt den einen, der Läufer muss den anderen stoppen, und der weisse König hilft dort, wo der Läufer allein ist. In der zweiten Stellung blockiert Schwarz die dunklen Felder d6 und c5, und der weisse Läufer kann dort nie jemanden vertreiben. Bei verschiedenfarbigen Läufern zählt der Abstand der Freibauern mehr als ihre Zahl."),
  [("Which squares does White's bishop control?", "Welche Felder kontrolliert der weisse Läufer?", "Only light ones.", "Nur helle."), ("How many defenders does Black have for two pawns?", "Wie viele Verteidiger hat Schwarz für zwei Bauern?", "Two: king and bishop.", "Zwei: König und Läufer.")],
  [("Try to block both pawns on dark squares.", "Versuche, beide Bauern auf dunklen Feldern zu blockieren.", "b6 f6")],
  ("Bishops of different colours: keep your passed pawns far apart.", "Verschiedenfarbige Läufer: Halte deine Freibauern weit auseinander."),
  fen="8/3k4/3b4/1P3P2/3K4/8/6B1/8 w - - 0 1", act="compare",
  compare=("8/3k4/3b4/3P4/2P1K3/8/6B1/8 w - - 0 1", "pawns on c4 and d5 instead of b5 and f5", "Bauern auf c4 und d5 statt b5 und f5"))

# ================= Queen endgames (new unit) =================
X("e5-queen-first-check", "queen-endings", 1, ("The first queen speaks", "Die erste Dame spricht"),
  ("Black to move. Both pawns are one step from promotion, and it is your turn. What happens on the first row?", "Schwarz am Zug. Beide Bauern stehen einen Schritt vor der Umwandlung, und du bist am Zug. Was passiert auf der ersten Reihe?"),
  moves("f1=Q+"),
  ("...f1=Q+ comes with check, because White's king stands on the first row. White has no time for a8=Q. After Kb2 Qf2+ the next check attacks the pawn on a7 at the same time, and Black wins it. In queen endgames the first check decides many races. Before you start a race, look where the kings stand.",
   "...f1=D+ kommt mit Schach, weil der weisse König auf der ersten Reihe steht. Weiss hat keine Zeit für a8=D. Nach Kb2 Df2+ greift das nächste Schach gleichzeitig den Bauern a7 an, und Schwarz gewinnt ihn. Im Damenendspiel entscheidet das erste Schach viele Wettläufe. Schau vor einem Wettlauf, wo die Könige stehen."),
  [("On which row does White's king stand?", "Auf welcher Reihe steht der weisse König?", "On the first, like your promotion square.", "Auf der ersten, wie dein Umwandlungsfeld."), ("Which later check also attacks a7?", "Welches spätere Schach greift auch a7 an?", "One on the 2nd row, from f2.", "Eines auf der zweiten Reihe, von f2.")],
  [("A promotion with check gains a move.", "Eine Umwandlung mit Schach gewinnt einen Zug.", "a1 a7", "f1a1")],
  ("Promotion with check wins the race.", "Umwandlung mit Schach gewinnt den Wettlauf."),
  fen="4k3/P7/8/8/8/8/5p2/K7 b - - 0 1",
  fb=[("Kd7", "Now White promotes, too, and the game is a draw.", "Jetzt wandelt auch Weiss um, und das Spiel ist remis.")])

X("e5-queen-take-first", "queen-endings", 1, ("Promote or take?", "Umwandeln oder schlagen?"),
  ("White to move. You can make a second queen at once. Is that the best move?", "Weiss am Zug. Du kannst sofort eine zweite Dame machen. Ist das der beste Zug?"),
  choice(("a8", "a8=Q: two queens are better than one", "a8=D: Zwei Damen sind besser als eine", False, "...Qxb6 takes the first one, and the game is equal.", "...Dxb6 schlägt die erste, und das Spiel ist ausgeglichen.", "a8=Q"),
         ("qe3", "Qxe3: take the queen first", "Dxe3: zuerst die Dame schlagen", True, "Right: the pawn promotes next move, nobody can stop it.", "Richtig: Der Bauer wandelt im nächsten Zug um, niemand kann ihn stoppen.", "Qxe3"),
         ("qd4", "Qd4+: check and a trade", "Dd4+: Schach und Tausch", False, "Your queen is not protected there: ...Qxd4 simply takes it.", "Deine Dame ist dort nicht gedeckt: ...Dxd4 schlägt sie einfach.", "Qd4+")),
  ("The queens attack each other, and it is your turn. Qxe3 takes for free, and a8=Q follows. After a8=Q? Qxb6 you have one queen, and so does Black. A pawn on the 7th row does not run away if nobody can stop it. First look at what your opponent can take.",
   "Die Damen greifen sich gegenseitig an, und du bist am Zug. Dxe3 schlägt gratis, und danach folgt a8=D. Nach a8=D? Dxb6 hast du eine Dame, und Schwarz auch. Ein Bauer auf der siebten Reihe läuft nicht davon, wenn niemand ihn stoppen kann. Schau zuerst, was dein Gegner schlagen kann."),
  [("Which piece attacks your queen?", "Welche Figur greift deine Dame an?", "Black's queen on e3.", "Die schwarze Dame auf e3."), ("Who could stop the a-pawn later?", "Wer könnte den a-Bauern später stoppen?", "Nobody.", "Niemand.")],
  [("The queens look at each other.", "Die Damen schauen sich an.", "b6 e3", "b6e3")],
  ("The pawn can wait, the queen cannot.", "Der Bauer kann warten, die Dame nicht."),
  fen="8/P5k1/1Q4pp/8/8/4q1P1/6KP/8 w - - 0 1")

X("e5-queen-shelter", "queen-endings", 2, ("Out of check, but how?", "Aus dem Schach, aber wie?"),
  ("White to move. Your a-pawn is strong. Now Black gives check. Which answers keep your king safe?", "Weiss am Zug. Dein a-Bauer ist stark. Jetzt gibt Schwarz Schach. Welche Antworten halten deinen König sicher?"),
  choice(("kh2", "Kh2, behind the pawns", "Kh2, hinter die Bauern", True, "Good: Black has no useful check any more.", "Gut: Schwarz hat kein nützliches Schach mehr.", "Kh2"),
         ("f3", "f3, blocking with a pawn", "f3, mit einem Bauern blocken", False, "It stops this check, but opens the 2nd row and the diagonals to your king.", "Das stoppt dieses Schach, öffnet aber die zweite Reihe und die Diagonalen zu deinem König.", "f3"),
         ("kg1", "Kg1, behind the pawns", "Kg1, hinter die Bauern", True, "Good: your queen guards e1, so no check comes there.", "Gut: Deine Dame bewacht e1, dort kommt also kein Schach.", "Kg1")),
  ("In queen endgames a passed pawn wins only if the king has a shelter from checks. The pawns on f2, g3 and h3 are this shelter. Kh2 or Kg1 use it, and the a-pawn can run. After f3 Black's queen gets checks again and again, and the pawn does not come forward. First safety, then the pawn.",
   "Im Damenendspiel gewinnt ein Freibauer nur, wenn der König Schutz vor Schachs hat. Die Bauern f2, g3 und h3 sind dieser Schutz. Kh2 oder Kg1 nutzen ihn, und der a-Bauer kann laufen. Nach f3 bekommt die schwarze Dame immer wieder Schachs, und der Bauer kommt nicht voran. Zuerst die Sicherheit, dann der Bauer."),
  [("Which pawns protect your king?", "Welche Bauern schützen deinen König?", "f2, g3 and h3.", "f2, g3 und h3."), ("What does a check cost you while the a-pawn wants to run?", "Was kostet dich ein Schach, während der a-Bauer laufen will?", "One move each time.", "Jedes Mal einen Zug.")],
  [("Do not touch the pawns in front of the king.", "Rühr die Bauern vor dem König nicht an.", "f2 g3 h3")],
  ("Queen endgame: king's shelter first.", "Damenendspiel: zuerst der Schutz des Königs."),
  fen="7k/5pp1/7p/P7/4q3/6PP/3Q1PK1/8 w - - 0 1")

X("e5-queen-king-step", "queen-endings", 2, ("Now there is time", "Jetzt ist Zeit"),
  ("White to move. Black's own king stands in front of the pawn. Which plan wins?", "Weiss am Zug. Der eigene schwarze König steht vor dem Bauern. Welcher Plan gewinnt?"),
  choice(("king", "Bring the king one step closer, for example Kg7", "Den König einen Schritt näher bringen, zum Beispiel Kg7", True, "Right: the pawn cannot promote now, so you have a free move.", "Richtig: Der Bauer kann jetzt nicht umwandeln, also hast du einen freien Zug."),
         ("take", "Take the pawn with the queen", "Den Bauern mit der Dame schlagen", False, "The black king takes back, and only two kings are left.", "Der schwarze König schlägt zurück, und es bleiben nur die beiden Könige."),
         ("checks", "Keep giving checks with the queen", "Mit der Dame weiter Schach geben", False, "Checks alone never win. The queen needs help from the king.", "Schachs allein gewinnen nie. Die Dame braucht Hilfe vom König.")),
  ("This is the method against a pawn on the 7th row: the queen comes closer with checks until the king has to stand in front of its own pawn. Then the pawn is blocked, and your king makes one step. Repeat this until king and queen win the pawn together or give mate. The queen forces, the king walks.",
   "Das ist die Methode gegen einen Bauern auf der siebten Reihe: Die Dame nähert sich mit Schachs, bis der König vor dem eigenen Bauern stehen muss. Dann ist der Bauer blockiert, und dein König macht einen Schritt. Wiederhole das, bis König und Dame zusammen den Bauern gewinnen oder matt setzen. Die Dame zwingt, der König läuft."),
  [("Can the pawn move now?", "Kann der Bauer jetzt ziehen?", "No, its king is in the way.", "Nein, sein König steht im Weg."), ("Which white piece does not help yet?", "Welche weisse Figur hilft noch nicht?", "The king on h8.", "Der König h8.")],
  [("Use the free move well.", "Nutze den freien Zug gut.", "h8 d1")],
  ("Pawn blocked? One king step closer.", "Bauer blockiert? Ein Königsschritt näher."),
  fen="7K/8/8/8/8/4Q3/3p4/3k4 w - - 0 1", act="plan")

X("e5-queen-which-files", "queen-endings", 2, ("Not every pawn is equal", "Nicht jeder Bauer ist gleich"),
  ("White to move. Against this b-pawn the queen wins, even with the king far away. On which files would a pawn one step from promotion save Black?", "Weiss am Zug. Gegen diesen b-Bauern gewinnt die Dame, auch wenn der König weit weg ist. Auf welchen Linien würde ein Bauer einen Schritt vor der Umwandlung Schwarz retten?"),
  choice(("de", "On the d- and e-file, in the centre", "Auf der d- und e-Linie, im Zentrum", False, "There the queen wins with the same method as here.", "Dort gewinnt die Dame mit derselben Methode wie hier."),
         ("acfh", "On the a-, c-, f- and h-file", "Auf der a-, c-, f- und h-Linie", True, "Right: there Black has a stalemate trick.", "Richtig: Dort hat Schwarz einen Patt-Trick."),
         ("none", "On none: a queen always wins against a pawn", "Auf keiner: Eine Dame gewinnt immer gegen einen Bauern", False, "Almost always. Think of a king in the corner without a move.", "Fast immer. Denk an einen König in der Ecke ohne Zug.")),
  ("Against b-, d-, e- and g-pawns the queen forces the king in front of its pawn, and White's king comes closer. With an a- or h-pawn the king goes into the corner, and White has no free move, because it would be stalemate. With a c- or f-pawn the king leaves the pawn and goes to the corner, and taking the pawn is stalemate. If White's king is already near, White often wins in those cases, too.",
   "Gegen b-, d-, e- und g-Bauern zwingt die Dame den König vor seinen Bauern, und der weisse König kommt näher. Beim a- oder h-Bauern geht der König in die Ecke, und Weiss hat keinen freien Zug, weil es sonst patt wäre. Beim c- oder f-Bauern verlässt der König den Bauern und geht in die Ecke, und das Schlagen des Bauern ist patt. Steht der weisse König schon nahe, gewinnt Weiss oft auch dort."),
  [("When does White get time for a king move?", "Wann bekommt Weiss Zeit für einen Königszug?", "When Black's king stands in front of its pawn.", "Wenn der schwarze König vor dem eigenen Bauern steht."), ("What if this king has no square left?", "Und wenn dieser König kein Feld mehr hat?", "Then a quiet move is stalemate.", "Dann ist ein ruhiger Zug patt.")],
  [("Where is the corner close?", "Wo ist die Ecke nahe?", "a1 h1")],
  ("Queen against a pawn on the 7th: careful with a, c, f and h.", "Dame gegen einen Bauern auf der siebten: Vorsicht bei a, c, f und h."),
  fen="6K1/8/8/8/8/3Q4/1p6/2k5 w - - 0 1")

X("e5-queen-gain-time", "queen-endings", 3, ("Stop the pawn with force", "Den Bauern mit Zwang stoppen"),
  ("White to move. The d-pawn wants to promote next. What does your queen do?", "Weiss am Zug. Der d-Bauer will im nächsten Zug umwandeln. Was macht deine Dame?"),
  choice(("qe3", "Qe3+, forcing the king in front of its pawn", "De3+, den König vor den eigenen Bauern zwingen", True, "Right: after ...Kd1 the pawn is blocked, and your king gets a move.", "Richtig: Nach ...Kd1 ist der Bauer blockiert, und dein König bekommt einen Zug.", "Qe3+"),
         ("qc2", "Qc2, attacking the pawn", "Dc2, den Bauern angreifen", False, "...d1=Q comes, and it is a draw.", "...d1=D kommt, und es ist remis.", "Qc2"),
         ("kg7", "Kg7, bringing the king at once", "Kg7, sofort den König bringen", False, "Too early: ...d1=Q.", "Zu früh: ...d1=D.", "Kg7")),
  ("Qe3+! leaves the king two choices: ...Kd1 blocks its own pawn, and ...Kf1 loses it to Qxd2. After ...Kd1 White's king takes a step, and the checks begin again. A queen that only attacks the pawn is too slow. She must give check or pin the pawn, and use each check to improve.",
   "De3+! lässt dem König zwei Möglichkeiten: ...Kd1 blockiert den eigenen Bauern, und ...Kf1 verliert ihn wegen Dxd2. Nach ...Kd1 macht der weisse König einen Schritt, und die Schachs beginnen von vorn. Eine Dame, die den Bauern nur angreift, ist zu langsam. Sie muss Schach geben oder den Bauern fesseln und mit jedem Schach etwas verbessern."),
  [("Which moves does Black have no answer to except with the king?", "Auf welche Züge kann Schwarz nur mit dem König antworten?", "Checks.", "Auf Schachs."), ("Where do you want to see Black's king?", "Wo möchtest du den schwarzen König sehen?", "In front of its pawn, on d1.", "Vor seinem Bauern, auf d1.")],
  [("Drive the king to the promotion square.", "Treib den König auf das Umwandlungsfeld.", "d1 d2")],
  ("Check until the king blocks its own pawn.", "Gib Schach, bis der König den eigenen Bauern blockiert."),
  fen="7K/8/8/8/8/3Q4/3p4/4k3 w - - 0 1")

X("e5-queen-corner-trick", "queen-endings", 3, ("Leave the pawn alone", "Lass den Bauern stehen"),
  ("Black to move. The queen gives check, and White's king is coming closer. Only one move holds the draw.", "Schwarz am Zug. Die Dame gibt Schach, und der weisse König kommt näher. Nur ein Zug hält remis."),
  moves("Ka1"),
  ("...Ka1! leaves the pawn to the queen, and Qxc2 is stalemate. After other checks Black goes back to b1 or b2, and White's king never gets time to help. The natural ...Kc1? blocks the pawn, and White's king uses the free move: Kd4 wins. With a c- or f-pawn the corner is your best friend.",
   "...Ka1! überlässt den Bauern der Dame, und Dxc2 ist patt. Nach anderen Schachs geht Schwarz nach b1 oder b2 zurück, und der weisse König bekommt nie Zeit zum Helfen. Das natürliche ...Kc1? blockiert den Bauern, und der weisse König nutzt den freien Zug: Kd4 gewinnt. Mit einem c- oder f-Bauern ist die Ecke dein bester Freund."),
  [("What happens if White takes c2 while your king is in the corner?", "Was passiert, wenn Weiss c2 schlägt, während dein König in der Ecke steht?", "Your king has no move: stalemate.", "Dein König hat keinen Zug: Patt."), ("What does ...Kc1 give White?", "Was gibt ...Kc1 dem Gegner?", "A free move for the king.", "Einen freien Zug für den König.")],
  [("Do not stay with the pawn just to hold it.", "Bleib nicht beim Bauern stehen, um ihn zu halten.", "c2", "b3c2")],
  ("c- or f-pawn: into the corner, stalemate saves you.", "c- oder f-Bauer: in die Ecke, das Patt rettet dich."),
  fen="8/8/8/2K5/8/1Q6/2p5/1k6 b - - 0 1",
  fb=[("Kc1", "It protects the pawn but blocks it. White's king comes closer and wins.", "Das deckt den Bauern, blockiert ihn aber. Der weisse König kommt näher und gewinnt.")])

X("e5-queen-near-king", "queen-endings", 3, ("A near king changes everything", "Ein naher König ändert alles"),
  ("White to move. An a-pawn on the 7th row is usually a draw. But your king is close. Which move wins, although Black promotes?", "Weiss am Zug. Ein a-Bauer auf der siebten Reihe ist meistens remis. Aber dein König ist nahe. Welcher Zug gewinnt, obwohl Schwarz umwandelt?"),
  choice(("kb3", "Kb3: let the pawn promote and threaten mate", "Kb3: den Bauern umwandeln lassen und matt drohen", True, "Right: after ...a1=Q Qg1 is mate.", "Richtig: Nach ...a1=D ist Dg1 matt.", "Kb3"),
         ("kc3", "Kc3: one step closer", "Kc3: einen Schritt näher", False, "...a1=Q comes with check, and the win is gone.", "...a1=D kommt mit Schach, und der Gewinn ist weg.", "Kc3"),
         ("kd4", "Kd4: keep some distance", "Kd4: etwas Abstand halten", False, "...a1=Q comes with check on the long diagonal.", "...a1=D kommt mit Schach auf der langen Diagonale.", "Kd4")),
  ("Kb3! takes a2, b2 and c2 from Black's king. If the pawn becomes a queen, Qg1 is mate. The best try is a knight with check, ...a1=N+, but after Kc3 White wins easily. From c3 or d4 the king would be checked by the new queen. When your king is near, do not stop the pawn: build a mating net.",
   "Kb3! nimmt dem schwarzen König a2, b2 und c2. Wird der Bauer zur Dame, ist Dg1 matt. Der beste Versuch ist ein Springer mit Schach, ...a1=S+, aber nach Kc3 gewinnt Weiss leicht. Auf c3 oder d4 stünde der König im Schach der neuen Dame. Ist dein König nahe, stopp den Bauern nicht: Bau ein Mattnetz."),
  [("Which squares does Black's king have after Kb3 a1=Q?", "Welche Felder hat der schwarze König nach Kb3 a1=D?", "Only c1, on the first row.", "Nur c1, auf der ersten Reihe."), ("Which lines will the new queen see from a1?", "Welche Linien sieht die neue Dame von a1?", "The a-file and the long diagonal.", "Die a-Linie und die lange Diagonale.")],
  [("Stay off the diagonal a1-h8.", "Bleib von der Diagonale a1-h8 weg.", "a1 c3 d4", "a1h8")],
  ("King near: allow the promotion and give mate.", "König nahe: Lass die Umwandlung zu und setz matt."),
  fen="8/8/8/8/2K5/6Q1/p7/1k6 w - - 0 1")

X("e5-queen-support", "queen-endings", 3, ("Do not run too early", "Nicht zu früh laufen"),
  ("White to move. The a-pawn is two steps from promotion, and Black's queen attacks it from behind. What now?", "Weiss am Zug. Der a-Bauer ist zwei Schritte vor der Umwandlung, und die schwarze Dame greift ihn von hinten an. Was nun?"),
  choice(("a7", "a7: one step closer", "a7: einen Schritt näher", False, "...Qxa7: the queen reaches a7, and nobody protects the pawn.", "...Dxa7: Die Dame erreicht a7, und niemand deckt den Bauern.", "a7"),
         ("kh2", "Kh2: first bring the king to safety", "Kh2: zuerst den König in Sicherheit bringen", False, "A good idea one move later. Now ...Qxa6 takes the pawn.", "Eine gute Idee, aber einen Zug später. Jetzt schlägt ...Dxa6 den Bauern.", "Kh2"),
         ("qd6", "Qd6: protect the pawn from the side", "Dd6: den Bauern von der Seite decken", True, "Right: from the centre the queen protects and controls b8.", "Richtig: Aus dem Zentrum deckt die Dame und kontrolliert b8.", "Qd6")),
  ("Qd6! protects a6 along the row and stays active in the centre. Next come the king's safety and a well-supported a7. One extra pawn can be worth more than several in queen endgames, if it is far advanced, because the queen alone can escort it. But it must be protected at every step.",
   "Dd6! deckt a6 entlang der Reihe und bleibt aktiv im Zentrum. Als Nächstes kommen die Königssicherheit und ein gut gestütztes a7. Ein weit vorgerückter Freibauer kann im Damenendspiel mehr wert sein als mehrere andere Bauern, weil die Dame allein ihn begleiten kann. Aber er muss bei jedem Schritt gedeckt sein."),
  [("Which piece attacks a6?", "Welche Figur greift a6 an?", "Black's queen on the a-file.", "Die schwarze Dame auf der a-Linie."), ("Which central square protects a6?", "Welches zentrale Feld deckt a6?", "One on the 6th row.", "Eines auf der sechsten Reihe.")],
  [("Protect along the row.", "Deck entlang der Reihe.", "a6 a2", "a2a6")],
  ("The queen escorts the pawn, step by step.", "Die Dame begleitet den Bauern, Schritt für Schritt."),
  fen="6k1/5pp1/P6p/8/8/7P/q4PP1/3Q2K1 w - - 0 1")

X("e5-queen-perpetual", "queen-endings", 3, ("Behind, but not lost", "Im Rückstand, aber nicht verloren"),
  ("White to move. Black has an extra rook. How do you save the game? (2 moves)", "Weiss am Zug. Schwarz hat einen Turm mehr. Wie rettest du die Partie? (2 Züge)"),
  moves("Qe8+ Kh7 Qe4+"),
  ("Qe8+ Kh7 Qe4+! and the checks do not end: after ...Kg8 Qe8+ comes again, and after ...g6 White continues on e7. Black's king has no shelter, because rook and queen stand far away on the other wing. Perpetual check is the most important rescue in queen endgames. A lone queen near an open king is enough.",
   "De8+ Kh7 De4+! und die Schachs hören nicht auf: Nach ...Kg8 kommt wieder De8+, und nach ...g6 geht es auf e7 weiter. Der schwarze König hat keinen Schutz, weil Turm und Dame weit weg auf dem anderen Flügel stehen. Dauerschach ist die wichtigste Rettung im Damenendspiel. Eine einzige Dame bei einem offenen König genügt."),
  [("Can you win material without losing at once?", "Kannst du Material gewinnen, ohne sofort zu verlieren?", "No: c2 is protected, and Black threatens f2.", "Nein: c2 ist gedeckt, und Schwarz droht f2."), ("Which two squares can your queen use for checks?", "Welche zwei Felder kann deine Dame für Schachs nutzen?", "One on the last row, one on the diagonal to h7.", "Eines auf der letzten Reihe, eines auf der Diagonale nach h7.")],
  [("Do not let the king breathe.", "Lass den König nicht zu Atem kommen.", "h8 h7", "e8h8 e4h7")],
  ("Lost position, open king: look for perpetual check.", "Verlorene Stellung, offener König: Such das Dauerschach."),
  fen="7k/pp4p1/6Qp/8/8/1P5P/q1r2PPK/8 w - - 0 1",
  fb=[("Qxc2", "The rook is protected by the queen on a2: ...Qxc2.", "Der Turm ist von der Dame a2 gedeckt: ...Dxc2.")],
  prompts=[("The king has gone up. Which check brings it back?", "Der König ist hinaufgegangen. Welches Schach holt ihn zurück?")])

X("e5-cp-queen-defence", "queen-endings", 2, ("Mate is threatened", "Es droht Matt"),
  ("Black to move. White threatens mate next to your king. You cannot defend. What can you do?", "Schwarz am Zug. Weiss droht matt neben deinem König. Verteidigen kannst du nicht. Was kannst du tun?"),
  moves("Qf1+", "Qh1+", "Qh5+"),
  ("Give check, and do not stop: ...Qf1+ Kh2 Qf2+, ...Qh5+ or ...Qh1+ Kg4 Qxh6 all hold the draw. A quiet move loses at once to mate on g7 or f8. As long as your queen gives checks, the threat against your king does not count.",
   "Gib Schach und hör nicht auf: ...Df1+ Kh2 Df2+, ...Dh5+ oder ...Dh1+ Kg4 Dxh6 halten alle remis. Ein ruhiger Zug verliert sofort durch Matt auf g7 oder f8. Solange deine Dame Schach gibt, zählt die Drohung gegen deinen König nicht."),
  [("What does White threaten?", "Was droht Weiss?", "Mate on g7 or f8.", "Matt auf g7 oder f8."), ("Which moves must White answer?", "Auf welche Züge muss Weiss antworten?", "Your checks.", "Auf deine Schachs.")],
  [("White's king is open, too.", "Auch der weisse König steht offen.", "h3")],
  ("No defence? Then check, and check again.", "Keine Verteidigung? Dann Schach, und noch einmal Schach."),
  fen="7k/4Q2p/7P/8/8/6PK/8/3q4 b - - 0 1",
  fb=[("Qg4+", "A check, but White's king simply takes the queen.", "Ein Schach, aber der weisse König schlägt einfach die Dame.")], checkpoint=True)

X("e5-cp-queen-order", "queen-endings", 3, ("The pawn is ready. Are you?", "Der Bauer ist bereit. Du auch?"),
  ("White to move. The b-pawn can promote. Look at your king first.", "Weiss am Zug. Der b-Bauer kann umwandeln. Schau zuerst auf deinen König."),
  choice(("b8", "b8=Q: a second queen", "b8=D: eine zweite Dame", False, "...Qxf2+ follows, and Black's checks never end: a draw with a queen more.", "Es folgt ...Dxf2+, und die schwarzen Schachs enden nie: remis mit einer Dame mehr.", "b8=Q"),
         ("qd4", "Qd4+: check first, and guard f2", "Dd4+: zuerst Schach geben und f2 decken", True, "Right: after ...Qf6 Qxf6+ Kxf6 the pawn promotes in peace.", "Richtig: Nach ...Df6 Dxf6+ Kxf6 wandelt der Bauer in Ruhe um.", "Qd4+"),
         ("qe1", "Qe1: protect f2", "De1: f2 decken", False, "...Qxb7, and your winning pawn is gone.", "...Dxb7, und dein Gewinnbauer ist weg.", "Qe1")),
  ("Qd4+! takes the checks away before the pawn moves. From d4 the queen also guards f2. After ...Qf6 White trades queens and promotes, after a king move b8=Q follows at once. b8=Q? allows ...Qxf2+ Kh1 Qf1+ Kh2 Qf2+ with perpetual check, although White has two queens. In queen endgames the opponent's last weapon is the perpetual check. Take it away first.",
   "Dd4+! nimmt die Schachs weg, bevor der Bauer zieht. Von d4 deckt die Dame auch f2. Nach ...Df6 tauscht Weiss die Damen und wandelt um, nach einem Königszug folgt sofort b8=D. b8=D? erlaubt ...Dxf2+ Kh1 Df1+ Kh2 Df2+ mit Dauerschach, obwohl Weiss zwei Damen hat. Die letzte Waffe des Gegners im Damenendspiel ist das Dauerschach. Nimm sie ihm zuerst weg."),
  [("Which black move is dangerous after b8=Q?", "Welcher schwarze Zug ist nach b8=D gefährlich?", "...Qxf2+.", "...Dxf2+."), ("Which check also guards f2?", "Welches Schach deckt gleichzeitig f2?", "One on the long diagonal.", "Eines auf der langen Diagonale.")],
  [("First take away the checks.", "Nimm zuerst die Schachs weg.", "f2 g7")],
  ("Before you promote, stop the perpetual check.", "Verhindere vor der Umwandlung das Dauerschach."),
  fen="8/1P3pk1/6p1/7p/1Q5P/5qP1/5P1K/8 w - - 0 1", checkpoint=True)

# ================= Practical endgame technique =================
X("e5-tech-trade-pieces", "technique", 1, ("One pawn more: what to trade?", "Ein Bauer mehr: Was tauschen?"),
  ("White to move. You have an extra pawn. Black offers a trade of rooks. What do you do?", "Weiss am Zug. Du hast einen Bauern mehr. Schwarz bietet einen Turmtausch an. Was machst du?"),
  choice(("trade", "Rxd8+: trade the rooks", "Txd8+: die Türme tauschen", True, "Right: a pawn ending with an extra pawn is the easiest to win.", "Richtig: Ein Bauernendspiel mit Mehrbauer ist am leichtesten zu gewinnen.", "Rxd8+"),
         ("keep", "Rb1: keep the rooks and protect b2", "Tb1: die Türme behalten und b2 decken", False, "Now Black's rook gets active on d2, and the extra pawn hardly counts.", "Jetzt wird der schwarze Turm auf d2 aktiv, und der Mehrbauer zählt kaum noch.", "Rb1"),
         ("king", "Kf1: bring the king first", "Kf1: zuerst den König bringen", False, "Your rook is attacked and not protected: ...Rxd1+.", "Dein Turm ist angegriffen und nicht gedeckt: ...Txd1+.", "Kf1")),
  ("With more material trade pieces, not pawns. After Rxd8+ Kxd8 Black has no counterplay, White's king goes to the centre, and the majority on the queenside makes a passed pawn. With rooks on the board Black's activity could make up for the pawn. The side with less does the opposite: it keeps pieces and trades pawns.",
   "Hast du mehr Material, tausche Figuren, nicht Bauern. Nach Txd8+ Kxd8 hat Schwarz kein Gegenspiel, der weisse König geht ins Zentrum, und die Mehrheit am Damenflügel bildet einen Freibauern. Mit Türmen auf dem Brett könnte die schwarze Aktivität den Bauern ausgleichen. Wer weniger hat, macht das Gegenteil: Er behält Figuren und tauscht Bauern."),
  [("On which wing do you have more pawns?", "Auf welchem Flügel hast du mehr Bauern?", "On the queenside: three against two.", "Am Damenflügel: drei gegen zwei."), ("What could Black's rook do if it stays?", "Was könnte der schwarze Turm tun, wenn er bleibt?", "Go to the 2nd row and attack pawns.", "Auf die zweite Reihe gehen und Bauern angreifen.")],
  [("Fewer pieces, fewer surprises.", "Weniger Figuren, weniger Überraschungen.", "d1 d8")],
  ("Ahead: trade pieces. Behind: trade pawns.", "Im Vorteil: Figuren tauschen. Im Nachteil: Bauern tauschen."),
  fen="3rk3/pp3ppp/8/8/8/2P5/PP3PPP/3R2K1 w - - 0 1")

X("e5-tech-into-pawn-ending", "technique", 2, ("Calculate before you trade", "Rechne vor dem Tausch"),
  ("White to move. The pawns are level. Should you trade rooks or avoid it? Look at the a-pawn.", "Weiss am Zug. Die Bauernzahl ist gleich. Sollst du die Türme tauschen oder nicht? Schau auf den a-Bauern."),
  moves("Rxd5"),
  ("Rxd5! exd5 a5, and Black's king on g8 is outside the square of the a-pawn: it promotes. After Ra2 Black's rook goes to a5 and blocks the pawn, and there is no win. A trade changes the whole game, because a rook that could stop a pawn disappears. Before every trade in the endgame, imagine the pawn ending that follows.",
   "Txd5! exd5 a5, und der schwarze König auf g8 steht ausserhalb des Quadrats des a-Bauern: Er wandelt um. Nach Ta2 geht der schwarze Turm nach a5 und blockiert den Bauern, und es gibt keinen Gewinn. Ein Tausch verändert das ganze Spiel, weil ein Turm verschwindet, der einen Bauern stoppen könnte. Stell dir vor jedem Tausch im Endspiel das Bauernendspiel danach vor."),
  [("Who could stop your a-pawn without rooks?", "Wer könnte deinen a-Bauern ohne Türme stoppen?", "Only the king on g8.", "Nur der König g8."), ("Is it inside the square?", "Steht er im Quadrat?", "No, it is too far away.", "Nein, er ist zu weit weg.")],
  [("Take the rooks off in your head and count.", "Nimm die Türme im Kopf weg und zähle.", "a4 a8 g8")],
  ("Before a trade: imagine the pawn ending.", "Vor einem Tausch: Stell dir das Bauernendspiel vor."),
  fen="6k1/5pp1/4p2p/3r4/P7/6P1/3R1P1P/6K1 w - - 0 1",
  fb=[("Ra2", "It protects the pawn, but ...Ra5 blocks it.", "Das deckt den Bauern, aber ...Ta5 blockiert ihn."), ("a5", "Your rook hangs: ...Rxd2.", "Dein Turm hängt: ...Txd2.")])

X("e5-tech-waiting-move", "technique", 3, ("A move that does nothing", "Ein Zug, der nichts tut"),
  ("White to move. The black king is shut in on the last row. If it were Black's turn, you would be close to mate. What is the fastest way?", "Weiss am Zug. Der schwarze König ist auf der letzten Reihe eingesperrt. Wäre Schwarz am Zug, wärst du nahe am Matt. Was ist der schnellste Weg?"),
  choice(("wait", "A quiet rook move along the 7th row, for example Rg7", "Ein ruhiger Turmzug auf der siebten Reihe, zum Beispiel Tg7", True, "Right: now Black must move, and every move helps you.", "Richtig: Jetzt muss Schwarz ziehen, und jeder Zug hilft dir."),
         ("check", "A check on h8", "Ein Schach auf h8", False, "It opens the prison: the king escapes to b7.", "Das öffnet das Gefängnis: Der König entkommt nach b7."),
         ("king", "Kc6, going closer", "Kc6, näher kommen", False, "Now the king slips away to d8 and on to e8.", "Jetzt schlüpft der König nach d8 und weiter nach e8.")),
  ("After Rg7 Black has two moves. On ...Kd8 Rg8 is mate, because the kings face each other. On ...Kb8 White plays Kc6 and drives the king into the corner, where mate follows soon. The other moves still win, but take longer. With king and rook you need such waiting moves: the wall stays, and the opponent has to walk into the net.",
   "Nach Tg7 hat Schwarz zwei Züge. Auf ...Kd8 ist Tg8 matt, weil sich die Könige gegenüberstehen. Auf ...Kb8 spielt Weiss Kc6 und treibt den König in die Ecke, wo bald matt folgt. Auch die anderen Züge gewinnen, dauern aber länger. Mit König und Turm brauchst du solche Wartezüge: Die Mauer bleibt, und der Gegner muss selbst ins Netz laufen."),
  [("Which row does the rook close?", "Welche Reihe sperrt der Turm?", "The 7th.", "Die siebte."), ("Where must Black's king stand for mate on the last row?", "Wo muss der schwarze König für ein Matt auf der letzten Reihe stehen?", "Opposite your king, on d8.", "Deinem König gegenüber, auf d8.")],
  [("Keep the wall and pass the move.", "Lass die Mauer stehen und gib den Zug ab.", "d8 d6", "h7a7")],
  ("Everything ready? Then make a waiting move.", "Alles bereit? Dann mach einen Wartezug."),
  fen="2k5/7R/3K4/8/8/8/8/8 w - - 0 1", act="plan")

X("e5-tech-stalemate-rescue", "technique", 3, ("Your king has no moves", "Dein König hat keine Züge"),
  ("Black to move. A rook against a queen, and mate is near. But your king cannot move at all. How do you use that?", "Schwarz am Zug. Ein Turm gegen eine Dame, und das Matt ist nahe. Aber dein König kann gar nicht ziehen. Wie nutzt du das?"),
  moves("Rf3+"),
  ("...Rf3+! Qxf3 is stalemate, because Black has no move left: the pawn on h7 is blocked, and the king has no square. If White's king steps aside, the rook takes the queen. When your king cannot move, your last mobile piece may be given away, best with check. And when you are winning, watch out for exactly this.",
   "...Tf3+! Dxf3 ist patt, weil Schwarz keinen Zug mehr hat: Der Bauer h7 ist blockiert, und der König hat kein Feld. Geht der weisse König zur Seite, schlägt der Turm die Dame. Kann dein König nicht ziehen, darfst du deine letzte bewegliche Figur hergeben, am besten mit Schach. Und wenn du auf Gewinn stehst, pass genau darauf auf."),
  [("Which black pieces can still move?", "Welche schwarzen Figuren können noch ziehen?", "Only the rook.", "Nur der Turm."), ("What if White had to take it?", "Was, wenn Weiss ihn schlagen müsste?", "Then Black has no move: a draw.", "Dann hat Schwarz keinen Zug: remis.")],
  [("Attack king and queen on the same line.", "Greif König und Dame auf derselben Linie an.", "f7 f2")],
  ("No king moves? Give away your last piece with check.", "Keine Königszüge? Gib deine letzte Figur mit Schach her."),
  fen="7k/5K1p/7P/8/8/4r3/5Q2/8 b - - 0 1")
