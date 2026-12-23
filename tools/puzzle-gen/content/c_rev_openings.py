"""Learning Path, phase 4 (23.12.2026): own texts for the generated Openings exercises in the units.
Same helper as c_rev_principles (positions and ids stay). Changed levels go to "was" {"3": old level}.
The checkpoints and the final units are revised in phase 7."""
from c_rev_principles import apply_rev

REV = {}


def R(id, title, task, qs, hint, expl, take, level=None, opts=None, good=None, why=None, fb=None, act=None, skill=None):
    REV[id] = dict(title=title, task=task, qs=qs, hint=hint, expl=expl, take=take, level=level, opts=opts, good=good, why=why, fb=fb, act=act, skill=skill)


def apply(puzzles):
    apply_rev(puzzles, REV, "3")


# ================= Italian =================
R("lp-opp-ef039f", ("The pawn knocks on the door", "Der Bauer klopft an"),
  ("Black to move. White's pawn has just attacked your knight on c6. Where does the knight have a future?", "Schwarz am Zug. Der weisse Bauer hat gerade deinen Springer c6 angegriffen. Wo hat der Springer eine Zukunft?"),
  [("What does White threaten?", "Was droht Weiss?", "To take the knight on c6.", "Den Springer auf c6 zu schlagen."), ("On which side will your king need helpers?", "Auf welcher Seite braucht dein König Helfer?", "On the kingside.", "Am Königsflügel.")],
  [("Think of the square g6.", "Denk an das Feld g6.", "c6 g6")],
  ("...Ne7! saves the knight and starts a journey: from g6 it protects e5 and helps the king. On a7 the knight is safe but out of play. ...Nd4 looks brave, but after cxd4 exd4 Black has only one pawn for the piece. When a piece is chased, use the move to bring it to a better place.",
   "...Se7! rettet den Springer und beginnt eine Reise: Von g6 deckt er e5 und hilft dem König. Auf a7 ist der Springer sicher, aber ausser Spiel. ...Sd4 sieht mutig aus, aber nach cxd4 exd4 hat Schwarz nur einen Bauern für die Figur. Wird eine Figur vertrieben, nutze den Zug, um sie besser zu stellen."),
  ("Chased away? Go where the piece has a next move.", "Vertrieben? Geh dorthin, wo die Figur einen nächsten Zug hat."),
  opts=[("a", "...Nd4, jumping into the centre", "...Sd4, ins Zentrum springen", False, "cxd4 simply wins a piece for a pawn.", "cxd4 gewinnt einfach eine Figur für einen Bauern.", "Nd4"),
        ("b", "...Na7, attacking b5", "...Sa7, b5 angreifen", False, "The pawn on b5 is well protected, and the knight stands at the edge.", "Der Bauer b5 ist gut gedeckt, und der Springer steht am Rand.", "Na7"),
        ("c", "...Ne7, on the way to g6", "...Se7, unterwegs nach g6", True, "Right: safe and useful.", "Richtig: sicher und nützlich.", "Ne7")])

R("lp-mis-3b76a7", ("Something was forgotten", "Etwas wurde vergessen"),
  ("Black to move. White has just struck in the centre with d4. But what was attacked before that?", "Schwarz am Zug. Weiss hat gerade mit d4 im Zentrum zugeschlagen. Aber was war schon vorher angegriffen?"),
  [("What did your last move, ...b5, attack?", "Was hat dein letzter Zug ...b5 angegriffen?", "The bishop on a4.", "Den Läufer a4."), ("Does d4 create a bigger threat?", "Schafft d4 eine grössere Drohung?", "Only d5 on the next move, and that comes too late.", "Erst d5 im nächsten Zug, und das kommt zu spät.")],
  [("Look at the edge of the board.", "Schau an den Brettrand.", "a4 b5")],
  ("...bxa4! wins the bishop. White wanted to answer a threat with a stronger one, but d4 attacks only a pawn, and a bishop is worth more. Then d5 does attack two pieces, but ...Nxd5 solves the problem. Bc2 or Bb3 first, and d4 next move, was the right order.",
   "...bxa4! gewinnt den Läufer. Weiss wollte eine Drohung mit einer stärkeren beantworten, aber d4 greift nur einen Bauern an, und ein Läufer ist mehr wert. Danach greift d5 zwar zwei Figuren an, aber ...Sxd5 löst das Problem. Zuerst Lc2 oder Lb3 und im nächsten Zug d4: Das war die richtige Reihenfolge."),
  ("Before your own plan: what did the last move attack?", "Vor dem eigenen Plan: Was hat der letzte Zug angegriffen?"), level=2,
  fb=[("exd4", "Good for the centre, but something bigger hangs.", "Gut fürs Zentrum, aber etwas Grösseres hängt.")])

R("lp-cand-cdf5f8", ("Take or step back?", "Schlagen oder zurückgehen?"),
  ("Black to move. White's pawn on d4 attacks your bishop and e5. Do you exchange pawns or keep the tension?", "Schwarz am Zug. Der weisse Bauer d4 greift deinen Läufer und e5 an. Tauschst du die Bauern oder hältst du die Spannung?"),
  [("Which white pawn takes back after ...exd4?", "Welcher weisse Bauer schlägt nach ...exd4 zurück?", "The c-pawn.", "Der c-Bauer."), ("What does White's centre look like then?", "Wie sieht das weisse Zentrum dann aus?", "Pawns on d4 and e4 side by side.", "Bauern auf d4 und e4 nebeneinander.")],
  [("The bishop can keep looking at d4.", "Der Läufer kann weiter auf d4 schauen.", "b6 d4 e5")],
  ("...Bb6! saves the bishop, keeps the pawn on e5 and keeps d4 under pressure. ...exd4 cxd4 also saves it after ...Bb6, but then White has the full centre that c3 was meant to build. Exchanging in the centre helps the side that gets the better pawns afterwards.",
   "...Lb6! rettet den Läufer, behält den Bauern e5 und hält den Druck auf d4. Auch nach ...exd4 cxd4 kann der Läufer nach b6, aber dann hat Weiss das volle Zentrum, das c3 aufbauen sollte. Ein Tausch im Zentrum hilft der Seite, die danach die besseren Bauern hat."),
  ("Do not build your opponent's centre.", "Baue nicht das Zentrum deines Gegners."), level=3,
  good=[("exd4", "Playable, but White gets pawns on d4 and e4. Can you keep your own centre pawn?", "Spielbar, aber Weiss bekommt Bauern auf d4 und e4. Kannst du deinen eigenen Zentrumsbauern behalten?")],
  why=(("Why is ...Bb6 better than ...exd4?", "Warum ist ...Lb6 besser als ...exd4?"), ("Black keeps the pawn on e5 and the pressure on d4.", "Schwarz behält den Bauern e5 und den Druck auf d4."),
       ("...exd4 loses the bishop.", "...exd4 verliert den Läufer.", "No: after cxd4 the bishop can still go to b6.", "Nein: Nach cxd4 kann der Läufer immer noch nach b6."), ("...Bb6 wins a pawn.", "...Lb6 gewinnt einen Bauern.", "No: it is about the centre.", "Nein: Es geht um das Zentrum.")))

