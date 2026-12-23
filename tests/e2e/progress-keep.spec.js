// The catalogue grows (new exercises, changed levels): nothing a player has reached may be lost.
// The same progress is read twice with the real Learning Path code: first with the catalogue as it
// was before (rebuilt from "since" and "was"), then with today's. See keepProgress() in path.js.
const { test, expect, BASE, PAGES } = require("./fixtures");
const fs = require("fs"), path = require("path");
const NOW = require("../../data/puzzles.json");
/* the catalogue as it was at number c: no newer exercises, and the level each one had then */
function catalogue(c) {
  const o = JSON.parse(JSON.stringify(NOW));
  if (c > 1) o.catalogue = c; else delete o.catalogue;
  o.puzzles = o.puzzles.filter(p => (p.since || 1) <= c);
  o.puzzles.forEach(p => {
    const k = Object.keys(p.was || {}).map(Number).filter(n => n >= c).sort((a, b) => a - b)[0];
    if (k) p.level = p.was[k];
    const earlier = Object.fromEntries(Object.entries(p.was || {}).filter(([n]) => n < c));
    if (Object.keys(earlier).length) p.was = earlier; else delete p.was;
  });
  // a unit that came later (Queen endgames, phase 5) did not exist yet
  o.tracks.forEach(t => { t.topics = t.topics.filter(tp => o.puzzles.some(p => p.track === t.id && p.topic === tp.id)); });
  return o;
}
const OLD = catalogue(1);

/* the page with one of the two catalogues; the Learning Path object is made reachable for the test */
async function open(page, col, st) {
  await page.unroute("**/data/puzzles.json*").catch(() => {});
  await page.unroute("**/data/puzzles-index.json*").catch(() => {});
  await page.route("**/data/puzzles-index.json*", r => r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ ...col,
    puzzles: col.puzzles.map(({ id, track, topic, level, skill, checkpoint, final, since, was }) => ({ id, track, topic, level, skill, checkpoint, final, since, was })) }) }));
  await page.route("**/data/puzzles.json*", r => r.fulfill({ status: 200, body: JSON.stringify(col), contentType: "application/json" }));
  await page.route("**/js/puzzles/path.js*", r => r.fulfill({
    status: 200, contentType: "text/javascript",
    body: fs.readFileSync(path.join(__dirname, "../../js/puzzles/path.js"), "utf8").replace("var p = new Path(box, ctx);", "var p = window.__path = new Path(box, ctx);")
  }));
  await page.goto(BASE + PAGES.en);
  if (st) await page.evaluate(v => localStorage.setItem("qgz-pz-path", JSON.stringify(v)), st);
  await page.goto(BASE + PAGES.en + "?mode=path");
  await expect(page.locator(".pzl-unit").first()).toBeVisible();
}
/* state of every unit and final unit, on every path and level, and the skills */
const states = page => page.evaluate(() => {
  const p = window.__path, keep = p.st.level, out = {};
  p.col.tracks.forEach(t => ["all", "l1", "l2", "l3", "l4"].forEach(lv => {
    p.st.level = lv;
    p.units(t.id).forEach(u => { out[`${t.id}/${u.id}/${lv}`] = u.state; });
    out[`${t.id}/final/${lv}`] = p.finalOpen(t.id) ? "available" : "locked";
  }));
  p.st.level = keep;
  return out;
});
const RANK = { locked: 0, available: 1, progress: 2, completed: 3 };

function progress(seed, OLD) {
  let x = seed; const rnd = () => (x = (x * 16807) % 2147483647) / 2147483647;
  const done = {}, stats = {};
  for (const t of OLD.tracks) {
    const reach = Math.floor(rnd() * (t.topics.length + 1));
    t.topics.forEach((tp, i) => {
      const share = i < reach ? 1 : i === reach ? rnd() : rnd() < .15 ? .3 : 0;
      OLD.puzzles.filter(p => p.track === t.id && p.topic === tp.id && !p.final).forEach(p => {
        if (rnd() < share) { done[p.id] = 1; stats[p.id] = { tries: 1, sum: 1, f: 1, v: 1, alone: 1, help: 0, shown: 0, last: 1 }; }
      });
    });
  }
  return { done, stats, checks: {}, level: "all" };
}

