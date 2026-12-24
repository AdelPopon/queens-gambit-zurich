// Phones only: Puzzles quick link in the header (no Instagram icon), focus view
// inside a mode of the puzzle page (site header hidden, back to the modes), and a clean home-screen app.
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

    test(`phone ${vp.width}px: start screen with header, focus view inside a mode (${lang})`, async ({ page }) => {
      await page.setViewportSize(vp);
      await page.goto(BASE + puz);
      await expect(page.locator(".site-header")).toBeVisible();
      await expect(page.locator(".pzx-mode")).toHaveCount(3);
      await openPuzzle(page, lang, "centre-squares");
      await expect(page.locator(".site-header")).toBeHidden();
      const back = page.locator(".pzx-back").first();
      await expect(back).toBeVisible();
      const b = await back.boundingBox();
      expect(b.y, "back control at the top").toBeLessThan(40);
      const board = await box(page, ".pz .qb");
      expect(board.y).toBeLessThan(vp.height * 0.45);
      await back.click();
      await expect(page.locator(".pzx-mode")).toHaveCount(3);
      await expect(page.locator(".site-header")).toBeVisible();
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

// Phones: puzzle controls without boxes (no border, no filled background),
// touch areas of at least 44px, and no extra height; desktop keeps the boxes.
const CONTROLS = [".pz-act--prev", ".pz-act--next", ".pz-act--help"];   // the Learning Path settings are in the top bar now
const look = (page, sel) => page.locator(sel).first().evaluate(e => {
  const cs = getComputedStyle(e), r = e.getBoundingClientRect();
  const bw = ["Top", "Right", "Bottom", "Left"].map(s => parseFloat(cs["border" + s + "Width"]) * (cs["border" + s + "Style"] === "none" ? 0 : 1));
  const transparent = c => c === "transparent" || /rgba\(.*,\s*0\)$/.test(c);
  return { bw, bg: cs.backgroundColor, bgTransparent: transparent(cs.backgroundColor), w: r.width, h: r.height };
});

for (const lang of ["en", "de"]) {
  test(`phone: puzzle controls have no boxes and keep 44px touch areas (${lang})`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await openPuzzle(page, lang, "eg-rule-of-square");
    for (const sel of CONTROLS) {
      const s = await look(page, sel);
      expect(s.bgTransparent, `${sel}: no filled background (${s.bg})`).toBe(true);
      [0, 1, 2, 3].forEach(i => expect(s.bw[i], `${sel}: no border`).toBe(0));
      expect(s.h, `${sel}: touch height`).toBeGreaterThanOrEqual(44);
      expect(s.h, `${sel}: no extra height`).toBeLessThanOrEqual(48);
      if (sel !== ".pz-act--help") expect(s.w, `${sel}: touch width`).toBeGreaterThanOrEqual(44);
    }
    // Explore position and Report a problem on one row right under the board, then previous and next, the card, Ask me a question
    const prev = await page.locator(".pz-act--prev").boundingBox(), next = await page.locator(".pz-act--next").boundingBox(), help = await page.locator(".pz-act--help").boundingBox();
    const ex = await page.locator(".pz-act--e").boundingBox(), card = await page.locator(".pz-panel").boundingBox();
    expect(Math.abs(prev.y - next.y)).toBeLessThan(4);
    expect(prev.y + prev.height).toBeLessThanOrEqual(card.y + 1);
    const board = await page.locator(".pz-board").boundingBox(), rep = await page.locator(".pz-reportlink").boundingBox();
    expect(Math.abs((rep.y + rep.height / 2) - (ex.y + ex.height / 2))).toBeLessThan(4);
    expect(ex.y).toBeGreaterThanOrEqual(board.y + board.height - 1);
    expect(ex.y + ex.height).toBeLessThanOrEqual(prev.y + 1);
    expect(await page.locator("[data-pz-jump]").count(), "no exercise number").toBe(0);
    expect(help.y).toBeGreaterThanOrEqual(card.y + card.height - 1);
  });

  test(`desktop keeps the boxed controls (${lang})`, async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 900 });
    await openPuzzle(page, lang, "eg-rule-of-square");
    const help = await look(page, ".pz-act--help");
    expect(help.bgTransparent, "Ask me a question keeps its dark box").toBe(false);
    const prev = await look(page, ".pz-act--prev");
    expect(prev.bw[0], "arrows keep their border").toBeGreaterThan(0);
  });
}

// Phones (Learning Path): previous and next stay above the card; under the board, after solving: start
// again and Explore position on one row; while exploring: back, undo and reset.
const { playMove } = require("./fixtures");
for (const lang of ["en", "de"]) for (const width of [390, 320]) {
  test(`phone ${width}px: navigation above the card, actions on one row (${lang})`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await openPuzzle(page, lang, "eg-rule-of-square");
    const navTop = async () => page.locator(".pz-act--next").evaluate(e => e.getBoundingClientRect().top + window.scrollY);
    const before = await navTop();
    await playMove(page, "a4a5");
    await expect(page.locator(".pz-act--e")).toBeVisible();
    expect(Math.abs((await navTop()) - before), "next stays in place").toBeLessThan(2);
    const row = async () => {
      const r = await page.locator(".pz-actions [data-act]:not(.pz-act--next2)").evaluateAll(els => els.map(e => { const b = e.getBoundingClientRect(); return { act: e.dataset.act, x: b.x, y: b.y + b.height / 2, w: b.width }; }));
      const ys = r.map(o => o.y);
      expect(Math.max(...ys) - Math.min(...ys), "one row").toBeLessThan(8);
      r.forEach(o => expect(o.x + o.w).toBeLessThanOrEqual(width));
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      return r.slice().sort((a, b) => a.x - b.x).map(o => o.act);
    };
    expect(await row()).toEqual(["r", "e"]);
    await page.locator(".pz-act--e").click();
    expect(await row()).toEqual(["ex", "u", "x"]);
  });
}
