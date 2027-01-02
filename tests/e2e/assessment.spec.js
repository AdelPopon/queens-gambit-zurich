// Chess Skills Assessment (?mode=assess), the test for one unit, onboarding.
const { test, expect, BASE, PAGES } = require("./fixtures");
const DATA = require("../../data/puzzles.json");
const POOL = require("../../data/assessment.json").items;
const byId = Object.fromEntries(DATA.puzzles.map(p => [p.id, p]));
const store = (page, k) => page.evaluate(key => JSON.parse(localStorage.getItem(key)), k);
const put = (page, k, v) => page.evaluate(([k, v]) => localStorage.setItem(k, JSON.stringify(v)), [k, v]);
const sq = (page, s) => page.locator(`.pzs .qb__sq[data-sq="${s}"]`);
const cur = async (page, slot = "run") => byId[(await store(page, "qgz-pz-assess"))[slot].cur];
const units = t => DATA.tracks.find(x => x.id === t).topics.map(x => x.id);
async function move(page, u) {
  await sq(page, u.slice(0, 2)).click(); await sq(page, u.slice(2, 4)).click();
  if (await page.locator(".qb__promo").count()) await page.locator(`.qb__promo [data-p="${u[4] || "q"}"]`).click();
}
/* answers the test on the page until it ends; ok(puzzle, number) says whether to answer right */
async function answer(page, ok, stop, slot) {
  for (let n = 0; n < 60; n++) {
    await page.locator(".pzs-task, .pza-card").first().waitFor();
    if (!await page.locator(".pzs").count()) return n;
    if (stop === n) return n;
    const p = await cur(page, slot);
    expect(POOL[p.id]).toBeTruthy();
    if (!ok(p, n)) await page.waitForTimeout(620);                // the double click guard
    if (ok(p, n)) {
      if (p.answer.type === "choice") await page.locator(`[data-opt="${p.answer.options.find(o => o.ok).id}"]`).click(); else await move(page, p.answer.lines[0][0]);
      // nothing says right or wrong, no help, no explanation
      await expect(page.locator(".pzs .is-right, .pzs .is-wrong, .pzs-msg.is-ok, .pzs-msg.is-bad, .pzs-why, .pzs-hint, [data-help], .pzs-title")).toHaveCount(0);
      await page.locator("[data-commit]").click();
    } else await page.locator("[data-dunno]").click();
  }
}
const latest = async page => { await page.locator("[data-past]").click(); await page.locator("[data-open]").first().click(); };   // newest result, through the list
const only = async (page, keep) => { for (const v of ["principles", "tactics", "endgames", "openings"]) if (!keep.includes(v)) await page.locator(`.pza-pick input[value="${v}"]`).uncheck(); };
const REC = { tries: 1, alone: 1, help: 0, shown: 0, box: 1, sum: 1, v: 1, f: 1, qf: 1, ql: 1, last: 5, due: 5 };
const PATH = { level: "all", track: "principles", done: { "centre-squares": 1 }, stats: { "centre-squares": REC }, checks: { "principles/centre": { at: 3, n: 1, t: 2 } }, un: { "endgames/rook-endings": 3 }, last: { id: "centre-squares", track: "principles", unit: "centre" } };

