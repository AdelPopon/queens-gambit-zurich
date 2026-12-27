"""Learning Path, language revision (27.12.2026), part 1: the exercises whose texts were made by a formula.
Every explanation, rule and answer comment below is written for its position (checked with Stockfish);
the shared tasks, questions and hints are put into plain words once, in SHARED.
Tactics and "What does your opponent want?" are here, the rest is in c_lang_auto2.py.
Applied last in load.py (c_lang). Ids, positions, moves, answers, option labels and levels never change here."""

AUTO = {}


def A(id, en, de, ren, rde, w=None, f=None, g=None, why=None):
    """explanation en/de, rule en/de; w: option comments, f: comments on wrong moves (UCI),
    g: comment on the other good move, why: the right answer to "why is this move better?" """
    AUTO[id] = dict(expl=(en, de), take=(ren, rde), w=w or {}, f=f or {}, g=g, why=why)


# Shared sentences of the generated exercises: English -> (English, German)
SHARED = {
    # tasks (after the first sentence "White to move." / "Black to move.")
    "There is a combination. Find it and calculate it to the end.":
        ("You can win something here. Find the best move, and think about the answer.", "Hier kannst du etwas gewinnen. Finde den besten Zug und denk an die Antwort."),
    "The opponent's king is in danger. Find the forced win.":
        ("The other king is in danger. Find the way to checkmate.", "Der andere König ist in Gefahr. Finde den Weg zum Matt."),
    "You are under pressure. Find the only move that holds.":
        ("You are in trouble. Only one move saves your position. Find it.", "Du bist in Schwierigkeiten. Nur ein Zug rettet deine Stellung. Finde ihn."),
    "One move is clearly stronger than all others. Find it.":
        ("One move is much better than all the others. Find it.", "Ein Zug ist viel besser als alle anderen. Finde ihn."),
    "Your opponent has an idea. Find the move that stops it.":
        ("Your opponent has a plan. Find the move that stops it.", "Dein Gegner hat einen Plan. Finde den Zug, der ihn stoppt."),
    "Several moves are playable. Compare the candidates and find the best one.":
        ("More than one move is possible. Compare them and find the best one.", "Mehr als ein Zug ist möglich. Vergleiche sie und finde den besten."),
    "There is no direct tactic. Which plan fits the position best?":
        ("Nobody can win a piece at once. Which plan is the best one here?", "Niemand kann sofort eine Figur gewinnen. Welcher Plan ist hier der beste?"),
    "Before you look for a move: who stands better? Compare material, king safety, pawns and piece activity.":
        ("Do not look for a move yet. Who is better here? Compare the pieces, the pawns and the safety of both kings.", "Such noch keinen Zug. Wer steht hier besser? Vergleiche die Figuren, die Bauern und die Sicherheit beider Könige."),
    "It was a mistake. Find out why and punish it.":
        ("That was a mistake. Find out why, and use your chance.", "Das war ein Fehler. Finde heraus, warum, und nutze deine Chance."),
    # questions
    "Which enemy pieces are loose or overloaded?":
        ("Which of your opponent's pieces have no protection, or two jobs at once?", "Welche Figuren deines Gegners sind ungedeckt oder haben zwei Aufgaben auf einmal?"),
    "Which forcing move comes first: check, capture or threat?":
        ("Look at checks, captures and threats. Which one can you try first?", "Schau auf Schachs, Schlagzüge und Drohungen. Was kannst du zuerst versuchen?"),
    "Which checks do you have?": ("Which checks can you give?", "Welche Schachs kannst du geben?"),
    "Which squares around the king are free and not covered?":
        ("Which squares can the king still use to escape?", "Auf welche Felder kann der König noch fliehen?"),
    "What exactly is your opponent threatening?": ("What does your opponent want to take or attack next?", "Was will dein Gegner als Nächstes schlagen oder angreifen?"),
    "Which moves meet the threat, and which of them keeps your position together?":
        ("Which moves stop the threat? Which of them loses nothing?", "Welche Züge stoppen die Drohung? Bei welchem verlierst du nichts?"),
    "Which of your pieces can do more?": ("Which of your pieces could do more?", "Welche deiner Figuren könnte mehr tun?"),
    "What is the opponent's weakest point?": ("Where is your opponent weak?", "Wo ist dein Gegner schwach?"),
    "Which of your pieces are attacked or unprotected?": ("Which of your pieces are attacked? Which have no protection?", "Welche deiner Figuren sind angegriffen? Welche sind ungedeckt?"),
    "Which king is safer, and whose pieces are more active?": ("Which king is safer? Whose pieces can do more?", "Welcher König steht sicherer? Wessen Figuren können mehr tun?"),
    "Count the material. Is it equal?": ("Count the pieces and pawns. Has somebody more?", "Zähle die Figuren und Bauern. Hat jemand mehr?"),
    "Which pawns are weak, and are there passed pawns?":
        ("Which pawns are hard to protect? Is there a passed pawn, a pawn that no enemy pawn can stop?", "Welche Bauern sind schwer zu decken? Gibt es einen Freibauern, also einen Bauern, den kein gegnerischer Bauer stoppen kann?"),
    "Which move stops that and keeps your position healthy?": ("Which move stops that and loses nothing?", "Welcher Zug stoppt das und verliert nichts?"),
    "Which forcing moves do you have: checks, captures, threats?": ("Which checks, captures and threats do you have?", "Welche Schachs, Schlagzüge und Drohungen hast du?"),
    "Which moves are possible candidates? Name at least two.": ("Which moves would you think about? Name two or more.", "Über welche Züge würdest du nachdenken? Nenne zwei oder mehr."),
    # hints
    "Start with the most forcing move.": ("Look first at moves that your opponent must answer.", "Schau zuerst auf Züge, die dein Gegner beantworten muss."),
    "Check every capture and every check for your opponent.": ("What can your opponent take? Which checks can they give?", "Was kann dein Gegner schlagen? Welche Schachs kann er geben?"),
    "Look at each plan from the opponent's side: what is their best answer?": ("Try each plan in your head. What would your opponent answer?", "Spiel jeden Plan im Kopf. Was würde dein Gegner antworten?"),
    "Compare the two sides point by point before you decide.": ("Compare one thing at a time: pieces, pawns, kings.", "Vergleiche eins nach dem anderen: Figuren, Bauern, Könige."),
    "Look at the piece that just moved and what it stopped guarding.": ("Look at the last move. What is attacked now, or no longer protected?", "Schau auf den letzten Zug. Was ist jetzt angegriffen oder nicht mehr gedeckt?"),
    "Compare what each candidate does, not only whether it is safe.": ("Do not only ask if a move is safe. Ask what it does for you.", "Frag nicht nur, ob ein Zug sicher ist. Frag, was er für dich tut."),
}

# ================= Tactics =================
A("lp-tac-1ea156",
  "Your bishop on h4 and the black queen on d8 stand on the same diagonal, and nothing is between them. Bxd8 takes the queen. After ...Kxd8 you have given only a bishop. If you wait, ...Qxh4 takes your bishop, because no white piece protects it.",
  "Dein Läufer h4 und die schwarze Dame d8 stehen auf derselben Diagonale, und nichts steht dazwischen. Lxd8 schlägt die Dame. Nach ...Kxd8 hast du nur einen Läufer gegeben. Wartest du, schlägt ...Dxh4 deinen Läufer, denn keine weisse Figur deckt ihn.",
  "Two pieces attack each other? Being first is what counts.", "Zwei Figuren greifen sich gegenseitig an? Es zählt, wer zuerst schlägt.")
A("lp-tac-72a9f6",
  "The knight stands between your queen on h4 and the king on e7. When it moves away, the queen gives check. So the knight can take on e4 with Nxe4+, and Black has no time to take it back: the check comes first. This is called a discovered check.",
  "Der Springer steht zwischen deiner Dame h4 und dem König e7. Zieht er weg, gibt die Dame Schach. Darum kann der Springer mit Sxe4+ auf e4 schlagen, und Schwarz hat keine Zeit zurückzuschlagen: Zuerst kommt das Schach. Das heisst Abzugsschach.",
  "The piece that opens the line may take something on its way.", "Die Figur, die die Linie öffnet, darf unterwegs etwas schlagen.")
