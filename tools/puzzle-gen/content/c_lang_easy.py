"""Learning Path, language revision (27.12.2026), part 2: the Easy exercises written by hand.
All of them were read again; only the fields named here are replaced, everything else was already clear.
Format: see easy() in c_lang.py."""

EASY = {}


def E(id, **r):
    EASY[id] = r


BRING_OUT_EARLY_QUEEN = ("Attack an early queen while you bring out your pieces.", "Greif eine frühe Dame an und bring dabei deine Figuren heraus.")
WIN_BACK = ("Win a pawn back with a move that brings out a piece.", "Hol einen Bauern mit einem Zug zurück, der eine Figur herausbringt.")

# ================= Centre, development, king =================
E("centre-squares",
  h={1: ("They are on ranks 4 and 5.", "Sie liegen auf den Reihen 4 und 5.")},
  e=("d4, e4, d5 and e5 are the centre. A piece in the middle reaches many more squares than a piece on the edge. That is why both players want these squares from the very first move.",
     "d4, e4, d5 und e5 sind das Zentrum. Eine Figur in der Mitte erreicht viel mehr Felder als eine Figur am Rand. Darum wollen beide Seiten diese Felder schon ab dem ersten Zug."))
E("centre-first-move",
  o={"d4": ("Yes: a centre pawn. The queen protects it, and the bishop on c1 gets free.", "Ja: ein Zentrumsbauer. Die Dame deckt ihn, und der Läufer c1 wird frei."),
     "a4": ("A pawn on the edge does nothing for the centre, and no important piece gets free.", "Ein Bauer am Rand tut nichts fürs Zentrum, und keine wichtige Figur wird frei."),
     "nh3": ("On the edge the knight reaches only a few squares. Nf3 is better.", "Am Rand erreicht der Springer nur wenige Felder. Sf3 ist besser.")})
E("centre-ideal",
  e=("d4 puts a second pawn into the centre. Side by side, the pawns on e4 and d4 attack c5, d5, e5 and f5. Black's pieces are not safe there, and your own pieces get a lot of room.",
     "d4 stellt einen zweiten Bauern ins Zentrum. Nebeneinander greifen die Bauern e4 und d4 die Felder c5, d5, e5 und f5 an. Schwarze Figuren stehen dort nicht sicher, und deine eigenen Figuren bekommen viel Platz."),
  r=("Your opponent gives you time? Take the centre.", "Dein Gegner lässt dir Zeit? Nimm das Zentrum."))
E("dev-who-is-home",
  e=("The knight on b1 and the bishop on c1 have not moved yet. Black has already brought out two knights and a bishop. Bringing your pieces out is called development. White can play Nc3 next and then bring out the bishop.",
     "Der Springer b1 und der Läufer c1 haben noch nicht gezogen. Schwarz hat schon zwei Springer und einen Läufer herausgebracht. Figuren herausbringen heisst Entwicklung. Weiss kann als Nächstes Sc3 spielen und dann den Läufer herausbringen."),
  r=("Bring out your knights and bishops early.", "Bring deine Springer und Läufer früh heraus."))
E("dev-early-queen",
  e=("The white queen came out early and alone. Answer with a move that protects e5 and brings out a piece. After ...Nc6 you can chase the queen later with ...g6 or ...Nf6. Each time she runs away, you win time.",
     "Die weisse Dame kam früh und allein heraus. Antworte mit einem Zug, der e5 deckt und eine Figur herausbringt. Nach ...Sc6 kannst du die Dame später mit ...g6 oder ...Sf6 vertreiben. Jedes Mal, wenn sie wegläuft, gewinnst du Zeit."),
  r=("A threat? Answer with a move that also brings out a piece.", "Eine Drohung? Antworte mit einem Zug, der auch eine Figur herausbringt."))
E("dev-stop-scholars-mate",
  o={"qe7": ("The queen protects f7. Now the bishop on f8 is shut in, but you are safe.", "Die Dame deckt f7. Jetzt ist der Läufer f8 eingesperrt, aber du bist sicher."),
     "nf6": ("It looks good, but Qxf7 is checkmate. This is called the Scholar's Mate.", "Es sieht gut aus, aber Dxf7 ist matt. Das heisst Schäfermatt."),
     "a6": ("This does nothing against the threat: Qxf7 is mate.", "Das tut nichts gegen die Drohung: Dxf7 ist matt.")},
  e=("Only the king protects f7. Queen and bishop both attack this square, so White wants to play Qxf7 mate. First stop this threat: put a pawn in the queen's way, or protect f7. After that you can think about your own plans.",
     "Nur der König deckt f7. Dame und Läufer greifen dieses Feld beide an, darum will Weiss Dxf7 matt spielen. Stoppe zuerst diese Drohung: Stell der Dame einen Bauern in den Weg oder decke f7. Danach kannst du an deine eigenen Pläne denken."))
E("king-castle",
  e=("Castling does two things in one move. The king leaves the middle, and the rook comes closer to it. In the middle lines often open soon, and then the king is easy to attack. So castle early.",
     "Die Rochade tut zwei Dinge in einem Zug. Der König verlässt die Mitte, und der Turm kommt näher zu ihr. In der Mitte öffnen sich oft bald Linien, und dann ist der König leicht anzugreifen. Darum rochiere früh."),
  o={"oo": ("Yes: the king is safe behind its pawns, and the rook comes into the game.", "Ja: Der König ist hinter seinen Bauern sicher, und der Turm kommt ins Spiel."),
     "bg5": ("A good move for the bishop, but the king stays in the middle.", "Ein guter Zug für den Läufer, aber der König bleibt in der Mitte."),
     "kf1": ("After this move the king can never castle, and the rook on h1 is shut in.", "Nach diesem Zug darf der König nie mehr rochieren, und der Turm h1 ist eingesperrt.")})
E("centre-pawn-reach",
  e=("The pawn on e4 attacks d5 and f5. d5 is in the centre, so a black piece is not safe there now. The pawn also opens lines for the queen and for the bishop on f1. One move, two jobs.",
     "Der Bauer e4 greift d5 und f5 an. d5 liegt im Zentrum, darum steht eine schwarze Figur dort jetzt nicht mehr sicher. Der Bauer öffnet auch Linien für die Dame und für den Läufer f1. Ein Zug, zwei Aufgaben."),
  r=("A centre pawn attacks good squares and frees your pieces.", "Ein Zentrumsbauer greift gute Felder an und befreit deine Figuren."))
E("dev-develop-castle",
  o={"bxf7": ("The king takes back, and White has given a bishop for one pawn.", "Der König schlägt zurück, und Weiss hat einen Läufer für einen Bauern gegeben."),
     "ng5": ("The queen on d8 guards g5: ...Qxg5 takes the knight.", "Die Dame d8 bewacht g5: ...Dxg5 schlägt den Springer.")},
  e=("First bring out your pieces and make your king safe. Then attack. One or two pieces alone are too weak: here Bxf7+ and Ng5 each lose a piece.",
     "Bring zuerst deine Figuren heraus und deinen König in Sicherheit. Greif erst dann an. Eine oder zwei Figuren allein sind zu schwach: Hier verlieren Lxf7+ und Sg5 je eine Figur."),
  r=("First bring out your pieces and castle, then attack.", "Zuerst Figuren herausbringen und rochieren, dann angreifen."))
E("dev-meet-the-queen",
  o={"bxc3": ("The pawn is back, but no new piece is out, and the knight has lost its best square.", "Der Bauer ist zurück, aber keine neue Figur ist draussen, und der Springer hat sein bestes Feld verloren."),
     "qd4": ("Black plays ...Nc6 and attacks the queen. You must move her again, and Black wins time.", "Schwarz spielt ...Sc6 und greift die Dame an. Du musst sie noch einmal ziehen, und Schwarz gewinnt Zeit.")},
  e=("Nxc3 does two jobs: it takes the pawn and brings out the knight. White still has one pawn less, but the bishops have open lines, and the pieces come out fast. Can you take back in more than one way? Choose the way that brings out a new piece.",
     "Sxc3 hat zwei Aufgaben: Der Zug schlägt den Bauern und bringt den Springer heraus. Weiss hat noch einen Bauern weniger, aber die Läufer haben offene Linien, und die Figuren kommen schnell heraus. Kannst du auf mehrere Arten zurückschlagen? Wähle die, die eine neue Figur herausbringt."))
E("dev-knight-squares",
  t=("Tap the two best squares for White's knights at the start of the game.", "Tippe die zwei besten Felder für die weissen Springer am Anfang der Partie an."),
  e=("On c3 and f3 the knights attack all four squares of the centre. On a3 or h3 they reach far fewer squares. So knights usually go towards the centre. Bring them out early: their best squares are easy to find.",
     "Auf c3 und f3 greifen die Springer alle vier Zentrumsfelder an. Auf a3 oder h3 erreichen sie viel weniger Felder. Darum gehen Springer meist Richtung Zentrum. Bring sie früh heraus: Ihre besten Felder sind leicht zu finden."))
E("p3-dev-rooks",
  e=("When the queen leaves the first rank, for example to e2 or d2, the rooks protect each other. This is called connected rooks. Now they can go to the open files. Your pieces are all out, the opening is over, and you can make a plan.",
     "Verlässt die Dame die erste Reihe, zum Beispiel nach e2 oder d2, decken sich die Türme gegenseitig. Das heisst verbundene Türme. Jetzt können sie auf die offenen Linien gehen. Deine Figuren sind alle draussen, die Eröffnung ist vorbei, und du kannst einen Plan machen."),
  r=("All pieces are out when nothing stands between your rooks.", "Alle Figuren sind draussen, wenn nichts mehr zwischen deinen Türmen steht."))
E("p3-king-key-guard",
  t=("Black has played ...g6 and castled. Tap the black piece that guards the dark squares around the king.", "Schwarz hat ...g6 gespielt und rochiert. Tippe die schwarze Figur an, die die dunklen Felder um den König bewacht."),
  e=("The pawn has moved to g6, so it no longer protects the dark squares f6 and h6. The bishop on g7 does this job now. A bishop on such a square behind its pawn is called a fianchetto. White wants to play Bh6 and trade this bishop. Black should keep it.",
     "Der Bauer ist nach g6 gezogen, darum deckt er die dunklen Felder f6 und h6 nicht mehr. Diese Aufgabe hat jetzt der Läufer g7. Ein Läufer auf so einem Feld hinter seinem Bauern heisst Fianchetto. Weiss will Lh6 spielen und diesen Läufer tauschen. Schwarz sollte ihn behalten."),
  r=("The bishop next to the king is an important guard.", "Der Läufer neben dem König ist ein wichtiger Wächter."))

# ================= Italian Game =================
E("ita-w-knight",
  f={"d1h5": ("The queen comes out too early. Black will chase her and bring out pieces.", "Die Dame kommt zu früh heraus. Schwarz vertreibt sie und bringt dabei Figuren heraus.")},
  g={"f1c4": ("Good: the bishop comes out. But can a piece come out and attack e5 at the same time?", "Gut: Der Läufer kommt heraus. Aber kann eine Figur herauskommen und gleichzeitig e5 angreifen?"),
     "b1c3": ("Good: a knight comes out. But which knight can also attack e5?", "Gut: Ein Springer kommt heraus. Aber welcher Springer kann auch e5 angreifen?")},
  e=("Nf3 brings out a piece and attacks the pawn on e5. Black must answer this threat. So your knight is out, and you have lost no time.",
     "Sf3 bringt eine Figur heraus und greift den Bauern e5 an. Schwarz muss auf diese Drohung antworten. So ist dein Springer draussen, und du hast keine Zeit verloren."),
  r=("Bring out a piece with a threat.", "Bring eine Figur mit einer Drohung heraus."))
E("ita-b-defend",
  f={"d7d6": ("...d6 protects e5, but no new piece comes out. Find a move that does both.", "...d6 deckt e5, bringt aber keine neue Figur heraus. Finde einen Zug, der beides tut."),
     "f7f6": ("...f6 protects e5, but it opens the way to your king: Nxe5! and then Qh5+ is dangerous.", "...f6 deckt e5, öffnet aber den Weg zu deinem König: Sxe5! und dann Dh5+ ist gefährlich."),
     "d8f6": ("The queen comes out too early and takes the square f6 away from your knight.", "Die Dame kommt zu früh heraus und nimmt deinem Springer das Feld f6 weg."),
     "g8f6": ("You attack e4 instead. That is possible, but here you should protect e5 and bring out a piece.", "Du greifst stattdessen e4 an. Das ist möglich, aber hier sollst du e5 decken und eine Figur herausbringen.")},
  e=("...Nc6 protects the pawn on e5 and brings a knight towards the centre. One move, two jobs.",
     "...Sc6 deckt den Bauern e5 und bringt einen Springer Richtung Zentrum. Ein Zug, zwei Aufgaben."))