test("Assessment: result first, nothing opened until it is used; progress, skills and statistics untouched", async ({ page }) => {
  test.setTimeout(120000);
  await page.goto(BASE + PAGES.en);
  await put(page, "qgz-pz-path", PATH);
  await page.goto(BASE + PAGES.en + "?mode=path");
  const skills = await page.locator(".pzl-dev").innerText();
  const before = await store(page, "qgz-pz-path"), act = await store(page, "qgz-pz-activity");
  await page.goto(BASE + PAGES.en);
  await page.locator('[data-begin="assess"]').click();
  await expect(page.locator(".pza-title")).toHaveText("Find your starting point");
  await only(page, ["principles", "tactics"]);
  await page.locator("[data-start]").click();
  const n = await answer(page, p => p.track === "principles");       // knows Principles and Plans, not Tactics
  expect(n).toBeGreaterThanOrEqual(10); expect(n).toBeLessThanOrEqual(24);
  const res = page.locator(".pza-res li");
  await expect(res).toHaveCount(2);
  await expect(page.locator(".pza-over__lv")).toBeVisible(); await expect(page.locator(".pza-over")).toContainText(`${n} exercises · 2 categories`); await expect(page.locator(".pza-over")).toContainText("Not available");
  await expect(res.nth(1)).toContainText("Unit 1 ·"); await expect(res.nth(1).locator(".pza-cat__p")).toHaveText("0%");
  // details closed at first; a topic is in one group only
  await expect(page.locator(".pza-cat__d:visible, .pza-how:visible")).toHaveCount(0);
  await res.nth(0).locator("[data-cat]").click();
  await expect(res.nth(0).locator(".pza-cat__d")).toContainText("Shown"); await expect(res.nth(0).locator(".pza-cat__d")).toContainText("Likely range");
  await page.locator("[data-how]").click(); await expect(page.locator(".pza-how")).toContainText("Elo");
  let st = await store(page, "qgz-pz-path"); const own = await store(page, "qgz-pz-assess");
  expect(st).toEqual(before);
  expect(own.run).toBeUndefined(); expect(own.res.principles.n).toBeGreaterThanOrEqual(6); expect(own.res.tactics.n).toBe(0);
  expect(own.res.principles.p).toBeGreaterThan(75); expect(own.res.principles.p).toBeLessThan(100); expect(own.res.principles.ans.length).toBe(own.res.principles.q);
  // from the beginning: still nothing opened
  await page.locator("[data-beg]").click();
  await expect(page.locator(".pzl-map")).toBeVisible();
  expect((await store(page, "qgz-pz-path")).un).toEqual(PATH.un);
  // the result is still there and can be used later
  await page.locator("[data-place]").click(); await latest(page);
  await page.locator("[data-use]").click();
  const start = units("principles")[own.res.principles.n];
  await expect(page.locator(`[data-unit="${start}"].is-open`)).toBeVisible();
  st = await store(page, "qgz-pz-path");
  for (const k of ["done", "stats", "checks", "last"]) expect(st[k]).toEqual(before[k]);
  expect(Object.keys(st.un).filter(k => k.startsWith("principles/")).length).toBe(own.res.principles.n + 1);
  expect(st.un["endgames/rook-endings"]).toBe(3);
  await expect(page.locator(".pzl-unit.is-completed")).toHaveCount(0);
  expect(await page.locator(".pzl-dev").innerText()).toBe(skills);
  expect(await store(page, "qgz-pz-activity")).toEqual(act);
  await page.locator("[data-continue]").click();
  await expect(page.locator(".pz-meta__topic")).toHaveText(DATA.tracks.find(t => t.id === "principles").topics[own.res.principles.n].title.en);
  // a worse result later locks nothing
  await page.goto(BASE + PAGES.en + "?mode=assess");
  await only(page, ["principles"]); await page.locator("[data-start]").click();
  await answer(page, () => false);
  await expect(page.locator("[data-use]")).toHaveCount(0);
  await page.locator("[data-beg]").click();
  expect((await store(page, "qgz-pz-path")).un).toEqual(st.un);
});