A("lp-tac-098f9d",
  "White wants to take your knight on d5 with the queen. ...Nxb4! takes a pawn first. After Rxb4 the point is ...Qa5: your queen looks through the rook on b4 at the king on e1. The rook is pinned, which means it cannot leave this line. Your rook on b8 attacks it too, so White loses it.",
  "Weiss will deinen Springer d5 mit der Dame schlagen. ...Sxb4! schlägt zuerst einen Bauern. Nach Txb4 kommt die Idee: ...Da5. Deine Dame schaut durch den Turm b4 auf den König e1. Der Turm ist gefesselt, das heisst: Er kann diese Linie nicht verlassen. Auch dein Turm b8 greift ihn an, darum verliert Weiss ihn.",
  "A pinned piece cannot run away: attack it again.", "Eine gefesselte Figur kann nicht weglaufen: Greif sie noch einmal an.")
A("lp-tac-a8da23",
  "The black knight on c6 has two jobs: it protects the rook on d8 and the rook on a7. Rxd8+ makes it choose. After ...Nxd8 the knight is gone from c6, and Rxa7 takes the second rook for free.",
  "Der schwarze Springer c6 hat zwei Aufgaben: Er deckt den Turm d8 und den Turm a7. Txd8+ zwingt ihn zu wählen. Nach ...Sxd8 ist der Springer weg von c6, und Txa7 schlägt den zweiten Turm gratis.",
  "One piece with two jobs can only do one of them.", "Eine Figur mit zwei Aufgaben kann nur eine erfüllen.")
A("lp-tac-a8d2d5",
  "The white king has walked far from home. ...Bh6+ gives check, and White can only put the rook on g5 in between. Then ...fxg5# is mate. The bishop protects the pawn, the queen on e2 guards the e-file, and the knight on e7 guards f5.",
  "Der weisse König ist weit weg von zu Hause. ...Lh6+ gibt Schach, und Weiss kann nur den Turm nach g5 dazwischenstellen. Dann ist ...fxg5# matt. Der Läufer deckt den Bauern, die Dame e2 bewacht die e-Linie, und der Springer e7 bewacht f5.",
  "A king without free squares: look at every check.", "Ein König ohne freie Felder: Schau dir jedes Schach an.")
A("lp-tac-38cbf2",
  "Your rook on d2 is attacked, but ...Rc2+ moves it away with check. The bishop on e4 protects it. The king can only go to d1, then ...Rd8+ pushes it to e1. Now ...Bxc3# is mate: one rook guards the d-file, the other one guards the second rank.",
  "Dein Turm d2 ist angegriffen, aber ...Tc2+ zieht ihn mit Schach weg. Der Läufer e4 deckt ihn. Der König kann nur nach d1, dann treibt ihn ...Td8+ nach e1. Jetzt ist ...Lxc3# matt: Ein Turm bewacht die d-Linie, der andere die zweite Reihe.",
  "Let each piece guard a line, then the last one gives mate.", "Jede Figur bewacht eine Linie, dann setzt die letzte matt.")
A("lp-tac-e1c3d6",
  "The pawn on a3 attacks your knight on b4. ...Na6 brings the knight to safety. White can take the pawn on a4, but then ...c5 gives you play in the centre. A move like ...Nxc2 gives a whole knight for one pawn, and that is too much.",
  "Der Bauer a3 greift deinen Springer b4 an. ...Sa6 bringt den Springer in Sicherheit. Weiss kann den Bauern a4 schlagen, aber dann gibt dir ...c5 Spiel im Zentrum. Ein Zug wie ...Sxc2 gibt einen ganzen Springer für einen Bauern, und das ist zu viel.",
  "A calm step back can be the best move.", "Ein ruhiger Schritt zurück kann der beste Zug sein.")
A("lp-tac-724baa",
  "The white king attacks your pawn on f5. ...Ke6 protects it, and now you win. The f-pawn is a passed pawn: no white pawn can stop it. After any other move Kxf5 follows. Then the pawn on h5 falls too, and the game is only a draw.",
  "Der weisse König greift deinen Bauern f5 an. ...Ke6 deckt ihn, und jetzt gewinnst du. Der f-Bauer ist ein Freibauer: Kein weisser Bauer kann ihn stoppen. Nach jedem anderen Zug folgt Kxf5. Dann fällt auch der Bauer h5, und die Partie ist nur remis.",
  "In pawn endings the king protects the pawns.", "Im Bauernendspiel deckt der König die Bauern.")
A("lp-tac-04b25a",
  "Rxc3 does two things. It takes a dangerous pawn that was only two steps from promotion. And from c3 the rook protects your own pawn on c5. If you move the king first, ...Rxc5 takes that pawn, and Black's rook protects c3.",
  "Txc3 tut zwei Dinge. Der Zug schlägt einen gefährlichen Bauern, der nur zwei Schritte vor der Umwandlung stand. Und von c3 deckt der Turm deinen eigenen Bauern c5. Ziehst du zuerst den König, schlägt ...Txc5 diesen Bauern, und der schwarze Turm deckt c3.",
  "The best move often does two jobs.", "Der beste Zug hat oft zwei Aufgaben.")
A("lp-tac-044b7b",
  "The white knight wants to take your pawn on f3. ...f2! steps past it. Now the pawn wants to go to f1 and also attacks the knight on g1. If the knight moves to f3, ...f1=Q comes at once. White cannot stop the new queen.",
  "Der weisse Springer will deinen Bauern f3 schlagen. ...f2! zieht an ihm vorbei. Jetzt will der Bauer nach f1 und greift auch den Springer g1 an. Zieht der Springer nach f3, kommt sofort ...f1=D. Weiss kann die neue Dame nicht verhindern.",
  "One step from promotion, a pawn can be stronger than a knight.", "Einen Schritt vor der Umwandlung kann ein Bauer stärker sein als ein Springer.")
A("lp-tac-88f1ae",
  "...Ba4+ gives check to the king on c2. The king must step away, and behind it stands the queen on d1: ...Bxd1 takes her. This is called a skewer: you attack the front piece and take the one behind it.",
  "...La4+ gibt dem König c2 Schach. Der König muss weggehen, und hinter ihm steht die Dame d1: ...Lxd1 schlägt sie. Das heisst Spiess: Du greifst die vordere Figur an und schlägst die dahinter.",
  "King in front, queen behind: look for a check on that line.", "König vorne, Dame dahinter: Such ein Schach auf dieser Linie.")
A("lp-tac-a00e9d",
  "Your bishop on d6 stands between your rook on d7 and the white rook on d1. White attacks the bishop twice. ...Bh2+! leaves with check and opens the d-file. The rook on h4 protects the bishop, so the king must run. After Kf1 Rxd1+ you have won a rook.",
  "Dein Läufer d6 steht zwischen deinem Turm d7 und dem weissen Turm d1. Weiss greift den Läufer zweimal an. ...Lh2+! zieht mit Schach weg und öffnet die d-Linie. Der Turm h4 deckt den Läufer, darum muss der König weg. Nach Kf1 Txd1+ hast du einen Turm gewonnen.",
  "Move the front piece with check, then use the open line.", "Zieh die vordere Figur mit Schach weg, dann nutze die offene Linie.")
A("lp-tac-0afaa5",
  "Bxc8 looks like a simple trade, but it moves the black rook. After ...Rxc8 the rook no longer guards a7, and Na7! jumps there. The knight attacks the queen on c6 and the rook on c8 at the same time: a fork. The queen runs away, and you take the rook.",
  "Lxc8 sieht wie ein einfacher Tausch aus, aber er lockt den schwarzen Turm weg. Nach ...Txc8 bewacht der Turm a7 nicht mehr, und Sa7! springt dorthin. Der Springer greift die Dame c6 und den Turm c8 gleichzeitig an: eine Gabel. Die Dame läuft weg, und du schlägst den Turm.",
  "First pull a guard away, then use the square.", "Lock zuerst den Wächter weg, dann nutze das Feld.")
A("lp-tac-bd4a08",
  "Black wants to play ...Qxg2#, so you need a check. Nd6+ is a check and also attacks the queen on e4: a fork. The king must move, and Nxe4 takes the queen. The danger on g2 is gone too.",
  "Schwarz will ...Dxg2# spielen, darum brauchst du ein Schach. Sd6+ ist ein Schach und greift auch die Dame e4 an: eine Gabel. Der König muss ziehen, und Sxe4 schlägt die Dame. Damit ist auch die Gefahr auf g2 vorbei.",
  "In danger? Look for a check that also attacks something.", "In Gefahr? Such ein Schach, das auch etwas angreift.")
