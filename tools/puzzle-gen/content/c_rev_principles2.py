"""Learning Path, phase 3: revision, part 2 (plans, structure, prophylaxis, conversion). See c_rev_principles.py."""
from c_rev_principles import R

# ================= Plans =================
R("lp-plan-86baaf", ("One weak pawn, two rooks", "Ein schwacher Bauer, zwei Türme"),
  ("White to move. You have a passed pawn and more space. What do you attack first?", "Weiss am Zug. Du hast einen Freibauern und mehr Raum. Was greifst du zuerst an?"),
  [("Which black pawn cannot be protected by another pawn?", "Welchen schwarzen Bauern kann kein anderer Bauer decken?", "a5.", "a5."), ("How many rooks can you bring against it?", "Wie viele Türme kannst du gegen ihn bringen?", "Two, on the a-file.", "Zwei, auf der a-Linie.")],
  [("First one rook to the a-file, then the second.", "Zuerst ein Turm auf die a-Linie, dann der zweite.", "a5")],
  ("Ra2! and next Rda1: two rooks against a pawn that no pawn can protect. Black must defend passively and loses it. d6 or e5 push the centre too early, and Black gets ...f6 or ...Rb8 with counterplay. A strong centre does not run away: win the weak pawn first, then push.",
   "Ta2! und dann Tda1: zwei Türme gegen einen Bauern, den kein Bauer decken kann. Schwarz muss passiv verteidigen und verliert ihn. d6 oder e5 stossen im Zentrum zu früh vor, und Schwarz bekommt mit ...f6 oder ...Tb8 Gegenspiel. Ein starkes Zentrum läuft nicht weg: Gewinne zuerst den schwachen Bauern, dann stoss vor."),
  ("Two pieces against one weak pawn: a simple, strong plan.", "Zwei Figuren gegen einen schwachen Bauern: ein einfacher, starker Plan."), level=2,
  opts=[("ra2", "Ra2, then double rooks against a5", "Ta2, dann beide Türme gegen a5", True, "Right: a5 cannot be held.", "Richtig: a5 ist nicht zu halten.", "Ra2"),
        ("d6", "d6, pushing the passed pawn", "d6, den Freibauern vorstossen", False, "The pawn gets far from its helpers, and ...f6 holds e5.", "Der Bauer entfernt sich von seinen Helfern, und ...f6 hält e5.", "d6"),
        ("e5", "e5, gaining space", "e5, Raum gewinnen", False, "Black answers ...Rb8 and gets play with the b-pawn.", "Schwarz antwortet ...Tb8 und bekommt Spiel mit dem b-Bauern.", "e5")])

R("lp-plan-39276f", ("Before the file opens", "Bevor die Linie aufgeht"),
  ("White to move. Black's centre pawns stand on d5 and e5. Where does your rook on c3 press the most?", "Weiss am Zug. Die schwarzen Zentrumsbauern stehen auf d5 und e5. Wo drückt dein Turm c3 am meisten?"),
  [("What stands behind the d5 pawn?", "Was steht hinter dem Bauern d5?", "The rook on d8.", "Der Turm d8."), ("What happens on d8 if Black takes on e4?", "Was passiert auf d8, wenn Schwarz auf e4 schlägt?", "The d-file opens, and a rook on it can take with check.", "Die d-Linie öffnet sich, und ein Turm dort kann mit Schach schlagen.")],
  [("Opposite the black rook.", "Gegenüber dem schwarzen Turm.", "d3 d8")],
  ("Rd3! stands opposite the rook on d8. Now ...dxe4 allows Rxd8+, so Black cannot solve the tension comfortably. After the other moves ...dxe4 comes, and Black's pieces wake up. A rook does not need an open file: it is enough that the file could open at any moment.",
   "Td3! steht dem Turm d8 gegenüber. Jetzt erlaubt ...dxe4 den Zug Txd8+, darum kann Schwarz die Spannung nicht bequem lösen. Nach den anderen Zügen kommt ...dxe4, und die schwarzen Figuren erwachen. Ein Turm braucht keine offene Linie: Es genügt, dass sie jederzeit aufgehen kann."),
  ("Put your rook where the file may open next.", "Stell deinen Turm dorthin, wo sich die Linie öffnen könnte."),
  opts=[("rd3", "Rd3, opposite the black rook", "Td3, gegenüber dem schwarzen Turm", True, "Right: taking on e4 becomes a problem for Black.", "Richtig: Schlagen auf e4 wird für Schwarz zum Problem.", "Rd3"),
        ("qc1", "Qc1, behind the rook", "Dc1, hinter den Turm", False, "The queen goes back, and ...dxe4 frees Black.", "Die Dame geht zurück, und ...dxe4 befreit Schwarz.", "Qc1"),
        ("rb3", "Rb3, attacking b6", "Tb3 mit Angriff auf b6", False, "b6 is protected, and ...dxe4 follows.", "b6 ist gedeckt, und es folgt ...dxe4.", "Rb3")])

R("lp-plan-8aa418", ("One move, two jobs", "Ein Zug, zwei Aufgaben"),
  ("White to move. Black's pawn on c3 is far advanced. Which move attacks it and helps your king?", "Weiss am Zug. Der schwarze Bauer c3 steht weit vorn. Welcher Zug greift ihn an und hilft deinem König?"),
  [("Which pieces are still at home?", "Welche Figuren stehen noch zu Hause?", "The knight on g1 and the rooks.", "Der Springer g1 und die Türme."), ("What must happen before you can castle?", "Was muss geschehen, bevor du rochieren kannst?", "The knight must leave g1.", "Der Springer muss g1 verlassen.")],
  [("Develop towards c3.", "Entwickle in Richtung c3.", "g1 c3")],
  ("Ne2! attacks c3 and prepares castling. Rc1 also attacks the pawn, but then ...Bb4 protects it, and the king stays in the centre. Nh4 moves the developed knight again. If two moves have the same target, take the one that also finishes your development.",
   "Se2! greift c3 an und bereitet die Rochade vor. Auch Tc1 greift den Bauern an, aber dann deckt ihn ...Lb4, und der König bleibt in der Mitte. Sh4 zieht den schon entwickelten Springer noch einmal. Haben zwei Züge dasselbe Ziel, nimm den, der auch deine Entwicklung abschliesst."),
  ("Choose the move that does two jobs.", "Wähle den Zug, der zwei Aufgaben erfüllt."), level=2,
  opts=[("rc1", "Rc1, attacking c3 with the rook", "Tc1, c3 mit dem Turm angreifen", False, "...Bb4 protects the pawn, and your king is still on e1.", "...Lb4 deckt den Bauern, und dein König steht noch auf e1.", "Rc1"),
        ("nh4", "Nh4, heading for f5", "Sh4 Richtung f5", False, "Black's pawns and bishop cover f5, and your other pieces wait.", "Der schwarze Bauer und der Läufer decken f5, und deine anderen Figuren warten.", "Nh4"),
        ("ne2", "Ne2, attacking c3 and preparing castling", "Se2, c3 angreifen und die Rochade vorbereiten", True, "Right: both jobs in one move.", "Richtig: beides in einem Zug.", "Ne2")])

R("lp-plan-9ae14a", ("First the king, then the rest", "Zuerst der König, dann der Rest"),
  ("Black to move. White's rook on d5 is strong, and you have not castled. What do you play next?", "Schwarz am Zug. Der weisse Turm d5 ist stark, und du hast noch nicht rochiert. Was spielst du als Nächstes?"),
  [("Which file could White use against your king?", "Welche Linie könnte Weiss gegen deinen König nutzen?", "The d-file.", "Die d-Linie."), ("What can White start on the queenside?", "Was kann Weiss am Damenflügel beginnen?", "b4-b5 against your knight.", "b4-b5 gegen deinen Springer.")],
  [("Two pieces improve with one move.", "Zwei Figuren verbessern sich mit einem Zug.", "e8 h8")],
  ("...O-O takes the king out of the centre and brings the rook into play. White is a little better, but Black is solid. ...g5 weakens the king for ever, and after ...Bd7 Bc5 it can no longer castle short. If you find no active plan, ask which move you will need anyway, and play it now.",
   "...O-O nimmt den König aus der Mitte und bringt den Turm ins Spiel. Weiss steht etwas besser, aber Schwarz steht solide. ...g5 schwächt den König für immer, und nach ...Ld7 Lc5 kann er nicht mehr kurz rochieren. Findest du keinen aktiven Plan, frag dich, welchen Zug du ohnehin brauchst, und spiel ihn jetzt."),
  ("No plan? Play the move you need in any case.", "Kein Plan? Spiel den Zug, den du auf jeden Fall brauchst."), level=2,
  opts=[("g5", "...g5, attacking on the kingside", "...g5, Angriff am Königsflügel", False, "Your own king has no safe place after that.", "Danach hat dein eigener König keinen sicheren Platz.", "g5"),
        ("bd7", "...Bd7, preparing long castling", "...Ld7, um lang zu rochieren", False, "Bc5 stops short castling, and on the queenside b4-b5 is fast.", "Lc5 verhindert die kurze Rochade, und am Damenflügel ist b4-b5 schnell.", "Bd7"),
        ("oo", "...O-O, bringing the king to safety", "...O-O, den König in Sicherheit bringen", True, "Right: king and rook improve together.", "Richtig: König und Turm verbessern sich zusammen.", "O-O")])

