// Chess Fundamentals (data/fundamentals.json): texts, legal positions and solutions, checked with chess.js.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs"), path = require("path");
const { loadCore, ROOT } = require("../helpers");
loadCore();
const Chess = globalThis.Chess;
const DATA = JSON.parse(fs.readFileSync(path.join(ROOT, "data/fundamentals.json"), "utf8"));
const steps = DATA.topics.flatMap(t => t.steps.map(s => [t, s]));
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
    if (s.type !== "learn") { assert.ok(s.task && s.why && s.hints.length, s.id); }
  }
});
test("move steps: solutions are legal, mates are mates, wrong moves with a text are legal and wrong", () => {
  for (const [, s] of steps.filter(x => x[1].type === "move")) {
    s.lines.forEach(l => { const c = at(s.fen); l.forEach(u => assert.ok(c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] }), s.id)); if (s.mate) assert.ok(c.isCheckmate(), s.id); });
    if (s.prompts) assert.equal(s.prompts.length, (s.lines[0].length - 1) / 2);
    const legal = at(s.fen).moves({ verbose: true }).map(uci);
    Object.keys(s.wrong || {}).forEach(u => { assert.ok(legal.includes(u), s.id + u); assert.ok(!s.lines.some(l => l[0] === u)); });
  }
});
test("the squares asked for are exactly the squares the piece can reach", () => {
  const by = Object.fromEntries(steps.map(x => [x[1].id, x[1]]));
  for (const [id, from] of [["pieces-rook-go", "a1"], ["pieces-bishop-go", "c1"], ["pieces-king-go", "e1"], ["pieces-knight-corner", "a1"], ["pieces-knight-jump", "g1"], ["pieces-pawn-first", "e2"], ["mate-run", "e1"]])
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
  assert.ok(!at(by["special-castle-allowed"].fen).moves().includes("O-O"));
  const c = at(by["mate-not-stalemate"].fen); c.move("Qf7"); assert.ok(c.isStalemate());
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