A("lpf-tac-79e42c",
  "...gxf2+ takes a rook with a pawn. It is even a double check: the pawn on f2 and your rook on g5 both attack the king. The king takes the pawn, but you have won a rook for a pawn. Then ...Rg2+ keeps the attack going.",
  "...gxf2+ schlägt einen Turm mit einem Bauern. Es ist sogar ein Doppelschach: Der Bauer f2 und dein Turm g5 greifen beide den König an. Der König schlägt den Bauern, aber du hast einen Turm für einen Bauern gewonnen. Dann geht der Angriff mit ...Tg2+ weiter.",
  "A pawn can take a rook: look at what your pawns attack.", "Ein Bauer kann einen Turm schlagen: Schau, was deine Bauern angreifen.")
A("lpf-tac-6dd930",
  "The white queen on d4 is attacked by your queen and by your knight. Take with the cheaper piece: ...Nxd4 wins a queen for a knight. If your queen takes first, White takes her back, and you win much less.",
  "Die weisse Dame d4 ist von deiner Dame und von deinem Springer angegriffen. Schlag mit der billigeren Figur: ...Sxd4 gewinnt eine Dame für einen Springer. Schlägt deine Dame zuerst, schlägt Weiss sie zurück, und du gewinnst viel weniger.",
  "Two pieces can take? Use the cheaper one.", "Zwei Figuren können schlagen? Nimm die billigere.")
A("lpf-tac-0143a0",
  "Black's rook attacks your rook on g3, and the pawn on g2 wants to become a queen. Rxg2 solves both problems: the rook leaves the attack and takes the pawn. From g2 it also protects your own pawn on g7.",
  "Der schwarze Turm greift deinen Turm g3 an, und der Bauer g2 will zur Dame werden. Txg2 löst beide Probleme: Der Turm verlässt den Angriff und schlägt den Bauern. Von g2 deckt er auch deinen eigenen Bauern g7.",
  "Take the pawn that is one step from promotion.", "Schlag den Bauern, der einen Schritt vor der Umwandlung steht.")
A("lpf-tac-8a772c",
  "Queen and bishop both attack g7. Qxg7# is mate: the bishop on h6 protects the queen, so the king cannot take her, and it has no free square. The knight attacks your queen, but that does not matter when you give mate first.",
  "Dame und Läufer greifen beide g7 an. Dxg7# ist matt: Der Läufer h6 deckt die Dame, darum kann der König sie nicht schlagen, und er hat kein freies Feld. Der Springer greift deine Dame an, aber das spielt keine Rolle, wenn du zuerst matt setzt.",
  "Two pieces attack a square next to the king: look for mate.", "Zwei Figuren greifen ein Feld beim König an: Such ein Matt.")
A("lpf-tac-0b81a2",
  "The black knight on e5 attacks your queen. You do not need to run away: dxe5 takes the knight with a pawn, and the pawn attacks the black queen as well. After ...Qxe5 you have won a knight for a pawn, and Qxc6 can follow.",
  "Der schwarze Springer e5 greift deine Dame an. Du musst nicht weglaufen: dxe5 schlägt den Springer mit einem Bauern, und der Bauer greift auch noch die schwarze Dame an. Nach ...Dxe5 hast du einen Springer für einen Bauern gewonnen, und Dxc6 kann folgen.",
  "Your queen is attacked? First ask if you can take the attacker.", "Deine Dame ist angegriffen? Frag zuerst, ob du den Angreifer schlagen kannst.")
A("lpf-tac-9d19b9",
  "...dxe4 takes a knight with a pawn. This opens the d-file, and the queens look at each other. That is no problem: after Qxd8 your rook on f8 takes back. White gets one pawn on b6, but you have won a whole knight.",
  "...dxe4 schlägt einen Springer mit einem Bauern. Das öffnet die d-Linie, und die Damen schauen sich an. Das ist kein Problem: Nach Dxd8 schlägt dein Turm f8 zurück. Weiss bekommt einen Bauern auf b6, aber du hast einen ganzen Springer gewonnen.",
  "Before you take, look at the line you open.", "Schau vor dem Schlagen auf die Linie, die du öffnest.")
A("lpf-tac-9f0ef8",
  "The white king attacks your knight on f3, so act now. ...Nxd2 takes the queen. White takes the knight back, and you are two pawns ahead. The check ...Bh3+ looks nice, but then Kxf3 takes your knight, and the white queen is still there.",
  "Der weisse König greift deinen Springer f3 an, darum handle jetzt. ...Sxd2 schlägt die Dame. Weiss schlägt den Springer zurück, und du hast zwei Bauern mehr. Das Schach ...Lh3+ sieht schön aus, aber dann schlägt Kxf3 deinen Springer, und die weisse Dame ist noch da.",
  "Take the queen first. Checks can wait.", "Schlag zuerst die Dame. Schachs können warten.")
A("lpf-tac-dd2262",
  "The knight on f8 attacks your rook on e6. Re7+ moves the rook away with check. If the king goes to c8, Re8+ is the next check, and then Rxb8 wins the rook on b8. If you move the rook without a check, Black has time to save everything.",
  "Der Springer f8 greift deinen Turm e6 an. Te7+ zieht den Turm mit Schach weg. Geht der König nach c8, kommt mit Te8+ das nächste Schach, und dann gewinnt Txb8 den Turm b8. Ziehst du den Turm ohne Schach, hat Schwarz Zeit, alles zu retten.",
  "Attacked? Move away with check, and your opponent has no time.", "Angegriffen? Zieh mit Schach weg, dann hat dein Gegner keine Zeit.")
A("lpf-tac-3dd0b7",
  "Qxd7# is mate. The queen takes the bishop next to the king, and your rook on d3 protects her along the d-file. The king has no free square: the queen guards d8, e7 and f7, and Black's own rook stands on f8.",
  "Dxd7# ist matt. Die Dame schlägt den Läufer neben dem König, und dein Turm d3 deckt sie auf der d-Linie. Der König hat kein freies Feld: Die Dame bewacht d8, e7 und f7, und auf f8 steht der eigene schwarze Turm.",
  "A queen next to the king needs a protector.", "Eine Dame direkt neben dem König braucht einen Beschützer.")
A("lpf-tac-e988d8",
  "The bishop on g6 attacks your knight. Nxh6+ takes a pawn with check. After ...Kh7 the knight goes to g4. If Black now takes your rook with ...Bxc2, Nf6+ attacks the king and the queen on d7 at the same time: a fork.",
  "Der Läufer g6 greift deinen Springer an. Sxh6+ schlägt einen Bauern mit Schach. Nach ...Kh7 geht der Springer nach g4. Schlägt Schwarz jetzt mit ...Lxc2 deinen Turm, greift Sf6+ den König und die Dame d7 gleichzeitig an: eine Gabel.",
  "Before you count what you lose, look for the knight fork.", "Bevor du zählst, was du verlierst: Such die Springergabel.")
A("lpf-tac-4c063c",
  "Your rook on f8 looks down the f-file at the white queen. ...Rxf2 takes her. White takes back, and you have given a rook for a queen. Other moves give the queen time to walk away.",
  "Dein Turm f8 schaut auf der f-Linie zur weissen Dame. ...Txf2 schlägt sie. Weiss schlägt zurück, und du hast einen Turm für eine Dame gegeben. Nach anderen Zügen hat die Dame Zeit wegzugehen.",
  "A rook for a queen is a very good trade.", "Ein Turm für eine Dame ist ein sehr guter Tausch.")
A("lpf-tac-763ad7",
  "Your rook on b1 and the white queen on d1 attack each other. It is your turn, so you take first: ...Rxd1. White gets something back, a rook or the bishop on c5, but a queen is worth much more. If you wait, Qxb1 takes your rook.",
  "Dein Turm b1 und die weisse Dame d1 greifen sich gegenseitig an. Du bist am Zug, also schlägst du zuerst: ...Txd1. Weiss bekommt etwas zurück, einen Turm oder den Läufer c5, aber eine Dame ist viel mehr wert. Wartest du, schlägt Dxb1 deinen Turm.",
  "Two pieces attack each other: the player to move takes first.", "Zwei Figuren greifen sich an: Wer am Zug ist, schlägt zuerst.")
