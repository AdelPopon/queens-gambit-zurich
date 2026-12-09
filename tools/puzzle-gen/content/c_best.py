"""Good-but-not-best moves and the "why is the best move better?" check.
Applied in build.py to move exercises: answer.goodMoves and answer.whyBest."""
from h import T

def G(move, en, de):
    return {"move": move, "text": T(en, de)}

def W(q_en, q_de, *opts):
    return {"q": T(q_en, q_de), "options": [
        {"id": i, "label": T(en, de), "ok": ok, **({"why": T(wen, wde)} if wen else {})}
        for (i, en, de, ok, wen, wde) in opts]}

BEST = {
    "activity-open-file": dict(
        good=[G("f1d1", "Good move: the rook takes the open file! But one rook is doing nothing on a1. Which one should go, so the other stays near your king?",
                "Guter Zug: Der Turm besetzt die offene Linie! Aber ein Turm tut auf a1 gar nichts. Welcher sollte gehen, damit der andere beim König bleibt?")],
        why=W("Why is Rad1 a little better than Rfd1?", "Warum ist Tad1 etwas besser als Tfd1?",
              ("idle", "It activates the idle rook; the f1 rook keeps guarding the king side.", "Er aktiviert den untätigen Turm; der Turm f1 bewacht weiter den Königsflügel.", True, None, None),
              ("attack", "Rad1 attacks a black piece.", "Tad1 greift eine schwarze Figur an.", False, "No: on d1 the rook attacks nothing yet.", "Nein: Auf d1 greift der Turm noch nichts an."),
              ("check", "Rfd1 would leave the king in check.", "Tfd1 würde den König im Schach lassen.", False, "No: both moves are legal and safe.", "Nein: Beide Züge sind legal und sicher."))),
    "ita-w-d4": dict(
        good=[G("d2d3", "Solid move! But c3 prepared something stronger. Which pawn move uses it now?",
                "Solider Zug! Aber c3 hat etwas Stärkeres vorbereitet. Welcher Bauernzug nutzt es jetzt?")],
        why=W("Why is d4 better than d3 here?", "Warum ist d4 hier besser als d3?",
              ("plan", "It carries out the plan of c3: centre and attack on e5 at once.", "Es führt den Plan von c3 aus: Zentrum und Angriff auf e5 sofort.", True, None, None),
              ("loses", "d3 loses a pawn.", "d3 verliert einen Bauern.", False, "No: d3 is safe, just slower.", "Nein: d3 ist sicher, nur langsamer."),
              ("develop", "d4 develops a piece.", "d4 entwickelt eine Figur.", False, "No: it is a pawn move, but it opens lines.", "Nein: Es ist ein Bauernzug, aber er öffnet Linien."))),
    "qga-w-regain": dict(
        good=[G("d1a4", "Valid: Qa4+ wins the pawn back. But can you win it back and develop a new piece at the same time?",
                "Möglich: Da4+ holt den Bauern zurück. Aber kannst du ihn zurückholen und dabei eine neue Figur entwickeln?")],
        why=W("Why is Bxc4 better than Qa4+?", "Warum ist Lxc4 besser als Da4+?",
              ("dev", "It wins the pawn back and develops a piece; the queen stays safe at home.", "Es holt den Bauern zurück und entwickelt eine Figur; die Dame bleibt sicher zu Hause.", True, None, None),
              ("check", "Bxc4 gives check.", "Lxc4 gibt Schach.", False, "No: the bishop does not attack the king.", "Nein: Der Läufer greift den König nicht an."),
              ("lose", "Qa4+ loses the queen.", "Da4+ verliert die Dame.", False, "No: the queen is safe, but she comes out early.", "Nein: Die Dame ist sicher, aber sie kommt früh heraus."))),
    "qga-punish-b5": dict(
        good=[G("b2b3", "Good idea: b3 attacks the pawn chain. But it hits its head (c4). Which pawn move hits its base?",
                "Gute Idee: b3 greift die Bauernkette an. Aber es trifft ihre Spitze (c4). Welcher Bauernzug trifft ihre Basis?")],
        why=W("Why is a4 stronger than b3?", "Warum ist a4 stärker als b3?",
              ("base", "It hits the base of the chain (b5) and opens the a-file and the long diagonal.", "Es trifft die Basis der Kette (b5) und öffnet die a-Linie und die lange Diagonale.", True, None, None),
              ("dev", "a4 develops a piece.", "a4 entwickelt eine Figur.", False, "No: it is a pawn move.", "Nein: Es ist ein Bauernzug."),
              ("lose", "b3 loses a rook.", "b3 verliert einen Turm.", False, "No: b3 is fine, just less sharp.", "Nein: b3 ist in Ordnung, nur weniger scharf."))),
    "ita-w-knight": dict(
        good=[G("f1c4", "Good developing move! But can a piece develop AND attack e5 at the same time?",
                "Guter Entwicklungszug! Aber kann eine Figur entwickeln UND gleichzeitig e5 angreifen?"),
              G("b1c3", "Good developing move! But which knight could also attack e5?",
                "Guter Entwicklungszug! Aber welcher Springer könnte auch e5 angreifen?")],
        why=W("Why is Nf3 better than Bc4 or Nc3 here?", "Warum ist Sf3 hier besser als Lc4 oder Sc3?",
              ("tempo", "It develops and attacks e5, so Black must answer.", "Er entwickelt und greift e5 an, Schwarz muss also reagieren.", True, None, None),
              ("rule", "Knights must always move before bishops.", "Springer müssen immer vor den Läufern ziehen.", False, "Not a strict rule: here it is about the threat on e5.", "Keine feste Regel: Hier geht es um die Drohung auf e5."),
              ("queen", "Nf3 frees the queen.", "Sf3 befreit die Dame.", False, "No: the queen was already free after e4.", "Nein: Die Dame war nach e4 schon frei."))),
}

def apply(puzzles):
    by = {p["id"]: p for p in puzzles}
    for pid, cfg in BEST.items():
        p = by[pid]
        a = p["answer"]
        assert a["type"] == "move", pid
        moves = [g["move"] for g in cfg["good"]]
        a["lines"] = [l for l in a["lines"] if l[0] not in moves]
        a["goodMoves"] = cfg["good"]
        a["whyBest"] = cfg["why"]
        if p.get("feedback"):
            for m in moves: p["feedback"].pop(m, None)
            if not p["feedback"]: del p["feedback"]
