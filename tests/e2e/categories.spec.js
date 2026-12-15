// Category structure on the page: four paths, new topics, EN and DE.
const { test, expect, openPuzzle } = require("./fixtures");

const T = {
  en: { tracks: ["All paths", "Principles and Plans", "Openings: Understand, Don't Memorise", "Tactics, Step by Step", "Endgames: Logic Over Theory"],
        topics: { principles: ["Pawn structure and weak squares", "Prophylaxis", "Positional sacrifices and compensation", "Converting advantages"],
                  tactics: ["Deflection and decoy", "Removing the defender"],
                  endgames: ["King activity and opposition", "Pawn endgames and promotion", "Rook endgames: core principles", "Minor piece endgames", "Practical endgame technique"] } },
  de: { tracks: ["Alle Pfade", "Prinzipien und Pläne", "Eröffnungen: Verstehen statt auswendig lernen", "Taktik Schritt für Schritt", "Endspiele: Logik statt Theorie"],
        topics: { principles: ["Bauernstruktur und schwache Felder", "Prophylaxe", "Positionelle Opfer und Kompensation", "Vorteile verwerten"],
                  tactics: ["Ablenkung und Hinlenkung", "Beseitigung des Verteidigers"],
                  endgames: ["Königsaktivität und Opposition", "Bauernendspiele und Umwandlung", "Turmendspiele: Grundprinzipien", "Leichtfigurenendspiele", "Praktische Endspieltechnik"] } },
};

for (const lang of ["en", "de"]) {
  test(`four paths and the new topics are shown (${lang})`, async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 900 });
    await openPuzzle(page, lang, "centre-squares");
    const tracks = page.locator(".pz-track .pz-track__title");
    await expect(tracks).toHaveText(T[lang].tracks);
    for (const [track, names] of Object.entries(T[lang].topics)) {
      await page.locator(`.pz-track[data-track="${track}"]`).click();
      const topics = page.locator(".pz-topics");
      for (const n of names) {
        const chip = topics.locator("button", { hasText: n });
        await expect(chip, `${track}: ${n}`).toHaveCount(1);
        await chip.click();
        await expect(page.locator(".pz-panel .pz-title")).toBeVisible();
        const count = Number((await chip.locator(".pz-chip__n, span").last().textContent()).trim());
        expect(count, `${n} has at least 5 exercises`).toBeGreaterThanOrEqual(5);
      }
    }
  });
}

test("an endgame exercise works in class mode (German)", async ({ page }) => {
  await openPuzzle(page, "de", "eg-opposition-first", true);
  await expect(page.locator(".pz--class")).toHaveCount(1);
  await page.keyboard.press("m");
  await expect(page.locator(".pz-log li")).toHaveCount(1);
});

for (const [lang, name] of [["en", "Colle System"], ["de", "Colle-System"]]) {
  test(`openings path shows the ${name} topic (${lang})`, async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 900 });
    await openPuzzle(page, lang, "colle-first-move");
    await page.locator('.pz-track[data-track="openings"]').click();
    const chip = page.locator(".pz-topics button", { hasText: name });
    await expect(chip).toHaveCount(1);
    await chip.click();
    const n = Number((await chip.locator(".pz-chip__n").textContent()).trim());
    expect(n).toBeGreaterThanOrEqual(25);
    await expect(page.locator(".pz-panel .pz-title")).toBeVisible();
  });
}

for (const [lang, name] of [["en", "Grand Prix Attack"], ["de", "Grand-Prix-Angriff"]]) {
  test(`openings path shows the ${name} topic (${lang})`, async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 900 });
    await openPuzzle(page, lang, "gp-third-move");
    await page.locator('.pz-track[data-track="openings"]').click();
    const chip = page.locator(".pz-topics button", { hasText: name });
    await expect(chip).toHaveCount(1);
    await chip.click();
    const n = Number((await chip.locator(".pz-chip__n").textContent()).trim());
    expect(n).toBeGreaterThanOrEqual(20);
    await expect(page.locator(".pz-panel .pz-title")).toBeVisible();
  });
}
