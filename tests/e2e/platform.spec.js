// Chess Puzzles platform: start screen, navigation, saved state, theme,
// Puzzles mode, Learning Path, Class Mode, EN/DE, layouts.
const { test, expect, BASE, PAGES } = require("./fixtures");
const TRAIN = require("../../data/training-puzzles.json");
const EXPLAIN = require("../../data/training-explanations.json").texts;
const DATA = require("../../data/puzzles.json");

const NAMES = { en: ["Puzzles", "Learning Path", "Class Mode"], de: ["Puzzles", "Lernpfad", "Klassenmodus"] };
const byId = Object.fromEntries(TRAIN.puzzles.map(p => [p.id, p]));
const store = (page, k) => page.evaluate(key => JSON.parse(localStorage.getItem(key)), k);

/* Plays the learner's moves of the current training puzzle (clicks), waits for each reply. */
async function solveCurrent(page) {
  const st = await store(page, "qgz-pz-training");
  const p = byId[st.current.id];
  for (let i = 0; i < p.moves.length; i += 2) {
    await page.locator(`.pzt .qb__sq[data-sq="${p.moves[i].slice(0, 2)}"]`).click();
    await page.locator(`.pzt .qb__sq[data-sq="${p.moves[i].slice(2, 4)}"]`).click();
    if (i + 1 < p.moves.length) await expect.poll(async () => (await store(page, "qgz-pz-training")).current.played.length).toBe(i + 2);
  }
  return p;
}

for (const lang of ["en", "de"]) {
  test(`start screen: three equal modes, none opened (${lang})`, async ({ page }) => {
    await page.goto(BASE + PAGES[lang]);
    await expect(page.locator(".pzx-mode__name")).toHaveText(NAMES[lang]);
    await expect(page.locator(".pzx")).toHaveAttribute("data-view", "home");
    await expect(page.locator(".pzt, .pzl, .pz--class")).toHaveCount(0);
    // each mode opens and leads back
    for (const [i, mode] of ["puzzles", "path", "class"].entries()) {
      await page.locator(".pzx-mode").nth(i).click();
      await expect(page).toHaveURL(new RegExp("mode=" + mode));
      if (mode === "class") {
        await expect(page.locator(".pz--class")).toHaveCount(1);
        await page.locator(".pz--class [data-pz-exit]").click();
      } else {
        await page.locator(".pzx-back").click();
      }
      await expect(page.locator(".pzx")).toHaveAttribute("data-view", "home");
    }
  });
}

test("Puzzles: solve, wrong move, hint, solution, retry, next, state kept", async ({ page }) => {
  await page.goto(BASE + PAGES.en + "?mode=puzzles");
  await page.locator(".pzt .qb").waitFor();
  const st0 = await store(page, "qgz-pz-training");
  expect(byId[st0.current.id]).toBeTruthy();
  // side to move and the puzzle's own mission are shown by default
  await expect(page.locator("[data-turn]")).toHaveText(/White to move|Black to move/);
  const goal0 = byId[st0.current.id].goal;
  await expect(page.locator("[data-mission]")).toHaveText({ mate: "Checkmate", material: "Win material", best: "Best move", defence: "Defence" }[goal0]);
  await expect(page.locator(".pzt-feedback")).toHaveText({ mate: "Find the checkmate.", material: "Find the move that wins material.", best: "Find the best move.", defence: "Find the best defence." }[goal0]);
  // a wrong legal move is refused with feedback
  const p0 = byId[st0.current.id];
  const wrong = await page.evaluate(([fen, right]) => {
    const c = new Chess(fen);
    const m = c.moves({ verbose: true }).map(m => m.from + m.to).find(u => u !== right.slice(0, 4) && !(() => { const d = new Chess(fen); d.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: "q" }); return d.isCheckmate(); })());
    return m;
  }, [p0.fen, p0.moves[0]]);
  await page.locator(`.pzt .qb__sq[data-sq="${wrong.slice(0, 2)}"]`).click();
  await page.locator(`.pzt .qb__sq[data-sq="${wrong.slice(2, 4)}"]`).click();
  await expect(page.locator(".pzt-feedback")).toHaveClass(/is-bad/);
  expect((await store(page, "qgz-pz-training")).current.played).toEqual([]);
  // hint marks the piece, then shows the arrow
  await page.locator('[data-act="hint"]').click();
  await expect(page.locator(".pzt .qb__sq.is-hint")).toHaveCount(1);
  await page.locator('[data-act="hint"]').click();
  await expect(page.locator(".pzt .qb__arrow")).toHaveCount(1);
  // solve it
  await page.locator('[data-act="retry"]').click();
  await solveCurrent(page);
  await expect(page.locator(".pzt-feedback")).toHaveClass(/is-ok/);
  await expect(page.locator(".pzt")).toHaveClass(/is-done/);
  // state survives a reload
  await page.reload();
  await expect(page.locator(".pzt")).toHaveClass(/is-done/);
  // next puzzle: a different one; solution plays the whole line
  await page.locator('[data-act="next"]').click();
  const st1 = await store(page, "qgz-pz-training");
  expect(st1.current.id).not.toBe(st0.current.id);
  await page.locator('[data-act="solution"]').click();
  await expect.poll(async () => (await store(page, "qgz-pz-training")).current.done, { timeout: 15000 }).toBe(true);
  expect((await store(page, "qgz-pz-training")).current.played).toEqual(byId[st1.current.id].moves);
  await page.locator('[data-act="retry"]').click();
  expect((await store(page, "qgz-pz-training")).current.played).toEqual([]);
});