R("lp-cand-97ac78", ("Calm first", "Zuerst Ruhe"),
  ("White to move. The pawn on g5 attacks your bishop. You could retreat, or attack Black's bishop with b4. What is simplest and best?", "Weiss am Zug. Der Bauer g5 greift deinen Läufer an. Du könntest zurückgehen oder mit b4 den schwarzen Läufer angreifen. Was ist am einfachsten und besten?"),
  [("What does Black do after b4?", "Was macht Schwarz nach b4?", "For example the bishop goes to a7, and yours is still attacked.", "Zum Beispiel geht der Läufer nach a7, und deiner ist immer noch angegriffen."), ("What did ...g5 cost Black?", "Was hat ...g5 Schwarz gekostet?", "The pawn cover of the king.", "Den Bauernschutz des Königs.")],
  [("Keep the bishop and the long-term weakness.", "Behalte den Läufer und die dauerhafte Schwäche.", "h4 g3")],
  ("Bg3! The bishop is safe and looks at e5, and Black's king stays without its pawns for the rest of the game. After b4 ...Ba7 White still has to move the bishop, and the b-pawn has only made squares weak. Nxg5 gives a piece for two pawns, but too few white pieces are near the king. A weakness does not run away: first put things in order.",
   "Lg3! Der Läufer ist sicher und schaut auf e5, und der schwarze König bleibt für den Rest der Partie ohne seine Bauern. Nach b4 ...La7 muss Weiss den Läufer trotzdem ziehen, und der b-Bauer hat nur Felder geschwächt. Sxg5 gibt eine Figur für zwei Bauern, aber es stehen zu wenige weisse Figuren beim König. Eine Schwäche läuft nicht davon: Bring zuerst alles in Ordnung."),
  ("A lasting weakness gives you time.", "Eine dauerhafte Schwäche gibt dir Zeit."), level=2,
  good=[("b4", "A counter-attack, but after ...Ba7 your bishop still hangs. What is simpler?", "Ein Gegenangriff, aber nach ...La7 hängt dein Läufer immer noch. Was ist einfacher?")],
  why=(("Why is Bg3 better than b4?", "Warum ist Lg3 besser als b4?"), ("The bishop has to move anyway, and b4 only weakens your queenside.", "Der Läufer muss sowieso ziehen, und b4 schwächt nur deinen Damenflügel."),
       ("b4 loses a pawn at once.", "b4 verliert sofort einen Bauern.", "No: b4 is protected by c3.", "Nein: b4 ist von c3 gedeckt."), ("Bg3 attacks the queen.", "Lg3 greift die Dame an.", "No: it looks at e5.", "Nein: Er schaut auf e5.")),
  fb=[("Nxg5", "Two pawns for a piece, but who joins the attack after ...hxg5 Bxg5?", "Zwei Bauern für eine Figur, aber wer hilft beim Angriff nach ...hxg5 Lxg5?")])

R("lp-cand-76f286", ("Protect or count one move further?", "Decken oder einen Zug weiter rechnen?"),
  ("Black to move. Queen and bishop attack your knight on d5. ...Be6 protects it. Is there something stronger?", "Schwarz am Zug. Dame und Läufer greifen deinen Springer d5 an. ...Le6 deckt ihn. Gibt es etwas Stärkeres?"),
  [("What does ...Be6 leave unprotected?", "Was lässt ...Le6 ungedeckt?", "The pawn on b7.", "Den Bauern b7."), ("If White takes on d5, which black move attacks the queen on b3?", "Wenn Weiss auf d5 schlägt, welcher schwarze Zug greift die Dame b3 an?", "...Na5.", "...Sa5.")],
  [("After Bxd5 look at the edge.", "Schau nach Lxd5 an den Rand.", "d5 a5 b3")],
  ("...O-O! lets White take: Bxd5 Na5! attacks the queen, and she has no good square from which she still protects the bishop on d5. Bxf7+ Rxf7 costs White the good bishop, and the d3 pawn becomes weak. After ...Be6 Qxb7 Na5 the game is only equal. If a piece is attacked twice, first ask what happens if it is really taken.",
   "...O-O! lässt Weiss schlagen: Lxd5 Sa5! greift die Dame an, und sie hat kein gutes Feld mehr, von dem sie den Läufer d5 deckt. Lxf7+ Txf7 kostet Weiss den guten Läufer, und der Bauer d3 wird schwach. Nach ...Le6 Dxb7 Sa5 ist das Spiel nur ausgeglichen. Ist eine Figur zweimal angegriffen, frag zuerst, was passiert, wenn sie wirklich geschlagen wird."),
  ("Attacked does not always mean lost: count one move further.", "Angegriffen heisst nicht immer verloren: Rechne einen Zug weiter."),
  good=[("Be6", "It protects the knight but gives up b7. What happens if you let White take on d5?", "Das deckt den Springer, gibt aber b7 auf. Was passiert, wenn du Weiss auf d5 schlagen lässt?")],
  why=(("Why can Black castle here?", "Warum kann Schwarz hier rochieren?"), ("After Bxd5 the move ...Na5 attacks the queen that protects the bishop.", "Nach Lxd5 greift ...Sa5 die Dame an, die den Läufer deckt."),
       ("White may not take on d5.", "Weiss darf auf d5 nicht schlagen.", "White may, but ...Na5 follows.", "Weiss darf, aber es folgt ...Sa5."), ("Castling protects the knight.", "Die Rochade deckt den Springer.", "No: only the queen on d8 protects it.", "Nein: Nur die Dame d8 deckt ihn.")))

# ================= Sicilian =================
R("lp-opp-5f92b1", ("The pinned knight", "Der gefesselte Springer"),
  ("Black to move. Two white pieces look at your knight on c6, and it is pinned. Which move deals with that?", "Schwarz am Zug. Zwei weisse Figuren schauen auf deinen Springer c6, und er ist gefesselt. Welcher Zug löst das?"),
  [("What happens if White takes on c6 twice?", "Was passiert, wenn Weiss zweimal auf c6 schlägt?", "Bxc6 comes with check and attacks the rook on a8.", "Lxc6 kommt mit Schach und greift den Turm a8 an."), ("Which piece can protect c6 and end the pin?", "Welche Figur kann c6 decken und die Fesselung beenden?", "The bishop on c8.", "Der Läufer c8.")],
  [("Put a piece between king and bishop.", "Stell eine Figur zwischen König und Läufer.", "c6 d7", "b5e8")],
  ("...Bd7! ends the pin and protects c6. After a careless move like ...Be7 White plays exd5 and Nxc6, and Bxc6+ hits king and rook. ...Nxe4 wins a pawn but leaves c6 to its fate. In the Open Sicilian the knight on c6 is often the piece that both sides fight for: count its attackers every time White develops.",
   "...Ld7! beendet die Fesselung und deckt c6. Nach einem sorglosen Zug wie ...Le7 spielt Weiss exd5 und Sxc6, und Lxc6+ trifft König und Turm. ...Sxe4 gewinnt einen Bauern, überlässt aber c6 seinem Schicksal. In der offenen Sizilianischen Partie kämpfen oft beide Seiten um den Springer c6: Zähle seine Angreifer bei jedem weissen Entwicklungszug."),
  ("A pinned piece needs help before you go on.", "Eine gefesselte Figur braucht Hilfe, bevor du weitermachst."),
  opts=[("a", "...Be7, preparing to castle", "...Le7, die Rochade vorbereiten", False, "exd5 and Nxc6 follow, and the bishop on b5 wins the rook in the corner.", "Es folgen exd5 und Sxc6, und der Läufer b5 gewinnt den Turm in der Ecke.", "Be7"),
        ("b", "...Bd7, ending the pin", "...Ld7, die Fesselung beenden", True, "Right: c6 is protected, and the knight may move again.", "Richtig: c6 ist gedeckt, und der Springer darf wieder ziehen.", "Bd7"),
        ("c", "...Nxe4, taking a pawn", "...Sxe4, einen Bauern nehmen", False, "White answers Nxc6 bxc6 Bxc6+, and your rook on a8 falls.", "Weiss antwortet Sxc6 bxc6 Lxc6+, und dein Turm a8 fällt.", "Nxe4")])