R("lp-plan-d31fb5", ("Defend by closing", "Verteidigen durch Schliessen"),
  ("White to move. You are worse. Black attacks d5 and f2. Which move holds the most?", "Weiss am Zug. Du stehst schlechter. Schwarz greift d5 und f2 an. Welcher Zug hält am meisten?"),
  [("Which two black pieces look at f2?", "Welche zwei schwarzen Figuren schauen auf f2?", "The rook on f5 and the bishop on d4.", "Der Turm f5 und der Läufer d4."), ("Where would the f-pawn be protected?", "Wo wäre der f-Bauer gedeckt?", "On f4, by the bishop on c1.", "Auf f4, durch den Läufer c1.")],
  [("Move the target out of the crossfire.", "Zieh das Ziel aus dem Kreuzfeuer.", "f2")],
  ("f4 takes the pawn out of the crossfire: there the bishop on c1 protects it, and the pawn stands in the rook's way. White is still worse, because Black's c-pawn is strong. But after Re4 or Re8+ Black simply takes on d5 or f2. In a bad position, look for the move that protects the most with the least.",
   "f4 nimmt den Bauern aus dem Kreuzfeuer: Dort deckt ihn der Läufer c1, und er steht dem Turm im Weg. Weiss steht immer noch schlechter, weil der schwarze c-Bauer stark ist. Aber nach Te4 oder Te8+ schlägt Schwarz einfach auf d5 oder f2. Such in schlechter Stellung den Zug, der mit wenig Aufwand am meisten deckt."),
  ("In a bad position, give away nothing for free.", "Schenk in schlechter Stellung nichts her."),
  opts=[("f4", "f4, closing the file", "f4, die Linie schliessen", True, "Right: f2 is no longer a target.", "Richtig: f2 ist kein Ziel mehr.", "f4"),
        ("re4", "Re4, attacking the bishop", "Te4, den Läufer angreifen", False, "...Rxd5 protects the bishop and wins a pawn.", "...Txd5 deckt den Läufer und gewinnt einen Bauern.", "Re4"),
        ("re8", "Re8+, going active", "Te8+, aktiv werden", False, "The king steps to f7 with an attack on the rook, and f2 stays weak.", "Der König geht mit Angriff auf den Turm nach f7, und f2 bleibt schwach.", "Re8+")])

R("lp-ass-64d055", ("Passed pawn against active queen", "Freibauer gegen aktive Dame"),
  ("White to move. You have a passed pawn on a5. Black's queen stands on e4. Who is better?", "Weiss am Zug. Du hast einen Freibauern auf a5. Die schwarze Dame steht auf e4. Wer steht besser?"),
  [("Which white pawns does Black attack?", "Welche weissen Bauern greift Schwarz an?", "e3 and g2.", "e3 und g2."), ("What does your queen do from c5?", "Was macht deine Dame von c5 aus?", "She attacks b5 and e5 and protects e3.", "Sie greift b5 und e5 an und deckt e3.")],
  [("Each side has one big trump.", "Jede Seite hat einen grossen Trumpf.", "a5 e4")],
  ("White's trump is the passed a-pawn, Black's trump is the queen in the centre with pressure on e3 and g2. Qc5! brings your queen back to defend e3 and support the pawn, and the balance is kept. Going after pawns with Qe8 loses e3. When both sides have a trump, use yours without letting theirs grow.",
   "Der Trumpf von Weiss ist der a-Freibauer, der von Schwarz die Dame im Zentrum mit Druck auf e3 und g2. Dc5! holt deine Dame zurück, deckt e3 und stützt den Bauern, und das Gleichgewicht bleibt. Bauernjagd mit De8 verliert e3. Haben beide einen Trumpf, nutze deinen, ohne den anderen wachsen zu lassen."),
  ("Name the trump of each side before you judge.", "Nenne den Trumpf jeder Seite, bevor du urteilst."),
  opts=[("w", "White: a passed pawn always wins", "Weiss: Ein Freibauer gewinnt immer", False, "Not while Black's rooks stop it and e3 hangs.", "Nicht, solange die schwarzen Türme ihn stoppen und e3 hängt."),
        ("e", "Balanced: passed pawn against active queen", "Ausgeglichen: Freibauer gegen aktive Dame", True, "Right: Qc5 keeps the balance.", "Richtig: Dc5 hält das Gleichgewicht."),
        ("b", "Black: the attack on g2 is decisive", "Schwarz: Der Angriff auf g2 entscheidet", False, "The rook on f2 holds g2, and your queen can come back.", "Der Turm f2 hält g2, und deine Dame kann zurückkommen.")])

R("lp-mis-71529e", ("The door is open", "Die Tür steht offen"),
  ("White to move. Black's king has just gone to d7. Which square did it stop guarding?", "Weiss am Zug. Der schwarze König ist gerade nach d7 gegangen. Welches Feld bewacht er nicht mehr?"),
  [("Where does your king want to go?", "Wohin will dein König?", "To the d5 pawn.", "Zum Bauern d5."), ("What must a king on d7 leave unguarded?", "Was lässt ein König auf d7 unbewacht?", "The entry square next to d6.", "Das Eingangsfeld neben d6.")],
  [("Walk in.", "Geh hinein.", "d5")],
  ("Kc5! The king enters and attacks d5. After ...Ke6 Kc6 the black king is pushed away, and the pawns fall one by one. Quiet king moves only draw. In pawn endings one square decides: the side whose king gets in first wins. Check every king move for what it leaves unguarded.",
   "Kc5! Der König dringt ein und greift d5 an. Nach ...Ke6 Kc6 wird der schwarze König abgedrängt, und die Bauern fallen einer nach dem anderen. Ruhige Königszüge führen nur zum Remis. Im Bauernendspiel entscheidet ein einziges Feld: Wer zuerst eindringt, gewinnt. Prüfe bei jedem Königszug, was er unbewacht lässt."),
  ("In pawn endings, look for the way in.", "Such im Bauernendspiel den Weg hinein."), level=2)

R("lp-mis-179bde", ("The queen in front of her king", "Die Dame vor ihrem König"),
  ("White to move. Black's king has just stepped to e6. What is now lined up on the e-file?", "Weiss am Zug. Der schwarze König ist gerade nach e6 gegangen. Was steht jetzt auf der e-Linie hintereinander?"),
  [("Which black pieces stand on the e-file?", "Welche schwarzen Figuren stehen auf der e-Linie?", "Queen and king.", "Dame und König."), ("What does your queen on b8 protect?", "Was deckt deine Dame b8?", "The whole 8th row up to your rook.", "Die ganze achte Reihe bis zu deinem Turm.")],
  [("Use the 8th row.", "Nutze die achte Reihe.", "e7 e6")],
  ("Re8! pins the queen to the king, and White's queen protects the rook. Black must give the queen for a rook. In a closed position nothing seems to happen for many moves, and then one careless king step changes everything. While you manoeuvre, keep checking which lines the enemy king has entered.",
   "Te8! fesselt die Dame an den König, und die weisse Dame deckt den Turm. Schwarz muss die Dame für einen Turm geben. In geschlossenen Stellungen passiert lange nichts, und dann ändert ein unachtsamer Königsschritt alles. Prüfe beim Manövrieren immer wieder, auf welche Linien der gegnerische König getreten ist."),
  ("While you manoeuvre, watch the lines of the enemy king.", "Achte beim Manövrieren auf die Linien des gegnerischen Königs."), level=2)

# ================= Structure =================
R("lp-plan-2e005e", ("The freeing move", "Der Befreiungszug"),
  ("Black to move. You are a pawn down, and your bishop on c8 has no diagonal. Which move changes that?", "Schwarz am Zug. Du hast einen Bauern weniger, und dein Läufer c8 hat keine Diagonale. Welcher Zug ändert das?"),
  [("Which of your pawns shut the bishop in?", "Welche deiner Bauern sperren den Läufer ein?", "c6 and e6.", "c6 und e6."), ("Which white pawn holds the centre?", "Welcher weisse Bauer hält das Zentrum?", "d4.", "d4.")],
  [("Attack d4 with the pawn that blocks the bishop.", "Greif d4 mit dem Bauern an, der den Läufer blockiert.", "c6 d4")],
  ("...c5! attacks d4 and opens the long diagonal, so ...Bb7 becomes strong. Black is still worse, but every piece gets work. ...b5 weakens c6 and c5, and ...Qd5 leaves the bishop asleep. In cramped positions look for the pawn move that frees the worst piece.",
   "...c5! greift d4 an und öffnet die lange Diagonale, danach wird ...Lb7 stark. Schwarz steht immer noch schlechter, aber jede Figur bekommt Arbeit. ...b5 schwächt c6 und c5, und ...Dd5 lässt den Läufer schlafen. Such in beengten Stellungen den Bauernzug, der die schlechteste Figur befreit."),
  ("Cramped? Find the pawn move that opens your bishop.", "Beengt? Finde den Bauernzug, der deinen Läufer öffnet."),
  opts=[("qd5", "...Qd5, centralising the queen", "...Dd5, die Dame zentralisieren", False, "Then c6 is weak, and the bishop still sleeps.", "Dann ist c6 schwach, und der Läufer schläft weiter.", "Qd5"),
        ("c5", "...c5, attacking the centre", "...c5, das Zentrum angreifen", True, "Right: the diagonal opens.", "Richtig: Die Diagonale öffnet sich.", "c5"),
        ("b5", "...b5, gaining space on the wing", "...b5, Raum am Flügel gewinnen", False, "Now c6 can never move forward safely, and the bishop stays shut in.", "Jetzt kommt c6 kaum noch sicher vorwärts, und der Läufer bleibt eingesperrt.", "b5")])