test("Assessment: pause, reload and the other language go on with the same exercise; answers can be changed", async ({ page }) => {
  await page.goto(BASE + PAGES.en + "?mode=assess");
  await only(page, ["openings", "endgames"]);
  await page.locator("[data-start]").click();
  await answer(page, () => true, 3);
  const p = await cur(page);
  await page.locator("[data-pause]").click();
  await expect(page.locator(".pza-paused")).toContainText("Endgames, exercise 4");
  await page.goto(BASE + PAGES.de + "?mode=assess");
  await expect(page.locator(".pza-paused")).toContainText("Aufgabe 4");
  await page.locator("[data-goon]").click();
  await expect(page.locator(".pzs-task")).toHaveText(p.task.de);
  expect((await cur(page)).id).toBe(p.id);
  // an answer waits for "Weiter"
  if (p.answer.type === "choice") {
    await page.locator("[data-opt]").nth(0).click(); await page.locator("[data-opt]").nth(1).click();
    await expect(page.locator(".pzs-opt.is-picked")).toHaveCount(1);
  } else {
    await move(page, p.answer.lines[0][0]);
    await page.locator("[data-again]").click();
    await expect(page.locator("[data-commit]")).toBeDisabled();
  }
  expect((await store(page, "qgz-pz-assess")).run.ans.length).toBe(3);
  await page.locator("[data-pause]").click();
  await page.locator("[data-again]").click();
  await expect(page.locator(".pza-pick")).toBeVisible();
  const o = await store(page, "qgz-pz-assess");
  const m = await page.evaluate(() => window.QGZSync.merge({ "qgz-pz-assess": { _t: 2, ended: [5], run: { at: 9, ans: [1] } } }, { "qgz-pz-assess": { _t: 1, run: { at: 5, ans: [1, 2] }, res: { tactics: { at: 4 } } }, "qgz-pz-later": { a: 1 } }));
  expect([m["qgz-pz-assess"].run.at, m["qgz-pz-assess"].res.tactics.at, m["qgz-pz-later"].a]).toEqual([9, 4, 1]);
  expect([!!o.run, o.ended.length, Object.keys(o.res).length]).toEqual([false, 1, 0]);
});

test("Test for one unit: only earlier units, opens it and those before; failing changes nothing", async ({ page }) => {
  await page.goto(BASE + PAGES.de + "?mode=path");
  const open = async () => { await page.locator('[data-unit="activity"] .pzl-node').click(); await page.locator("[data-unittest]").click(); await page.locator("[data-start]").click(); };
  const asked = [], early = units("principles").slice(0, 3);
  await open();
  expect(await answer(page, p => { asked.push(p.topic); return false; }, undefined, "urun")).toBeLessThanOrEqual(8);
  await expect(page.locator(".pza-title")).toHaveText("Noch nicht");
  expect((await store(page, "qgz-pz-path") || {}).un || {}).toEqual({});
  await page.locator(".pza-acts [data-path]").click();
  await page.reload();
  await open();
  const n = await answer(page, p => { asked.push(p.topic); return true; }, undefined, "urun");
  expect(n).toBeGreaterThanOrEqual(4);
  expect(asked.every(x => early.includes(x))).toBe(true);
  await expect(page.locator(".pza-title")).toHaveText("Einheit geöffnet");
  await page.locator(".pza-acts [data-unit]").click();
  await expect(page.locator('[data-unit="activity"].is-open [data-start]')).toBeEnabled();
  await expect(page.locator('[data-unit="plans"]')).toHaveClass(/is-locked/);
  expect((await store(page, "qgz-pz-path")).done || {}).toEqual({});
  expect((await store(page, "qgz-pz-assess")).res).toEqual({});
});

test("Two tests at once, two tabs, no training time, storage blocked", async ({ page, context }) => {
  test.setTimeout(120000);
  await page.goto(BASE + PAGES.en + "?mode=assess");
  await only(page, ["tactics", "endgames"]); await page.locator("[data-start]").click();
  await answer(page, () => true, 2);
  // a test for one unit does not touch the paused one
  await page.goto(BASE + PAGES.en + "?mode=path");
  await page.locator('[data-unit="development"] .pzl-node').click(); await page.locator("[data-unittest]").click(); await page.locator("[data-start]").click();
  await page.locator(".pzs-task").waitFor();
  let o = await store(page, "qgz-pz-assess");
  expect([o.run.ans.length, o.urun.ans.length]).toEqual([2, 0]);
  // the same test in two tabs: the one behind follows the one ahead
  await page.goto(BASE + PAGES.en + "?mode=assess"); await page.locator("[data-goon]").click(); await page.locator(".pzs-task").waitFor();
  const tab = await context.newPage(); await tab.goto(BASE + PAGES.en + "?mode=assess"); await tab.locator("[data-goon]").click();
  await answer(tab, () => true, 2);
  expect((await store(page, "qgz-pz-assess")).run.ans.length).toBe(4);
  await page.waitForTimeout(620); await page.locator("[data-dunno]").click();
  await expect(page.locator("[data-n]")).toContainText("Exercise 5");
  expect((await store(page, "qgz-pz-assess")).run.ans.length).toBe(4);
  // ended in one tab: the other one stops
  await tab.locator("[data-pause]").click(); await tab.locator("[data-again]").click();
  await page.waitForTimeout(620); await page.locator("[data-dunno]").click();
  await expect(page.locator(".pza-pick")).toBeVisible();
  expect((await store(page, "qgz-pz-assess")).run).toBeUndefined();
  await tab.close();
  // blocked storage: the result still comes
  await page.addInitScript(() => { for (const f of ["setItem", "getItem"]) { const old = Storage.prototype[f]; Storage.prototype[f] = function (k) { if (/^qgz/.test(k)) throw new Error("blocked"); return old.apply(this, arguments); }; } });
  await page.goto(BASE + PAGES.en + "?mode=assess");
  await only(page, ["tactics", "endgames"]); await page.locator("[data-start]").click();
  for (let n = 0; n < 24 && !await page.locator(".pza-res").count(); n++) { await page.waitForTimeout(650); await page.locator("[data-dunno]").click(); }
  await expect(page.locator(".pza-res li")).toHaveCount(2);
});