A("lpf-tac-18ace4",
  "White is a bishop ahead, and the bishop on f4 attacks your queen. ...Qxf4 takes this bishop, because nobody protects it. Now both sides have the same number of pieces again. If the queen only runs away, you stay a bishop behind.",
  "Weiss hat einen Läufer mehr, und der Läufer f4 greift deine Dame an. ...Dxf4 schlägt diesen Läufer, denn niemand deckt ihn. Jetzt haben beide Seiten wieder gleich viele Figuren. Läuft die Dame nur weg, fehlt dir weiter ein Läufer.",
  "Your queen is attacked? Maybe she can take the attacker.", "Deine Dame ist angegriffen? Vielleicht kann sie den Angreifer schlagen.")
A("lpf-tac-e904c7",
  "The h-file is open, and the king is alone. Qxh5+ pushes it to g7, then Qxf7+ takes a pawn with check. After ...Kh8 the knight finishes: Ng6# is mate. After ...Kh6 the queen does it with Qg6#. Each check leaves the king fewer squares.",
  "Die h-Linie ist offen, und der König ist allein. Dxh5+ treibt ihn nach g7, dann schlägt Dxf7+ einen Bauern mit Schach. Nach ...Kh8 beendet der Springer die Partie: Sg6# ist matt. Nach ...Kh6 macht es die Dame mit Dg6#. Jedes Schach lässt dem König weniger Felder.",
  "Choose the checks that take squares away from the king.", "Wähle die Schachs, die dem König Felder wegnehmen.")
A("lpf-tac-3e35f0",
  "The white bishop has gone too far: on f8 it stands next to your king, and nobody protects it. ...Kxf8 takes it. If you wait, the bishop goes back to d6 or c5 and stays strong, and White is a piece ahead.",
  "Der weisse Läufer ist zu weit gegangen: Auf f8 steht er neben deinem König, und niemand deckt ihn. ...Kxf8 schlägt ihn. Wartest du, geht der Läufer nach d6 oder c5 zurück und bleibt stark, und Weiss hat eine Figur mehr.",
  "Your king can take unprotected pieces next to it.", "Dein König kann ungedeckte Figuren neben sich schlagen.")
A("lpf-tac-db3ae7",
  "White wants to play Rxd8#, so every move must be a check. ...Re4+ sends the king to f1. The bishop on f5 protects this rook. Then ...Rxd1+ is the next check. The knight comes to e1, and ...Rdxe1# is mate.",
  "Weiss will Txd8# spielen, darum muss jeder Zug ein Schach sein. ...Te4+ schickt den König nach f1. Der Läufer f5 deckt diesen Turm. Dann ist ...Txd1+ das nächste Schach. Der Springer kommt nach e1, und ...Tdxe1# ist matt.",
  "If you are in danger too, give check after check.", "Bist du selbst in Gefahr, gib Schach um Schach.")
A("lpf-tac-67a2d8",
  "The knight on b5 attacks your queen and can take her. ...cxb5 takes the knight with a pawn. White takes the pawn back and attacks your queen again, but she can step away. White has given a whole knight and gets only pawns for it.",
  "Der Springer b5 greift deine Dame an und kann sie schlagen. ...cxb5 schlägt den Springer mit einem Bauern. Weiss schlägt den Bauern zurück und greift deine Dame wieder an, aber sie kann weggehen. Weiss hat einen ganzen Springer gegeben und bekommt nur Bauern dafür.",
  "A dangerous knight? Take it if you can.", "Ein gefährlicher Springer? Schlag ihn, wenn du kannst.")
A("lpf-tac-62a81c",
  "Your queen is attacked by a pawn, and your rook is attacked by the queen on a8. If the rook takes at once, White takes your queen. So first ...Qd2+: the queen leaves the danger with check. After Kg1 you play ...Rxa8 and win a queen for free.",
  "Deine Dame ist von einem Bauern angegriffen, und dein Turm von der Dame a8. Schlägt der Turm sofort, schlägt Weiss deine Dame. Darum zuerst ...Dd2+: Die Dame verlässt die Gefahr mit Schach. Nach Kg1 spielst du ...Txa8 und gewinnst eine Dame gratis.",
  "First save your queen with check, then take.", "Rette zuerst deine Dame mit Schach, dann schlag.")
A("lpf-tac-7e8f9b",
  "The queens attack each other, and it is your turn. Qxg4+ takes the queen with check. Black can put the knight on f5 in between, but Qxf5+ takes that too. The king goes to e7, and Qf7# is mate: the rook on f8 protects your queen.",
  "Die Damen greifen sich gegenseitig an, und du bist am Zug. Dxg4+ schlägt die Dame mit Schach. Schwarz kann den Springer nach f5 dazwischenstellen, aber Dxf5+ schlägt auch ihn. Der König geht nach e7, und Df7# ist matt: Der Turm f8 deckt deine Dame.",
  "Take with check, and your opponent has no time.", "Schlag mit Schach, dann hat dein Gegner keine Zeit.")
A("lpf-tac-210251",
  "The white king on d2 has few squares. ...Qf4+ gives check, and White can only put the rook on e3 in between. ...Qxe3# takes the rook and is mate: the knight on g4 protects your queen, and the knight on d4 guards c2 and e2.",
  "Der weisse König d2 hat wenige Felder. ...Df4+ gibt Schach, und Weiss kann nur den Turm nach e3 dazwischenstellen. ...Dxe3# schlägt den Turm und ist matt: Der Springer g4 deckt deine Dame, und der Springer d4 bewacht c2 und e2.",
  "A piece in between helps only if it is protected well enough.", "Eine Figur dazwischen hilft nur, wenn sie gut genug gedeckt ist.")
A("lpf-tac-75b7b8",
  "The mate on h1 is close, but if you give check at once, the king escapes to e2. ...Rxe6! takes the bishop, and the rook now guards the whole e-file. The king has no way out. White cannot stop ...Qh1#.",
  "Das Matt auf h1 ist nah, aber gibst du sofort Schach, flieht der König nach e2. ...Txe6! schlägt den Läufer, und der Turm bewacht jetzt die ganze e-Linie. Der König hat keinen Ausweg. Weiss kann ...Dh1# nicht verhindern.",
  "First close the way out, then give mate.", "Zuerst den Fluchtweg schliessen, dann matt setzen.")
A("lpf-tac-2d3a9e",
  "...Qxc3+ takes a pawn with check. The rook on c2 and the knight protect your queen. If the king goes to d1, ...Qd2# is mate. If White puts the bishop on d2 instead, the queen takes it, and that is mate too.",
  "...Dxc3+ schlägt einen Bauern mit Schach. Der Turm c2 und der Springer decken deine Dame. Geht der König nach d1, ist ...Dd2# matt. Stellt Weiss stattdessen den Läufer nach d2, schlägt ihn die Dame, und auch das ist matt.",
  "Queen, rook and knight together: look for mate, not for pieces.", "Dame, Turm und Springer zusammen: Such das Matt, nicht Figuren.")
A("lpf-tac-ba99c7",
  "Not every mate starts with a check. ...Bxf4! takes a pawn, and now the bishop and the queen both aim at d2. White cannot protect this square. A move like Nc4 only wins time: you take the knight, and ...Qd2# comes next.",
  "Nicht jedes Matt beginnt mit einem Schach. ...Lxf4! schlägt einen Bauern, und jetzt zielen Läufer und Dame beide auf d2. Weiss kann dieses Feld nicht decken. Ein Zug wie Sc4 gewinnt nur Zeit: Du schlägst den Springer, und dann kommt ...Dd2#.",
  "A quiet move can bring the piece that is missing for mate.", "Ein ruhiger Zug kann die Figur bringen, die zum Matt fehlt.")
A("lpf-tac-91cf45",
  "The knight on f1 stops your pawn on f2. ...Kd3 goes towards e2, where your king attacks the knight. At the same time it protects d4 and keeps the white king away. ...Kf3 also goes towards e2, but then the white king comes to c4 and takes d4.",
  "Der Springer f1 stoppt deinen Bauern f2. ...Kd3 geht Richtung e2, wo dein König den Springer angreift. Gleichzeitig deckt er d4 und hält den weissen König fern. ...Kf3 geht auch Richtung e2, aber dann kommt der weisse König nach c4 und schlägt d4.",
  "Two ways to a square? Take the one that also helps your pawns.", "Zwei Wege zu einem Feld? Nimm den, der auch deinen Bauern hilft.")