E("ita-w-bishop",
  e=("Bc4 is the main move of the Italian Game. The bishop comes out and looks at f7. Only the black king protects this pawn, so it is Black's weakest point. Now you can also castle soon.",
     "Lc4 ist der wichtigste Zug der Italienischen Partie. Der Läufer kommt heraus und schaut auf f7. Nur der schwarze König deckt diesen Bauern, darum ist er der schwächste Punkt von Schwarz. Jetzt kannst du auch bald rochieren."),
  r=("At the start f7 and f2 are the weak points.", "Am Anfang sind f7 und f2 die schwachen Punkte."))
E("ita-b-third",
  o={"nf6": ("Good: the knight comes out and attacks e4. This opening is called the Two Knights Defence.", "Gut: Der Springer kommt heraus und greift e4 an. Diese Eröffnung heisst Zweispringerspiel im Nachzuge."),
     "h6": ("A pawn move on the edge: no new piece is out, and the centre gets no help.", "Ein Bauernzug am Rand: Keine neue Figur ist draussen, und das Zentrum bekommt keine Hilfe."),
     "qf6": ("The queen comes out early and takes the best square away from your knight.", "Die Dame kommt früh heraus und nimmt deinem Springer das beste Feld.")},
  e=("Black does the same as White: bring out a piece, fight for the centre and get ready to castle. ...Bc5 and ...Nf6 both do that.",
     "Schwarz macht dasselbe wie Weiss: eine Figur herausbringen, ums Zentrum kämpfen und die Rochade vorbereiten. ...Lc5 und ...Sf6 tun beide genau das."),
  r=("The same good rules help White and Black.", "Dieselben guten Regeln helfen Weiss und Schwarz."))

# ================= Queen's Gambit =================
E("qg-w-c4",
  e=("c4 is called the Queen's Gambit. The c-pawn attacks d5. If Black takes it, White can usually win the pawn back and gets more room in the centre. A gambit means: you offer a pawn to get something better.",
     "c4 heisst Damengambit. Der c-Bauer greift d5 an. Schlägt Schwarz ihn, kann Weiss den Bauern meist zurückgewinnen und bekommt mehr Platz im Zentrum. Gambit heisst: Du bietest einen Bauern an, um etwas Besseres zu bekommen."),
  r=("A gambit offers a pawn for something else: here, for the centre.", "Ein Gambit bietet einen Bauern für etwas anderes an: hier fürs Zentrum."))
E("qg-b-answers",
  o={"e6": ("Good: the pawn on d5 is protected. But now your bishop on c8 is shut in.", "Gut: Der Bauer d5 ist gedeckt. Aber jetzt ist dein Läufer c8 eingesperrt."),
     "c6": ("Good: the pawn on d5 is protected, and the bishop on c8 stays free. This is the Slav Defence.", "Gut: Der Bauer d5 ist gedeckt, und der Läufer c8 bleibt frei. Das ist die Slawische Verteidigung."),
     "dxc4": ("Possible, if you do not try to keep this pawn at any price.", "Möglich, wenn du diesen Bauern nicht um jeden Preis behalten willst."),
     "f6": ("It does not protect d5. It takes f6 away from your knight and opens the way to your king.", "Es deckt d5 nicht. Es nimmt deinem Springer das Feld f6 und öffnet den Weg zu deinem König.")},
  e=("There is more than one good answer. ...e6 and ...c6 protect d5 with a pawn. ...dxc4 takes the pawn. Then you can give it back later while you bring out your pieces. Choose a move whose idea you understand.",
     "Es gibt mehr als eine gute Antwort. ...e6 und ...c6 decken d5 mit einem Bauern. ...dxc4 schlägt den Bauern. Du kannst ihn später zurückgeben, während du deine Figuren herausbringst. Wähle einen Zug, dessen Idee du verstehst."),
  r=("In the opening ask what each move does.", "Frag in der Eröffnung, was jeder Zug tut."))
E("qga-w-regain",
  g={"d1a4": ("Good: Qa4+ wins the pawn back. But can you win it back and bring out a new piece at the same time?", "Gut: Da4+ holt den Bauern zurück. Aber kannst du ihn zurückholen und dabei eine neue Figur herausbringen?")},
  e=("Bxc4 wins the pawn back and brings out the bishop with one move. From c4 it looks towards f7. White has a good centre and can castle soon.",
     "Lxc4 holt den Bauern zurück und bringt mit einem Zug den Läufer heraus. Von c4 schaut er Richtung f7. Weiss hat ein gutes Zentrum und kann bald rochieren."),
  r=WIN_BACK)
E("qga-calm",
  q={0: ("Should you do everything to keep the pawn on c4?", "Sollst du alles tun, um den Bauern c4 zu behalten?", "No: it is more important to bring out your pieces.", "Nein: Es ist wichtiger, deine Figuren herauszubringen.")},
  h={0: ("Think about your pieces, not about the pawn.", "Denk an deine Figuren, nicht an den Bauern.")},
  o={"nf6": ("Good: a new piece comes out. White may take the pawn back.", "Gut: Eine neue Figur kommt heraus. Weiss darf den Bauern zurückschlagen."),
     "e6": ("Good: it opens the way for the bishop on f8 and prepares ...c5.", "Gut: Es öffnet den Weg für den Läufer f8 und bereitet ...c5 vor."),
     "be6": ("The bishop protects c4, but it stands in front of your e-pawn, and Ng5 can attack it.", "Der Läufer deckt c4, steht aber deinem e-Bauern im Weg, und Sg5 kann ihn angreifen.")},
  e=("You have taken a pawn, but do not try to keep it at any price. Bring out your pieces and play ...e6 and ...c5. White needs a move to take the pawn back, and you can use this time.",
     "Du hast einen Bauern geschlagen, aber versuche nicht, ihn um jeden Preis zu behalten. Bring deine Figuren heraus und spiel ...e6 und ...c5. Weiss braucht einen Zug, um den Bauern zurückzuschlagen, und diese Zeit kannst du nutzen."),
  r=("You took a gambit pawn? Bring out your pieces, do not hold on to it.", "Du hast einen Gambitbauern geschlagen? Bring Figuren heraus, halte ihn nicht fest."))
E("o4-qg-blockade",
  e=("White has no c-pawn and no e-pawn any more. So no white pawn can chase a knight away from d5. From there the knight stops the pawn on d4, and White's pieces must protect it. You will see this position in many openings.",
     "Weiss hat keinen c-Bauern und keinen e-Bauern mehr. Darum kann kein weisser Bauer einen Springer von d5 vertreiben. Von dort stoppt der Springer den Bauern d4, und die weissen Figuren müssen ihn decken. Diese Stellung siehst du in vielen Eröffnungen."),
  r=("Stop an isolated pawn with a knight in front of it.", "Stoppe einen isolierten Bauern mit einem Springer davor."))

# ================= Flexibility =================
E("flex-scandinavian",
  o={"exd5": ("Good: take the pawn. If the queen takes back, you attack her with Nc3 and win time.", "Gut: Schlag den Bauern. Schlägt die Dame zurück, greifst du sie mit Sc3 an und gewinnst Zeit."),
     "e5": ("Also possible: the pawn walks past and takes space.", "Auch möglich: Der Bauer zieht vorbei und gewinnt Raum."),
     "nc3": ("Good: the knight comes out and protects e4.", "Gut: Der Springer kommt heraus und deckt e4."),
     "f3": ("It protects e4, but it takes f3 away from your knight and opens the way to your king.", "Es deckt e4, nimmt aber deinem Springer das Feld f3 und öffnet den Weg zu deinem König.")},
  e=("Black played something you did not expect. So look at the board first: your pawn on e4 is attacked. You can take, protect the pawn with your knight, or push it. All three moves are good.",
     "Schwarz hat etwas gespielt, das du nicht erwartet hast. Schau darum zuerst aufs Brett: Dein Bauer e4 ist angegriffen. Du kannst schlagen, den Bauern mit dem Springer decken oder ihn vorziehen. Alle drei Züge sind gut."),
  r=("A surprise? First look at the board.", "Eine Überraschung? Schau zuerst aufs Brett."))
E("flex-scandinavian-tempo",
  o={"nc3": ("Yes: the knight comes out and attacks the queen.", "Ja: Der Springer kommt heraus und greift die Dame an."),
     "nf3": ("The knight comes out, but it does not attack the queen.", "Der Springer kommt heraus, greift aber die Dame nicht an."),
     "d4": ("The pawn takes the centre, but no piece comes out, and the queen is not attacked.", "Der Bauer nimmt das Zentrum, aber keine Figur kommt heraus, und die Dame ist nicht angegriffen.")},
  e=("Nc3 brings out the knight and attacks the queen. She must move again, and you win a move. This is called winning a tempo: your opponent moves one piece twice, and you bring out a new one.",
     "Sc3 bringt den Springer heraus und greift die Dame an. Sie muss noch einmal ziehen, und du gewinnst einen Zug. Im Schach heisst das ein Tempo gewinnen: Dein Gegner zieht dieselbe Figur zweimal, und du bringst eine neue heraus."),
  r=BRING_OUT_EARLY_QUEEN)
E("trap-early-queen",
  g={"d8f6": ("The queen protects f7, but she comes out early and takes the knight's best square. Which piece can stand in between?", "Die Dame deckt f7, kommt aber früh heraus und nimmt dem Springer das beste Feld. Welche Figur kann sich dazwischenstellen?"),
     "d8e7": ("The queen protects f7, but she shuts in your bishop on f8. Which piece can stand in between?", "Die Dame deckt f7, sperrt aber deinen Läufer f8 ein. Welche Figur kann sich dazwischenstellen?"),
     "f7f5": ("The pawn closes the line, but it opens the way to your king. Can a piece stand there instead?", "Der Bauer schliesst die Linie, öffnet aber den Weg zu deinem König. Kann stattdessen eine Figur dort stehen?")},
  h={0: ("Close the f-file with a move that brings out a piece.", "Schliess die f-Linie mit einem Zug, der eine Figur herausbringt.")},
  w={"dev": ("It stops the attack and brings out a piece.", "Es stoppt den Angriff und bringt eine Figur heraus.")},
  e=("...Nf6 puts a knight between the queen and f7. The threat is gone, and a new piece is out. You can also protect f7 with your queen. But then she stands in the way of your own knight or bishop.",
     "...Sf6 stellt einen Springer zwischen die Dame und f7. Die Drohung ist weg, und eine neue Figur ist draussen. Du kannst f7 auch mit der Dame decken. Aber dann steht sie deinem eigenen Springer oder Läufer im Weg."),
  r=("Defend with a move that brings out a piece.", "Verteidige dich mit einem Zug, der eine Figur herausbringt."))
E("trap-queen-again",
  o={"nf6": ("Good: the knight closes the line, and a new piece is out.", "Gut: Der Springer schliesst die Linie, und eine neue Figur ist draussen."),
     "nd4": ("The knight attacks the queen, but Qxf7 is mate.", "Der Springer greift die Dame an, aber Dxf7 ist matt.")},
  e=("The threat is the same as before, now from f3: Qxf7 mate. First stop this threat. After that you can attack the queen. She has already moved twice, so you have won time.",
     "Die Drohung ist dieselbe wie vorher, jetzt von f3 aus: Dxf7 matt. Stoppe zuerst diese Drohung. Danach kannst du die Dame angreifen. Sie hat schon zweimal gezogen, also hast du Zeit gewonnen."),
  r=("First stop the threat, then attack.", "Zuerst die Drohung stoppen, dann angreifen."))
E("trap-kings-gambit",
  o={"d5": ("Good: you attack the centre at once.", "Gut: Du greifst sofort das Zentrum an."),
     "bc5": ("Good: the bishop comes out. It guards g1, so White cannot castle short now.", "Gut: Der Läufer kommt heraus. Er bewacht g1, darum kann Weiss jetzt nicht kurz rochieren."),
     "f6": ("This opens the way to your king: Qh5+ can come soon.", "Das öffnet den Weg zu deinem König: Bald kann Dh5+ kommen.")},
  e=("With f4 White offers a pawn and wants to open the f-file. But the pawn also leaves White's own king. You can take it, attack the centre with ...d5, or bring out your bishop. Only ...f6 is bad, because it opens the way to your king.",
     "Mit f4 bietet Weiss einen Bauern an und will die f-Linie öffnen. Aber der Bauer verlässt auch den eigenen König. Du kannst ihn schlagen, mit ...d5 das Zentrum angreifen oder deinen Läufer herausbringen. Nur ...f6 ist schlecht, denn es öffnet den Weg zu deinem König."),
  r=("Surprised? Bring out your pieces and keep your king safe.", "Überrascht? Bring deine Figuren heraus und halte deinen König sicher."))