test("Puzzles: optional explanation of a wrong move (Stockfish), counted as help (EN, DE)", async ({ page }) => {
  for (const lang of ["en", "de"]) {
    await page.goto(BASE + PAGES[lang] + "?mode=puzzles");
    await page.evaluate(() => localStorage.removeItem("qgz-pz-training"));
    await page.reload();
    await page.locator(".pzt .qb").waitFor();
    const st0 = await store(page, "qgz-pz-training"), p0 = byId[st0.current.id];
    await expect(page.locator("[data-why]")).toBeHidden();
    const wrong = await page.evaluate(([fen, right]) => {
      const c = new Chess(fen);
      return c.moves({ verbose: true }).map(m => m.from + m.to).find(u => u !== right.slice(0, 4) && !(() => { const d = new Chess(fen); d.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: "q" }); return d.isCheckmate(); })());
    }, [p0.fen, p0.moves[0]]);
    await page.locator(`.pzt .qb__sq[data-sq="${wrong.slice(0, 2)}"]`).click();
    await page.locator(`.pzt .qb__sq[data-sq="${wrong.slice(2, 4)}"]`).click();
    await expect(page.locator(".pzt-feedback")).toHaveClass(/is-bad/);
    // the "?" appears, the explanation only after a click; nothing is counted before
    await expect(page.locator("[data-why]")).toBeVisible();
    await expect(page.locator("[data-whybox]")).toBeHidden();
    expect((await store(page, "qgz-pz-training")).current.explained || 0).toBe(0);
    await page.locator("[data-why]").click();
    const box = page.locator("[data-whybox]");
    await expect(box).toBeVisible();
    await expect(box).not.toHaveText(/…$/, { timeout: 30000 });
    const txt = await box.textContent();
    expect(txt.length).toBeGreaterThan(20);
    expect(txt).toMatch(lang === "en" ? /opponent|Evaluation|mate/ : /Gegner|Bewertung|Matt/);
    // the solution is never named
    const san = await page.evaluate(([fen, u]) => { const c = new Chess(fen); return c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] || "q" }).san; }, [p0.fen, p0.moves[0]]);
    expect(txt.includes(" " + san + " ") || txt.includes(" " + san + ".")).toBe(false);
    expect((await store(page, "qgz-pz-training")).current.explained).toBe(1);
    // closing and opening it again does not count twice; solving still works
    await page.locator("[data-why]").click();
    await expect(box).toBeHidden();
    await page.locator("[data-why]").click();
    expect((await store(page, "qgz-pz-training")).current.explained).toBe(1);
    await solveCurrent(page);
    await expect(page.locator(".pzt")).toHaveClass(/is-done/);
    const r = (await store(page, "qgz-pz-training")).res[p0.id];
    expect(r.qf).toBe(.25);   // 1 − 0.5 (mistake) − 0.25 (explanation)
    // after the puzzle the "?" explains the solution and the wrong move; it counts nothing
    const why = page.locator("[data-why]");
    await expect(why).toBeVisible();
    await expect(why).toHaveClass(/is-review/);
    await expect(page.locator("[data-whybox]")).toBeHidden();
    await why.click();
    await expect(box).toContainText(lang === "en" ? "Why the solution works" : "Warum die Lösung funktioniert");
    await expect(box).toContainText(EXPLAIN[p0.id][lang]);   // the written explanation of this puzzle
    await expect(box).toContainText(lang === "en" ? "Your wrong moves" : "Deine falschen Züge", { timeout: 30000 });
    const wsan = await page.evaluate(([fen, u]) => { const c = new Chess(fen); return c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: "q" }).san; }, [p0.fen, wrong]);
    const wl = lang === "de" ? wsan.replace(/[QRBN]/g, x => ({ Q: "D", R: "T", B: "L", N: "S" })[x]) : wsan;
    await expect(box.locator("b").first()).toHaveText(wl);
    const st2 = await store(page, "qgz-pz-training");
    expect(st2.res[p0.id].qf).toBe(.25);
    expect(st2.current.explained).toBe(1);
  }
});

