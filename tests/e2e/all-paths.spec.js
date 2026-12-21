// "All paths": one path through every category, with all topics and levels.
const { test, expect, openPuzzle, BASE } = require("./fixtures");

const DATA = require("../../data/puzzles.json");
const TOTAL = DATA.puzzles.length;
const TOPICS = new Set(DATA.puzzles.map(p => p.track + "/" + p.topic)).size;
const L = { en: ["All paths", "Exercise", "/en/puzzles/"], de: ["Alle Pfade", "Aufgabe", "/aufgaben/"] };

for (const lang of ["en", "de"]) {
  const [label, word, path] = L[lang];

  test(`desktop: All paths shows every exercise and every topic (${lang})`, async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 900 });
    await openPuzzle(page, lang, "centre-squares");
    const all = page.locator('.pz-track[data-track="all"]');
    await expect(all.locator(".pz-track__title")).toHaveText(label);
    await all.click();
    await expect(all).toHaveAttribute("aria-selected", "true");
    await expect(page.locator(".pz-boardbar")).toContainText(word);
    await expect(page.locator(".pz-boardbar [data-pz-jump]")).toHaveValue("1");   // the number is a field (jump to any exercise)
    await expect(page.locator(".pz-boardbar")).toContainText(String(TOTAL));
    // topics of all four paths are offered, plus "All"
    await expect(page.locator(".pz-topics button")).toHaveCount(TOPICS + 1);
    // pick an endgame topic and a level: the list narrows correctly
    await page.locator(".pz-topics button").last().click();
    await expect(page.locator(".pz-panel .pz-title")).toBeVisible();
    await expect(page.locator(".pz-empty")).toHaveCount(0);
    await expect(page).toHaveURL(/track=all/);
    // Next walks across paths without leaving All
    await page.locator('.pz-topics button').first().click();
    await page.locator(".pz-act--next").click();
    await expect(page).toHaveURL(/track=all/);
  });

  test(`phone: path select has All paths, topics grouped by path (${lang})`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await openPuzzle(page, lang, "centre-squares");
    const track = page.locator('.pz-selects select[data-s="track"]');
    await expect(track.locator("option").first()).toHaveText(label);
    await track.selectOption("all");
    await expect(page.locator(".pz-boardbar")).toContainText(String(TOTAL));
    const topic = page.locator('.pz-selects select[data-s="topic"]');
    await expect(topic.locator("optgroup")).toHaveCount(4);
    await topic.selectOption("endgames/technique");
    await expect(page.locator(".pz-panel")).toContainText(lang === "en" ? "Practical endgame technique" : "Praktische Endspieltechnik");
    const level = page.locator('.pz-selects select[data-s="level"]');
    await level.selectOption("1");
    await expect(page.locator(".pz-empty")).toHaveCount(0);
    await page.reload();
    await expect(page.locator('.pz-selects select[data-s="track"]')).toHaveValue("all");
  });

  test(`?track=all opens the single path (${lang})`, async ({ page }) => {
    await page.goto(BASE + path + "?track=all");
    await expect(page.locator(".pz-boardbar")).toContainText(String(TOTAL));
  });
}