R("lp-cand-101757", ("Which way back?", "Auf welchem Weg zurück?"),
  ("White to move. The pawn on b4 attacks your knight. Your queen and the knight on d4 are well placed. Which moves are good?", "Weiss am Zug. Der Bauer b4 greift deinen Springer an. Deine Dame und der Springer d4 stehen gut. Welche Züge sind gut?"),
  [("Which piece supports the knight on d4 besides the queen?", "Welche Figur kann den Springer d4 neben der Dame stützen?", "A knight on e2.", "Ein Springer auf e2."), ("What do you get for a knight on d5?", "Was bekommst du für einen Springer auf d5?", "One pawn, and the e-file. Black can close up quickly.", "Einen Bauern und die e-Linie. Schwarz kann sich schnell sichern.")],
  [("Look for squares with a next move: e3 or d4.", "Such Felder mit einem nächsten Zug: e3 oder d4.", "e2 d1 d4 e3")],
  ("Nce2 supports d4 and keeps the pieces together. Nd1 plans Ne3, from where the knight looks at d5 and f5. On a4 the knight stands at the edge without a target. The sacrifice Nd5 is a real Sicilian idea, but here Black's king is not in danger, and a piece is too much. Know the typical sacrifice, and check each time whether the position supports it.",
   "Sce2 stützt d4 und hält die Figuren zusammen. Sd1 plant Se3, von wo der Springer auf d5 und f5 schaut. Auf a4 steht der Springer am Rand ohne Ziel. Das Opfer Sd5 ist eine echte sizilianische Idee, aber hier ist der schwarze König nicht in Gefahr, und eine Figur ist zu viel. Kenne das typische Opfer und prüfe jedes Mal, ob die Stellung dazu passt."),
  ("A typical sacrifice still has to be checked.", "Auch ein typisches Opfer muss man prüfen."), level=3,
  opts=[("e2", "Nce2, supporting d4", "Sce2, d4 stützen", True, "Good: the pieces protect each other.", "Gut: Die Figuren decken einander.", "Nce2"),
        ("d5", "Nd5, the famous sacrifice", "Sd5, das bekannte Opfer", False, "exd5 exd5 opens the e-file, but ...h6 and ...Nxd5 give Black time.", "exd5 exd5 öffnet die e-Linie, aber ...h6 und ...Sxd5 geben Schwarz Zeit.", "Nd5"),
        ("d1", "Nd1, on the way to e3", "Sd1, unterwegs nach e3", True, "Good, too: a step back with a plan.", "Auch gut: ein Schritt zurück mit Plan.", "Nd1")])

R("lp-cand-acfd4e", ("The guard has gone", "Der Wächter ist weg"),
  ("White to move. Black's dark-squared bishop has just been traded. Which pawn has lost its best protector?", "Weiss am Zug. Der schwarzfeldrige Läufer von Schwarz ist gerade getauscht. Welcher Bauer hat seinen besten Beschützer verloren?"),
  [("What is the weak pawn of this structure?", "Was ist der schwache Bauer dieser Struktur?", "The backward pawn on d6.", "Der rückständige Bauer d6."), ("Which of your pieces is not playing yet?", "Welche deiner Figuren spielt noch nicht mit?", "The knight on a3.", "Der Springer a3.")],
  [("Bring the knight from the edge against d6.", "Bring den Springer vom Rand gegen d6.", "a3 d6")],
  ("Nc4! brings the knight from the edge to the best square and attacks d6 together with the queen. Bxf6 at once removes a defender of d5, but Black's queen recaptures and gets active, and d6 can still be held. In the Sicilian with ...e5 the pawn on d6 is the target for the whole game: every trade of its guards helps White.",
   "Sc4! bringt den Springer vom Rand auf das beste Feld und greift zusammen mit der Dame d6 an. Sofort Lxf6 beseitigt einen Verteidiger von d5, aber die schwarze Dame schlägt zurück und wird aktiv, und d6 lässt sich noch halten. In der Sizilianischen Partie mit ...e5 ist der Bauer d6 während der ganzen Partie das Ziel: Jeder Abtausch seiner Wächter hilft Weiss."),
  ("When a guard leaves, attack what it guarded.", "Geht ein Wächter, greif an, was er bewacht hat."), level=3,
  good=[("Bxf6", "A thematic trade, but the queen on f6 gets active. Which move attacks d6 a second time?", "Ein typischer Tausch, aber die Dame auf f6 wird aktiv. Welcher Zug greift d6 ein zweites Mal an?")],
  why=(("Why is Nc4 better than Bxf6?", "Warum ist Sc4 besser als Lxf6?"), ("It improves the worst piece and attacks d6 at once.", "Es verbessert die schlechteste Figur und greift sofort d6 an."),
       ("It threatens mate.", "Es droht Matt.", "No: the target is a pawn.", "Nein: Das Ziel ist ein Bauer."), ("Bxf6 loses a piece.", "Lxf6 verliert eine Figur.", "No: it is an even trade.", "Nein: Es ist ein gleicher Tausch.")))

# ================= French and Caro-Kann =================
R("lp-opp-eb7368", ("Everyone looks at one pawn", "Alle schauen auf einen Bauern"),
  ("White to move. Three black pieces aim at your pawn on d4. Which move keeps it safe?", "Weiss am Zug. Drei schwarze Figuren zielen auf deinen Bauern d4. Welcher Zug hält ihn?"),
  [("Who attacks d4, and who protects it?", "Wer greift d4 an, und wer deckt ihn?", "Attackers: queen and both knights. Defenders: queen and knight f3.", "Angreifer: Dame und beide Springer. Verteidiger: Dame und Springer f3."), ("Which of your pieces stands badly?", "Welche deiner Figuren steht schlecht?", "The knight on a3.", "Der Springer a3.")],
  [("The knight on the edge can help.", "Der Springer am Rand kann helfen.", "a3 d4")],
  ("Nc2! is the reason why the knight went to a3: it protects d4 a third time and leaves the edge, where ...Bxa3 would spoil your pawns. After O-O Black takes on d4 or on a3. Be3 protects d4, but b2 falls. In the French Advance everything turns around d4: count attackers and defenders before each move.",
   "Sc2! ist der Grund, warum der Springer nach a3 ging: Er deckt d4 ein drittes Mal und verlässt den Rand, wo ...Lxa3 deine Bauern verderben würde. Nach O-O schlägt Schwarz auf d4 oder a3. Le3 deckt d4, aber b2 fällt. In der französischen Vorstossvariante dreht sich alles um d4: Zähle vor jedem Zug Angreifer und Verteidiger."),
  ("Know the key pawn of your opening and count around it.", "Kenne den wichtigsten Bauern deiner Eröffnung und zähle dort."),
  opts=[("a", "Nc2, a third defender", "Sc2, ein dritter Verteidiger", True, "Right: d4 holds, and the knight stands better.", "Richtig: d4 hält, und der Springer steht besser.", "Nc2"),
        ("b", "O-O, king first", "O-O, zuerst der König", False, "Three attackers against two defenders: d4 falls.", "Drei Angreifer gegen zwei Verteidiger: d4 fällt.", "O-O"),
        ("c", "Be3, protecting with the bishop", "Le3, mit dem Läufer decken", False, "The bishop leaves b2 alone: ...Qxb2.", "Der Läufer lässt b2 im Stich: ...Dxb2.", "Be3")])

R("lp-cand-1e3563", ("The way out", "Der Weg hinaus"),
  ("White to move. You have won a pawn, but the knight on b7 is attacked. Which exit is better, a5 or c5?", "Weiss am Zug. Du hast einen Bauern gewonnen, aber der Springer b7 ist angegriffen. Welcher Ausgang ist besser, a5 oder c5?"),
  [("What happens on c5?", "Was passiert auf c5?", "Black trades, and your pawn on c5 becomes weak.", "Schwarz tauscht, und dein Bauer auf c5 wird schwach."), ("What does the knight attack from a5?", "Was greift der Springer von a5 an?", "The pawn on c6.", "Den Bauern c6.")],
  [("Prefer the square with a target.", "Nimm das Feld mit einem Ziel.", "c6 a5")],
  ("Na5! escapes and attacks c6. Usually a knight on the edge is a bad sign, but here it has a target and cannot be traded easily. Nc5 Nxc5 dxc5 leaves White with weak pawns on c5 and d3, and Black gets the pawn back or good play for it. If you have won something, choose the way that also keeps your structure healthy.",
   "Sa5! entkommt und greift c6 an. Meist ist ein Springer am Rand ein schlechtes Zeichen, aber hier hat er ein Ziel und lässt sich nicht leicht abtauschen. Sc5 Sxc5 dxc5 hinterlässt Weiss schwache Bauern auf c5 und d3, und Schwarz holt den Bauern zurück oder bekommt gutes Spiel dafür. Hast du etwas gewonnen, wähle den Weg, der auch deine Struktur gesund hält."),
  ("A knight on the edge is fine if it has a target.", "Ein Springer am Rand ist gut, wenn er ein Ziel hat."), level=3,
  good=[("Nc5", "It saves the knight, but after the trade your pawns are broken. Is there an exit with a target?", "Das rettet den Springer, aber nach dem Tausch sind deine Bauern zerrissen. Gibt es einen Ausgang mit Ziel?")],
  why=(("Why is Na5 better than Nc5?", "Warum ist Sa5 besser als Sc5?"), ("It attacks c6 and avoids a trade that spoils White's pawns.", "Es greift c6 an und vermeidet einen Tausch, der die weissen Bauern verdirbt."),
       ("It gives check.", "Es gibt Schach.", "No: it attacks a pawn.", "Nein: Es greift einen Bauern an."), ("Nc5 loses the knight for nothing.", "Sc5 verliert den Springer für nichts.", "No: the d4 pawn takes back.", "Nein: Der Bauer d4 schlägt zurück.")))

