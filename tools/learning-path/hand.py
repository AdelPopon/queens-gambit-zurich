"""Hand-written Learning Path exercises: moments from real games (19th and early
20th century, public domain) and "compare two positions". Moves are checked
with python-chess here and with Stockfish by verify_new.py."""
import chess


def T(en, de):
    return {"en": en, "de": de}


def Q(en, de, aen=None, ade=None):
    q = {"q": T(en, de)}
    if aen: q["a"] = T(aen, ade)
    return q


def H(en, de, sq=None, ar=None):
    h = {"text": T(en, de)}
    if sq: h["squares"] = sq.split()
    if ar: h["arrows"] = ar.split()
    return h


def uci(san_moves, board=None):
    b = board.copy() if board else chess.Board()
    out = []
    for t in san_moves.split():
        if t[0].isdigit():
            t = t.split(".")[-1]
            if not t: continue
        m = b.parse_san(t); out.append(m.uci()); b.push(m)
    return out


def game(id_, track, topic, level, skill, moves_to, rest, white, black, year, event, title, task, answer, expl, qs, hs, take, sol_len=1, activity="game", **kw):
    line = uci(moves_to)
    b = chess.Board()
    for u in line: b.push_uci(u)
    cont = uci(rest, b)
    p = {"id": id_, "track": track, "topic": topic, "level": level, "activity": activity, "skill": skill, "line": line,
         "game": {"white": white, "black": black, "year": year, "event": event}, "title": title, "task": task,
         "questions": qs, "hints": hs, "answer": answer, "explanation": expl, "takeaway": take, "continuation": cont}
    wb = kw.pop("whyBest", None)
    if wb:
        p["answer"] = dict(answer, whyBest=wb)
    p.update({k: v for k, v in kw.items() if v is not None})
    return p


def move(*lines, mate=False):
    a = {"type": "move", "lines": [l if isinstance(l, list) else l.split() for l in lines]}
    if mate: a["mate"] = True
    return a


OPERA = "1.e4 e5 2.Nf3 d6 3.d4 Bg4 4.dxe5 Bxf3 5.Qxf3 dxe5 6.Bc4 Nf6"
EVER = "1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.b4 Bxb4 5.c3 Ba5 6.d4 exd4 7.O-O d3 8.Qb3 Qf6 9.e5 Qg6 10.Re1 Nge7 11.Ba3 b5 12.Qxb5 Rb8 13.Qa4 Bb6 14.Nbd2 Bb7 15.Ne4 Qf5 16.Bxd3 Qh5 17.Nf6+ gxf6 18.exf6 Rg8"
RETI = "1.e4 c6 2.d4 d5 3.Nc3 dxe4 4.Nxe4 Nf6 5.Qd3 e5 6.dxe5 Qa5+ 7.Bd2 Qxe5 8.O-O-O Nxe4"
ELASKER = "1.d4 e6 2.Nf3 f5 3.Nc3 Nf6 4.Bg5 Be7 5.Bxf6 Bxf6 6.e4 fxe4 7.Nxe4 b6 8.Ne5 O-O 9.Bd3 Bb7 10.Qh5 Qe7"
ROTLEWI = "1.d4 d5 2.Nf3 e6 3.e3 c5 4.c4 Nc6 5.Nc3 Nf6 6.dxc5 Bxc5 7.a3 a6 8.b4 Bd6 9.Bb2 O-O 10.Qd2 Qe7 11.Bd3 dxc4 12.Bxc4 b5 13.Bd3 Rd8 14.Qe2 Bb7 15.O-O Ne5 16.Nxe5 Bxe5 17.f4 Bc7 18.e4 Rac8 19.e5 Bb6+ 20.Kh1 Ng4 21.Be4 Qh4 22.g3"
LASKER = "1.f4 d5 2.e3 Nf6 3.b3 e6 4.Bb2 Be7 5.Bd3 b6 6.Nc3 Bb7 7.Nf3 Nbd7 8.O-O O-O 9.Ne2 c5 10.Ng3 Qc7 11.Ne5 Nxe5 12.Bxe5 Qc6 13.Qe2 a6 14.Nh5 Nxh5"

