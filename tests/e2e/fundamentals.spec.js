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
  if (s.type === "learn" || s.type === "recap") return;
  if (s.type === "tap") for (const q of s.mode === "one" ? s.squares.slice(0, 1) : s.squares) await sq(page, q).click();
  if (s.type === "choice") await page.locator(`[data-opt="${s.options.find(o => o.ok).id}"]`).click();
  if (s.type === "move") for (let i = 0; i < s.lines[0].length; i += 2) {
    await move(page, s.lines[0][i]);
    if (s.lines[0][i + 1]) await expect(page.locator(".pzs-msg.is-info")).toContainText(s.prompts[i / 2].en.slice(0, 20));
  }
  if (s.type === "seq") { const used = []; for (const x of s.items) { const q = x.squares.find(y => !used.includes(y)); used.push(q); await sq(page, q).click(); } }
  if (s.type === "collect") for (const u of s.line) await move(page, u);
  if (s.type === "play") await play(page, s);
  await expect(page.locator(".pzs-why")).toBeVisible();
}

async function play(page, s) {
  if (s.goal === "promote") for (const u of ["a2a4", "a4a5", "a5a6", "a6a7", "a7a8"]) {
    // the a-pawn runs; if something can be captured on the way, the pawn still gets through
    await move(page, u);
    if (u !== "a7a8") await expect(page.locator(".pzs-msg.is-info")).toBeVisible();
    if (u !== "a7a8") await expect(page.locator("[data-again]")).toBeVisible();
  } else for (let n = 0; n < 24; n++) {
    // the ladder: worked out in the page from the position, with the rules of the site
    const u = await page.evaluate(() => {
      const P = window.__player, c = new window.Chess(P.c.fen(), { skipValidation: true });
      const score = (c, d) => {
        if (c.isCheckmate()) return 1000; if (!c.moves().length) return -500;
        let worst = 1e9;
        for (const r of c.moves({ verbose: true })) {
          if (r.captured) return -1000;
          const rank = Math.min(+r.to[1], 9 - r.to[1]); c.move(r);
          const rk = c.board().flat().filter(x => x && x.type === "r").map(x => +x.square[1]), k = +r.to[1];
          let v = -rk.reduce((m, x) => Math.min(m, x < k ? k - x : 9), 9) * 1 + k * 4 + Math.max(...rk.filter(x => x < k), 0) * 6;
          if (d) { let b = -1e9; for (const m of c.moves({ verbose: true })) { if (m.piece !== "r") continue; c.move(m); b = Math.max(b, score(c, d - 1)); c.undo(); } v = b; }
          c.undo(); worst = Math.min(worst, v);
        }
        return worst;
      };
      let best = null, top = -1e9;
      for (const m of c.moves({ verbose: true })) { if (m.piece !== "r") continue; c.move(m); const v = score(c, 0); c.undo(); if (v > top) { top = v; best = m; } }
      return best.from + best.to;
    });
    await move(page, u);
    await page.waitForFunction(() => window.__player.done || !window.__player.busy);
    if (await page.evaluate(() => window.__player.done)) break;
    expect(await page.evaluate(() => window.__player.over)).toBeNull();
  }
}
const spy = page => page.addInitScript(() => {
  document.addEventListener("DOMContentLoaded", () => { const P = window.QGZSteps.Player.prototype, s = P.show; P.show = function (x) { window.__player = this; return s.apply(this, arguments); }; });
});
const steps = t => t.lessons.flatMap(l => l.steps);

for (const topic of F.topics) test(`Fundamentals, every step can be done: ${topic.title.en}`, async ({ page }) => {
  test.setTimeout(120000);
  await spy(page);
  await page.goto(BASE + PAGES.en + "?mode=basics");
  await page.locator(".pzb-topic", { hasText: topic.title.en }).click();
  await expect(page.locator(".pzb-lesson")).toHaveCount(topic.lessons.length);
  await page.locator(".pzb-lesson").first().click();
  for (const s of steps(topic)) {
    await expect(page.locator(".pzs-title")).toHaveText(s.title.en);
    expect(new URL(page.url()).searchParams.get("ex")).toBe(s.id);
    await solve(page, s);
    await page.locator("[data-next]").click();
  }
  await expect(page.locator(".pzb-title")).toHaveText("Checkpoint completed");
  const n = topic.lessons.at(-1).steps.length;
  await expect(page.locator(".pzb-score")).toContainText(`${n} of ${n} right`);
  await page.locator("[data-list]").click();
  await expect(page.locator(".pzb-topic.is-done")).toHaveCount(1);
  const b = await store(page, "qgz-pz-basics");
  expect(Object.keys(b.done).length).toBe(steps(topic).length);
  expect(await store(page, "qgz-pz-path")).toBeNull();           // nothing of it reaches the Learning Path
});

