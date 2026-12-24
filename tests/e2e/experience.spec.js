// Product Experience Audit, second part: filters, Previous puzzle, statistics, promotion, Explore,
// answers on the board, focus, browser Back, panels, skills (F1 to F5, decisions of 24.12.2026).
const { test, expect, BASE, PAGES } = require("./fixtures");
const DATA = require("../../data/puzzles.json");
const TRAIN = require("../../data/training-puzzles.json").puzzles;
const byT = Object.fromEntries(TRAIN.map(p => [p.id, p]));
const store = (page, k) => page.evaluate(key => JSON.parse(localStorage.getItem(key)), k);
const LP = BASE + PAGES.en + "?mode=path", PZ = BASE + PAGES.en + "?mode=puzzles";
const sq = (page, s) => page.locator(`.pzx-view:not([hidden]) .qb__sq[data-sq="${s}"]`).first();
async function move(page, u) { await sq(page, u.slice(0, 2)).click(); await sq(page, u.slice(2, 4)).click(); }
const current = async page => byT[(await store(page, "qgz-pz-training")).current.id];
const phone = { viewport: { width: 375, height: 740 }, isMobile: true, hasTouch: true };
const turn = page => expect(page.locator("[data-turn]")).not.toBeEmpty();

test("Puzzles: mission filter with difficulty, Previous puzzle, To try again", async ({ page }) => {
  await page.goto(PZ); await turn(page);
  await page.locator('[data-level="easy"]').click();
  await page.locator("[data-goalsel]").selectOption("defence");
  for (let i = 0; i < 4; i++) {
    const p = await current(page);
    expect([p.goal, p.level]).toEqual(["defence", "easy"]);
    await page.locator('[data-act="next"]').click();
  }
  const a = await current(page);
  await page.locator('[data-act="next"]').click();
  const b = await current(page);
  await page.locator('[data-act="prev"]').click();
  expect((await current(page)).id).toBe(a.id);
  await page.locator('[data-act="next"]').click();
  expect((await current(page)).id).toBe(b.id);
  // a shown solution comes back under "To try again"
  await expect(page.locator('[data-goalsel] option[value="retry"]')).toHaveCount(0);
  await page.locator('[data-act="solution"]').click();
  await expect(page.locator('[data-goalsel] option[value="retry"]')).toHaveText("To try again (1)", { timeout: 20000 });
  await page.locator('[data-act="next"]').click();
  await page.locator("[data-goalsel]").selectOption("retry");
  expect((await current(page)).id).toBe(b.id);
});

test("Puzzles: Endgames filter shows only endgames, in both languages", async ({ page }) => {
  const pts = (f, up) => f.split(" ")[0].split("").filter(c => /[nbrq]/i.test(c) && (c === c.toUpperCase()) === up).reduce((s, c) => s + { n: 3, b: 3, r: 5, q: 9 }[c.toLowerCase()], 0);
  for (const [lang, name] of [["en", "Endgames"], ["de", "Endspiele"]]) {
    await page.goto(BASE + PAGES[lang] + "?mode=puzzles"); await turn(page);
    await expect(page.locator('[data-goalsel] option[value="endgame"]')).toHaveText(name);
    await page.locator('[data-level="easy"]').click();
    await page.locator("[data-goalsel]").selectOption("endgame");
    const seen = new Set();
    for (let i = 0; i < 6; i++) {
      const p = await current(page);
      seen.add(p.id);
      expect(p.level).toBe("easy");
      expect(Math.max(pts(p.fen, true), pts(p.fen, false))).toBeLessThanOrEqual(13);
      await page.locator('[data-act="next"]').click();
    }
    expect(seen.size).toBe(6);
  }
});

test("Puzzles: promotion asks for the piece", async ({ page }) => {
  await page.goto(BASE + PAGES.en + "?mode=puzzles&puzzle=qp-d1034a55"); await turn(page);
  const p = byT["qp-d1034a55"], i = p.moves.findIndex((u, k) => k % 2 === 0 && u.length === 5);
  for (let k = 0; k < i; k += 2) { await move(page, p.moves[k]); await page.waitForTimeout(1100); }
  await move(page, p.moves[i]);
  await expect(page.locator(".qb__promo button")).toHaveCount(4);
  await page.locator('.qb__promo [data-p="q"]').click();
  await expect(page.locator("[data-feedback]")).toHaveClass(/is-bad/);
  await move(page, p.moves[i]);
  await page.locator(`.qb__promo [data-p="${p.moves[i][4]}"]`).click();
  await expect(page.locator("[data-feedback]")).toHaveClass(/is-ok/);
});