A("lpf-tac-ef7706",
  "White's pawn on a5 wants to run. ...Rxg3 takes a pawn first. After a6 your rook goes back to a3, behind the pawn, and stops it there. Now White has too few pawns to win. If you only wait, White keeps all the pawns.",
  "Der weisse Bauer a5 will laufen. ...Txg3 schlägt zuerst einen Bauern. Nach a6 geht dein Turm zurück nach a3, hinter den Bauern, und stoppt ihn dort. Jetzt hat Weiss zu wenige Bauern, um zu gewinnen. Wartest du nur, behält Weiss alle Bauern.",
  "A rook stops a running pawn best from behind.", "Ein Turm stoppt einen laufenden Bauern am besten von hinten.")
A("lpf-tac-db660c",
  "The white king attacks your knight. ...Nxe5 saves it and takes a bishop. The knight will also take the pawn on c4, and your king goes to a3 for the last pawn. Then White has only a bishop left, and a bishop alone cannot give mate: draw.",
  "Der weisse König greift deinen Springer an. ...Sxe5 rettet ihn und schlägt einen Läufer. Der Springer schlägt auch noch den Bauern c4, und dein König holt sich auf a3 den letzten Bauern. Dann hat Weiss nur noch einen Läufer, und ein Läufer allein kann nicht matt setzen: remis.",
  "No pawns, only one bishop: that is not enough for mate.", "Keine Bauern, nur ein Läufer: Das reicht nicht zum Matt.")

# ================= What does your opponent want? =================
A("lp-opp-a23145",
  "White's queen wants to go to c8 or take the rook on a8. Only your bishop on f5 guards c8. So Bh3 is the real threat: it attacks the guard. ...Qb6 is the best answer. It offers a trade of queens, and without queens the attack is over.",
  "Die weisse Dame will nach c8 oder den Turm a8 schlagen. Nur dein Läufer f5 bewacht c8. Darum ist Lh3 die echte Drohung: Der Zug greift den Wächter an. ...Db6 ist die beste Antwort. Der Zug bietet einen Damentausch an, und ohne Damen ist der Angriff vorbei.",
  "Your opponent wants to attack your best guard: see it early.", "Dein Gegner will deinen besten Wächter angreifen: Sieh es früh.",
  w={"a": ("Not yet: your bishop on f5 guards c8 and takes the queen.", "Noch nicht: Dein Läufer f5 bewacht c8 und schlägt die Dame."),
     "b": ("Yes: it attacks the bishop on f5, the only guard of c8.", "Ja: Der Zug greift den Läufer f5 an, den einzigen Wächter von c8."),
     "c": ("It attacks the bishop, but the bishop simply takes the pawn: ...Bxg4.", "Es greift den Läufer an, aber der Läufer schlägt einfach den Bauern: ...Lxg4.")})
A("lp-opp-5060fd",
  "White wants to play Qf6#. The pawn on g5 protects the queen there, and your king on g6 has no free square. ...Kf7 is the best answer: the king leaves the net, guards f6 and protects the bishop on f8.",
  "Weiss will Df6# spielen. Der Bauer g5 deckt die Dame dort, und dein König g6 hat kein freies Feld. ...Kf7 ist die beste Antwort: Der König verlässt das Netz, bewacht f6 und deckt den Läufer f8.",
  "Look for mate threats first, then for lost pieces.", "Such zuerst nach Mattdrohungen, dann nach verlorenen Figuren.",
  w={"a": ("It takes a bishop, but White has something even better: mate.", "Es schlägt einen Läufer, aber Weiss hat etwas noch Besseres: Matt."),
     "b": ("Only a check: your bishop goes to g7 and stops it.", "Nur ein Schach: Dein Läufer geht nach g7 und hält es auf."),
     "c": ("Yes: this is checkmate, and the pawn on g5 protects the queen.", "Ja: Das ist Schachmatt, und der Bauer g5 deckt die Dame.")})
A("lp-opp-9b2848",
  "The pawn on g5 attacks your knight on h4. If you do nothing, Black takes it: you get a pawn back, but a knight is worth three. Nf3 brings the knight to safety, and there it protects the pawn on d4.",
  "Der Bauer g5 greift deinen Springer h4 an. Tust du nichts, schlägt Schwarz ihn: Du bekommst einen Bauern zurück, aber ein Springer ist drei wert. Sf3 bringt den Springer in Sicherheit, und dort deckt er den Bauern d4.",
  "A pawn attacks your piece: protection is not enough, it must move.", "Ein Bauer greift deine Figur an: Decken reicht nicht, sie muss weg.",
  w={"a": ("Yes: a pawn takes a knight.", "Ja: Ein Bauer schlägt einen Springer."),
     "b": ("This pawn move attacks nothing at once.", "Dieser Bauernzug greift nichts sofort an."),
     "c": ("The rook comes to a new file, but it takes nothing yet.", "Der Turm kommt auf eine neue Linie, schlägt aber noch nichts.")})
A("lpf-opp-88c2f3",
  "Your knight on g5 has no protection, and the rook on d5 attacks it along the fifth rank. ...Rxg5 would win a whole knight. Nf3 is the best answer: the knight steps back to a safe square.",
  "Dein Springer g5 ist ungedeckt, und der Turm d5 greift ihn auf der fünften Reihe an. ...Txg5 würde einen ganzen Springer gewinnen. Sf3 ist die beste Antwort: Der Springer geht auf ein sicheres Feld zurück.",
  "Rooks also attack sideways: look along the ranks.", "Türme greifen auch seitwärts an: Schau die Reihen entlang.",
  w={"a": ("It protects the rook, but it takes nothing.", "Es deckt den Turm, schlägt aber nichts."),
     "b": ("Yes: the knight on g5 has no protection.", "Ja: Der Springer g5 ist ungedeckt."),
     "c": ("The pawn starts to run, but it is still far from promotion.", "Der Bauer läuft los, ist aber noch weit von der Umwandlung entfernt.")})
A("lpf-opp-3639c0",
  "Nxf6+ takes your knight with check, and from f6 the knight also attacks your rook on g4: a fork. ...Rf4 is the best answer. The rook leaves the danger and attacks the white queen. After Nxf4 exf4 the dangerous knight is gone.",
  "Sxf6+ schlägt deinen Springer mit Schach, und von f6 greift der Springer auch deinen Turm g4 an: eine Gabel. ...Tf4 ist die beste Antwort. Der Turm verlässt die Gefahr und greift die weisse Dame an. Nach Sxf4 exf4 ist der gefährliche Springer weg.",
  "A knight near your king: look for its next fork.", "Ein Springer nahe beim König: Such seine nächste Gabel.",
  w={"a": ("A check, but your queen goes to e6 and stops it.", "Ein Schach, aber deine Dame geht nach e6 und hält es auf."),
     "b": ("The queen takes the rook, but your knight on f6 takes the queen.", "Die Dame schlägt den Turm, aber dein Springer f6 schlägt die Dame."),
     "c": ("Yes: check to the king and an attack on the rook at the same time.", "Ja: Schach dem König und gleichzeitig ein Angriff auf den Turm.")})
A("lpf-opp-4e015e",
  "...Nxd4 takes a pawn in the centre and attacks your bishop on b3. The knight can then jump to e2 with check, and your queen on d2 is in danger. g4! is the best answer: the pawn attacks the knight on f5 and the bishop on h5 at the same time.",
  "...Sxd4 schlägt einen Bauern im Zentrum und greift deinen Läufer b3 an. Der Springer kann dann mit Schach nach e2 springen, und deine Dame d2 ist in Gefahr. g4! ist die beste Antwort: Der Bauer greift den Springer f5 und den Läufer h5 gleichzeitig an.",
  "Answer a threat with a bigger threat, if you have one.", "Beantworte eine Drohung mit einer grösseren Drohung, wenn du eine hast.",
  w={"a": ("Yes: the knight takes a pawn and jumps into the centre.", "Ja: Der Springer schlägt einen Bauern und springt ins Zentrum."),
     "b": ("The rooks work together on the f-file, but nothing is lost yet.", "Die Türme arbeiten auf der f-Linie zusammen, aber noch geht nichts verloren."),
     "c": ("The bishop protects e6. That is defence, not a threat.", "Der Läufer deckt e6. Das ist Verteidigung, keine Drohung.")})