test("Puzzles: difficulty filter, no repeat within a cycle, new cycle afterwards", async ({ page }) => {
  await page.goto(BASE + PAGES.en + "?mode=puzzles");
  await page.locator(".pzt .qb").waitFor();
  await page.locator('[data-level="hard"]').click();
  const seen = new Set();
  for (let i = 0; i < 25; i++) {
    const st = await store(page, "qgz-pz-training");
    expect(byId[st.current.id].level).toBe("hard");
    expect(seen.has(st.current.id), "no repeat").toBe(false);
    seen.add(st.current.id);
    await page.locator('[data-act="next"]').click();
  }
  // jump to the end of the cycle: the next puzzle starts a new shuffled cycle
  const st = await store(page, "qgz-pz-training");
  const q = st.queues.hard;
  expect(q.order.length).toBe(TRAIN.puzzles.filter(p => p.level === "hard").length);
  await page.evaluate(() => { const s = JSON.parse(localStorage.getItem("qgz-pz-training")); s.queues.hard.pos = s.queues.hard.order.length; localStorage.setItem("qgz-pz-training", JSON.stringify(s)); });
  await page.reload();
  await page.locator('[data-act="next"]').click();
  const st2 = await store(page, "qgz-pz-training");
  expect(st2.queues.hard.cycle).toBe((q.cycle || 1) + 1);
  expect(st2.queues.hard.pos).toBe(1);
});

test("Puzzles: settings are applied and saved", async ({ page }) => {
  await page.goto(BASE + PAGES.de + "?mode=puzzles");
  await page.locator(".pzt .qb").waitFor();
  await page.locator("[data-setbtn]").click();
  await expect(page.locator(".pzx-setpop")).toBeVisible();
  await page.locator('.pzx-setpop [data-set="mission"]').uncheck();
  await expect(page.locator("[data-mission]")).toBeHidden();
  await expect(page.locator(".pzt-feedback")).toHaveText("Finde den besten Zug.");
  await page.locator('.pzx-setpop [data-set="mission"]').check();
  await expect(page.locator("[data-mission]")).toBeVisible();
  await expect(page.locator("[data-mission]")).toHaveText(/Schachmatt|Material gewinnen|Bester Zug|Verteidigung/);
  await page.locator('.pzx-setpop [data-set="coords"]').uncheck();
  await expect(page.locator(".pzt .qb")).toHaveClass(/qb--nocoords/);
  await page.locator('.pzx-setpop [data-seg="anim"][data-val="off"]').click();
  await page.locator('.pzx-setpop [data-set="whiteBottom"]').check();
  const s = await store(page, "qgz-pz-settings");
  expect(s).toMatchObject({ mission: true, coords: false, anim: "off", whiteBottom: true });
  await page.reload();
  await expect(page.locator("[data-mission]")).toBeVisible();
  // white always at the bottom: a1 bottom left
  const a1 = await page.locator('.pzt .qb__sq[data-sq="a1"]').boundingBox(), h8 = await page.locator('.pzt .qb__sq[data-sq="h8"]').boundingBox();
  expect(a1.y).toBeGreaterThan(h8.y);
});