E("o4-flex-odd-first",
  q={0: ("What do you always want in the opening?", "Was willst du in jeder Eröffnung?", "The centre, your pieces out, a safe king.", "Das Zentrum, die Figuren draussen, einen sicheren König.")},
  h={0: ("Your good rules still work.", "Deine guten Regeln gelten weiter.")},
  o={"d4": ("Good: Black does not take the centre, so you do.", "Gut: Schwarz nimmt das Zentrum nicht, also nimmst du es."),
     "nf3": ("Good: your usual moves work.", "Gut: Deine üblichen Züge funktionieren."),
     "h4": ("Do not copy a strange move. Use the time Black has given you.", "Mach einen seltsamen Zug nicht nach. Nutze die Zeit, die Schwarz dir geschenkt hat.")},
  e=("This opening is called the St. George Defence. Black wants to play ...b5 and ...Bb7 and attack your centre from the side. It is possible, but you may take the whole centre. Do not try to punish it at once. Just play good moves. In 1980 Tony Miles even beat the world champion Karpov with it.",
     "Diese Eröffnung heisst St.-Georg-Verteidigung. Schwarz will ...b5 und ...Lb7 spielen und dein Zentrum von der Seite angreifen. Das ist möglich, aber du darfst das ganze Zentrum nehmen. Versuche nicht, den Zug sofort zu bestrafen. Spiel einfach gute Züge. 1980 schlug Tony Miles damit sogar den Weltmeister Karpow."),
  r=("A strange move? Keep to your good rules.", "Ein seltsamer Zug? Bleib bei deinen guten Regeln."))
E("o4-flex-side-bishop",
  e=("From b2 the bishop looks along the long diagonal: over d4 and e5 to g7. White does not stand in the centre but attacks it from far away. Black may take the centre with ...e5 or ...d5, but then e5 needs good protection, for example with ...Nc6 and ...d6.",
     "Von b2 schaut der Läufer die lange Diagonale entlang: über d4 und e5 bis g7. Weiss steht nicht im Zentrum, sondern greift es von weitem an. Schwarz darf das Zentrum mit ...e5 oder ...d5 nehmen, aber dann braucht e5 guten Schutz, zum Beispiel mit ...Sc6 und ...d6."),
  r=("A bishop can fight for the centre from far away.", "Ein Läufer kann auch von weitem ums Zentrum kämpfen."))

# ================= Sicilian =================
E("sic-idea",
  e=("The pawn on c5 attacks d4. Black does not put a pawn in the middle at once, but fights for it from the side. If White plays d4 later, Black can take with the c-pawn. Then Black has two centre pawns, and White has only one.",
     "Der Bauer c5 greift d4 an. Schwarz stellt nicht sofort einen Bauern in die Mitte, sondern kämpft von der Seite darum. Spielt Weiss später d4, kann Schwarz mit dem c-Bauern schlagen. Dann hat Schwarz zwei Zentrumsbauern und Weiss nur einen."))
E("sic-open",
  g={"f1b5": ("Good: the bishop comes out with check. But which pawn move opens the centre?", "Gut: Der Läufer kommt mit Schach heraus. Aber welcher Bauernzug öffnet das Zentrum?")},
  w={"open": ("Open lines in the centre, so the pieces come out fast.", "Offene Linien im Zentrum, darum kommen die Figuren schnell heraus.")},
  e=("d4 opens the centre. After ...cxd4 Nxd4 White's pieces have open lines and come out fast. But Black has one more pawn in the centre, and that can help later. So White wants to attack early.",
     "d4 öffnet das Zentrum. Nach ...cxd4 Sxd4 haben die weissen Figuren offene Linien und kommen schnell heraus. Aber Schwarz hat einen Bauern mehr im Zentrum, und das kann später helfen. Darum will Weiss früh angreifen."))
E("sic-recapture",
  t=("You are Black. White has pushed the pawn to d4. First answer in the centre. Then bring out a piece with a threat.", "Du spielst Schwarz. Weiss hat den Bauern nach d4 gezogen. Antworte zuerst im Zentrum. Bring dann eine Figur mit einer Drohung heraus."),
  e=("First ...cxd4: you trade a pawn from the side for a white centre pawn. After Nxd4 comes ...Nf6. The knight comes out and attacks e4, so White must protect this pawn, for example with Nc3.",
     "Zuerst ...cxd4: Du tauschst einen Bauern von der Seite gegen einen weissen Zentrumsbauern. Nach Sxd4 kommt ...Sf6. Der Springer kommt heraus und greift e4 an, darum muss Weiss diesen Bauern decken, zum Beispiel mit Sc3."),
  r=("Trade a pawn from the side for a centre pawn.", "Tausche einen Bauern von der Seite gegen einen Zentrumsbauern."))
E("sic-early-queen",
  t=("You are Black. White took back with the queen. Bring out a piece and attack her with the same move.", "Du spielst Schwarz. Weiss hat mit der Dame zurückgeschlagen. Bring eine Figur heraus und greife sie mit demselben Zug an."),
  f={"g8f6": ("This knight comes out, but it does not attack the queen. Which knight can?", "Dieser Springer kommt heraus, greift aber die Dame nicht an. Welcher Springer kann das?"),
     "e7e5": ("It attacks the queen, but it is a pawn move. Which piece can come out and attack her?", "Es greift die Dame an, ist aber ein Bauernzug. Welche Figur kann herauskommen und sie angreifen?")},
  e=("...Nc6 brings out a knight and attacks the queen. She must move again, and you win time for your own pieces.",
     "...Sc6 bringt einen Springer heraus und greift die Dame an. Sie muss noch einmal ziehen, und du gewinnst Zeit für deine eigenen Figuren."),
  r=BRING_OUT_EARLY_QUEEN)
E("o4-sic-small-pawn",
  e=("After ...a6 no white piece can safely go to b5. This helps Black twice. Now ...e5 is possible without trouble from b5, and later the black b-pawn can go there. The move looks slow, but it prepares the next moves.",
     "Nach ...a6 kann keine weisse Figur mehr sicher nach b5. Das hilft Schwarz zweimal. Jetzt ist ...e5 ohne Ärger von b5 möglich, und später kann der schwarze b-Bauer dorthin. Der Zug sieht langsam aus, aber er bereitet die nächsten Züge vor."),
  r=("A small pawn move can prepare a big one.", "Ein kleiner Bauernzug kann einen grossen vorbereiten."))
E("o4-sic-half-open",
  t=("Both sides have traded a pawn, and White has a strong knight in the centre. What does Black get for the c-pawn?", "Beide Seiten haben einen Bauern getauscht, und Weiss hat einen starken Springer im Zentrum. Was bekommt Schwarz für den c-Bauern?"),
  o={"file": ("Right: Black has the d-pawn and the e-pawn. White has only the e-pawn there.", "Richtig: Schwarz hat den d-Bauern und den e-Bauern. Weiss hat dort nur den e-Bauern."),
     "time": ("White's pieces come out faster. That is why White wants to attack early.", "Die weissen Figuren kommen schneller heraus. Darum will Weiss früh angreifen."),
     "pawn": ("Count the pawns: both sides have seven.", "Zähle die Bauern: Beide Seiten haben sieben.")},
  e=("White gave the d-pawn, Black gave the c-pawn. So Black has two centre pawns, and White has only one. The c-file is half-open now: only a white pawn stands on it, and Black's rook can attack from c8. White's pieces are faster, so White attacks early. Black is happy when the game gets long.",
     "Weiss gab den d-Bauern, Schwarz den c-Bauern. Darum hat Schwarz zwei Zentrumsbauern und Weiss nur einen. Die c-Linie ist jetzt halboffen: Nur ein weisser Bauer steht darauf, und der schwarze Turm kann von c8 angreifen. Die weissen Figuren sind schneller, darum greift Weiss früh an. Schwarz freut sich, wenn die Partie lang wird."),
  r=("Sicilian: White is faster, Black has the better centre pawns.", "Sizilianisch: Weiss ist schneller, Schwarz hat die besseren Zentrumsbauern."))
E("o4-sic-outpost",
  e=("Black's c-pawn is gone, and the e-pawn has moved past. So no black pawn can protect d5 any more. White would like to put a knight there and trades the pieces that guard this square. Black guards it with pieces: the knight on f6 does it already, and ...Be6 can help.",
     "Der schwarze c-Bauer ist weg, und der e-Bauer ist vorbeigezogen. Darum kann kein schwarzer Bauer d5 mehr decken. Weiss möchte einen Springer dorthin stellen und tauscht die Figuren, die dieses Feld bewachen. Schwarz bewacht es mit Figuren: Der Springer f6 tut es schon, und ...Le6 kann helfen."),
  r=("A square that no pawn can protect is a good home for a knight.", "Ein Feld, das kein Bauer decken kann, ist ein guter Platz für einen Springer."))

# ================= French, Caro-Kann =================
E("fr-regain",
  f={"b8c6": ("A good move for the knight, but here you should win the pawn back.", "Ein guter Zug für den Springer, aber hier sollst du den Bauern zurückholen.")},
  e=("...Bxc5 wins the pawn back and brings out the bishop with one move. White's pawn has left d4, so the pawn on e5 has no pawn to protect it now. You can attack it soon.",
     "...Lxc5 holt den Bauern zurück und bringt mit einem Zug den Läufer heraus. Der weisse Bauer hat d4 verlassen, darum deckt jetzt kein Bauer mehr den Bauern e5. Du kannst ihn bald angreifen."),
  r=WIN_BACK)
E("ck-bishop",
  g={"e7e6": ("A solid move, but now your bishop on c8 is shut in. What can you do before ...e6?", "Ein solider Zug, aber jetzt ist dein Läufer c8 eingesperrt. Was kannst du vor ...e6 tun?")},
  w={"king": ("...e6 would put the king in danger.", "...e6 würde den König in Gefahr bringen.", "No: ...e6 is safe. The problem is the bishop.", "Nein: ...e6 ist sicher. Das Problem ist der Läufer."),
     "pawn": ("...e6 loses a pawn.", "...e6 verliert einen Bauern.", "No: no pawn is lost.", "Nein: Es geht kein Bauer verloren.")},
  e=("...Bf5 brings out the bishop first. Later you can play ...e6, and the bishop is already outside. This is the big idea of the Caro-Kann. ...c5 is good too: it attacks the pawn on d4 at once.",
     "...Lf5 bringt zuerst den Läufer heraus. Später kannst du ...e6 spielen, und der Läufer ist schon draussen. Das ist die grosse Idee der Caro-Kann-Verteidigung. ...c5 ist auch gut: Es greift sofort den Bauern d4 an."),
  r=("First the bishop comes out, then ...e6.", "Zuerst kommt der Läufer heraus, dann ...e6."))
E("ck-tempo",
  t=("You are Black. Bring out your bishop from c8 and attack the knight on e4 at the same time.", "Du spielst Schwarz. Bring deinen Läufer von c8 heraus und greife gleichzeitig den Springer e4 an."),
  g={"b8d7": ("Good: a knight comes out. But which piece can come out and attack the knight on e4?", "Gut: Ein Springer kommt heraus. Aber welche Figur kann herauskommen und den Springer e4 angreifen?")},
  w={"tempo": ("The bishop comes out with a threat and stays free.", "Der Läufer kommt mit einer Drohung heraus und bleibt frei."),
     "castle": ("You can castle at once.", "Du kannst sofort rochieren.", "No: the bishop on f8 and the knight on g8 are still at home.", "Nein: Der Läufer f8 und der Springer g8 stehen noch zu Hause."),
     "pawn": ("It wins a pawn.", "Es gewinnt einen Bauern.", "No: nothing is taken.", "Nein: Es wird nichts geschlagen.")},
  e=("...Bf5 brings out the bishop and attacks the knight. The knight must move again, and you win time. The bishop now stands in front of your pawns, so ...e6 will not shut it in.",
     "...Lf5 bringt den Läufer heraus und greift den Springer an. Der Springer muss noch einmal ziehen, und du gewinnst Zeit. Der Läufer steht jetzt vor deinen Bauern, darum sperrt ...e6 ihn nicht ein."),
  r=("Bring out a piece and attack something at the same time.", "Bring eine Figur heraus und greife gleichzeitig etwas an."))
E("o4-fr-prisoner",
  q={1: ("Which piece moves only on that colour?", "Welche Figur zieht nur auf dieser Farbe?", "The bishop that stands on a light square.", "Der Läufer, der auf einem hellen Feld steht.")},
  e=("The bishop on c8 cannot get past its own pawn on e6. White's pawn on e5 stands in front of this pawn, so it cannot move away. This is the price for a strong centre. Black can trade the bishop with ...b6 and ...Ba6, or open the way with ...f6.",
     "Der Läufer c8 kommt nicht am eigenen Bauern e6 vorbei. Davor steht der weisse Bauer e5, darum kann der Bauer e6 nicht wegziehen. Das ist der Preis für ein starkes Zentrum. Schwarz kann den Läufer mit ...b6 und ...La6 tauschen oder den Weg mit ...f6 öffnen."),
  r=("Know the piece that has problems in your opening, and help it.", "Kenne die Figur, die in deiner Eröffnung Probleme hat, und hilf ihr."))