R("lp-cand-d54c71", ("Close or open?", "Schliessen oder öffnen?"),
  ("White to move. The centre pawns face each other. Bf3 improves a piece, d5 changes the structure. Which is better?", "Weiss am Zug. Die Zentrumsbauern stehen sich gegenüber. Lf3 verbessert eine Figur, d5 verändert die Struktur. Was ist besser?"),
  [("What can Black do in the centre if you wait?", "Was kann Schwarz im Zentrum tun, wenn du wartest?", "Take on d4 and open the diagonal of the bishop on g7.", "Auf d4 schlagen und die Diagonale des Läufers g7 öffnen."), ("Which black pawn can you attack with a pawn?", "Welchen schwarzen Bauern kannst du mit einem Bauern angreifen?", "c6.", "c6.")],
  [("Shut out the bishop on g7 and touch c6.", "Sperr den Läufer g7 aus und greif c6 an.", "g7 c6")],
  ("d5! keeps the bishop on g7 behind the e5 pawn and attacks c6. Bf3 is natural, but then ...exd4 gives Black's pieces open lines. Before you improve a piece, decide who profits when the pawn tension disappears. Here White should decide it.",
   "d5! hält den Läufer g7 hinter dem Bauern e5 und greift c6 an. Lf3 ist natürlich, aber dann bekommen die schwarzen Figuren nach ...exd4 offene Linien. Überleg, bevor du eine Figur verbesserst, wem das Ende der Bauernspannung nützt. Hier sollte Weiss darüber entscheiden."),
  ("Decide the pawn tension before your opponent does.", "Entscheide über die Bauernspannung, bevor es der Gegner tut."), level=3,
  good=[("Bf3", "A good square, but ...exd4 opens Black's bishop on g7. Can you keep that diagonal closed?", "Ein gutes Feld, aber ...exd4 öffnet den schwarzen Läufer g7. Kannst du diese Diagonale geschlossen halten?")],
  why=(("Why is d5 better than Bf3?", "Warum ist d5 besser als Lf3?"), ("It keeps the g7 bishop shut in and presses on c6.", "Es hält den Läufer g7 eingesperrt und drückt auf c6."),
       ("It wins the c6 pawn at once.", "Es gewinnt sofort den Bauern c6.", "No: c6 is protected, but under pressure.", "Nein: c6 ist gedeckt, steht aber unter Druck."), ("Bf3 loses the bishop.", "Lf3 verliert den Läufer.", "No: it only lets Black open the game.", "Nein: Es lässt Schwarz nur das Spiel öffnen.")))

R("lp-cand-9d30d5", ("The break at the right moment", "Der Durchbruch im richtigen Moment"),
  ("Black to move. Your knight on b3 is attacked. You can protect it with ...Qc4, or strike in the centre.", "Schwarz am Zug. Dein Springer b3 ist angegriffen. Du kannst ihn mit ...Dc4 decken oder im Zentrum zuschlagen."),
  [("Which of your pieces waits behind the d5 pawn?", "Welche deiner Figuren wartet hinter dem Bauern d5?", "The bishop on b7, on the long diagonal.", "Der Läufer b7, auf der langen Diagonale."), ("What would the pawn attack one square further?", "Was würde der Bauer ein Feld weiter angreifen?", "The bishop on e3.", "Den Läufer e3.")],
  [("Answer the attack with a bigger one.", "Beantworte den Angriff mit einem grösseren.", "d5 e3 f3")],
  ("...d4! gives the knight on b3 but attacks the bishop on e3 and opens your own bishop towards f3 and the king. After Qxb3 dxe3 Rxd8+ Qxd8 material is level again, and Black's pieces are free. ...Qc4 protects the knight, but White keeps the grip. A pawn break is strongest when several of your pieces wait behind it.",
   "...d4! gibt den Springer b3, greift aber den Läufer e3 an und öffnet deinem eigenen Läufer den Weg nach f3 und zum König. Nach Dxb3 dxe3 Txd8+ Dxd8 ist das Material wieder ausgeglichen, und die schwarzen Figuren sind frei. ...Dc4 deckt den Springer, aber Weiss behält den Griff. Ein Bauerndurchbruch ist am stärksten, wenn hinter ihm mehrere eigene Figuren warten."),
  ("Break when your pieces behind the pawn are ready.", "Brich durch, wenn deine Figuren hinter dem Bauern bereit sind."),
  good=[("Qc4", "The knight is safe, but your bishop on b7 stays shut in. What opens its diagonal?", "Der Springer ist sicher, aber dein Läufer b7 bleibt eingesperrt. Was öffnet seine Diagonale?")],
  why=(("Why is ...d4 better than ...Qc4?", "Warum ist ...d4 besser als ...Dc4?"), ("It opens the bishop's diagonal and attacks e3.", "Es öffnet die Läuferdiagonale und greift e3 an."),
       ("It saves the knight.", "Es rettet den Springer.", "No: White can take it. You get the bishop on e3.", "Nein: Weiss kann ihn schlagen. Du bekommst den Läufer e3."), ("It protects the king.", "Es schützt den König.", "No: it is an attack.", "Nein: Es ist ein Angriff.")))

R("lp-cand-15f9de", ("Fewer pawns, better chances", "Weniger Bauern, bessere Chancen"),
  ("Black to move. You are worse in the endgame. ...Rc8 or ...c5: which one brings you closer to a draw?", "Schwarz am Zug. Du stehst im Endspiel schlechter. ...Tc8 oder ...c5: Was bringt dich dem Remis näher?"),
  [("Where are White's most dangerous pawns?", "Wo stehen die gefährlichsten weissen Bauern?", "On the queenside, a3 and b4.", "Am Damenflügel, a3 und b4."), ("What does ...c5 do to them?", "Was macht ...c5 mit ihnen?", "It offers to trade one of them.", "Es bietet den Tausch eines davon an.")],
  [("Trade pawns when you defend.", "Tausche Bauern, wenn du verteidigst.", "b4 c6")],
  ("...c5! trades a pawn on the wing where White wants to win, and the rook gets open lines. ...Rc8 is active, but after dxc6+ White keeps both queenside pawns. The defender is happy about every pawn that leaves the board: with few pawns, an extra one is often not enough.",
   "...c5! tauscht einen Bauern auf dem Flügel, wo Weiss gewinnen will, und der Turm bekommt offene Linien. ...Tc8 ist aktiv, aber nach dxc6+ behält Weiss beide Bauern am Damenflügel. Wer verteidigt, freut sich über jeden Bauern, der verschwindet: Bei wenigen Bauern reicht ein Mehrbauer oft nicht."),
  ("Defending an endgame: trade pawns, not pieces.", "Im Endspiel verteidigen: Bauern tauschen, nicht Figuren."),
  good=[("Rc8", "Active, but White's queenside pawns stay together. Can you trade one of them?", "Aktiv, aber die weissen Bauern am Damenflügel bleiben zusammen. Kannst du einen davon tauschen?")],
  why=(("Why is ...c5 better than ...Rc8?", "Warum ist ...c5 besser als ...Tc8?"), ("It trades a queenside pawn and opens lines for the rook.", "Es tauscht einen Bauern am Damenflügel und öffnet dem Turm Linien."),
       ("It wins the d5 pawn.", "Es gewinnt den Bauern d5.", "No: d5 stays protected.", "Nein: d5 bleibt gedeckt."), ("It gives check.", "Es gibt Schach.", "No: it is a quiet pawn move.", "Nein: Es ist ein ruhiger Bauernzug.")))

# ================= Prophylaxis =================
R("lp-pro-017674", ("The diagonal to your king", "Die Diagonale zu deinem König"),
  ("White to move. Bishop b7 and knight h4 both look at g2. Find the move that closes the door and attacks something.", "Weiss am Zug. Läufer b7 und Springer h4 schauen beide auf g2. Finde den Zug, der die Tür schliesst und etwas angreift."),
  [("What happens if Black takes on g2 now?", "Was passiert, wenn Schwarz jetzt auf g2 schlägt?", "Your king loses its cover.", "Dein König verliert seinen Schutz."), ("Which of your pieces can step onto the diagonal?", "Welche deiner Figuren können auf die Diagonale treten?", "Knight, bishop or the e-pawn.", "Springer, Läufer oder der e-Bauer.")],
  [("Block the line with the piece that also looks at h4.", "Schliess die Linie mit der Figur, die auch nach h4 schaut.", "h4", "b7g2")],
  ("Nf3! blocks the diagonal and attacks the knight on h4, so one of the two attackers must decide. Bf3 also blocks, but after ...Nxf3 the pressure goes on. Good prophylaxis does two things: it stops the idea and gives your own piece a job.",
   "Sf3! schliesst die Diagonale und greift den Springer h4 an, also muss einer der beiden Angreifer sich entscheiden. Auch Lf3 blockiert, aber nach ...Sxf3 geht der Druck weiter. Gute Prophylaxe leistet zweierlei: Sie stoppt die Idee und gibt der eigenen Figur eine Aufgabe."),
  ("Block the line, best with a counter-attack.", "Schliess die Linie, am besten mit Gegenangriff."),
  fb=[("Bf3", "The line is closed, but ...Nxf3 removes the blocker. Which piece attacks h4 as well?", "Die Linie ist zu, aber ...Sxf3 beseitigt den Blockierer. Welche Figur greift auch h4 an?")])

