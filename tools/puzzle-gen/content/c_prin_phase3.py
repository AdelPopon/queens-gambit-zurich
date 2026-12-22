"""Learning Path, phase 3 (22.12.2026): new exercises for Principles and Plans, unit by unit.
Written by hand; positions from well-known openings, two historical games' ideas and small positions made
for one idea. Checked with Stockfish 16 (verify.py --module c_prin_phase3). Same helpers as c_tac_phase2."""
from c_tac_phase2 import X as _X, moves, choice, squares


def X(*a, **k):
    _X(*a, track="principles", since=3, **k)


# ================= Centre =================
X("p3-centre-pieces", "centre", 2, ("Fighting for the centre without pawns", "Ums Zentrum kämpfen ohne Bauern"),
  ("White has pawns on c4 and d4, Black none in the centre. How does Black fight for e4?", "Weiss hat Bauern auf c4 und d4, Schwarz keinen im Zentrum. Wie kämpft Schwarz um e4?"),
  choice(("pieces", "With pieces: the knight covers e4, and the bishop pins the other guard", "Mit Figuren: Der Springer deckt e4, und der Läufer fesselt den anderen Wächter", True, "Right: the knight on c3 is pinned, so e4 is hard for White.", "Richtig: Der Springer c3 ist gefesselt, darum ist e4 für Weiss schwierig."),
         ("late", "Not at all: Black is already too late", "Gar nicht: Schwarz ist schon zu spät", False, "Count who controls e4: Black's knight does, White's is pinned.", "Zähle, wer e4 kontrolliert: der schwarze Springer, der weisse ist gefesselt."),
         ("trade", "By trading queens as soon as possible", "Durch möglichst schnellen Damentausch", False, "That does not change who controls the centre.", "Das ändert nichts daran, wer das Zentrum kontrolliert.")),
  ("In the Nimzo-Indian Black controls e4 with the knight on f6 and the pin on c3. A pawn in the centre is one way to control it, pieces from a distance are another. Later ...d5 or ...c5 and ...d6 can still follow. What counts is control, not possession.",
   "In der Nimzoindischen Verteidigung kontrolliert Schwarz e4 mit dem Springer f6 und der Fesselung auf c3. Ein Bauer im Zentrum ist eine Möglichkeit, Figuren aus der Ferne sind eine andere. Später können ...d5 oder ...c5 und ...d6 immer noch folgen. Es zählt die Kontrolle, nicht der Besitz."),
  [("Which white pawn would like to move two squares next?", "Welcher weisse Bauer möchte als Nächstes zwei Felder ziehen?", "The e-pawn.", "Der e-Bauer."), ("Which two black pieces work against that?", "Welche zwei schwarzen Figuren arbeiten dagegen?", "The knight on f6 and the bishop on b4.", "Der Springer f6 und der Läufer b4.")],
  [("Look at e4: who can take there?", "Schau auf e4: Wer kann dort schlagen?", "e4")],
  ("You can control the centre with pieces, too.", "Du kannst das Zentrum auch mit Figuren kontrollieren."),
  line="d4 Nf6 c4 e6 Nc3 Bb4", opening=("Nimzo-Indian Defence", "Nimzoindische Verteidigung"))

X("p3-centre-tension", "centre", 3, ("Why did Black wait?", "Warum hat Schwarz gewartet?"),
  ("Black to move. For several moves Black could have taken on c4 and did not. Why is this the right moment?", "Schwarz am Zug. Mehrere Züge lang hätte Schwarz auf c4 schlagen können und tat es nicht. Warum ist jetzt der richtige Moment?"),
  choice(("tempo", "White's bishop has just moved: it must now move a second time to take back", "Der weisse Läufer hat gerade gezogen: Er muss zum Zurückschlagen noch einmal ziehen", True, "Right: Black gains a move.", "Richtig: Schwarz gewinnt einen Zug."),
         ("pawn", "Because the pawn on c4 is unprotected now", "Weil der Bauer c4 jetzt ungedeckt ist", False, "It is protected by the bishop on d3. The point is time.", "Er ist vom Läufer d3 gedeckt. Es geht um die Zeit."),
         ("must", "Because White threatens to win the d5 pawn", "Weil Weiss droht, den Bauern d5 zu gewinnen", False, "d5 is well protected. Black takes by choice, not by force.", "d5 ist gut gedeckt. Schwarz schlägt freiwillig, nicht gezwungen.")),
  ("As long as the bishop stood on f1, ...dxc4 Bxc4 would have developed it for free. After Bd3 the same capture costs White a move: ...dxc4 Bxc4. That is why both sides keep the tension in the Queen's Gambit and wait. Pawn tension is not a problem that must be solved at once. Solve it when it gains you something.",
   "Solange der Läufer auf f1 stand, hätte ...dxc4 Lxc4 ihn kostenlos entwickelt. Nach Ld3 kostet derselbe Schlagzug Weiss einen Zug: ...dxc4 Lxc4. Darum halten beide Seiten im Damengambit die Spannung und warten. Bauernspannung ist kein Problem, das man sofort lösen muss. Löse sie, wenn sie dir etwas einbringt."),
  [("What was White's last move?", "Was war der letzte weisse Zug?", "The bishop went to d3.", "Der Läufer ging nach d3."), ("What would have happened one move earlier?", "Was wäre einen Zug früher passiert?", "The bishop would have gone from f1 to c4 in one move.", "Der Läufer wäre in einem Zug von f1 nach c4 gekommen.")],
  [("Count bishop moves.", "Zähle die Läuferzüge.", "d3 c4")],
  ("Keep the tension until taking gains something.", "Halte die Spannung, bis das Schlagen etwas einbringt."),
  line="d4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3 Nbd7 Rc1 c6 Bd3", opening=("Queen's Gambit Declined", "Abgelehntes Damengambit"), act="plan")

X("p3-centre-flank", "centre", 3, ("The answer to an early pawn storm", "Die Antwort auf einen frühen Bauernsturm"),
  ("White to move. Black has not castled and already pushes ...g5. What is the best answer?", "Weiss am Zug. Schwarz hat noch nicht rochiert und spielt schon ...g5. Was ist die beste Antwort?"),
  choice(("d4", "d4, opening the centre", "d4, das Zentrum öffnen", True, "Right: Black's king is still there.", "Richtig: Der schwarze König steht noch dort.", "d4"),
         ("h3", "h3, stopping ...g4", "h3, um ...g4 zu verhindern", False, "It gives Black a target: ...g4 opens a file against your king.", "Das gibt Schwarz ein Ziel: ...g4 öffnet eine Linie gegen deinen König.", "h3"),
         ("g3", "g3, building a wall", "g3, eine Mauer bauen", False, "...g4 chases the knight, and the light squares are weak.", "...g4 vertreibt den Springer, und die hellen Felder sind schwach.", "g3")),
  ("d4! Black has spent two moves on the wing, and the king stands in the middle. In the open centre White's pieces are faster than Black's pawns. h3 or g3 play on the side where Black is strong. The rule is old and good: answer an attack on the wing with an attack in the centre, if the centre can be opened.",
   "d4! Schwarz hat zwei Züge am Flügel verbraucht, und der König steht in der Mitte. Im offenen Zentrum sind die weissen Figuren schneller als die schwarzen Bauern. h3 oder g3 spielen auf der Seite, auf der Schwarz stark ist. Die Regel ist alt und gut: Beantworte einen Flügelangriff mit einem Gegenschlag im Zentrum, wenn es sich öffnen lässt."),
  [("Which king is safer right now?", "Welcher König steht im Moment sicherer?", "White's.", "Der weisse."), ("Where do White's pieces look?", "Wohin schauen die weissen Figuren?", "Towards the centre and f7.", "Ins Zentrum und nach f7.")],
  [("Play where your opponent is weak, not where he is strong.", "Spiel dort, wo dein Gegner schwach ist, nicht dort, wo er stark ist.", "e8")],
  ("Attack on the wing? Strike in the centre.", "Angriff am Flügel? Schlag im Zentrum zu."),
  line="e4 e5 Nf3 Nc6 Bc4 Be7 O-O h6 d3 g5")

X("p3-centre-closed", "centre", 2, ("Bishops like it open", "Läufer mögen es offen"),
  ("White has two bishops, Black two knights. In which position are the bishops more useful?", "Weiss hat zwei Läufer, Schwarz zwei Springer. In welcher Stellung sind die Läufer nützlicher?"),
  choice(("open", "Here, without centre pawns", "Hier, ohne Zentrumsbauern", True, "Right: their diagonals are open.", "Richtig: Ihre Diagonalen sind offen."),
         ("closed", "In the second position, with the closed centre", "In der zweiten Stellung, mit dem geschlossenen Zentrum", False, "There pawns stand on their diagonals, and knights can jump.", "Dort stehen Bauern auf ihren Diagonalen, und Springer können springen."),
         ("same", "It makes no difference: three points are three points", "Es macht keinen Unterschied: Drei Punkte sind drei Punkte", False, "The value of a piece depends on the pawns around it.", "Der Wert einer Figur hängt von den Bauern um sie herum ab.")),
  ("In the open position both bishops look across the whole board. In the closed one White's own pawns block the bishop on d3, and the knights find strong squares while nothing happens quickly. So decide about pawn trades with your pieces in mind: with bishops open the game, with knights keep it closed.",
   "In der offenen Stellung schauen beide Läufer über das ganze Brett. In der geschlossenen blockieren die eigenen weissen Bauern den Läufer d3, und die Springer finden starke Felder, während nichts schnell geht. Entscheide darum über Bauerntausch mit Blick auf deine Figuren: Mit Läufern öffne das Spiel, mit Springern halte es geschlossen."),
  [("What stands on the diagonal of the bishop on d3 in each position?", "Was steht in jeder Stellung auf der Diagonale des Läufers d3?", "Nothing here; the pawn on e4 there.", "Hier nichts; dort der Bauer e4."), ("Which piece does not mind closed lines?", "Welcher Figur machen geschlossene Linien nichts aus?", "The knight.", "Dem Springer.")],
  [("Follow the diagonals.", "Folge den Diagonalen.", None, "d3h7 e3h6")],
  ("Bishops: open the centre. Knights: keep it closed.", "Läufer: Zentrum öffnen. Springer: geschlossen halten."),
  fen="r2q1rk1/ppp2ppp/3n1n2/8/8/3BB3/PPP2PPP/R2Q1RK1 w - - 0 1", act="compare",
  compare=("r2q1rk1/pp3ppp/3p1nn1/2pPp3/2P1P3/3BB3/PP3PPP/R2Q1RK1 w - - 0 1", "a closed centre", "ein geschlossenes Zentrum"))

# ================= Development =================
X("p3-dev-rooks", "development", 1, ("Who keeps the rooks apart?", "Wer trennt die Türme?"),
  ("White has castled and developed. One piece still stands between the two rooks. Tap it.", "Weiss hat rochiert und sich entwickelt. Eine Figur steht noch zwischen den beiden Türmen. Tippe sie an."),
  squares("one", "d1"),
  ("When the queen leaves the first row, for example to e2 or d2, the rooks protect each other and can go to the open files. Only then is your development complete. Connected rooks are the sign that the opening is over and a plan can begin.",
   "Wenn die Dame die erste Reihe verlässt, zum Beispiel nach e2 oder d2, decken sich die Türme und können auf die offenen Linien. Erst dann ist deine Entwicklung abgeschlossen. Verbundene Türme sind das Zeichen, dass die Eröffnung vorbei ist und ein Plan beginnen kann."),
  [("Which white pieces still stand on the first row?", "Welche weissen Figuren stehen noch auf der ersten Reihe?", "Both rooks, the king and one more.", "Beide Türme, der König und noch eine."), ("What can the rooks do when nothing stands between them?", "Was können die Türme, wenn nichts zwischen ihnen steht?", "Protect each other and change files.", "Sich decken und die Linie wechseln.")],
  [("Look between a1 and f1.", "Schau zwischen a1 und f1.", "a1 f1")],
  ("Development is complete when your rooks are connected.", "Die Entwicklung ist fertig, wenn die Türme verbunden sind."),
  fen="r2q1rk1/ppp2ppp/2nbbn2/3p4/3P4/2NBBN2/PPP2PPP/R2Q1RK1 w - - 0 1")