# ================= London, Colle, Grand Prix =================
E("lon-weak-pawn",
  e=("On c1 the bishop protected b2. Now nobody protects this pawn, and Black's queen can attack it later with ...Qb6. This is one of the best plans against the London System.",
     "Auf c1 deckte der Läufer b2. Jetzt deckt niemand mehr diesen Bauern, und die schwarze Dame kann ihn später mit ...Db6 angreifen. Das ist einer der besten Pläne gegen das Londoner System."),
  r=("A piece has moved away? Look at what it protected.", "Eine Figur ist weggezogen? Schau, was sie gedeckt hat."))
E("lon-break",
  o={"c5": ("Yes: it attacks d4, and your queen can go to b6.", "Ja: Es greift d4 an, und deine Dame kann nach b6."),
     "e5": ("It attacks d4, but White simply takes the pawn: Bxe5 or dxe5.", "Es greift d4 an, aber Weiss schlägt den Bauern einfach: Lxe5 oder dxe5."),
     "e6": ("A solid move, but it does not attack d4.", "Ein solider Zug, aber er greift d4 nicht an.")},
  e=("...c5 attacks the pawn on d4. A pawn move that attacks an enemy pawn like this is called a pawn break. If White takes on c5, you can win the pawn back. Later ...Nc6 and ...Qb6 attack d4 and b2 as well.",
     "...c5 greift den Bauern d4 an. Ein Bauernzug, der so einen gegnerischen Bauern angreift, heisst Bauernhebel. Schlägt Weiss auf c5, kannst du den Bauern zurückholen. Später greifen auch ...Sc6 und ...Db6 d4 und b2 an."),
  r=("Before a pawn break check that you do not just lose the pawn.", "Prüfe vor einem Bauernhebel, dass du den Bauern nicht einfach verlierst."))
E("o4-lon-order",
  e=("In the London the bishop comes out first. Then e3 closes the door behind it. In the Colle System the pawns stand the same way, but the bishop stays inside. The London has a price: nobody protects b2 now, so Black can attack it with ...Qb6.",
     "Im London kommt zuerst der Läufer heraus. Dann schliesst e3 die Tür hinter ihm. Im Colle-System stehen die Bauern gleich, aber der Läufer bleibt drinnen. Das London hat einen Preis: Niemand deckt jetzt b2, darum kann Schwarz mit ...Db6 angreifen."),
  r=("First the bishop, then the pawns behind it.", "Zuerst der Läufer, dann die Bauern dahinter."))
E("o4-lon-room-h2",
  t=("Black has played ...g6. Now White plays h3 in the London. What is this move for?", "Schwarz hat ...g6 gespielt. Jetzt spielt Weiss im London h3. Wozu dient dieser Zug?"),
  o={"home": ("Right: now your good bishop has a safe place.", "Richtig: Jetzt hat dein guter Läufer einen sicheren Platz."),
     "attack": ("The usual plan is calm: Be2, castling and c3.", "Der übliche Plan ist ruhig: Le2, Rochade und c3."),
     "mate": ("That can matter much later, not now.", "Das kann viel später wichtig werden, nicht jetzt.")},
  e=("Black can attack the bishop on f4 with ...Nh5 and trade a knight for it. After h3 the bishop can step back to h2 and stays on its diagonal. h3 also stops ...Bg4. One small pawn move keeps your best piece.",
     "Schwarz kann den Läufer f4 mit ...Sh5 angreifen und einen Springer dafür tauschen. Nach h3 kann der Läufer nach h2 zurück und bleibt auf seiner Diagonale. h3 verhindert auch ...Lg4. Ein kleiner Bauernzug behält deine beste Figur."),
  r=("Give your best piece a safe square to go back to.", "Gib deiner besten Figur ein sicheres Feld für den Rückweg."))
E("colle-first-move",
  t=("White wants a calm start: pawns on c3, d4 and e3 and the bishop on d3. Later the pawn goes to e4. Which move starts this plan?", "Weiss will einen ruhigen Beginn: Bauern auf c3, d4 und e3 und den Läufer auf d3. Später geht der Bauer nach e4. Welcher Zug beginnt diesen Plan?"),
  q={0: ("Which bishop gets free after e3?", "Welcher Läufer wird nach e3 frei?", "The bishop on f1.", "Der Läufer f1."),
     1: ("Which bishop is shut in for now?", "Welcher Läufer ist vorerst eingesperrt?", "The bishop on c1.", "Der Läufer c1.")},
  o={"e3": ("Yes. e3 opens the way for the bishop to d3 and protects d4. This is the Colle System.", "Ja. e3 öffnet dem Läufer den Weg nach d3 und deckt d4. Das ist das Colle-System."),
     "bf4": ("A good move too, but that is the London System: there the bishop comes out before e3.", "Auch ein guter Zug, aber das ist das Londoner System: Dort kommt der Läufer vor e3 heraus."),
     "c4": ("That is the Queen's Gambit. There the fight for the centre starts at once.", "Das ist das Damengambit. Dort beginnt der Kampf ums Zentrum sofort.")},
  e=("White builds a small triangle of pawns on c3, d4 and e3. The pieces come out behind it. Later White pushes the pawn to e4 and opens the centre. The bishop on c1 must wait until then.",
     "Weiss baut ein kleines Dreieck aus Bauern auf c3, d4 und e3. Die Figuren kommen dahinter heraus. Später zieht Weiss den Bauern nach e4 und öffnet das Zentrum. Der Läufer c1 muss bis dahin warten."))
E("colle-key-square",
  t=("White's bishop is on d3. White wants to open the centre with a pawn. Tap the square where this pawn wants to go.", "Der weisse Läufer steht auf d3. Weiss will das Zentrum mit einem Bauern öffnen. Tippe das Feld an, auf das dieser Bauer will."),
  q={0: ("Which pawn move opens the centre here?", "Welcher Bauernzug öffnet hier das Zentrum?", "e3-e4. It also opens lines towards Black's king.", "e3-e4. Er öffnet auch Linien zum schwarzen König.")},
  e=("White wants to push the pawn from e3 to e4. This is the big plan in the Colle. Then the centre opens, and the bishops get free lines. Moves like Nbd2, Qe2 and Re1 help this push.",
     "Weiss will den Bauern von e3 nach e4 ziehen. Das ist der grosse Plan im Colle. Dann öffnet sich das Zentrum, und die Läufer bekommen freie Linien. Züge wie Sbd2, De2 und Te1 helfen diesem Vorstoss."))
E("colle-pawn-triangle",
  q={1: ("Which push opens the game later?", "Welcher Vorstoss öffnet später das Spiel?", "The push to e4.", "Der Vorstoss nach e4.")},
  e=("The pawns on c3 and e3 both protect d4. Behind this small wall White can bring out the pieces in peace. But the wall alone does not attack anything. Later White must push the pawn to e4.",
     "Die Bauern c3 und e3 decken beide d4. Hinter dieser kleinen Mauer kann Weiss die Figuren in Ruhe herausbringen. Aber die Mauer allein greift nichts an. Später muss Weiss den Bauern nach e4 ziehen."),
  r=("First a safe wall of pawns, later the push to e4.", "Zuerst eine sichere Bauernmauer, später der Vorstoss nach e4."))
E("colle-knight-route",
  t=("White's knight is still on b1. Where does it belong in the Colle?", "Der weisse Springer steht noch auf b1. Wohin gehört er im Colle?"),
  q={1: ("Which pawn push does White prepare?", "Welchen Bauernvorstoss bereitet Weiss vor?", "e3-e4. It opens the centre.", "e3-e4. Er öffnet das Zentrum.")},
  o={"d2": ("Yes: from d2 the knight helps the push to e4. Later it can go to b3 or f1.", "Ja: Von d2 hilft der Springer dem Vorstoss nach e4. Später kann er nach b3 oder f1."),
     "a3": ("On the edge, and then behind the pawn on c3, the knight does not help e4.", "Am Rand und dann hinter dem Bauern c3 hilft der Springer e4 nicht."),
     "home": ("At home the knight does not help the centre, and it stands in the way of the rook.", "Zu Hause hilft der Springer dem Zentrum nicht, und er steht dem Turm im Weg.")},
  e=("Your own pawn stands on c3, so the knight cannot go there. It goes to d2. From there it helps the push to e4. That is White's plan, so every piece should help it.",
     "Auf c3 steht dein eigener Bauer, darum kann der Springer nicht dorthin. Er geht nach d2. Von dort hilft er dem Vorstoss nach e4. Das ist der Plan von Weiss, darum soll jede Figur dabei helfen."),
  r=("Put your pieces where they help your plan.", "Stell deine Figuren dorthin, wo sie deinem Plan helfen."))
E("colle-vs-queen-b6",
  q={0: ("Why must White take care of b2?", "Warum muss Weiss auf b2 aufpassen?", "Only the bishop on c1 protects it. When the bishop leaves, the pawn is lost.", "Nur der Läufer c1 deckt den Bauern. Geht der Läufer weg, ist der Bauer verloren."),
     1: ("Which queen move also helps the push to e4?", "Welcher Damenzug hilft auch dem Vorstoss nach e4?", "Qc2.", "Dc2.")},
  h={0: ("Protect the pawn with a move that also helps your plan.", "Decke den Bauern mit einem Zug, der auch deinem Plan hilft.")},
  o={"protect": ("Yes. Qc2 also helps the push to e4. Qb3 offers a trade of queens.", "Ja. Dc2 hilft auch dem Vorstoss nach e4. Db3 bietet einen Damentausch an."),
     "ignore": ("Then your bishop must stay on c1. When it leaves, the queen takes b2.", "Dann muss dein Läufer auf c1 bleiben. Geht er weg, schlägt die Dame b2."),
     "b4": ("Black takes with ...cxb4, and your triangle of pawns is broken.", "Schwarz schlägt mit ...cxb4, und dein Bauerndreieck ist zerstört.")},
  e=("Black's queen attacks b2. Only your bishop on c1 protects this pawn, so the bishop cannot leave. A calm queen move solves the problem: Qc2 or Qb3 protects b2, and the bishop is free again. Then you can go on with the plan e4.",
     "Die schwarze Dame greift b2 an. Nur dein Läufer c1 deckt diesen Bauern, darum kann der Läufer nicht weg. Ein ruhiger Damenzug löst das Problem: Dc2 oder Db3 deckt b2, und der Läufer ist wieder frei. Dann kannst du mit dem Plan e4 weitermachen."),
  r=("Protect calmly, with a move that also helps you.", "Decke in Ruhe, mit einem Zug, der dir auch sonst hilft."))
E("colle-h7-target",
  t=("White's pawn has moved to e5 and chased the knight away from f6. Tap the square near Black's king that is weakest now.", "Der weisse Bauer ist nach e5 gezogen und hat den Springer von f6 vertrieben. Tippe das Feld beim schwarzen König an, das jetzt am schwächsten ist."),
  e=("The knight on f6 protected h7. Now it is gone, and only the king protects this pawn. Your bishop on d3 looks straight at it. But do not give the bishop there too early. First check if Ng5 and Qh5 can follow. Here the queen on d8 still guards g5.",
     "Der Springer f6 deckte h7. Jetzt ist er weg, und nur noch der König deckt diesen Bauern. Dein Läufer d3 schaut direkt darauf. Aber gib den Läufer dort nicht zu früh. Prüfe zuerst, ob Sg5 und Dh5 folgen können. Hier bewacht die Dame d8 noch g5."),
  r=("A weak square is a target. Check first, then give a piece.", "Ein schwaches Feld ist ein Ziel. Zuerst prüfen, dann eine Figur geben."))
E("colle-centre-bishop",
  e=("From e4 the bishop looks in two directions. On one diagonal it attacks the knight on c6, on the other one the pawn on h7. Black must protect both: the pawn on b7 protects c6, the king protects h7.",
     "Von e4 schaut der Läufer in zwei Richtungen. Auf der einen Diagonale greift er den Springer c6 an, auf der anderen den Bauern h7. Schwarz muss beide decken: Der Bauer b7 deckt c6, der König deckt h7."),
  r=("A bishop in the centre works on both sides of the board.", "Ein Läufer im Zentrum wirkt auf beiden Seiten des Bretts."))