R("lp-pro-7bba68", ("A net around your king", "Ein Netz um deinen König"),
  ("Black to move. Your king on d6 is almost surrounded. Which check does White threaten, and how do you prevent it?", "Schwarz am Zug. Dein König d6 ist fast umzingelt. Welches Schach droht Weiss, und wie verhinderst du es?"),
  [("Which open file does the rook on b1 use?", "Welche Linie nutzt der Turm b1?", "The b-file: Rb6+.", "Die b-Linie: Tb6+."), ("What follows after ...Ke5?", "Was folgt nach ...Ke5?", "Re7 mate.", "Te7 matt.")],
  [("Close the b-file with tempo.", "Schliess die b-Linie mit Tempo.", "b6 c4")],
  ("...b5! is the only move. It closes the b-file and attacks the bishop on c4, so White has no free move. Without it, Rb6+ Ke5 Re7 is mate. The pawn was no target but a defender: prophylaxis often means using a modest move at the right moment.",
   "...b5! ist der einzige Zug. Er schliesst die b-Linie und greift den Läufer c4 an, darum hat Weiss keinen freien Zug. Sonst ist Tb6+ Ke5 Te7 matt. Der Bauer war kein Ziel, sondern ein Verteidiger: Prophylaxe heisst oft, einen bescheidenen Zug im richtigen Moment zu spielen."),
  ("King in danger: which check do you fear, and which line does it use?", "König in Gefahr: Welches Schach fürchtest du, und auf welcher Linie?"))

R("lp-pro-67f11b", ("Stop the plan with a threat", "Stopp den Plan mit einer Drohung"),
  ("White to move. Black wants to take on e5 with a strong centre. Find the move that also gains time.", "Weiss am Zug. Schwarz will auf e5 schlagen und hat dann ein starkes Zentrum. Finde den Zug, der auch Zeit gewinnt."),
  [("Which black piece do your pawns attack?", "Welche schwarze Figur greifen deine Bauern an?", "The bishop on d6.", "Den Läufer d6."), ("Which pawn can attack the queen on a5?", "Welcher Bauer kann die Dame a5 angreifen?", "The b-pawn.", "Der b-Bauer.")],
  [("Make the queen move first.", "Zwing zuerst die Dame zu ziehen.", "a5 d6")],
  ("b4! attacks the queen, protects c5 and leaves the bishop on d6 hanging. Black has no time for ...Bxe5. Taking at once with exd6 is possible, but then ...Rhg8 starts an attack against g2. Prophylaxis can be loud: the best way to stop a plan is sometimes a threat that must be answered.",
   "b4! greift die Dame an, deckt c5 und lässt den Läufer d6 hängen. Schwarz hat keine Zeit für ...Lxe5. Sofort exd6 ist möglich, aber dann beginnt ...Thg8 einen Angriff gegen g2. Prophylaxe kann laut sein: Manchmal stoppt man einen Plan am besten mit einer Drohung, die beantwortet werden muss."),
  ("Stop a plan with a threat of your own.", "Stopp einen Plan mit einer eigenen Drohung."),
  good=[("exd6", "You win a piece for a moment, but ...Rhg8 attacks g2. Can you gain a move first?", "Du gewinnst kurz eine Figur, aber ...Thg8 greift g2 an. Kannst du zuerst einen Zug gewinnen?")],
  fb=[("cxd6", "Now the queen on a5 takes on e5 and dominates the centre.", "Jetzt schlägt die Dame a5 auf e5 und beherrscht das Zentrum.")])

R("lp-pro-ca3c41", ("One move against two problems", "Ein Zug gegen zwei Probleme"),
  ("White to move. Your knight on c6 hangs, but Black's real idea is on the kingside. Find one move against both.", "Weiss am Zug. Dein Springer c6 hängt, aber die eigentliche Idee von Schwarz liegt am Königsflügel. Finde einen Zug gegen beides."),
  [("What does ...f3 threaten?", "Was droht ...f3?", "Mate on g2.", "Matt auf g2."), ("Which black piece carries the attack?", "Welche schwarze Figur trägt den Angriff?", "The queen on g4.", "Die Dame g4.")],
  [("Attack the attacker.", "Greif die Angreiferin an.", "g4")],
  ("Ne5! saves the knight, attacks the queen and covers f3. The attack stops before it starts. Kh1 or h3 answer only one of the two problems. When you see what your opponent wants, look for a move that solves it and improves your most endangered piece.",
   "Se5! rettet den Springer, greift die Dame an und deckt f3. Der Angriff ist gestoppt, bevor er beginnt. Kh1 oder h3 lösen nur eines der beiden Probleme. Wenn du siehst, was der Gegner will, such einen Zug, der das verhindert und zugleich deine gefährdetste Figur verbessert."),
  ("One move against two threats: look for the active one.", "Ein Zug gegen zwei Drohungen: Such den aktiven."), level=2,
  fb=[("f3", "That blocks the pawn, but ...Qg5 keeps the pressure on e3, and the knight still hangs.", "Das stoppt den Bauern, aber ...Dg5 drückt auf e3, und der Springer hängt immer noch.")])

R("lp-pro-d41f66", ("The race of the pawns", "Der Wettlauf der Bauern"),
  ("Black to move. You have a pawn on a2, White has one on d6. Find the move that slows White down.", "Schwarz am Zug. Du hast einen Bauern auf a2, Weiss einen auf d6. Finde den Zug, der Weiss bremst."),
  [("How far is the d-pawn from queening?", "Wie weit ist der d-Bauer von der Umwandlung?", "Two steps, and the queen supports it.", "Zwei Schritte, und die Dame stützt ihn."), ("Which square must you control?", "Welches Feld musst du beherrschen?", "d7.", "d7.")],
  [("Your knight can cover d7 and hit f3.", "Dein Springer kann d7 decken und f3 angreifen.", "d7 f3")],
  ("...Ne5! covers d7 and attacks the bishop on f3, so White has no time for d7. ...Kg7 steps out of a later check on d8 and also holds, but it is less active. In a race of passed pawns the side that gains a tempo wins the race: stop, attack, and only then run.",
   "...Se5! deckt d7 und greift den Läufer f3 an, darum hat Weiss keine Zeit für d7. ...Kg7 weicht einem späteren Schach auf d8 aus und hält auch, ist aber weniger aktiv. Im Wettlauf der Freibauern gewinnt, wer ein Tempo gewinnt: aufhalten, angreifen und erst dann laufen."),
  ("In a pawn race, a move with tempo is worth two.", "Im Bauernwettlauf zählt ein Zug mit Tempo doppelt."),
  good=[("Kg7", "This holds, too: a new queen on d8 will not come with check. Which move also attacks something?", "Auch das hält: Eine neue Dame auf d8 kommt nicht mit Schach. Welcher Zug greift auch etwas an?")])

R("lp-pro-3d164f", ("Keep the h-file closed", "Halte die h-Linie geschlossen"),
  ("Black to move. White's h-pawn touches your g-pawn. What happens if White takes, and how do you avoid it?", "Schwarz am Zug. Der weisse h-Bauer berührt deinen g-Bauern. Was passiert, wenn Weiss schlägt, und wie vermeidest du das?"),
  [("Which white piece waits on the h-file?", "Welche weisse Figur wartet auf der h-Linie?", "The rook on h1.", "Der Turm h1."), ("What are your three choices when pawns touch?", "Welche drei Möglichkeiten hast du, wenn Bauern sich berühren?", "Take, wait or pass.", "Schlagen, warten oder vorbeigehen.")],
  [("Walk past the h-pawn.", "Geh am h-Bauern vorbei.", "g6", "h1h7")],
  ("...g5! passes the h-pawn, and the h-file stays closed. After hxg6 the rook on h1 would attack h7 at once, and the bishop on c4 looks at g8. With ...gxh5 you open the file yourself. When pawns touch in front of your king, choose the answer that keeps the attacker's rook out.",
   "...g5! geht am h-Bauern vorbei, und die h-Linie bleibt zu. Nach hxg6 würde der Turm h1 sofort h7 angreifen, und der Läufer c4 schaut nach g8. Mit ...gxh5 öffnest du die Linie selbst. Berühren sich Bauern vor deinem König, wähle die Antwort, die den gegnerischen Turm aussperrt."),
  ("Pawn contact near your king: keep the rook's file closed.", "Bauernkontakt beim König: Halte die Turmlinie geschlossen."), level=2,
  fb=[("gxh5", "Now the h-file is open: the queen takes on h5 with check.", "Jetzt ist die h-Linie offen: Die Dame schlägt auf h5 mit Schach.")])

R("lp-pro-8451cd", ("Save the bishop, slow the pawn", "Rette den Läufer, bremse den Bauern"),
  ("White to move. Black's queen attacks your bishop on c4, and ...f3 is coming. Which move helps against both?", "Weiss am Zug. Die schwarze Dame greift deinen Läufer c4 an, und ...f3 kommt. Welcher Zug hilft gegen beides?"),
  [("What would ...f3 attack?", "Was würde ...f3 angreifen?", "Your queen on e2 and the pawn on g2.", "Deine Dame e2 und den Bauern g2."), ("From where does the bishop reach f5 with check?", "Von wo erreicht der Läufer f5 mit Schach?", "From e6.", "Von e6.")],
  [("Stay on a diagonal near Black's king.", "Bleib auf einer Diagonale nahe beim schwarzen König.", "f5")],
  ("Be6! leaves the attack and prepares Bf5+. White is still worse, because Black's centre pawns are strong. Rxd8 first trades one pair of rooks and is almost as good. A passive retreat like Bb3 gives Black time. In defence, an active square is worth more than a safe corner.",
   "Le6! verlässt den Angriff und bereitet Lf5+ vor. Weiss steht immer noch schlechter, weil die schwarzen Zentrumsbauern stark sind. Zuerst Txd8 tauscht ein Turmpaar und ist fast gleich gut. Ein passiver Rückzug wie Lb3 schenkt Schwarz Zeit. In der Verteidigung ist ein aktives Feld mehr wert als eine sichere Ecke."),
  ("Defend with active squares.", "Verteidige mit aktiven Feldern."),
  good=[("Rxd8", "Almost as good: one pair of rooks is traded. But the bishop on c4 still needs a better square.", "Fast gleich gut: Ein Turmpaar ist getauscht. Aber der Läufer c4 braucht noch ein besseres Feld.")])