test("Learning Path: locked units, start, solve, progress and unit complete", async ({ page }) => {
  await page.goto(BASE + PAGES.en + "?mode=path");
  const units = page.locator(".pzl-unit");
  await expect(units.first()).toHaveClass(/is-current/);
  await expect(units.nth(1)).toHaveClass(/is-locked/);
  // every exercise of unit 1 but the last one is done (as if solved earlier)
  const unit1 = DATA.puzzles.filter(p => p.track === "principles" && p.topic === "centre").sort((a, b) => a.level - b.level);
  const last = unit1.find(p => p.answer.type === "move") || unit1[unit1.length - 1];
  await page.evaluate(([ids]) => {
    const s = JSON.parse(localStorage.getItem("qgz-pz-path") || "{}");
    s.done = Object.fromEntries(ids.map(i => [i, 1]));
    localStorage.setItem("qgz-pz-path", JSON.stringify(s));
  }, [unit1.filter(p => p.id !== last.id).map(p => p.id)]);
  await page.reload();
  await expect(units.first()).toHaveClass(/is-progress/);
  await expect(page.locator(".pzl-track").first().locator(".pzl-track__pct")).not.toHaveText("0%");
  await page.locator(".pzl-unit.is-current .pzl-label").click();
  await page.locator(".pzl-drop [data-start]").click();
  await expect(page.locator(".pzx-bar .pzl-tomap")).toBeVisible();
  await expect(page.locator(".pz-panel .pz-title")).toHaveText(last.title.en);
  // solve it with the original player (first line of the answer)
  const line = last.answer.lines[0];
  for (let i = 0; i < line.length; i += 2) {
    await page.locator(`.pz .qb__sq[data-sq="${line[i].slice(0, 2)}"]`).click();
    await page.locator(`.pz .qb__sq[data-sq="${line[i].slice(2, 4)}"]`).click();
    await page.waitForTimeout(800);
  }
  // no message by itself: the board and the explanation stay; progress is already saved
  await page.waitForTimeout(1500);
  await expect(page.locator(".pzl-modal__in")).toBeHidden();
  const saved = await page.evaluate(id => JSON.parse(localStorage.getItem("qgz-pz-path")).done[id], last.id);
  expect(saved).toBe(1);
  await expect(page.locator(".pz-act--fin")).toHaveText("Finish unit");
  await page.locator(".pz-act--fin").click();
  await expect(page.locator(".pzl-modal__in")).toBeVisible();
  await page.locator(".pzl-modal [data-map]").click();
  await expect(units.first()).toHaveClass(/is-completed/);
  await expect(units.nth(1)).not.toHaveClass(/is-locked/);
  // Continue learning goes on with the next unit, not with an exercise already solved
  const unit2 = DATA.puzzles.filter(p => p.track === "principles" && p.topic === "development" && !p.checkpoint && !p.final).sort((a, b) => a.level - b.level);
  await page.locator("[data-continue]").click();
  await expect(page.locator(".pz-panel .pz-title")).toHaveText(unit2[0].title.en);
  // progress is shared with the German page
  await page.goto(BASE + PAGES.de + "?mode=path");
  await expect(page.locator(".pzl-unit").first()).toHaveClass(/is-completed/);
});

test("Learning Path: every level has units in at least one path, Extra Hard included", async ({ page }) => {
  await page.goto(BASE + PAGES.en + "?mode=path");
  for (const lv of ["all", "l1", "l2", "l3", "l4"]) {
    await page.locator(`[data-lv="${lv}"]`).click();
    let found = 0;
    for (let t = 0; t < 4; t++) {
      const tr = page.locator(".pzl-track").nth(t);
      if (await tr.isDisabled()) continue;
      await tr.click();
      found += await page.locator(".pzl-unit").count();
    }
    expect(found, lv).toBeGreaterThan(0);
  }
  // the level choice is kept
  await page.reload();
  await expect(page.locator('[data-lv="l4"]')).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("[data-level]")).toHaveValue("4");
  // the slider works too: back to Mixed
  await page.locator("[data-level]").fill("0");
  await expect(page.locator('[data-lv="all"]')).toHaveAttribute("aria-pressed", "true");
});

test("Class Mode: state restored, Exit returns to the start screen", async ({ page }) => {
  await page.goto(BASE + PAGES.en + "?mode=class");
  await expect(page.locator(".pz--class")).toHaveCount(1);
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowRight");
  const title = await page.locator(".pz--class .pz-title").textContent();
  await page.keyboard.press("f");
  await page.keyboard.press("Escape");
  await expect(page.locator(".pzx")).toHaveAttribute("data-view", "home");
  await page.locator(".pzx-mode").nth(2).click();
  await expect(page.locator(".pz--class .pz-title")).toHaveText(title);
  const s = await store(page, "qgz-pz-class");
  expect(s.flipped).toBe(true);
});

