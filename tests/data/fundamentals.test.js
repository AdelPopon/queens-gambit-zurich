// Chess Fundamentals (data/fundamentals.json): texts, legal positions and solutions, checked with chess.js.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs"), path = require("path");
const { loadCore, ROOT } = require("../helpers");
loadCore();
const Chess = globalThis.Chess;
const DATA = JSON.parse(fs.readFileSync(path.join(ROOT, "data/fundamentals.json"), "utf8"));
const steps = DATA.topics.flatMap(t => t.lessons.flatMap(l => l.steps.map(s => [t, s, l])));
const at = f => new Chess(f, { skipValidation: true });
const uci = m => m.from + m.to + (m.promotion || "");
const reach = (f, sq) => [...new Set(at(f).moves({ square: sq, verbose: true }).map(m => m.to))].sort();

test("six topics, unique ids, both languages, Swiss spelling, no long dashes", () => {
  assert.equal(DATA.topics.length, 6);
  const ids = steps.map(x => x[1].id);
  assert.equal(new Set(ids).size, ids.length);
  (function walk(o, where) {
    if (!o || typeof o !== "object") return;
    if ("en" in o || "de" in o) {
      assert.ok(o.en && o.de, where + ": text missing");
      assert.ok(!/ß|–|—/.test(o.en + o.de), where + ": " + o.de);
      return;
    }
    Object.keys(o).forEach(k => walk(o[k], where + "/" + k));
  })(DATA.topics, "topics");
});
test("every step has what it needs; positions with both kings are valid", () => {
  for (const [, s] of steps) {
    if (/K/.test(s.fen.split(" ")[0]) && /k/.test(s.fen.split(" ")[0])) new Chess(s.fen);
    (s.marks || []).concat(s.squares || [], ...(s.hints || []).map(h => h.squares || [])).forEach(q => assert.match(q, /^[a-h][1-8]$/, s.id));
    assert.ok(["discover", "understand", "practise", "play", "remember", "check"].includes(s.phase), s.id);
    if (s.type === "recap") assert.ok(s.points.length > 2);
    else if (s.type !== "learn") { assert.ok(s.task && s.why && (s.hints.length || s.type === "seq"), s.id); }
  }
});
test("lessons: every topic ends with its checkpoint; ids of version 1 are all still there; checkpoints point to a lesson", () => {
  const V1 = ["board-64", "board-corner", "board-files", "board-c-file", "board-ranks", "board-rank-7", "board-names", "board-g5", "board-b6", "board-diagonals", "board-diagonal", "pieces-teams", "pieces-setup", "pieces-knights", "pieces-queen-home", "pieces-rook", "pieces-rook-go", "pieces-bishop", "pieces-bishop-go", "pieces-queen", "pieces-queen-move", "pieces-king", "pieces-king-go", "pieces-knight", "pieces-knight-corner", "pieces-knight-jump", "pieces-pawn", "pieces-pawn-first", "pieces-who", "capture-how", "capture-rook", "capture-pawn", "capture-pawn-move", "capture-values", "capture-best", "capture-protected", "capture-worth", "capture-unprotected", "capture-answers", "capture-protect", "capture-attacker", "mate-check", "mate-give-check", "mate-three-ways", "mate-run", "mate-block", "mate-capture", "mate-mate", "mate-back-rank", "mate-queen", "mate-two-rooks", "mate-stalemate", "mate-or-stalemate-1", "mate-or-stalemate-2", "mate-not-stalemate", "special-castling", "special-castle-short", "special-castling-rules", "special-castle-allowed", "special-castle-long", "special-promotion", "special-promote", "special-en-passant", "special-en-passant-move", "special-draws", "special-two-kings", "game-rules", "game-first-move", "game-questions", "game-guided", "game-free-piece", "game-threat", "game-finish", "game-ready"];
  const ids = new Set(steps.map(x => x[1].id)), lessons = DATA.topics.flatMap(t => t.lessons.map(l => l.id));
  V1.forEach(i => assert.ok(ids.has(i), i));
  assert.equal(new Set(lessons).size, lessons.length);
  DATA.topics.forEach(t => {
    assert.ok(!ids.has(t.id) && t.id !== "complete");              // topics and steps share the address parameter
    t.lessons.forEach((l, i) => assert.equal(l.steps.every(s => s.check), i === t.lessons.length - 1, l.id));
    t.lessons.forEach(l => assert.equal(l.steps.some(s => s.check), l.steps.every(s => s.check), l.id));
    assert.equal(t.lessons.flatMap(l => l.steps).filter(s => s.type === "recap").length, 1);
  });
  steps.filter(x => x[1].check).forEach(([, s]) => assert.ok(lessons.includes(s.about), s.id));
});
const turn = (f, side) => { const x = f.split(" "); x[1] = side; x[3] = "-"; return x.join(" "); };
test("mini games: the way shown is the shortest; what is shown on the board is legal; three times is three times", () => {
  for (const [, s] of steps.filter(x => x[1].type === "collect")) {
    let q = [s.fen], end = false, n = 0; const seen = new Set();
    while (!end && ++n < 8) {
      const next = [];
      for (const f of q) for (const m of at(f).moves({ verbose: true })) {
        if (s.to && m.piece !== "k") continue;
        const c = at(f); c.move(m); const g = turn(c.fen(), "w"), k = g.split(" ")[0];
        if (s.to ? m.to === s.to : !/[a-z]/.test(k)) end = true;
        if (!seen.has(k)) { seen.add(k); next.push(g); }
      }
      q = next;
    }
    assert.equal(s.line.length, n, s.id);
    let c = at(s.fen); s.line.forEach(u => { assert.ok(c.move({ from: u.slice(0, 2), to: u.slice(2, 4) })); c = at(turn(c.fen(), "w")); });
    assert.ok(s.to ? s.line.at(-1).endsWith(s.to) : !/[a-z]/.test(c.fen().split(" ")[0]), s.id);
  }
  for (const [, s] of steps.filter(x => x[1].demo)) {
    let c = at(s.fen); const n = {}, count = () => { const k = c.fen().split(" ").slice(0, 2).join(" "); n[k] = (n[k] || 0) + 1; };
    count();
    s.demo.forEach(u => { const p = c.get(u.slice(0, 2)); if (p.color !== c.turn()) c = at(turn(c.fen(), p.color)); assert.ok(c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] }), s.id + u); count(); });
    if (s.id === "draw-three") assert.equal(n[s.fen.split(" ").slice(0, 2).join(" ")], 3);
  }
});
test("squares to find one after the other: in the starting position, on the right squares", () => {
  const start = at("rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1");
  for (const [, s] of steps.filter(x => x[1].type === "seq")) for (const x of s.items) x.squares.forEach(q => {
    if (!x.pc) return;
    const p = start.get(q); assert.equal(p.color + p.type.toUpperCase(), x.pc, s.id + q); assert.equal(at(s.fen).get(q) || null, null);
  });
  const all = id => steps.find(x => x[1].id === id)[1].items.map(x => x.pc).sort().join();
  assert.equal(all("board-place"), "wB,wB,wK,wN,wN,wQ,wR,wR"); assert.equal(all("game-place"), "bB,bB,bK,bN,bN,bQ,bR,bR");
});
test("move steps: solutions are legal, mates are mates, wrong moves with a text are legal and wrong", () => {
  for (const [, s] of steps.filter(x => x[1].type === "move")) {
    s.lines.forEach(l => { const c = at(s.fen); l.forEach(u => assert.ok(c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] }), s.id)); if (s.mate) assert.ok(c.isCheckmate(), s.id); });
    if (s.prompts) assert.equal(s.prompts.length, (s.lines[0].length - 1) / 2);
    const legal = at(s.fen).moves({ verbose: true }).map(uci);
    Object.keys(s.wrong || {}).forEach(u => { assert.ok(legal.includes(u), s.id + u); assert.ok(!s.lines.some(l => l[0] === u)); });
  }
});
test("reading moves: the notation taught is the notation of the moves on the board, in English and German", () => {
  const by = Object.fromEntries(steps.map(x => [x[1].id, x[1]])), DE = { K: "K", Q: "D", R: "T", B: "L", N: "S" };
  const de = s => s.replace(/[KQRBN]/g, x => DE[x]);
  const san = (f, line) => { const c = at(f); return line.map(u => { const p = c.get(u.slice(0, 2)); assert.equal(p.color, c.turn()); return c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] }).san; }); };
  const has = (o, s, id) => { assert.ok(o.en.includes(s), id + " " + s); assert.ok(o.de.includes(de(s)), id + " " + de(s)); };
  for (const [id, s] of Object.entries(by).filter(x => /^note-/.test(x[0]))) {
    if (s.type === "learn" && s.demo && id !== "note-promo") san(s.fen, s.demo).forEach(m => has(s.text, m, id));
    if (s.type === "move") { const all = san(s.fen, s.lines[0]); has(s.task, all[0], id); (s.prompts || []).forEach((p, i) => { has(p, `${i + 1}...${all[2 * i + 1]}`, id); has(p, `${i + 2}.${all[2 * i + 2]}`, id); }); }
  }
  has(by["note-write"].options.find(o => o.ok).label, san(by["note-write"].fen, by["note-write"].arrows)[0], "note-write");
  by["note-find"].items.forEach(x => { const p = at(by["note-find"].fen).get(x.squares[0]).type.toUpperCase(); has(x.ask, p, "note-find"); });
  assert.deepEqual(at(by["note-two"].fen).moves({ verbose: true }).filter(m => m.piece === "n" && m.to === "d2").map(m => m.san).sort(), ["Nbd2", "Nfd2"]);
  const q = at(by["note-check-q"].fen); assert.ok(q.inCheck() && !q.isCheckmate() && q.moves().includes("Kh7"));
  assert.ok(at(by["note-think"].fen).moves().includes("f3")); assert.ok(at(by["note-exd5"].fen).moves().includes("Nxd5"));
});
test("the squares asked for are exactly the squares the piece can reach", () => {
  const by = Object.fromEntries(steps.map(x => [x[1].id, x[1]]));
  for (const [id, from] of [["pieces-rook-go", "a1"], ["pieces-bishop-go", "c1"], ["pieces-king-go", "e1"], ["pieces-knight-corner", "a1"], ["pieces-knight-jump", "g1"], ["pieces-pawn-first", "e2"], ["mate-run", "e1"], ["pawn-later", "c3"], ["pieces-c1", "a1"], ["pieces-c2", "d1"]])
    assert.deepEqual(reach(by[id].fen, from), by[id].squares.slice().sort(), id);
  assert.deepEqual(reach(by["pieces-king"].fen, "d4"), by["pieces-king"].marks.slice().sort());
  assert.deepEqual(reach(by["pieces-knight"].fen, "d4"), by["pieces-knight"].marks.slice().sort());
});
test("the chess statements of the lessons are true", () => {
  const by = Object.fromEntries(steps.map(x => [x[1].id, x[1]]));
  assert.ok(at(by["mate-mate"].fen).isCheckmate());
  assert.ok(at(by["mate-stalemate"].fen).isStalemate());
  assert.ok(at(by["mate-or-stalemate-1"].fen).isStalemate());
  assert.ok(at(by["mate-or-stalemate-2"].fen).isCheckmate());
  assert.deepEqual(at(by["mate-block"].fen).moves(), ["Bf1"]);
  for (const id of ["special-castle-allowed", "castle-check", "special-c1"]) assert.ok(!at(by[id].fen).moves().includes("O-O"), id);
  assert.ok(at(by["castle-check"].fen).inCheck());
  for (const id of ["results-1", "mate-c3"]) assert.ok(at(by[id].fen).isStalemate(), id);
  for (const id of ["draw-dead", "special-c4", "special-two-kings"]) assert.ok(at(by[id].fen).isInsufficientMaterial(), id);
  assert.ok(!at(by["draw-dead-pawn"].fen).isInsufficientMaterial());
  assert.deepEqual(at(by["pawn-blocked"].fen).moves(), []);
  // which piece gives check, which piece is attacked
  const hits = (f, from, side) => at(turn(f, side)).moves({ square: from, verbose: true }).filter(m => m.captured).map(m => m.to);
  assert.deepEqual(hits(by["threat-see"].fen, "b7", "b"), ["e4"]); assert.deepEqual(hits(by["capture-c4"].fen, "e4", "b"), ["g3"]);
  assert.deepEqual(hits(by["capture-c2"].fen, "d4", "w").sort(), ["c5", "e5"]);
  assert.ok(at(by["check-who"].fen).inCheck()); const w = at(by["check-who"].fen); w.remove("b5"); assert.ok(!w.inCheck());
  // the knight is safe exactly on the squares accepted
  const a = by["threat-away"];
  at(a.fen).moves({ square: "d4", verbose: true }).forEach(m => { const c = at(a.fen); c.move(m); assert.equal(c.moves({ verbose: true }).some(x => x.to === m.to), !a.lines.some(l => l[0] === "d4" + m.to), m.to); });
  // every stalemate a learner can run into is named as one
  for (const [, s] of steps.filter(x => x[1].type === "move")) for (const m of at(s.fen).moves({ verbose: true })) {
    const c = at(s.fen); c.move(m); if (/k/.test(s.fen.split(" ")[0]) && c.isStalemate()) assert.ok(s.wrong && s.wrong[uci(m)], s.id + " " + m.san);
  }
  // moves with check: exactly the two that count
  const g = by["mate-give-check"]; assert.deepEqual(at(g.fen).moves({ verbose: true }).filter(m => /\+/.test(m.san)).map(uci).sort(), ["a1a8", "a1e1"]);
  // the threat: after every accepted move Qxf7 is no checkmate, after every other move it is (or a piece is lost at once)
  const t = by["game-threat"];
  const mateAfter = u => { const x = at(t.fen); x.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: "q" }); let m; try { m = x.move({ from: "h5", to: "f7" }); } catch (e) { return false; } return !!m && x.isCheckmate(); };
  t.lines.forEach(l => assert.ok(!mateAfter(l[0]), l[0]));
  const rest = at(t.fen).moves({ verbose: true }).map(uci).filter(u => !t.lines.some(l => l[0] === u));
  assert.deepEqual(rest.filter(u => !mateAfter(u) && !t.wrong[u]), []);
  const k = at(t.fen); k.move("Ke7"); assert.ok(k.move("Qxf7+")); assert.ok(!k.moves().includes("Kxf7"));
});
