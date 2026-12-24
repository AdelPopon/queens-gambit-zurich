// Chess Fundamentals (?mode=basics) and Placement Assessment (?mode=assess, test for one unit, onboarding).
const { test, expect, BASE, PAGES } = require("./fixtures");
const F = require("../../data/fundamentals.json");
const DATA = require("../../data/puzzles.json");
const byId = Object.fromEntries(DATA.puzzles.map(p => [p.id, p]));
const store = (page, k) => page.evaluate(key => JSON.parse(localStorage.getItem(key)), k);
const put = (page, k, v) => page.evaluate(([k, v]) => localStorage.setItem(k, JSON.stringify(v)), [k, v]);
const sq = (page, s) => page.locator(`.pzs .qb__sq[data-sq="${s}"]`);
async function move(page, u) {
  await sq(page, u.slice(0, 2)).click(); await sq(page, u.slice(2, 4)).click();
  if (u[4]) await page.locator(`.qb__promo [data-p="${u[4]}"]`).click();
}
async function solve(page, s) {
  if (s.type === "learn") return;
  if (s.type === "tap") for (const q of s.mode === "one" ? s.squares.slice(0, 1) : s.squares) await sq(page, q).click();
  if (s.type === "choice") await page.locator(`[data-opt="${s.options.find(o => o.ok).id}"]`).click();
  if (s.type === "move") for (let i = 0; i < s.lines[0].length; i += 2) {
    await move(page, s.lines[0][i]);
    if (s.lines[0][i + 1]) await expect(page.locator(".pzs-msg.is-info")).toContainText(s.prompts[i / 2].en.slice(0, 20));
  }
  await expect(page.locator(".pzs-why")).toBeVisible();
}

for (const topic of F.topics) test(`Fundamentals, every step can be done: ${topic.title.en}`, async ({ page }) => {
  await page.goto(BASE + PAGES.en + "?mode=basics");
  await page.locator(".pzb-topic", { hasText: topic.title.en }).click();
  for (const s of topic.steps) {
    await expect(page.locator(".pzs-title")).toHaveText(s.title.en);
    await solve(page, s);
    await page.locator("[data-next]").click();
  }
  const d = page.getByRole("dialog", { name: "Topic completed" });
  await expect(d).toBeVisible();
  await d.locator('[data-go="list"]').click();
  await expect(page.locator(".pzb-topic.is-done")).toHaveCount(1);
  const b = await store(page, "qgz-pz-basics");
  expect(Object.keys(b.done).length).toBe(topic.steps.length);
  expect(await store(page, "qgz-pz-path")).toBeNull();           // nothing of it reaches the Learning Path
});

test("Fundamentals: start screen, hints, wrong answers, solution, Back, reload, language", async ({ page }) => {
  await page.goto(BASE + PAGES.en);
  await page.locator(".pzx-new").click();
  await expect(page.locator(".pzb-topic")).toHaveCount(6);
  await page.locator(".pzb-topic").nth(0).click();
  await page.locator("[data-next]").click();
  await sq(page, "a1").click();
  await expect(page.locator(".pzs-msg.is-bad")).toBeVisible();
  await page.locator("[data-help]").click(); await page.locator("[data-help]").click();
  await expect(sq(page, "h1")).toHaveClass(/is-hint/);
  await expect(page.locator("[data-help]")).toHaveText("Show me the solution");
  await page.locator("[data-help]").click();
  await expect(page.locator(".pzs-why")).toContainText("This is the solution.");
  expect(new URL(page.url()).searchParams.get("ex")).toBe("board-corner");
  await page.reload();
  await expect(page.locator(".pzs-title")).toHaveText("Set the board down");
  await page.goto(BASE + (await page.locator('a[data-lang-link="de"]').first().getAttribute("href")));
  await expect(page.locator(".pzs-title")).toHaveText("Das Brett hinlegen");
  await page.locator("[data-list]").click();
  await expect(page.locator(".pzb-topic").first()).toContainText("2 von 11");
  await page.goBack().catch(() => {});
  await page.goto(BASE + PAGES.en);
  await expect(page.locator(".pzx-new [data-resume]")).toBeVisible();
});