E("gp-third-move",
  t=("White wants to play the Grand Prix Attack: not d4, but a quick attack near Black's king. Which move starts it?", "Weiss will den Grand-Prix-Angriff spielen: nicht d4, sondern einen schnellen Angriff beim schwarzen König. Welcher Zug beginnt ihn?"),
  q={0: ("Which centre square does a pawn on f4 attack?", "Welches Zentrumsfeld greift ein Bauer auf f4 an?", "e5.", "e5.")},
  h={0: ("Think of a pawn that can help an attack on the kingside.", "Denk an einen Bauern, der bei einem Angriff am Königsflügel hilft.")},
  o={"f4": ("Yes. The pawn takes space and attacks e5. Later f5 can open the f-file for your rook.", "Ja. Der Bauer gewinnt Raum und greift e5 an. Später kann f5 die f-Linie für deinen Turm öffnen."),
     "d4": ("That is the Open Sicilian. There the fight is in the centre.", "Das ist offenes Sizilianisch. Dort wird im Zentrum gekämpft."),
     "g3": ("That is the Closed Sicilian, a slower plan with the bishop on g2.", "Das ist geschlossenes Sizilianisch, ein langsamerer Plan mit dem Läufer auf g2.")},
  e=("The Grand Prix Attack begins with f4. White brings out the pieces fast and castles short. Then the f-pawn and the queen help to attack Black's king. The d-pawn goes only one step to d3 and protects e4.",
     "Der Grand-Prix-Angriff beginnt mit f4. Weiss bringt die Figuren schnell heraus und rochiert kurz. Dann helfen der f-Bauer und die Dame beim Angriff auf den schwarzen König. Der d-Bauer geht nur einen Schritt nach d3 und deckt e4."),
  r=("Grand Prix: f4, pieces out fast, then attack the king.", "Grand Prix: f4, Figuren schnell heraus, dann den König angreifen."))
E("gp-f-pawn-squares",
  t=("Tap the two squares that the white pawn on f4 attacks.", "Tippe die zwei Felder an, die der weisse Bauer auf f4 angreift."),
  e=("From f4 the pawn attacks e5 and g5. e5 is in the centre, so Black cannot easily put a pawn there. On g5 a white knight can stand later, and the pawn protects it.",
     "Von f4 greift der Bauer e5 und g5 an. e5 liegt im Zentrum, darum kann Schwarz nicht leicht einen Bauern dorthin stellen. Auf g5 kann später ein weisser Springer stehen, und der Bauer deckt ihn."),
  r=("The pawn on f4 attacks e5 and g5.", "Der Bauer f4 greift e5 und g5 an."))
E("gp-bishop-squares",
  t=("White's bishop on f1 comes out before castling. Tap the two best squares for it in the Grand Prix.", "Der weisse Läufer f1 kommt vor der Rochade heraus. Tippe die zwei besten Felder für ihn im Grand Prix an."),
  h={0: ("From one square it attacks a knight, from the other it looks at f7.", "Von einem Feld greift er einen Springer an, vom anderen schaut er auf f7.")},
  e=("On b5 the bishop attacks the knight on c6 and can take it. On c4 it looks at f7. After both moves White can castle. On d3 the bishop would stand in the way of the d-pawn, and on e2 it would do very little.",
     "Auf b5 greift der Läufer den Springer c6 an und kann ihn schlagen. Auf c4 schaut er auf f7. Nach beiden Zügen kann Weiss rochieren. Auf d3 stünde der Läufer dem d-Bauern im Weg, und auf e2 täte er nur wenig."))
E("gp-vs-a6",
  t=("Black played ...a6 early. Where can White's bishop from f1 go now?", "Schwarz hat früh ...a6 gespielt. Wohin kann der weisse Läufer von f1 jetzt?"),
  o={"bc4": ("Yes: the bishop looks at f7. Only watch out for ...b5 later.", "Ja: Der Läufer schaut auf f7. Pass nur später auf ...b5 auf."),
     "be2": ("Yes: a quiet square, but safe.", "Ja: ein ruhiges Feld, aber sicher."),
     "bb5": ("The pawn on a6 takes it: ...axb5. White loses a bishop for a pawn.", "Der Bauer a6 schlägt ihn: ...axb5. Weiss verliert einen Läufer für einen Bauern.")},
  e=("...a6 is a small move with a clear idea: the pawn attacks b5, so White's bishop cannot go there. Before you put a piece on a square, look at which pawns attack it.",
     "...a6 ist ein kleiner Zug mit einer klaren Idee: Der Bauer greift b5 an, darum kann der weisse Läufer nicht dorthin. Bevor du eine Figur auf ein Feld stellst, schau, welche Bauern es angreifen."),
  r=("Before you move a piece: does a pawn attack the square?", "Bevor du eine Figur ziehst: Greift ein Bauer das Feld an?"))
E("gp-queen-route",
  t=("White's queen wants to help the attack on the king. She needs two moves. Tap the two squares of her way.", "Die weisse Dame will beim Angriff auf den König helfen. Sie braucht zwei Züge. Tippe die zwei Felder ihres Weges an."),
  e=("The queen goes to e1 first and then along the diagonal to h4. This diagonal is open, because the f-pawn has moved. From h4 she attacks h7 and works together with a knight on g5 or a bishop on h6.",
     "Die Dame geht zuerst nach e1 und dann auf der Diagonale nach h4. Diese Diagonale ist offen, weil der f-Bauer gezogen hat. Von h4 greift sie h7 an und arbeitet mit einem Springer auf g5 oder einem Läufer auf h6 zusammen."))

# ================= Loose pieces, mates, forks =================
E("loose-find-them",
  e=("Nobody protects the pawn on d6 and the knight on f4. The pawn on b7 and the bishop on c6 protect each other. The knight protects the rook on h5. A piece without protection is called a loose piece. Look for loose pieces first: they are easy to win.",
     "Niemand deckt den Bauern d6 und den Springer f4. Der Bauer b7 und der Läufer c6 decken sich gegenseitig. Der Springer deckt den Turm h5. Such immer zuerst nach ungedeckten Figuren: Sie sind leicht zu gewinnen."),
  r=("Pieces without protection are easy to win.", "Ungedeckte Figuren sind leicht zu gewinnen."))
E("mate-back-rank",
  e=("Rd8 is mate. The rook attacks the king along the whole back row. The king cannot step forward, because its own pawns stand on f7, g7 and h7. This is called a back-rank mate.",
     "Td8 ist matt. Der Turm greift den König auf der ganzen Grundreihe an. Der König kann nicht nach vorn, weil die eigenen Bauern auf f7, g7 und h7 stehen. Das heisst Grundreihenmatt."))
E("mate-queen-king",
  e=("Qg8 is mate. The queen gives check along the back row and also covers b8. The white king takes away a7 and b7. Queen and king work as a team.",
     "Dg8 ist matt. Die Dame gibt auf der Grundreihe Schach und deckt auch b8. Der weisse König nimmt a7 und b7 weg. Dame und König arbeiten als Team."))
E("mate-scholars",
  e=("Qxf7 is mate. The bishop on c4 protects the queen, so the king cannot take her, and it has no free square. This is the Scholar's Mate. That is why f7 needs protection early in the game.",
     "Dxf7 ist matt. Der Läufer c4 deckt die Dame, darum kann der König sie nicht schlagen, und er hat kein freies Feld. Das ist das Schäfermatt. Darum braucht f7 früh in der Partie Schutz."))
E("fork-knight-check",
  e=("Nf7+ attacks the king on h8 and the queen on d8 at the same time: a fork. The king must move, and then Nxd8 takes the queen.",
     "Sf7+ greift den König h8 und die Dame d8 gleichzeitig an: eine Gabel. Der König muss ziehen, und dann schlägt Sxd8 die Dame."),
  r=("A knight check often attacks a second piece too.", "Ein Springerschach greift oft auch eine zweite Figur an."))
E("def-remove-attacker",
  e=("Bxd4 takes the piece that attacks you. The knight had no protection, so you win it for free. Before you run away from a threat, ask if you can simply take the attacker.",
     "Lxd4 schlägt die Figur, die dich angreift. Der Springer war ungedeckt, darum gewinnst du ihn gratis. Bevor du vor einer Drohung wegläufst, frag, ob du den Angreifer einfach schlagen kannst."),
  w={"dev": ("Bxd4 brings out a new piece.", "Lxd4 bringt eine neue Figur heraus.", "No: the bishop was already out.", "Nein: Der Läufer war schon draussen.")})
E("discovered-bishop-reveals",
  e=("Bxh7+! The bishop takes a pawn with check. It also leaves the d-file, and now your queen attacks the queen on d6. Black must first answer the check, and then you play Qxd6. This is called a discovered attack: one piece moves away, and the piece behind it attacks.",
     "Lxh7+! Der Läufer schlägt einen Bauern mit Schach. Er verlässt auch die d-Linie, und jetzt greift deine Dame die Dame d6 an. Schwarz muss zuerst das Schach beantworten, und dann spielst du Dxd6. Das heisst Abzugsangriff: Eine Figur geht weg, und die Figur dahinter greift an."),
  r=("Move the front piece with a threat, and the piece behind attacks too.", "Zieh die vordere Figur mit einer Drohung weg, dann greift auch die hintere an."))
E("remove-bishop-mate",
  e=("Bxf6! takes the bishop that guarded g7. The pawn on g7 cannot take back: your queen pins it to the king. Now Qxg7# comes next. Your bishop on f6 protects the queen. If Black plays ...g6, then Qb8# is mate on the back row.",
     "Lxf6! schlägt den Läufer, der g7 bewachte. Der Bauer g7 kann nicht zurückschlagen: Deine Dame fesselt ihn an den König. Als Nächstes kommt Dxg7#. Dein Läufer f6 deckt die Dame. Spielt Schwarz ...g6, dann ist Db8# auf der Grundreihe matt."),
  r=("Take the guard, then give mate.", "Schlag den Wächter, dann setz matt."))
E("rook-skewer-sideways",
  e=("Rh5+! The black king and the black rook stand on the same rank. The check pushes the king away, and Rxa5 takes the rook behind it. This is a skewer.",
     "Th5+! Der schwarze König und der schwarze Turm stehen auf derselben Reihe. Das Schach treibt den König weg, und Txa5 schlägt den Turm dahinter. Das ist ein Spiess."),
  r=("King and rook on one line? Give check on that line.", "König und Turm auf einer Linie? Gib auf dieser Linie Schach."))
E("combo-check-and-collect",
  e=("Qa4+! gives check and attacks the bishop on b4 at the same time. Black must answer the check first. Then Qxb4 takes the bishop, because nobody protects it.",
     "Da4+! gibt Schach und greift gleichzeitig den Läufer b4 an. Schwarz muss zuerst das Schach beantworten. Dann schlägt Dxb4 den Läufer, denn niemand deckt ihn."),
  r=("Look for a check that also attacks an unprotected piece.", "Such ein Schach, das auch eine ungedeckte Figur angreift."))
E("combo-doubled-rooks",
  t=("Your two rooks stand on one file. Win on the back row.", "Deine zwei Türme stehen auf einer Linie. Gewinne auf der Grundreihe."),
  e=("Rxd8! takes the first rook. After ...Rxd8 your second rook takes too, and Rxd8 is mate: the king has no free square. If Black does not take back, you simply have a rook more. Two attackers are stronger than one protector.",
     "Txd8! schlägt den ersten Turm. Nach ...Txd8 schlägt auch dein zweiter Turm, und Txd8 ist matt: Der König hat kein freies Feld. Schlägt Schwarz nicht zurück, hast du einfach einen Turm mehr. Zwei Angreifer sind stärker als ein Beschützer."),
  r=("Two rooks on one file are stronger than one protector.", "Zwei Türme auf einer Linie sind stärker als ein Beschützer."))
E("safety-what-is-attacked",
  e=("The knight on e4 attacks the knight on c3, and the queen on b5 attacks the bishop on d3. Both are protected. But look at this before every move: first see what is attacked, then think about your own plan.",
     "Der Springer e4 greift den Springer c3 an, und die Dame b5 greift den Läufer d3 an. Beide sind gedeckt. Aber schau das vor jedem Zug an: Zuerst sehen, was angegriffen ist, dann an den eigenen Plan denken."))
E("t2-safe-count-pawn",
  e=("Two black pieces attack d4: the knight and the rook. Two white ones protect it: the knight and the pawn. That is not enough for you, because a cheap white pawn takes last. Look for a pawn without protection instead: ...Nb4 attacks a2.",
     "Zwei schwarze Figuren greifen d4 an: der Springer und der Turm. Zwei weisse decken den Bauern: der Springer und der Bauer e3. Das reicht dir nicht, denn zuletzt schlägt ein billiger weisser Bauer. Such stattdessen einen ungedeckten Bauern: ...Sb4 greift a2 an."),
  r=("To win a protected pawn you need more attackers than protectors.", "Um einen gedeckten Bauern zu gewinnen, brauchst du mehr Angreifer als Beschützer."))
E("t2-def-block-gain",
  w={"tempo": ("The bishop comes out and attacks the queen, so Black must move her again.", "Der Läufer kommt heraus und greift die Dame an, darum muss Schwarz sie noch einmal ziehen.")},
  h={0: ("Put a new piece between the queen and your king.", "Stell eine neue Figur zwischen die Dame und deinen König.")},
  e=("Be3! puts the bishop between the queen and your king. The rook on e1 protects it. The bishop also attacks the queen, so she must move again, and you win time. Kh1 is safe too, but it attacks nothing. Against a check ask three things: can I take, can I block, or must I move away?",
     "Le3! stellt den Läufer zwischen die Dame und deinen König. Der Turm e1 deckt ihn. Der Läufer greift auch die Dame an, darum muss sie noch einmal ziehen, und du gewinnst Zeit. Kh1 ist auch sicher, greift aber nichts an. Frag bei einem Schach drei Dinge: Kann ich schlagen, kann ich etwas dazwischenstellen, oder muss ich wegziehen?"),
  r=("Check? Take, block or move away. A block with a threat is best.", "Schach? Schlagen, dazwischenstellen oder wegziehen. Dazwischenstellen mit Drohung ist am besten."))
