// No topic/level combination may show an empty list: levels without exercises
// are disabled, and every topic has exercises at each available level.
const { test, expect, openPuzzle } = require("./fixtures");

for (const lang of ["en", "de"]) {
  test(`never an empty exercise list (${lang})`, async ({ page }) => {
    test.setTimeout(360000); // walks every path (incl. All paths), topic and level
    await page.setViewportSize({ width: 1366, height: 900 });
    await openPuzzle(page, lang, "centre-squares");
    const tracks = await page.locator(".pz-track").count();
    for (let t = 0; t < tracks; t++) {
      await page.locator(".pz-track").nth(t).click();
      const topics = await page.locator(".pz-topics button").count();
      for (let i = 0; i < topics; i++) {
        await page.locator(".pz-topics button").nth(i).click();
        for (let lv = 0; lv <= 3; lv++) {
          const chip = page.locator(`.pz-levels [data-level="${lv}"]`);
          if (await chip.isDisabled()) continue;
          await chip.click();
          await expect(page.locator(".pz-empty"), `track ${t} topic ${i} level ${lv}`).toHaveCount(0);
          await expect(page.locator(".pz-panel .pz-title")).toBeVisible();
        }
        await page.locator('.pz-levels [data-level="0"]').click();
      }
    }
  });
}

test("a level chosen earlier falls back to all when the new topic has none", async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 900 });
  await openPuzzle(page, "en", "centre-squares");
  await page.locator('.pz-levels [data-level="3"]').click();
  // switch to every topic: the list is never empty
  const topics = await page.locator(".pz-topics button").count();
  for (let i = 0; i < topics; i++) {
    await page.locator(".pz-topics button").nth(i).click();
    await expect(page.locator(".pz-empty")).toHaveCount(0);
  }
});