test("Fundamentals: found in the Learning Path; hints, wrong answers, solution, Back, reload, language", async ({ page }) => {
  await page.goto(BASE + PAGES.en + "?mode=path");
  await expect(page.locator(".pzl-fund")).toContainText("Start");
  await page.locator("[data-basics]").click();
  await expect(page.locator(".pzb-topic")).toHaveCount(6);
  await page.locator(".pzb-main [data-go]").click();
  await page.locator('[data-opt="diff"]').click(); await page.locator("[data-next]").click();
  await page.locator("[data-next]").click();
  await sq(page, "a1").click();
  await expect(page.locator(".pzs-msg.is-bad")).toContainText("which corner");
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
  await page.locator("[data-up]").click();
  await expect(page.locator(".pzb-lesson.is-done")).toHaveCount(1);
  await page.locator("[data-list]").click();
  await expect(page.locator(".pzb-topic").first()).toContainText("1 von 6");
  await expect(page.locator(".pzb-main [data-go]")).toContainText("Linien und Reihen");
  // browser Back from a step leads to the list, and from there to the Learning Path
  await page.goto(BASE + PAGES.en + "?mode=path");
  await expect(page.locator(".pzl-fund")).toContainText("Continue");
  await page.locator("[data-basics]").click();
  await page.locator(".pzb-main [data-go]").click();
  await expect(page.locator(".pzs")).toBeVisible();
  await page.goBack();
  await expect(page.locator(".pzb-topic")).toHaveCount(6);
  await page.goBack();
  await expect(page.locator(".pzl-fund")).toBeVisible();
});

test("Fundamentals: checkpoint with a mistake shows what to look at again; repeating it counts anew; copies are joined", async ({ page }) => {
  await page.goto(BASE + PAGES.en + "?mode=basics&ex=board");
  await page.locator(".pzb-lesson.is-check").click();
  await sq(page, "d5").click(); await sq(page, "d6").click(); await page.locator("[data-next]").click();
  await page.locator('[data-opt="rank"]').click(); await page.locator("[data-next]").click();
  await page.locator('[data-opt="kq"]').click(); await page.locator("[data-next]").click();
  await expect(page.locator(".pzb-score")).toContainText("2 of 3");
  await expect(page.locator(".pzb-look button")).toHaveText(["Coordinates"]);
  await expect(page.locator(".pzb-end [data-next]")).toContainText("Continue: The board");
  await page.locator("[data-recheck]").click();
  await sq(page, "d6").click();
  // the old result stays until the new one is complete
  let c = (await store(page, "qgz-pz-basics")).checks.board;
  expect([c.r, c.now]).toEqual([{ "board-c1": 0, "board-c2": 1, "board-c3": 1 }, { "board-c1": 1 }]);
  // a mistake counts also after a reload; starting at the last question asks for the others too
  await page.goto(BASE + PAGES.en + "?mode=basics&ex=board-c3");
  await page.locator('[data-opt="rooks"]').click();
  await page.reload();
  await page.locator('[data-opt="kq"]').click(); await page.locator("[data-next]").click();
  await expect(page.locator(".pzs-task")).toContainText("What is marked");
  expect((await store(page, "qgz-pz-basics")).checks.board.now).toEqual({ "board-c1": 1, "board-c3": 0 });
  // going through the lesson before again leaves the result alone
  await page.goto(BASE + PAGES.en + "?mode=basics&ex=board-recap");
  await page.locator("[data-next]").click();
  await expect(page.locator(".pzb-lesson.is-check")).toContainText("2 of 3");
  const m = await page.evaluate(() => window.QGZSync.mergeBasics({ done: { a: 1 }, end: 1, checks: { board: { at: 1, r: { x: 0 } } }, _t: 1 }, { done: { b: 1 }, checks: { board: { at: 2, r: { x: 1 } }, mate: { at: 1, r: {} } }, _t: 2 }));
  expect([m.done, m.end, m.checks.board.r.x, !!m.checks.mate]).toEqual([{ a: 1, b: 1 }, 1, 1, true]);
});