A("lpf-opp-b34108",
  "Your queen on c5 and your rook on b6 stand on the same diagonal. Be3 would attack the queen, and when she leaves, the rook behind her is lost. ...Qb5 solves it: the queen leaves this line and protects the rook.",
  "Deine Dame c5 und dein Turm b6 stehen auf derselben Diagonale. Le3 würde die Dame angreifen, und geht sie weg, ist der Turm dahinter verloren. ...Db5 löst das: Die Dame verlässt diese Linie und deckt den Turm.",
  "Do not put queen and rook on one line of an enemy bishop.", "Stell Dame und Turm nicht auf eine Linie des gegnerischen Läufers.",
  w={"a": ("The pawn on f7 or the rook on b6 takes the queen.", "Der Bauer f7 oder der Turm b6 schlägt die Dame."),
     "b": ("Your queen simply takes the rook: ...Qxa5.", "Deine Dame schlägt einfach den Turm: ...Dxa5."),
     "c": ("Yes: it attacks the queen, and the rook stands behind her.", "Ja: Der Zug greift die Dame an, und der Turm steht hinter ihr.")})
A("lpf-opp-75e02e",
  "The white pawn on e5 attacks your knight on f6. If you do nothing, it takes the knight. ...Nd7 brings the knight to safety, and from there it attacks the pawn on e5.",
  "Der weisse Bauer e5 greift deinen Springer f6 an. Tust du nichts, schlägt er den Springer. ...Sd7 bringt den Springer in Sicherheit, und von dort greift er den Bauern e5 an.",
  "After every pawn move look at what the pawn attacks.", "Schau nach jedem Bauernzug, was der Bauer angreift.",
  w={"a": ("White starts an attack, but that takes several moves.", "Weiss beginnt einen Angriff, aber das braucht mehrere Züge."),
     "b": ("A quiet developing move. It attacks nothing at once.", "Ein ruhiger Entwicklungszug. Er greift nichts sofort an."),
     "c": ("Yes: a pawn takes your knight.", "Ja: Ein Bauer schlägt deinen Springer.")})
A("lpf-opp-ed0382",
  "Nxf6 takes a pawn and attacks your rook. If ...Kxf6, your knight on e5 is stuck, because the king stands behind it. Then the pawn goes to d7 and attacks the rook as well. ...Qe2 is the best answer: the queen attacks the rook on d1 and the knight on e4.",
  "Sxf6 schlägt einen Bauern und greift deinen Turm an. Nach ...Kxf6 steckt dein Springer e5 fest, weil der König hinter ihm steht. Dann geht der Bauer nach d7 und greift auch noch den Turm an. ...De2 ist die beste Antwort: Die Dame greift den Turm d1 und den Springer e4 an.",
  "Look one move further: what comes after you take back?", "Schau einen Zug weiter: Was kommt, nachdem du zurückgeschlagen hast?",
  w={"a": ("The rook or the pawn takes the queen back.", "Der Turm oder der Bauer schlägt die Dame zurück."),
     "b": ("A quiet queen move on the same diagonal. Nothing is taken.", "Ein ruhiger Damenzug auf derselben Diagonale. Nichts wird geschlagen."),
     "c": ("Yes: the knight opens the queen's line and attacks the rook.", "Ja: Der Springer öffnet die Linie der Dame und greift den Turm an.")})
A("lpf-opp-2a8253",
  "White threatens Qf6#. The rook on f1 protects the queen on that square, and your king on e6 cannot escape. ...Qe7 stops it: your queen guards f6 and offers a trade of queens.",
  "Weiss droht Df6#. Der Turm f1 deckt die Dame auf diesem Feld, und dein König e6 kann nicht fliehen. ...De7 stoppt das: Deine Dame bewacht f6 und bietet einen Damentausch an.",
  "Queen and rook on one line near your king: be careful.", "Dame und Turm auf einer Linie nahe beim König: Sei vorsichtig.",
  w={"a": ("Yes: checkmate. The rook on f1 protects the queen.", "Ja: Schachmatt. Der Turm f1 deckt die Dame."),
     "b": ("A pawn move. It takes nothing and gives no check.", "Ein Bauernzug. Er schlägt nichts und gibt kein Schach."),
     "c": ("A quiet rook move on the same file.", "Ein ruhiger Turmzug auf derselben Linie.")})
A("lpf-opp-470b21",
  "The pawn on e5 attacks your knight on d4. After ...exd4 White gets a pawn back, but a knight is worth much more. Nb3 brings the knight to a safe square. Nf3 is a good answer too.",
  "Der Bauer e5 greift deinen Springer d4 an. Nach ...exd4 bekommt Weiss einen Bauern zurück, aber ein Springer ist viel mehr wert. Sb3 bringt den Springer auf ein sicheres Feld. Auch Sf3 ist eine gute Antwort.",
  "A pawn that steps forward often attacks something.", "Ein Bauer, der vorrückt, greift oft etwas an.",
  w={"a": ("Black develops a bishop. That is useful, but no threat.", "Schwarz entwickelt einen Läufer. Das ist nützlich, aber keine Drohung."),
     "b": ("A good centre move for later. First Black can take the knight.", "Ein guter Zentrumszug für später. Zuerst kann Schwarz den Springer schlagen."),
     "c": ("Yes: the pawn takes your knight.", "Ja: Der Bauer schlägt deinen Springer.")})
A("lpf-opp-dd6094",
  "White wants to play a5. The pawn would attack your bishop on b6, and the bishop has no good square to go to. ...a5! stops it: your pawn takes this square first and attacks the pawn on b4.",
  "Weiss will a5 spielen. Der Bauer würde deinen Läufer b6 angreifen, und der Läufer hat kein gutes Feld, auf das er gehen kann. ...a5! stoppt das: Dein Bauer nimmt dieses Feld zuerst und greift den Bauern b4 an.",
  "Give your bishop a way out before the pawns come.", "Gib deinem Läufer einen Ausweg, bevor die Bauern kommen.",
  w={"a": ("White makes the king safe. That does not attack you.", "Weiss bringt den König in Sicherheit. Das greift dich nicht an."),
     "b": ("White develops a knight. Nothing is attacked.", "Weiss entwickelt einen Springer. Nichts wird angegriffen."),
     "c": ("Yes: the pawn traps your bishop on b6.", "Ja: Der Bauer fängt deinen Läufer b6.")})
A("lpf-opp-c88c55",
  "The pawn on h3 attacks your bishop on g4. White wants to take it. ...Be6 saves the bishop and protects the pawn on d5, which the queen and the knight attack. One move, two jobs.",
  "Der Bauer h3 greift deinen Läufer g4 an. Weiss will ihn schlagen. ...Le6 rettet den Läufer und deckt den Bauern d5, den Dame und Springer angreifen. Ein Zug, zwei Aufgaben.",
  "When you must move a piece, let it protect something.", "Musst du eine Figur ziehen, lass sie etwas decken.",
  w={"a": ("White develops a knight. That is not a threat.", "Weiss entwickelt einen Springer. Das ist keine Drohung."),
     "b": ("Yes: the pawn takes your bishop.", "Ja: Der Bauer schlägt deinen Läufer."),
     "c": ("White develops a bishop. Yours on g4 is in danger already now.", "Weiss entwickelt einen Läufer. Deiner auf g4 ist schon jetzt in Gefahr.")})
A("lpf-opp-6a2270",
  "The pawn on d4 attacks two things: your bishop on c5 and your pawn on e5. The bishop is worth more, so dxc5 is the real threat. ...Ba7 saves it. The bishop stays on its long diagonal and still looks at d4.",
  "Der Bauer d4 greift zwei Dinge an: deinen Läufer c5 und deinen Bauern e5. Der Läufer ist mehr wert, darum ist dxc5 die echte Drohung. ...La7 rettet ihn. Der Läufer bleibt auf seiner langen Diagonale und schaut weiter auf d4.",
  "Two things attacked? Save the one that is worth more.", "Zwei Dinge angegriffen? Rette das, was mehr wert ist.",
  w={"a": ("Yes: a pawn takes a bishop.", "Ja: Ein Bauer schlägt einen Läufer."),
     "b": ("That takes only a pawn, and Black takes back.", "Das schlägt nur einen Bauern, und Schwarz schlägt zurück."),
     "c": ("Here White gives a knight for a pawn. That helps you.", "Hier gibt Weiss einen Springer für einen Bauern. Das hilft dir.")})
A("lpf-opp-690ae5",
  "The pawn on b5 attacks your bishop on a4, and ...bxa4 would win it. Bc2 is a good answer: the bishop is safe and offers a trade with the strong black bishop on f5.",
  "Der Bauer b5 greift deinen Läufer a4 an, und ...bxa4 würde ihn gewinnen. Lc2 ist eine gute Antwort: Der Läufer ist sicher und bietet einen Tausch mit dem starken schwarzen Läufer f5 an.",
  "Attacked? Find a safe square where the piece also does something.", "Angegriffen? Such ein sicheres Feld, auf dem die Figur auch etwas tut.",
  w={"a": ("Black develops a knight. Nothing is taken.", "Schwarz entwickelt einen Springer. Nichts wird geschlagen."),
     "b": ("The queen protects c5. That is not a threat.", "Die Dame deckt c5. Das ist keine Drohung."),
     "c": ("Yes: the pawn takes your bishop.", "Ja: Der Bauer schlägt deinen Läufer.")})
