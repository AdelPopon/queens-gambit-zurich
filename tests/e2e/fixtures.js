// Common Playwright fixture: repository served by routing, errors collected
// and checked after every test.
const base = require("@playwright/test");
const { serveRepo, watchErrors, BASE, PAGES } = require("../helpers");

const test = base.test.extend({
  page: async ({ page }, use) => {
    await serveRepo(page.context());
    const errors = watchErrors(page);
    await use(page);
    base.expect(errors, "no console or page errors").toEqual([]);
  },
});

/* Opens one exercise; optional class mode. */
async function openPuzzle(page, lang, id, classMode) {
  await page.goto(BASE + PAGES[lang] + "?p=" + id + (classMode ? "&class=1" : ""));
  await page.locator(".pz-panel .pz-title").waitFor();
  if (classMode) await page.locator(".pz--class").waitFor();
}

async function playMove(page, uci) {
  await page.locator(`.pz .qb__sq[data-sq="${uci.slice(0, 2)}"]`).click();
  await page.locator(`.pz .qb__sq[data-sq="${uci.slice(2, 4)}"]`).click();
}

module.exports = { test, expect: base.expect, openPuzzle, playMove, BASE, PAGES };