R("lp-pro-139daf", ("First the pin, then the rook", "Zuerst die Fesselung, dann der Turm"),
  ("Black to move. Your knight on c2 attacks a rook, but look at e7 first. What does White want to play on d5?", "Schwarz am Zug. Dein Springer c2 greift einen Turm an, aber schau zuerst nach e7. Was will Weiss auf d5 spielen?"),
  [("Which white pieces attack the knight on e7?", "Welche weissen Figuren greifen den Springer e7 an?", "The bishop on g5; Nd5 would add a second attacker.", "Der Läufer g5; mit Sd5 käme ein zweiter Angreifer."), ("Which pawn can ask the bishop a question?", "Welcher Bauer kann den Läufer befragen?", "The h-pawn.", "Der h-Bauer.")],
  [("Resolve the pin before the knight arrives.", "Löse die Fesselung, bevor der Springer kommt.", "g5 e7")],
  ("...h6! forces the bishop to decide at once: after Bxe7 Qxe7 the queens can be traded, and the danger is over. If Black grabs the rook with ...Nxa1, then Nd5 breaks through on e7 and f6. Greed and prophylaxis meet here: the rook on a1 is still attacked next move, the pin must be solved now.",
   "...h6! zwingt den Läufer sofort zur Entscheidung: Nach Lxe7 Dxe7 können die Damen getauscht werden, und die Gefahr ist vorbei. Schlägt Schwarz gierig mit ...Sxa1 den Turm, bricht Sd5 auf e7 und f6 durch. Gier und Prophylaxe treffen sich hier: Der Turm a1 ist auch im nächsten Zug noch angegriffen, die Fesselung muss jetzt gelöst werden."),
  ("First remove the danger, then collect.", "Zuerst die Gefahr beseitigen, dann einsammeln."), level=3,
  fb=[("Nxa1", "The rook is tempting, but Nd5 breaks through on e7 and f6.", "Der Turm lockt, aber Sd5 bricht auf e7 und f6 durch.")])

R("lp-pro-ee8d5e", ("The rook behind the bishop", "Der Turm hinter dem Läufer"),
  ("White to move. Black's bishop on a6 stands between two rooks. What happens when it moves away?", "Weiss am Zug. Der schwarze Läufer a6 steht zwischen zwei Türmen. Was passiert, wenn er wegzieht?"),
  [("Who protects your rook on a1?", "Wer deckt deinen Turm a1?", "Nobody: the bishop on c1 stands in the queen's way.", "Niemand: Der Läufer c1 steht der Dame im Weg."), ("What would ...Bb5 do then?", "Was würde ...Lb5 dann bewirken?", "It uncovers an attack on a1.", "Es deckt einen Angriff auf a1 auf.")],
  [("Connect queen and rook.", "Verbinde Dame und Turm.", "a1 e1", "a8a1")],
  ("Bb2! protects the rook on a1, connects it with the queen and puts the bishop on the long diagonal towards Black's king. Without this move ...Bb5 is a discovered attack that wins material. The threat was hidden behind a harmless-looking bishop: look along files through single pieces.",
   "Lb2! deckt den Turm a1, verbindet ihn mit der Dame und stellt den Läufer auf die lange Diagonale zum schwarzen König. Ohne diesen Zug ist ...Lb5 ein Abzugsangriff, der Material gewinnt. Die Drohung war hinter einem harmlosen Läufer versteckt: Schau auf Linien durch einzelne Figuren hindurch."),
  ("One piece between two rooks: who profits when it moves?", "Eine Figur zwischen zwei Türmen: Wem nützt es, wenn sie zieht?"))

R("lp-pro-766754", ("Offer the queens", "Biete die Damen an"),
  ("Black to move. White wants to take on d4 and f5. Which queen move takes the strength out of the attack?", "Schwarz am Zug. Weiss will auf d4 und f5 schlagen. Welcher Damenzug nimmt dem Angriff die Kraft?"),
  [("Which white piece coordinates everything?", "Welche weisse Figur hält alles zusammen?", "The queen on c5.", "Die Dame c5."), ("What would a trade do for your king?", "Was brächte ein Tausch deinem König?", "Safety.", "Sicherheit.")],
  [("Meet the queen on her row.", "Begegne der Dame auf ihrer Reihe.", "c5")],
  ("...Qb5! offers the trade. After Qxb5 cxb5 Nxd4 Black gives a pawn back, but the king is safe and the rook on a8 presses on a2. ...Qxa2 wins a pawn, and then White's queen and knight take over: Nxd4 follows. If the opponent's attack depends on the queen, the trade is the best prophylaxis.",
   "...Db5! bietet den Tausch an. Nach Dxb5 cxb5 Sxd4 gibt Schwarz einen Bauern zurück, aber der König ist sicher, und der Turm a8 drückt auf a2. ...Dxa2 gewinnt einen Bauern, und dann übernehmen Dame und Springer von Weiss: Es folgt Sxd4. Hängt der gegnerische Angriff an der Dame, ist der Tausch die beste Prophylaxe."),
  ("An attack without the queen is half an attack.", "Ein Angriff ohne Dame ist nur ein halber Angriff."), level=3,
  good=[("Qxa2", "A pawn, but Nxd4 follows and White's queen dominates. What if she were traded?", "Ein Bauer, aber es folgt Sxd4, und die weisse Dame beherrscht das Brett. Was, wenn sie getauscht wäre?")])

R("lp-pro-ac078e", ("The quiet threat", "Die stille Drohung"),
  ("Black to move. White's pieces are close to your king, but the strongest threat is a pawn move. Which one?", "Schwarz am Zug. Die weissen Figuren stehen nahe bei deinem König, aber die stärkste Drohung ist ein Bauernzug. Welcher?"),
  [("What would the pawn attack on a5?", "Was würde der Bauer auf a5 angreifen?", "The knight on b6.", "Den Springer b6."), ("Which white piece looks at c7 and d4?", "Welche weisse Figur schaut nach c7 und d4?", "The knight on b5.", "Der Springer b5.")],
  [("Ask the knight on b5 first.", "Frag zuerst den Springer b5.", "b5")],
  ("...a6! attacks the knight on b5 before White gets a5 in. After Qf7+ Kd8 Na3 the knight is far away, and Black's king is safe enough on d8, because the attack has lost a piece. ...a5 stops the pawn, too, but the knight on b5 stays strong. Prophylaxis often means driving away the piece that makes the threats possible.",
   "...a6! greift den Springer b5 an, bevor Weiss zu a5 kommt. Nach Df7+ Kd8 Sa3 ist der Springer weit weg, und der schwarze König steht auf d8 sicher genug, weil dem Angriff eine Figur fehlt. ...a5 stoppt den Bauern auch, aber der Springer b5 bleibt stark. Prophylaxe heisst oft: die Figur vertreiben, die die Drohungen möglich macht."),
  ("Drive away the piece that supports the threats.", "Vertreib die Figur, die die Drohungen stützt."),
  fb=[("a5", "The pawn is stopped, but the knight on b5 stays in your position.", "Der Bauer ist gestoppt, aber der Springer b5 bleibt in deiner Stellung.")])

R("lp-pro-89332b", ("Keep the lines closed", "Halte die Linien geschlossen"),
  ("Black to move. White's queen, bishop and pawn aim at f5. How do you hold it?", "Schwarz am Zug. Dame, Läufer und Bauer von Weiss zielen auf f5. Wie hältst du das Feld?"),
  [("Who attacks f5?", "Wer greift f5 an?", "The e4 pawn, with queen and bishop behind it.", "Der Bauer e4, mit Dame und Läufer dahinter."), ("Which piece can help at once?", "Welche Figur kann sofort helfen?", "The queen.", "Die Dame.")],
  [("Bring the queen closer.", "Bring die Dame näher.", "f5 g6")],
  ("...Qf6! protects f5 and stands next to the king. White stays better, but there is no quick win. With ...fxe4 you open the diagonal for White's queen and bishop yourself, and after ...Kg7 the f5 pawn falls. If lines point at your king, protect the pawn that keeps them closed, and do not open them yourself.",
   "...Df6! deckt f5 und steht neben dem König. Weiss steht weiter besser, aber es gibt keinen schnellen Gewinn. Mit ...fxe4 öffnest du der weissen Dame und dem Läufer die Diagonale selbst, und nach ...Kg7 fällt der Bauer f5. Zeigen Linien auf deinen König, deck den Bauern, der sie geschlossen hält, und öffne sie nicht selbst."),
  ("Do not open the lines that point at your king.", "Öffne nicht die Linien, die auf deinen König zeigen."),
  fb=[("fxe4", "That opens the diagonal b1-g6 with your own hands.", "Damit öffnest du die Diagonale b1-g6 selbst.")])

