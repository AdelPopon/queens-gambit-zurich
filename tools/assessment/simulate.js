// Tries out the method of the Chess Skills Assessment with simulated learners and the real exercises.
//   node tools/assessment/simulate.js [learners per case]
// The learners answer with chances that rise with ability, like in the method, but their knowledge is drawn
// differently (gaps, single known units, other steepness). This shows whether the method is consistent and
// careful. It is no proof with real people.
// Limits: tests/data/assessment.test.js.
const fs = require("fs"), path = require("path"), ROOT = path.join(__dirname, "..", "..");
require(path.join(ROOT, "js/puzzles/placement.js"));
const { Model, items, pick, diff, need } = globalThis.QGZPlacement;
const col = JSON.parse(fs.readFileSync(path.join(ROOT, "data/puzzles.json"))), pool = JSON.parse(fs.readFileSync(path.join(ROOT, "data/assessment.json")));
const gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());

/* who.at: ability in each unit; steep: how sharply right answers follow from ability; guess: only guesses;
   force: [number of the exercise, answer] */
function run(track, unit, who) {
  const tr = col.tracks.find(t => t.id === track), list = items(col, pool, tr, unit), n = tr.topics.length, m = new Model(n, unit), used = {}, log = [];
  while (!m.end()) {
    const it = pick(m, list, used, {}, {}); used[it.id] = 1;
    const c = who.guess ? it.g : it.g + (.95 - it.g) / (1 + Math.exp(-(who.steep || 1.6) * (who.at[it.u] - diff(it.u, it.lv, n))));
    const ok = who.force && who.force[0] === log.length ? who.force[1] : Math.random() < c;
    log.push([it, ok]); m.answer(it, ok);
  }
  return { m, log, n, start: m.start() };
}
const person = (n, th, rough, gaps = [], low = -1) => Array.from({ length: n }, (_, u) => gaps.includes(u) ? low : th + gauss() * rough);
/* the unit such a person should start with: the first one not known */
const right = at => { const n = at.length; let s = 0; while (s < n - 1 && at[s] >= need(s, n)) s++; return s; };

/* the percentage of a category: against the share such a person would really solve (all units, all levels) */
const real = (at, steep) => { const n = at.length; let s = 0; at.forEach((a, u) => [1, 2, 3, 4].forEach(lv => { s += 1 / (1 + Math.exp(-(steep || 1.6) * (a - diff(u, lv, n)))); })); return 25 * s / n; };
function percent(N) {
  const out = {}, avg = a => a.reduce((x, y) => x + y, 0) / a.length;
  for (const t of col.tracks) for (const steep of [1.6, 1]) {
    const T = [], P = [], again = []; let inside = 0;
    for (let i = 0; i < N; i++) {
      const at = person(t.topics.length, -.5 + 5.5 * i / N, .8), x = real(at, steep), s = run(t.id, null, { at, steep }).m.score();
      T.push(x); P.push(s.p); again.push(run(t.id, null, { at, steep }).m.score().p); if (x >= s.lo && x <= s.hi) inside++;
    }
    const cor = (a, b) => { const A = avg(a), B = avg(b), v = (x, m) => avg(x.map(y => (y - m) ** 2)); return +(avg(a.map((x, i) => (x - A) * (b[i] - B))) / Math.sqrt(v(a, A) * v(b, B))).toFixed(2); };
    out[t.id + (steep === 1 ? " (flat)" : "")] = { correlation: cor(T, P), sameTestAgain: cor(P, again), meanError: +avg(T.map((x, i) => Math.abs(x - P[i]))).toFixed(1), insideRange: Math.round(100 * inside / N), guessing: +avg(Array.from({ length: 40 }, () => run(t.id, null, { guess: 1 }).m.score().p)).toFixed(1), values: new Set(P).size };
  }
  return out;
}