A("lpf-opp-68a511",
  "Black's pawn on b5 attacks your bishop on c4. If you develop another piece now, ...bxc4 takes the bishop. Bd3 is a good answer: from there the bishop looks at Black's kingside and helps you to play e4 later.",
  "Der schwarze Bauer b5 greift deinen Läufer c4 an. Entwickelst du jetzt eine andere Figur, schlägt ...bxc4 den Läufer. Ld3 ist eine gute Antwort: Von dort schaut der Läufer zum schwarzen Königsflügel und hilft dir, später e4 zu spielen.",
  "First save the attacked piece, then go on developing.", "Rette zuerst die angegriffene Figur, dann entwickle weiter.",
  w={"a": ("Black develops a knight. That is no danger for you.", "Schwarz entwickelt einen Springer. Das ist keine Gefahr für dich."),
     "b": ("Black develops a bishop. That is no danger yet.", "Schwarz entwickelt einen Läufer. Das ist noch keine Gefahr."),
     "c": ("Yes: the pawn takes your bishop.", "Ja: Der Bauer schlägt deinen Läufer.")})
A("lpf-opp-232afb",
  "White's pawn on e5 attacks your knight on f6. ...Ne4 is a good answer: the knight jumps forward into the centre, and the pawn on d5 protects it there. ...Nd7 is safe too.",
  "Der weisse Bauer e5 greift deinen Springer f6 an. ...Se4 ist eine gute Antwort: Der Springer springt nach vorne ins Zentrum, und der Bauer d5 deckt ihn dort. Auch ...Sd7 ist sicher.",
  "An attacked knight may also jump forward.", "Ein angegriffener Springer darf auch nach vorne springen.",
  w={"a": ("White develops a knight. You lose nothing.", "Weiss entwickelt einen Springer. Du verlierst nichts."),
     "b": ("White develops the other way. You lose nothing here either.", "Weiss entwickelt auf einem anderen Weg. Auch hier verlierst du nichts."),
     "c": ("Yes: the pawn takes your knight.", "Ja: Der Bauer schlägt deinen Springer.")})
A("lpf-opp-9d1a40",
  "The bishops on e7 and g5 stand on the same diagonal. Yours has no protection, so ...Bxg5 would win it. h4! protects the bishop with a pawn. If Black takes now, hxg5 opens the h-file for your rook.",
  "Die Läufer e7 und g5 stehen auf derselben Diagonale. Deiner ist ungedeckt, darum würde ...Lxg5 ihn gewinnen. h4! deckt den Läufer mit einem Bauern. Schlägt Schwarz jetzt, öffnet hxg5 die h-Linie für deinen Turm.",
  "Two bishops look at each other: check if yours is protected.", "Zwei Läufer schauen sich an: Prüfe, ob deiner gedeckt ist.",
  w={"a": ("A small pawn move. It attacks nothing.", "Ein kleiner Bauernzug. Er greift nichts an."),
     "b": ("Black makes the king safe. That does not hurt you.", "Schwarz bringt den König in Sicherheit. Das schadet dir nicht."),
     "c": ("Yes: no white piece protects the bishop on g5.", "Ja: Keine weisse Figur deckt den Läufer g5.")})
A("lpf-opp-668e26",
  "Two black pieces attack your knight on c3: the knight and the queen. ...Nxc3 wins it, because after bxc3 Qxc3+ the queen attacks your king and your rook on a1 at once. Rd1 is the best answer: the rook leaves the corner, and it can later go to d2 to stop the check.",
  "Zwei schwarze Figuren greifen deinen Springer c3 an: der Springer und die Dame. ...Sxc3 gewinnt ihn, denn nach bxc3 Dxc3+ greift die Dame gleichzeitig deinen König und deinen Turm a1 an. Td1 ist die beste Antwort: Der Turm verlässt die Ecke und kann später auf d2 das Schach aufhalten.",
  "Can you really take back? Look for the check that comes after.", "Kannst du wirklich zurückschlagen? Such das Schach, das danach kommt.",
  w={"a": ("Yes: the knight takes, and the queen helps with a check on c3.", "Ja: Der Springer schlägt, und die Dame hilft mit einem Schach auf c3."),
     "b": ("Black develops a bishop. The danger is on c3.", "Schwarz entwickelt einen Läufer. Die Gefahr ist auf c3."),
     "c": ("Black develops a knight. The danger is on c3.", "Schwarz entwickelt einen Springer. Die Gefahr ist auf c3.")})
A("lpf-opp-1f2de9",
  "The pawn on e5 can take two things: your knight on f6 or your pawn on d6. The knight is worth more, so exf6 is the real threat. ...Nd5 saves the knight and attacks the bishop on f4.",
  "Der Bauer e5 kann zwei Dinge schlagen: deinen Springer f6 oder deinen Bauern d6. Der Springer ist mehr wert, darum ist exf6 die echte Drohung. ...Sd5 rettet den Springer und greift den Läufer f4 an.",
  "Move an attacked piece to a square where it attacks something.", "Zieh eine angegriffene Figur auf ein Feld, wo sie selbst etwas angreift.",
  w={"a": ("That takes only a pawn. The knight is worth more.", "Das schlägt nur einen Bauern. Der Springer ist mehr wert."),
     "b": ("Yes: the pawn takes your knight.", "Ja: Der Bauer schlägt deinen Springer."),
     "c": ("White develops a knight. Nothing is taken.", "Weiss entwickelt einen Springer. Nichts wird geschlagen.")})
A("lpf-opp-e2b234",
  "The white pawn on d5 attacks your knight on c6. ...Ne7 is a good answer: the knight is safe, and now two knights attack the pawn on d5. The pawn that attacked you becomes a target.",
  "Der weisse Bauer d5 greift deinen Springer c6 an. ...Se7 ist eine gute Antwort: Der Springer ist sicher, und jetzt greifen zwei Springer den Bauern d5 an. Der Bauer, der dich angriff, wird selbst zum Ziel.",
  "A pawn that runs forward can become weak.", "Ein Bauer, der weit vorrückt, kann schwach werden.",
  w={"a": ("Yes: the pawn takes your knight.", "Ja: Der Bauer schlägt deinen Springer."),
     "b": ("The knight goes to a new square, but takes nothing.", "Der Springer geht auf ein neues Feld, schlägt aber nichts."),
     "c": ("A quiet pawn move. It attacks nothing.", "Ein ruhiger Bauernzug. Er greift nichts an.")})
A("lpf-opp-6041cc",
  "The pawn on h6 attacks your bishop on g5. After ...hxg5 Nxg5 you have only a pawn for the bishop. Bh4 is the best answer: the bishop is safe and still pins the knight on f6. If that knight moves, you can take the black queen behind it.",
  "Der Bauer h6 greift deinen Läufer g5 an. Nach ...hxg5 Sxg5 hast du nur einen Bauern für den Läufer. Lh4 ist die beste Antwort: Der Läufer ist sicher und fesselt weiter den Springer f6. Zieht dieser Springer, kannst du die schwarze Dame dahinter schlagen.",
  "Step back, but stay on the good diagonal.", "Geh zurück, aber bleib auf der guten Diagonale.",
  w={"a": ("The rook moves behind the pawns. That takes nothing yet.", "Der Turm geht hinter die Bauern. Das schlägt noch nichts."),
     "b": ("Only a trade: you take back on e3.", "Nur ein Tausch: Du schlägst auf e3 zurück."),
     "c": ("Yes: the pawn takes your bishop.", "Ja: Der Bauer schlägt deinen Läufer.")})