R("lp-pro-af33f4", ("Prepare for the queen on h5", "Bereite dich auf die Dame auf h5 vor"),
  ("Black to move. White wants to play Qh5 against h7. Which quiet bishop move prepares your defence?", "Schwarz am Zug. Weiss will mit Dh5 gegen h7 spielen. Welcher ruhige Läuferzug bereitet deine Verteidigung vor?"),
  [("What does the knight on g5 attack besides h7?", "Was greift der Springer g5 ausser h7 noch an?", "The bishop on e6.", "Den Läufer e6."), ("Which pawn move would chase the knight?", "Welcher Bauernzug würde den Springer vertreiben?", "...h6.", "...h6.")],
  [("Move the bishop out of the knight's reach.", "Zieh den Läufer aus der Reichweite des Springers.", "e6 g5")],
  ("...Bd7 (or ...Bc8) avoids the trade on e6 and makes ...h6 possible: then the knight on g5 must go back. After a slow rook move Qh5 comes with a double attack on h7. The bishop steps back only one or two squares, but the whole attack loses its base. A good retreat can win time.",
   "...Ld7 (oder ...Lc8) vermeidet den Tausch auf e6 und macht ...h6 möglich: Dann muss der Springer g5 zurück. Nach einem langsamen Turmzug kommt Dh5 mit doppeltem Angriff auf h7. Der Läufer geht nur ein oder zwei Felder zurück, aber der ganze Angriff verliert seine Grundlage. Ein guter Rückzug kann Zeit gewinnen."),
  ("A small retreat can take the ground from an attack.", "Ein kleiner Rückzug kann einem Angriff den Boden nehmen."), level=3,
  good=[("Bc8", "The same idea, and it works. On d7 the bishop also keeps the rooks connected.", "Dieselbe Idee, und sie funktioniert. Auf d7 lässt der Läufer ausserdem die Türme verbunden.")])

R("lp-pro-86465f", ("Two pieces under fire", "Zwei Figuren unter Beschuss"),
  ("White to move. The c5 pawn attacks your knight on d4, and your d5 pawn is a target, too. Which move solves both?", "Weiss am Zug. Der Bauer c5 greift deinen Springer d4 an, und auch dein Bauer d5 ist ein Ziel. Welcher Zug löst beides?"),
  [("Who protects the d5 pawn now?", "Wer deckt den Bauern d5 im Moment?", "Only the knight on c3: your other knight blocks the queen.", "Nur der Springer c3: Dein anderer Springer steht der Dame im Weg."), ("What happens when the knight leaves the d-file?", "Was passiert, wenn der Springer die d-Linie verlässt?", "The queen on d3 protects d5.", "Die Dame d3 deckt d5.")],
  [("Keep the d-file open for your queen.", "Halte die d-Linie für deine Dame offen.", "d5 d3")],
  ("Nde2! saves the knight, and the queen on d3 now protects d5. The knight also supports c3 and can go to g3 or f4 later. Ndb5 looks active, but ...a6 drives it back. Rook moves forget that the knight hangs. When two things are attacked, look for the square that keeps all your pieces connected.",
   "Sde2! rettet den Springer, und die Dame d3 deckt jetzt d5. Der Springer stützt auch c3 und kann später nach g3 oder f4. Sdb5 sieht aktiv aus, aber ...a6 vertreibt ihn. Turmzüge vergessen, dass der Springer hängt. Sind zwei Dinge angegriffen, such das Feld, das alle deine Figuren verbunden hält."),
  ("Retreat to the square that connects your pieces.", "Zieh auf das Feld zurück, das deine Figuren verbindet."), level=3,
  fb=[("Ndb5", "Active for one move: ...a6 chases the knight away.", "Für einen Zug aktiv: ...a6 vertreibt den Springer.")])

R("lp-pro-ba7b57", ("Close the file, open the attack", "Schliess die Linie, öffne den Angriff"),
  ("White to move. Black's queen wants to check on e3. Which move prevents that and attacks something?", "Weiss am Zug. Die schwarze Dame will auf e3 Schach geben. Welcher Zug verhindert das und greift an?"),
  [("Which of your pieces is in danger after the check?", "Welche deiner Figuren ist nach dem Schach in Gefahr?", "The knight on c3.", "Der Springer c3."), ("Which piece can close the e-file?", "Welche Figur kann die e-Linie schliessen?", "The same knight.", "Derselbe Springer.")],
  [("The knight can stand in the way and look at d6.", "Der Springer kann im Weg stehen und auf d6 schauen.", "d6 c5")],
  ("Ne4! closes the file and attacks d6 and c5, where queen and rook help. Defence turns into attack. Kf2 only defends, and after Qxd6 Qe3+ Black gets exactly the check she wanted. The best prophylactic moves do not only say no: they also start your own plan.",
   "Se4! schliesst die Linie und greift d6 und c5 an, wo Dame und Turm mithelfen. Aus Verteidigung wird Angriff. Kf2 verteidigt nur, und nach Dxd6 De3+ bekommt Schwarz genau das gewünschte Schach. Die besten prophylaktischen Züge sagen nicht nur Nein: Sie beginnen auch deinen eigenen Plan."),
  ("The best defence starts your own plan.", "Die beste Verteidigung beginnt deinen eigenen Plan."),
  fb=[("Qxd6", "Greedy: ...Qe3+ comes with check and then takes the knight on c3.", "Gierig: ...De3+ kommt mit Schach und schlägt dann den Springer c3."), ("Kf2", "Safe, but passive. Can a piece stand on the e-file?", "Sicher, aber passiv. Kann eine Figur auf die e-Linie?")])

# ================= Conversion =================
R("lp-ass-5da49f", ("Active pieces and an extra pawn", "Aktive Figuren und ein Mehrbauer"),
  ("Black to move. Your pawn on g6 is attacked. How do you judge the position?", "Schwarz am Zug. Dein Bauer g6 ist angegriffen. Wie beurteilst du die Stellung?"),
  [("Which white pawns are weak?", "Welche weissen Bauern sind schwach?", "f4 and b6.", "f4 und b6."), ("Which of your pieces can protect g6 without losing activity?", "Welche deiner Figuren kann g6 decken, ohne Aktivität zu verlieren?", "The king from f7.", "Der König von f7.")],
  [("Compare the bishops and the rooks.", "Vergleiche die Läufer und die Türme.", "e3 e4 f4 g6")],
  ("Black has an extra pawn, and rook, bishop and knight all stand in the centre. White's f4 pawn falls soon. ...Kf7! protects g6 and keeps everything active. If Black lets g6 go, White's rook wakes up, and the advantage is gone. Converting means first keeping what you have.",
   "Schwarz hat einen Mehrbauern, und Turm, Läufer und Springer stehen alle im Zentrum. Der weisse Bauer f4 fällt bald. ...Kf7! deckt g6 und lässt alles aktiv. Gibt Schwarz g6 her, erwacht der weisse Turm, und der Vorteil ist weg. Verwerten heisst zuerst: behalten, was du hast."),
  ("First keep the advantage, then increase it.", "Zuerst den Vorteil behalten, dann vergrössern."),
  opts=[("w", "White is better: g6 falls", "Weiss steht besser: g6 fällt", False, "It does not have to: the king can protect it.", "Muss er nicht: Der König kann ihn decken."),
        ("e", "Equal: each side has a weak pawn", "Ausgeglichen: Jede Seite hat einen schwachen Bauern", False, "Black already has one more, and the pieces are better placed.", "Schwarz hat schon einen mehr, und die Figuren stehen besser."),
        ("b", "Black is better: ...Kf7 keeps everything", "Schwarz steht besser: ...Kf7 behält alles", True, "Right: and f4 is the next target.", "Richtig: Und f4 ist das nächste Ziel.")])

R("lp-ass-10a6a8", ("A piece less, but the attack", "Eine Figur weniger, aber der Angriff"),
  ("White to move. Black has a piece for pawns. Who stands better, and what decides?", "Weiss am Zug. Schwarz hat eine Figur für Bauern. Wer steht besser, und was entscheidet?"),
  [("Which open file leads close to the black king?", "Welche offene Linie führt nahe an den schwarzen König?", "The e-file.", "Die e-Linie."), ("Which white piece is not playing yet?", "Welche weisse Figur spielt noch nicht mit?", "The rook on h1.", "Der Turm h1.")],
  [("Bring the last rook to the open file.", "Bring den letzten Turm auf die offene Linie.", "e1 d8")],
  ("White is better, although Black has the extra piece: the king on d8 has no shelter, and the d6 pawn cuts Black's position in two. Rhe1! takes the e-file, and all white pieces attack. After slow moves Black plays ...Re8, and the advantage is gone. An attack is an advantage with an expiry date: bring everybody at once.",
   "Weiss steht besser, obwohl Schwarz die Mehrfigur hat: Der König d8 hat keinen Schutz, und der Bauer d6 teilt die schwarze Stellung in zwei Hälften. The1! nimmt die e-Linie, und alle weissen Figuren greifen an. Nach langsamen Zügen spielt Schwarz ...Te8, und der Vorteil ist weg. Ein Angriff ist ein Vorteil mit Ablaufdatum: Hol sofort alle Figuren dazu."),
  ("An attack is a short-lived advantage: use it with all pieces.", "Angriff ist ein kurzlebiger Vorteil: Nutze ihn mit allen Figuren."),
  opts=[("w", "White: the black king is open, and Rhe1 comes", "Weiss: Der schwarze König steht offen, und The1 kommt", True, "Right: activity against the king weighs more here.", "Richtig: Aktivität gegen den König wiegt hier mehr."),
        ("e", "Equal: a piece against pawns and attack", "Ausgeglichen: eine Figur gegen Bauern und Angriff", False, "Only if White plays slowly.", "Nur wenn Weiss langsam spielt."),
        ("b", "Black: a piece is a piece", "Schwarz: Eine Figur ist eine Figur", False, "Black's rooks and king do not work together. Look at the e-file.", "Türme und König von Schwarz arbeiten nicht zusammen. Schau auf die e-Linie.")])