X("p3-dev-exception", "development", 2, ("The same piece twice: allowed here?", "Zweimal dieselbe Figur: hier erlaubt?"),
  ("White has moved the knight a second time before finishing development. Is that a mistake?", "Weiss hat den Springer ein zweites Mal gezogen, bevor die Entwicklung fertig ist. Ist das ein Fehler?"),
  choice(("ok", "No: it attacks f7 twice, and Black must react", "Nein: Es greift f7 zweimal an, und Schwarz muss reagieren", True, "Right: a move with a real threat costs no time.", "Richtig: Ein Zug mit echter Drohung kostet keine Zeit."),
         ("rule", "Yes: never move a piece twice in the opening", "Ja: Zieh in der Eröffnung nie zweimal mit derselben Figur", False, "A good rule has a reason: do not lose time. Here no time is lost.", "Eine gute Regel hat einen Grund: keine Zeit verlieren. Hier geht keine verloren."),
         ("win", "No: it wins by force", "Nein: Es gewinnt zwangsläufig", False, "Black has the good answer ...d5.", "Schwarz hat die gute Antwort ...d5.")),
  ("Ng5 creates a real threat against f7, where bishop and knight work together. Black's best is ...d5, and the game is open. The rule about moving pieces once protects you from losing time. If a move forces the opponent to answer, the reason for the rule disappears. Ask first: what does my opponent have to do now?",
   "Sg5 schafft eine echte Drohung gegen f7, wo Läufer und Springer zusammenarbeiten. Am besten spielt Schwarz ...d5, und die Partie ist offen. Die Regel, jede Figur nur einmal zu ziehen, schützt dich vor Zeitverlust. Zwingt ein Zug den Gegner zu einer Antwort, fällt der Grund für die Regel weg. Frag zuerst: Was muss mein Gegner jetzt tun?"),
  [("Which black pawn do two white pieces attack?", "Welchen schwarzen Bauern greifen zwei weisse Figuren an?", "f7.", "f7."), ("Can Black simply develop and ignore it?", "Kann Schwarz sich einfach entwickeln und das nicht beachten?", "No.", "Nein.")],
  [("Why does the rule exist?", "Warum gibt es die Regel?", "g5 c4")],
  ("Know the reason of a rule, then you know its exceptions.", "Kenne den Grund einer Regel, dann kennst du ihre Ausnahmen."),
  line="e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5", opening=("Two Knights Defence", "Zweispringerspiel im Nachzuge"))

X("p3-dev-punish-delay", "development", 2, ("Two small pawn moves too many", "Zwei kleine Bauernzüge zu viel"),
  ("White to move. Black has played ...a6 and ...h6 while you developed. How do you use the time you gained?", "Weiss am Zug. Schwarz hat ...a6 und ...h6 gespielt, während du dich entwickelt hast. Wie nutzt du die gewonnene Zeit?"),
  choice(("d4", "d4, opening the centre", "d4, das Zentrum öffnen", True, "Right: open lines help the side with more pieces in play.", "Richtig: Offene Linien helfen der Seite mit mehr Figuren im Spiel.", "d4"),
         ("d3", "d3, protecting e4", "d3, e4 decken", False, "Solid, but slow: Black catches up.", "Solide, aber langsam: Schwarz holt auf.", "d3"),
         ("bb3", "Bb3, protecting the bishop from ...b5", "Lb3, den Läufer vor ...b5 schützen", False, "You lose a move yourself, before Black has even attacked.", "Du verlierst selbst einen Zug, bevor Schwarz überhaupt angreift.", "Bb3")),
  ("d4! After ...exd4 or ...d6 the centre opens, and Black has only one piece in play. A lead in development is like money that loses its value: after a few quiet moves Black has caught up, and nothing is left. Useful question: if I wait two moves, will my advantage still be there?",
   "d4! Nach ...exd4 oder ...d6 öffnet sich das Zentrum, und Schwarz hat erst eine Figur im Spiel. Ein Entwicklungsvorsprung ist wie Geld, das an Wert verliert: Nach ein paar ruhigen Zügen hat Schwarz aufgeholt, und nichts bleibt übrig. Nützliche Frage: Wenn ich zwei Züge warte, ist mein Vorteil dann noch da?"),
  [("How many pieces has each side developed?", "Wie viele Figuren hat jede Seite entwickelt?", "White two and castled, Black one.", "Weiss zwei und rochiert, Schwarz eine."), ("Who profits when lines open?", "Wer profitiert, wenn Linien aufgehen?", "White.", "Weiss.")],
  [("Open the game while you are ahead in time.", "Öffne das Spiel, solange du Zeitvorsprung hast.", "e5")],
  ("Ahead in development: open the centre soon.", "Entwicklungsvorsprung: Öffne bald das Zentrum."),
  line="e4 e5 Nf3 Nc6 Bc4 a6 O-O h6")

X("p3-dev-hungry-queen", "development", 3, ("A pawn for how many moves?", "Ein Bauer für wie viele Züge?"),
  ("Black to move. The b2 pawn hangs. Compare what you win with what you lose.", "Schwarz am Zug. Der Bauer b2 hängt. Vergleiche, was du gewinnst und was du verlierst."),
  choice(("b2", "...Qxb2: a pawn is a pawn", "...Dxb2: Bauer ist Bauer", False, "Nxd5 threatens a fork on c7, and your queen stands alone.", "Sxd5 droht eine Gabel auf c7, und deine Dame steht allein.", "Qxb2"),
         ("nf6", "...Nf6: develop and protect d5", "...Sf6: entwickeln und d5 decken", True, "Right: first the pieces.", "Richtig: zuerst die Figuren.", "Nf6"),
         ("e6", "...e6: protect d5 and open the bishop's way", "...e6: d5 decken und dem Läufer den Weg öffnen", True, "Good, too: d5 is safe, and development goes on.", "Auch gut: d5 ist sicher, und die Entwicklung geht weiter.", "e6")),
  ("After ...Qxb2 Nxd5 White attacks c7 with knight and bishop, and Black's queen needs more moves to get home while all other pieces sleep. ...Nf6 or ...e6 protect d5 and develop. A useful rule of thumb: a pawn in the opening is worth about three moves. If winning it costs more, leave it.",
   "Nach ...Dxb2 Sxd5 greift Weiss c7 mit Springer und Läufer an, und die schwarze Dame braucht mehrere Züge nach Hause, während alle anderen Figuren schlafen. ...Sf6 oder ...e6 decken d5 und entwickeln. Eine nützliche Faustregel: Ein Bauer ist in der Eröffnung etwa drei Züge wert. Kostet er mehr, lass ihn stehen."),
  [("Which black pawn is attacked by the knight on c3?", "Welchen schwarzen Bauern greift der Springer c3 an?", "d5.", "d5."), ("Which square next to your king do knight and bishop reach?", "Welches Feld bei deinem König erreichen Springer und Läufer?", "c7.", "c7.")],
  [("Imagine White's knight on d5.", "Stell dir den weissen Springer auf d5 vor.", "d5 c7")],
  ("Count moves as well as pawns.", "Zähle Züge und nicht nur Bauern."),
  line="d4 d5 Bf4 c5 e3 Qb6 Nc3", opening=("London System", "London-System"), act="candidates")

# ================= King safety =================
X("p3-king-key-guard", "king", 1, ("The king's best friend", "Der beste Freund des Königs"),
  ("Black has castled behind a fianchetto. Tap the black piece that guards the dark squares around the king.", "Schwarz hat hinter einem Fianchetto rochiert. Tippe die schwarze Figur an, die die dunklen Felder um den König bewacht."),
  squares("one", "g7"),
  ("The pawn on g6 no longer protects the dark squares f6 and h6. The bishop on g7 fills the hole. White's queen on d2 and bishop on e3 want to play Bh6 and trade it. So Black should not give this bishop away lightly, and White is happy about the trade.",
   "Der Bauer auf g6 deckt die dunklen Felder f6 und h6 nicht mehr. Der Läufer g7 füllt das Loch. Die weisse Dame d2 und der Läufer e3 wollen mit Lh6 kommen und ihn tauschen. Schwarz sollte diesen Läufer darum nicht leicht hergeben, und Weiss freut sich über den Tausch."),
  [("Which squares does a pawn on g6 no longer protect?", "Welche Felder deckt ein Bauer auf g6 nicht mehr?", "f6 and h6.", "f6 und h6."), ("Which piece moves only on dark squares there?", "Welche Figur zieht dort nur auf dunklen Feldern?", "The bishop.", "Der Läufer.")],
  [("It stands directly in front of the king.", "Sie steht direkt vor dem König.", "g8")],
  ("After a fianchetto the bishop is the king's main guard.", "Nach einem Fianchetto ist der Läufer der wichtigste Wächter des Königs."),
  line="e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6 Be3 Bg7 f3 O-O Qd2 Nc6", opening=("Sicilian Dragon", "Sizilianisch, Drachenvariante"))

X("p3-king-holes", "king", 2, ("The bishop is gone", "Der Läufer ist weg"),
  ("Black's dark-squared bishop has been traded. Tap the two dark squares beside the king's pawns that no black pawn can protect any more.", "Der schwarzfeldrige Läufer von Schwarz ist getauscht. Tippe die zwei dunklen Felder neben den Bauern vor dem König an, die kein schwarzer Bauer mehr decken kann."),
  squares("all", "f6 h6"),
  ("f6 and h6 are holes: no black pawn can protect them. A white queen on h6 together with a knight on g5 or a pawn on f6 gives mate threats on g7 and h7. If your fianchetto bishop has been traded, keep the enemy queen away or trade her.",
   "f6 und h6 sind Löcher: Kein schwarzer Bauer kann sie decken. Eine weisse Dame auf h6 zusammen mit einem Springer auf g5 oder einem Bauern auf f6 droht Matt auf g7 und h7. Ist dein Fianchetto-Läufer getauscht, halte die gegnerische Dame fern oder tausche sie."),
  [("Which colour are the holes?", "Welche Farbe haben die Löcher?", "Dark.", "Dunkel."), ("Which white piece likes them most?", "Welche weisse Figur mag sie am liebsten?", "The queen.", "Die Dame.")],
  [("Left and right of the g-pawn.", "Links und rechts vom g-Bauern.", "g6")],
  ("Holes near the king last longer than threats.", "Löcher beim König bleiben länger als Drohungen."),
  fen="r1bq1rk1/pp3p1p/2n1p1p1/3p4/3P4/2PB1N2/P2Q1PPP/R4RK1 w - - 0 1")

