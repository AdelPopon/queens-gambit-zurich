// Learning Path structure: four paths, topics as units, EN and DE.
const { test, expect, openPuzzle, BASE, PAGES } = require("./fixtures");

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
  test(`Learning Path: four paths and the new topics as units (${lang})`, async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 900 });
    await page.goto(BASE + PAGES[lang] + "?mode=path");
    await expect(page.locator(".pzl-track__name")).toHaveText([1, 3, 4, 2].map(i => T[lang].tracks[i].split(/[:,]/)[0]).concat(lang === "en" ? "Play against a bot" : "Gegen einen Bot spielen"));
    for (const [track, names] of Object.entries(T[lang].topics)) {
      const i = ["principles", "tactics", "endgames", "openings"].indexOf(track);
      await page.locator(".pzl-track").nth(i).click();
      for (const n of names) {
        const unit = page.locator(".pzl-label__t", { hasText: n });
        await expect(unit, `${track}: ${n}`).toHaveCount(1);
        await unit.click();
        const count = Number((await page.locator(".pzl-drop:visible .pzl-up__list li b").first().textContent()).trim().split("/").pop());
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

for (const [lang, names] of [["en", ["Colle System", "Grand Prix Attack"]], ["de", ["Colle-System", "Grand-Prix-Angriff"]]]) {
  test(`Learning Path: openings show ${names.join(" and ")} (${lang})`, async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 900 });
    await page.goto(BASE + PAGES[lang] + "?mode=path");
    await page.locator(".pzl-track").nth(3).click();
    for (const name of names) {
      await page.locator(".pzl-label__t", { hasText: name }).click();
      const n = Number((await page.locator(".pzl-drop:visible .pzl-up__list li b").first().textContent()).trim().split("/").pop());
      expect(n).toBeGreaterThanOrEqual(15);
    }
    // an exercise of the unit opens through an old link too
    await openPuzzle(page, lang, "colle-first-move");
    await expect(page.locator(".pz-panel")).toContainText(names[0]);
  });
}
