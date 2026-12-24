// Chess Skills Assessment: the exercises chosen and the method, tried out with simulated learners.
const test = require("node:test");
const assert = require("node:assert/strict");
const { report, run, col, pool } = require("../../tools/assessment/simulate.js");
const { merge, Model } = globalThis.QGZPlacement;
const by = Object.fromEntries(col.puzzles.map(p => [p.id, p]));

test("exercises: they exist, one clear answer each, not easy to guess; every unit and level is there", () => {
  const ids = Object.keys(pool.items);
  for (const id of ids) {
    const p = by[id]; assert.ok(p, id + " is not in puzzles.json: run tools/assessment/build.py");
    assert.ok(["move", "choice"].includes(p.answer.type), id);
    if (p.answer.type === "choice") {
      const o = p.answer.options;
      assert.equal(new Set(o.map(x => x.label.en)).size, o.length, id); assert.equal(new Set(o.map(x => x.label.de)).size, o.length, id);
      const ok = o.filter(x => x.ok).length; assert.ok(ok > 0 && ok * 3 <= o.length, id);
    }
  }
  for (const t of col.tracks) {
    const mine = ids.map(i => by[i]).filter(p => p.track === t.id);
    t.topics.forEach(u => assert.ok(mine.filter(p => p.topic === u.id).length >= 6, t.id + "/" + u.id));
    for (const lv of [1, 2, 3, 4]) assert.ok(mine.filter(p => p.level === lv).length >= 6, t.id + " level " + lv);
  }
});
test("method: finds the right place, is careful, guessing opens nothing", () => {
  const r = report(400);
  for (const [k, x] of Object.entries(r)) {
    assert.ok(x.near >= 74 && x.tooFar <= 9, k + " " + JSON.stringify(x));
    assert.ok(x.guessingStartsAt1or2 >= 97, k);
    assert.ok(x.length <= 9, k); assert.ok(x.kinds >= (k === "tactics" ? 1.8 : 2.5), k);
    assert.ok(x.unitTest.able >= 78 && x.unitTest.notAble <= 10 && x.unitTest.guessing <= 2, k + " " + JSON.stringify(x.unitTest));
  }
});
test("method: all right reaches the end, all wrong stays at the first unit, one lucky answer opens nothing", () => {
  for (const t of col.tracks) {
    const best = run(t.id, null, { th: 30 }), none = run(t.id, null, { th: -30 });
    assert.ok(best.start >= t.topics.length - 2, t.id); assert.ok(none.start === 0 && none.log.length <= 6);
    const m = new Model(t.topics.length); for (let i = 0; i < 5; i++) m.answer({ u: 4, lv: 4, k: "x", g: .05 }, i === 2); assert.equal(m.start(), 0);
  }
  // the test for one unit asks only about earlier units
  for (let u = 1; u < 6; u++) assert.ok(run("tactics", u, { th: 3 }).log.every(([it]) => it.u < u));
});
test("two copies are joined: newest result of each category, the longer test, none that has ended", () => {
  const a = { _t: 5, res: { tactics: { at: 9, n: 3 }, openings: { at: 1, n: 1, use: 4 } }, asked: { tactics: ["a", "b"] }, run: { at: 20, queue: ["tactics"], i: 0, ans: [1, 2] } };
  const b = { _t: 6, res: { tactics: { at: 7, n: 5 }, openings: { at: 1, n: 1 } }, asked: { tactics: ["b", "c"] }, run: { at: 20, queue: ["tactics"], i: 0, ans: [1] } };
  for (const m of [merge(a, b), merge(b, a)]) {
    assert.equal(m.res.tactics.n, 3); assert.equal(m.res.openings.use, 4); assert.deepEqual(m.asked.tactics.slice().sort(), ["a", "b", "c"]); assert.equal(m.run.ans.length, 2);
  }
  assert.equal(merge(a, { _t: 7, ended: 25 }).run, undefined);
  assert.equal(merge({ _t: 1, ended: 10 }, a).run.at, 20);
});