X("p3-king-which-side", "king", 2, ("Short or long?", "Kurz oder lang?"),
  ("White to move. Both castlings are possible. Look at your pawns first. Where does the king belong?", "Weiss am Zug. Beide Rochaden sind möglich. Schau zuerst auf deine Bauern. Wohin gehört der König?"),
  choice(("long", "O-O-O: three healthy pawns in front of the king", "O-O-O: drei gesunde Bauern vor dem König", True, "Right: and the g-file is ready for your rooks.", "Richtig: Und die g-Linie wartet auf deine Türme.", "O-O-O"),
         ("short", "O-O: it is always the safer side", "O-O: Das ist immer die sicherere Seite", False, "The g-pawn is missing: the king would stand on an open file.", "Der g-Bauer fehlt: Der König stünde auf einer offenen Linie.", "O-O")),
  ("White's g-pawn has gone to f3, so the kingside is open. On the queenside a2, b2 and c2 stand where they should. After O-O-O the open g-file changes from a weakness into a weapon: the rooks can use it against Black's king. Castling is not a duty for one side. Compare the pawns, then choose.",
   "Der weisse g-Bauer ist nach f3 gegangen, darum ist der Königsflügel offen. Am Damenflügel stehen a2, b2 und c2, wo sie sollen. Nach O-O-O wird die offene g-Linie von der Schwäche zur Waffe: Die Türme können sie gegen den schwarzen König nutzen. Rochieren heisst nicht automatisch kurz rochieren. Vergleiche die Bauern, dann wähle."),
  [("Which pawn is missing on the kingside?", "Welcher Bauer fehlt am Königsflügel?", "The g-pawn.", "Der g-Bauer."), ("Who else could use the open file?", "Wer könnte die offene Linie noch nutzen?", "Your own rooks.", "Deine eigenen Türme.")],
  [("Compare a2-b2-c2 with f2-f3-h2.", "Vergleiche a2-b2-c2 mit f2-f3-h2.", "f3")],
  ("Castle to the side with healthy pawns.", "Rochiere dorthin, wo die Bauern gesund sind."),
  fen="r2qk2r/pppb1ppp/2np1n2/4p3/2B1P3/2NPBP2/PPPQ1P1P/R3K2R w KQkq - 0 1")

X("p3-king-calm", "king", 2, ("An attack or only a visit?", "Ein Angriff oder nur ein Besuch?"),
  ("Black to move. White's knight has gone to g5 and looks at h7 together with the bishop. How dangerous is it?", "Schwarz am Zug. Der weisse Springer ist nach g5 gegangen und schaut mit dem Läufer nach h7. Wie gefährlich ist das?"),
  choice(("calm", "Not dangerous: the knight on f6 covers h7 and h5, so Black can play in the centre", "Nicht gefährlich: Der Springer f6 deckt h7 und h5, darum kann Schwarz im Zentrum spielen", True, "Right: ...e5 or ...h6 are both fine.", "Richtig: ...e5 oder ...h6 sind beide gut."),
         ("g6", "Very dangerous: ...g6 is forced", "Sehr gefährlich: ...g6 ist erzwungen", False, "Nothing forces you, and the holes on f6 and h6 stay for ever.", "Nichts zwingt dich, und die Löcher auf f6 und h6 bleiben für immer."),
         ("king", "Black should run with the king at once", "Schwarz sollte sofort mit dem König weglaufen", False, "The king is safest behind three pawns and a knight.", "Hinter drei Bauern und einem Springer steht der König am sichersten.")),
  ("Count: bishop and knight attack h7, king and knight defend it. White's queen cannot reach h5, because the knight on f6 covers it, and the other white pieces are at home. An attack needs more attackers than defenders. If they are missing, do not weaken your own king out of fear: use the time in the centre.",
   "Zähle: Läufer und Springer greifen h7 an, König und Springer verteidigen es. Die weisse Dame kommt nicht nach h5, weil der Springer f6 das Feld deckt, und die übrigen weissen Figuren stehen zu Hause. Ein Angriff braucht mehr Angreifer als Verteidiger. Fehlen sie, schwäche deinen König nicht aus Angst: Nutze die Zeit im Zentrum."),
  [("Which white pieces take part in the attack?", "Welche weissen Figuren nehmen am Angriff teil?", "Only the bishop and the knight.", "Nur der Läufer und der Springer."), ("What does your knight on f6 do?", "Was leistet dein Springer f6?", "It covers h7 and h5.", "Er deckt h7 und h5.")],
  [("Count attackers and defenders of h7.", "Zähle Angreifer und Verteidiger von h7.", "h7 h5")],
  ("Before you defend, check whether there is an attack.", "Bevor du verteidigst, prüfe, ob es einen Angriff gibt."),
  fen="r1bq1rk1/ppp2ppp/2n1pn2/3p2N1/3P4/2PBP3/PP3PPP/RN1Q1RK1 b - - 0 1", act="assessment")

X("p3-king-keep-in", "king", 3, ("Keep the king in the centre", "Halte den König in der Mitte"),
  ("White to move. Black wants to castle next. Your dark-squared bishop has no opponent. How do you use it?", "Weiss am Zug. Schwarz will als Nächstes rochieren. Dein schwarzfeldriger Läufer hat keinen Gegenspieler. Wie nutzt du ihn?"),
  moves("Ba3"),
  ("Ba3! covers f8, so the king may not castle. Black's queen has to look for ways to drive the bishop away, and White gains time for Ne5 or c4. You do not always need a check or a capture: taking one square from the enemy king can be worth a pawn. Re1 is a sound move, but then Black castles and is safe.",
   "La3! deckt f8, darum darf der König nicht rochieren. Die schwarze Dame muss einen Weg suchen, den Läufer zu vertreiben, und Weiss gewinnt Zeit für Se5 oder c4. Du brauchst nicht immer ein Schach oder einen Schlagzug: Dem gegnerischen König ein Feld zu nehmen, kann einen Bauern wert sein. Te1 ist solide, aber dann rochiert Schwarz und steht sicher."),
  [("Which square must the king cross when it castles short?", "Über welches Feld muss der König bei der kurzen Rochade?", "f8.", "f8."), ("Which black bishop could stop you?", "Welcher schwarze Läufer könnte dich hindern?", "The dark-squared one, and it is gone.", "Der schwarzfeldrige, und der ist weg.")],
  [("Control f8 from far away.", "Beherrsche f8 von weitem.", "f8 c1")],
  ("Control the square the king must cross.", "Beherrsche das Feld, über das der König muss."),
  fen="rnbqk2r/pp3ppp/2p1pn2/3p4/3P4/2PBPN2/P1Q2PPP/R1B2RK1 w kq - 0 1", act="candidates",
  good=[("Re1", "Useful, but Black castles and is safe. Can you forbid castling?", "Nützlich, aber Schwarz rochiert und steht sicher. Kannst du die Rochade verbieten?")],
  why=("Why is Ba3 better than Re1?", "Warum ist La3 besser als Te1?",
       ("castle", "Black may not castle while the bishop covers f8.", "Schwarz darf nicht rochieren, solange der Läufer f8 deckt.", True),
       ("check", "It gives check.", "Es gibt Schach.", False, "No: it covers a square the king needs.", "Nein: Es deckt ein Feld, das der König braucht."),
       ("pawn", "It wins a pawn at once.", "Es gewinnt sofort einen Bauern.", False, "No: the gain is time.", "Nein: Der Gewinn ist Zeit.")))

X("p3-king-into-attack", "king", 3, ("Castling into the attack", "Rochade in den Angriff hinein"),
  ("Black to move. Usually you castle early. Here White's bishop on d3 and the e5 pawn wait. Which moves are good?", "Schwarz am Zug. Meist rochierst du früh. Hier warten der weisse Läufer d3 und der Bauer e5. Welche Züge sind gut?"),
  choice(("oo", "...O-O", "...O-O", False, "Bxh7+! and if ...Kxh7, then Ng5+ and the queen joins on h5.", "Lxh7+! und nach ...Kxh7 folgt Sg5+, und die Dame kommt nach h5.", "O-O"),
         ("be7", "...Be7, covering g5", "...Le7, g5 decken", True, "Good: the bishop guards g5, castling can follow later.", "Gut: Der Läufer bewacht g5, die Rochade kann später folgen.", "Be7"),
         ("nc6", "...Nc6, developing first", "...Sc6, zuerst entwickeln", True, "Good: it presses on d4 and keeps the king flexible.", "Gut: Es drückt auf d4 und lässt dem König die Wahl.", "Nc6")),
  ("The e5 pawn has driven the knight away from f6, so nothing protects h7 and h5 any more. After ...O-O the sacrifice on h7 works. First cover g5 or create counterplay on d4, and castle when the attack has lost its point. Castling is safety only if the pieces around the new place are there.",
   "Der Bauer e5 hat den Springer von f6 vertrieben, darum schützt nichts mehr h7 und h5. Nach ...O-O funktioniert das Opfer auf h7. Deck zuerst g5 oder schaff Gegenspiel auf d4, und rochiere, wenn der Angriff seine Kraft verloren hat. Die Rochade bringt nur Sicherheit, wenn am neuen Platz auch Verteidiger stehen."),
  [("Which piece usually protects h7, and where is it?", "Welche Figur deckt gewöhnlich h7, und wo steht sie?", "The knight from f6; it stands on d7.", "Der Springer von f6; er steht auf d7."), ("Which white pieces could reach g5 and h5?", "Welche weissen Figuren könnten g5 und h5 erreichen?", "Knight and queen.", "Springer und Dame.")],
  [("Play the sacrifice on h7 in your head.", "Spiel das Opfer auf h7 im Kopf durch.", "h7 g5 h5")],
  ("Before castling, check who waits for your king.", "Prüfe vor der Rochade, wer auf deinen König wartet."),
  fen="rnbqk2r/pp1n1ppp/4p3/3pP3/1b1P4/2NB1N2/PP3PPP/R1BQK2R b KQkq - 0 1", act="opponent")

X("p3-king-hook", "king", 3, ("How a pawn storm works", "Wie ein Bauernsturm funktioniert"),
  ("White to move. The kings stand on opposite wings. Which pawn opens a line against Black's king fastest?", "Weiss am Zug. Die Könige stehen auf verschiedenen Flügeln. Welcher Bauer öffnet am schnellsten eine Linie gegen den schwarzen König?"),
  choice(("h", "The h-pawn: h4-h5 meets the pawn on g6 and opens the rook's file", "Der h-Bauer: h4-h5 trifft auf den Bauern g6 und öffnet die Turmlinie", True, "Right: g6 is the hook.", "Richtig: g6 ist der Haken."),
         ("e", "The e-pawn: e5 at once", "Der e-Bauer: sofort e5", False, "The knight on e5 stands in the way.", "Der Springer e5 steht im Weg."),
         ("a", "The a-pawn, to keep Black busy", "Der a-Bauer, um Schwarz zu beschäftigen", False, "That weakens your own king.", "Das schwächt deinen eigenen König.")),
  ("The pawn on g6 is a hook: when your h-pawn reaches h5, it can take there, and the h-file opens for your rook. The bishop on e3 will trade the guard on g7 with Bh6. White's own pawns a2, b2, c2 stay at home. Before a storm ask three things: where is the hook, which file opens, and is my own king safe enough?",
   "Der Bauer g6 ist ein Haken: Erreicht dein h-Bauer h5, kann er dort schlagen, und die h-Linie öffnet sich für deinen Turm. Der Läufer e3 tauscht mit Lh6 den Wächter auf g7. Die eigenen Bauern a2, b2, c2 bleiben zu Hause. Frag vor einem Sturm dreierlei: Wo ist der Haken, welche Linie öffnet sich, und steht mein eigener König sicher genug?"),
  [("Which black pawn has moved in front of the king?", "Welcher schwarze Bauer hat vor dem König gezogen?", "The g-pawn.", "Der g-Bauer."), ("Which of your rooks already stands behind the right pawn?", "Welcher deiner Türme steht schon hinter dem richtigen Bauern?", "The one on h1.", "Der auf h1.")],
  [("Find the contact point.", "Finde den Berührungspunkt.", "g6")],
  ("A moved pawn in front of the king is a hook for your storm.", "Ein vorgerückter Bauer vor dem König ist ein Haken für deinen Sturm."),
  line="e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6 Be3 Bg7 f3 O-O Qd2 Nc6 Bc4 Bd7 O-O-O Rc8 Bb3 Ne5", opening=("Sicilian Dragon", "Sizilianisch, Drachenvariante"), act="plan")