E("t2-def-king-hits-back",
  e=("...Kc6! does three jobs. The king leaves the check, protects the pawn on c5 and attacks the rook. ...Ke6 also attacks the rook, but it leaves the pawn alone, and Rxc5 takes it. With few pieces on the board your king is a strong helper.",
     "...Kc6! hat drei Aufgaben. Der König verlässt das Schach, deckt den Bauern c5 und greift den Turm an. ...Ke6 greift den Turm auch an, lässt aber den Bauern allein, und Txc5 schlägt ihn. Mit wenigen Figuren auf dem Brett ist dein König ein starker Helfer."),
  r=("Your king must move? Give it a job.", "Dein König muss ziehen? Gib ihm eine Aufgabe."))
E("t2-disc-load-battery",
  e=("On e1 the rook stands behind your bishop and looks through it at the black queen. When the bishop moves away, the rook attacks her. Two pieces like this on one line are called a battery. You build a discovered attack one move before you use it.",
     "Auf e1 steht der Turm hinter deinem Läufer und schaut durch ihn hindurch auf die schwarze Dame. Zieht der Läufer weg, greift der Turm sie an. Zwei solche Figuren auf einer Linie heissen Batterie. Einen Abzugsangriff baust du einen Zug vorher auf."),
  r=("Put your rook behind your own piece when a target stands in front.", "Stell deinen Turm hinter die eigene Figur, wenn davor ein Ziel steht."))
E("t2-defl-promote-black",
  t=("Black to move. Your pawn is one step from promotion, but a rook stands in its way. Pull this rook away. (2 moves)", "Schwarz am Zug. Dein Bauer steht einen Schritt vor der Umwandlung, aber ein Turm steht ihm im Weg. Lock diesen Turm weg. (2 Züge)"),
  e=("...Ra1! attacks the rook that stops your pawn. If it takes your rook, your pawn takes back on a1 and becomes a queen with mate. If it does not take, ...Rxb1+ wins it. The white rook had only one job, and you made it choose.",
     "...Ta1! greift den Turm an, der deinen Bauern stoppt. Schlägt er deinen Turm, schlägt dein Bauer auf a1 zurück und wird mit Matt zur Dame. Schlägt er nicht, gewinnt ...Txb1+ ihn. Der weisse Turm hatte nur eine Aufgabe, und du hast ihn vor die Wahl gestellt."),
  r=("A piece that stops your pawn has one job: attack it.", "Eine Figur, die deinen Bauern stoppt, hat eine Aufgabe: Greif sie an."))
E("t2-lines-which-pin",
  t=("Black to move. Two of your knights are pinned: they stand in front of a more important piece. Tap the one that is really not allowed to move.", "Schwarz am Zug. Zwei deiner Springer sind gefesselt: Sie stehen vor einer wichtigeren Figur. Tippe den an, der wirklich nicht ziehen darf."),
  e=("Behind the knight on c6 stands the king. This knight may not move at all, because the king would be in check. That is called an absolute pin. Behind the knight on f6 stands the queen. This knight may move, but then White usually takes the queen. That is called a relative pin.",
     "Hinter dem Springer c6 steht der König. Dieser Springer darf gar nicht ziehen, denn der König stünde im Schach. Das heisst absolute Fesselung. Hinter dem Springer f6 steht die Dame. Dieser Springer darf ziehen, aber dann schlägt Weiss meist die Dame. Das heisst relative Fesselung."),
  r=("Pinned to the king: it may not move. Pinned to the queen: it may, but be careful.", "An den König gefesselt: Sie darf nicht ziehen. An die Dame gefesselt: Sie darf, aber Vorsicht."))
E("t2-mate-epaulette",
  e=("Qe6# is mate. The queen covers d7, e7 and f7. On d8 and f8 stand Black's own rooks, so the king cannot go there. This is called the epaulette mate. Epaulettes are the shoulder pads of a uniform.",
     "De6# ist matt. Die Dame deckt d7, e7 und f7. Auf d8 und f8 stehen die eigenen schwarzen Türme, darum kann der König nicht dorthin. Das heisst Epaulettenmatt. Epauletten sind die Schulterklappen einer Uniform."),
  r=("Pieces next to their own king can block its way out.", "Figuren neben dem eigenen König können ihm den Fluchtweg versperren."))
E("lp-tac-c77e6f",
  e=("Qxe8# is a back-rank mate. The queen takes the last guard of the back row, and Black's own pawns block g7 and h7. In a real game there are more pieces on the board, but the picture is the same as in the simple exercise.",
     "Dxe8# ist ein Grundreihenmatt. Die Dame schlägt den letzten Wächter der Grundreihe, und die eigenen schwarzen Bauern versperren g7 und h7. In einer echten Partie stehen mehr Figuren auf dem Brett, aber das Bild ist dasselbe wie in der einfachen Aufgabe."),
  r=("One of your pieces is attacked? First look if you can give mate.", "Eine deiner Figuren ist angegriffen? Schau zuerst, ob du matt setzen kannst."))
E("lp-tac-06cf81",
  e=("...Rxa1 takes the queen. White takes your rook back, but a queen is worth much more than a rook. Protection does not help when the attacker is cheaper than the piece.",
     "...Txa1 schlägt die Dame. Weiss schlägt deinen Turm zurück, aber eine Dame ist viel mehr wert als ein Turm. Deckung hilft nicht, wenn der Angreifer billiger ist als die Figur."),
  r=("A cheaper piece may take a protected queen.", "Eine billigere Figur darf auch eine gedeckte Dame schlagen."))
E("lp-tac-071ee2",
  t=("Black to move. A white bishop stands on b7. What is the best move?", "Schwarz am Zug. Ein weisser Läufer steht auf b7. Was ist der beste Zug?"),
  e=("...Rxb7 takes the bishop, because nobody protects it. Now you have as much as White again. A move like ...Rb8 only attacks the bishop. Then it takes your pawn on a6 and gets away.",
     "...Txb7 schlägt den Läufer, denn niemand deckt ihn. Jetzt hast du wieder gleich viel wie Weiss. Ein Zug wie ...Tb8 greift den Läufer nur an. Dann schlägt er deinen Bauern a6 und entkommt."),
  r=("Always ask first: can I simply take it?", "Frag immer zuerst: Kann ich einfach schlagen?"))
E("lp-tac-fa4de6",
  e=("Qxc4 takes the knight, because no black piece protects it. If you play another move first, such as f4 or Bg5, the knight jumps to safety, and Black has a piece more. First take what is free, then start your plan.",
     "Dxc4 schlägt den Springer, denn keine schwarze Figur deckt ihn. Spielst du zuerst einen anderen Zug wie f4 oder Lg5, springt der Springer in Sicherheit, und Schwarz hat eine Figur mehr. Nimm zuerst, was gratis ist, und beginne dann deinen Plan."),
  r=("A piece can look strong and still have no protection.", "Eine Figur kann stark aussehen und trotzdem ungedeckt sein."))
E("lp-tac-835184",
  e=("...bxc6 takes the knight, and the pawn on c6 closes the c-file for the white rook. If only your king moves, the knight jumps away, and you have a piece less.",
     "...bxc6 schlägt den Springer, und der Bauer auf c6 schliesst die c-Linie für den weissen Turm. Zieht nur dein König, springt der Springer weg, und du hast eine Figur weniger."),
  r=("Take the attacker, and close the line at the same time.", "Schlag den Angreifer und schliess gleichzeitig die Linie."))
E("lp-tac-d083b8",
  e=("fxg5! gives you two passed pawns side by side. No black pawn can stop them, and your king and rook help. After f5 the pawns stand apart, and Black's rook attacks them from behind. The check on b8 only helps Black's king to go to h7.",
     "fxg5! gibt dir zwei Freibauern nebeneinander. Kein schwarzer Bauer kann sie stoppen, und dein König und dein Turm helfen. Nach f5 stehen die Bauern getrennt, und der schwarze Turm greift sie von hinten an. Das Schach auf b8 hilft nur dem schwarzen König nach h7."),
  r=("Passed pawns are strongest side by side.", "Freibauern sind nebeneinander am stärksten."))
E("lp-tac-5ad37a",
  e=("The pawn on f7 is the bigger danger: on the next move it can become a queen. ...Kxf7! takes it. The white knight stays on the board, but White has only two pawns left, and you can hold a draw. If you attack the knight instead, the new queen comes first.",
     "Der Bauer f7 ist die grössere Gefahr: Im nächsten Zug kann er zur Dame werden. ...Kxf7! schlägt ihn. Der weisse Springer bleibt auf dem Brett, aber Weiss hat nur noch zwei Bauern, und du kannst remis halten. Greifst du stattdessen den Springer an, kommt zuerst die neue Dame."),
  r=("Two targets? Take the one that gets more dangerous every move.", "Zwei Ziele? Nimm das, das mit jedem Zug gefährlicher wird."))

# ================= What does your opponent want? Prophylaxis =================
E("lp-opp-9954a4",
  o={"bg3": ("You take back with a pawn. Black has given a bishop for one pawn.", "Du schlägst mit einem Bauern zurück. Schwarz hat einen Läufer für einen Bauern gegeben.")},
  e=("Black's knight and queen attack your knight on d4, and only your queen protects it. So ...Nxd4 wins a piece: if your queen takes back, Black's queen takes her. Nb5 is the best answer. The knight leaves the danger and attacks the bishop on d6 and the pawn on c7.",
     "Der schwarze Springer und die Dame greifen deinen Springer d4 an, und nur deine Dame deckt ihn. Darum gewinnt ...Sxd4 eine Figur: Schlägt deine Dame zurück, schlägt die schwarze Dame sie. Sb5 ist die beste Antwort. Der Springer verlässt die Gefahr und greift den Läufer d6 und den Bauern c7 an."),
  r=("Two attackers, one protector: your piece must move or get help.", "Zwei Angreifer, ein Beschützer: Deine Figur muss weg oder braucht Hilfe."))
E("lp-opp-c75b7a",
  h={0: ("Look along the third rank.", "Schau die dritte Reihe entlang.")},
  o={"rb3": ("The rook still looks at c3, but it could take the knight at once.", "Der Turm schaut weiter auf c3, könnte den Springer aber sofort schlagen.")},
  e=("Nobody protects your knight, so ...Rxc3 would take it for free. Nb5! is the best answer. The knight leaves the danger and attacks the rook on a3 and the pawn on d6. With few pieces on the board every single one is important.",
     "Niemand deckt deinen Springer, darum würde ...Txc3 ihn gratis schlagen. Sb5! ist die beste Antwort. Der Springer verlässt die Gefahr und greift den Turm a3 und den Bauern d6 an. Mit wenigen Figuren auf dem Brett ist jede einzelne wichtig."),
  r=("In the endgame too: which piece has no protection?", "Auch im Endspiel: Welche Figur ist ungedeckt?"))
E("prophylaxis-air",
  g={"c2c1": ("This stops the mate: the rook guards the back row. But now the rook must stay there. Can you stop the threat and keep it free?", "Das verhindert das Matt: Der Turm bewacht die Grundreihe. Aber jetzt muss der Turm dort bleiben. Kannst du die Drohung stoppen und ihn frei lassen?")},
  h={0: ("Black's rook wants to come to your back row.", "Der schwarze Turm will auf deine Grundreihe.")},
  w={"free": ("The danger is over, and your rook stays free.", "Die Gefahr ist vorbei, und dein Turm bleibt frei."),
     "lose": ("Rc1 loses the rook.", "Tc1 verliert den Turm.", "No: Rc1 is safe, but the rook has only one job there.", "Nein: Tc1 ist sicher, aber der Turm hat dort nur eine Aufgabe.")},
  e=("Black wants to play ...Rd1#, because your king has no free square. A pawn move like h3 gives it one: then the king can go to h2. Kf1 is good too: then the king can go to e2. Now your rook is free for its own plans.",
     "Schwarz will ...Td1# spielen, weil dein König kein freies Feld hat. Ein Bauernzug wie h3 gibt ihm eines: Dann kann der König nach h2. Auch Kf1 ist gut: Dann kann der König nach e2. Jetzt ist dein Turm frei für eigene Pläne."),
  r=("Give your king a free square before it needs one.", "Gib deinem König ein freies Feld, bevor er es braucht."))
E("prophylaxis-knight-target",
  e=("From c2 the knight would give check and attack the rook on a1 at the same time: a fork. Look for such a jump before you make your own plan. In the next exercise you stop it.",
     "Von c2 würde der Springer Schach geben und gleichzeitig den Turm a1 angreifen: eine Gabel. Such so einen Sprung, bevor du deinen eigenen Plan machst. In der nächsten Aufgabe stoppst du ihn."),
  r=("Before your move: where does the knight want to jump?", "Vor deinem Zug: Wohin will der Springer springen?"))