R("lp-ass-58906e", ("Two pawns up, one weak point", "Zwei Bauern mehr, ein wunder Punkt"),
  ("White to move. You have two extra pawns, but you are not developed. What is your judgement?", "Weiss am Zug. Du hast zwei Mehrbauern, bist aber nicht entwickelt. Wie urteilst du?"),
  [("Which square do queen b6 and knight g4 attack together?", "Welches Feld greifen Dame b6 und Springer g4 gemeinsam an?", "f2.", "f2."), ("Which quiet move closes the queen's diagonal?", "Welcher ruhige Zug schliesst die Damendiagonale?", "e3.", "e3.")],
  [("Solve f2 first.", "Löse zuerst das Problem f2.", "f2", "b6f2")],
  ("White is better, but only with e3!: the pawn closes the diagonal to f2 and opens the bishop's way. If White grabs more with axb7, ...Qxf2+ turns the game around. An extra pawn is no reason to hurry. Solve the opponent's one threat, finish development and only then count pawns.",
   "Weiss steht besser, aber nur mit e3!: Der Bauer schliesst die Diagonale nach f2 und öffnet dem Läufer den Weg. Nimmt Weiss mit axb7 noch mehr, dreht ...Dxf2+ die Partie. Ein Mehrbauer ist kein Grund zur Eile. Löse zuerst die eine Drohung des Gegners, entwickle fertig und zähle erst dann die Bauern."),
  ("Ahead in material: first close the last hole.", "Material mehr: Schliess zuerst das letzte Loch."),
  opts=[("w", "White is better, if f2 is secured first", "Weiss steht besser, wenn zuerst f2 gesichert wird", True, "Right: e3 is the move.", "Richtig: e3 ist der Zug."),
        ("e", "White is winning: take on b7", "Weiss gewinnt: Schlag auf b7", False, "Then ...Qxf2+ and your king has to run.", "Dann folgt ...Dxf2+, und dein König muss laufen."),
        ("b", "Black is better: the attack on f2 cannot be stopped", "Schwarz steht besser: Der Angriff auf f2 ist nicht zu stoppen", False, "One pawn move stops it.", "Ein Bauernzug stoppt ihn.")])

R("lp-plan-1f83de", ("A home deep in enemy land", "Ein Zuhause tief im Gegnerland"),
  ("White to move. Your knight on c4 can jump to a square from which no black pawn can chase it safely. What does it hit there?", "Weiss am Zug. Dein Springer c4 kann auf ein Feld springen, von dem ihn kein schwarzer Bauer vertreibt. Was greift er dort an?"),
  [("Which square do your a- and c-pawns protect together?", "Welches Feld decken dein a- und dein c-Bauer gemeinsam?", "b6.", "b6."), ("What does a knight attack from there?", "Was greift ein Springer von dort aus an?", "The rook on d5.", "Den Turm d5.")],
  [("Two pawns support the square.", "Zwei Bauern stützen das Feld.", "a5 c5 d5")],
  ("Nb6! attacks the rook and stands safely, protected by two pawns. The rook must leave d5, and White keeps the initiative. Nd2 goes back without reason, and a6 opens the queenside and gives Black counterplay. To convert an advantage, put your pieces on squares from which nobody can chase them.",
   "Sb6! greift den Turm an und steht sicher, von zwei Bauern gedeckt. Der Turm muss d5 verlassen, und Weiss behält die Initiative. Sd2 geht ohne Grund zurück, und a6 öffnet den Damenflügel und gibt Schwarz Gegenspiel. Um einen Vorteil zu verwerten, stell deine Figuren auf Felder, von denen sie niemand vertreibt."),
  ("Strong squares make an advantage permanent.", "Starke Felder machen einen Vorteil dauerhaft."), level=2,
  opts=[("nd2", "Nd2, protecting and regrouping", "Sd2, decken und umgruppieren", False, "A step back: ...Qh8 offers the queens, and Black is fine.", "Ein Schritt zurück: ...Dh8 bietet die Damen an, und Schwarz steht gut.", "Nd2"),
        ("nb6", "Nb6, attacking the rook from a safe square", "Sb6, den Turm von einem sicheren Feld angreifen", True, "Right: nobody can chase this knight.", "Richtig: Diesen Springer vertreibt niemand.", "Nb6"),
        ("a6", "a6, opening the queenside", "a6, den Damenflügel öffnen", False, "It opens lines for Black, too.", "Das öffnet auch Schwarz Linien.", "a6")])

R("lp-cand-0816e1", ("Shut the bishop out", "Sperr den Läufer aus"),
  ("Black to move. White wants f5 with an attack. ...Be6 or ...d3: which one disturbs White more?", "Schwarz am Zug. Weiss will f5 mit Angriff spielen. ...Le6 oder ...d3: Was stört Weiss mehr?"),
  [("Which white piece supports f5 from far away?", "Welche weisse Figur stützt f5 von weitem?", "The bishop on b1.", "Der Läufer b1."), ("Where could a pawn close its diagonal?", "Wo könnte ein Bauer seine Diagonale schliessen?", "On d3.", "Auf d3.")],
  [("Use the passed pawn as a plug.", "Nutze den Freibauern als Pfropfen.", "d4", "b1h7")],
  ("...d3! The passed pawn moves up and closes the diagonal b1-h7, so the bishop on b1 is out of play. ...Be6 looks natural, but f5 comes with tempo against the bishop. A passed pawn is not only there to become a queen: it can also cut the enemy position in two.",
   "...d3! Der Freibauer rückt vor und schliesst die Diagonale b1-h7, der Läufer b1 ist aus dem Spiel. ...Le6 sieht natürlich aus, aber dann kommt f5 mit Tempo gegen den Läufer. Ein Freibauer ist nicht nur zum Umwandeln da: Er kann auch die gegnerische Stellung in zwei Teile schneiden."),
  ("A passed pawn can also shut in enemy pieces.", "Ein Freibauer kann auch Figuren einsperren."),
  good=[("Be6", "Development, but f5 hits the bishop. Can you first take the power out of f5?", "Entwicklung, aber f5 trifft den Läufer. Kannst du f5 zuerst die Kraft nehmen?")],
  why=(("Why is ...d3 better than ...Be6?", "Warum ist ...d3 besser als ...Le6?"), ("It shuts in the bishop that supports f5.", "Es sperrt den Läufer ein, der f5 stützt."),
       ("The pawn cannot be stopped any more.", "Der Bauer ist nicht mehr aufzuhalten.", "White can still stop it. The point is the closed line.", "Weiss kann ihn noch aufhalten. Es geht um die geschlossene Linie."), ("It attacks White's queen.", "Es greift die weisse Dame an.", "No: a pawn on d3 attacks c2 and e2.", "Nein: Ein Bauer auf d3 greift c2 und e2 an.")))

R("lp-cand-c5b587", ("Castle or use the moment?", "Rochieren oder den Moment nutzen?"),
  ("White to move. You are a pawn up. O-O is safe. But what can your centre do right now?", "Weiss am Zug. Du hast einen Mehrbauern. O-O ist sicher. Aber was kann dein Zentrum jetzt?"),
  [("Which black piece protects h7?", "Welche schwarze Figur deckt h7?", "The knight on f6, besides the king.", "Der Springer f6, neben dem König."), ("How could a pawn chase it?", "Wie könnte ein Bauer ihn vertreiben?", "By reaching e5.", "Indem er e5 erreicht.")],
  [("Prepare the advance to e5.", "Bereite den Vorstoss nach e5 vor.", "f6 h7", "c2h7")],
  ("e4! takes the centre and prepares e5, which chases the defender of h7 away from queen and bishop. O-O is good too, but it gives Black time for ...c5 and ...Bb7. When you are ahead and your pieces are ready, do not slow down out of habit: ask whether your opponent can use the extra move better than you.",
   "e4! nimmt das Zentrum und bereitet e5 vor, das den Verteidiger von h7 vor Dame und Läufer vertreibt. O-O ist auch gut, gibt Schwarz aber Zeit für ...c5 und ...Lb7. Wenn du vorne liegst und deine Figuren bereitstehen, bremse nicht aus Gewohnheit: Frag dich, ob dein Gegner den zusätzlichen Zug besser nutzen kann als du."),
  ("Before a routine move, ask who profits from the time.", "Frag vor einem Routinezug, wem die Zeit nützt."), level=3,
  good=[("O-O", "Good and safe. But ...c5 and ...Bb7 free Black. Can you create a threat first?", "Gut und sicher. Aber ...c5 und ...Lb7 befreien Schwarz. Kannst du zuerst eine Drohung schaffen?")],
  why=(("Why is e4 better than O-O here?", "Warum ist e4 hier besser als O-O?"), ("It prepares e5 against the defender of h7.", "Es bereitet e5 gegen den Verteidiger von h7 vor."),
       ("White may not castle.", "Weiss darf nicht rochieren.", "White may, and it is not bad.", "Weiss darf, und es ist nicht schlecht."), ("It wins a second pawn.", "Es gewinnt einen zweiten Bauern.", "Not directly: it gains time and space.", "Nicht direkt: Es gewinnt Zeit und Raum.")))