test("Puzzles: shared link keeps the puzzle, says its level, a wrong link says so", async ({ page }) => {
  const p = TRAIN.find(x => x.level === "easy");
  await page.goto(BASE + PAGES.en + "?mode=puzzles&puzzle=" + p.id); await turn(page);
  await expect(page.locator("[data-shared]")).toHaveText("Shared puzzle · Easy");
  await page.reload();
  await expect(page.locator("[data-shared]")).toBeVisible();
  await page.locator('[data-act="next"]').click();
  await expect(page.locator("[data-shared]")).toBeHidden();
  expect(page.url()).not.toContain("puzzle=");
  await page.goto(BASE + PAGES.en + "?mode=puzzles&puzzle=nothing"); await turn(page);
  await expect(page.locator("[data-feedback]")).toContainText("does not lead to a puzzle");
});

test("Puzzles: Explore after a mate starts at the beginning, turn and next puzzle are right", async ({ page }) => {
  const p = TRAIN.find(x => x.goal === "mate" && x.moves.length === 1);
  await page.goto(BASE + PAGES.en + "?mode=puzzles&puzzle=" + p.id); await turn(page);
  const first = await page.locator("[data-turn]").textContent();
  await move(page, p.moves[0]);
  if (p.moves[0].length === 5) await page.locator(`.qb__promo [data-p="${p.moves[0][4]}"]`).click();
  await page.locator('[data-act="explore"]').click();
  await expect(page.locator("[data-turn]")).toHaveText(first);
  await expect(page.locator("[data-feedback]")).not.toHaveText("Game over.");
  await move(page, p.moves[0]);
  if (p.moves[0].length === 5) await page.locator(`.qb__promo [data-p="${p.moves[0][4]}"]`).click();
  await expect(page.locator("[data-turn]")).not.toHaveText(first);
  await page.locator('[data-ex-act="next"]').click();
  await expect(page.locator("[data-ex]")).toBeHidden();
});

test("Your training: statistics and the year, opened from Puzzles, closed with Escape", async ({ page }) => {
  await page.goto(BASE + PAGES.en);
  const y = new Date().getFullYear(), p = TRAIN[0];
  await page.evaluate(([y, id]) => {
    localStorage.setItem("qgz-pz-activity", JSON.stringify({ m: { [`${y}-01-05`]: "600-659", [`${y}-02-01`]: "600-619" }, sk: {} }));
    localStorage.setItem("qgz-pz-training", JSON.stringify({ res: { [id]: { n: 1, s: 1, f: 1, v: 1, qf: 1, ql: 1, at: Date.now() } } }));
  }, [y, p.id]);
  await page.goto(PZ); await turn(page);
  await page.locator("[data-statsbtn]").click();
  const d = page.getByRole("dialog", { name: "Your training" });
  await expect(d).toContainText("You trained on 2 days, 1 h 20 min in all.");
  await expect(d).toContainText("Your most active month was January.");
  await expect(d).toContainText("You finished one exercise for the first time.");
  await page.keyboard.press("Escape");
  await expect(d).toBeHidden();
  await expect(page.locator("[data-statsbtn]")).toBeFocused();
});

test("Learning Path: answer on the board, also when the answers are moves to choose from", async ({ page }) => {
  await page.goto(BASE + PAGES.en + "?p=centre-first-move");
  await expect(page.locator(".pz-orboard")).toBeVisible();
  await move(page, "g1f3");                       // not among the answers: no mistake
  await expect(page.locator(".pz-feedback")).toContainText("not one of the answers");
  await move(page, "e2e4");
  await move(page, "d2d4");
  await expect(page.locator(".pz-feedback")).toContainText("Well done");
  expect((await store(page, "qgz-pz-path")).stats["centre-first-move"].qf).toBe(1);
});

test("Learning Path: the keyboard focus stays where the work is", async ({ page }) => {
  await page.goto(BASE + PAGES.en + "?p=centre-first-move");
  await page.locator('[data-opt="a4"]').focus();
  await page.keyboard.press("Enter");
  await expect(page.locator('[data-opt="a4"]')).toBeFocused();
  await page.locator(".pz-act--help").focus();
  await page.keyboard.press("Enter");
  await expect(page.locator(".pz-act--help")).toBeFocused();
  await page.locator(".pz-act--next").focus();
  await page.keyboard.press("Enter");
  await expect(page.locator(".pz-title")).toBeFocused();
});