E("prophylaxis-little-pawn",
  o={"pin": ("Yes. After ...Bg4 your knight on f3 would be pinned: behind it stands the queen. h3 stops this before it happens.", "Ja. Nach ...Lg4 wäre dein Springer f3 gefesselt: Hinter ihm steht die Dame. h3 verhindert das, bevor es passiert."),
     "attack": ("Your own king has castled there. It needs these pawns.", "Dort hat dein eigener König rochiert. Er braucht diese Bauern.")},
  e=("Black's bishop wants to go to g4 and pin your knight. The pawn on h3 takes this square away. A move that stops your opponent's plan early is called prophylaxis. h3 also gives your king a free square on h2.",
     "Der schwarze Läufer will nach g4 und deinen Springer fesseln. Der Bauer h3 nimmt ihm dieses Feld weg. Ein Zug, der den Plan des Gegners früh stoppt, heisst Prophylaxe. h3 gibt deinem König auch ein freies Feld auf h2."),
  r=("Stop your opponent's best plan before it starts.", "Stoppe den besten Plan deines Gegners, bevor er beginnt."))

# ================= Pawns and plans =================
E("structure-hole",
  e=("Black has no c-pawn any more, and the e-pawn has gone past. So no black pawn can ever attack d5. Such a square is called a hole. A white knight is very strong there: no pawn can chase it away, and your pawn on e4 protects it.",
     "Schwarz hat keinen c-Bauern mehr, und der e-Bauer ist vorbeigezogen. Darum kann kein schwarzer Bauer d5 je angreifen. So ein Feld heisst Loch. Ein weisser Springer ist dort sehr stark: Kein Bauer kann ihn vertreiben, und dein Bauer e4 deckt ihn."),
  r=("A hole is a square that no enemy pawn can attack.", "Ein Loch ist ein Feld, das kein gegnerischer Bauer angreifen kann."))
E("structure-isolated",
  e=("The pawn on d5 has no black pawn next to it on the c-file or the e-file. It is called isolated. No pawn can protect it, so Black's pieces must do it. White can attack it with rook, bishop and knight. But it also helps Black now: the pieces have open lines.",
     "Der Bauer d5 hat keinen schwarzen Bauern neben sich, weder auf der c-Linie noch auf der e-Linie. Er heisst isoliert. Kein Bauer kann ihn decken, darum müssen es die schwarzen Figuren tun. Weiss kann ihn mit Turm, Läufer und Springer angreifen. Aber jetzt hilft er Schwarz auch: Die Figuren haben offene Linien."),
  r=("An isolated pawn: only pieces can protect it.", "Ein isolierter Bauer: Nur Figuren können ihn decken."))
E("p3-str-backward",
  t=("One black pawn has stayed behind. No other pawn can protect it, and it cannot safely move forward. This is called a backward pawn. Tap it.", "Ein schwarzer Bauer ist zurückgeblieben. Kein anderer Bauer kann ihn decken, und er kann nicht sicher vorrücken. Das heisst rückständiger Bauer. Tippe ihn an."),
  h={0: ("Look at the file where White has no pawn.", "Schau auf die Linie, auf der Weiss keinen Bauern hat.")},
  e=("The pawn on d6 is backward. The c-pawn is gone, and the e-pawn has already moved past it, so only pieces can protect it. White can attack it on the d-file and put a knight on d5, right in front of it.",
     "Der Bauer d6 ist rückständig. Der c-Bauer ist weg, und der e-Bauer ist schon vorbeigezogen, darum können ihn nur Figuren decken. Weiss kann ihn auf der d-Linie angreifen und einen Springer nach d5 stellen, direkt davor."),
  r=("A backward pawn: attack it, and use the square in front of it.", "Ein rückständiger Bauer: Greif ihn an und nutze das Feld davor."))
E("p3-str-islands",
  t=("Pawns next to each other form an island. Both sides have the same material. Who has the better pawns?", "Bauern, die nebeneinander stehen, bilden eine Insel. Beide Seiten haben gleich viel Material. Wer hat die besseren Bauern?"),
  o={"white": ("More islands mean more work: each one needs its own protection.", "Mehr Inseln bedeuten mehr Arbeit: Jede braucht eigenen Schutz."),
     "same": ("The number is the same, but some pawns are harder to protect.", "Die Anzahl ist gleich, aber manche Bauern sind schwerer zu decken.")},
  e=("White has three islands: a2, then c3, then e3, f2, g2 and h2. Black has only two: a7 and b7, then e6, f7, g7 and h6. The pawns on a2 and c3 stand alone, and only pieces can protect them. Before you trade pawns, look how many islands you will have.",
     "Weiss hat drei Inseln: a2, dann c3, dann e3, f2, g2 und h2. Schwarz hat nur zwei: a7 und b7, dann e6, f7, g7 und h6. Die Bauern a2 und c3 stehen allein, und nur Figuren können sie decken. Schau vor einem Bauerntausch, wie viele Inseln du danach hast."))
E("plan-worst-piece",
  t=("Nobody has a threat. What is a good plan for White now?", "Niemand droht etwas. Was ist jetzt ein guter Plan für Weiss?"),
  o={"piece": ("Yes. Only this knight has not moved yet. On g3 it can help near Black's king.", "Ja. Nur dieser Springer hat noch nicht gezogen. Auf g3 kann er beim schwarzen König helfen."),
     "pawns": ("A pawn cannot go back. Without a reason you only make weak squares.", "Ein Bauer kann nicht zurück. Ohne Grund machst du nur schwache Felder."),
     "attack": ("One piece alone is too weak. The other pieces must help first.", "Eine Figur allein ist zu schwach. Zuerst müssen die anderen Figuren helfen.")},
  e=("Nothing is attacked, and nobody can win something at once. Then ask: which of my pieces does the least? Here it is the knight on b1. It goes to d2, then f1, then g3, and there it helps the other pieces.",
     "Nichts ist angegriffen, und niemand kann sofort etwas gewinnen. Frag dann: Welche meiner Figuren tut am wenigsten? Hier ist es der Springer b1. Er geht nach d2, dann f1, dann g3, und dort hilft er den anderen Figuren."),
  r=("No plan? Help the piece that does the least.", "Kein Plan? Hilf der Figur, die am wenigsten tut."))
E("activity-knight-rim",
  e=("From a3 the knight reaches only four squares. In the centre it reaches eight, twice as many. So bring your knights towards the centre.",
     "Von a3 erreicht der Springer nur vier Felder. Im Zentrum erreicht er acht, doppelt so viele. Bring deine Springer darum Richtung Zentrum."),
  r=("Knights work best in the centre.", "Springer sind im Zentrum am stärksten."))
E("p3-act-seventh",
  t=("White to move. The c-file is open. Tap the square from which your rook attacks the pawn on b7 from the side.", "Weiss am Zug. Die c-Linie ist offen. Tippe das Feld an, von dem dein Turm den Bauern b7 von der Seite angreift."),
  q={1: ("On which rank do most black pawns stand?", "Auf welcher Reihe stehen die meisten schwarzen Bauern?", "On the seventh.", "Auf der siebten.")},
  e=("On c7 the rook attacks the pawns from the side, and no pawn can protect another one there. Black's rook must stay and help. Your own king has a free square on h2, so a check on d1 is not dangerous. An open file is the road to the seventh rank.",
     "Auf c7 greift der Turm die Bauern von der Seite an, und dort kann kein Bauer den anderen decken. Der schwarze Turm muss bleiben und helfen. Dein eigener König hat ein freies Feld auf h2, darum ist ein Schach auf d1 nicht gefährlich. Eine offene Linie ist der Weg zur siebten Reihe."),
  r=("First the open file, then the seventh rank.", "Zuerst die offene Linie, dann die siebte Reihe."))
E("sacrifice-evans",
  t=("White gave a pawn at the start of the game. This opening is called the Evans Gambit. What did White get for the pawn?", "Weiss hat am Anfang der Partie einen Bauern gegeben. Diese Eröffnung heisst Evans-Gambit. Was hat Weiss dafür bekommen?"),
  q={0: ("Which pieces are out on each side?", "Welche Figuren sind auf jeder Seite draussen?", "White: a knight and a bishop. Black: a knight, and a bishop far away on a5.", "Weiss: ein Springer und ein Läufer. Schwarz: ein Springer und ein Läufer weit weg auf a5."),
     1: ("Which white pawns stand in the centre?", "Welche weissen Bauern stehen im Zentrum?", "e4 and d4.", "e4 und d4.")},
  o={"time": ("Yes. Black's bishop took the pawn and had to move again. In that time White built a strong centre.", "Ja. Der schwarze Läufer schlug den Bauern und musste noch einmal ziehen. In dieser Zeit baute Weiss ein starkes Zentrum."),
     "pawn": ("White gave the pawn on purpose, to win time and the centre.", "Weiss gab den Bauern mit Absicht, um Zeit und das Zentrum zu gewinnen."),
     "ending": ("In the endgame the extra pawn helps Black. White's chance is now.", "Im Endspiel hilft der Mehrbauer Schwarz. Die Chance von Weiss ist jetzt.")},
  e=("White gave a pawn and got time for it. Two pawns stand strong in the centre, the bishop on c4 looks at f7, and White can castle soon. But this helps only if White keeps attacking. If White waits, Black brings out the pieces and simply has a pawn more.",
     "Weiss gab einen Bauern und bekam dafür Zeit. Zwei Bauern stehen stark im Zentrum, der Läufer c4 schaut auf f7, und Weiss kann bald rochieren. Aber das hilft nur, wenn Weiss weiter angreift. Wartet Weiss, bringt Schwarz die Figuren heraus und hat einfach einen Bauern mehr."),
  r=("You gave a pawn for time? Use the time at once.", "Du hast einen Bauern für Zeit gegeben? Nutze die Zeit sofort."))
E("deflect-promotion",
  g={"h2h3": ("A useful move: your king gets a free square. But now you can win at once. Can you make the guard leave b8?", "Ein nützlicher Zug: Dein König bekommt ein freies Feld. Aber jetzt kannst du sofort gewinnen. Kannst du den Wächter von b8 weglocken?")},
  w={"force": ("It leads to mate at once.", "Es führt sofort zum Matt."),
     "never": ("Pawn moves near the king are always bad.", "Bauernzüge beim König sind immer schlecht.", "No: h3 is often useful. Here the check is simply stronger.", "Nein: h3 ist oft nützlich. Hier ist das Schach einfach stärker.")},
  e=("Rc8+! gives check, and Black's rook on b8 must take: ...Rxc8. Now this rook no longer guards b8. bxc8=Q takes it and is even mate, because the king is stuck behind its own pawns. Pulling a guard away like this is called deflection.",
     "Tc8+! gibt Schach, und der schwarze Turm b8 muss schlagen: ...Txc8. Jetzt bewacht dieser Turm b8 nicht mehr. bxc8=D schlägt ihn und ist sogar matt, weil der König hinter den eigenen Bauern feststeckt. Einen Wächter so wegzulocken heisst Ablenkung."),
  r=("One guard stops you? Make it leave.", "Ein Wächter hält dich auf? Lock ihn weg."))
E("convert-stop-counterplay",
  t=("You have a rook more, but Black's pawn is one step from promotion. Which moves keep the win?", "Du hast einen Turm mehr, aber der schwarze Bauer steht einen Schritt vor der Umwandlung. Welche Züge behalten den Gewinn?"),
  o={"re1": ("Yes: the rook guards the whole first rank. If the pawn promotes, Rxb1 takes the new queen.", "Ja: Der Turm bewacht die ganze erste Reihe. Wandelt der Bauer um, schlägt Txb1 die neue Dame."),
     "rh7": ("The same problem: the rook no longer guards b1.", "Dasselbe Problem: Der Turm bewacht b1 nicht mehr.")},
  e=("A rook more wins the game, but only if Black gets no new queen. So stop the pawn first: keep your rook on the first rank. Then your king comes closer and helps to take the pawn.",
     "Ein Turm mehr gewinnt die Partie, aber nur, wenn Schwarz keine neue Dame bekommt. Stoppe darum zuerst den Bauern: Lass deinen Turm auf der ersten Reihe. Dann kommt dein König näher und hilft, den Bauern zu schlagen."),
  r=("You are ahead? First stop your opponent's last chance.", "Du bist vorne? Stoppe zuerst die letzte Chance deines Gegners."))
E("p3-conv-last-breath",
  e=("After Qc7 Black's king cannot move, and it is not in check. That is stalemate, and the game is a draw. Kb6 and Ka6 leave the king the square b8, and mate comes soon. When you are far ahead, ask before every move: does my opponent still have a move?",
     "Nach Dc7 kann der schwarze König nicht ziehen, und er steht nicht im Schach. Das ist Patt, und die Partie ist remis. Kb6 und Ka6 lassen dem König das Feld b8, und bald kommt das Matt. Bist du weit vorne, frag vor jedem Zug: Hat mein Gegner noch einen Zug?"),
  r=("Far ahead? Leave your opponent a move until it is mate.", "Weit vorne? Lass deinem Gegner einen Zug, bis es matt ist."))