function report(N) {
  const out = {}, pc = x => Math.round(1000 * x / N) / 10;
  for (const t of col.tracks) {
    const n = t.topics.length, o = out[t.id] = {};
    const group = (make, steep) => {
      const r = { near: 0, far: 0, early: 0, q: 0, skipped: 0, kinds: 0, levels: {} };
      for (let i = 0; i < N; i++) {
        const at = make(i), x = run(t.id, null, { at, steep }), d = x.start - right(at);
        if (Math.abs(d) <= 1) r.near++; if (d > 1) r.far++; if (d < -1) r.early++;
        r.q += x.log.length; r.kinds += new Set(x.log.map(l => l[0].k)).size; x.log.forEach(l => { r.levels[l[0].lv] = (r.levels[l[0].lv] || 0) + 1; });
        // units skipped although clearly not known
        r.skipped += at.slice(0, x.start).filter((a, u) => a < need(u, n) - .5).length;
      }
      return { withinOne: pc(r.near), tooFar: pc(r.far), tooEarly: pc(r.early), length: +(r.q / N).toFixed(1), unknownUnitsSkipped: +(r.skipped / N).toFixed(2), kinds: +(r.kinds / N).toFixed(1), levels: r.levels };
    };
    o.beginner = group(() => person(n, 0, .6)); o.middle = group(i => person(n, 1.6 + 1.6 * i / N, .8)); o.strong = group(() => person(n, 4.5, .6)); o.flat = group(i => person(n, 1.6 + 1.6 * i / N, .8), 1);
    // one gap in the middle of a well known category: where does the test start?
    const gap = Math.floor(n / 3), g = { at: 0, past: 0 };
    for (let i = 0; i < N; i++) { const s = run(t.id, null, { at: person(n, 3.8, .4, [gap], .3) }).start; if (Math.abs(s - gap) <= 1) g.at++; if (s > gap) g.past++; }
    o.gap = { unit: gap + 1, foundWithinOne: pc(g.at), past: pc(g.past) };
    // one single wrong answer of somebody who knows it all; one single right answer of somebody who knows little
    let slip = 0, luck = 0, guess = 0;
    for (let i = 0; i < N; i++) {
      if (run(t.id, null, { at: person(n, 6, 0), force: [i % 6, false] }).start < n - 3) slip++;
      if (run(t.id, null, { at: person(n, -.5, 0), force: [i % 6, true] }).start > 1) luck++;
      if (run(t.id, null, { guess: 1 }).start > 1) guess++;
    }
    o.oneSlipCostsMoreThan2Units = pc(slip); o.oneLuckyAnswerOpensMoreThan1 = pc(luck); o.guessingOpensMoreThan1 = pc(guess);
    // the test for one unit
    const u = { able: 0, notAble: 0, lacksUnitBefore: 0, guessing: 0 }; let q = 0;
    for (let i = 0; i < N; i++) {
      const k = 1 + i % (n - 1), w = { able: { at: person(n, 3.6, .4) }, notAble: { at: person(n, .6, .4) }, lacksUnitBefore: { at: person(n, 3.6, .4, [k - 1], .3) }, guessing: { guess: 1 } };
      Object.keys(w).forEach(c => { const x = run(t.id, k, w[c]); if (x.m.passed()) u[c]++; q += x.log.length; });
    }
    o.unitTest = { able: pc(u.able), notAble: pc(u.notAble), lacksUnitBefore: pc(u.lacksUnitBefore), guessing: pc(u.guessing), length: +(q / 4 / N).toFixed(1) };
  }
  return out;
}
module.exports = { report, percent, run, person, col, pool };
if (require.main === module) { console.log("\nPercentages"); for (const [k, v] of Object.entries(percent(+process.argv[2] || 500))) console.log("  " + k.padEnd(28), JSON.stringify(v)); }
if (require.main === module) for (const [k, x] of Object.entries(report(+process.argv[2] || 500))) { console.log("\n" + k); for (const [c, v] of Object.entries(x)) console.log("  " + c.padEnd(28), JSON.stringify(v)); }