X("p3-king-open-him", "king", 4, ("The king that stayed at home", "Der König, der zu Hause blieb"),
  ("White to move. Black's king cannot castle quickly, and ...b5 attacks your bishop. How do you keep the initiative?", "Weiss am Zug. Der schwarze König kann nicht schnell rochieren, und ...b5 greift deinen Läufer an. Wie behältst du die Initiative?"),
  moves("Nxb5"),
  ("Nxb5! cxb5 Bxb5+ gives a knight for two pawns, and every white move after that comes with a threat: castling long brings the rook to the d-file with a double attack on d7. A retreat like Be2 is possible, but Black finishes development. When the enemy king is stuck in the centre, time is worth more than material.",
   "Sxb5! cxb5 Lxb5+ gibt einen Springer für zwei Bauern, und danach kommt jeder weisse Zug mit einer Drohung: Die lange Rochade bringt den Turm auf die d-Linie mit doppeltem Druck auf d7. Ein Rückzug wie Le2 ist möglich, aber Schwarz entwickelt sich fertig. Steckt der gegnerische König in der Mitte fest, ist Zeit mehr wert als Material."),
  [("Which black pieces are still on their first squares?", "Welche schwarzen Figuren stehen noch auf ihrem Anfangsfeld?", "Knight b8, bishop f8 and both rooks.", "Springer b8, Läufer f8 und beide Türme."), ("Which line to the king opens if pawns are traded on b5?", "Welche Linie zum König öffnet sich, wenn auf b5 getauscht wird?", "The diagonal b5-e8.", "Die Diagonale b5-e8.")],
  [("Give material for time.", "Gib Material für Zeit.", "b5", "b5e8")],
  ("King in the centre: spend material to gain time.", "König in der Mitte: Gib Material, um Zeit zu gewinnen."),
  line="e4 e5 Nf3 d6 d4 Bg4 dxe5 Bxf3 Qxf3 dxe5 Bc4 Nf6 Qb3 Qe7 Nc3 c6 Bg5 b5", act="game",
  game={"white": "Paul Morphy", "black": "Duke Karl of Brunswick and Count Isouard", "year": 1858, "event": "Paris"},
  cont="Nxb5 cxb5 Bxb5+ Nbd7 O-O-O Rd8 Rxd7 Rxd7 Rd1",
  fb=[("Be2", "Your bishop is safe, but Black gets ...Nbd7 and breathes again.", "Dein Läufer ist sicher, aber Schwarz kommt zu ...Sbd7 und atmet auf."), ("Bxf6", "You trade one of your attackers, and Black's king gets time. Which move opens lines instead?", "Du tauschst einen deiner Angreifer, und der schwarze König bekommt Zeit. Welcher Zug öffnet stattdessen Linien?")])

# ================= Active pieces =================
X("p3-act-seventh", "activity", 1, ("The rook's favourite row", "Die Lieblingsreihe des Turms"),
  ("White to move. The c-file is open. Tap the square where your rook attacks b7 and ties down Black's pieces.", "Weiss am Zug. Die c-Linie ist offen. Tippe das Feld an, von dem dein Turm b7 angreift und die schwarzen Figuren bindet."),
  squares("one", "c7"),
  ("On the 7th row the rook attacks the pawns from the side, where no pawn can protect them, and Black's rook is tied to their defence. Your own king has air thanks to h3, so a check on d1 is harmless. An open file is not a goal in itself: it is the road to the 7th row.",
   "Auf der siebten Reihe greift der Turm die Bauern von der Seite an, wo kein Bauer sie decken kann, und bindet den schwarzen Turm an ihre Verteidigung. Dein eigener König hat dank h3 Luft, darum ist ein Schach auf d1 harmlos. Eine offene Linie ist kein Selbstzweck: Sie ist der Weg zur siebten Reihe."),
  [("How far can the rook on c1 go?", "Wie weit kommt der Turm c1?", "Along the whole c-file.", "Die ganze c-Linie entlang."), ("On which row do most black pawns stand?", "Auf welcher Reihe stehen die meisten schwarzen Bauern?", "On the 7th.", "Auf der siebten.")],
  [("Next to the pawns.", "Neben die Bauern.", "b7")],
  ("Open file, then 7th row: that is the rook's road.", "Offene Linie, dann siebte Reihe: Das ist der Weg des Turms."),
  fen="3r2k1/pp3pp1/7p/8/8/1P5P/P4PP1/2R3K1 w - - 0 1")

X("p3-act-bad-for-good", "activity", 3, ("Trade your worst piece", "Tausche deine schlechteste Figur"),
  ("Black to move. Your light-squared bishop stands behind its own pawns. White's bishop on d3 is strong. Find the simple solution.", "Schwarz am Zug. Dein weissfeldriger Läufer steht hinter den eigenen Bauern. Der weisse Läufer d3 ist stark. Finde die einfache Lösung."),
  moves("Ba6"),
  ("...Ba6! offers to trade Black's worst minor piece for White's best attacker. After Bxa6 Nxa6 Black has no bad bishop any more, and White's attack on the kingside loses its leader. ...Be7 is a normal move, but Black keeps the problem. Before a trade ask: which piece leaves the board on each side? Here only one side is happy.",
   "...La6! bietet den Tausch der schlechtesten schwarzen Leichtfigur gegen den besten weissen Angreifer an. Nach Lxa6 Sxa6 hat Schwarz keinen schlechten Läufer mehr, und dem weissen Angriff am Königsflügel fehlt der Anführer. ...Le7 ist ein normaler Zug, aber das Problem bleibt. Frag vor einem Tausch: Welche Figur verschwindet auf jeder Seite? Hier freut sich nur eine."),
  [("Which colour are your pawns on d5 and e6 on?", "Auf welcher Feldfarbe stehen deine Bauern d5 und e6?", "Light squares, like your bishop.", "Auf hellen Feldern, wie dein Läufer."), ("Which diagonal is open for this bishop?", "Welche Diagonale ist für diesen Läufer offen?", "c8-a6.", "c8-a6.")],
  [("Meet the strong bishop on its diagonal.", "Stell dich dem starken Läufer auf seiner Diagonale entgegen.", "d3", "a6d3")],
  ("Good trade: your worst piece for their best.", "Guter Tausch: deine schlechteste Figur gegen ihre beste."),
  line="e4 e6 d4 d5 e5 c5 c3 Ne7 Nf3 Nec6 Bd3 b6 O-O", opening=("French Defence, Advance Variation", "Französisch, Vorstossvariante"), act="plan",
  good=[("Be7", "Development, but your bishop on c8 stays behind its pawns. Can it be traded?", "Entwicklung, aber dein Läufer c8 bleibt hinter seinen Bauern. Kannst du ihn tauschen?"), ("a5", "This prepares the right idea. But can you offer the trade at once?", "Das bereitet die richtige Idee vor. Aber kannst du den Tausch sofort anbieten?")])

# ================= Plans =================
X("p3-plan-knight-route", "plans", 2, ("Where does the journey end?", "Wo endet die Reise?"),
  ("White's knight on f3 has no future there. Tap the square on the 5th row that no black pawn can ever attack: that is its goal.", "Der weisse Springer f3 hat dort keine Zukunft. Tippe das Feld auf der 5. Reihe an, das kein schwarzer Bauer je angreifen kann: Das ist sein Ziel."),
  squares("one", "d5"),
  ("The knight travels f3-e1-c2-e3-d5 or f3-d2-b1-c3-d5. In a closed position nothing happens quickly, so four moves are well spent if the knight then stands on d5 for the rest of the game. Plan backwards: first choose the best square, then find the road.",
   "Der Springer reist f3-e1-c2-e3-d5 oder f3-d2-b1-c3-d5. In geschlossener Stellung geschieht nichts schnell, darum sind vier Züge gut angelegt, wenn der Springer danach für den Rest der Partie auf d5 steht. Plane rückwärts: Wähle zuerst das beste Feld, dann such den Weg."),
  [("Which black pawns could ever attack squares on the d-file?", "Welche schwarzen Bauern könnten je Felder auf der d-Linie angreifen?", "Only c- and e-pawns: one is gone, the other has gone past.", "Nur der c- und der e-Bauer: Der eine ist weg, der andere schon vorbei."), ("Which white pawns support the square?", "Welche weissen Bauern stützen das Feld?", "c4 and e4.", "c4 und e4.")],
  [("In front of the backward pawn.", "Vor dem rückständigen Bauern.", "d6 c4 e4")],
  ("First the best square, then the road to it.", "Zuerst das beste Feld, dann der Weg dorthin."),
  fen="r1bq1rk1/p3bppp/1p1p4/4p3/2P1P3/5N2/PP3PPP/R1BQ1RK1 w - - 0 1", act="plan")

X("p3-plan-king-decides", "plans", 3, ("Same pawns, different plan", "Gleiche Bauern, anderer Plan"),
  ("White would like to play the minority attack b4-b5. The positions differ in the place of king and rooks. Where is b4 right?", "Weiss möchte den Minoritätsangriff b4-b5 spielen. Die Stellungen unterscheiden sich durch König und Türme. Wo ist b4 richtig?"),
  choice(("first", "Only here, with the king on g1", "Nur hier, mit dem König auf g1", True, "Right: the rook on b1 supports the pawn, and the king is far away.", "Richtig: Der Turm b1 stützt den Bauern, und der König ist weit weg."),
         ("second", "Only in the second position", "Nur in der zweiten Stellung", False, "There ...Bxb4 simply takes a pawn in front of your king.", "Dort schlägt ...Lxb4 einfach einen Bauern vor deinem König."),
         ("both", "In both: the pawns are the same", "In beiden: Die Bauern sind gleich", False, "Pawns alone do not make a plan. Look at the king.", "Bauern allein machen noch keinen Plan. Schau auf den König.")),
  ("Pawn structure suggests a plan, and the kings decide whether it fits. With the king on g1, b4-b5 creates a weakness on c6 without risk. With the king on c1 the same pawns are the king's shelter: there White plays on the other wing with h4 and g4. When you know a typical plan, check first what is different in your position.",
   "Die Bauernstruktur schlägt einen Plan vor, und die Könige entscheiden, ob er passt. Mit dem König auf g1 schafft b4-b5 ohne Risiko eine Schwäche auf c6. Mit dem König auf c1 sind dieselben Bauern sein Schutz: Dort spielt Weiss am anderen Flügel mit h4 und g4. Kennst du einen typischen Plan, prüfe zuerst, was in deiner Stellung anders ist."),
  [("What do the a- and b-pawns do in each position?", "Was tun a- und b-Bauer in jeder Stellung?", "Attack here, protect the king there.", "Hier angreifen, dort den König schützen."), ("Where would White attack in the second position?", "Wo würde Weiss in der zweiten Stellung angreifen?", "On the kingside.", "Am Königsflügel.")],
  [("Find the white king.", "Such den weissen König.", "g1 b1")],
  ("Structure suggests the plan, the kings decide.", "Die Struktur schlägt den Plan vor, die Könige entscheiden."),
  fen="r1bqrnk1/pp2bppp/2p2n2/3p2B1/3P4/2NBPN2/PPQ2PPP/1R3RK1 w - - 0 1", act="compare",
  compare=("r1bqrnk1/pp2bppp/2p2n2/3p2B1/3P4/2NBPN2/PPQ2PPP/2KR3R w - - 0 1", "White has castled long", "Weiss hat lang rochiert"))

