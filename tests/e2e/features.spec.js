// Settings panel (arrows), web app files, class mode controls, phone scrolling.
const { test, expect, openPuzzle, playMove, BASE } = require("./fixtures");

test.describe("arrow settings", () => {
  test("thickness, transparency and on/off update live and are saved", async ({ page }) => {
    await openPuzzle(page, "en", "ita-b-ng5");
    for (let i = 0; i < 3; i++) await page.locator(".pz-act--help").click();   // questions, then hint with arrows
    await expect(page.locator(".qb__arrow")).toHaveCount(2);
    await page.locator(".pz-gear").click();
    await expect(page.locator(".pz-pop")).toBeVisible();

    const width = page.locator('[data-set="width"]');
    await width.fill("0.2");
    await expect(page.locator(".qb__arrows")).toHaveCount(1);          // one layer, redrawn
    await expect(page.locator(".qb__arrow line").first()).toHaveAttribute("stroke-width", "0.2");
    await width.focus();
    for (let i = 0; i < 5; i++) await page.keyboard.press("ArrowLeft");
    await expect(page.locator(".qb__arrow line").first()).toHaveAttribute("stroke-width", "0.15");

    await page.locator('[data-set="opacity"]').fill("0.8");
    expect(await page.locator(".qb__arrows").evaluate(e => getComputedStyle(e).opacity)).toBe("0.8");

    await page.locator('[data-set="arrows"]').uncheck();
    expect(await page.locator(".qb__arrows").evaluate(e => getComputedStyle(e).display)).toBe("none");

    const saved = JSON.parse(await page.evaluate(() => localStorage.getItem("qgz-puzzles-settings")));
    expect(saved).toEqual({ arrows: false, width: 0.15, opacity: 0.8 });
    await page.reload();
    await page.locator(".pz-panel .pz-title").waitFor();
    await page.locator(".pz-gear").click();
    await expect(page.locator('[data-set="arrows"]')).not.toBeChecked();
    await expect(page.locator('[data-set="width"]')).toHaveValue("0.15");
  });

  test("defaults: thin, half transparent", async ({ page }) => {
    await openPuzzle(page, "de", "ita-b-ng5");
    for (let i = 0; i < 3; i++) await page.locator(".pz-act--help").click();
    await expect(page.locator(".qb__arrow line").first()).toHaveAttribute("stroke-width", "0.1");
    expect(await page.locator(".qb__arrows").evaluate(e => getComputedStyle(e).opacity)).toBe("0.5");
  });
});

test.describe("web app (PWA)", () => {
  for (const [lang, slug] of [["en", "en/puzzles"], ["de", "aufgaben"]]) {
    test(`manifest, icons and service worker files (${lang})`, async ({ page }) => {
      await openPuzzle(page, lang, "centre-squares");
      const href = await page.locator('link[rel="manifest"]').getAttribute("href");
      expect(href).toBe(`/${slug}/manifest.webmanifest`);
      const result = await page.evaluate(async href => {
        const m = await (await fetch(href)).json();
        const icons = await Promise.all(m.icons.map(i => fetch(i.src).then(r => r.status)));
        const sw = await (await fetch("sw.js")).text();
        const list = JSON.parse(sw.match(/PRECACHE = (\[[\s\S]*?\]);/)[1]);
        const pre = await Promise.all(list.map(u => fetch(u).then(r => r.status)));
        return { m, icons, pre };
      }, href);
      expect(result.m.start_url).toBe(`/${slug}/`);
      expect(result.m.scope).toBe(`/${slug}/`);
      expect(result.m.display).toBe("standalone");
      expect(result.icons.every(s => s === 200)).toBe(true);
      expect(result.pre.every(s => s === 200)).toBe(true);
      await expect(page.locator('meta[name="apple-mobile-web-app-capable"]')).toHaveAttribute("content", "yes");
    });
  }

  test("install button: iPhone Safari shows the home screen tip", async ({ browser }) => {
    const ctx = await browser.newContext({
      viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true,
      userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1"
    });
    const { serveRepo } = require("../helpers");
    await serveRepo(ctx);
    const page = await ctx.newPage();
    await page.goto(BASE + "/aufgaben/");
    await page.locator(".pz-install__btn").click();
    await expect(page.locator(".pz-install__tip")).toBeVisible();
    await expect(page.locator(".pz-install__tip")).toContainText("Home-Bildschirm");
    await ctx.close();
  });
});