test("Assessment does not count as training time", async ({ page }) => {
  await page.clock.install({ time: new Date("2026-12-24T10:00:05") });
  await page.goto(BASE + PAGES.en + "?mode=assess");
  await page.locator("[data-start]").click(); await page.locator(".pzs-task").waitFor();
  for (let i = 0; i < 20; i++) { await page.mouse.move(100 + i, 200); await page.clock.runFor(5000); }
  expect((await store(page, "qgz-pz-activity") || {}).days || {}).toEqual({});
  expect(JSON.stringify(await store(page, "qgz-pz-activity") || "")).not.toContain("2026-12-24");
});

test("Onboarding: four choices, asked once, kept when two copies are joined", async ({ page }) => {
  await page.goto(BASE + PAGES.en);
  await page.evaluate(() => { window.__P = { lang: "en", views: {}, show(m) { window.__went = m; } }; return window.QGZPlacement.onboarding(window.__P); });
  const d = page.getByRole("dialog", { name: "How would you like to begin?" });
  await expect(d.locator("[data-on]")).toHaveCount(4);
  await d.getByText("I'm completely new to chess").click();
  await expect(d).toBeHidden();
  expect(await page.evaluate(() => window.__went)).toBe("basics");
  expect((await store(page, "qgz-pz-path")).onb.c).toBe("basics");
  expect(await page.evaluate(() => window.QGZPlacement.onboarding(window.__P))).toBe(false);
  const m = await page.evaluate(() => window.QGZSync.mergePath({ done: {}, onb: { at: 1, c: "later" }, un: { "tactics/fork": 1 }, place: { tactics: { at: 5, n: 2 } }, _t: 1 }, { done: { a: 1 }, place: { tactics: { at: 3, n: 1 } }, _t: 2 }));
  expect([m.onb.c, m.un["tactics/fork"], m.place.tactics.n, m.done.a]).toEqual(["later", 1, 2, 1]);
});