R("lp-cand-fddba5", ("The greedy queen again", "Wieder die gierige Dame"),
  ("White to move. Black's queen has taken on b2 and attacks your knight. How do you answer without losing time?", "Weiss am Zug. Die schwarze Dame hat auf b2 geschlagen und greift deinen Springer an. Wie antwortest du ohne Zeitverlust?"),
  [("Which black pawn is unprotected on the b-file?", "Welcher schwarze Bauer ist auf der b-Linie ungedeckt?", "b7.", "b7."), ("What happens to your rook if queens are traded on b1?", "Was passiert mit deinem Turm, wenn die Damen auf b1 getauscht werden?", "It lands on the open b-file.", "Er landet auf der offenen b-Linie.")],
  [("Offer a trade that helps your rook.", "Biete einen Tausch an, der deinem Turm hilft.", "b2 b7", "b1b7")],
  ("Qb1! offers the queens: after ...Qxb1+ Rxb1 the rook attacks b7 and wins the pawn back, and White is ahead in development. If Black takes on c3 with check, Bd2 follows, and the queen is in trouble. Nb5 looks sharp, but ...c4 closes the position and keeps the extra pawn. A queen trade can be an active move if your pieces are better developed.",
   "Db1! bietet die Damen an: Nach ...Dxb1+ Txb1 greift der Turm b7 an und holt den Bauern zurück, und Weiss ist besser entwickelt. Schlägt Schwarz mit Schach auf c3, folgt Ld2, und die Dame ist in Not. Sb5 sieht scharf aus, aber ...c4 schliesst die Stellung und behält den Mehrbauern. Ein Damentausch kann ein aktiver Zug sein, wenn deine Figuren besser entwickelt sind."),
  ("A trade can win time.", "Ein Tausch kann Zeit gewinnen."),
  good=[("Nb5", "Active, but ...c4 keeps the pawn and closes the game. Can you use the b-file?", "Aktiv, aber ...c4 behält den Bauern und schliesst das Spiel. Kannst du die b-Linie nutzen?")],
  why=(("Why is Qb1 better than Nb5?", "Warum ist Db1 besser als Sb5?"), ("After the trade the rook stands on the open file and attacks b7.", "Nach dem Tausch steht der Turm auf der offenen Linie und greift b7 an."),
       ("It traps the queen.", "Es fängt die Dame.", "No: she can trade or leave.", "Nein: Sie kann tauschen oder weggehen."), ("Nb5 loses a piece.", "Sb5 verliert eine Figur.", "No: it only leaves Black the extra pawn.", "Nein: Es lässt Schwarz nur den Mehrbauern.")))

R("lp-cand-32ee1b", ("Which jump must you stop?", "Welchen Sprung musst du verhindern?"),
  ("Black to move. You can take back a pawn on e5. But what would White's knight on a3 like to do?", "Schwarz am Zug. Du kannst auf e5 einen Bauern zurückholen. Aber was möchte der weisse Springer a3?"),
  [("Which squares can the knight on a3 reach?", "Welche Felder erreicht der Springer a3?", "b5, c2, c4 and b1.", "b5, c2, c4 und b1."), ("What does it attack from b5?", "Was greift er von b5 an?", "Your queen, and it looks at d6.", "Deine Dame, und er schaut auf d6.")],
  [("Take away b5.", "Nimm b5 weg.", "b5 c7 d6")],
  ("...a6! takes the square b5 away, and the pawn on e5 will not run. After ...Nxe5 at once Nb5! hits the queen, and White gets the initiative. In the French Black often wins back the centre pawns slowly. Prophylaxis means here: first stop the strongest reply, then collect.",
   "...a6! nimmt das Feld b5 weg, und der Bauer e5 läuft nicht davon. Nach sofortigem ...Sxe5 trifft Sb5! die Dame, und Weiss bekommt die Initiative. Im Franzosen holt Schwarz die Zentrumsbauern oft langsam zurück. Prophylaxe heisst hier: zuerst die stärkste Antwort verhindern, dann kassieren."),
  ("The pawn stays; the jump comes at once. Stop the jump.", "Der Bauer bleibt, der Sprung kommt sofort. Stopp den Sprung."), level=3,
  good=[("Nxe5", "It wins the pawn back, but Nb5 comes with tempo. Can you prevent that first?", "Das holt den Bauern zurück, aber Sb5 kommt mit Tempo. Kannst du das zuerst verhindern?")],
  why=(("Why is ...a6 better than ...Nxe5?", "Warum ist ...a6 besser als ...Sxe5?"), ("It stops Nb5, and the pawn on e5 stays weak.", "Es verhindert Sb5, und der Bauer e5 bleibt schwach."),
       ("...Nxe5 loses the knight.", "...Sxe5 verliert den Springer.", "No: it only allows Nb5.", "Nein: Es erlaubt nur Sb5."), ("It prepares castling.", "Es bereitet die Rochade vor.", "No: the point is the square b5.", "Nein: Es geht um das Feld b5.")))

# ================= London =================
R("lp-opp-c4491a", ("Two pieces, one pawn", "Zwei Figuren, ein Bauer"),
  ("White to move. Before you choose, look from Black's side. Which black move hurts most?", "Weiss am Zug. Bevor du wählst, schau von der schwarzen Seite. Welcher schwarze Zug tut am meisten weh?"),
  [("Which two white pieces could one pawn attack?", "Welche zwei weissen Figuren könnte ein Bauer angreifen?", "The bishop on d3 and the knight on f3.", "Den Läufer d3 und den Springer f3."), ("From which square?", "Von welchem Feld?", "From e4.", "Von e4.")],
  [("Look for a pawn fork.", "Such eine Bauerngabel.", "e4 d3 f3")],
  ("Black threatens ...e4, a pawn fork against bishop and knight. White's best answer is b4: the bishop on c5 must move, and then b5 chases the knight on c6, so White gets time to defend. ...exf4 opens the e-file for White's rook, and ...Bh3 allows Nxe5. In every opening with a black pawn on e5 ask: is ...e4 a threat?",
   "Schwarz droht ...e4, eine Bauerngabel gegen Läufer und Springer. Die beste weisse Antwort ist b4: Der Läufer c5 muss ziehen, und dann vertreibt b5 den Springer c6, sodass Weiss Zeit zur Verteidigung gewinnt. ...exf4 öffnet dem weissen Turm die e-Linie, und ...Lh3 erlaubt Sxe5. Frag in jeder Eröffnung mit einem schwarzen Bauern auf e5: Droht ...e4?"),
  ("Pawns fork, too: watch the square in front of them.", "Auch Bauern gabeln: Achte auf das Feld vor ihnen."),
  opts=[("a", "...e4, attacking bishop and knight", "...e4, Läufer und Springer angreifen", True, "Yes: one of them would be lost.", "Ja: Eine der beiden ginge verloren."),
        ("b", "...Bh3, attacking the rook", "...Lh3, den Turm angreifen", False, "White can answer Nxe5. ...e4 wins a piece.", "Weiss kann mit Sxe5 antworten. ...e4 gewinnt eine Figur."),
        ("c", "...exf4, opening the position", "...exf4, die Stellung öffnen", False, "Then Re1+ comes with check, and Black can no longer castle comfortably.", "Dann kommt Te1+ mit Schach, und Schwarz kann nicht mehr bequem rochieren.")])

