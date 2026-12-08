// Responsive layout: desktop, tablet and phone, normal page and class mode,
// English and German. No horizontal overflow, board and controls on screen,
// no console errors (checked by the fixture).
const { test, expect, openPuzzle } = require("./fixtures");

const VIEWPORTS = {
  desktop: { width: 1440, height: 900 },
  tablet: { width: 768, height: 1024 },
  mobile: { width: 375, height: 812 },
};
// a move exercise with an opening line, a choice exercise, a squares exercise
const SAMPLES = ["qgd-elephant-trap", "flex-qgd-bb4", "centre-squares"];

for (const [name, vp] of Object.entries(VIEWPORTS)) {
  for (const lang of ["en", "de"]) {
    for (const classMode of [false, true]) {
      test(`${name} ${lang} ${classMode ? "class mode" : "normal"}`, async ({ browser }) => {
        const { serveRepo, watchErrors } = require("../helpers");
        const ctx = await browser.newContext({ viewport: vp, isMobile: name === "mobile", hasTouch: name !== "desktop" });
        await serveRepo(ctx);
        const page = await ctx.newPage();
        const errors = watchErrors(page);
        for (const id of SAMPLES) {
          await openPuzzle(page, lang, id, classMode);
          await page.waitForTimeout(150);
          const m = await page.evaluate(() => {
            const r = s => { const e = document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return { l: b.left, r: b.right, t: b.top, b: b.bottom, w: b.width }; };
            const cls = document.querySelector(".pz--class");
            return {
              iw: innerWidth, ih: innerHeight,
              doc: document.documentElement.scrollWidth,
              cls: cls ? { sw: cls.scrollWidth, cw: cls.clientWidth } : null,
              board: r(".pz-board"),
              buttons: [...document.querySelectorAll(".pz-actions .btn, .pz-classbar .btn, .pz-classbar select")].map(e => e.getBoundingClientRect()).filter(b => b.width).map(b => ({ l: b.left, r: b.right })),
            };
          });
          const where = `${id} ${name} ${lang} ${classMode ? "class" : "normal"}`;
          expect(m.doc, `${where}: page has no horizontal overflow`).toBeLessThanOrEqual(m.iw);
          if (m.cls) expect(m.cls.sw, `${where}: class mode has no horizontal overflow`).toBeLessThanOrEqual(m.cls.cw);
          expect(m.board.l, `${where}: board left edge on screen`).toBeGreaterThanOrEqual(0);
          expect(m.board.r, `${where}: board right edge on screen`).toBeLessThanOrEqual(m.iw + 0.5);
          expect(m.board.w, `${where}: board has a usable size`).toBeGreaterThan(250);
          if (classMode && name !== "mobile") expect(m.board.b, `${where}: whole board visible in class mode`).toBeLessThanOrEqual(m.ih + 0.5);
          if (!classMode) expect(m.board.b - m.board.t, `${where}: board fits the screen height`).toBeLessThanOrEqual(m.ih);
          for (const b of m.buttons) {
            expect(b.l, `${where}: controls inside the screen`).toBeGreaterThanOrEqual(-0.5);
            expect(b.r, `${where}: controls inside the screen`).toBeLessThanOrEqual(m.iw + 0.5);
          }
        }
        expect(errors).toEqual([]);
        await ctx.close();
      });
    }
  }
}

test("phone: board and task visible without scrolling", async ({ browser }) => {
  const { serveRepo } = require("../helpers");
  const ctx = await browser.newContext({ viewport: VIEWPORTS.mobile, isMobile: true, hasTouch: true });
  await serveRepo(ctx);
  const page = await ctx.newPage();
  await openPuzzle(page, "en", "centre-squares");
  const top = await page.locator(".pz-board").evaluate(e => e.getBoundingClientRect().top);
  expect(top).toBeLessThan(330);
  await ctx.close();
});