GAMES = [
    game("lp-game-opera-lead", "principles", "development", 3, "positional", OPERA, "7.Qb3 Qe7 8.Nc3 c6 9.Bg5 b5 10.Nxb5 cxb5 11.Bxb5+ Nbd7 12.O-O-O Rd8 13.Rxd7 Rxd7 14.Rd1 Qe6 15.Bxd7+ Nxd7 16.Qb8+ Nxb8 17.Rd8#",
         "Paul Morphy", "Duke of Brunswick and Count Isouard", 1858, "Paris",
         T("Two weak points at once", "Zwei Schwächen auf einmal"),
         T("White is ahead in development. Which move attacks two weak points of Black's position at the same time?",
           "Weiss ist in der Entwicklung voraus. Welcher Zug greift zwei Schwächen der schwarzen Stellung gleichzeitig an?"),
         move("f3b3"),
         T("7.Qb3! hits f7 (together with the bishop on c4) and b7, which is unprotected since the bishop left c8. Black cannot cover both comfortably and falls further behind in development. Morphy kept bringing pieces into play with tempo, opened lines with a sacrifice and finished with a famous mate.",
           "7.Db3! greift f7 (zusammen mit dem Läufer c4) und b7 an, der ungedeckt ist, seit der Läufer c8 verlassen hat. Schwarz kann nicht bequem beides decken und fällt in der Entwicklung weiter zurück. Morphy brachte weiter Figuren mit Tempo ins Spiel, öffnete Linien mit einem Opfer und beendete die Partie mit einem berühmten Matt."),
         [Q("Which black squares or pawns are not protected well?", "Welche schwarzen Felder oder Bauern sind schlecht gedeckt?", "f7 and b7.", "f7 und b7."),
          Q("Which white piece can reach both?", "Welche weisse Figur kann beide erreichen?", "The queen.", "Die Dame.")],
         [H("Look for a queen move on the same diagonal as the bishop.", "Suche einen Damenzug auf derselben Diagonale wie der Läufer.", "f7 b7")],
         T("When you lead in development, create threats that keep the opponent busy.", "Wenn du in der Entwicklung führst, schaffe Drohungen, die den Gegner beschäftigen.")),
    game("lp-game-opera-open", "principles", "sacrifice", 4, "strategic", OPERA + " 7.Qb3 Qe7 8.Nc3 c6 9.Bg5 b5", "10.Nxb5 cxb5 11.Bxb5+ Nbd7 12.O-O-O Rd8 13.Rxd7 Rxd7 14.Rd1 Qe6 15.Bxd7+ Nxd7 16.Qb8+ Nxb8 17.Rd8#",
         "Paul Morphy", "Duke of Brunswick and Count Isouard", 1858, "Paris",
         T("Open the lines now?", "Jetzt die Linien öffnen?"),
         T("Black's king is still in the centre and two black pieces are not developed. Should White retreat the bishop, or open the position at once?",
           "Der schwarze König steht noch im Zentrum, und zwei schwarze Figuren sind nicht entwickelt. Soll Weiss den Läufer zurückziehen oder die Stellung sofort öffnen?"),
         move("c3b5"),
         T("10.Nxb5! gives a piece to open the lines towards Black's king while Black's rook on h8 and bishop on f8 are still asleep. In the game Black took, and after 11.Bxb5+ and 12.O-O-O every white piece joined the attack. The sacrifice works because of the lead in development, not because of a forced line you must see to the end.",
           "10.Sxb5! gibt eine Figur, um die Linien zum schwarzen König zu öffnen, solange der Turm h8 und der Läufer f8 noch schlafen. In der Partie nahm Schwarz, und nach 11.Lxb5+ und 12.O-O-O griffen alle weissen Figuren an. Das Opfer funktioniert wegen des Entwicklungsvorsprungs, nicht wegen einer erzwungenen Variante, die man bis zum Ende sehen muss."),
         [Q("How many pieces has each side developed?", "Wie viele Figuren hat jede Seite entwickelt?", "White almost all of them, Black only two.", "Weiss fast alle, Schwarz nur zwei."),
          Q("What happens to the lead if White retreats the bishop?", "Was passiert mit dem Vorsprung, wenn Weiss den Läufer zurückzieht?", "Black gets time to castle and catch up.", "Schwarz bekommt Zeit, zu rochieren und aufzuholen.")],
         [H("A lead in development is temporary: use it with a sacrifice that opens lines.", "Ein Entwicklungsvorsprung ist vorübergehend: Nutze ihn mit einem Opfer, das Linien öffnet.", "b5")],
         T("A lead in development is temporary: open lines before the opponent catches up.", "Ein Entwicklungsvorsprung ist vorübergehend: Öffne Linien, bevor der Gegner aufholt."),
         whyBest=None),
    game("lp-game-evergreen-threat", "tactics", "defence", 4, "defensive", EVER, "19.Rad1 Qxf3 20.Rxe7+ Nxe7 21.Qxd7+ Kxd7 22.Bf5+ Ke8 23.Bd7+ Kf8 24.Bxe7#",
         "Adolf Anderssen", "Jean Dufresne", 1852, "Berlin",
         T("What is Black threatening?", "Was droht Schwarz?"),
         T("Black has just put a rook on the open g-file. Before you attack: what does Black threaten?",
           "Schwarz hat gerade einen Turm auf die offene g-Linie gestellt. Bevor du angreifst: Was droht Schwarz?"),
         {"type": "choice", "options": [
             {"id": "a", "label": T("...Qxf3, attacking g2 with queen and rook", "...Dxf3, Angriff auf g2 mit Dame und Turm"), "ok": True,
              "why": T("Yes: after ...Qxf3 Black threatens ...Qxg2# because the rook on g8 supports the queen.", "Ja: Nach ...Dxf3 droht ...Dxg2#, weil der Turm g8 die Dame unterstützt.")},
             {"id": "b", "label": T("...Rxg2+, sacrificing the rook at once", "...Txg2+, sofort den Turm opfern"), "ok": False,
              "why": T("Possible, but after Kxg2 Black has no follow-up: the real danger comes after the queen takes on f3.", "Möglich, aber nach Kxg2 hat Schwarz keine Fortsetzung: Die echte Gefahr kommt, nachdem die Dame auf f3 schlägt.")},
             {"id": "c", "label": T("...Bxf2+, winning a pawn with check", "...Lxf2+, Bauerngewinn mit Schach"), "ok": False,
              "why": T("That only wins a pawn and opens Black's own position. It is not the main threat.", "Das gewinnt nur einen Bauern und öffnet die eigene Stellung. Es ist nicht die Hauptdrohung.")}]},
         T("Black threatens ...Qxf3 with mate on g2. Anderssen played 19.Rad1!!, ignoring the threat because his own attack was faster: after 19...Qxf3 20.Rxe7+ Nxe7 21.Qxd7+!! Kxd7 22.Bf5+ Ke8 23.Bd7+ Kf8 24.Bxe7# White mated first. Knowing the opponent's threat exactly is what allows you to judge whether you may ignore it.",
           "Schwarz droht ...Dxf3 mit Matt auf g2. Anderssen spielte 19.Tad1!! und ignorierte die Drohung, weil sein eigener Angriff schneller war: Nach 19...Dxf3 20.Txe7+ Sxe7 21.Dxd7+!! Kxd7 22.Lf5+ Ke8 23.Ld7+ Kf8 24.Lxe7# setzte Weiss zuerst matt. Nur wer die Drohung des Gegners genau kennt, kann beurteilen, ob man sie ignorieren darf."),
         [Q("Which black pieces point at White's king?", "Welche schwarzen Figuren zielen auf den weissen König?", "The queen on h5 and the rook on g8.", "Die Dame h5 und der Turm g8."),
          Q("Which white piece protects g2 and h2 right now?", "Welche weisse Figur deckt g2 und h2 im Moment?", "The knight on f3.", "Der Springer f3.")],
         [H("Imagine the knight on f3 disappears.", "Stell dir vor, der Springer f3 verschwindet.", "f3 g2")],
         T("First find the opponent's threat; only then decide whether you can ignore it.", "Finde zuerst die Drohung des Gegners; erst dann entscheide, ob du sie ignorieren kannst."),
         activity="opponent"),
    game("lp-game-reti-mistake", "openings", "french-caro", 3, "opening", RETI, "9.Qd8+ Kxd8 10.Bg5+ Kc7 11.Bd8#",
         "Richard Réti", "Savielly Tartakower", 1910, "Vienna",
         T("Which move was the mistake?", "Welcher Zug war der Fehler?"),
         T("Black's last move was 8...Nxe4. Black is in trouble now. Which black move was the decisive mistake?",
           "Der letzte schwarze Zug war 8...Sxe4. Schwarz ist jetzt in Schwierigkeiten. Welcher schwarze Zug war der entscheidende Fehler?"),
         {"type": "choice", "options": [
             {"id": "a", "label": T("5...e5", "5...e5"), "ok": False, "why": T("Active, and playable: Black fights for the centre.", "Aktiv und spielbar: Schwarz kämpft um das Zentrum.")},
             {"id": "b", "label": T("7...Qxe5", "7...Dxe5"), "ok": False, "why": T("Risky with the queen in the centre, but not yet losing.", "Riskant mit der Dame im Zentrum, aber noch nicht verloren.")},
             {"id": "c", "label": T("8...Nxe4", "8...Sxe4"), "ok": True, "why": T("Yes: it opens the d-file towards Black's king, which is still on e8.", "Ja: Er öffnet die d-Linie zum schwarzen König, der noch auf e8 steht.")}]},
         T("8...Nxe4? takes a knight but opens the d-file while Black's king is still in the centre. Réti answered 9.Qd8+!! Kxd8 10.Bg5+ (double check from bishop and rook) Kc7 11.Bd8#. Before grabbing material, ask which lines the capture opens towards your own king.",
           "8...Sxe4? schlägt einen Springer, öffnet aber die d-Linie, während der schwarze König noch im Zentrum steht. Réti antwortete 9.Dd8+!! Kxd8 10.Lg5+ (Doppelschach von Läufer und Turm) Kc7 11.Ld8#. Bevor du Material nimmst, frag dich, welche Linien der Schlagzug zu deinem eigenen König öffnet."),
         [Q("Where is Black's king, and which file points at it?", "Wo steht der schwarze König, und welche Linie zielt auf ihn?", "On e8; the d-file with White's rook on d1.", "Auf e8; die d-Linie mit dem weissen Turm d1."),
          Q("What did 8...Nxe4 change on the d-file?", "Was hat 8...Sxe4 auf der d-Linie verändert?", "The d-file is now open to d8.", "Die d-Linie ist jetzt bis d8 offen.")],
         [H("Look at the white rook on d1 and the d-file.", "Schau auf den weissen Turm d1 und die d-Linie.", "d1 d8")],
         T("Before you take material, check which lines open towards your king.", "Bevor du Material nimmst: Prüfe, welche Linien sich zu deinem König öffnen."),
         activity="mistake", opening=T("Caro-Kann Defence", "Caro-Kann-Verteidigung")),
    game("lp-game-reti-finish", "tactics", "deflection", 4, "tactical", RETI, "9.Qd8+ Kxd8 10.Bg5+ Kc7 11.Bd8#",
         "Richard Réti", "Savielly Tartakower", 1910, "Vienna",
         T("The queen as a decoy", "Die Dame als Lockvogel"),
         T("White to move. Black's king is still in the centre and the d-file is open. Find the win.",
           "Weiss am Zug. Der schwarze König steht noch im Zentrum, und die d-Linie ist offen. Finde den Gewinn."),
         move("d3d8 e8d8 d2g5 d8c7 g5d8", mate=True),
         T("9.Qd8+!! Kxd8 10.Bg5+ is a double check: the bishop checks and opens the d-file for the rook. 10...Kc7 11.Bd8# (10...Ke8 11.Rd8#). The queen sacrifice decoys the king to d8, where the double check is deadly.",
           "9.Dd8+!! Kxd8 10.Lg5+ ist ein Doppelschach: Der Läufer gibt Schach und öffnet die d-Linie für den Turm. 10...Kc7 11.Ld8# (10...Ke8 11.Td8#). Das Damenopfer lockt den König nach d8, wo das Doppelschach tödlich ist."),
         [Q("Which white pieces could give a double check on the d-file?", "Welche weissen Figuren könnten auf der d-Linie Doppelschach geben?", "The rook on d1 and the bishop on d2.", "Der Turm d1 und der Läufer d2."),
          Q("On which square would the black king be in the line of fire?", "Auf welchem Feld stünde der schwarze König in der Schusslinie?", "d8.", "d8.")],
         [H("Bring the king to the d-file, even if it costs the queen.", "Bring den König auf die d-Linie, auch wenn es die Dame kostet.", "d8")],
         T("Decoy the king onto a line where a double check is waiting.", "Locke den König auf eine Linie, auf der ein Doppelschach wartet."),
         prompts=[T("Now the king is on d8. Which move gives a double check?", "Jetzt steht der König auf d8. Welcher Zug gibt Doppelschach?"),
                  T("Only one square is left for the king. Finish it.", "Dem König bleibt nur ein Feld. Mach Schluss.")]),
    game("lp-game-elasker-hunt", "tactics", "deflection", 4, "tactical", ELASKER, "11.Qxh7+ Kxh7 12.Nxf6+ Kh6 13.Neg4+ Kg5 14.h4+ Kf4 15.g3+ Kf3 16.Be2+ Kg2 17.Rh2+ Kg1 18.Kd2#",
         "Edward Lasker", "George Alan Thomas", 1912, "London",
         T("A king hunt begins", "Eine Königsjagd beginnt"),
         T("White to move. All white pieces point at Black's castled king. Find the move that drags the king out.",
           "Weiss am Zug. Alle weissen Figuren zielen auf den schwarzen König. Finde den Zug, der den König herauszieht."),
         move("h5h7 g8h7 e4f6 h7h6 e5g4"),
         T("11.Qxh7+!! Kxh7 12.Nxf6+ (double check) Kh6 13.Neg4+: the king is chased out, and after 13...Kg5 14.h4+ Kf4 across the whole board. In the game it ended 15.g3+ Kf3 16.Be2+ Kg2 17.Rh2+ Kg1 18.Kd2#. The sacrifice works because the knight move after it is a double check, so the king must walk.",
           "11.Dxh7+!! Kxh7 12.Sxf6+ (Doppelschach) Kh6 13.Seg4+: Der König wird herausgezogen und nach 13...Kg5 14.h4+ Kf4 über das ganze Brett gejagt. In der Partie endete es mit 15.g3+ Kf3 16.Le2+ Kg2 17.Th2+ Kg1 18.Kd2#. Das Opfer funktioniert, weil der folgende Springerzug ein Doppelschach ist: Der König muss laufen."),
         [Q("Which black piece defends the king most?", "Welche schwarze Figur verteidigt den König am meisten?", "The bishop on f6 (and the pawn on h7).", "Der Läufer f6 (und der Bauer h7)."),
          Q("After a queen sacrifice on h7, which white move would be a double check?", "Welcher weisse Zug wäre nach einem Damenopfer auf h7 ein Doppelschach?", "Nxf6+, with the bishop on d3 checking too.", "Sxf6+, mit Schach auch vom Läufer d3.")],
         [H("A double check can only be answered by a king move.", "Auf ein Doppelschach gibt es nur einen Königszug als Antwort.", "h7")],
         T("Double checks drive the king out: count them before you sacrifice.", "Doppelschachs treiben den König heraus: Zähle sie, bevor du opferst."),
         prompts=[T("The king took the queen. Which knight move gives a double check?", "Der König hat die Dame geschlagen. Welcher Springerzug gibt Doppelschach?"),
                  T("Keep checking with the knight.", "Gib weiter Schach mit dem Springer.")]),
    game("lp-game-rotlewi", "tactics", "combos", 4, "tactical", ROTLEWI, "22...Rxc3 23.gxh4 Rd2 24.Qxd2 Bxe4+ 25.Qg2 Rh3",
         "Georg Rotlewi", "Akiba Rubinstein", 1907, "Łódź",
         T("Rubinstein's combination", "Rubinsteins Kombination"),
         T("Black to move. White attacks the queen. Instead of moving it, find the combination that uses Black's bishops on the long diagonals.",
           "Schwarz am Zug. Weiss greift die Dame an. Statt sie wegzuziehen: Finde die Kombination, die die schwarzen Läufer auf den langen Diagonalen nutzt."),
         move("c8c3"),
         T("22...Rxc3!! removes a defender of e4 and the long diagonal. After 23.gxh4 Rd2!! 24.Qxd2 Bxe4+ 25.Qg2 Rh3 White resigned: mate on h2 cannot be stopped. Rubinstein gave the queen because the two bishops aimed at g2 and h2 together with the rooks were stronger than White's extra material.",
           "22...Txc3!! beseitigt einen Verteidiger von e4 und der langen Diagonale. Nach 23.gxh4 Td2!! 24.Dxd2 Lxe4+ 25.Dg2 Th3 gab Weiss auf: Das Matt auf h2 ist nicht zu verhindern. Rubinstein gab die Dame, weil die beiden Läufer, die auf g2 und h2 zielen, zusammen mit den Türmen stärker waren als das weisse Mehrmaterial."),
         [Q("Which squares near White's king do Black's bishops aim at?", "Auf welche Felder beim weissen König zielen die schwarzen Läufer?", "g2 and the long diagonal a8-h1; the b6 bishop covers g1.", "g2 und die lange Diagonale a8-h1; der Läufer b6 deckt g1."),
          Q("Which white piece holds the long diagonal together?", "Welche weisse Figur hält die lange Diagonale zusammen?", "The bishop on e4, protected by the knight on c3.", "Der Läufer e4, gedeckt vom Springer c3.")],
         [H("Remove the defender of the bishop on e4.", "Beseitige den Verteidiger des Läufers e4.", "c3 e4")],
         T("When your pieces aim at the king, material counts less than open lines.", "Wenn deine Figuren auf den König zielen, zählt Material weniger als offene Linien."),
         whyBest={"q": T("Why can Black leave the queen en prise?", "Warum kann Schwarz die Dame stehen lassen?"), "options": [
             {"id": "a", "label": T("Because after gxh4 the rooks and bishops create mating threats that White cannot meet.", "Weil nach gxh4 Türme und Läufer Mattdrohungen schaffen, die Weiss nicht abwehren kann."), "ok": True},
             {"id": "b", "label": T("Because the queen is protected.", "Weil die Dame gedeckt ist."), "ok": False, "why": T("No: after gxh4 the queen is simply gone.", "Nein: Nach gxh4 ist die Dame einfach weg.")},
             {"id": "c", "label": T("Because White's king can escape to g1.", "Weil der weisse König nach g1 flüchten kann."), "ok": False, "why": T("The bishop on b6 controls g1: the king has no escape.", "Der Läufer b6 kontrolliert g1: Der König kann nicht flüchten.")}]}),
    game("lp-game-lasker-bishops", "tactics", "removal", 4, "tactical", LASKER, "15.Bxh7+ Kxh7 16.Qxh5+ Kg8 17.Bxg7 Kxg7 18.Qg4+ Kh7 19.Rf3 e5 20.Rh3+ Qh6 21.Rxh6+ Kxh6 22.Qd7",
         "Emanuel Lasker", "Johann Bauer", 1889, "Amsterdam",
         T("Two bishops for the king", "Zwei Läufer für den König"),
         T("White to move. Black has just taken on h5 with the knight. Find the start of a famous double bishop sacrifice.",
           "Weiss am Zug. Schwarz hat gerade mit dem Springer auf h5 geschlagen. Finde den Beginn eines berühmten doppelten Läuferopfers."),
         move("d3h7 g8h7 e2h5 h7g8 e5g7"),
         T("15.Bxh7+! Kxh7 16.Qxh5+ Kg8 17.Bxg7!! Kxg7 18.Qg4+ Kh7 19.Rf3: both bishops are given to strip the king of its pawns, then the rook joins via f3-h3. Lasker won the queen with 20.Rh3+ Qh6 21.Rxh6+ and later the game.",
           "15.Lxh7+! Kxh7 16.Dxh5+ Kg8 17.Lxg7!! Kxg7 18.Dg4+ Kh7 19.Tf3: Beide Läufer werden gegeben, um dem König die Bauern zu nehmen, dann kommt der Turm über f3-h3 dazu. Lasker gewann mit 20.Th3+ Dh6 21.Txh6+ die Dame und später die Partie."),
         [Q("Which pawns protect Black's king?", "Welche Bauern schützen den schwarzen König?", "h7, g7 and f7.", "h7, g7 und f7."),
          Q("Which white pieces can attack after the pawns are gone?", "Welche weissen Figuren können angreifen, wenn die Bauern weg sind?", "The queen and the rook via f3.", "Die Dame und der Turm über f3.")],
         [H("Remove the pawns in front of the king, one bishop after the other.", "Beseitige die Bauern vor dem König, einen Läufer nach dem anderen.", "h7 g7")],
         T("Removing the king's pawn shelter can be worth two pieces when more attackers are ready.", "Den Bauernschutz des Königs zu beseitigen kann zwei Figuren wert sein, wenn weitere Angreifer bereitstehen."),
         prompts=[T("The king took. Bring in the queen with check.", "Der König hat geschlagen. Bring die Dame mit Schach ins Spiel."),
                  T("One pawn still shelters the king. The second bishop.", "Ein Bauer schützt den König noch. Der zweite Läufer.")]),
]