R("lp-plan-579a14", ("After the raid on b2", "Nach dem Raubzug auf b2"),
  ("White to move. Black's queen has taken on b2 and attacks your rook in the corner. Which move protects it and helps your development?", "Weiss am Zug. Die schwarze Dame hat auf b2 geschlagen und greift deinen Turm in der Ecke an. Welcher Zug deckt ihn und hilft deiner Entwicklung?"),
  [("Which piece could protect a1 if the first row were free?", "Welche Figur könnte a1 decken, wenn die erste Reihe frei wäre?", "The queen on d1.", "Die Dame d1."), ("Which piece stands in her way?", "Welche Figur steht ihr im Weg?", "The knight on b1.", "Der Springer b1.")],
  [("Move the knight to a square where it stays useful.", "Zieh den Springer auf ein Feld, wo er nützlich bleibt.", "b1 a1", "d1a1")],
  ("Nd2! opens the first row, so the queen protects the rook, and castling comes next. On a3 the knight does the same job, but ...Qc3+ hits king and knight. Qd4 offers a trade, but ...Qc1+ breaks it with check. White has given b2 for time: use it to finish development, not for single threats.",
   "Sd2! macht die erste Reihe frei, die Dame deckt den Turm, und als Nächstes kommt die Rochade. Auf a3 leistet der Springer dasselbe, aber ...Dc3+ trifft König und Springer. Dd4 bietet einen Tausch an, aber ...Dc1+ stört mit Schach. Weiss hat b2 für Zeit gegeben: Nutze sie, um die Entwicklung abzuschliessen, nicht für einzelne Drohungen."),
  ("Protect by developing, and avoid squares with a check behind them.", "Decke durch Entwicklung und meide Felder, die ein Schach erlauben."),
  opts=[("a", "Nd2, opening the first row", "Sd2, die erste Reihe öffnen", True, "Right: rook protected, castling next.", "Richtig: Turm gedeckt, Rochade folgt.", "Nd2"),
        ("b", "Qd4, offering a queen trade", "Dd4, Damentausch anbieten", False, "...Qc1+ comes first, and White loses the right to castle.", "Zuerst kommt ...Dc1+, und Weiss verliert die Rochade.", "Qd4"),
        ("c", "Na3, opening the first row", "Sa3, die erste Reihe öffnen", False, "...Qc3+ attacks king and knight.", "...Dc3+ greift König und Springer an.", "Na3")])

R("lp-cand-44c850", ("Weaken the support", "Schwäche die Stütze"),
  ("White to move. Black still wants the pawn fork on e4. Do you take on e5, or first chase the piece that supports it?", "Weiss am Zug. Schwarz will immer noch die Bauerngabel auf e4. Schlägst du auf e5, oder vertreibst du zuerst die Figur, die e5 stützt?"),
  [("Which black pieces and pawns protect e5?", "Was deckt bei Schwarz e5?", "The knight on c6 and the pawn on f6.", "Der Springer c6 und der Bauer f6."), ("Which of them can you chase?", "Was davon kannst du vertreiben?", "The knight.", "Den Springer.")],
  [("The b-pawn can go on.", "Der b-Bauer kann weiter.", "c6 e5")],
  ("b5! drives the knight from c6, and after fxe5 next Black can no longer hold the centre easily. If White takes at once, ...fxe5 restores the threat of the fork, and Black's rook gets the f-file. The order matters: first remove the defender, then open the centre.",
   "b5! vertreibt den Springer von c6, und nach fxe5 im nächsten Zug kann Schwarz das Zentrum nicht mehr leicht halten. Schlägt Weiss sofort, droht nach ...fxe5 wieder die Gabel, und der schwarze Turm bekommt die f-Linie. Die Reihenfolge zählt: zuerst den Verteidiger entfernen, dann das Zentrum öffnen."),
  ("First the defender, then the target.", "Zuerst der Verteidiger, dann das Ziel."), level=3,
  good=[("fxe5", "Playable, but ...fxe5 renews the threat ...e4. Which move weakens e5 first?", "Spielbar, aber ...fxe5 erneuert die Drohung ...e4. Welcher Zug schwächt zuerst e5?")],
  why=(("Why is b5 better than fxe5 at once?", "Warum ist b5 besser als sofort fxe5?"), ("The knight on c6 leaves, and e5 loses a defender.", "Der Springer c6 geht weg, und e5 verliert einen Verteidiger."),
       ("b5 traps the bishop on b6.", "b5 fängt den Läufer b6.", "No: the target is the knight.", "Nein: Das Ziel ist der Springer."), ("fxe5 loses the knight on f3 at once.", "fxe5 verliert sofort den Springer f3.", "No: but the threat of a fork stays.", "Nein: Aber die drohende Gabel bleibt.")))

R("lp-cand-c01c11", ("Back, but not all the way", "Zurück, aber nicht ganz"),
  ("Black to move. The pawn on b4 attacks your bishop. Which retreat helps you castle?", "Schwarz am Zug. Der Bauer b4 greift deinen Läufer an. Welcher Rückzug hilft dir zu rochieren?"),
  [("What stands between king and rook?", "Was steht zwischen König und Turm?", "Nothing, if the bishop does not go to f8.", "Nichts, wenn der Läufer nicht nach f8 geht."), ("Can you take on b4 with a piece?", "Kannst du mit einer Figur auf b4 schlagen?", "No: after Bxd7+ and cxb4 you lose material.", "Nein: Nach Lxd7+ und cxb4 verlierst du Material.")],
  [("Keep the way free for castling.", "Halte den Weg für die Rochade frei.", "e7 e8")],
  ("...Be7! and Black castles next. On f8 the bishop is safe, too, but it blocks the rook, and Black loses two moves. ...Nxb4 is a mistake: Bxd7+ comes first. A retreat is not a loss of time if the piece still does a job afterwards. The pawn on b4 has also left the square c4 behind for Black's pieces.",
   "...Le7! und als Nächstes rochiert Schwarz. Auf f8 ist der Läufer auch sicher, aber er versperrt den Turm, und Schwarz verliert zwei Züge. ...Sxb4 ist ein Fehler: Zuerst kommt Lxd7+. Ein Rückzug ist kein Zeitverlust, wenn die Figur danach noch eine Aufgabe hat. Der Bauer b4 hat ausserdem das Feld c4 den schwarzen Figuren überlassen."),
  ("Retreat to a square that does not block your own plans.", "Zieh auf ein Feld zurück, das deine eigenen Pläne nicht stört."), level=2,
  good=[("Bf8", "Safe, but now the bishop stands in the way of castling. One square less far?", "Sicher, aber jetzt steht der Läufer der Rochade im Weg. Ein Feld weniger weit?")],
  why=(("Why is ...Be7 better than ...Bf8?", "Warum ist ...Le7 besser als ...Lf8?"), ("Black can castle at once.", "Schwarz kann sofort rochieren."),
       ("On f8 the bishop is attacked.", "Auf f8 ist der Läufer angegriffen.", "No: it is only in the way.", "Nein: Er steht nur im Weg."), ("...Be7 wins the b4 pawn.", "...Le7 gewinnt den Bauern b4.", "No: b4 is protected by c3.", "Nein: b4 ist von c3 gedeckt.")),
  fb=[("Nxb4", "Bxd7+ comes first, and the knight on b4 is lost.", "Zuerst kommt Lxd7+, und der Springer b4 geht verloren.")])

