// Square colours follow standard chess coordinates: a1 is dark, h1 is light,
// in normal view, in class mode and with the board seen from Black's side.
const { test, expect, openPuzzle } = require("./fixtures");

const FILES = "abcdefgh";
async function checkColours(page) {
  const sq = page.locator(".pz .qb__sq[data-sq]");
  await expect(sq).toHaveCount(64);
  const wrong = await sq.evaluateAll((els, FILES) => els.filter(e => {
    const s = e.dataset.sq, dark = (FILES.indexOf(s[0]) + Number(s[1])) % 2 === 1;
    return e.classList.contains(dark ? "qb__sq--light" : "qb__sq--dark") || !e.classList.contains(dark ? "qb__sq--dark" : "qb__sq--light");
  }).map(e => e.dataset.sq), FILES);
  expect(wrong, "squares with the wrong colour").toEqual([]);
  for (const [s, cls] of [["a1", "dark"], ["h1", "light"], ["a8", "light"], ["h8", "dark"], ["d1", "light"], ["e1", "dark"]])
    await expect(page.locator(`.pz .qb__sq[data-sq="${s}"]`)).toHaveClass(new RegExp(`qb__sq--${cls}`));
  // the rendered colours really differ
  const bg = s => page.locator(`.pz .qb__sq[data-sq="${s}"]`).evaluate(e => getComputedStyle(e).backgroundColor);
  expect(await bg("a1")).toBe(await bg("h8"));
  expect(await bg("a1")).not.toBe(await bg("h1"));
}

test("a1 is dark in normal view (white at the bottom)", async ({ page }) => {
  await openPuzzle(page, "en", "centre-squares");
  await checkColours(page);
});

test("a1 is dark when the board is seen from Black's side", async ({ page }) => {
  await openPuzzle(page, "de", "eg-defend-opposition"); // Black to move: board flipped
  const a1 = await page.locator('.pz .qb__sq[data-sq="a1"]').boundingBox();
  const h8 = await page.locator('.pz .qb__sq[data-sq="h8"]').boundingBox();
  expect(a1.y, "board is flipped").toBeLessThan(h8.y);
  await checkColours(page);
});

test("a1 is dark in class mode, also after flipping", async ({ page }) => {
  await openPuzzle(page, "en", "centre-squares", true);
  await checkColours(page);
  await page.keyboard.press("f");
  await checkColours(page);
});

const { BASE } = require("./fixtures");
for (const path of ["/", "/en/"]) {
  test(`home page board: a1 is dark (${path})`, async ({ page }) => {
    await page.goto(BASE + path);
    const sq = page.locator(".qb__sq[data-sq]");
    await expect(sq.first()).toBeAttached({ timeout: 10000 });
    const wrong = await sq.evaluateAll(els => els.filter(e => {
      const s = e.dataset.sq, dark = ("abcdefgh".indexOf(s[0]) + Number(s[1])) % 2 === 1;
      return !e.classList.contains(dark ? "qb__sq--dark" : "qb__sq--light");
    }).map(e => e.dataset.sq));
    expect(wrong).toEqual([]);
    await expect(page.locator('.qb__sq[data-sq="a1"]').first()).toHaveClass(/qb__sq--dark/);
  });
}