R("lp-cand-13c1dc", ("Chase the queen first", "Vertreib zuerst die Dame"),
  ("White to move. Your pawn on d6 is strong, but Black's queen sits in your position. a5 or Re3?", "Weiss am Zug. Dein Bauer d6 ist stark, aber die schwarze Dame sitzt in deiner Stellung. a5 oder Te3?"),
  [("Which white piece can attack the queen on e2?", "Welche weisse Figur kann die Dame e2 angreifen?", "The rook.", "Der Turm."), ("Which file does the rook get?", "Welche Linie bekommt der Turm?", "The open e-file.", "Die offene e-Linie.")],
  [("Gain a move and a file.", "Gewinne einen Zug und eine Linie.", "e2")],
  ("Re3! attacks the queen and takes the open e-file. Black must move her away, and your pieces work better together. a5 is a good plan on the queenside, but the queen stays annoying. With a big trump like the d6 pawn you do not need speed: first take away the opponent's only active piece.",
   "Te3! greift die Dame an und nimmt die offene e-Linie. Schwarz muss sie wegziehen, und deine Figuren arbeiten besser zusammen. a5 ist ein guter Plan am Damenflügel, aber die Dame bleibt lästig. Mit einem grossen Trumpf wie dem Bauern d6 brauchst du keine Eile: Nimm dem Gegner zuerst die einzige aktive Figur."),
  ("Ahead? Remove the opponent's only active piece.", "Im Vorteil? Nimm dem Gegner die einzige aktive Figur."), level=3,
  good=[("a5", "A useful break, but the black queen stays active. Can you gain a move against her?", "Ein nützlicher Hebel, aber die schwarze Dame bleibt aktiv. Kannst du gegen sie einen Zug gewinnen?")],
  why=(("Why is Re3 better than a5?", "Warum ist Te3 besser als a5?"), ("It drives the queen away and takes the e-file.", "Es vertreibt die Dame und nimmt die e-Linie."),
       ("It traps the queen.", "Es fängt die Dame.", "No: she has d1 and a few other squares.", "Nein: Sie hat d1 und einige andere Felder."), ("a5 loses the d6 pawn.", "a5 verliert den Bauern d6.", "No: d6 is not in danger.", "Nein: d6 ist nicht in Gefahr.")))

R("lp-cand-971c48", ("Help your trump", "Hilf deinem Trumpf"),
  ("Black to move. You have a passed pawn on the a-file. ...Ba4 attacks the queen, ...a4 pushes. Which one helps the pawn more?", "Schwarz am Zug. Du hast einen Freibauern auf der a-Linie. ...La4 greift die Dame an, ...a4 schiebt. Was hilft dem Bauern mehr?"),
  [("What stands in front of the pawn after ...Ba4?", "Was steht nach ...La4 vor dem Bauern?", "Your own bishop.", "Dein eigener Läufer."), ("Who protects the pawn after ...a4?", "Wer deckt den Bauern nach ...a4?", "Bishop, queen and rook.", "Läufer, Dame und Turm.")],
  [("Do not block your own passed pawn.", "Stell dich deinem eigenen Freibauern nicht in den Weg.", "a5")],
  ("...a4! brings the pawn closer to a1, and all your pieces support it. White must keep one eye on it from now on. ...Ba4 gains a move against the queen, but the bishop then blocks its own pawn, and the game is equal. Ask of each move whether it supports your main trump or stands in its way.",
   "...a4! bringt den Bauern näher nach a1, und alle deine Figuren stützen ihn. Weiss muss ab jetzt ständig auf ihn achten. ...La4 gewinnt einen Zug gegen die Dame, aber dann blockiert der Läufer den eigenen Bauern, und die Partie ist ausgeglichen. Frag dich bei jedem Zug, ob er deinen wichtigsten Trumpf stützt oder ihm im Weg steht."),
  ("Do not block your own passed pawn.", "Blockiere deinen eigenen Freibauern nicht."), level=3,
  good=[("Ba4", "It attacks the queen, but the bishop stands in front of your passed pawn. Which move helps the pawn?", "Es greift die Dame an, aber der Läufer steht vor deinem Freibauern. Welcher Zug hilft dem Bauern?")],
  why=(("Why is ...a4 better than ...Ba4?", "Warum ist ...a4 besser als ...La4?"), ("The pawn moves on, and nothing blocks it.", "Der Bauer rückt vor, und nichts blockiert ihn."),
       ("It wins the white queen.", "Es gewinnt die weisse Dame.", "No: it strengthens the pawn.", "Nein: Es stärkt den Bauern."), ("...Ba4 loses the bishop.", "...La4 verliert den Läufer.", "No: but it blocks the pawn.", "Nein: Aber er blockiert den Bauern.")))

# ================= The two other exercises with options that were too close =================
R("lp-plan-530b98", ("Which break is prepared?", "Welcher Hebel ist vorbereitet?"),
  ("Black to move. White's rook on e5 presses on e6. Which move attacks its support?", "Schwarz am Zug. Der weisse Turm e5 drückt auf e6. Welcher Zug greift seine Stütze an?"),
  [("Which pawn protects the rook on e5?", "Welcher Bauer deckt den Turm e5?", "The one on f4.", "Der auf f4."), ("Which of your pieces look towards White's king if the lines open?", "Welche deiner Figuren schauen zum weissen König, wenn Linien aufgehen?", "Queen c7 and bishop c6.", "Dame c7 und Läufer c6.")],
  [("Attack f4.", "Greif f4 an.", "f4")],
  ("...g5! attacks the f4 pawn, which holds the rook on e5. After fxg5 hxg5 the knight can go to f4, and queen and bishop aim at White's king. It even works when White takes on e6. ...a5 and ...Re8 wait, and White doubles rooks on the e-file. A break is right when your pieces are ready for the lines it opens.",
   "...g5! greift den Bauern f4 an, der den Turm e5 hält. Nach fxg5 hxg5 kann der Springer nach f4 gehen, und Dame und Läufer zielen auf den weissen König. Das funktioniert sogar, wenn Weiss auf e6 schlägt. ...a5 und ...Te8 warten ab, und Weiss verdoppelt die Türme auf der e-Linie. Ein Hebel ist richtig, wenn deine Figuren für die Linien bereit sind, die er öffnet."),
  ("Attack the pawn that supports the strong piece.", "Greif den Bauern an, der die starke Figur stützt."),
  opts=[("a5", "...a5, stopping White's queenside", "...a5, den Damenflügel stoppen", False, "Too slow: Rae1 doubles against e6.", "Zu langsam: Tae1 verdoppelt gegen e6.", "a5"),
        ("g5", "...g5, attacking the support of the rook", "...g5, die Stütze des Turms angreifen", True, "Right: f4 must give way.", "Richtig: f4 muss weichen.", "g5"),
        ("re8", "...Re8, protecting e6 again", "...Te8, e6 noch einmal decken", False, "Passive: White doubles rooks and keeps the pressure.", "Passiv: Weiss verdoppelt die Türme und behält den Druck.", "Re8")])

R("lp-plan-549571", ("Develop with a target", "Entwickle dich mit einem Ziel"),
  ("White to move. The d4 pawn holds your centre back. Which developing move attacks it at once?", "Weiss am Zug. Der Bauer d4 bremst dein Zentrum. Welcher Entwicklungszug greift ihn sofort an?"),
  [("Which piece protects d4 now?", "Welche Figur deckt d4 im Moment?", "Only the queen on d8.", "Nur die Dame d8."), ("Which piece attacks along files?", "Welche Figur greift auf Linien an?", "The rook.", "Der Turm.")],
  [("Opposite the queen, behind the pawn.", "Gegenüber der Dame, hinter dem Bauern.", "d4 d8")],
  ("Rd1! attacks d4 and stands opposite the queen. Black must spend time on the defence, and your pieces come out with tempo. Na3 puts the knight on the rim, and after h3 Black develops calmly with ...Be7 and castles. In the opening, the best developing move is the one your opponent has to answer.",
   "Td1! greift d4 an und steht der Dame gegenüber. Schwarz muss Zeit für die Deckung aufwenden, und deine Figuren kommen mit Tempo heraus. Sa3 stellt den Springer an den Rand, und nach h3 entwickelt sich Schwarz ruhig mit ...Le7 und rochiert. In der Eröffnung ist der beste Entwicklungszug der, auf den der Gegner antworten muss."),
  ("The best developing move asks a question.", "Der beste Entwicklungszug stellt eine Frage."),
  opts=[("rd1", "Rd1, attacking d4", "Td1 mit Angriff auf d4", True, "Right: d4 needs protection at once.", "Richtig: d4 braucht sofort Deckung.", "Rd1"),
        ("na3", "Na3, developing the knight", "Sa3, den Springer entwickeln", False, "On the rim it attacks nothing, and ...Bg4 follows.", "Am Rand greift er nichts an, und es folgt ...Lg4.", "Na3"),
        ("h3", "h3, taking g4 from the pieces", "h3, um g4 zu nehmen", False, "Black simply develops and castles.", "Schwarz entwickelt sich einfach und rochiert.", "h3")])