R("lp-cand-3649d9", ("The knight at the edge", "Der Springer am Rand"),
  ("Black to move. The pawn on g4 attacks your knight on h5. ...g5 attacks a bishop in return. Which is better?", "Schwarz am Zug. Der Bauer g4 greift deinen Springer h5 an. ...g5 greift im Gegenzug einen Läufer an. Was ist besser?"),
  [("What does White take after ...g5?", "Was schlägt Weiss nach ...g5?", "Bxg5 fxg5 gxh5: Black's king has no pawns in front.", "Lxg5 fxg5 gxh5: Der schwarze König hat keine Bauern mehr vor sich."), ("Which safe square does the knight have?", "Welches sichere Feld hat der Springer?", "g7.", "g7.")],
  [("A small step is enough.", "Ein kleiner Schritt genügt.", "h5 g7")],
  ("...Ng7! saves the knight, and Black's pawns on f6 and g6 stay together. White's own pawn on g4 now looks advanced and can be attacked with ...h5. ...g5 leads to an exchange where Black's king loses its cover: Bxg5 fxg5 gxh5. A counter-attack is only good if you like the position at the end of it.",
   "...Sg7! rettet den Springer, und die schwarzen Bauern f6 und g6 bleiben zusammen. Der weisse Bauer g4 steht jetzt weit vorn und kann mit ...h5 angegriffen werden. ...g5 führt zu einem Tausch, nach dem der schwarze König seinen Schutz verliert: Lxg5 fxg5 gxh5. Ein Gegenangriff ist nur gut, wenn dir die Stellung am Ende gefällt."),
  ("Calculate a counter-attack to its end.", "Rechne einen Gegenangriff bis zum Ende."), level=2,
  good=[("g5", "It counter-attacks, but Bxg5 fxg5 gxh5 opens your king. Is there a calm square for the knight?", "Ein Gegenangriff, aber Lxg5 fxg5 gxh5 öffnet deinen König. Gibt es ein ruhiges Feld für den Springer?")],
  why=(("Why is ...Ng7 better than ...g5?", "Warum ist ...Sg7 besser als ...g5?"), ("The pawns in front of the king stay together.", "Die Bauern vor dem König bleiben zusammen."),
       ("...g5 loses the queen.", "...g5 verliert die Dame.", "No: it costs the king's cover.", "Nein: Es kostet den Schutz des Königs."), ("...Ng7 attacks the bishop.", "...Sg7 greift den Läufer an.", "No: it is a calm retreat.", "Nein: Es ist ein ruhiger Rückzug.")))

R("lp-cand-34519e", ("The pawn that wants to be taken", "Der Bauer, der geschlagen werden will"),
  ("Black to move. The a5 pawn attacks your queen, and you can take it with the knight. Should you?", "Schwarz am Zug. Der Bauer a5 greift deine Dame an, und du kannst ihn mit dem Springer schlagen. Solltest du?"),
  [("What does White attack after ...Nxa5 dxc5?", "Was greift Weiss nach ...Sxa5 dxc5 an?", "Your queen again, and b4 is coming against the knight.", "Wieder deine Dame, und b4 kommt gegen den Springer."), ("Which black piece stands loose at the edge already?", "Welche schwarze Figur steht schon lose am Rand?", "The knight on h5.", "Der Springer h5.")],
  [("Two knights on the edge are one too many.", "Zwei Springer am Rand sind einer zu viel.", "a5 h5")],
  ("...Qd8! steps back and keeps the threat to take on f4. After ...Nxa5 dxc5 the queen must move again, and b4 chases the knight, while Black's other pieces still wait at home. Going back to the first square is not a shame: White has spent moves on the a-pawn, too.",
   "...Dd8! geht zurück und behält die Drohung, auf f4 zu schlagen. Nach ...Sxa5 dxc5 muss die Dame noch einmal ziehen, und b4 jagt den Springer, während die übrigen schwarzen Figuren zu Hause warten. Auf das Ausgangsfeld zurückzugehen ist keine Schande: Auch Weiss hat Züge für den a-Bauern verbraucht."),
  ("A free pawn that scatters your pieces is not free.", "Ein Gratisbauer, der deine Figuren zerstreut, ist nicht gratis."), level=3,
  good=[("Nxa5", "A pawn, but dxc5 and b4 gain time against queen and knight. What is calmer?", "Ein Bauer, aber dxc5 und b4 gewinnen Zeit gegen Dame und Springer. Was ist ruhiger?")],
  why=(("Why is ...Qd8 better than ...Nxa5?", "Warum ist ...Dd8 besser als ...Sxa5?"), ("Black keeps the pieces together and still attacks f4.", "Schwarz hält die Figuren zusammen und greift weiter f4 an."),
       ("...Nxa5 is not legal.", "...Sxa5 ist nicht erlaubt.", "It is legal, but it costs time.", "Es ist erlaubt, kostet aber Zeit."), ("...Qd8 wins the a5 pawn by force.", "...Dd8 gewinnt den Bauern a5 zwangsläufig.", "No: it saves the queen and keeps order.", "Nein: Es rettet die Dame und hält Ordnung.")))

# ================= Colle =================
R("lp-cand-9b80a0", ("Hold the front pawn", "Halte den vordersten Bauern"),
  ("White to move. The queen attacks your pawn on e5, and the knight joins in as soon as the pin ends. Do you protect it or strike with e4?", "Weiss am Zug. Die Dame greift deinen Bauern e5 an, und der Springer hilft mit, sobald die Fesselung weg ist. Deckst du ihn, oder schlägst du mit e4 zu?"),
  [("What does the e5 pawn take from Black?", "Was nimmt der Bauer e5 Schwarz weg?", "The square f6 for a knight.", "Das Feld f6 für einen Springer."), ("Which pawn can support it?", "Welcher Bauer kann ihn stützen?", "The f-pawn.", "Der f-Bauer.")],
  [("Build a small chain.", "Bau eine kleine Kette.", "e5 f4")],
  ("f4! protects e5, and White has space on the kingside, where the attack will come. After e4 Black plays ...a6, chases the bishop back with ...b5 and takes on e5. In the Colle e4 is the main break, but it is no law: here the pawn has already gone to e5, and the plan has changed.",
   "f4! deckt e5, und Weiss hat Raum am Königsflügel, wo der Angriff kommen wird. Nach e4 spielt Schwarz ...a6, treibt den Läufer mit ...b5 zurück und schlägt auf e5. Im Colle ist e4 der wichtigste Hebel, aber kein Gesetz: Hier ist der Bauer schon auf e5, und der Plan hat sich geändert."),
  ("When the structure changes, change the plan.", "Ändert sich die Struktur, ändere den Plan."), level=3,
  good=[("e4", "The usual Colle break, but the pawn on e5 falls after ...a6 and ...b5. How do you keep it?", "Der übliche Colle-Hebel, aber der Bauer e5 fällt nach ...a6 und ...b5. Wie behältst du ihn?")],
  why=(("Why is f4 better than e4?", "Warum ist f4 besser als e4?"), ("The pawn on e5 holds and takes f6 from Black.", "Der Bauer e5 hält und nimmt Schwarz das Feld f6."),
       ("e4 is not a legal move.", "e4 ist kein erlaubter Zug.", "It is legal, but e5 gets lost.", "Er ist erlaubt, aber e5 geht verloren."), ("f4 attacks the queen.", "f4 greift die Dame an.", "No: it protects.", "Nein: Es deckt.")))