test.describe("class mode", () => {
  test("teacher controls a move exercise with the keyboard", async ({ page }) => {
    await openPuzzle(page, "en", "mate-ladder", true);
    await page.keyboard.press("q");
    await expect(page.locator(".pz-asked__q")).toHaveCount(1);
    await page.keyboard.press("a");
    await expect(page.locator(".pz-asked__a")).toHaveCount(1);
    await page.keyboard.press("h");
    await expect(page.locator(".pz-asked__h")).toHaveCount(1);
    await page.keyboard.press("m");
    await expect(page.locator(".pz-log li")).toHaveCount(2);
    await page.waitForTimeout(700);
    await page.keyboard.press("m");
    await expect(page.locator(".pz-explain")).toBeVisible();
    await page.keyboard.press("b");
    await expect(page.locator(".pz--textoff")).toHaveCount(1);
    await page.keyboard.press("b");
    const before = await page.locator(".pz-title").textContent();
    await page.keyboard.press("ArrowRight");
    await expect(page.locator(".pz-title")).not.toHaveText(before);
    await page.keyboard.press("Escape");
    await expect(page.locator(".pz--class")).toHaveCount(0);
  });

  test("explore choice with key O (German)", async ({ page }) => {
    await openPuzzle(page, "de", "king-castle", true);
    await page.locator('[data-opt="oo"]').click();
    await expect(page.locator(".pz-confirm")).toContainText("Guter Zug");
    await page.keyboard.press("o");
    await expect(page.locator(".pz-feedback")).toContainText("nur einen guten Zug");
    await expect(page.locator(".pz-explain")).toBeVisible();
  });

  test("best move: why question, then explanation (S skips it)", async ({ page }) => {
    await openPuzzle(page, "en", "ita-w-d4", true);
    await page.keyboard.press("m");                 // 5.d4 exd4 (guided sequence)
    await expect(page.locator(".pz-log li")).toHaveCount(2);
    await page.waitForTimeout(700);
    await page.keyboard.press("m");                 // 6.cxd4
    await expect(page.locator(".pz-why")).toBeVisible();
    await page.keyboard.press("s");
    await expect(page.locator(".pz-explain")).toBeVisible();
  });
});

test.describe("phones", () => {
  test.use({ viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true });

  test("compact selectors switch path, topic and level", async ({ page }) => {
    await openPuzzle(page, "en", "centre-squares");
    await expect(page.locator(".pz-tracks")).toBeHidden();
    await page.locator('[data-s="track"]').selectOption("tactics");
    await expect(page.locator(".pz-title")).toHaveText("A free piece");
    await page.locator('[data-s="topic"]').selectOption("mate");
    await expect(page.locator(".pz-meta__topic")).toHaveText("Checkmate patterns");
    await page.locator('[data-s="level"]').selectOption("2");
    await expect(page.locator(".pz-meta .pz-stars")).toHaveAttribute("title", "Level 2");
  });

  test("result scrolls into view, Next scrolls back to the board", async ({ page }) => {
    await openPuzzle(page, "de", "activity-open-file");
    await playMove(page, "a1d1");
    await expect(page.locator(".pz-why")).toBeInViewport({ ratio: 0.3 });
    await page.locator(".pz-act--next").click();
    await page.waitForTimeout(1000);
    const top = await page.locator(".pz-board").evaluate(e => e.getBoundingClientRect().top);
    expect(top).toBeGreaterThanOrEqual(0);
    expect(top).toBeLessThan(812 * 0.36);            // the board starts in the upper third of the screen
  });
});

test.describe("after solving: free play and guided sequences", () => {
  test("Explore position: both colours move, Undo, back to the exercise (normal page)", async ({ page }) => {
    await openPuzzle(page, "en", "loose-free-piece");
    await playMove(page, "d1d5");
    await expect(page.locator(".pz-explain")).toBeVisible();
    await page.locator(".pz-act--e").click();
    await expect(page.locator(".pz--exploring")).toHaveCount(1);
    await playMove(page, "e8e7");                       // Black moves too
    await playMove(page, "d5d7");
    await expect(page.locator(".pz-feedback")).toContainText("Ke7 Rd7+");
    await page.locator(".pz-act--u").click();
    await expect(page.locator(".pz-feedback")).toContainText("Ke7");
    await expect(page.locator(".pz-feedback")).not.toContainText("Rd7");
    await page.keyboard.press("Escape");
    await expect(page.locator(".pz--exploring")).toHaveCount(0);
    await expect(page.locator('.pz .qb__sq[data-sq="d5"] img')).toHaveCount(1);   // back to the final position
    await expect(page.locator('.pz .qb__sq[data-sq="e8"] img')).toHaveCount(1);
  });

  test("Explore position in class mode with keys E and U (German)", async ({ page }) => {
    await openPuzzle(page, "de", "loose-free-piece", true);
    await page.keyboard.press("m");
    await expect(page.locator(".pz-explain")).toBeVisible();
    await page.keyboard.press("e");
    await expect(page.locator(".pz-act--ex")).toContainText("Zurück zur Aufgabe");
    await playMove(page, "e8e7");
    await expect(page.locator(".pz-feedback")).toContainText("Ke7");
    await page.keyboard.press("u");
    await expect(page.locator(".pz-feedback")).not.toContainText("Ke7");
    await page.keyboard.press("e");
    await expect(page.locator(".pz--exploring")).toHaveCount(0);
    await expect(page.locator(".pz--class")).toHaveCount(1);
  });

  test("guided sequence: prompt after the reply, then the second move", async ({ page }) => {
    await openPuzzle(page, "en", "ita-w-d4");
    await playMove(page, "d2d4");
    await expect(page.locator(".pz-feedback")).toContainText("How do you keep two pawns in the centre?");
    await expect(page.locator(".pz-panel")).not.toHaveClass(/is-done/);
    await page.waitForTimeout(600);
    await playMove(page, "c3d4");
    await expect(page.locator(".pz-why")).toBeVisible();
  });
});