test("theme: Light / Dark / System, saved, same in every mode, no reset", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto(BASE + PAGES.en);
  await expect(page.locator("html")).toHaveAttribute("data-pz-theme", "dark");   // System default
  await page.locator("[data-setbtn]").click();
  await page.locator('[data-theme="light"]').click();
  await page.locator("[data-setclose]").click();
  await expect(page.locator("html")).toHaveAttribute("data-pz-theme", "light");
  await page.locator(".pzx-mode").first().click();
  await page.locator(".pzt .qb").waitFor();
  const before = (await store(page, "qgz-pz-training")).current.id;
  await page.locator("[data-setbtn]").click();
  await page.locator('[data-theme="dark"]').click();
  await page.locator("[data-setclose]").click();
  await expect(page.locator("html")).toHaveAttribute("data-pz-theme", "dark");
  expect((await store(page, "qgz-pz-training")).current.id).toBe(before);
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-pz-theme", "dark");
  await page.locator(".pzx-back").click();
  await page.locator(".pzx-mode").nth(1).click();
  await expect(page.locator("html")).toHaveAttribute("data-pz-theme", "dark");
  await page.emulateMedia({ colorScheme: "light" });
  await page.locator("[data-setbtn]").click();
  await page.locator('[data-theme="system"]').click();
  await page.locator("[data-setclose]").click();
  await expect(page.locator("html")).toHaveAttribute("data-pz-theme", "light");
});

test("language switch keeps the open mode and the progress", async ({ page }) => {
  await page.goto(BASE + PAGES.en + "?mode=puzzles");
  await page.locator(".pzt .qb").waitFor();
  const id = (await store(page, "qgz-pz-training")).current.id;
  await page.locator('.site-header .lang-switch:not(.lang-switch--menu) [data-lang-link="de"]').click();
  await expect(page).toHaveURL(/\/aufgaben\/\?mode=puzzles/);
  await expect(page.locator(".pzx-bar__mode")).toHaveText("Puzzles");
  await expect(page.locator('[data-act="next"]')).toContainText("Nächstes Puzzle");
  expect((await store(page, "qgz-pz-training")).current.id).toBe(id);
});

const SIZES = [[1440, 900], [768, 1024], [375, 812]];
for (const theme of ["light", "dark"]) for (const [w, h] of SIZES) for (const mode of ["", "puzzles", "path", "class"]) {
  test(`layout ${w}x${h} ${theme} ${mode || "start"}: no horizontal scroll, controls on screen`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    await page.addInitScript(t => { try { localStorage.setItem("qgz-pz-theme", JSON.stringify(t)); } catch (e) {} }, theme);
    await page.goto(BASE + PAGES.en + (mode ? "?mode=" + mode : ""));
    await expect(page.locator("html")).toHaveAttribute("data-pz-theme", theme);
    const sel = { "": ".pzx-mode", puzzles: ".pzt .qb", path: ".pzl-unit", "class": ".pz--class .qb" }[mode];
    await page.locator(sel).first().waitFor();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
    const b = await page.locator(sel).first().boundingBox();
    expect(b.x).toBeGreaterThanOrEqual(0);
    expect(b.x + b.width).toBeLessThanOrEqual(w + 1);
    if (mode === "puzzles") {
      for (const a of ["hint", "solution", "retry", "next"]) {
        const r = await page.locator(`[data-act="${a}"]`).boundingBox();
        expect(r.x + r.width).toBeLessThanOrEqual(w);
        expect(r.height).toBeGreaterThanOrEqual(40);
      }
    }
  });
}

/* ---------------- Stage 3: Explore, Report puzzle, mission preference ---------------- */
test("Puzzles: the mission stays off when it was switched off", async ({ page }) => {
  await page.goto(BASE + PAGES.en + "?mode=puzzles");
  await page.locator(".pzt .qb").waitFor();
  await page.locator("[data-setbtn]").click();
  await page.locator('.pzx-setpop [data-set="mission"]').uncheck();
  await page.reload();
  await page.locator(".pzt .qb").waitFor();
  await expect(page.locator("[data-mission]")).toBeHidden();
  await expect(page.locator(".pzt-feedback")).toHaveText("Find the best move.");
});