test("Result: from before the percentages, mixed answers, everything on one phone screen", async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 375, height: 667 }, isMobile: true, hasTouch: true });
  await require("../helpers").serveRepo(ctx);
  const page = await ctx.newPage(); await page.goto(BASE + PAGES.de);
  const make = pc => ({ res: Object.fromEntries(["principles", "tactics", "endgames", "openings"].map((t, i) => [t, Object.assign({ at: 5, n: 2, unit: units(t)[2], lv: 2, q: 9, sure: 0, more: [], good: units(t).slice(0, 2), bad: units(t).slice(2, 5) }, pc ? { p: 60 + i / 10, lo: 45, hi: 74, mix: [units(t)[2]] } : {})])) });
  await put(page, "qgz-pz-assess", make(true)); await page.goto(BASE + PAGES.de + "?mode=assess"); await latest(page);
  await page.waitForFunction(() => scrollY === 0 || new Promise(r => { const y = scrollY; setTimeout(() => r(scrollY === y), 250); }));
  await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" })); await page.waitForTimeout(150); expect(await page.evaluate(() => scrollY)).toBe(0);
  expect(await page.locator(".pza-final").evaluate(e => e.getBoundingClientRect().bottom)).toBeLessThanOrEqual(667);
  await expect(page.locator(".pza-over__lv")).toHaveText("Mittelstufe");
  await page.locator("[data-cat]").first().click();
  const rows = await page.locator(".pza-cat__d").first().locator("dl > div").allInnerTexts(), name = DATA.tracks.find(t => t.id === "principles").topics[2].title.de;
  expect(rows.filter(r => r.includes(name)).length).toBe(1); expect(rows.find(r => r.includes(name))).toContain("Teilweise gezeigt");
  // an older result stays as it is: shown, usable, no number made up
  await put(page, "qgz-pz-assess", make(false)); await page.reload(); await latest(page);
  await expect(page.locator(".pza-res")).not.toContainText("%"); await expect(page.locator(".pza-over__lv")).toHaveCount(0);
  await page.locator("[data-cat]").first().click(); await expect(page.locator(".pza-cat__d").first()).toContainText("Wiederhole den Test");
  expect(await store(page, "qgz-pz-assess")).toEqual(make(false));
  await expect(page.locator("[data-use]")).toBeVisible();
  // a test begun before the change and finished now: the category done before gets its percentage from its answers
  const ex = DATA.puzzles.filter(p => POOL[p.id] && p.track === "principles" && p.level === 2).slice(0, 6), last = DATA.puzzles.filter(p => POOL[p.id] && p.track === "tactics" && p.topic === "safety").slice(0, 5);
  await put(page, "qgz-pz-assess", { res: { principles: { at: 60, n: 1, unit: units("principles")[1], lv: 2, q: 6, sure: 0, more: [], good: [ex[0].topic], bad: [] } }, run: { at: 50, queue: ["principles", "tactics"], i: 1, unit: null, ans: ex.map((p, i) => ({ t: "principles", id: p.id, ok: i % 2 })).concat(last.map(p => ({ t: "tactics", id: p.id, ok: 0 }))) } });
  await page.reload(); await page.locator("[data-goon]").click();
  await answer(page, () => false);
  await expect(page.locator(".pza-cat__p").nth(0)).toHaveText(/^[1-9]\d?%$/); await expect(page.locator(".pza-cat__p").nth(1)).toHaveText("0%");
  await page.locator("[data-cat]").nth(1).click(); await expect(page.locator(".pza-cat__d").nth(1)).toContainText("noch keine Antwort richtig");
  // damaged data: no page full of "undefined"
  await put(page, "qgz-pz-assess", { res: { tactics: { at: 5 }, endgames: { at: 5, q: 4, n: 0, p: 5 } } }); await page.goto(BASE + PAGES.de + "?mode=assess"); await latest(page);
  await expect(page.locator(".pza-res li")).toHaveCount(1); await page.locator("[data-cat]").click(); await expect(page.locator(".pza")).not.toContainText(/undefined|NaN/);
  await ctx.close();
});

