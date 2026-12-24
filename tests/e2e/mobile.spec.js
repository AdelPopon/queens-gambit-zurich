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

// Install section of the start screen (js/puzzles/install.js): phones and tablets only, never in the installed app
const UA = {
  safari: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Mobile/15E148 Safari/604.1",
  chromeIos: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/140.0.0.0 Mobile/15E148 Safari/604.1",
  instagram: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 400.0.0.0",
  chrome: "Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36",
  samsung: "Mozilla/5.0 (Linux; Android 15; SM-S921B) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/28.0 Chrome/130.0.0.0 Mobile Safari/537.36",
  firefox: "Mozilla/5.0 (Android 15; Mobile; rv:140.0) Gecko/140.0 Firefox/140.0"
};
const GUIDE = {
  en: { safari: ["Safari on iPhone", "Add to Home Screen"], chromeIos: ["Chrome on iPhone", "address bar"], instagram: ["inside another app", "Open in Safari"], chrome: ["Chrome on Android", "Install app"], samsung: ["Samsung Internet", "Add page to"], firefox: ["Firefox on Android", "Add to Home screen"] },
  de: { safari: ["Safari auf dem iPhone", "Zum Home-Bildschirm"], chromeIos: ["Chrome auf dem iPhone", "Adressleiste"], instagram: ["in einer anderen App", "In Safari öffnen"], chrome: ["Chrome auf Android", "App installieren"], samsung: ["Samsung Internet", "Seite hinzufügen zu"], firefox: ["Firefox auf Android", "Zum Startbildschirm hinzufügen"] }
};
for (const lang of ["en", "de"]) {
  for (const [name, ua] of Object.entries(UA)) {
    test.describe(`install guide ${name} (${lang})`, () => {
      test.use({ userAgent: ua, viewport: { width: 375, height: 812 } });
      test("section under the modes, steps for this browser, closes with button, Esc and outside", async ({ page }) => {
        await page.goto(BASE + (lang === "de" ? "/aufgaben/" : "/en/puzzles/"));
        const s = page.locator(".pzx-inst"), g = page.locator(".pzx-guide");
        await expect(s).toBeVisible();
        await expect(page.locator(".pzx-install")).toHaveCount(0);
        await expect(g).toHaveCount(0);
        expect((await s.boundingBox()).y).toBeGreaterThan((await page.locator(".pzx-begin").boundingBox()).y);
        expect((await s.boundingBox()).y).toBeLessThan((await page.locator(".pzp__credit").boundingBox()).y);
        await s.locator("[data-how]").click();
        for (const x of GUIDE[lang][name]) await expect(g).toContainText(x);
        await page.keyboard.press("Escape");
        await expect(g).toHaveCount(0);
        await expect(s.locator("[data-how]")).toBeFocused();
        await s.locator("[data-install]").click();          // no native installation here: the guide
        await expect(g).toBeVisible();
        await page.mouse.click(180, 20);
        await expect(g).toHaveCount(0);
        await s.locator("[data-how]").click();
        await g.locator("[data-ok]").click();
        await expect(g).toHaveCount(0);
        await page.locator(".pzx-mode--path").click();
        await expect(s).toBeHidden();
      });
    });
  }
}
test.describe("install section", () => {
  test.use({ userAgent: UA.chrome, viewport: { width: 390, height: 844 } });
  test("the browser's own installation is used when it is offered, and the section goes away once installed", async ({ page }) => {
    await page.goto(BASE + "/en/puzzles/");
    await page.evaluate(() => { const e = new Event("beforeinstallprompt"); e.prompt = () => { window.__asked = (window.__asked || 0) + 1; }; e.userChoice = Promise.resolve({ outcome: "dismissed" }); window.dispatchEvent(e); });
    await page.locator("[data-install]").click();
    expect(await page.evaluate(() => window.__asked)).toBe(1);
    await expect(page.locator(".pzx-guide")).toHaveCount(0);
    await page.locator("[data-install]").click();            // the offer is used up: the guide
    await expect(page.locator(".pzx-guide")).toBeVisible();
    await page.evaluate(() => window.dispatchEvent(new Event("appinstalled")));
    await expect(page.locator(".pzx-guide")).toHaveCount(0);
    await expect(page.locator(".pzx-inst")).toBeHidden();
  });
  test("not in the installed app", async ({ page }) => {
    await page.addInitScript(() => { const mm = window.matchMedia.bind(window); window.matchMedia = q => q.includes("display-mode: standalone") ? { matches: true, media: q, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} } : mm(q); });
    await page.goto(BASE + "/en/puzzles/");
    await expect(page.locator(".pzx-mode")).toHaveCount(3);
    await expect(page.locator(".pzx-inst")).toHaveCount(0);
  });
});
// Start screen: account buttons on phones, icon and one button on wider screens (texts and layout: Adela, 24.12.2026)
for (const [lang, url, T] of [["en", "/en/puzzles/", ["Create free account", "Log in", "My account", "Create your free account"]], ["de", "/aufgaben/", ["Gratis registrieren", "Anmelden", "Mein Konto", "Kostenloses Konto erstellen"]]]) {
  test(`start screen, account on phones and computers (${lang})`, async ({ page }) => {
    await page.route("https://*.supabase.co/**", r => r.fulfill({ status: 200, contentType: "application/json", body: "[]", headers: { "access-control-allow-origin": "*", "access-control-allow-headers": "*" } }));
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto(BASE + url);
    await expect(page.locator(".pzp__lead")).toHaveCount(0);
    const b = page.locator(".pzx-home__acc button"), pop = page.locator(".pzx-acc__pop");
    await expect(b).toHaveText([T[0], T[1]]);
    await expect(page.locator(".pzx-acc__btn")).toBeHidden();
    await expect(page.locator(".pzx-setbtn")).toBeVisible();
    const r = await b.evaluateAll(x => x.map(e => { const q = e.getBoundingClientRect(); return [Math.round(q.width), Math.round(q.height), Math.round(q.top)]; }));
    expect(r[0]).toEqual(r[1]);
    const row = await Promise.all([".pzx-home__acc", ".pzx-setbtn", ".pzx-modes"].map(s => page.locator(s).boundingBox()));
    expect(row[1].x, "Settings at the right of the account buttons").toBeGreaterThan(row[0].x + row[0].width);
    expect([Math.round(row[0].x), Math.round(row[1].x + row[1].width)], "aligned with the cards").toEqual([Math.round(row[2].x), Math.round(row[2].x + row[2].width)]);
    expect(row[2].y, "one row above the cards").toBeGreaterThan(row[0].y + row[0].height);
    expect(row[1].y + row[1].height).toBeLessThanOrEqual(row[0].y + row[0].height);
    await page.locator(".pzx-setbtn").click();
    const sp = await page.locator(".pzx-setpop").boundingBox();
    expect(sp.y, "Settings open under their button").toBeLessThan(row[0].y + row[0].height + 20); expect(sp.x).toBeGreaterThanOrEqual(0); expect(sp.x + sp.width).toBeLessThanOrEqual(375);
    await page.locator("[data-setclose]").click();
    for (const [i, mode] of [[0, "signup"], [1, "login"]]) {
      await b.nth(i).click();
      await expect(pop).toBeVisible();
      await expect(pop.locator(`[data-accmode="${mode}"]`)).toHaveAttribute("aria-checked", "true");
      expect((await pop.boundingBox()).y).toBeGreaterThan(r[0][2]);
      await pop.locator("[data-accx]").click();
      await expect(pop).toBeHidden();
    }
    const h = await page.locator(".pzx-mode").evaluateAll(x => x.map(e => Math.round(e.getBoundingClientRect().height)));
    expect(new Set(h).size, "cards of the same height").toBe(1);
    await expect(page.locator(".site-footer .pzp__credit")).toContainText("Colin M.L. Burnett");
    await page.setViewportSize({ width: 1280, height: 900 });
    await expect(page.locator(".pzx-home__acc")).toBeHidden();
    await expect(page.locator(".pzx-acc__btn")).toBeVisible();
    await page.locator(".pzx-create").click();
    await expect(pop.locator('[data-accmode="signup"]')).toHaveAttribute("aria-checked", "true");
    await expect(page.locator(".pzx-create__l")).toHaveText(T[3]);
    // signed in: My account, with everything the panel offers
    await page.evaluate(() => localStorage.setItem("qgz-pz-session", JSON.stringify({ access_token: "x", refresh_token: "y", expires_at: Date.now() / 1000 + 9e5, email: "a@example.org", user: "u1" })));
    await page.setViewportSize({ width: 375, height: 812 });
    await page.reload();
    await expect(b).toHaveText([T[2]]);
    await b.click();
    await expect(pop.locator("[data-out]")).toBeVisible();
    await expect(pop.locator("[data-del]")).toBeVisible();
    await page.setViewportSize({ width: 1280, height: 900 });
    await expect(page.locator(".pzx-create")).toBeHidden();
  });
}
test("start screen, Find your starting point: two equal cards, information on demand, both functions open", async ({ page }) => {
  for (const [w, h, url, ends] of [[1280, 900, "/en/puzzles/", ["from the beginning.", "your starting level."]], [820, 1100, "/aufgaben/", ["von Anfang an.", "Einstiegsniveau heraus."]], [375, 740, "/en/puzzles/", ["from the beginning.", "your starting level."]], [320, 640, "/aufgaben/", ["von Anfang an.", "Einstiegsniveau heraus."]]]) {
    await page.setViewportSize({ width: w, height: h });
    await page.goto(BASE + url);
    const box = s => page.locator(s).evaluateAll(x => x.map(e => { const q = e.getBoundingClientRect(); return [Math.round(q.top), Math.round(q.width), Math.round(q.height)]; }));
    for (const s of [".pzx-start", ".pzx-start__go", ".pzx-start__i"]) { const b = await box(s); expect(b.length).toBe(2); expect(b[0], s + " at " + w).toEqual(b[1]); }
    const pop = page.locator(".pzx-start__pop"), info = page.locator("[data-info]");
    for (const i of [0, 1]) {
      await info.nth(i).click();
      await expect(pop.nth(i)).toBeVisible(); await expect(pop.nth(1 - i)).toBeHidden();
      await expect(pop.nth(i)).toContainText(ends[i]);
      const b = await pop.nth(i).boundingBox();
      expect(b.x).toBeGreaterThanOrEqual(0); expect(b.x + b.width).toBeLessThanOrEqual(w); expect(b.y).toBeGreaterThanOrEqual(0);
    }
    await page.keyboard.press("Escape");
    await expect(pop.nth(1)).toBeHidden(); await expect(info.nth(1)).toBeFocused();
    await info.nth(0).click(); await expect(pop.nth(0)).toBeVisible(); await page.locator(".site-footer").click({ position: { x: 2, y: 2 } });
    await expect(pop.nth(0)).toBeHidden();
  }
});
test("install section: not on a computer, even in a narrow window", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto(BASE + "/en/puzzles/");
  await expect(page.locator(".pzx-mode")).toHaveCount(3);
  await expect(page.locator(".pzx-inst")).toHaveCount(0);
});