X("p3-plan-right-trade", "plans", 3, ("Which trade helps the plan?", "Welcher Tausch hilft dem Plan?"),
  ("White to move. You want a strong knight on d4 against the bishop on d7. Which move prepares that?", "Weiss am Zug. Du möchtest einen starken Springer auf d4 gegen den Läufer d7. Welcher Zug bereitet das vor?"),
  moves("Bxc6"),
  ("Bxc6! removes the only black piece that fights for d4. After ...Bxc6 or ...bxc6 White's knight dominates, and the bishop looks at its own pawns on d5 and e6. Nxc6 gives away exactly the wrong piece. A trade is not good or bad by itself: decide which pieces you want to have at the end.",
   "Lxc6! beseitigt die einzige schwarze Figur, die um d4 kämpft. Nach ...Lxc6 oder ...bxc6 beherrscht der weisse Springer das Brett, und der Läufer schaut auf die eigenen Bauern d5 und e6. Sxc6 gibt genau die falsche Figur her. Ein Tausch ist nicht an sich gut oder schlecht: Entscheide, welche Figuren du am Ende haben willst."),
  [("Which black minor piece is bad, and why?", "Welche schwarze Leichtfigur ist schlecht, und warum?", "The bishop: its pawns stand on light squares.", "Der Läufer: Seine Bauern stehen auf hellen Feldern."), ("Which black piece can challenge your knight?", "Welche schwarze Figur kann deinen Springer herausfordern?", "The knight on c6.", "Der Springer c6.")],
  [("Imagine the board with one minor piece each.", "Stell dir das Brett mit je einer Leichtfigur vor.", "c6 d4 d7")],
  ("Before trading, picture which pieces remain.", "Stell dir vor dem Tausch vor, welche Figuren übrig bleiben."),
  fen="r4rk1/pp1b1ppp/2n1p3/1B1pP3/3N1P2/2P5/PP4PP/R4RK1 w - - 0 1", act="plan",
  fb=[("Nxc6", "Now your good knight is gone, and Black's bishop is no worse than yours.", "Jetzt ist dein guter Springer weg, und der schwarze Läufer ist nicht schlechter als deiner.")])

# ================= Pawn structure =================
X("p3-str-backward", "structure", 1, ("The pawn that stayed behind", "Der Bauer, der zurückblieb"),
  ("One black pawn has no neighbour behind it that could protect it, and the square in front of it belongs to White. Tap this backward pawn.", "Ein schwarzer Bauer hat keinen Nachbarn hinter sich, der ihn decken könnte, und das Feld vor ihm gehört Weiss. Tippe diesen rückständigen Bauern an."),
  squares("one", "d6"),
  ("The pawn on d6 is backward: the c-pawn is gone, and the e-pawn has already moved past to e5. Pieces must protect it, and White can put a knight on the square in front of it. A backward pawn on a half-open file is a double gift: a target and a strong square.",
   "Der Bauer d6 ist rückständig: Der c-Bauer ist weg, und der e-Bauer ist schon nach e5 vorbeigezogen. Figuren müssen ihn decken, und Weiss kann einen Springer auf das Feld davor stellen. Ein rückständiger Bauer auf einer halboffenen Linie ist ein doppeltes Geschenk: ein Ziel und ein starkes Feld."),
  [("Which black pawns still have a neighbour beside or behind them?", "Welche schwarzen Bauern haben noch einen Nachbarn neben oder hinter sich?", "a7 and b7, f7, g7 and h7.", "a7 und b7, f7, g7 und h7."), ("On which file could White's rook attack?", "Auf welcher Linie könnte der weisse Turm angreifen?", "On the d-file.", "Auf der d-Linie.")],
  [("Look at the half-open file.", "Schau auf die halboffene Linie.", None, "d1d8")],
  ("Backward pawn: attack it and use the square in front.", "Rückständiger Bauer: Greif ihn an und nutze das Feld davor."),
  fen="r2q1rk1/pp2bppp/2np1n2/4p3/4P3/2N1B3/PPP1BPPP/R2Q1RK1 w - - 0 1")

X("p3-str-islands", "structure", 1, ("Count the islands", "Zähle die Inseln"),
  ("Pawns next to each other form an island. Material is equal. Who has the healthier pawns?", "Bauern, die nebeneinander stehen, bilden eine Insel. Das Material ist gleich. Wer hat die gesünderen Bauern?"),
  choice(("black", "Black: two islands against three", "Schwarz: zwei Inseln gegen drei", True, "Right: fewer islands, fewer weak pawns.", "Richtig: weniger Inseln, weniger schwache Bauern."),
         ("white", "White: three islands control more files", "Weiss: Drei Inseln kontrollieren mehr Linien", False, "Every island has to be protected on its own.", "Jede Insel muss für sich allein verteidigt werden."),
         ("same", "Nobody: six pawns each", "Niemand: je sechs Bauern", False, "The number is equal, but not the work of protecting them.", "Die Zahl ist gleich, aber nicht die Arbeit, sie zu decken.")),
  ("White has the islands a2, c3 and e3-f2-g2-h2. Black has a7-b7 and e6-f7-g7-h6. The pawns on a2 and c3 stand alone and need pieces as guards. In endgames with rooks this matters most. Before you trade pawns in the middlegame, look at how many islands you will have afterwards.",
   "Weiss hat die Inseln a2, c3 und e3-f2-g2-h2. Schwarz hat a7-b7 und e6-f7-g7-h6. Die Bauern a2 und c3 stehen allein und brauchen Figuren als Wächter. In Turmendspielen zählt das am meisten. Bevor du im Mittelspiel Bauern tauschst, schau, wie viele Inseln du danach hast."),
  [("Which white pawns have no neighbour?", "Welche weissen Bauern haben keinen Nachbarn?", "a2 and c3.", "a2 und c3."), ("Which black pawns stand alone?", "Welche schwarzen Bauern stehen allein?", "None.", "Keiner.")],
  [("Draw a circle around each group.", "Zeichne einen Kreis um jede Gruppe.", "a2 c3 e3")],
  ("Fewer pawn islands, less work.", "Weniger Bauerninseln, weniger Arbeit."),
  fen="3r4/pp2kpp1/4p2p/8/8/2P1P3/P3KPPP/3R4 w - - 0 1", act="assessment")

X("p3-str-recapture", "structure", 2, ("Which pawn takes back?", "Welcher Bauer schlägt zurück?"),
  ("Black to move. White has traded bishop for knight on c6. Both recaptures double your pawns. Which one gives you more?", "Schwarz am Zug. Weiss hat auf c6 Läufer gegen Springer getauscht. Beide Schlagzüge verdoppeln deine Bauern. Welcher gibt dir mehr?"),
  choice(("d", "...dxc6, opening lines for queen and bishop", "...dxc6, Linien für Dame und Läufer öffnen", True, "Right: the d-file and the diagonal c8-g4 open at once.", "Richtig: Die d-Linie und die Diagonale c8-g4 öffnen sich sofort.", "dxc6"),
         ("b", "...bxc6, towards the centre", "...bxc6, zum Zentrum hin", False, "The usual rule, but here the d7 pawn keeps your pieces shut in, and White plays d4.", "Die übliche Regel, aber hier hält der Bauer d7 deine Figuren eingesperrt, und Weiss spielt d4.", "bxc6")),
  ("The rule says: take towards the centre. In the Exchange Spanish ...dxc6 is better, because it frees the queen and the bishop on c8, and Nxe5 can be answered by ...Qd4. In return White gets a healthy pawn majority on the kingside for the endgame. Every recapture decides the structure for the rest of the game, so take a moment for it.",
   "Die Regel sagt: Schlag zum Zentrum hin. In der Spanischen Abtauschvariante ist ...dxc6 besser, weil es die Dame und den Läufer c8 befreit, und auf Sxe5 folgt ...Dd4. Dafür bekommt Weiss eine gesunde Bauernmehrheit am Königsflügel fürs Endspiel. Jeder Rückschlag bestimmt die Struktur für den Rest der Partie, also nimm dir einen Moment dafür."),
  [("Which pieces come out after each recapture?", "Welche Figuren kommen nach jedem Rückschlag heraus?", "After ...dxc6 queen and bishop.", "Nach ...dxc6 Dame und Läufer."), ("Is the e5 pawn really hanging?", "Hängt der Bauer e5 wirklich?", "No: ...Qd4 wins it back.", "Nein: ...Dd4 holt ihn zurück.")],
  [("Compare the open lines, not only the pawns.", "Vergleiche die offenen Linien, nicht nur die Bauern.", None, "d8d1 c8g4")],
  ("Recapture so that your pieces come to life.", "Schlag so zurück, dass deine Figuren lebendig werden."),
  line="e4 e5 Nf3 Nc6 Bb5 a6 Bxc6", opening=("Spanish, Exchange Variation", "Spanisch, Abtauschvariante"))

X("p3-str-blockade", "structure", 2, ("The best blocker", "Der beste Blockierer"),
  ("White has a protected passed pawn on d5. Tap the square where Black's knight should stand to stop it for good.", "Weiss hat einen gedeckten Freibauern auf d5. Tippe das Feld an, auf dem der schwarze Springer stehen sollte, um ihn dauerhaft zu stoppen."),
  squares("one", "d6"),
  ("On d6 the knight blocks the pawn and still works: from there it attacks c4 and e4. A knight is the ideal blocker, because it does not lose its power behind a pawn, while a rook or queen would be wasted there. First block the passed pawn, then attack what supports it.",
   "Auf d6 blockiert der Springer den Bauern und arbeitet trotzdem: Von dort greift er c4 und e4 an. Ein Springer ist der ideale Blockierer, weil er hinter einem Bauern nichts von seiner Kraft verliert, während ein Turm oder die Dame dort verschwendet wäre. Blockiere zuerst den Freibauern, dann greif seine Stützen an."),
  [("Which square lies directly in front of the passed pawn?", "Welches Feld liegt direkt vor dem Freibauern?", "The next one on the d-file.", "Das nächste auf der d-Linie."), ("How many moves does the knight on e8 need?", "Wie viele Züge braucht der Springer e8?", "One.", "Einen.")],
  [("Stand in the way.", "Stell dich in den Weg.", "d5 e8")],
  ("Knights are the best blockers of passed pawns.", "Springer sind die besten Blockierer von Freibauern."),
  fen="3rnrk1/pp1q1ppp/8/2pPp3/2P1P3/2N2P2/PP1Q2PP/R4RK1 b - - 0 1")