E("lp-mis-f83c31",
  e=("Qxe3 takes the queen for free. Black forgot that your queen looks along the e-file. That happens when players think only about their plans. So before every plan ask three quick questions: Which checks are there? Which captures? Which threats?",
     "Dxe3 schlägt die Dame gratis. Schwarz hat vergessen, dass deine Dame die e-Linie entlangschaut. Das passiert, wenn man nur an seine Pläne denkt. Stell darum vor jedem Plan drei schnelle Fragen: Welche Schachs gibt es? Welche Schlagzüge? Welche Drohungen?"))
E("lp-mis-612be1",
  e=("...Bxc5 takes the rook, and now you are winning. A check or ...Rxf4 gives this chance away. White saw only the piece on c5 and forgot your bishop on d4.",
     "...Lxc5 schlägt den Turm, und jetzt stehst du auf Gewinn. Ein Schach oder ...Txf4 verschenkt diese Chance. Weiss sah nur die Figur auf c5 und vergass deinen Läufer d4."))
E("lp-mis-6fa668",
  e=("Nxh6! takes a pawn, and from h6 the knight attacks the next one on g4. After a quiet move Black plays ...h5, and then the two pawns are safe. Black pushed one pawn and forgot the other one.",
     "Sxh6! schlägt einen Bauern, und von h6 greift der Springer gleich den nächsten auf g4 an. Nach einem ruhigen Zug spielt Schwarz ...h5, und dann sind die zwei Bauern sicher. Schwarz zog einen Bauern vor und vergass den anderen."),
  r=("After every move look: what has no protection?", "Schau nach jedem Zug: Was ist ungedeckt?"))
E("lp-mis-bcdb79",
  t=("White to move. Black's rook has gone to f3, onto your bishop's diagonal. Can you take it, or will Black's pawn promote?", "Weiss am Zug. Der schwarze Turm ist nach f3 gegangen, auf die Diagonale deines Läufers. Kannst du ihn schlagen, oder wandelt dann der schwarze Bauer um?"),
  e=("Bxf3! takes a rook. But first check one thing: your bishop guarded d1, where Black's pawn wants to go. From f3 it still guards d1, and your rook on a1 does too. If Black takes the bishop, your own pawn runs: a7 comes next.",
     "Lxf3! schlägt einen Turm. Aber prüfe zuerst eine Sache: Dein Läufer bewachte d1, wohin der schwarze Bauer will. Von f3 bewacht er d1 immer noch, und dein Turm a1 auch. Schlägt Schwarz den Läufer, läuft dein eigener Bauer: Als Nächstes kommt a7."),
  r=("Before a piece takes: what did it guard, and who guards it now?", "Bevor eine Figur schlägt: Was hat sie bewacht, und wer bewacht es jetzt?"))
E("lp-mis-cad05e",
  e=("Kxf2! takes a whole rook, because nobody protects it. ...Nxc4 is no problem: your pawn or your rook takes back. In the endgame your king is a strong piece. Look first at the squares next to it.",
     "Kxf2! schlägt einen ganzen Turm, denn niemand deckt ihn. ...Sxc4 ist kein Problem: Dein Bauer oder dein Turm schlägt zurück. Im Endspiel ist dein König eine starke Figur. Schau zuerst auf die Felder neben ihm."),
  r=("Your king can take pieces too.", "Auch dein König kann Figuren schlagen."))

# ================= Endgames =================
E("eg-opposition-first",
  q={0: ("Two kings stand face to face, with one square between them. Who must move away?", "Zwei Könige stehen sich gegenüber, mit einem Feld dazwischen. Wer muss ausweichen?", "The side to move. Standing like this is called the opposition.", "Wer am Zug ist. Diese Stellung heisst Opposition.")},
  f={"c4c5": ("The pawn runs too early. The black king stops it, and the game is a draw. The king goes first.", "Der Bauer läuft zu früh. Der schwarze König stoppt ihn, und die Partie ist remis. Zuerst geht der König.")},
  e=("Kc5! puts your king in front of the black king, with one square between them. This is called the opposition. Now Black must move and give way. After ...Kd7 you go to b6, after ...Kb7 you go to d6. Your king clears the way, and the pawn follows.",
     "Kc5! stellt deinen König vor den schwarzen König, mit einem Feld dazwischen. Das heisst Opposition. Jetzt muss Schwarz ziehen und ausweichen. Nach ...Kd7 gehst du nach b6, nach ...Kb7 gehst du nach d6. Dein König macht den Weg frei, und der Bauer folgt."),
  r=("Kings face to face: the side to move must give way.", "Könige gegenüber: Wer am Zug ist, muss ausweichen."))
E("eg-rule-of-square",
  h={0: ("Imagine a square around the pawn's way after it moves.", "Stell dir ein Quadrat um den Weg des Bauern vor, nachdem er gezogen hat.")},
  e=("a5! Imagine a square from the pawn to the last rank, as wide as it is long: a5, d5, d8, a8. If the black king can step into this square, it catches the pawn. Here it stands outside on f5 and comes too late. Your own king does not need to help.",
     "a5! Stell dir ein Quadrat vom Bauern bis zur letzten Reihe vor, so breit wie lang: a5, d5, d8, a8. Kann der schwarze König in dieses Quadrat treten, holt er den Bauern ein. Hier steht er draussen auf f5 und kommt zu spät. Dein eigener König muss nicht helfen."),
  r=("The king is outside the square: the pawn runs through.", "Der König steht ausserhalb des Quadrats: Der Bauer läuft durch."))
E("eg-opposite-bishops",
  t=("White has a pawn more. Both sides play well. How will the game probably end?", "Weiss hat einen Bauern mehr. Beide Seiten spielen gut. Wie endet die Partie wahrscheinlich?"),
  o={"draw": ("Yes. Black stops the pawn on a light square, and White's bishop can never go there.", "Ja. Schwarz stoppt den Bauern auf einem hellen Feld, und der weisse Läufer kann nie dorthin."),
     "white": ("A pawn more often wins, but not so easily with these bishops.", "Ein Mehrbauer gewinnt oft, aber mit diesen Läufern nicht so leicht."),
     "black": ("Black has one pawn less and can attack nothing.", "Schwarz hat einen Bauern weniger und kann nichts angreifen.")},
  e=("White's bishop moves only on dark squares, Black's only on light squares. So they can never attack each other. Black puts the king or the bishop on a light square in front of the b-pawn, and White's bishop cannot chase them away.",
     "Der weisse Läufer zieht nur auf dunklen Feldern, der schwarze nur auf hellen. Darum können sie sich nie angreifen. Schwarz stellt den König oder den Läufer auf ein helles Feld vor den b-Bauern, und der weisse Läufer kann sie nicht vertreiben."),
  r=("Bishops on different colours: one pawn more is often not enough.", "Läufer auf verschiedenen Farben: Ein Mehrbauer reicht oft nicht."))
E("eg-mate-not-stalemate",
  e=("Qg7# is mate: the queen gives check, and your king protects her. Qg6 looks strong, but it is stalemate: Black has no move and is not in check. Before every quiet queen move ask: does the king still have a square?",
     "Dg7# ist matt: Die Dame gibt Schach, und dein König deckt sie. Dg6 sieht stark aus, ist aber Patt: Schwarz hat keinen Zug und steht nicht im Schach. Frag vor jedem ruhigen Damenzug: Hat der König noch ein Feld?"),
  r=("No check and no move: that is stalemate.", "Kein Schach und kein Zug: Das ist Patt."))
E("eg-rook-mate",
  e=("Ra8# is mate. Your king takes away f7, g7 and h7, and the rook gives check along the whole back row. Remember this picture: the kings face each other, and the rook gives check on the edge.",
     "Ta8# ist matt. Dein König nimmt f7, g7 und h7 weg, und der Turm gibt auf der ganzen Grundreihe Schach. Merk dir dieses Bild: Die Könige stehen sich gegenüber, und der Turm gibt am Rand Schach."))
E("e5-opp-first-king-move",
  o={"hide": ("Safe from what? Black has no pieces that could attack it.", "Sicher wovor? Schwarz hat keine Figuren, die ihn angreifen könnten."),
     "push": ("Pawns without help from the king are easy to take.", "Bauern ohne Hilfe des Königs sind leicht zu schlagen.")},
  e=("Only kings and pawns are left, so nobody can give mate in the middle now. In the centre your king can attack pawns, protect its own and keep the other king out. Both kings want to go there, and the first one gets the better squares.",
     "Nur Könige und Bauern sind übrig, darum kann jetzt niemand in der Mitte matt setzen. Im Zentrum kann dein König Bauern angreifen, die eigenen decken und den anderen König fernhalten. Beide Könige wollen dorthin, und der erste bekommt die besseren Felder."),
  r=("The endgame begins: wake up your king.", "Das Endspiel beginnt: Weck deinen König."))
E("e5-rook-seventh",
  q={0: ("On which rank do most of Black's pawns stand?", "Auf welcher Reihe stehen die meisten schwarzen Bauern?", "On the seventh.", "Auf der siebten.")},
  e=("Rd7! attacks the pawn on b7. Black's pawns have not moved yet, so there are many targets on this rank. Black's rook must stay and protect them, for example with ...Rb8. In the meantime your king walks to the centre.",
     "Td7! greift den Bauern b7 an. Die schwarzen Bauern haben noch nicht gezogen, darum gibt es auf dieser Reihe viele Ziele. Der schwarze Turm muss bleiben und sie decken, zum Beispiel mit ...Tb8. Inzwischen geht dein König ins Zentrum."),
  r=("Rooks love the seventh rank.", "Türme lieben die siebte Reihe."))
E("e5-minor-last-pawn",
  e=("...Nxh6! gives the knight for White's last pawn. After Kxh6 White has only a king and a bishop, and that is not enough for mate. The game is a draw. If the knight runs away, the pawn becomes a queen.",
     "...Sxh6! gibt den Springer für den letzten weissen Bauern. Nach Kxh6 hat Weiss nur noch König und Läufer, und das reicht nicht zum Matt. Die Partie ist remis. Läuft der Springer weg, wird der Bauer zur Dame."),
  r=("A piece for the last pawn can save the game.", "Eine Figur für den letzten Bauern kann die Partie retten."))
E("e5-queen-first-check",
  q={1: ("Which later check also attacks a7?", "Welches spätere Schach greift auch a7 an?", "A check on the second rank, from f2.", "Ein Schach auf der zweiten Reihe, von f2.")},
  e=("...f1=Q+ gives check, because White's king stands on the first rank. So White has no time for a8=Q. After Kb2 Qf2+ your queen gives check again and attacks the pawn on a7. Then you can take it. Before a pawn race, look where the kings stand.",
     "...f1=D+ gibt Schach, weil der weisse König auf der ersten Reihe steht. Darum hat Weiss keine Zeit für a8=D. Nach Kb2 Df2+ gibt deine Dame wieder Schach und greift den Bauern a7 an. Dann kannst du ihn schlagen. Schau vor einem Bauernwettlauf, wo die Könige stehen."),
  r=("Promotion with check wins time.", "Umwandlung mit Schach gewinnt Zeit."))
E("e5-queen-take-first",
  e=("The queens attack each other, and it is your turn. Qxe3 takes for free, and a8=Q comes next. If you promote first, ...Qxb6 takes your queen, and then both sides have one queen. Your pawn can wait, because nobody can stop it.",
     "Die Damen greifen sich gegenseitig an, und du bist am Zug. Dxe3 schlägt gratis, und danach kommt a8=D. Wandelst du zuerst um, schlägt ...Dxb6 deine Dame, und dann haben beide Seiten eine Dame. Dein Bauer kann warten, denn niemand kann ihn stoppen."))
E("e5-tech-trade-pieces",
  o={"keep": ("Now Black's rook goes to d2 and attacks your pawns. Winning gets much harder.", "Jetzt geht der schwarze Turm nach d2 und greift deine Bauern an. Das Gewinnen wird viel schwerer.")},
  e=("You have a pawn more, so trade pieces and keep your pawns. After Rxd8+ Kxd8 Black has no piece left to attack you. Your king goes to the centre, and your three pawns on the queenside can make a passed pawn. The side with less does the opposite: it trades pawns.",
     "Du hast einen Bauern mehr, darum tausche Figuren und behalte deine Bauern. Nach Txd8+ Kxd8 hat Schwarz keine Figur mehr zum Angreifen. Dein König geht ins Zentrum, und deine drei Bauern am Damenflügel können einen Freibauern bilden. Wer weniger hat, macht das Gegenteil: Er tauscht Bauern."),
  r=("You have more? Trade pieces. You have less? Trade pawns.", "Du hast mehr? Tausche Figuren. Du hast weniger? Tausche Bauern."))