def compare(id_, track, topic, level, skill, fen, fen2, title, task, label2, opts, expl, qs, hs, take):
    return {"id": id_, "track": track, "topic": topic, "level": level, "activity": "compare", "skill": skill, "fen": fen,
            "compare": {"fen": fen2, "label": label2}, "title": title, "task": task, "questions": qs, "hints": hs,
            "answer": {"type": "choice", "options": opts}, "explanation": expl, "takeaway": take}


def O(i, en, de, ok, wen, wde):
    return {"id": i, "label": T(en, de), "ok": ok, "why": T(wen, wde)}


COMPARE = [
    compare("lp-cmp-square", "endgames", "pawn-endings", 3, "endgame",
            "8/8/6k1/1P6/8/8/8/6K1 b - - 0 1", "8/8/5k2/1P6/8/8/8/6K1 b - - 0 1",
            T("Inside or outside the square?", "Innerhalb oder ausserhalb des Quadrats?"),
            T("Black to move in both positions. Only the black king's square is different. In which position does Black catch the pawn?",
              "Schwarz am Zug in beiden Stellungen. Nur das Feld des schwarzen Königs ist anders. In welcher Stellung fängt Schwarz den Bauern?"),
            T("the king on f6 instead of g6", "der König auf f6 statt g6"),
            [O("a", "Only in the second position (king on f6)", "Nur in der zweiten Stellung (König auf f6)", True,
               "Yes: from f6 the king steps into the square b5-b8-e8-e5 (Ke6 or Ke7) and catches the pawn.", "Ja: Von f6 tritt der König ins Quadrat b5-b8-e8-e5 (Ke6 oder Ke7) und fängt den Bauern."),
             O("b", "In both positions", "In beiden Stellungen", False, "From g6 the king is one step too far: after ...Kf6 b6 the pawn runs.", "Von g6 ist der König einen Schritt zu weit: Nach ...Kf6 b6 läuft der Bauer."),
             O("c", "In neither position", "In keiner Stellung", False, "From f6 the king reaches the square in time.", "Von f6 erreicht der König das Quadrat rechtzeitig.")],
            T("Draw the square from the pawn to its promotion square: b5-b8-e8-e5. If the king can step into it on its move, it catches the pawn. From f6 it can (Ke6, then Kd7), from g6 it cannot.",
              "Zeichne das Quadrat vom Bauern bis zum Umwandlungsfeld: b5-b8-e8-e5. Kann der König mit seinem Zug hineintreten, fängt er den Bauern. Von f6 aus geht es (Ke6, dann Kd7), von g6 aus nicht."),
            [Q("How many moves does the pawn need to promote?", "Wie viele Züge braucht der Bauer zur Umwandlung?", "Three: b6, b7, b8.", "Drei: b6, b7, b8."),
             Q("Which squares form the pawn's square?", "Welche Felder bilden das Quadrat des Bauern?", "b5, b8, e8, e5.", "b5, b8, e8, e5.")],
            [H("Draw a square from the pawn to the last rank.", "Zeichne ein Quadrat vom Bauern bis zur letzten Reihe.", "b5 b8 e8 e5")],
            T("The rule of the square: the king catches the pawn if it can enter the square.", "Die Quadratregel: Der König fängt den Bauern, wenn er ins Quadrat kommt.")),
    compare("lp-cmp-wrong-bishop", "endgames", "minor-endings", 4, "endgame",
            "8/3k4/8/P7/8/8/2B5/6K1 w - - 0 1", "8/3k4/8/P7/8/8/3B4/6K1 w - - 0 1",
            T("The right bishop", "Der richtige Läufer"),
            T("White to move in both positions: bishop and a-pawn against a lone king. Only the colour of the bishop differs. Which position does White win?",
              "Weiss am Zug in beiden Stellungen: Läufer und a-Bauer gegen den nackten König. Nur die Farbe des Läufers ist anders. Welche Stellung gewinnt Weiss?"),
            T("a dark-squared bishop instead of a light-squared one", "ein schwarzfeldriger statt ein weissfeldriger Läufer"),
            [O("a", "Only with the light-squared bishop (this position)", "Nur mit dem weissfeldrigen Läufer (diese Stellung)", True,
               "Yes: a8 is a light square. The light-squared bishop can drive the king away from a8; the dark-squared one never can.", "Ja: a8 ist ein weisses Feld. Der weissfeldrige Läufer kann den König von a8 vertreiben; der schwarzfeldrige nie."),
             O("b", "Only with the dark-squared bishop", "Nur mit dem schwarzfeldrigen Läufer", False, "The dark-squared bishop cannot control a8: once the king reaches the corner it is a draw.", "Der schwarzfeldrige Läufer kann a8 nicht kontrollieren: Erreicht der König die Ecke, ist es remis."),
             O("c", "Both: an extra bishop always wins", "Beide: Ein Mehrläufer gewinnt immer", False, "Not with a rook pawn: the defending king in the corner holds against the wrong bishop.", "Nicht mit einem Randbauern: Der verteidigende König in der Ecke hält gegen den falschen Läufer.")],
            T("With a rook pawn the bishop must control the promotion square. a8 is light, so only the light-squared bishop wins (here, for example, Ba4+ or Be4 keeps the black king away from a8 and b7 while the pawn runs). With the dark-squared bishop Black's king walks to a8 and it is a draw.",
              "Mit einem Randbauern muss der Läufer das Umwandlungsfeld kontrollieren. a8 ist weiss, also gewinnt nur der weissfeldrige Läufer (hier zum Beispiel La4+ oder Le4, die den schwarzen König von a8 und b7 fernhalten, während der Bauer läuft). Mit dem schwarzfeldrigen Läufer geht der schwarze König nach a8, und es ist remis."),
            [Q("What colour is the promotion square a8?", "Welche Farbe hat das Umwandlungsfeld a8?", "Light.", "Weiss."),
             Q("Which bishop can attack a8?", "Welcher Läufer kann a8 angreifen?", "Only the light-squared one.", "Nur der weissfeldrige.")],
            [H("Look at the colour of a8.", "Schau auf die Farbe von a8.", "a8")],
            T("Rook pawn plus bishop: the bishop must match the colour of the promotion square.", "Randbauer und Läufer: Der Läufer muss die Farbe des Umwandlungsfeldes haben.")),
    compare("lp-cmp-opposition", "endgames", "opposition", 3, "endgame",
            "8/4k3/8/4K3/4P3/8/8/8 b - - 0 1", "8/4k3/8/4K3/4P3/8/8/8 w - - 0 1",
            T("Who has the opposition?", "Wer hat die Opposition?"),
            T("The pieces are the same in both positions. Here Black is to move; in the other position White is to move. Where does White win?",
              "Die Figuren sind in beiden Stellungen gleich. Hier ist Schwarz am Zug, in der anderen Stellung Weiss. Wo gewinnt Weiss?"),
            T("the same position with White to move", "dieselbe Stellung mit Weiss am Zug"),
            [O("a", "Only here, with Black to move", "Nur hier, mit Schwarz am Zug", True,
               "Yes: Black must give way. After ...Kd7 Kf6 or ...Kf7 Kd6 the white king gets in front of its pawn and escorts it.", "Ja: Schwarz muss ausweichen. Nach ...Kd7 Kf6 oder ...Kf7 Kd6 kommt der weisse König vor seinen Bauern und begleitet ihn."),
             O("b", "Only with White to move", "Nur mit Weiss am Zug", False, "With White to move, Black keeps the opposition: e.g. Kd5 Kd7 or Kf5 Kf7 holds the draw.", "Mit Weiss am Zug behält Schwarz die Opposition: z. B. Kd5 Kd7 oder Kf5 Kf7 hält remis."),
             O("c", "In both positions", "In beiden Stellungen", False, "Whoever has to move gives way: the side to move decides.", "Wer ziehen muss, weicht aus: Das Zugrecht entscheidet.")],
            T("The kings face each other with one square between them. The side that has to move must give way. With Black to move, White's king reaches d6 or f6 in front of its pawn and wins; with White to move, Black holds the draw by keeping the opposition.",
              "Die Könige stehen sich mit einem Feld Abstand gegenüber. Wer ziehen muss, muss ausweichen. Mit Schwarz am Zug erreicht der weisse König d6 oder f6 vor seinem Bauern und gewinnt; mit Weiss am Zug hält Schwarz remis, indem er die Opposition behält."),
            [Q("How far apart are the kings?", "Wie weit stehen die Könige auseinander?", "One square on the same file.", "Ein Feld auf derselben Linie."),
             Q("What must the side to move do?", "Was muss die Seite am Zug tun?", "Step aside.", "Ausweichen.")],
            [H("In king and pawn endings, the side to move can be at a disadvantage.", "In Bauernendspielen kann das Zugrecht ein Nachteil sein.", "e5 e7")],
            T("Opposition: when kings face each other, the side to move must give way.", "Opposition: Stehen sich die Könige gegenüber, muss die Seite am Zug ausweichen.")),
    compare("lp-cmp-isolani", "principles", "structure", 4, "strategic",
            "r1bq1rk1/pp2bppp/2n1pn2/8/3P4/2NB1N2/PP3PPP/R1BQ1RK1 w - - 0 1", "r1bq1rk1/pp2bppp/2n1pn2/8/3P4/P1NB1N2/1P3PPP/R1BQ1RK1 b - - 0 1",
            T("When the isolated pawn is strong", "Wann der isolierte Bauer stark ist"),
            T("White has an isolated d-pawn in both positions. Here all pieces are on the board. What is White's best general plan with the isolated pawn?",
              "Weiss hat in beiden Stellungen einen isolierten d-Bauern. Hier sind alle Figuren auf dem Brett. Was ist der beste allgemeine Plan mit dem isolierten Bauern?"),
            T("the same structure after a3: White has spent a tempo on the queenside", "dieselbe Struktur nach a3: Weiss hat ein Tempo am Damenflügel verbraucht"),
            [O("a", "Keep pieces, use the open lines and the e5 square for an attack", "Figuren behalten, die offenen Linien und das Feld e5 für einen Angriff nutzen", True,
               "Yes: with many pieces the isolated pawn gives space and the outpost e5; it becomes a weakness only after trades.", "Ja: Mit vielen Figuren gibt der isolierte Bauer Raum und den Vorposten e5; zur Schwäche wird er erst nach Abtäuschen."),
             O("b", "Trade as many pieces as possible", "Möglichst viele Figuren tauschen", False, "That helps Black: in the endgame the isolated pawn is simply weak.", "Das hilft Schwarz: Im Endspiel ist der isolierte Bauer einfach schwach."),
             O("c", "Push d5 at once in both positions", "In beiden Stellungen sofort d5 ziehen", False, "d5 is an important break, but only when it is prepared; played early it often just loses the pawn.", "d5 ist ein wichtiger Hebel, aber nur, wenn er vorbereitet ist; zu früh verliert er oft nur den Bauern.")],
            T("The isolated d-pawn gives White space, open c- and e-files and the outpost e5 (Ne5). With pieces on the board White plays for activity and an attack on the kingside. Each trade helps Black, who blockades on d5 and later attacks the pawn. In the second position White has used a move for a3, so Black is a tempo closer to blockading: small differences change how quickly White must act.",
              "Der isolierte d-Bauer gibt Weiss Raum, die offenen c- und e-Linien und den Vorposten e5 (Se5). Mit Figuren auf dem Brett spielt Weiss auf Aktivität und einen Königsangriff. Jeder Abtausch hilft Schwarz, der auf d5 blockiert und den Bauern später angreift. In der zweiten Stellung hat Weiss einen Zug für a3 verwendet, also ist Schwarz der Blockade ein Tempo näher: Kleine Unterschiede bestimmen, wie schnell Weiss handeln muss."),
            [Q("Which squares can White's pieces use thanks to the d4 pawn?", "Welche Felder können die weissen Figuren dank des Bauern d4 nutzen?", "e5 and c5.", "e5 und c5."),
             Q("Who profits from trades: the side with the isolated pawn or the other side?", "Wer profitiert von Abtäuschen: die Seite mit dem isolierten Bauern oder die andere?", "The other side.", "Die andere Seite.")],
            [H("Think about the endgame: is the isolated pawn strong or weak there?", "Denk an das Endspiel: Ist der isolierte Bauer dort stark oder schwach?", "d4 e5")],
            T("Isolated pawn: keep pieces and play actively; the defender wants trades and a blockade.", "Isolierter Bauer: Figuren behalten und aktiv spielen; der Verteidiger will Abtausch und Blockade.")),
]

HAND = GAMES + COMPARE