A("lpf-opp-ce2533",
  "White attacks a lot: your queen on f2, your rook on d7 and your bishop on c5. The biggest loss would be the queen, so Rxf2 is the main threat. ...Qd4 is the best answer. She leaves the danger, protects the bishop and offers a trade of queens.",
  "Weiss greift viel an: deine Dame f2, deinen Turm d7 und deinen Läufer c5. Am schlimmsten wäre der Verlust der Dame, darum ist Txf2 die Hauptdrohung. ...Dd4 ist die beste Antwort. Die Dame verlässt die Gefahr, deckt den Läufer und bietet einen Damentausch an.",
  "Many threats? Start with the biggest one.", "Viele Drohungen? Beginne mit der grössten.",
  w={"a": ("Yes: the rook takes your queen.", "Ja: Der Turm schlägt deine Dame."),
     "b": ("A strong check, but a queen is worth more than a rook.", "Ein starkes Schach, aber eine Dame ist mehr wert als ein Turm."),
     "c": ("White develops a knight. The queen on f2 is the real problem.", "Weiss entwickelt einen Springer. Die Dame f2 ist das echte Problem.")})
A("lpf-opp-12dd57",
  "The pawn on d5 attacks your bishop on e4. ...dxe4 would win it and attack your knight on f3 as well. Bd3 saves the bishop. Black can then take a pawn on d4 or f4, but a pawn is worth less than a bishop.",
  "Der Bauer d5 greift deinen Läufer e4 an. ...dxe4 würde ihn gewinnen und auch noch deinen Springer f3 angreifen. Ld3 rettet den Läufer. Schwarz kann dann einen Bauern auf d4 oder f4 schlagen, aber ein Bauer ist weniger wert als ein Läufer.",
  "Compare all threats: a piece counts more than a pawn.", "Vergleiche alle Drohungen: Eine Figur zählt mehr als ein Bauer.",
  w={"a": ("That takes only a pawn.", "Das schlägt nur einen Bauern."),
     "b": ("That also takes only a pawn.", "Auch das schlägt nur einen Bauern."),
     "c": ("Yes: the pawn takes your bishop.", "Ja: Der Bauer schlägt deinen Läufer.")})
A("lpf-opp-60f775",
  "The rook on a2 attacks your bishop on a6, and nobody protects it. Bc4! turns the game around: the bishop is safe and attacks the rook. After ...Nxc4 you take back, and only the rooks and pawns are left.",
  "Der Turm a2 greift deinen Läufer a6 an, und niemand deckt ihn. Lc4! dreht das Spiel um: Der Läufer ist sicher und greift den Turm an. Nach ...Sxc4 schlägst du zurück, und nur Türme und Bauern bleiben übrig.",
  "The best escape attacks the attacker.", "Die beste Flucht greift den Angreifer an.",
  w={"a": ("Yes: the bishop on a6 has no protection.", "Ja: Der Läufer a6 ist ungedeckt."),
     "b": ("Only a pawn trade: you take back on g4.", "Nur ein Bauerntausch: Du schlägst auf g4 zurück."),
     "c": ("A pawn move. The bishop on a6 is in much more danger.", "Ein Bauernzug. Der Läufer a6 ist in viel grösserer Gefahr.")})
A("lpf-opp-4782c7",
  "The rook on c4 attacks your pawn on f4. After ...Rxf4 it can also go to h4 and stop your best pawn. h6! is the best answer. The pawn attacks the knight on g7 and is only two steps from promotion.",
  "Der Turm c4 greift deinen Bauern f4 an. Nach ...Txf4 kann er auch nach h4 gehen und deinen besten Bauern stoppen. h6! ist die beste Antwort. Der Bauer greift den Springer g7 an und ist nur zwei Schritte von der Umwandlung entfernt.",
  "Your passed pawn is your best answer: push it with a threat.", "Dein Freibauer ist deine beste Antwort: Zieh ihn mit einer Drohung vor.",
  w={"a": ("Your pawn on c3 takes the rook.", "Dein Bauer c3 schlägt den Turm."),
     "b": ("Yes: the rook takes a pawn and then stops the h-pawn.", "Ja: Der Turm schlägt einen Bauern und stoppt danach den h-Bauern."),
     "c": ("The knight only moves away. That is no threat.", "Der Springer geht nur weg. Das ist keine Drohung.")})
A("lpf-opp-367e60",
  "The bishop on d2 attacks your rook on f4. ...Bxf4 would win it. Rg4 is the best answer: the rook is safe, protects the pawn on g5 and offers a trade of rooks.",
  "Der Läufer d2 greift deinen Turm f4 an. ...Lxf4 würde ihn gewinnen. Tg4 ist die beste Antwort: Der Turm ist sicher, deckt den Bauern g5 und bietet einen Turmtausch an.",
  "Save the rook and protect the pawn with one move.", "Rette den Turm und decke den Bauern mit einem Zug.",
  w={"a": ("Yes: the bishop takes your rook.", "Ja: Der Läufer schlägt deinen Turm."),
     "b": ("The rook attacks a pawn. Your rook on f4 is worth more.", "Der Turm greift einen Bauern an. Dein Turm f4 ist mehr wert."),
     "c": ("The bishop only changes its square. It could take the rook at once.", "Der Läufer wechselt nur das Feld. Er könnte den Turm sofort schlagen.")})
A("lpf-opp-b6850a",
  "In this ending the black king wants to go to c5 and help its pawns. Together they are very strong. White must be fast: Ke6 helps your own pawn on f6 to run. If both sides have a running pawn, every move counts.",
  "In diesem Endspiel will der schwarze König nach c5 und seinen Bauern helfen. Zusammen sind sie sehr stark. Weiss muss schnell sein: Ke6 hilft deinem eigenen Bauern f6 beim Laufen. Haben beide Seiten einen laufenden Bauern, zählt jeder Zug.",
  "In the endgame a quiet king move can be the real threat.", "Im Endspiel kann ein ruhiger Königszug die echte Drohung sein.",
  w={"a": ("Only a check. Your king steps away, and the pawn on f6 can run.", "Nur ein Schach. Dein König geht weg, und der Bauer f6 kann laufen."),
     "b": ("Yes: king and pawns now walk together.", "Ja: König und Bauern laufen jetzt zusammen."),
     "c": ("The rook takes a pawn, but your king takes the rook.", "Der Turm schlägt einen Bauern, aber dein König schlägt den Turm.")})
A("lpf-opp-3a6db7",
  "The rooks on a2 and c2 attack each other, and nobody protects yours. Rxa2 would win it. Do not trade: after ...Rxc2+ Kxc2 nobody can stop the pawn on h6. ...Ra3 is the best answer. The rook is safe and can go to h3, behind this pawn.",
  "Die Türme a2 und c2 greifen sich gegenseitig an, und niemand deckt deinen. Txa2 würde ihn gewinnen. Tausche nicht: Nach ...Txc2+ Kxc2 kann niemand den Bauern h6 stoppen. ...Ta3 ist die beste Antwort. Der Turm ist sicher und kann nach h3, hinter diesen Bauern.",
  "Before you trade, ask who stops the pawns afterwards.", "Frag vor einem Tausch, wer danach die Bauern stoppt.",
  w={"a": ("The king only protects its rook. Nothing is taken.", "Der König deckt nur seinen Turm. Nichts wird geschlagen."),
     "b": ("The pawn is dangerous, but first White can win a whole rook.", "Der Bauer ist gefährlich, aber zuerst kann Weiss einen ganzen Turm gewinnen."),
     "c": ("Yes: your rook on a2 has no protection.", "Ja: Dein Turm a2 ist ungedeckt.")})
A("lpf-opp-506588",
  "Two black pieces attack your bishop on f1: the rook and the knight. Only your king protects it. ...Rxf1+ wins it with check. Kf2 is the best answer. The king attacks the knight, so Black must hurry, and your pawn on b5 gets time to run.",
  "Zwei schwarze Figuren greifen deinen Läufer f1 an: der Turm und der Springer. Nur dein König deckt ihn. ...Txf1+ gewinnt ihn mit Schach. Kf2 ist die beste Antwort. Der König greift den Springer an, darum muss Schwarz sich beeilen, und dein Bauer b5 bekommt Zeit zum Laufen.",
  "Count: two attackers and one protector are not enough.", "Zähle: Zwei Angreifer und ein Beschützer, das reicht nicht.",
  w={"a": ("A quiet king move. It attacks nothing.", "Ein ruhiger Königszug. Er greift nichts an."),
     "b": ("This takes the bishop too, but without check. You get time to push your pawn.", "Auch das schlägt den Läufer, aber ohne Schach. Du bekommst Zeit, deinen Bauern vorzuziehen."),
     "c": ("Yes: the rook takes with check, and the knight protects it.", "Ja: Der Turm schlägt mit Schach, und der Springer deckt ihn.")})

import c_lang_auto2  # noqa: E402,F401 (adds the other exercises to AUTO)
