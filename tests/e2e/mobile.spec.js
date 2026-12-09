// Phones only: Puzzles quick link in the header (no Instagram icon), focus view
// on the puzzle page with one Exit control, and a clean home-screen app.
// Tablets and desktops keep the standard header and page.
const { test, expect, openPuzzle, BASE } = require("./fixtures");

const PHONES = [{ width: 390, height: 844 }, { width: 320, height: 640 }];
const LARGE = [{ width: 820, height: 1180 }, { width: 1366, height: 900 }];
const HOME = { en: ["/en/", "/en/puzzles/", "Puzzles", "Exit", "/en/"], de: ["/", "/aufgaben/", "Aufgaben", "Beenden", "/"] };

const box = (page, sel) => page.locator(sel).first().boundingBox();

for (const lang of ["en", "de"]) {
  const [home, puz, label, exit, exitHref] = HOME[lang];
  for (const vp of PHONES) {
    test(`phone ${vp.width}px header: Puzzles next to the logo, no Instagram, one row (${lang})`, async ({ page }) => {
      await page.setViewportSize(vp);
      await page.goto(BASE + home);
      const link = page.locator(".site-header .site-header__puzzles");
      await expect(link).toBeVisible();
      await expect(link).toHaveText(label);
      await expect(link).toHaveAttribute("href", puz);
      await expect(page.locator(".site-header .site-header__ig")).toBeHidden();
      const logo = await box(page, ".site-header .brand"), p = await box(page, ".site-header__puzzles");
      const menu = await box(page, ".site-nav__toggle"), join = await box(page, ".site-header__join");
      const mid = b => b.y + b.height / 2;
      for (const b of [p, menu, join]) expect(Math.abs(mid(b) - mid(logo)), "same row").toBeLessThan(8);
      expect(p.x, "after the logo").toBeGreaterThanOrEqual(logo.x + logo.width);
      expect(menu.x, "no overlap with Menu").toBeGreaterThanOrEqual(p.x + p.width);
      expect(join.x, "no overlap with Join").toBeGreaterThanOrEqual(menu.x + menu.width);
      expect(join.x + join.width, "inside the screen").toBeLessThanOrEqual(vp.width);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(vp.width);
      expect(p.height, "no line break").toBeLessThan(40);
      await link.click();
      await expect(page).toHaveURL(new RegExp(puz.replace(/\//g, "\\/") + "$"));
    });

    test(`phone ${vp.width}px puzzle page: focus view with ${exit} (${lang})`, async ({ page }) => {
      await page.setViewportSize(vp);
      await openPuzzle(page, lang, "centre-squares");
      await expect(page.locator(".site-header")).toBeHidden();
      const ex = page.locator(".pzp__exit");
      await expect(ex).toBeVisible();
      await expect(ex).toHaveText(exit);
      await expect(ex).toHaveAttribute("href", exitHref);
      const b = await ex.boundingBox();
      expect(b.y, "Exit at the top").toBeLessThan(30);
      // the board starts close to the top: more room for the exercise
      const board = await box(page, ".pz .qb");
      expect(board.y).toBeLessThan(vp.height * 0.4);
      await ex.click();
      await expect(page).toHaveURL(BASE + exitHref);
    });
  }

  for (const vp of LARGE) {
    test(`${vp.width}px keeps the standard header and page (${lang})`, async ({ page }) => {
      await page.setViewportSize(vp);
      await page.goto(BASE + home);
      await expect(page.locator(".site-header__puzzles")).toBeHidden();
      await expect(page.locator(".site-header .site-header__ig")).toBeVisible();
      await openPuzzle(page, lang, "centre-squares");
      await expect(page.locator(".site-header")).toBeVisible();
      await expect(page.locator(".pzp__exit")).toBeHidden();
    });
  }

  test(`home-screen app setup is clean (${lang})`, async ({ page, request }) => {
    await openPuzzle(page, lang, "centre-squares");
    await expect(page.locator('link[rel="manifest"]')).toHaveAttribute("href", puz + "manifest.webmanifest");
    await expect(page.locator('link[rel="apple-touch-icon"]')).toHaveCount(1);
    await expect(page.locator('link[rel="apple-touch-icon"]')).toHaveAttribute("href", "/assets/brand/puzzles-apple-touch-180.png");
    await expect(page.locator('meta[name="apple-mobile-web-app-capable"]')).toHaveAttribute("content", "yes");
    await expect(page.locator('meta[name="mobile-web-app-capable"]')).toHaveAttribute("content", "yes");
    const m = await page.evaluate(u => fetch(u).then(r => r.json()), puz + "manifest.webmanifest");
    expect(m.start_url).toBe(puz);
    expect(m.scope).toBe(puz);
    expect(m.display).toBe("standalone");
    expect(m.icons.some(i => i.sizes === "512x512" && i.purpose === "maskable")).toBe(true);
  });

  test(`installed app opens clean, even if saved from an exercise link (${lang})`, async ({ page }) => {
    await page.emulateMedia({ media: "screen" });
    await page.addInitScript(() => {
      const mm = window.matchMedia.bind(window);
      window.matchMedia = q => q.includes("display-mode: standalone") ? { matches: true, media: q, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} } : mm(q);
    });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(BASE + puz + "?p=centre-squares&class=1");
    await expect(page).toHaveURL(BASE + puz);
    await expect(page.locator(".pz--class")).toHaveCount(0);
  });
}