test("Fundamentals: the solution of a longer line is played to the end; a wrong move gets its own explanation", async ({ page }) => {
  await page.goto(BASE + PAGES.en + "?mode=basics&ex=game-guided");
  await move(page, "a2a4");
  await expect(page.locator(".pzs-msg")).toContainText("Here, follow the task");
  await page.locator("[data-help]").click(); await page.locator("[data-help]").click();
  await expect(page.locator(".pzs-why")).toBeVisible({ timeout: 15000 });
  await page.goto(BASE + PAGES.en + "?mode=basics&ex=mate-not-stalemate");
  await move(page, "f1f7");
  await expect(page.locator(".pzs-msg")).toContainText("stalemate");
  await move(page, "f1f8");
  await expect(page.locator(".pzs-why")).toBeVisible();
});

test("Assessment logic: length, limits, a beginner starts at the beginning, a strong player further on", async ({ page }) => {
  await page.goto(BASE + PAGES.en);
  const r = await page.evaluate(() => {
    const L = window.QGZPlacement.Ladder, run = (n, lo, unit, f) => { const l = new L(n, lo, unit); let q, seen = [], k = 0; while ((q = l.next())) { seen.push(q); l.answer(f(q, k++)); } return { lo: l.lo, asked: l.asked, passed: l.passed, seen }; };
    const out = { none: [], all: [], mid: [], bounds: true };
    for (const n of [6, 8, 9]) {
      out.none.push(run(n, 0, null, () => false)); out.all.push(run(n, 0, null, () => true)); out.mid.push([3, run(n, 0, null, q => q.unit < 3).lo]);
      for (let i = 0; i < 300; i++) { const x = run(n, i % n, null, () => Math.random() < .5); if (x.lo < Math.min(i % n, n - 1) || x.lo > n - 1 || x.asked > 9 || x.seen.some(q => q.unit < 0 || q.unit >= n || q.level < 1 || q.level > 3)) out.bounds = false; }
    }
    out.unitOk = run(9, 2, 5, () => true); out.unitNo = run(9, 2, 5, (q, k) => k === 0);
    return out;
  });
  r.none.forEach(x => { expect(x.lo).toBe(0); expect(x.asked).toBeLessThanOrEqual(6); });
  r.all.forEach((x, i) => { expect(x.lo).toBe([5, 7, 8][i]); expect(x.asked).toBeLessThanOrEqual(6); });
  r.mid.forEach(([want, got]) => expect(Math.abs(want - got)).toBeLessThanOrEqual(1));
  expect(r.bounds).toBe(true);
  expect([r.unitOk.passed, r.unitOk.asked, r.unitOk.lo]).toEqual([true, 3, 5]);
  expect([r.unitNo.passed, r.unitNo.asked, r.unitNo.lo]).toEqual([false, 3, 2]);
});

/* answers the test on the page: ok(puzzle, number of this exercise) says whether to answer right */
async function answer(page, ok) {
  const by = {};
  for (let n = 0; n < 50; n++) {
    await expect(page.locator(".pzs-task, .pza-card").first()).toBeVisible();
    if (!await page.locator(".pzs").count()) return n;
    const p = byId[(await page.evaluate(() => window.__step))];
    if (ok(p, n)) {
      if (p.answer.type === "choice") await page.locator(`[data-opt="${p.answer.options.find(o => o.ok).id}"]`).click(); else await move(page, p.answer.lines[0][0]);
      await expect(page.locator(".pzs-msg.is-ok")).toBeVisible();
    } else await page.locator("[data-dunno]").click();
    await page.locator("[data-next]").click();
  }
}
const watch = page => page.addInitScript(() => {
  document.addEventListener("DOMContentLoaded", () => { const P = window.QGZSteps.Player.prototype, s = P.show; P.show = function (x) { window.__step = x.id; return s.apply(this, arguments); }; });
});