X("p3-str-chains", "structure", 3, ("Each side has its wing", "Jede Seite hat ihren Flügel"),
  ("White to move. The centre is closed. Pawn chains point the way. Where should each side play?", "Weiss am Zug. Das Zentrum ist geschlossen. Die Bauernketten zeigen den Weg. Wo sollte jede Seite spielen?"),
  choice(("right", "White on the queenside with c5, Black on the kingside with ...f5", "Weiss am Damenflügel mit c5, Schwarz am Königsflügel mit ...f5", True, "Right: each side attacks the base of the enemy chain.", "Richtig: Jede Seite greift die Basis der gegnerischen Kette an."),
         ("centre", "Both in the centre", "Beide im Zentrum", False, "The centre is blocked: d5 against d6, e4 against e5.", "Das Zentrum ist blockiert: d5 gegen d6, e4 gegen e5."),
         ("wrong", "White on the kingside with f4, Black on the queenside with ...c6", "Weiss am Königsflügel mit f4, Schwarz am Damenflügel mit ...c6", False, "There the other side has more space.", "Dort hat jeweils die andere Seite mehr Raum.")),
  ("White's chain e4-d5 points to the queenside, Black's chain d6-e5 to the kingside. You play where your chain points, because there you have more space, and you attack the chain at its base: c5 hits d6, ...f5 hits e4. White prepares c5 with b4. In closed positions the pawns tell you the plan, you only have to read them.",
   "Die weisse Kette e4-d5 zeigt zum Damenflügel, die schwarze Kette d6-e5 zum Königsflügel. Du spielst dort, wohin deine Kette zeigt, weil du dort mehr Raum hast, und greifst die Kette an der Basis an: c5 trifft d6, ...f5 trifft e4. Weiss bereitet c5 mit b4 vor. In geschlossenen Stellungen verraten dir die Bauern den Plan, du musst ihn nur lesen."),
  [("In which direction do White's pawns on e4 and d5 point?", "In welche Richtung zeigen die weissen Bauern e4 und d5?", "To the queenside.", "Zum Damenflügel."), ("Which pawn supports e5?", "Welcher Bauer stützt e5?", "d6.", "d6.")],
  [("Follow the chain like an arrow.", "Folge der Kette wie einem Pfeil.", None, "e4d5 d6e5")],
  ("Play where your pawn chain points, and hit the base of theirs.", "Spiel dort, wohin deine Kette zeigt, und triff die Basis der anderen."),
  line="d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5 O-O Nc6 d5 Ne7", opening=("King's Indian Defence", "Königsindische Verteidigung"), act="plan")

X("p3-str-colour", "structure", 3, ("Trade the guard of the dark squares", "Tausche den Wächter der dunklen Felder"),
  ("White to move. Black's pawns on c6, d5, e6 and f5 all stand on light squares. Which trade does White want?", "Weiss am Zug. Die schwarzen Bauern c6, d5, e6 und f5 stehen alle auf hellen Feldern. Welchen Tausch will Weiss?"),
  choice(("dark", "The dark-squared bishops, for example with b3 and Ba3", "Die schwarzfeldrigen Läufer, zum Beispiel mit b3 und La3", True, "Right: then e5 and the other dark squares lose their best guard.", "Richtig: Dann verlieren e5 und die anderen dunklen Felder ihren besten Wächter."),
         ("light", "The light-squared bishops", "Die weissfeldrigen Läufer", False, "That would free Black from the bad bishop on c8.", "Das würde Schwarz vom schlechten Läufer c8 befreien."),
         ("queens", "The queens", "Die Damen", False, "That does not change the weak squares and helps Black's king.", "Das ändert nichts an den schwachen Feldern und hilft dem schwarzen König.")),
  ("In the Stonewall Black's pawns protect the light squares, and the bishop on d6 has to protect the dark ones. If it is traded, no pawn can ever drive a white knight away from e5, and Black keeps the bishop that bites on its own pawns. Look at the colour of the pawns: the squares of the other colour are the weak ones, and their guard is the piece you want to trade.",
   "Im Stonewall decken die schwarzen Bauern die hellen Felder, und der Läufer d6 muss die dunklen schützen. Ist er getauscht, kann kein Bauer je einen weissen Springer von e5 vertreiben, und Schwarz behält den Läufer, der auf die eigenen Bauern beisst. Schau auf die Feldfarbe der Bauern: Die Felder der anderen Farbe sind schwach, und ihren Wächter willst du tauschen."),
  [("Which squares do Black's pawns no longer protect?", "Welche Felder decken die schwarzen Bauern nicht mehr?", "The dark ones, above all e5.", "Die dunklen, vor allem e5."), ("Which black piece guards e5?", "Welche schwarze Figur bewacht e5?", "The bishop on d6.", "Der Läufer d6.")],
  [("Compare Black's two bishops.", "Vergleiche die beiden schwarzen Läufer.", "d6 c8 e5")],
  ("Pawns on one colour: the other colour is weak. Trade its guard.", "Bauern auf einer Farbe: Die andere ist schwach. Tausche ihren Wächter."),
  line="d4 f5 g3 Nf6 Bg2 e6 Nf3 d5 O-O Bd6 c4 c6", opening=("Dutch Defence, Stonewall", "Holländisch, Stonewall"), act="plan")

X("p3-str-doubled-asset", "structure", 3, ("Doubled pawns with a present", "Doppelbauern mit einem Geschenk"),
  ("White to move. Your f-pawns are doubled. What did you get in return, and which plan uses it?", "Weiss am Zug. Deine f-Bauern sind verdoppelt. Was hast du dafür bekommen, und welcher Plan nutzt es?"),
  choice(("g", "The open g-file: Kh1 and Rg1 against Black's king", "Die offene g-Linie: Kh1 und Tg1 gegen den schwarzen König", True, "Right: the weakness is also a road for your rook.", "Richtig: Die Schwäche ist auch ein Weg für deinen Turm."),
         ("undo", "Nothing: White should push the f-pawns to get rid of them", "Nichts: Weiss sollte die f-Bauern vorstossen, um sie loszuwerden", False, "First use what the structure offers.", "Nutze zuerst, was die Struktur anbietet."),
         ("trade", "Nothing: White should trade everything", "Nichts: Weiss sollte alles tauschen", False, "In the endgame doubled pawns are weakest.", "Im Endspiel sind Doppelbauern am schwächsten.")),
  ("When the g-pawn recaptured on f3, it left an open g-file. After Kh1 and Rg1 the rook and the bishop on d3 both look towards Black's king, and the f3 pawn takes e4 and g4 from Black's pieces. Doubled pawns are a weakness for the endgame, but the open file next to them is a weapon in the middlegame. So play before the pieces are gone.",
   "Als der g-Bauer auf f3 zurückschlug, liess er eine offene g-Linie zurück. Nach Kh1 und Tg1 schaut der Turm zusammen mit dem Läufer d3 zum schwarzen König, und der Bauer f3 nimmt den schwarzen Figuren e4 und g4. Doppelbauern sind eine Schwäche fürs Endspiel, aber die offene Linie daneben ist eine Waffe im Mittelspiel. Spiel also, bevor die Figuren weg sind."),
  [("Which pawn is missing in front of your king?", "Welcher Bauer fehlt vor deinem König?", "The g-pawn.", "Der g-Bauer."), ("Which square must your king leave so that a rook can go there?", "Welches Feld muss dein König verlassen, damit ein Turm dorthin kann?", "g1.", "g1.")],
  [("Every pawn move opens a line somewhere.", "Jeder Bauernzug öffnet irgendwo eine Linie.", None, "g1g7")],
  ("Doubled pawns? Look for the file they opened.", "Doppelbauern? Such die Linie, die sie geöffnet haben."),
  fen="r2q1rk1/pppn1ppp/4p3/3p4/3P4/2PBPP2/PP1Q1P1P/R4RK1 w - - 0 1", act="plan")

# ================= Prophylaxis =================
X("p3-pro-queenside", "prophylaxis", 2, ("Stop the plan, not a move", "Stopp den Plan, nicht einen Zug"),
  ("White to move. Black has just played ...a6. Nothing is threatened. What is Black's plan, and which quiet move slows it down?", "Weiss am Zug. Schwarz hat gerade ...a6 gespielt. Nichts ist bedroht. Was ist der schwarze Plan, und welcher ruhige Zug bremst ihn?"),
  choice(("a4", "Black wants ...b5: a4 holds it up", "Schwarz will ...b5: a4 hält das auf", True, "Right: now ...b5 costs a pawn or a lot of preparation.", "Richtig: Jetzt kostet ...b5 einen Bauern oder viel Vorbereitung."),
         ("h3", "Black wants to attack on the kingside: g4 stops it", "Schwarz will am Königsflügel angreifen: g4 verhindert das", False, "The c- and b-pawns belong together: Black plays on the queenside.", "Der c- und der b-Bauer gehören zusammen: Schwarz spielt am Damenflügel."),
         ("nothing", "...a6 has no meaning", "...a6 hat keine Bedeutung", False, "Every small pawn move prepares something. Ask what.", "Jeder kleine Bauernzug bereitet etwas vor. Frag, was.")),
  ("In the Benoni Black's majority on the queenside wants to roll with ...b5 and ...c4. a4 makes that much harder, and White can later use c4 for the knight via d2. This is strategic prophylaxis: you do not stop a threat but a plan for the next ten moves. The price is small: the square b4 becomes a little weak.",
   "Im Benoni will die schwarze Mehrheit am Damenflügel mit ...b5 und ...c4 ins Rollen kommen. a4 macht das viel schwerer, und Weiss kann später das Feld c4 für den Springer über d2 nutzen. Das ist strategische Prophylaxe: Du stoppst keine Drohung, sondern einen Plan für die nächsten zehn Züge. Der Preis ist klein: Das Feld b4 wird etwas schwach."),
  [("Which pawns are Black's strength?", "Welche Bauern sind die Stärke von Schwarz?", "The ones on the queenside: a, b and c.", "Die am Damenflügel: a, b und c."), ("Which pawn move does ...a6 support?", "Welchen Bauernzug stützt ...a6?", "...b5.", "...b5.")],
  [("What would Black like to play twice in a row?", "Was würde Schwarz gern zweimal hintereinander spielen?", "b5")],
  ("Look at small pawn moves: which plan do they start?", "Achte auf kleine Bauernzüge: Welchen Plan beginnen sie?"),
  line="d4 Nf6 c4 c5 d5 e6 Nc3 exd5 cxd5 d6 e4 g6 Nf3 a6", opening=("Modern Benoni", "Modernes Benoni"))