test("Puzzles: Explore, Stockfish plays the chosen colour or both (EN, DE)", async ({ page }) => {
  for (const lang of ["en", "de"]) {
    const T = lang === "en" ? { your: "Your move.", watch: "Stockfish plays both sides.", paused: "Paused.", pause: "Pause", go: "Continue" }
      : { your: "Du bist am Zug.", watch: "Stockfish spielt beide Seiten.", paused: "Pausiert.", pause: "Pause", go: "Weiter" };
    // qp-022013c8: Black wins material; after the solution White is to move
    await page.goto(BASE + PAGES[lang] + "?mode=puzzles&puzzle=qp-022013c8");
    await page.locator(".pzt .qb").waitFor();
    await page.locator('[data-act="solution"]').click();
    await expect(page.locator(".pzt")).toHaveClass(/is-done/, { timeout: 20000 });
    await page.locator('[data-act="explore"]').click();
    await expect(page.locator("[data-exsiderow]")).toBeHidden();
    await page.locator('[data-exmode="sf"]').click();
    await expect(page.locator("[data-exsiderow]")).toBeVisible();
    // by default Stockfish plays the other colour (White here): it moves, then it is your move
    await expect(page.locator('[data-exside="w"]')).toHaveAttribute("aria-checked", "true");
    await expect(page.locator(".pzt-feedback")).toHaveText(T.your, { timeout: 30000 });
    const board = () => page.locator(".pzt .qb").innerHTML();
    // Stockfish takes over your colour (Black, to move now): it plays your move
    const b1 = await board();
    await page.locator('[data-exside="b"]').click();
    await expect(page.locator('[data-exside="b"]')).toHaveAttribute("aria-checked", "true");
    await expect.poll(board, { timeout: 30000 }).not.toBe(b1);
    await expect(page.locator(".pzt-feedback")).toHaveText(T.your, { timeout: 30000 });
    // both sides: the game goes on by itself, Pause stops it
    await expect(page.locator(".pzt-ex__pause")).toBeHidden();
    await page.locator('[data-exside="both"]').click();
    await expect(page.locator(".pzt-feedback")).toHaveText(T.watch);
    await expect(page.locator(".pzt-ex__pause")).toHaveText(T.pause);
    const b2 = await board();
    await expect.poll(board, { timeout: 30000 }).not.toBe(b2);
    await page.locator(".pzt-ex__pause").click();
    await expect(page.locator(".pzt-feedback")).toHaveText(T.paused);
    await expect(page.locator(".pzt-ex__pause")).toHaveText(T.go);
    await page.waitForTimeout(1500);
    const b3 = await board();
    await page.waitForTimeout(2000);
    expect(await board()).toBe(b3);
    await page.locator(".pzt-ex__pause").click();
    await expect(page.locator(".pzt-feedback")).toHaveText(T.watch);
    await page.locator('[data-ex-act="back"]').click();
    await expect(page.locator(".pzt")).not.toHaveClass(/is-exploring/);
  }
});

test("Puzzles: Explore after solving (free analysis, undo/redo, start position, back)", async ({ page }) => {
  await page.goto(BASE + PAGES.en + "?mode=puzzles");
  await page.locator(".pzt .qb").waitFor();
  // the puzzle is drawn at random: after a mate there is no move left to explore, so take the next one
  const over = () => page.evaluate(([list, key]) => {
    const p = list[JSON.parse(localStorage.getItem(key)).current.id], c = new Chess(p.fen);
    p.moves.forEach(u => c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] || "q" }));
    if (!c.isGameOver()) c.move(c.moves()[0]);
    return c.isGameOver();
  }, [byId, "qgz-pz-training"]);
  for (let k = 0; k < 40 && await over(); k++) {
    const old = (await store(page, "qgz-pz-training")).current.id;
    await page.locator('[data-act="next"]').click();
    await expect.poll(async () => (await store(page, "qgz-pz-training")).current.id).not.toBe(old);
  }
  expect(await over()).toBe(false);
  await expect(page.locator('[data-act="explore"]')).toBeHidden();
  await page.locator('[data-act="solution"]').click();
  await expect(page.locator(".pzt")).toHaveClass(/is-done/, { timeout: 20000 });
  await page.locator('[data-act="explore"]').click();
  await expect(page.locator(".pzt")).toHaveClass(/is-exploring/);
  await expect(page.locator('[data-exmode="free"]')).toHaveAttribute("aria-checked", "true");
  // free analysis: a move for the side to move, then one for the other side
  const id = (await store(page, "qgz-pz-training")).current.id;
  const two = await page.evaluate(p => {
    const c = new Chess(p.fen);
    p.moves.forEach(u => c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] || "q" }));
    const out = [];
    for (let k = 0; k < 2 && !c.isGameOver(); k++) { const m = c.moves({ verbose: true })[0]; c.move(m); out.push(m.from + m.to); }
    return out;
  }, byId[id]);
  for (const u of two) {
    await page.locator(`.pzt .qb__sq[data-sq="${u.slice(0, 2)}"]`).click();
    await page.locator(`.pzt .qb__sq[data-sq="${u.slice(2, 4)}"]`).click();
    await expect(page.locator(`.pzt .qb__sq[data-sq="${u.slice(2, 4)}"]`)).toHaveClass(/is-last/);
  }
  await expect(page.locator('[data-ex-act="redo"]')).toBeDisabled();
  await page.locator('[data-ex-act="undo"]').click();
  await expect(page.locator('[data-ex-act="redo"]')).toBeEnabled();
  await page.locator('[data-ex-act="redo"]').click();
  await expect(page.locator('[data-ex-act="redo"]')).toBeDisabled();
  // the puzzle itself is not changed by exploring
  expect((await store(page, "qgz-pz-training")).current.played).toEqual(byId[id].moves);
  await page.locator('[data-ex-act="start"]').click();
  await expect(page.locator(".pzt-feedback")).toHaveText("Move the pieces of both sides freely.");
  await page.locator('[data-ex-act="back"]').click();
  await expect(page.locator(".pzt")).not.toHaveClass(/is-exploring/);
  await expect(page.locator(".pzt")).toHaveClass(/is-done/);
});