for (let c = 1; c < NOW.catalogue; c++) test(`growing catalogue: no unit is lost or locked again, on any path and level (from catalogue ${c})`, async ({ page }) => {
  const OLD = catalogue(c);
  const level3 = {}, everything = {};
  OLD.puzzles.forEach(p => { if (p.final) return; everything[p.id] = 1; if (p.level === 3) level3[p.id] = 1; });
  const cases = [1, 22, 333, 4444].map(n => progress(n, OLD)).concat([{ done: level3, stats: {}, checks: {} }, { done: everything, stats: {}, checks: {} }]);
  for (const [i, st] of cases.entries()) {
    await open(page, OLD, st);
    const before = await states(page);
    await open(page, NOW, st);
    const after = await states(page);
    for (const k of Object.keys(before)) {
      if (before[k] === "completed") expect(after[k] || "completed", `case ${i}: ${k} was completed`).toBe("completed");
      else if (before[k] !== "locked") expect(RANK[after[k] || "available"], `case ${i}: ${k} was ${before[k]}`).toBeGreaterThan(0);
    }
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("qgz-pz-path")));
    expect(Object.keys(saved.done).sort()).toEqual(Object.keys(st.done).sort());
    expect(saved.cat).toBe(NOW.catalogue);
    // the same on the next visit
    await page.reload();
    await expect(page.locator(".pzl-unit").first()).toBeVisible();
    expect(await states(page)).toEqual(after);
  }
  expect(Object.keys(everything).length).toBeGreaterThan(400);
});

test("growing catalogue: mastered points stay the same, the programme only grows, a new player starts normally", async ({ page }) => {
  const st = progress(22, OLD);
  const skills = () => page.evaluate(() => { const p = window.__path, s = p.skillScores(), o = {};
    Object.keys(s).forEach(k => { o[k] = { pts: Math.round(s[k].pts * 1e6), n: s[k].n, count: s[k].count }; }); return o; });
  // growth alone (the same levels as today): what was mastered keeps its points, the programme grows
  const GROW = JSON.parse(JSON.stringify(OLD)), lvNow = Object.fromEntries(NOW.puzzles.map(p => [p.id, p.level]));
  GROW.puzzles.forEach(p => { p.level = lvNow[p.id]; });
  await open(page, GROW, st);
  const before = await skills();
  await open(page, NOW, st);
  const after = await skills();
  for (const k of Object.keys(before)) {
    expect(after[k].pts, k).toBe(before[k].pts);
    expect(after[k].n, k).toBe(before[k].n);
    expect(after[k].count, k).toBeGreaterThanOrEqual(before[k].count);
  }
  // new player: only the first unit of each path is open
  await page.evaluate(() => localStorage.removeItem("qgz-pz-path"));
  await page.reload();
  await expect(page.locator(".pzl-unit").first()).toBeVisible();
  const s = await states(page);
  for (const t of NOW.tracks) t.topics.forEach((tp, i) => expect(s[`${t.id}/${tp.id}/all`]).toBe(i ? "locked" : "available"));
});