test("browser Back leads from an exercise to the map; reload and language keep the exercise", async ({ page }) => {
  await page.goto(LP);
  await page.locator("[data-continue]").click();
  await page.locator(".pz-act--next").click();
  const ex = new URL(page.url()).searchParams.get("ex"), p = DATA.puzzles.find(x => x.id === ex);
  await expect(page.locator(".pz-title")).toHaveText(p.title.en);
  await page.reload();
  await expect(page.locator(".pz-title")).toHaveText(p.title.en);
  await page.goto(BASE + (await page.locator('a[data-lang-link="de"]').first().getAttribute("href")));
  await expect(page.locator(".pz-title")).toHaveText(p.title.de);
  await page.goBack(); await page.goBack();
  await expect(page.locator("[data-continue]")).toBeVisible();
  await page.goForward();
  await expect(page.locator(".pz-title")).toBeVisible();
  await page.locator("[data-tomap]").click();
  await expect(page.locator("[data-continue]")).toBeVisible();
  await expect.poll(() => new URL(page.url()).searchParams.get("ex")).toBeNull();
});

test("panels: one at a time, close button and Escape; arrows move between choices", async ({ page }) => {
  await page.goto(PZ); await turn(page);
  await page.locator("[data-setbtn]").click();
  await page.locator('[data-theme="light"]').focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator('[data-theme="dark"]')).toHaveAttribute("aria-checked", "true");
  await page.locator("[data-contrast]").fill("1.4");
  await page.locator(".pzx-setpop__ctop > span").click();
  await expect(page.locator("[data-contrast]")).toHaveValue("1.4");
  await page.locator(".pzx-acc__btn").click();
  await expect(page.locator("[data-setpop]")).toBeHidden();
  await page.keyboard.press("Escape");
  await expect(page.locator(".pzx-acc__pop")).toBeHidden();
  await expect(page.locator(".pzx-acc__btn")).toBeFocused();
});

test("skills: recommended units, short explanation with Read more", async ({ page }) => {
  await page.goto(LP);
  await page.locator('[data-skill="tactical"]').click();
  await expect(page.locator("#pzl-rec-tactical li")).toHaveCount(5);       // three units, two Puzzles missions
  await page.locator('#pzl-rec-tactical [data-goto^="tactics/"]').first().click();
  await expect(page.locator('.pzl-track[aria-pressed="true"]')).toContainText("Tactics");
  await page.locator("[data-skillinfo]").click();
  await expect(page.locator("[data-skilllong]")).toBeHidden();
  await page.locator("[data-skillmore]").click();
  await expect(page.locator("[data-skilllong]")).toBeVisible();
  if (await page.locator('[data-skill="tactical"]').getAttribute("aria-expanded") !== "true") await page.locator('[data-skill="tactical"]').click();
  await page.locator('[data-goto="puzzles/mate"]').click();
  await expect(page.locator("[data-goalsel]")).toHaveValue("mate");
});

test("exercises that cannot be loaded: a button to try again", async ({ browser }) => {
  const ctx = await browser.newContext();
  await require("../helpers").serveRepo(ctx);
  const page = await ctx.newPage();
  let down = true;
  await page.route("**/data/training-puzzles.json*", r => down ? r.fulfill({ status: 503, body: "" }) : r.fallback());
  await page.goto(PZ);
  await expect(page.locator(".pzx-fail")).toBeVisible();
  down = false;
  await page.locator(".pzx-fail button").click();
  await turn(page);
  await ctx.close();
});

test("phone: settings inside the screen, usable board when held sideways", async ({ browser }) => {
  for (const o of [phone, { ...phone, viewport: { width: 320, height: 640 } }]) {
    const ctx = await browser.newContext(o);
    await require("../helpers").serveRepo(ctx);
    const page = await ctx.newPage();
    await page.goto(PZ); await turn(page);
    await page.locator("[data-setbtn]").click();
    const b = await page.locator("[data-setpop]").boundingBox();
    expect(b.x).toBeGreaterThanOrEqual(0);
    expect(b.x + b.width).toBeLessThanOrEqual(o.viewport.width);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(o.viewport.width);
    await ctx.close();
  }
  const ctx = await browser.newContext({ ...phone, viewport: { width: 844, height: 390 } });
  await require("../helpers").serveRepo(ctx);
  const page = await ctx.newPage();
  await page.goto(PZ); await turn(page);
  expect((await page.locator("[data-board]").boundingBox()).width).toBeGreaterThan(290);
  await ctx.close();
});