R("lp-cand-184dbc", ("Undermine the chain", "Untergrabe die Kette"),
  ("Black to move. White has an extra pawn on c5, and b4 holds it. How do you get play?", "Schwarz am Zug. Weiss hat einen Mehrbauern auf c5, und b4 hält ihn. Wie bekommst du Spiel?"),
  [("What is the base of White's pawns on c5 and b4?", "Worauf stützen sich die weissen Bauern c5 und b4?", "On c3 and b4.", "Auf c3 und b4."), ("Which black pawn can attack b4?", "Welcher schwarze Bauer kann b4 angreifen?", "The a-pawn.", "Der a-Bauer.")],
  [("Hit the pawn that supports the other.", "Triff den Bauern, der den anderen stützt.", "b4 c5")],
  ("...a5! attacks b4. If White answers b5, the knight jumps to e5, and c3 and c5 become weak. If White lets you take, the chain falls apart. ...Rad8 is a normal move, but White gets time for e4 and keeps the pawn. A pawn chain that has grabbed material is attacked at its base, and at once.",
   "...a5! greift b4 an. Antwortet Weiss b5, springt der Springer nach e5, und c3 und c5 werden schwach. Lässt Weiss dich schlagen, zerfällt die Kette. ...Tad8 ist ein normaler Zug, aber Weiss bekommt Zeit für e4 und behält den Bauern. Eine Bauernkette, die Material festhält, greift man an der Basis an, und zwar sofort."),
  ("Attack the supporter before the chain is firm.", "Greif die Stütze an, bevor die Kette fest ist."), level=3,
  good=[("Rad8", "Natural, but White plays e4 and stays a pawn up. What can you attack at once?", "Natürlich, aber Weiss spielt e4 und behält den Mehrbauern. Was kannst du sofort angreifen?")],
  why=(("Why is ...a5 better than ...Rad8?", "Warum ist ...a5 besser als ...Tad8?"), ("It attacks the pawn that holds c5, before White is ready.", "Es greift den Bauern an, der c5 hält, bevor Weiss bereit ist."),
       ("It wins the queen.", "Es gewinnt die Dame.", "No: it is about pawns.", "Nein: Es geht um Bauern."), ("...Rad8 loses the rook.", "...Tad8 verliert den Turm.", "No: it is only too slow.", "Nein: Es ist nur zu langsam.")))

R("lp-cand-a1b766", ("Storm on the way", "Ein Sturm zieht auf"),
  ("Black to move. White's rook on f3 and the pawn on g4 announce an attack. Do you trade on e5 or bring your last bishop into play?", "Schwarz am Zug. Der weisse Turm f3 und der Bauer g4 kündigen einen Angriff an. Tauschst du auf e5, oder bringst du deinen letzten Läufer ins Spiel?"),
  [("Which file opens for White after ...Bxe5 fxe5?", "Welche Linie öffnet sich für Weiss nach ...Lxe5 fxe5?", "The f-file, with the rook already on it.", "Die f-Linie, und der Turm steht schon dort."), ("Which central square would your knight like?", "Welches Zentrumsfeld hätte dein Springer gern?", "e4.", "e4.")],
  [("Support e4.", "Stütze e4.", "e4 b7", "b7e4")],
  ("...Bb7! finishes development and supports ...Ne4, the best answer to an attack on the wing. ...Bxe5 fxe5 gives up the bishop that guards the dark squares, attacks your own knight on f6 and opens the f-file for the rook. Under attack do not open lines on the side where your opponent is stronger.",
   "...Lb7! schliesst die Entwicklung ab und stützt ...Se4, die beste Antwort auf einen Flügelangriff. ...Lxe5 fxe5 gibt den Läufer her, der die dunklen Felder bewacht, der Bauer greift deinen eigenen Springer f6 an, und die f-Linie öffnet sich für den Turm. Öffne unter Angriff keine Linien auf der Seite, auf der dein Gegner stärker ist."),
  ("Against a wing attack: a piece in the centre, no open files.", "Gegen einen Flügelangriff: eine Figur ins Zentrum, keine offenen Linien."),
  good=[("Bxe5", "It trades a strong knight, but fxe5 opens the f-file. Which move prepares ...Ne4?", "Das tauscht einen starken Springer, aber fxe5 öffnet die f-Linie. Welcher Zug bereitet ...Se4 vor?")],
  why=(("Why is ...Bb7 better than ...Bxe5?", "Warum ist ...Lb7 besser als ...Lxe5?"), ("It supports ...Ne4 and keeps the f-file closed.", "Es stützt ...Se4 und hält die f-Linie geschlossen."),
       ("It attacks the rook on f3.", "Es greift den Turm f3 an.", "No: the d5 pawn is in the way.", "Nein: Der Bauer d5 steht im Weg."), ("...Bxe5 loses a piece.", "...Lxe5 verliert eine Figur.", "No: the f-pawn takes back, but the file opens.", "Nein: Der f-Bauer schlägt zurück, aber die Linie öffnet sich.")))

# ================= Grand Prix =================
R("lp-plan-a81e1c", ("Before you castle", "Bevor du rochierst"),
  ("White to move. Your pawn on e5 is attacked, and the black bishop on d7 looks at yours on b5. Which move uses the moment?", "Weiss am Zug. Dein Bauer e5 ist angegriffen, und der schwarze Läufer d7 schaut auf deinen auf b5. Welcher Zug nutzt den Moment?"),
  [("What happens if the knight on c6 takes on e5?", "Was passiert, wenn der Springer c6 auf e5 schlägt?", "The bishop on d7 is suddenly open against b5.", "Der Läufer d7 schaut plötzlich frei auf b5."), ("Which black piece can you pin?", "Welche schwarze Figur kannst du fesseln?", "The knight on e7, to the queen.", "Den Springer e7 an die Dame.")],
  [("Develop with a pin.", "Entwickle mit einer Fesselung.", "e7 g5", "g5d8")],
  ("Bg5! develops the last minor piece and pins the knight on e7, so Black has no time for tricks. After ...Re8 the move Qd6 follows with strong pressure. If White castles first, ...Nxe5 Nxe5 Bxb5 wins the pawn back with an equal game. Castling is usually right, but a move with a threat may come first.",
   "Lg5! entwickelt die letzte Leichtfigur und fesselt den Springer e7, darum hat Schwarz keine Zeit für Tricks. Nach ...Te8 folgt Dd6 mit starkem Druck. Rochiert Weiss zuerst, holt ...Sxe5 Sxe5 Lxb5 den Bauern mit ausgeglichenem Spiel zurück. Die Rochade ist meist richtig, aber ein Zug mit Drohung darf vorher kommen."),
  ("Check the tactics before a routine move.", "Prüfe die Taktik vor einem Routinezug."),
  opts=[("a", "O-O, king safety first", "O-O, zuerst die Königssicherheit", False, "...Nxe5! Nxe5 Bxb5, and your advantage is gone.", "...Sxe5! Sxe5 Lxb5, und dein Vorteil ist weg.", "O-O"),
        ("b", "Bg5, developing with a pin", "Lg5, Entwicklung mit Fesselung", True, "Right: Black must react.", "Richtig: Schwarz muss reagieren.", "Bg5"),
        ("c", "Qe2, protecting e5", "De2, e5 decken", False, "...a6 chases your bishop, and the c5 pawn is alone.", "...a6 vertreibt deinen Läufer, und der Bauer c5 steht allein.", "Qe2")])

R("lp-plan-a94d36", ("The centre is shaking", "Das Zentrum wackelt"),
  ("White to move. Black attacks e5 with pawn, knight and bishop. Your pieces are behind in development. What limits the damage?", "Weiss am Zug. Schwarz greift e5 mit Bauer, Springer und Läufer an. Deine Figuren sind in der Entwicklung zurück. Was begrenzt den Schaden?"),
  [("Can you hold e5 for long?", "Kannst du e5 lange halten?", "No: Black has more attackers.", "Nein: Schwarz hat mehr Angreifer."), ("How can you at least open your bishop on c1?", "Wie öffnest du wenigstens deinen Läufer c1?", "By moving the d-pawn.", "Indem du den d-Bauern ziehst.")],
  [("Fight back in the centre.", "Kämpfe im Zentrum zurück.", "d4 c5")],
  ("d4! hits c5, supports e5 and opens the bishop on c1. White is a little worse, because Bc4-f1 and Nc3-e2 have cost time, but the pieces come out. c3 or Ng3 are too slow: ...fxe5 wins the pawn, and Black's centre rolls. If you are behind in the centre, a pawn that opens your pieces is worth more than a passive defence.",
   "d4! trifft c5, stützt e5 und öffnet den Läufer c1. Weiss steht etwas schlechter, weil Lc4-f1 und Sc3-e2 Zeit gekostet haben, aber die Figuren kommen heraus. c3 oder Sg3 sind zu langsam: ...fxe5 gewinnt den Bauern, und das schwarze Zentrum rollt. Bist du im Zentrum im Rückstand, ist ein Bauer, der deine Figuren öffnet, mehr wert als passive Verteidigung."),
  ("Worse in the centre? Open your pieces.", "Schlechter im Zentrum? Öffne deine Figuren."),
  opts=[("a", "d4, fighting for the centre", "d4, ums Zentrum kämpfen", True, "Right: White gets pieces into play.", "Richtig: Weiss bringt Figuren ins Spiel.", "d4"),
        ("b", "c3, preparing d4", "c3, d4 vorbereiten", False, "Too slow: ...fxe5 wins a pawn first.", "Zu langsam: ...fxe5 gewinnt vorher einen Bauern.", "c3"),
        ("c", "Ng3, developing the knight", "Sg3, den Springer entwickeln", False, "The knight does not help e5: ...fxe5 follows.", "Der Springer hilft e5 nicht: Es folgt ...fxe5.", "Ng3")])