test("two devices joined: a unit finished half here and half there counts as completed", async ({ page }) => {
  const unit = OLD.puzzles.filter(p => p.track === "tactics" && p.topic === "safety" && !p.checkpoint && !p.final).map(p => p.id);
  const half = i => Object.fromEntries(unit.filter((_, n) => n % 2 === i).map(id => [id, 1]));
  await open(page, NOW, { done: half(0), stats: {}, checks: {}, _t: 1 });
  const a = await page.evaluate(() => JSON.parse(localStorage.getItem("qgz-pz-path")));
  expect(a.cat).toBe(NOW.catalogue);
  // the other copy: from an older page (no "cat") and from today's page
  for (const extra of [{}, { cat: NOW.catalogue }]) {
    const m = await page.evaluate(([x, y]) => window.QGZSync.merge({ "qgz-pz-path": x }, { "qgz-pz-path": y })["qgz-pz-path"], [a, { done: half(1), stats: {}, checks: {}, _t: 2, ...extra }]);
    expect(m.cat).toBe(0);
    await open(page, NOW, m);
    expect((await states(page))["tactics/safety/all"]).toBe("completed");
    // looked at once: joining it again with either copy does not start over
    const seen = await page.evaluate(() => JSON.parse(localStorage.getItem("qgz-pz-path")));
    const again = await page.evaluate(([x, y]) => window.QGZSync.merge({ "qgz-pz-path": x }, { "qgz-pz-path": y })["qgz-pz-path"], [seen, m]);
    expect(again.cat).toBe(NOW.catalogue);
    expect(again.ud).toEqual(seen.ud);
    expect(again.op).toEqual(seen.op);
  }
});

test("a second device still runs the page from before: what it joins or adds is looked at again", async ({ page }) => {
  const unit = OLD.puzzles.filter(p => p.track === "tactics" && p.topic === "safety" && !p.checkpoint && !p.final).map(p => p.id);
  const pick = ids => Object.fromEntries(ids.map(id => [id, 1]));
  await open(page, NOW, { done: pick(unit.slice(1)), stats: {}, checks: {}, _t: 9 });
  const st = await page.evaluate(() => JSON.parse(localStorage.getItem("qgz-pz-path")));
  expect((await states(page))["tactics/safety/all"]).toBe("progress");
  // the old page copies the newer record whole (with "cat") and adds results without knowing the marks
  const old = JSON.parse(JSON.stringify(st));
  old.done[unit[0]] = 1; old.stats[unit[0]] = { tries: 1, sum: 1, f: 1, v: 1 }; old._t = 99;
  for (const back of [old, await page.evaluate(([x, y]) => window.QGZSync.merge({ "qgz-pz-path": x }, { "qgz-pz-path": y })["qgz-pz-path"], [st, old])]) {
    await open(page, NOW, back);
    const s = await states(page);
    expect(s["tactics/safety/all"]).toBe("completed");
    expect(s["tactics/mate/all"]).not.toBe("locked");
  }
  // a checkpoint result that only the other device has counts as something new, too
  const m = await page.evaluate(([x, y]) => window.QGZSync.merge({ "qgz-pz-path": x }, { "qgz-pz-path": y })["qgz-pz-path"], [st, { done: {}, stats: {}, checks: { "tactics/safety": { at: 1 } } }]);
  expect(m.cat).toBe(0);
});

test("every new exercise and every changed level is marked for keepProgress", async () => {
  expect(NOW.puzzles.filter(p => p.since > NOW.catalogue)).toEqual([]);
  // checkpoints and final units do not change; only a new unit brings its own checkpoint
  const added = NOW.puzzles.filter(p => p.checkpoint || p.final).filter(p => p.since || p.was);
  expect(added.map(p => p.id)).toEqual(["e5-cp-queen-defence", "e5-cp-queen-order"]);
  added.forEach(p => expect(NOW.puzzles.filter(q => q.topic === p.topic && !q.since)).toEqual([]));
  expect(OLD.puzzles.length).toBe(599);   // the catalogue of 22.12.2026, before phase 2
  const levels = o => { const lv = [0, 0, 0, 0, 0]; o.puzzles.filter(p => !p.final).forEach(p => lv[p.level]++); return lv.slice(1); };
  expect(levels(OLD)).toEqual([79, 150, 170, 100]);
  expect(catalogue(2).puzzles.length).toBe(667);   // after phase 2, before phase 3
  expect(levels(catalogue(2))).toEqual([91, 188, 191, 97]);
  expect(catalogue(3).puzzles.length).toBe(705);   // after phase 3, before phase 4
  expect(levels(catalogue(3))).toEqual([101, 212, 213, 79]);
  expect(catalogue(4).puzzles.length).toBe(764);   // after phase 4, before phase 5
  expect(levels(catalogue(4))).toEqual([110, 244, 242, 68]);
});
