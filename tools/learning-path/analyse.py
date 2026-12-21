"""Chess facts used to write the Learning Path exercises (no engine here).

Everything an exercise says about a position comes from these functions or
from the engine lines: the theme of a move (open file, outpost, pawn break,
castling, king activity, passed pawn, piece improvement, prophylaxis), the
threat the opponent has, and simple facts for assessments (material, king
shelter, pawn weaknesses, piece mobility)."""
import chess

NAME = {
    "en": {chess.PAWN: "pawn", chess.KNIGHT: "knight", chess.BISHOP: "bishop", chess.ROOK: "rook", chess.QUEEN: "queen", chess.KING: "king"},
    "de": {chess.PAWN: "Bauer", chess.KNIGHT: "Springer", chess.BISHOP: "Läufer", chess.ROOK: "Turm", chess.QUEEN: "Dame", chess.KING: "König"},
}
ACC_DE = {chess.PAWN: "den Bauern", chess.KNIGHT: "den Springer", chess.BISHOP: "den Läufer", chess.ROOK: "den Turm", chess.QUEEN: "die Dame", chess.KING: "den König"}
VAL = {chess.PAWN: 1, chess.KNIGHT: 3, chess.BISHOP: 3, chess.ROOK: 5, chess.QUEEN: 9, chess.KING: 0}
COLOR = {"en": {True: "White", False: "Black"}, "de": {True: "Weiss", False: "Schwarz"}}
DE_SAN = str.maketrans({"N": "S", "B": "L", "R": "T", "Q": "D", "K": "K"})


def san(board, uci):
    return board.san(chess.Move.from_uci(uci))


def san_de(s):
    """German piece letters (S, L, T, D, K); files are lower case, so B is always a bishop."""
    return s.translate(DE_SAN)


def line_san(board, ucis, start_no=True):
    b = board.copy()
    out = []
    for u in ucis:
        m = chess.Move.from_uci(u)
        if m not in b.legal_moves:
            break
        n = b.fullmove_number
        if b.turn == chess.WHITE:
            out.append(f"{n}.{b.san(m)}")
        else:
            out.append((f"{n}...{b.san(m)}") if not out else b.san(m))
        b.push(m)
    return " ".join(out)


def material(board, color):
    return sum(VAL[p.piece_type] * (1 if p.color == color else -1) for p in board.piece_map().values())


def pawn_files(board, color):
    return [chess.square_file(s) for s in board.pieces(chess.PAWN, color)]


def is_passed(board, sq, color):
    f, r = chess.square_file(sq), chess.square_rank(sq)
    for s in board.pieces(chess.PAWN, not color):
        ff, rr = chess.square_file(s), chess.square_rank(s)
        if abs(ff - f) <= 1 and ((rr > r) if color == chess.WHITE else (rr < r)):
            return False
    return True


def outpost(board, sq, color):
    """In the opponent's half, defended by an own pawn, no enemy pawn can ever attack it."""
    r = chess.square_rank(sq) if color == chess.WHITE else 7 - chess.square_rank(sq)
    if r < 3 or r > 5:
        return False
    if not any(board.piece_at(s) == chess.Piece(chess.PAWN, color) for s in board.attackers(color, sq)):
        return False
    f = chess.square_file(sq)
    for s in board.pieces(chess.PAWN, not color):
        ff, rr = chess.square_file(s), chess.square_rank(s)
        if abs(ff - f) == 1 and ((rr > chess.square_rank(sq)) if color == chess.WHITE else (rr < chess.square_rank(sq))):
            return False
    return True


def real_threat(board, threat, s1):
    """The opponent has a concrete threat: passing would cost at least 2.5 pawns
    and the threatening move is a capture or a check."""
    if not threat or threat[1] is None or s1 - threat[1] < 250:
        return False
    nb = board.copy()
    nb.push(chess.Move.null())
    t = chess.Move.from_uci(threat[0])
    return t in nb.legal_moves


def mobility(board, sq):
    return len(board.attacks(sq))


