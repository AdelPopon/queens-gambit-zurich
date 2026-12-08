// Layout restyle: "About the puzzles" and "Class mode" share one row;
// direct actions are icon buttons with localized aria-label and title.
const { test, expect, openPuzzle, playMove } = require("./fixtures");

const LABELS = {
  en: { about: "About the puzzles", cls: "Class mode",
        icons: ["Previous", "Next exercise", "Start again", "Undo", "Replay the moves"] },
  de: { about: "Über die Aufgaben", cls: "Klassenmodus",
        icons: ["Zurück", "Nächste Aufgabe", "Neu beginnen", "Zug zurück", "Züge nachspielen"] },
};
const SIZES = { desktop: { width: 1366, height: 900 }, mobile: { width: 390, height: 844 } };

async function checkIcons(page, allowed) {
  const btns = page.locator(".pz-act--icon, .pz-iconbtn");
  const n = await btns.count();
  expect(n, "icon buttons present").toBeGreaterThan(0);
  for (let i = 0; i < n; i++) {
    const b = btns.nth(i);
    const label = await b.getAttribute("aria-label");
    const title = await b.getAttribute("title");
    expect(allowed, `aria-label "${label}" is localized`).toContain(label);
    expect(title.startsWith(label), `title matches aria-label (${label})`).toBe(true);
    expect(await b.locator("svg.pz-icon").count(), `${label}: has an icon`).toBe(1);
    expect((await b.evaluate(e => {
      const c = e.cloneNode(true); c.querySelectorAll("kbd,svg").forEach(x => x.remove());
      return c.textContent.trim();
    })), `${label}: no visible text`).toBe("");
  }
}

for (const lang of ["en", "de"]) {
  for (const [size, vp] of Object.entries(SIZES)) {
    test(`About and Class mode on one row, ${lang} ${size}`, async ({ page }) => {
      await page.setViewportSize(vp);
      await openPuzzle(page, lang, "centre-squares");
      const about = page.locator(".pzp__bar .pzp__more");
      const cls = page.locator(".pzp__bar .pz-classbtn");
      await expect(about).toHaveText(new RegExp(LABELS[lang].about));
      await expect(cls).toContainText(LABELS[lang].cls);
      const row = async () => {
        const a = await about.boundingBox(), c = await cls.boundingBox();
        expect(Math.abs((a.y + a.height / 2) - (c.y + c.height / 2)), "same row").toBeLessThan(6);
        expect(c.x, "Class mode to the right").toBeGreaterThan(a.x + a.width);
        expect(c.x + c.width, "Class mode inside viewport").toBeLessThanOrEqual(vp.width);
      };
      await row();
      await about.click();
      await expect(about).toHaveAttribute("aria-expanded", "true");
      await expect(page.locator(".pzp__lead")).toBeVisible();
      await row();
      await cls.click();
      await expect(page.locator(".pz--class")).toHaveCount(1);
    });

    test(`icon buttons have localized aria-label and title, ${lang} ${size}`, async ({ page }) => {
      await page.setViewportSize(vp);
      await openPuzzle(page, lang, "centre-squares");
      await checkIcons(page, LABELS[lang].icons);
      await openPuzzle(page, lang, "loose-free-piece");               // solve, explore: undo icon appears
      await playMove(page, "d1d5");
      await page.locator(".pz-act--e").click();
      await expect(page.locator(".pz-act--u.pz-act--icon")).toHaveCount(1);
      await checkIcons(page, LABELS[lang].icons);
      await openPuzzle(page, lang, "centre-squares", true);
      await checkIcons(page, LABELS[lang].icons);
      for (const name of ["r", "prev", "next"])
        await expect(page.locator(`.pz-act--${name}.pz-act--icon`)).toHaveCount(1);
    });
  }
}
