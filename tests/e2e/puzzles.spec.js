// Every exercise, in English and German, played like a real user:
// wrong answer -> feedback, good move -> follow-up hint, best move/right
// answer -> solved, "why is it better?" question -> explanation.
const { test, expect, openPuzzle, playMove } = require("./fixtures");
const { loadCollection } = require("../helpers");

const col = loadCollection();

/* A legal wrong first move (not a solution, not a good move, not a mate in a mate exercise). */
async function wrongMove(page, p) {
  return page.evaluate(p => {
    const P = window.QGZPuzzle, c = new window.Chess(P.positionOf(p));
    const ok = new Set(p.answer.lines.map(l => l[0]).concat((p.answer.goodMoves || []).map(g => g.move)));
    return c.moves({ verbose: true }).map(m => m.from + m.to + (m.promotion || "")).find(u => {
      if (ok.has(u) || u.length > 4) return false;
      if (!p.answer.mate) return true;
      const t = new window.Chess(c.fen()); t.move({ from: u.slice(0, 2), to: u.slice(2, 4) });
      return !t.isCheckmate();
    }) || null;
  }, p);
}

async function expectSolved(page, p) {
  const a = p.answer;
  if (a.whyBest) {
    const why = page.locator(".pz-why");
    await expect(why).toBeVisible();
    await expect(page.locator(".pz-explain")).toHaveCount(0);
    const wrong = a.whyBest.options.find(o => !o.ok);
    if (wrong) {
      await why.locator(`[data-why="${wrong.id}"]`).click();
      await expect(why.locator(`[data-why="${wrong.id}"]`)).toHaveClass(/is-wrong/);
    }
    await why.locator(`[data-why="${a.whyBest.options.find(o => o.ok).id}"]`).click();
  }
  await expect(page.locator(".pz-explain")).toBeVisible();
  await expect(page.locator(".pz-panel")).toHaveClass(/is-done/);
}

for (const lang of ["en", "de"]) {
  test.describe(`all exercises (${lang})`, () => {
    for (const p of col.puzzles) {
      test(`${p.id} [${lang}]`, async ({ page }) => {
        await openPuzzle(page, lang, p.id);
        const a = p.answer;

        if (a.type === "move") {
          const w = await wrongMove(page, p);
          if (w) {
            await playMove(page, w);
            await expect(page.locator(".pz-feedback.is-bad")).toBeVisible();
          }
          for (const g of a.goodMoves || []) {
            await playMove(page, g.move);
            await expect(page.locator(".pz-feedback.is-good")).toBeVisible();
            await expect(page.locator(".pz-panel")).not.toHaveClass(/is-done/);
          }
          const line = a.lines[0];
          for (let i = 0; i < line.length; i += 2) {
            await playMove(page, line[i]);
            const expected = Math.min(i + 2, line.length);
            await expect(page.locator(".pz-log li")).toHaveCount(expected);
            if (i + 2 < line.length) await page.waitForTimeout(600); // reply animation
          }
          await expectSolved(page, p);
        } else if (a.type === "choice") {
          const oks = a.options.filter(o => o.ok), bad = a.options.find(o => !o.ok);
          if (bad) {
            await page.locator(`[data-opt="${bad.id}"]`).click();
            await expect(page.locator(`[data-opt="${bad.id}"]`)).toHaveClass(/is-wrong/);
          }
          await page.locator(`[data-opt="${oks[0].id}"]`).click();
          if (a.explore) {
            await expect(page.locator(".pz-confirm [data-only]")).toBeVisible();
            await expect(page.locator(".pz-explain")).toHaveCount(0);
            // only the clicked option explains itself
            if (oks.length > 1) await expect(page.locator(`[data-opt="${oks[1].id}"] .pz-option__why`)).toHaveCount(0);
            await page.locator("[data-only]").click();
            if (oks.length > 1) {
              await expect(page.locator(".pz-feedback.is-bad")).toBeVisible();
              for (const o of oks.slice(1)) await page.locator(`[data-opt="${o.id}"]`).click();
            }
          }
          await expectSolved(page, p);
        } else {
          const other = ["a1", "h8", "a8", "h1", "d1"].find(q => !a.squares.includes(q));
          await page.locator(`.pz .qb__sq[data-sq="${other}"]`).click();
          await expect(page.locator(".pz-feedback.is-bad")).toBeVisible();
          for (const q of a.squares) await page.locator(`.pz .qb__sq[data-sq="${q}"]`).click();
          await expectSolved(page, p);
        }
      });
    }
  });
}