X("p3-pro-before-break", "prophylaxis", 3, ("One quiet move before the big one", "Ein stiller Zug vor dem grossen"),
  ("White to move. You want to build the centre with d4. What could Black answer that annoys you, and how do you prevent it first?", "Weiss am Zug. Du möchtest mit d4 das Zentrum aufbauen. Welche schwarze Antwort stört dich, und wie verhinderst du sie zuerst?"),
  moves("h3"),
  ("h3! After d4 at once Black plays ...Bg4 and pins the knight that protects d4. h3 takes this square away, and next move d4 comes with full strength. Generations of players have chosen this order in the Spanish. Balance is the art here: one preventive move is useful, three would lose the initiative.",
   "h3! Nach sofortigem d4 spielt Schwarz ...Lg4 und fesselt den Springer, der d4 deckt. h3 nimmt dieses Feld weg, und im nächsten Zug kommt d4 mit voller Kraft. Generationen haben in der Spanischen Partie diese Reihenfolge gewählt. Die Kunst ist das Mass: Ein vorbeugender Zug ist nützlich, drei würden die Initiative kosten."),
  [("Which white piece protects d4 besides the pawn on c3?", "Welche weisse Figur deckt d4 neben dem Bauern c3?", "The knight on f3.", "Der Springer f3."), ("Which black piece could pin it?", "Welche schwarze Figur könnte ihn fesseln?", "The bishop on c8.", "Der Läufer c8.")],
  [("Guard g4.", "Bewache g4.", "g4", "c8g4")],
  ("Prepare the big move by removing the best answer to it.", "Bereite den grossen Zug vor, indem du die beste Antwort darauf verhinderst."),
  line="e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6 c3 O-O", opening=("Spanish, Closed Variation", "Geschlossenes Spanisch"), act="prophylaxis",
  good=[("d4", "Playable, but ...Bg4 pins the knight on f3. Can you take that square away first?", "Spielbar, aber ...Lg4 fesselt den Springer f3. Kannst du dieses Feld zuerst nehmen?"), ("a4", "A sound move on the wing. But which quiet move prepares d4?", "Ein solider Zug am Flügel. Aber welcher ruhige Zug bereitet d4 vor?"), ("d3", "Solid, but then the centre stays small. Which quiet move prepares d4?", "Solide, aber dann bleibt das Zentrum klein. Welcher ruhige Zug bereitet d4 vor?")],
  why=("Why is h3 better than d4 at once?", "Warum ist h3 besser als sofort d4?",
       ("pin", "It prevents the pin, so the centre stays firm.", "Es verhindert die Fesselung, darum bleibt das Zentrum fest.", True),
       ("air", "It gives the king air against a back-rank mate.", "Es gibt dem König Luft gegen ein Grundreihenmatt.", False, "True, but not important yet. The point is g4.", "Stimmt, ist aber noch nicht wichtig. Es geht um g4."),
       ("attack", "It starts an attack with g4.", "Es beginnt einen Angriff mit g4.", False, "No: White wants the centre.", "Nein: Weiss will das Zentrum.")))

# ================= Positional sacrifices =================
X("p3-sac-give-back", "sacrifice", 2, ("Keep the pawn or give it back?", "Den Bauern behalten oder zurückgeben?"),
  ("Black to move. You have taken the gambit pawn on c4. Which moves are good now?", "Schwarz am Zug. Du hast den Gambitbauern auf c4 geschlagen. Welche Züge sind jetzt gut?"),
  choice(("b5", "...b5, holding the pawn", "...b5, den Bauern festhalten", False, "a4! breaks your chain, and Qf3 can hit the rook on a8.", "a4! sprengt deine Kette, und Df3 kann den Turm a8 treffen.", "b5"),
         ("nf6", "...Nf6, developing", "...Sf6, entwickeln", True, "Good: White takes the pawn back, and you gain time.", "Gut: Weiss holt den Bauern zurück, und du gewinnst Zeit.", "Nf6"),
         ("e6", "...e6, opening the bishop's way", "...e6, dem Läufer den Weg öffnen", True, "Good: ...c5 and quick castling follow.", "Gut: Es folgen ...c5 und die schnelle Rochade.", "e6")),
  ("A gambit pawn is not a treasure that you must defend. After ...b5 a4 Black's queenside falls apart. If you give the pawn back calmly, White spends a move with the bishop, and you develop. The best answer to a sacrifice is often: take, and return the material at a moment that suits you.",
   "Ein Gambitbauer ist kein Schatz, den du verteidigen musst. Nach ...b5 a4 zerfällt der schwarze Damenflügel. Gibst du den Bauern ruhig zurück, verbraucht Weiss einen Läuferzug, und du entwickelst dich. Die beste Antwort auf ein Opfer lautet oft: annehmen und das Material in einem Moment zurückgeben, der dir passt."),
  [("Which white piece attacks c4?", "Welche weisse Figur greift c4 an?", "The bishop on f1.", "Der Läufer f1."), ("Which weaknesses would ...b5 create?", "Welche Schwächen würde ...b5 schaffen?", "The a-file and the long diagonal to a8.", "Die a-Linie und die lange Diagonale nach a8.")],
  [("Test ...b5 against a4.", "Prüfe ...b5 gegen a4.", "a4 a8")],
  ("Give the pawn back when it gains you time.", "Gib den Bauern zurück, wenn es dir Zeit bringt."),
  line="d4 d5 c4 dxc4 e3", opening=("Queen's Gambit Accepted", "Angenommenes Damengambit"), act="candidates")

X("p3-sac-compensation-gone", "sacrifice", 2, ("When compensation disappears", "Wenn die Kompensation verschwindet"),
  ("White has given a pawn for quick development. The second position is the same without queens. Where is the compensation real?", "Weiss hat für schnelle Entwicklung einen Bauern gegeben. Die zweite Stellung ist dieselbe ohne Damen. Wo ist die Kompensation echt?"),
  choice(("first", "Here, with queens on the board", "Hier, mit Damen auf dem Brett", True, "Right: development is worth most when you can attack.", "Richtig: Entwicklung ist am meisten wert, wenn du angreifen kannst."),
         ("second", "Without queens", "Ohne Damen", False, "There the extra pawn counts more, because nobody can attack the king.", "Dort zählt der Mehrbauer mehr, weil niemand den König angreifen kann."),
         ("same", "In both equally: it is the same pawn", "In beiden gleich: Es ist derselbe Bauer", False, "The pawn is the same, but what White has for it is not.", "Der Bauer ist derselbe, aber nicht das, was Weiss dafür hat.")),
  ("White's compensation is time: the open c-file, space on the d-file, quick development, pressure on the king. With queens this creates threats. Without them Black calmly finishes development and is a pawn up. If you have sacrificed, avoid trades that take the attack away. If you defend, look for exactly these trades.",
   "Die Kompensation von Weiss ist Zeit: die offene c-Linie, Raum auf der d-Linie, schnelle Entwicklung, Druck auf den König. Mit Damen entstehen daraus Drohungen. Ohne sie entwickelt sich Schwarz in Ruhe und hat einen Bauern mehr. Hast du geopfert, vermeide Abtausch, der den Angriff nimmt. Verteidigst du, such genau diesen Abtausch."),
  [("What does White have for the pawn?", "Was hat Weiss für den Bauern?", "Time and open files.", "Zeit und offene Linien."), ("Which piece turns time into threats?", "Welche Figur macht aus Zeit Drohungen?", "Above all the queen.", "Vor allem die Dame.")],
  [("Ask who is happier about a queen trade.", "Frag, wer sich über einen Damentausch mehr freut.", "d1 d8")],
  ("Compensation by time: keep the pieces on.", "Kompensation durch Zeit: Behalte die Figuren auf dem Brett."),
  line="e4 c5 d4 cxd4 c3 dxc3 Nxc3 Nc6 Nf3", opening=("Smith-Morra Gambit", "Smith-Morra-Gambit"), act="compare",
  compare=("r1b1kbnr/pp1ppppp/2n5/8/4P3/2N2N2/PP3PPP/R1B1KB1R b KQkq - 0 1", "the same position without queens", "dieselbe Stellung ohne Damen"))

X("p3-sac-cramp", "sacrifice", 3, ("A pawn as a cork", "Ein Bauer als Korken"),
  ("White has just pushed the pawn to e6. Black can take it for free. What does White get?", "Weiss hat gerade den Bauern nach e6 gestossen. Schwarz kann ihn gratis schlagen. Was bekommt Weiss dafür?"),
  choice(("cork", "Black's own doubled e-pawns shut in the bishops, and White develops freely", "Die eigenen doppelten e-Bauern sperren die schwarzen Läufer ein, und Weiss entwickelt sich frei", True, "Right: after ...fxe6 Black's pieces have no easy way out.", "Richtig: Nach ...fxe6 finden die schwarzen Figuren keinen leichten Weg heraus."),
         ("mate", "A forced mate on f7", "Ein erzwungenes Matt auf f7", False, "There is no forced win. It is a long-term sacrifice.", "Es gibt keinen erzwungenen Gewinn. Es ist ein langfristiges Opfer."),
         ("back", "Nothing: White wins the pawn back at once", "Nichts: Weiss gewinnt den Bauern sofort zurück", False, "Not at once, and that is not the aim.", "Nicht sofort, und das ist auch nicht das Ziel.")),
  ("After ...fxe6 the pawns on e6 and e7 stand on each other's feet: the bishops on c8 and f8 are shut in, the king's cover is weaker, and e5 is a fine square for a knight. In return Black has a pawn. The game is about balanced. A positional sacrifice does not win something at once: it takes something from the opponent's pieces for a long time.",
   "Nach ...fxe6 stehen sich die Bauern e6 und e7 im Weg: Die Läufer c8 und f8 sind eingesperrt, der Königsschutz ist schwächer, und e5 ist ein schönes Feld für einen Springer. Dafür hat Schwarz einen Bauern. Die Partie ist etwa ausgeglichen. Ein Positionsopfer gewinnt nicht sofort etwas: Es nimmt den gegnerischen Figuren für lange Zeit etwas weg."),
  [("What must Black move before the bishop on f8 can come out?", "Was muss Schwarz ziehen, damit der Läufer f8 herauskommt?", "The g-pawn, because the e-pawns block each other.", "Den g-Bauern, weil die e-Bauern einander blockieren."), ("Which square does White's knight get?", "Welches Feld bekommt der weisse Springer?", "e5.", "e5.")],
  [("Imagine Black's pawn on e6 after the capture.", "Stell dir den schwarzen Bauern nach dem Schlagen auf e6 vor.", "e6 e7 f8 c8")],
  ("Sacrifice for the long run: what can their pieces no longer do?", "Opfer auf lange Sicht: Was können ihre Figuren nicht mehr?"),
  line="e4 Nf6 Nc3 d5 e5 Nfd7 e6", opening=("Alekhine Defence", "Aljechin-Verteidigung"), act="assessment")

X("p3-sac-return-early", "sacrifice", 3, ("Refuse the open files", "Verweigere die offenen Linien"),
  ("White to move. In the Benko Gambit Black offers a pawn for the a- and b-files. White can play b6 instead of taking on a6. What is the idea?", "Weiss am Zug. Im Benkö-Gambit bietet Schwarz einen Bauern für die a- und b-Linie. Weiss kann b6 spielen, statt auf a6 zu schlagen. Was ist die Idee?"),
  choice(("closed", "To give the pawn back so that the files stay closed", "Den Bauern zurückgeben, damit die Linien geschlossen bleiben", True, "Right: without open files Black's rooks and bishop have less to do.", "Richtig: Ohne offene Linien haben die schwarzen Türme und der Läufer weniger zu tun."),
         ("queen", "To make a new queen quickly", "Schnell eine neue Dame zu machen", False, "The queen on d8 simply takes the pawn.", "Die Dame d8 schlägt den Bauern einfach."),
         ("attack", "To attack the queen", "Die Dame anzugreifen", False, "The pawn on b6 looks at a7 and c7, not at the queen.", "Der Bauer b6 schaut nach a7 und c7, nicht auf die Dame.")),
  ("Black wants pressure on the a- and b-files. After b6 ...Qxb6 material is level, but the a6 pawn stays, and the files are not fully open. bxa6 is also good: then White has a pawn and Black has play. When someone offers you material, you have three answers: accept, decline, or accept and return it. Choose the one that takes away what the opponent really wants.",
   "Schwarz will Druck auf der a- und der b-Linie. Nach b6 ...Dxb6 ist das Material gleich, aber der Bauer a6 bleibt, und die Linien sind nicht ganz offen. bxa6 ist auch gut: Dann hat Weiss einen Bauern und Schwarz Spiel. Bietet dir jemand Material an, hast du drei Antworten: annehmen, ablehnen oder annehmen und zurückgeben. Wähle die, die dem Gegner nimmt, was er wirklich will."),
  [("What does Black want for the pawn?", "Was will Schwarz für den Bauern?", "Open files for the rooks.", "Offene Linien für die Türme."), ("Which black pawn would stay on the board after b6?", "Welcher schwarze Bauer bliebe nach b6 auf dem Brett?", "a6, on the a-file.", "a6, auf der a-Linie.")],
  [("Compare the a-file after both moves.", "Vergleiche die a-Linie nach beiden Zügen.", "a6", "a8a2")],
  ("Ask what the gambit is really for, and refuse exactly that.", "Frag, wofür das Gambit wirklich ist, und verweigere genau das."),
  line="d4 Nf6 c4 c5 d5 b5 cxb5 a6", opening=("Benko Gambit", "Benkö-Gambit"), act="opponent")

