// Puzzles mode data (data/training-puzzles.json): distribution, unique ids and
// positions, legal positions and moves, side to move, mate lines end in mate.
// The engine check is done by tools/training-puzzles/validate.py.
const test = require("node:test");
const assert = require("node:assert");
const path = require("path");
const { ROOT } = require("../helpers");
require(path.join(ROOT, "js/vendor/chess.js"));
const DATA = require(path.join(ROOT, "data/training-puzzles.json"));
const P = DATA.puzzles;

const TARGET = {
  mate: { easy: 34, medium: 77, hard: 59 }, material: { easy: 34, medium: 76, hard: 60 },
  best: { easy: 20, medium: 45, hard: 35 }, defence: { easy: 12, medium: 27, hard: 21 },
};

test("500 puzzles in the agreed distribution", () => {
  assert.strictEqual(P.length, 500);
  for (const [g, lv] of Object.entries(TARGET)) for (const [l, n] of Object.entries(lv)) {
    assert.strictEqual(P.filter(p => p.goal === g && p.level === l).length, n, `${g} ${l}`);
  }
});

test("ids and positions are unique", () => {
  assert.strictEqual(new Set(P.map(p => p.id)).size, P.length);
  assert.strictEqual(new Set(P.map(p => p.fen.split(" ").slice(0, 2).join(" "))).size, P.length);
  P.forEach(p => assert.match(p.id, /^qp-[0-9a-f]{8}$/));
});

test("legal positions, legal moves, lines start and end with the learner", () => {
  for (const p of P) {
    const c = new globalThis.Chess(p.fen);
    assert.ok(p.moves.length % 2 === 1, p.id + " odd number of moves");
    if (p.last) assert.match(p.last, /^[a-h][1-8][a-h][1-8][qrbn]?$/);
    for (const u of p.moves) {
      const m = c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] || "q" });
      assert.ok(m, `${p.id}: ${u} legal`);
    }
    if (p.goal === "mate") assert.ok(c.isCheckmate(), p.id + " ends in mate");
    else assert.ok(!c.isGameOver(), p.id + " game not over");
  }
});