R("lp-cand-a036fc", ("A calm square for the bishop", "Ein ruhiges Feld für den Läufer"),
  ("White to move. The pawn on b5 attacks your bishop. It may go to d5 or b3. Where can it stay?", "Weiss am Zug. Der Bauer b5 greift deinen Läufer an. Er kann nach d5 oder b3. Wo kann er bleiben?"),
  [("Which black pawn move attacks a bishop on d5?", "Welcher schwarze Bauernzug greift einen Läufer auf d5 an?", "...e6.", "...e6."), ("Which diagonal should the bishop keep?", "Welche Diagonale soll der Läufer behalten?", "The one to f7.", "Die nach f7.")],
  [("Do not give Black a useful move for free.", "Schenk Schwarz keinen nützlichen Zug.", "d5 b3", "b3f7")],
  ("Bb3! keeps the diagonal to f7, and Black has to find a plan. After Bd5 the reply ...e6 comes with gain of time: the bishop must go back anyway, and Black has built a solid centre. Compare with positions where the bishop goes to d5 because it attacks something. A square is good only as long as you can stay there.",
   "Lb3! behält die Diagonale nach f7, und Schwarz muss einen Plan finden. Nach Ld5 kommt ...e6 mit Zeitgewinn: Der Läufer muss sowieso zurück, und Schwarz hat ein solides Zentrum gebaut. Vergleiche mit Stellungen, in denen der Läufer nach d5 geht, weil er etwas angreift. Ein Feld ist nur gut, solange du dort bleiben kannst."),
  ("Choose squares where your piece can stay.", "Wähle Felder, auf denen deine Figur bleiben kann."), level=2,
  good=[("Bd5", "Central, but ...e6 chases it with a useful move. Which square is calmer?", "Zentral, aber ...e6 vertreibt ihn mit einem nützlichen Zug. Welches Feld ist ruhiger?")],
  why=(("Why is Bb3 better than Bd5?", "Warum ist Lb3 besser als Ld5?"), ("No useful pawn move gains time against it.", "Kein nützlicher Bauernzug gewinnt gegen ihn sofort Zeit."),
       ("Bd5 loses the bishop.", "Ld5 verliert den Läufer.", "No: it can return, but time is lost.", "Nein: Er kann zurück, aber Zeit geht verloren."), ("Bb3 attacks the queen.", "Lb3 greift die Dame an.", "No: it looks at f7.", "Nein: Er schaut auf f7.")))

R("lp-cand-cf173c", ("A pawn up, two pins", "Ein Mehrbauer, zwei Fesselungen"),
  ("Black to move. You have an extra pawn, but both knights are pinned and Nf6+ is in the air. Which developing move solves most?", "Schwarz am Zug. Du hast einen Mehrbauern, aber beide Springer sind gefesselt, und Sf6+ liegt in der Luft. Welcher Entwicklungszug löst am meisten?"),
  [("Which piece protects the knight on c6 now?", "Welche Figur deckt den Springer c6 im Moment?", "Only the knight on e7.", "Nur der Springer e7."), ("Which piece can join in without losing time?", "Welche Figur kann ohne Zeitverlust helfen?", "The bishop on c8.", "Der Läufer c8.")],
  [("Protect c6 a second time and look at e4.", "Deck c6 ein zweites Mal und schau auf e4.", "c6 e4", "b7e4")],
  ("...Bb7! protects c6 a second time and looks at the strong knight on e4. Black keeps the extra pawn, and even after Nf6+ Kf8 the king is safe enough. ...Qc7 leaves the pin on the queen's diagonal, but Bf6 trades the bishop on g7 and weakens the king. When you are ahead in material and under pressure, develop with moves that solve two problems.",
   "...Lb7! deckt c6 ein zweites Mal und schaut auf den starken Springer e4. Schwarz behält den Mehrbauern, und auch nach Sf6+ Kf8 steht der König sicher genug. ...Dc7 verlässt die Fesselung durch den Läufer g5, aber Lf6 tauscht den Läufer g7 und schwächt den König. Hast du Material mehr und stehst unter Druck, entwickle mit Zügen, die zwei Probleme lösen."),
  ("Under pressure: one move, two problems solved.", "Unter Druck: ein Zug, zwei gelöste Probleme."),
  good=[("Qc7", "It leaves the pin, but Bf6 comes. Which move helps c6 and develops?", "Das verlässt die Fesselung, aber Lf6 kommt. Welcher Zug hilft c6 und entwickelt?")],
  why=(("Why is ...Bb7 better than ...Qc7?", "Warum ist ...Lb7 besser als ...Dc7?"), ("It protects c6 and puts pressure on e4.", "Es deckt c6 und drückt auf e4."),
       ("It wins the bishop on a4.", "Es gewinnt den Läufer a4.", "No: it holds your own position together.", "Nein: Es hält deine eigene Stellung zusammen."), ("...Qc7 loses the queen.", "...Dc7 verliert die Dame.", "No: but it allows Bf6.", "Nein: Aber es erlaubt Lf6.")))

# ================= Surprises =================
R("lp-plan-102e0a", ("The thorn", "Der Stachel"),
  ("Black to move. You are a pawn up in a King's Gambit, and your f-pawn stands close to White's king. Do you take with it, or is there something better?", "Schwarz am Zug. Du hast im Königsgambit einen Bauern mehr, und dein f-Bauer steht nahe beim weissen König. Schlägst du mit ihm, oder gibt es etwas Besseres?"),
  [("What happens to the lines if you take on g3?", "Was passiert mit den Linien, wenn du auf g3 schlägst?", "They open for White's rook on h1.", "Sie öffnen sich für den weissen Turm h1."), ("Which pawn move attacks the knight?", "Welcher Bauernzug greift den Springer an?", "The push of the f-pawn.", "Der Vorstoss des f-Bauern.")],
  [("Push instead of taking.", "Vorstossen statt schlagen.", "g2 f4")],
  ("...f3! attacks the knight and leaves a protected pawn deep in White's position: White's king cannot castle short comfortably, and the queen loses her diagonal. ...fxg3 hxg3 gives the rook on h1 an open file for nothing. When you have taken a gambit pawn, keep lines closed. A pawn that stays can hurt more than a pawn that takes.",
   "...f3! greift den Springer an und lässt einen gedeckten Bauern tief in der weissen Stellung stehen: Der weisse König kann nicht bequem kurz rochieren, und die Dame verliert ihre Diagonale. ...fxg3 hxg3 schenkt dem Turm h1 eine offene Linie. Hast du einen Gambitbauern genommen, halte die Linien geschlossen. Ein Bauer, der bleibt, kann mehr stören als einer, der schlägt."),
  ("With the extra pawn: keep lines closed.", "Mit dem Mehrbauern: Halte die Linien geschlossen."),
  opts=[("a", "...fxg3, taking another pawn", "...fxg3, noch einen Bauern nehmen", False, "hxg3 takes back, and White's rook wakes up.", "hxg3 schlägt zurück, und der weisse Turm erwacht.", "fxg3"),
        ("b", "...b5, attacking the bishop", "...b5, den Läufer angreifen", False, "Bxb5+ takes with check.", "Lxb5+ schlägt mit Schach.", "b5"),
        ("c", "...f3, attacking the knight", "...f3, den Springer angreifen", True, "Right: a thorn in White's position.", "Richtig: ein Stachel in der weissen Stellung.", "f3")])