test("Fundamentals: the last screen, with the two ways on", async ({ page }) => {
  await page.goto(BASE + PAGES.en);
  const done = Object.fromEntries(F.topics.flatMap(steps).map(s => [s.id, 1])); delete done["game-c5"];
  await put(page, "qgz-pz-basics", { done, last: "game-c5", checks: { game: { now: { "game-c1": 1, "game-c2": 1, "game-c3": 1, "game-c4": 1 } } } });
  const now = async () => { const b = await store(page, "qgz-pz-basics"); b.checks.game.now = { "game-c1": 1, "game-c2": 1, "game-c3": 1, "game-c4": 1 }; await put(page, "qgz-pz-basics", b); };
  for (const [btn, check] of [["[data-plans]", "principles"], ["[data-path]", null]]) {
    await now();
    await page.goto(BASE + PAGES.en + "?mode=basics&ex=game-c5");
    await page.locator('[data-opt="stale"]').click(); await page.locator("[data-next]").click();
    await expect(page.locator(".pzb-title")).toContainText("Congratulations");
    expect(new URL(page.url()).searchParams.get("ex")).toBe("complete");
    await expect(page.locator(".pzb-end .pza-acts button")).toHaveText(["Continue to Principles and Plans", "Back to Learning Path"]);
    await page.locator(btn).click();
    await expect(page.locator(".pzl-map")).toBeVisible();
    if (check) expect((await store(page, "qgz-pz-path")).track).toBe(check);
  }
  await expect(page.locator(".pzl-fund")).toContainText("Completed");
  await page.goto(BASE + PAGES.de + "?mode=basics&ex=complete");
  await expect(page.locator(".pzb-title")).toContainText("Herzlichen Glückwunsch");
});

test("Fundamentals: free tries, watching on the board, a lost and a skipped game, the shortest way", async ({ page }) => {
  await spy(page);
  await page.goto(BASE + PAGES.en + "?mode=basics&ex=rook-try");
  await move(page, "d4d8"); await move(page, "d8a8");
  await page.getByRole("button", { name: "Put it back" }).click();
  await expect(page.locator('.pzs .qb__sq[data-sq="d4"]')).toBeVisible();
  await page.goto(BASE + PAGES.en + "?mode=basics&ex=draw-three");
  await page.locator("[data-demo]").click();
  await expect(page.locator("[data-demo]")).toHaveText("Watch again", { timeout: 15000 });
  await page.goto(BASE + PAGES.en + "?mode=basics&ex=ladder-game");
  await page.waitForFunction(() => window.__player);
  await page.evaluate(() => { const P = window.__player; P.c = new window.Chess("7k/5R2/8/8/8/8/8/5RK1 w - - 0 1", { skipValidation: true }); P.board.setFen(P.c.fen()); });
  await move(page, "f1g1".replace("f1g1", "f7g7"));                  // the king takes the rook
  await expect(page.locator(".pzs-msg.is-bad")).toContainText("taken a rook");
  await page.getByRole("button", { name: "Start again" }).click();
  await expect(page.locator(".pzs-msg")).toHaveCount(0);
  await page.locator("[data-skip]").click();
  await expect(page.locator(".pzs-title")).toHaveText(F.topics[3].lessons[3].steps[0].title.en);
  await page.goto(BASE + PAGES.en + "?mode=basics&ex=king-walk");
  await page.locator("[data-help]").click(); await page.locator("[data-help]").click();
  await expect(page.locator(".pzs-why")).toBeVisible({ timeout: 15000 });
});

test("Fundamentals: the solution of a longer line is played to the end; a wrong move gets its own explanation", async ({ page }) => {
  await page.goto(BASE + PAGES.en + "?mode=basics&ex=game-guided");
  await move(page, "a2a4");
  await expect(page.locator(".pzs-msg")).toContainText("Here, follow the task");
  await page.locator("[data-help]").click(); await page.locator("[data-help]").click();
  await expect(page.locator(".pzs-msg.is-info")).toContainText("Black moves the");
  await expect(page.locator("[data-help]")).toBeDisabled();       // while the solution is shown nobody can move in between
  await sq(page, "g1").click();
  await expect(page.locator(".pzs .is-sel")).toHaveCount(0);
  await expect(page.locator(".pzs-why")).toBeVisible({ timeout: 15000 });
  // the piece itself is no mistake, and the way back stays there
  await page.goto(BASE + PAGES.en + "?mode=basics&ex=pieces-king-go");
  await sq(page, "e1").click();
  await expect(page.locator(".pzs-msg.is-info")).toContainText("where the piece stands");
  await expect(page.locator("[data-prev]")).toBeVisible();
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
    for (const u of ["?mode=basics", "?mode=basics&ex=pieces", "?mode=basics&ex=pieces-rook-go", "?mode=basics&ex=board-place", "?mode=basics&ex=special-recap", "?mode=path", "?mode=assess"]) {
      await page.goto(BASE + PAGES.de + u);
      await page.locator(".pzb, .pza, .pzl-fund").first().waitFor();
      expect(await page.evaluate(() => [...document.querySelectorAll(".pzx *")].some(e => e.offsetParent && getComputedStyle(e).position !== "fixed" && e.getBoundingClientRect().right > innerWidth + 1))).toBe(false);
    }
    await ctx.close();
  }
});