def theme(board, uci, threat=None, s1=0):
    """Theme of a quiet move: (key, details dict)."""
    m = chess.Move.from_uci(uci)
    me = board.turn
    p = board.piece_at(m.from_square)
    after = board.copy()
    after.push(m)
    d = {"piece": p.piece_type, "to": chess.square_name(m.to_square), "from": chess.square_name(m.from_square)}
    if board.is_castling(m):
        return "castle", d
    pieces = len(board.piece_map())
    if p.piece_type == chess.KING and pieces <= 12:
        return "king", d
    if p.piece_type == chess.PAWN:
        if is_passed(board, m.from_square, me):
            return "passed", d
        hit = [s for s in after.attacks(m.to_square) if after.piece_at(s) and after.piece_at(s).color != me and after.piece_at(s).piece_type == chess.PAWN]
        if hit:
            d["target"] = chess.square_name(hit[0])
            return "break", d
        if chess.square_file(m.to_square) in (2, 3, 4, 5):
            return "space", d
    if p.piece_type == chess.ROOK:
        f = chess.square_file(m.to_square)
        if chess.square_file(m.from_square) != f:
            own = f in pawn_files(board, me)
            opp = f in pawn_files(board, not me)
            if not own and not opp:
                d["file"] = "abcdefgh"[f]
                return "openfile", d
            if not own:
                d["file"] = "abcdefgh"[f]
                return "halfopen", d
    if p.piece_type in (chess.KNIGHT, chess.BISHOP) and outpost(after, m.to_square, me):
        return "outpost", d
    if real_threat(board, threat, s1):
        d["threat"] = threat[0]
        return "prophylaxis", d
    if p.piece_type in (chess.KNIGHT, chess.BISHOP, chess.ROOK, chess.QUEEN):
        gain = mobility(after, m.to_square) - mobility(board, m.from_square)
        back = chess.square_rank(m.from_square) == (0 if me == chess.WHITE else 7)
        if back and board.fullmove_number <= 14 and p.piece_type in (chess.KNIGHT, chess.BISHOP):
            return "develop", d
        if gain >= 3:
            d["gain"] = gain
            return "activate", d
    return None, d


TEXT = {
    # key: (short label EN, DE) used in options and explanations
    "castle": ("castle and bring the king to safety", "rochieren und den König in Sicherheit bringen"),
    "king": ("activate the king", "den König aktivieren"),
    "passed": ("push the passed pawn", "den Freibauern vorrücken"),
    "break": ("open the position with a pawn break", "die Stellung mit einem Bauernhebel öffnen"),
    "space": ("gain space in the centre", "im Zentrum Raum gewinnen"),
    "openfile": ("put the rook on the open file", "den Turm auf die offene Linie stellen"),
    "halfopen": ("put the rook on the half-open file", "den Turm auf die halboffene Linie stellen"),
    "outpost": ("put the piece on a strong outpost", "die Figur auf einen starken Vorposten stellen"),
    "prophylaxis": ("stop the opponent's idea first", "zuerst die Idee des Gegners verhindern"),
    "develop": ("develop a piece", "eine Figur entwickeln"),
    "activate": ("improve the worst-placed piece", "die schlechteste Figur verbessern"),
}


def facts(board):
    """Simple, checkable facts for both sides (assessment exercises)."""
    out = {}
    for color in (chess.WHITE, chess.BLACK):
        pf = pawn_files(board, color)
        doubled = sum(1 for f in set(pf) if pf.count(f) > 1)
        isolated = sum(1 for f in set(pf) if (f - 1) not in pf and (f + 1) not in pf)
        passed = sum(1 for s in board.pieces(chess.PAWN, color) if is_passed(board, s, color))
        k = board.king(color)
        shelter = 0
        if k is not None:
            for s in chess.SquareSet(chess.BB_KING_ATTACKS[k]):
                pc = board.piece_at(s)
                if pc and pc.color == color and pc.piece_type == chess.PAWN:
                    shelter += 1
        mob = sum(len(board.attacks(s)) for s, pc in board.piece_map().items() if pc.color == color and pc.piece_type in (chess.KNIGHT, chess.BISHOP, chess.ROOK, chess.QUEEN))
        out[color] = {"doubled": doubled, "isolated": isolated, "passed": passed, "shelter": shelter, "mobility": mob}
    out["material"] = material(board, chess.WHITE)
    return out