test("Past results: kept in a list, older ones only to look at, joined between devices", async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 375, height: 740 }, isMobile: true, hasTouch: true });
  await require("../helpers").serveRepo(ctx);
  const page = await ctx.newPage(), D = 864e5, T = Date.UTC(2027, 0, 2, 12), all = ["principles", "tactics", "endgames", "openings"];
  const one = (t, at, p) => ({ at, n: 2, unit: units(t)[2], lv: 2, q: 7, sure: 1, more: [], good: units(t).slice(0, 2), bad: units(t).slice(2, 4), mix: [], p, lo: p - 8, hi: p + 8 });
  await page.goto(BASE + PAGES.en);
  // the result from before the history: it becomes the first entry, and nothing is written by looking
  const old = { res: Object.fromEntries(all.map((t, i) => [t, one(t, T + i * 1000, 40 + i)])) };
  await put(page, "qgz-pz-assess", old); await page.goto(BASE + PAGES.en + "?mode=assess");
  await expect(page.locator("[data-last]")).toHaveCount(0); await expect(page.locator("[data-past]")).toHaveText("Your past results");
  await page.locator("[data-past]").click();
  await expect(page.locator(".pza-past li")).toHaveCount(1); await expect(page.locator(".pza-past li")).toContainText("2 January 2027"); await expect(page.locator(".pza-past li")).toContainText("41%");
  expect(await store(page, "qgz-pz-assess")).toEqual(old);
  // a new test of one category: the old one stays complete
  await page.locator("[data-intro]").click(); await only(page, ["tactics"]); await page.locator("[data-start]").click();
  await answer(page, () => false);
  await expect(page.locator(".pza-cat__p")).toHaveText("0%");
  const o = await store(page, "qgz-pz-assess");
  expect(o.hist.map(h => Object.keys(h.res).length)).toEqual([1, 4]); expect(o.hist[1].res.tactics.p).toBe(41); expect(o.res.tactics.p).toBe(0); expect(o.hist[0].res.tactics.ans).toBeUndefined();
  await page.locator(".pza-final [data-past]").click();
  await expect(page.locator(".pza-past li")).toHaveCount(3); await expect(page.locator(".pza-past li").first()).toContainText("Latest result in each category");
  await page.locator("[data-open]").nth(2).click();                     // the old one: to look at
  await expect(page.locator(".pza-title")).toHaveText("Result of 2 January 2027"); await expect(page.locator(".pza-res li")).toHaveCount(4);
  await expect(page.locator("[data-use], [data-beg], [data-redo]")).toHaveCount(0); await expect(page.locator(".pza-cat__p").nth(1)).toHaveText("41%");
  await page.locator(".pza-back").click(); await page.locator("[data-open]").first().click();   // the latest ones together: to use
  await expect(page.locator("[data-use]")).toBeVisible(); await expect(page.locator(".pza-cat__p")).toHaveText(["40%", "0%", "42%", "43%"]);
  // two devices, the last ten, the same test once
  const m = await page.evaluate(([x, D, T]) => {
    const h = n => ({ at: T - n * D, res: { tactics: { at: T - n * D + 9, q: 5, p: n } } });
    const a = { _t: 2, res: {}, hist: [0, 1, 2, 3, 4, 5].map(h) }, b = { _t: 1, res: {}, hist: [3, 4, 5, 6, 7, 8, 9, 10, 11].map(h) };
    return [window.QGZPlacement.merge(a, b).hist.map(q => q.res.tactics.p), window.QGZPlacement.merge(b, a).hist.map(q => q.res.tactics.p), window.QGZPlacement.merge({ _t: 1, res: {} }, { _t: 2, res: {} }).hist];
  }, [0, D, T]);
  expect(m[0]).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]); expect(m[1]).toEqual(m[0]); expect(m[2] == null).toBe(true);
  await ctx.close();
});

test("Assessment on phones: no sideways scrolling, in the test and in the result", async ({ browser }) => {
  for (const [w, h] of [[320, 640], [375, 740], [844, 390]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true });
    await require("../helpers").serveRepo(ctx);
    const page = await ctx.newPage();
    const wide = () => page.evaluate(() => [...document.querySelectorAll(".pzx *")].some(e => e.offsetParent && getComputedStyle(e).position !== "fixed" && e.getBoundingClientRect().right > innerWidth + 1));
    await page.goto(BASE + PAGES.de + "?mode=assess");
    await page.locator(".pza").waitFor(); expect(await wide()).toBe(false);
    await page.locator("[data-start]").click(); await page.locator(".pzs-task").waitFor(); expect(await wide()).toBe(false);
    await put(page, "qgz-pz-assess", { res: Object.fromEntries(["principles", "tactics", "endgames", "openings"].map((t, i) => [t, { at: 5, n: i * 2, unit: units(t)[i * 2 % units(t).length], lv: i, q: 7, sure: .6, good: units(t).slice(0, 2), bad: units(t).slice(2, 4) }])) });
    await page.reload(); await page.locator("[data-past]").click(); expect(await wide()).toBe(false); await page.locator("[data-open]").first().click();
    await expect(page.locator(".pza-res li")).toHaveCount(4); for (const b of await page.locator("[data-cat], [data-how]").all()) await b.click(); expect(await wide()).toBe(false);
    await ctx.close();
  }
});