test("Assessment: opens units by competence, changes neither progress nor skills nor statistics", async ({ page }) => {
  await watch(page);
  await page.goto(BASE + PAGES.en);
  const rec = { tries: 1, alone: 1, help: 0, shown: 0, box: 1, sum: 1, v: 1, f: 1, qf: 1, ql: 1, last: 5, due: 5 };
  await put(page, "qgz-pz-path", { level: "all", track: "principles", done: { "centre-squares": 1 }, stats: { "centre-squares": rec }, checks: {}, last: { id: "centre-squares", track: "principles", unit: "centre" } });
  await page.goto(BASE + PAGES.en + "?mode=path");
  const skills = await page.locator(".pzl-dev").innerText();
  const before = await store(page, "qgz-pz-path");
  await page.locator("[data-place]").click();
  for (const v of ["openings", "endgames"]) await page.locator(`.pza-pick input[value="${v}"]`).uncheck();
  await page.locator("[data-start]").click();
  await answer(page, p => p.track === "principles");             // knows Principles and Plans, not Tactics
  await expect(page.locator(".pza-res li")).toHaveCount(2);
  await expect(page.locator(".pza-res li").nth(0)).toContainText("Units open: 9 of 9");
  await expect(page.locator(".pza-res li").nth(1)).toContainText("Start with unit 1");
  const st = await store(page, "qgz-pz-path");
  expect(st.done).toEqual({ "centre-squares": 1 });
  expect(st.stats).toEqual(before.stats);
  expect(Object.keys(st.un).filter(k => k.startsWith("principles/")).length).toBe(9);
  expect(st.un["tactics/fork"]).toBeUndefined();
  await page.locator('.pza-res [data-unit^="principles/"]').click();
  await expect(page.locator('[data-unit="conversion"].is-open')).toBeVisible();
  await expect(page.locator(".pzl-unit.is-locked:not(.pzl-final)")).toHaveCount(0);      // earlier units stay open
  await expect(page.locator(".pzl-unit.is-completed")).toHaveCount(0);
  expect(await page.locator(".pzl-dev").innerText()).toBe(skills);
  // "Continue learning" goes to the starting point, not back to the exercise from before
  await page.locator("[data-continue]").click();
  await expect(page.locator(".pz-meta__topic")).toHaveText(DATA.tracks[0].topics[8].title.en);
});

test("Test for one unit: same test, opens the unit; a failed test changes nothing", async ({ page }) => {
  await watch(page);
  await page.goto(BASE + PAGES.de + "?mode=path");
  const open = async () => { await page.locator('[data-unit="activity"] .pzl-node').click(); await page.locator("[data-unittest]").click(); await page.locator("[data-start]").click(); };
  await open();
  expect(await answer(page, () => false)).toBe(2);
  await expect(page.locator(".pza-title")).toHaveText("Noch nicht");
  expect((await store(page, "qgz-pz-path")).un).toEqual({});
  await page.locator(".pza-acts [data-path]").click();
  await page.reload();
  await open();
  expect(await answer(page, (p, n) => n !== 1)).toBe(4);
  await expect(page.locator(".pza-title")).toHaveText("Einheit geöffnet");
  await page.locator(".pza-acts [data-unit]").click();
  await expect(page.locator('[data-unit="activity"].is-open [data-start]')).toBeEnabled();
  await expect(page.locator('[data-unit="plans"]')).toHaveClass(/is-locked/);
  expect((await store(page, "qgz-pz-path")).done || {}).toEqual({});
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

test("phone and landscape: no sideways scrolling, board and button in reach", async ({ browser }) => {
  for (const [w, h] of [[320, 640], [375, 740], [844, 390]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true });
    await require("../helpers").serveRepo(ctx);
    const page = await ctx.newPage();
    for (const u of ["?mode=basics", "?mode=basics&ex=pieces-rook-go", "?mode=assess"]) {
      await page.goto(BASE + PAGES.de + u);
      await page.locator(".pzb, .pza").first().waitFor();
      expect(await page.evaluate(() => [...document.querySelectorAll(".pzx *")].some(e => e.offsetParent && getComputedStyle(e).position !== "fixed" && e.getBoundingClientRect().right > innerWidth + 1))).toBe(false);
    }
    await ctx.close();
  }
});