test("Puzzles: report a puzzle (sent to Supabase, no puzzle ID on screen)", async ({ page }) => {
  const sent = [];
  await page.route("https://ihuflifdsrgkaezhmvip.supabase.co/**", async route => {
    const r = route.request();
    sent.push({ url: r.url(), method: r.method(), body: r.postDataJSON(), auth: r.headers().authorization });
    await route.fulfill({ status: 201, body: "" });
  });
  await page.goto(BASE + PAGES.en + "?mode=puzzles");
  await page.locator(".pzt .qb").waitFor();
  const id = (await store(page, "qgz-pz-training")).current.id;
  await page.locator("[data-flag]").click();
  await expect(page.locator(".pzt-report")).toBeVisible();
  await expect(page.locator(".pzt-report")).not.toContainText(id);
  await page.locator(".pzt-report textarea").fill("The solution looks wrong.");
  await page.waitForTimeout(1600);
  await page.locator(".pzt-report [data-rs]").click();
  await expect(page.locator(".pzt-report__msg")).toHaveText("Thank you! Your report has been sent.");
  expect(sent).toHaveLength(1);
  expect(sent[0].url).toContain("/rest/v1/puzzle_reports");
  expect(sent[0].body).toMatchObject({ puzzle_id: id, comment: "The solution looks wrong.", lang: "en" });
  expect(sent[0].body.fen).toBe(byId[id].fen);
  expect(sent[0].body.solution).toBe(byId[id].moves.join(" "));
  expect(sent[0].body.kind).toBe(byId[id].goal);
  // a second report of the same puzzle is not sent again
  await page.locator("[data-rclose]").click();
  await page.locator("[data-flag]").click();
  await page.waitForTimeout(1600);
  await page.locator(".pzt-report [data-rs]").click();
  await expect(page.locator(".pzt-report__msg")).toContainText("already reported");
  expect(sent).toHaveLength(1);
});

/* ---------- Rotate board (Puzzles and Learning Path) ---------- */
const view = (page, box) => page.locator(box + " .qb").first().evaluate(el => ({
  first: el.querySelector(".qb__sq").dataset.sq,
  order: [...el.querySelectorAll(".qb__sq")].map(c => c.dataset.sq).join(),
  ranks: [...el.querySelectorAll(".qb__coord--rank")].map(c => c.textContent).join(""),
  files: [...el.querySelectorAll(".qb__coord--file")].map(c => c.textContent).join(""),
  // what stands on and is marked on each square, whatever the view
  squares: [...el.querySelectorAll(".qb__sq")].map(c => c.dataset.sq + ":" + ((c.querySelector(".qb__pc") || { dataset: {} }).dataset.pc || "") + ":" + [...c.classList].sort().join(".")).sort().join(" "),
  arrow: (el.querySelector(".qb__arrow line") || { getAttribute: () => null }).getAttribute("x1"),
  size: el.getBoundingClientRect().width
}));
const turned = (a, b) => {
  expect(b.order).toBe(a.order.split(",").reverse().join());
  expect(b.ranks).toBe([...a.ranks].reverse().join(""));
  expect(b.files).toBe([...a.files].reverse().join(""));
  expect(b.squares).toBe(a.squares);
  expect(b.size).toBe(a.size);
};

