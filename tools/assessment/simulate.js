// Tries out the method of the Chess Skills Assessment with simulated learners and the real exercises.
//   node tools/assessment/simulate.js [learners per case] [how unevenly the units are known, 0.6]
// Used by tests/data/assessment.test.js with fixed limits.
const fs = require("fs"), path = require("path"), ROOT = path.join(__dirname, "..", "..");
require(path.join(ROOT, "js/puzzles/placement.js"));
const { Model, items, pick, chance } = globalThis.QGZPlacement;
const col = JSON.parse(fs.readFileSync(path.join(ROOT, "data/puzzles.json"))), pool = JSON.parse(fs.readFileSync(path.join(ROOT, "data/assessment.json")));
const gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());

/* who: ability th; rough = how unevenly the units are known (standard deviation per unit); guess = only guesses */
function run(track, unit, who, flip) {
  const tr = col.tracks.find(t => t.id === track), list = items(col, pool, tr, unit), n = tr.topics.length, m = new Model(n, unit), used = {}, log = [];
  const per = tr.topics.map(() => gauss() * (who.rough || 0));
  while (!m.end()) {
    const it = pick(m, list, used, {}, {}); used[it.id] = 1;
    const c = who.guess ? it.g : chance(who.th + per[it.u], it, n);
    let ok = Math.random() < c; log.push([it, ok]); m.answer(it, ok);
  }
  // the same answers with one of them the other way round
  let jump = 0;
  if (flip) log.forEach((_, i) => { const x = new Model(n, unit); log.forEach(([it, ok], j) => x.answer(it, i === j ? !ok : ok)); jump = Math.max(jump, Math.abs(x.start() - m.start())); });
  return { m, log, n, jump, start: m.start() };
}
const right = (m, th) => { let s = 0; while (s < m.n - 1 && th >= m.need(s + 1)) s++; return s; };

function report(N, rough = .6) {
  const out = {};
  for (const t of col.tracks) {
    const r = { near: 0, far: 0, low: 0, q: 0, all: 0, jump2: 0, jumpMax: 0, kinds: 0, levels: {}, guess: 0, guessMax: 0, byLevel: {} };
    for (let i = 0; i < N; i++) {
      const th = -1 + 7 * i / N, x = run(t.id, null, { th, rough: rough }, true), d = x.start - right(x.m, th);
      r.all++; r.q += x.log.length; if (Math.abs(d) <= 1) r.near++; if (d > 1) r.far++; if (d < -1) r.low++;
      if (x.jump > 2) r.jump2++; r.jumpMax = Math.max(r.jumpMax, x.jump);
      r.kinds += new Set(x.log.map(l => l[0].k)).size; x.log.forEach(l => { r.levels[l[0].lv] = (r.levels[l[0].lv] || 0) + 1; });
    }
    for (let i = 0; i < N; i++) { const s = run(t.id, null, { guess: 1 }).start; if (s <= 1) r.guess++; r.guessMax = Math.max(r.guessMax, s); }
    // the test for one unit: somebody clearly able, clearly not able, guessing
    const u = [0, 0, 0]; let k = 0, q = 0;
    for (let i = 0; i < N; i++) { const n = t.topics.length, unit = 1 + i % (n - 1), need = new Model(n, unit).need(unit); k++; [{ th: need + 1.2, rough: .6 }, { th: need - 1.2, rough: .6 }, { guess: 1 }].forEach((w, j) => { const x = run(t.id, unit, w); if (x.m.passed()) u[j]++; q += x.log.length; }); }
    const pc = x => Math.round(1000 * x / N) / 10;
    out[t.id] = { near: pc(r.near), tooFar: pc(r.far), tooEarly: pc(r.low), length: +(r.q / N).toFixed(1), kinds: +(r.kinds / N).toFixed(1), levels: r.levels, oneAnswerMovesMoreThan2: pc(r.jump2), biggestMove: r.jumpMax, guessingStartsAt1or2: pc(r.guess), guessMax: r.guessMax + 1, unitTest: { able: pc(u[0]), notAble: pc(u[1]), guessing: pc(u[2]), length: +(q / 3 / k).toFixed(1) } };
  }
  return out;
}
module.exports = { report, run, col, pool };
if (require.main === module) console.log(JSON.stringify(report(+process.argv[2] || 1000, +process.argv[3] || .6), null, 1));