X("p3-sac-exchange-shield", "sacrifice", 4, ("A rook for the knight that holds everything", "Ein Turm für den Springer, der alles hält"),
  ("Black to move. White's knight on f3 protects h2 and d4 and the bishop on h4. What if it were gone? (2 moves)", "Schwarz am Zug. Der weisse Springer f3 deckt h2, d4 und den Läufer h4. Was, wenn er weg wäre? (2 Züge)"),
  moves("Rxf3 gxf3 Bxh2+"),
  ("...Rxf3! gxf3 Bxh2+ is a famous exchange sacrifice in the French. Black gives a rook for the knight, takes a pawn, and White's king stands behind broken pawns. The engine calls it balanced, but Black has the easier game. The exchange is worth it when the minor piece does more work than your rook.",
   "...Txf3! gxf3 Lxh2+ ist ein berühmtes Qualitätsopfer im Franzosen. Schwarz gibt einen Turm für den Springer, gewinnt einen Bauern, und der weisse König steht hinter zerrissenen Bauern. Der Computer nennt es etwa ausgeglichen, aber Schwarz hat das leichtere Spiel. Die Qualität lohnt sich, wenn die Leichtfigur mehr leistet als dein Turm."),
  [("List the jobs of the knight on f3.", "Zähle die Aufgaben des Springers f3 auf.", "It protects h2, h4, d4 and the king.", "Er deckt h2, h4, d4 und den König."), ("Which two black pieces aim at h2?", "Welche zwei schwarzen Figuren zielen auf h2?", "Queen and bishop.", "Dame und Läufer.")],
  [("Compare the work of your rook and White's knight.", "Vergleiche die Arbeit deines Turms und des weissen Springers.", "f8 f3 h2")],
  ("Give the exchange when their minor piece works harder than your rook.", "Gib die Qualität, wenn ihre Leichtfigur mehr arbeitet als dein Turm."),
  line="e4 e6 d4 d5 Nd2 Nf6 e5 Nfd7 Bd3 c5 c3 Nc6 Ne2 cxd4 cxd4 f6 exf6 Nxf6 O-O Bd6 Nf3 Qc7 Bg5 O-O Bh4 Nh5 Qc2 h6 Bg6", opening=("French, Tarrasch Variation", "Französisch, Tarrasch-Variante"), act="play",
  fb=[("Nf4", "A natural attack, but White trades on f4. Which white piece holds the kingside together?", "Ein natürlicher Angriff, aber Weiss tauscht auf f4. Welche weisse Figur hält den Königsflügel zusammen?")],
  prompts=[("The guard is gone. Which pawn falls with check?", "Der Wächter ist weg. Welcher Bauer fällt mit Schach?")])

X("p3-sac-dragon", "sacrifice", 4, ("Activity against a rook", "Aktivität gegen einen Turm"),
  ("Black to move. White threatens your bishop on g7 and the king behind it. Defending is not enough. Find the counter-blow. (2 moves)", "Schwarz am Zug. Weiss bedroht deinen Läufer g7 und den König dahinter. Verteidigen genügt nicht. Finde den Gegenschlag. (2 Züge)"),
  moves("Nxe4 Qe3 Rxc3"),
  ("...Nxe4! attacks the queen, and after Qe3 Rxc3! bxc3 Nf6 Black has given a rook for a knight and two pawns. White's king has lost its cover, and Black's knight guards h7. ...Bxh6 at once loses to Qxh6 with an attack on h7. In such positions count more than material: whose king is open, and who makes the next threat?",
   "...Sxe4! greift die Dame an, und nach De3 Txc3! bxc3 Sf6 hat Schwarz einen Turm für einen Springer und zwei Bauern gegeben. Der weisse König hat seinen Schutz verloren, und der schwarze Springer bewacht h7. Sofort ...Lxh6 verliert wegen Dxh6 mit Angriff auf h7. Zähle in solchen Stellungen mehr als Material: Wessen König steht offen, und wer stellt die nächste Drohung?"),
  [("What does White threaten?", "Was droht Weiss?", "To trade on g7 and mate on the h-file.", "Auf g7 zu tauschen und auf der h-Linie matt zu setzen."), ("Which white piece protects the king on c1?", "Welche weisse Figur schützt den König c1?", "The knight on c3.", "Der Springer c3.")],
  [("First gain time against the queen, then break the shelter.", "Gewinne zuerst Zeit gegen die Dame, dann brich den Schutz auf.", "d2 c3")],
  ("Under attack: strike at the other king.", "Unter Angriff: Schlag beim anderen König zu."),
  line="e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6 Be3 Bg7 f3 O-O Qd2 Nc6 Bc4 Bd7 O-O-O Rc8 Bb3 Ne5 h4 Nc4 Bxc4 Rxc4 h5 Nxh5 g4 Nf6 Bh6", opening=("Sicilian Dragon", "Sizilianisch, Drachenvariante"), act="play",
  fb=[("Bxh6", "Qxh6 follows with a mating attack on h7.", "Es folgt Dxh6 mit Mattangriff auf h7."), ("Rxc3", "The right idea, but Bxg7 comes first. Can you gain time against the queen before that?", "Die richtige Idee, aber Lxg7 kommt zuvor. Kannst du vorher Zeit gegen die Dame gewinnen?")],
  prompts=[("The queen has moved. Now open White's king.", "Die Dame hat gezogen. Öffne jetzt den weissen König.")])

# ================= Conversion =================
X("p3-conv-last-breath", "conversion", 1, ("Does Black still have a move?", "Hat Schwarz noch einen Zug?"),
  ("White to move. You have a queen against a lonely king. Which move throws the win away?", "Weiss am Zug. Du hast eine Dame gegen einen einsamen König. Welcher Zug verschenkt den Gewinn?"),
  choice(("qc7", "Qc7: the king has no square and is not in check", "Dc7: Der König hat kein Feld und steht nicht im Schach", True, "Right, that is the mistake: stalemate, a draw.", "Richtig, das ist der Fehler: Patt, remis.", "Qc7"),
         ("kb6", "Kb6: bringing the king closer", "Kb6: den König näher bringen", False, "That is good: mate follows in a few moves.", "Das ist gut: In wenigen Zügen folgt Matt.", "Kb6"),
         ("ka6", "Ka6: taking a7 and b7 away", "Ka6: a7 und b7 nehmen", False, "That is good, too: Black must go to b8.", "Auch das ist gut: Schwarz muss nach b8.", "Ka6")),
  ("After Qc7 Black's king cannot move and is not attacked: stalemate. Kb6 or Ka6 leave the square b8, and mate follows soon. Most wins are thrown away in positions that look too easy. When you are far ahead, add one question to every move: does my opponent still have a legal move?",
   "Nach Dc7 kann der schwarze König nicht ziehen und ist nicht angegriffen: Patt. Kb6 oder Ka6 lassen das Feld b8 frei, und bald folgt Matt. Die meisten Gewinne werden in Stellungen verschenkt, die zu einfach aussehen. Bist du weit vorne, stell bei jedem Zug eine zusätzliche Frage: Hat mein Gegner noch einen legalen Zug?"),
  [("Which squares does the king on a8 have?", "Welche Felder hat der König a8?", "a7, b7 and b8.", "a7, b7 und b8."), ("Which move takes all three without giving check?", "Welcher Zug nimmt alle drei, ohne Schach zu geben?", "One of the three below.", "Einer der drei unten.")],
  [("Try each move and look for Black's answer.", "Probiere jeden Zug und such die schwarze Antwort.", "a7 b7 b8")],
  ("Far ahead? Always leave the opponent a move until it is mate.", "Weit vorne? Lass dem Gegner immer einen Zug, bis es matt ist."),
  fen="k7/8/8/1K6/8/8/8/2Q5 w - - 0 1")

X("p3-conv-two-weaknesses", "conversion", 3, ("One rook cannot guard everything", "Ein Turm kann nicht alles bewachen"),
  ("White to move. Black's rook protects c5 and must watch the open files, too. Which of your pieces should break in?", "Weiss am Zug. Der schwarze Turm deckt c5 und muss auch die offenen Linien bewachen. Welche deiner Figuren soll eindringen?"),
  moves("Kd5"),
  ("Kd5! attacks the rook and c5 at the same time, while the rook on e3 keeps the e-file and stops Black's king from helping. Black must give up c5, and then the c-pawn runs. Rh3 also wins material in the end, but it lets Black's rook out. One weakness can often be defended. With two, the defender is a step too late, and in the endgame your king is the piece that makes the difference.",
   "Kd5! greift gleichzeitig den Turm und c5 an, während der Turm e3 die e-Linie hält und den schwarzen König nicht helfen lässt. Schwarz muss c5 hergeben, und dann läuft der c-Bauer. Th3 gewinnt am Ende auch Material, lässt aber den schwarzen Turm heraus. Eine einzelne Schwäche lässt sich oft verteidigen. Bei zweien kommt der Verteidiger einen Schritt zu spät, und im Endspiel macht dein König den Unterschied."),
  [("Which black pawn needs the rook as a guard?", "Welcher schwarze Bauer braucht den Turm als Wächter?", "c5.", "c5."), ("Who keeps Black's king away from the d-file?", "Wer hält den schwarzen König von der d-Linie fern?", "Your rook on the e-file.", "Dein Turm auf der e-Linie.")],
  [("Use your strongest endgame piece.", "Nutze deine stärkste Endspielfigur.", "e4 c5 c6")],
  ("Attack two weaknesses, and let your king help.", "Greif zwei Schwächen an, und lass deinen König helfen."),
  fen="8/1p3k2/p1r2p2/P1p2Pp1/2P1K1P1/1P2R3/8/8 w - - 0 1", act="plan",
  good=[("Rh3", "It wins, too, but Black's rook gets active with ...Rd6. Can your king go in first?", "Auch das gewinnt, aber der schwarze Turm wird mit ...Td6 aktiv. Kann dein König zuerst hinein?")],
  why=("Why is Kd5 better than Rh3?", "Warum ist Kd5 besser als Th3?",
       ("tie", "It attacks rook and pawn, and Black gets no counterplay.", "Es greift Turm und Bauer an, und Schwarz bekommt kein Gegenspiel.", True),
       ("mate", "It threatens mate.", "Es droht Matt.", False, "No: it wins the c5 pawn.", "Nein: Es gewinnt den Bauern c5."),
       ("h", "The h-file is closed.", "Die h-Linie ist geschlossen.", False, "It is open, but the rook is more useful on the e-file for now.", "Sie ist offen, aber der Turm ist im Moment auf der e-Linie nützlicher.")))
