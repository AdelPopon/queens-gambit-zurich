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
test("exercises: one board only; moves that also count are moves of the exercise", () => {
  for (const id of Object.keys(pool.items)) assert.ok(!by[id].compare, id);
  for (const [id, ms] of Object.entries(pool.good)) { assert.ok(pool.items[id], id); ms.forEach(m => assert.ok(by[id].answer.goodMoves.some(g => g.move === m), id)); }
});
test("method: careful, finds gaps, one answer does not decide, guessing opens nothing", () => {
  for (const [k, x] of Object.entries(report(200))) {
    const s = k + " " + JSON.stringify(x);
    assert.ok(x.beginner.withinOne >= 95 && x.beginner.length <= 7, s);
    assert.ok(x.strong.withinOne >= 80 && x.strong.length <= 11.5, s);
    assert.ok(x.middle.withinOne >= 42 && x.middle.unknownUnitsSkipped <= .25, s);
    assert.ok(x.flat.unknownUnitsSkipped <= .35, s);
    assert.ok(x.gap.past <= 62, s);
    assert.ok(x.oneSlipCostsMoreThan2Units <= 25 && x.oneLuckyAnswerOpensMoreThan1 <= 5 && x.guessingOpensMoreThan1 <= 3, s);
    assert.ok(x.unitTest.able >= 80 && x.unitTest.notAble <= 15 && x.unitTest.lacksUnitBefore <= 40 && x.unitTest.guessing <= 6, s);
  }
});
test("method: all right reaches the end, all wrong stays at the first unit, one right answer opens nothing", () => {
  for (const t of col.tracks) {
    const n = t.topics.length, all = th => Array(n).fill(th);
    let far = 0; for (let i = 0; i < 20; i++) if (run(t.id, null, { at: all(30) }).start >= n - 2) far++;
    assert.ok(far >= 14, t.id + far);
    const none = run(t.id, null, { at: all(-30) }); assert.ok(none.log.length <= 12);
    const m = new Model(n); for (let i = 0; i < 5; i++) m.answer({ u: i, lv: 4, k: "x", g: .05 }, i === 2); assert.equal(m.start(), 0); assert.deepEqual(m.extra(), []);
    // a later unit known, an earlier one not: the start is the gap, the later one opens too
    const g = new Model(n); [0, 0, 2, 2].forEach(u => g.answer({ u, lv: 3, k: "x", g: .05 }, true)); [1, 1].forEach(u => g.answer({ u, lv: 2, k: "x", g: .05 }, false));
    assert.equal(g.start(), 1); assert.deepEqual(g.extra(), [2]);
  }
  // the test for one unit asks only about the units right before it
  for (let u = 1; u < 8; u++) assert.ok(run("tactics", u, { at: Array(9).fill(3) }).log.every(([it]) => it.u < u && it.u >= u - 3));
});
test("two copies are joined: newest result of each category, the longer test, none that has ended", () => {
  const a = { _t: 5, res: { tactics: { at: 9, n: 3 }, openings: { at: 1, n: 1, use: 4 } }, asked: { tactics: ["a", "b"] }, run: { at: 20, queue: ["tactics"], i: 0, ans: [1, 2] } };
  const b = { _t: 6, res: { tactics: { at: 7, n: 5 }, openings: { at: 1, n: 1 } }, asked: { tactics: ["b", "c"] }, run: { at: 20, queue: ["tactics"], i: 0, ans: [1] } };
  for (const m of [merge(a, b), merge(b, a)]) {
    assert.equal(m.res.tactics.n, 3); assert.equal(m.res.openings.use, 4); assert.deepEqual(m.asked.tactics.slice().sort(), ["a", "b", "c"]); assert.equal(m.run.ans.length, 2);
  }
  assert.equal(merge(a, { _t: 7, ended: [20] }).run, undefined);
  assert.equal(merge({ _t: 1, ended: [30] }, a).run.at, 20);               // another test, even with a clock that is ahead
  const u = merge(a, { _t: 8, urun: { at: 3, queue: ["openings"], unit: 2, i: 0, ans: [] } }); assert.ok(u.run && u.urun);
});