for (const lang of ["en", "de"]) {
  test(`Rotate board in Puzzles: only the view changes, next puzzle has its own view again (${lang})`, async ({ page }) => {
    await page.goto(BASE + PAGES[lang] + "?mode=puzzles");
    await page.locator(".pzt .qb").waitFor();
    const rot = page.locator(".pzx-rotate");
    await expect(rot).toHaveAttribute("aria-label", { en: "Rotate board", de: "Brett drehen" }[lang]);
    // second hint: a marked square and an arrow are on the board
    await page.locator('[data-act="hint"]').click();
    await page.locator('[data-act="hint"]').click();
    const saved = await page.evaluate(() => localStorage.getItem("qgz-pz-training"));
    const a = await view(page, ".pzt");
    expect(a.arrow).not.toBeNull();
    await rot.click();
    const b = await view(page, ".pzt");
    turned(a, b);
    expect(+a.arrow + +b.arrow).toBeCloseTo(8, 3);
    expect(await page.evaluate(() => localStorage.getItem("qgz-pz-training"))).toBe(saved);
    // the puzzle can be solved on the turned board, and another setting does not turn it back
    await page.evaluate(() => QGZPz.Settings.set("coords", true));
    await solveCurrent(page);
    await expect(page.locator(".pzt")).toHaveClass(/is-done/);
    expect((await view(page, ".pzt")).first).toBe(b.first);
    await rot.click();
    expect((await view(page, ".pzt")).first).toBe(a.first);
    await rot.click();
    await page.locator('[data-act="retry"]').click();
    expect((await view(page, ".pzt")).first).toBe(b.first);
    // next puzzle: the side to move is at the bottom
    await page.locator('[data-act="next"]').click();
    const id = (await store(page, "qgz-pz-training")).current.id;
    expect((await view(page, ".pzt")).first).toBe(byId[id].fen.split(" ")[1] === "w" ? "a8" : "h1");
  });

  test(`Rotate board in the Learning Path: at any time, next exercise has its own view again (${lang})`, async ({ page }) => {
    await page.goto(BASE + PAGES[lang] + "?mode=path");
    await page.locator('[data-unit="centre"] .pzl-node').click();
    await page.locator(".pzl-drop [data-start]").click();
    await page.locator(".pz--path .qb .qb__sq").first().waitFor();
    const rot = page.locator(".pzx-rotate");
    await expect(rot).toHaveAttribute("aria-label", { en: "Rotate board", de: "Brett drehen" }[lang]);
    const a = await view(page, ".pz--path"), saved = await page.evaluate(() => localStorage.getItem("qgz-pz-path"));
    const text = await page.locator(".pz--path .pz-panel").innerText();
    await rot.click();
    turned(a, await view(page, ".pz--path"));
    expect(await page.locator(".pz--path .pz-panel").innerText()).toBe(text);
    expect(await page.evaluate(() => localStorage.getItem("qgz-pz-path"))).toBe(saved);
    // also while exploring the position
    await page.locator('.pz--path [data-act="e"]').click();
    const e = await view(page, ".pz--path");
    await rot.click();
    turned(e, await view(page, ".pz--path"));
    await page.locator('.pz--path [data-act="ex"]').click();
    await rot.click();
    await page.locator('.pz--path [data-act="next"]').click();
    expect((await view(page, ".pz--path")).first).toBe(a.first);   // both exercises: White at the bottom
  });
}

test("Rotate board respects White always on bottom; Class Mode keeps only its own Flip board", async ({ page }) => {
  await page.goto(BASE + PAGES.en + "?mode=puzzles");
  await page.locator(".pzt .qb").waitFor();
  await page.evaluate(() => QGZPz.Settings.set("whiteBottom", true));
  await page.locator(".pzx-rotate").click();
  expect((await view(page, ".pzt")).first).toBe("h1");
  await page.locator('[data-act="next"]').click();
  expect((await view(page, ".pzt")).first).toBe("a8");
  await page.goto(BASE + PAGES.en + "?mode=class");
  await page.locator('.pz--class [data-act="f"]').waitFor();
  await expect(page.locator("[data-rotate]")).toBeHidden();
});
