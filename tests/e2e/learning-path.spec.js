// Learning Path, second stage: new activities, Extra Hard, checkpoints,
// Review & Practice, skills, and the optional Supabase sync (mocked).
const { test, expect, BASE, PAGES, openPuzzle } = require("./fixtures");
const DATA = require("../../data/puzzles.json");
const byId = Object.fromEntries(DATA.puzzles.map(p => [p.id, p]));
const store = (page, k) => page.evaluate(key => JSON.parse(localStorage.getItem(key)), k);
const setPath = (page, v) => page.evaluate(val => localStorage.setItem("qgz-pz-path", JSON.stringify(val)), v);

test("collection: 810 exercises, the agreed levels, checkpoints in every topic, 25 final exercises per path", async () => {
  const lv = [0, 0, 0, 0, 0], fl = [0, 0, 0, 0, 0];
  DATA.puzzles.forEach(p => (p.final ? fl : lv)[p.level]++);
  expect(DATA.puzzles.length).toBe(810);
  expect(lv.slice(1)).toEqual([121, 271, 267, 51]);
  expect(fl.slice(1)).toEqual([20, 28, 28, 24]);
  for (const t of DATA.tracks) {
    const f = DATA.puzzles.filter(p => p.track === t.id && p.final);
    expect(f.length, `${t.id} final`).toBe(25);
    expect(f.some(p => p.checkpoint), `${t.id} final not in checkpoints`).toBe(false);
  }
  for (const t of DATA.tracks) for (const tp of t.topics) {
    const n = DATA.puzzles.filter(p => p.track === t.id && p.topic === tp.id && p.checkpoint).length;
    expect(n, `${t.id}/${tp.id} checkpoint`).toBeGreaterThanOrEqual(1);
  }
});

for (const lang of ["en", "de"]) {
  test(`compare positions: second board, activity tag, solved (${lang})`, async ({ page }) => {
    await openPuzzle(page, lang, "lp-cmp-square");
    await expect(page.locator(".pz-compare .qb")).toBeVisible();
    await expect(page.locator(".pz-activity")).toHaveText(lang === "en" ? "Compare positions" : "Stellungen vergleichen");
    const ok = byId["lp-cmp-square"].answer.options.find(o => o.ok);
    await page.locator(`[data-opt="${ok.id}"]`).click();
    await expect(page.locator(".pz-explain")).toBeVisible();
  });

  test(`game analysis: solve, then the game continuation (${lang})`, async ({ page }) => {
    const p = byId["lp-game-reti-finish"];
    await openPuzzle(page, lang, p.id);
    await expect(page.locator(".pz-game")).toContainText("Réti");
    const line = p.answer.lines[0];
    for (let i = 0; i < line.length; i += 2) {
      await page.locator(`.pz .qb__sq[data-sq="${line[i].slice(0, 2)}"]`).click();
      await page.locator(`.pz .qb__sq[data-sq="${line[i].slice(2, 4)}"]`).click();
      await page.waitForTimeout(800);
    }
    await expect(page.locator(".pz-cont")).toBeVisible();
    await page.locator("[data-cont]").click();
    await page.waitForTimeout(1500);
    await expect(page.locator(".pz .qb__sq.is-last")).toHaveCount(2);
  });
}

test("Extra Hard: level 4 exercises show four stars and their own level", async ({ page }) => {
  await page.goto(BASE + PAGES.en + "?mode=path");
  await page.locator('[data-lv="l4"]').click();
  await expect(page.locator(".pzl-unit").first()).toBeVisible();
  await page.locator(".pzl-unit.is-current .pzl-label").click();
  await page.locator(".pzl-drop [data-start]").click();
  const t = await page.locator(".pz-panel .pz-title").textContent();
  const p = DATA.puzzles.find(x => x.title.en === t && x.level === 4);
  expect(p, "an Extra Hard exercise").toBeTruthy();
  await expect(page.locator(".pz-meta .pz-stars")).toHaveText(/★★★★/);
});

test("checkpoint: opens after the unit, records the result, retry possible", async ({ page }) => {
  const unit = DATA.puzzles.filter(p => p.track === "principles" && p.topic === "centre");
  const done = Object.fromEntries(unit.filter(p => !p.checkpoint).map(p => [p.id, 1]));
  await page.goto(BASE + PAGES.en);
  await setPath(page, { done });
  await page.goto(BASE + PAGES.en + "?mode=path");
  const cp = page.locator('[data-check="centre"]');
  await expect(cp).toHaveClass(/is-available/);
  await cp.locator("button").click();
  await expect(page.locator(".pzx-bar .pzl-tomap")).toBeVisible();   // an exercise run is open (no title row above the board)
  const checks = unit.filter(p => p.checkpoint);
  for (let i = 0; i < checks.length; i++) {
    await page.locator(".pz-act--help").click();
    while (await page.locator(".pz-act--help").count()) await page.locator(".pz-act--help").click();
    await page.waitForTimeout(400);
    if (i < checks.length - 1) await page.locator(".pz-act--next").click();
  }
  // the result is saved at once; the message only comes with "Finish checkpoint"
  await expect(page.locator(".pz-act--fin")).toHaveText("Finish checkpoint", { timeout: 15000 });
  await page.waitForTimeout(1500);
  await expect(page.locator(".pzl-modal__in")).toBeHidden();
  const st = await store(page, "qgz-pz-path");
  expect(st.checks["principles/centre"].t).toBe(checks.length);
  await page.locator(".pz-act--fin").click();
  await expect(page.locator(".pzl-modal__in")).toBeVisible();
  await expect(page.locator(".pzl-modal__in")).toContainText("Checkpoint finished");
  // the shown solutions are waiting in Review & Practice
  await page.locator(".pzl-modal [data-b='0']").click();
  await expect(page.locator(".pzx-bar .pzl-tomap")).toBeVisible();   // an exercise run is open (no title row above the board)
});

test("Review & Practice: weak exercises and new positions on the same topic", async ({ page }) => {
  const weak = DATA.puzzles.find(p => p.track === "tactics" && p.topic === "fork" && !p.checkpoint);
  const now = Date.now();
  await page.goto(BASE + PAGES.en);
  await setPath(page, { done: {}, track: "principles", stats: { [weak.id]: { tries: 1, alone: 0, help: 0, shown: 1, box: 0, sum: 0, v: 0, last: now, due: now } } });
  await page.goto(BASE + PAGES.en + "?mode=path");
  const btn = page.locator("[data-review]");
  await expect(btn).toBeDisabled();                     // Review & Practice works on the chosen path: nothing in Principles
  await page.locator(".pzl-track").nth(1).click();       // Tactics
  await expect(btn).toBeEnabled();
  await expect(btn).toHaveText("Review & Practice");
  await expect(btn).toHaveAttribute("title", /recommended/);
  await btn.click();
  await expect(page.locator(".pzx-bar .pzl-tomap")).toBeVisible();
  await expect(page.locator(".pz-panel .pz-title")).toHaveText(weak.title.en);
  await page.locator(".pz-act--next").click();
  const second = await page.locator(".pz-panel .pz-title").textContent();
  const p2 = DATA.puzzles.find(p => p.title.en === second && p.topic === "fork");
  expect(p2, "a new fork position follows").toBeTruthy();
  expect(p2.id).not.toBe(weak.id);
});

test("final Review & Practice: locked until the path is done, then a repeatable mixed session", async ({ page }) => {
  await page.goto(BASE + PAGES.en + "?mode=path");
  await expect(page.locator('[data-unit="final"]')).toHaveClass(/is-locked/);
  const done = Object.fromEntries(DATA.puzzles.filter(p => p.track === "principles" && !p.final).map(p => [p.id, 1]));
  await setPath(page, { done });
  await page.goto(BASE + PAGES.en + "?mode=path");
  const fin = page.locator('[data-unit="final"]');
  await expect(fin).toHaveClass(/is-available/);
  await fin.locator(".pzl-node").click();
  const panel = page.locator(".pzl-drop:visible");
  await expect(panel).toContainText("Start practice");
  await panel.locator("[data-start]").click();
  await expect(page.locator(".pzx-bar .pzl-tomap")).toBeVisible();
  const title = await page.locator(".pz-panel .pz-title").textContent();
  expect(DATA.puzzles.some(p => p.track === "principles" && p.title.en === title)).toBe(true);
});

test("skills: share of the whole programme, from 8 exercises in 2 topics, provisional below 20 (German)", async ({ page }) => {
  // 8 tactics exercises from two topics, all solved alone at the first try (recorded with method 2)
  const tac = DATA.puzzles.filter(p => p.track === "tactics" && p.topic !== "defence" && !p.final);
  const topics = [...new Set(tac.map(p => p.topic))].slice(0, 2);
  const eight = topics.flatMap(t => tac.filter(p => p.topic === t).slice(0, 4));
  const rec = { tries: 1, alone: 1, help: 0, shown: 0, box: 1, sum: 1, v: 1, f: 1, qf: 1, ql: 1, last: 1, due: 1 };
  const stats = Object.fromEntries(eight.map(p => [p.id, rec]));
  await page.goto(BASE + PAGES.de);
  await setPath(page, { done: {}, stats });
  await page.goto(BASE + PAGES.de + "?mode=path");
  const rows = page.locator(".pzl-dev .pzl-skill");
  await expect(rows).toHaveCount(6);
  await expect(rows.nth(1)).toContainText("Taktisches Gespür");
  await expect(rows.nth(1).locator(".pzl-skill__v")).toHaveText(/^\d+%$/);
  const v = Number((await rows.nth(1).locator(".pzl-skill__v").textContent()).replace("%", ""));
  // 8 perfect exercises out of more than 600 in the area: a small value, never a high one
  expect(v).toBeGreaterThanOrEqual(0);
  expect(v).toBeLessThanOrEqual(3);
  await expect(rows.nth(1)).toContainText("8 Aufgaben · vorläufig");
  await expect(rows.nth(0).locator(".pzl-skill__v")).toHaveText("–");
  // with only 7 exercises, or 8 from one topic: no value yet
  await setPath(page, { done: {}, stats: Object.fromEntries(eight.slice(0, 7).map(p => [p.id, rec])) });
  await page.reload();
  await expect(page.locator(".pzl-dev .pzl-skill").nth(1).locator(".pzl-skill__v")).toHaveText("Erscheint nach 8 Aufgaben");
  const oneTopic = tac.filter(p => p.topic === topics[0]).slice(0, 8);
  await setPath(page, { done: {}, stats: Object.fromEntries(oneTopic.map(p => [p.id, rec])) });
  await page.reload();
  await expect(page.locator(".pzl-dev .pzl-skill").nth(1).locator(".pzl-skill__v")).toHaveText("Erscheint nach einem zweiten Thema");
  // completion is separate from skills; training statistics are shown
  await expect(page.locator(".pzl-track").nth(1).locator(".pzl-track__pct")).toHaveText("0%");
  await expect(page.locator(".pzl-stat")).toHaveCount(4);
});

test("skills: 100% only when every exercise of the area is right at the first try", async ({ page }) => {
  const mine = DATA.puzzles.filter(p => p.track === "endgames");
  const perfect = { tries: 1, sum: 1, v: 1, f: 1, qf: 1, ql: 1, box: 1, due: 1 };
  const stats = Object.fromEntries(mine.map(p => [p.id, perfect]));
  await page.goto(BASE + PAGES.en);
  await setPath(page, { done: {}, stats });
  await page.goto(BASE + PAGES.en + "?mode=path");
  const end = page.locator(".pzl-dev .pzl-skill").nth(5);
  await expect(end.locator(".pzl-skill__v")).toHaveText("100%");
  // one exercise with one hint at the first try: never shown as 100%, even after a perfect repeat
  stats[mine[0].id] = { tries: 2, sum: 1.75, v: 1, f: .75, qf: .75, ql: 1, box: 1, due: 1 };
  await setPath(page, { done: {}, stats });
  await page.reload();
  await expect(end.locator(".pzl-skill__v")).toHaveText("99%");
});

test("skills: a wrong answer is recorded for the first try (Learning Path)", async ({ page }) => {
  await page.goto(BASE + PAGES.en + "?mode=path");
  await page.locator(".pzl-unit.is-current .pzl-label").click();
  await page.locator(".pzl-drop [data-start]").click();
  await expect(page.locator(".pz-panel .pz-title")).toHaveText(byId["centre-squares"].title.en);
  await page.locator('.pz .qb__sq[data-sq="a1"]').click();
  for (const q of byId["centre-squares"].answer.squares) await page.locator(`.pz .qb__sq[data-sq="${q}"]`).click();
  await expect(page.locator(".pz-explain")).toBeVisible();
  const st = (await store(page, "qgz-pz-path")).stats["centre-squares"];
  expect(st.qf).toBe(.5);
  expect(st.ql).toBe(.5);
});

test("units completed before stay completed when new exercises are added (+N new exercises)", async ({ page }) => {
  const centre = DATA.puzzles.filter(p => p.track === "principles" && p.topic === "centre" && !p.checkpoint && !p.final);
  const done = Object.fromEntries(centre.slice(2).map(p => [p.id, 1]));
  await page.goto(BASE + PAGES.en);
  await setPath(page, { done, ud: { "principles/centre/all": 1 } });
  await page.goto(BASE + PAGES.en + "?mode=path");
  const u = page.locator('[data-unit="centre"]');
  await expect(u).toHaveClass(/is-completed/);
  await expect(u.locator(".pzl-label__new")).toHaveText("+2 new exercises");
  await expect(page.locator(".pzl-unit").nth(1)).not.toHaveClass(/is-locked/);
  await u.locator(".pzl-label").click();
  await page.locator(".pzl-drop [data-start]").click();
  const title = await page.locator(".pz-panel .pz-title").textContent();
  expect(centre.slice(0, 2).some(p => p.title.en === title)).toBe(true);
});

/* ---------------- Supabase sync, with a mocked Supabase ---------------- */
const SB = "https://qgz-test.supabase.co";
async function withSupabase(page, db) {
  await page.route("**/data/config.js*", async route => {
    const body = require("fs").readFileSync(require("path").join(__dirname, "../../data/config.js"), "utf8").replace(/supabase: \{[\s\S]*?\n  \},/, `supabase: { url: "${SB}", anonKey: "anon-test" },`);
    await route.fulfill({ status: 200, body, contentType: "text/javascript" });
  });
  await page.route(SB + "/**", async route => {
    const r = route.request(), u = new URL(r.url());
    db.calls.push(r.method() + " " + u.pathname);
    if (db.down) return route.fulfill({ status: 503, body: "" });
    const auth = r.headers().authorization || "";
    if (u.pathname === "/auth/v1/otp") return route.fulfill({ status: 200, body: "{}", contentType: "application/json" });
    if (u.pathname === "/auth/v1/user") return route.fulfill({ status: 200, body: JSON.stringify({ id: "u1", email: "ada@example.org" }), contentType: "application/json" });
    if (u.pathname === "/rest/v1/rpc/claim_sign_in_handoff") return route.fulfill({ status: 200, body: "null", contentType: "application/json" });
    if (u.pathname === "/rest/v1/rpc/delete_my_account") { db.deleted = true; db.row = null; return route.fulfill({ status: 204, body: "" }); }
    if (u.pathname === "/rest/v1/progress") {
      expect(auth).toBe("Bearer tok-1");                                   // only with the user's token
      if (r.method() === "GET") return route.fulfill({ status: 200, body: JSON.stringify(db.row ? [db.row] : []), contentType: "application/json" });
      db.row = { data: JSON.parse(r.postData()).data, updated_at: new Date().toISOString() };
      db.upserts++;
      return route.fulfill({ status: 201, body: "" });
    }
    return route.fulfill({ status: 404, body: "" });
  });
}

test("account: sign-in link, merge local and remote progress, delete account", async ({ page }) => {
  const db = { calls: [], upserts: 0, row: { data: { "qgz-pz-path": { done: { "centre-squares": 1 }, stats: {}, _t: 5 } } } };
  await withSupabase(page, db);
  await page.goto(BASE + PAGES.en);
  await setPath(page, { done: { "dev-knights-first": 1 }, stats: {}, _t: 10 });
  await page.reload();
  await page.locator(".pzx-acc__btn").click();
  await expect(page.locator(".pzx-acc__pop")).toContainText("Account (optional)");
  await page.locator(".pzx-acc__form input").fill("ada@example.org");
  await page.locator(".pzx-acc__form button").click();
  await expect(page.locator(".pzx-acc__msg")).toContainText("Check your inbox");   // first visit: Sign up is open
  expect(db.calls).toContain("POST /auth/v1/otp");
  // the link brings the person back with a session in the address
  await page.goto(BASE + PAGES.en + "?mode=path#access_token=tok-1&refresh_token=r-1&expires_in=3600&token_type=bearer");
  await expect.poll(() => db.upserts).toBeGreaterThan(0);
  const local = await store(page, "qgz-pz-path");
  expect(Object.keys(local.done).sort()).toEqual(["centre-squares", "dev-knights-first"]);   // merged, nothing lost
  expect(Object.keys(db.row.data["qgz-pz-path"].done).sort()).toEqual(["centre-squares", "dev-knights-first"]);
  expect(page.url()).not.toContain("access_token");
  // the first sign-in asks how to begin: decide later
  await page.locator('[data-on="later"]').click();
  // delete account and data
  page.once("dialog", d => d.accept());
  await page.locator(".pzx-acc__btn").click();
  await page.locator("[data-del]").click();
  await expect.poll(() => db.deleted).toBe(true);
  await expect.poll(() => page.evaluate(() => localStorage.getItem("qgz-pz-session"))).toBeNull();
  expect((await store(page, "qgz-pz-path")).done["dev-knights-first"]).toBe(1);   // the browser copy stays
});

test("account: Supabase unavailable, the page keeps working from the browser", async ({ browser }) => {
  // own page: the failed requests to Supabase are expected (the browser logs them)
  const ctx = await browser.newContext();
  await require("../helpers").serveRepo(ctx);
  const page = await ctx.newPage();
  const pageErrors = [];
  page.on("pageerror", e => pageErrors.push(e.message));
  const db = { calls: [], upserts: 0, down: true };
  await withSupabase(page, db);
  await page.goto(BASE + PAGES.en);
  await page.evaluate(() => localStorage.setItem("qgz-pz-session", JSON.stringify({ access_token: "tok-1", refresh_token: "r", expires_at: Date.now() / 1000 + 3600, email: "a@b.c", user: "u1" })));
  await page.goto(BASE + PAGES.en + "?mode=path");
  await expect(page.locator(".pzl-unit").first()).toBeVisible();
  await page.locator(".pzl-unit.is-current .pzl-label").click();
  await page.locator(".pzl-drop [data-start]").click();
  await expect(page.locator(".pz-panel .pz-title")).toBeVisible();
  expect(db.calls.length).toBeGreaterThan(0);
  expect(pageErrors).toEqual([]);
  await ctx.close();
});

test("no account button while Supabase is not configured", async ({ page }) => {
  await page.route("**/data/config.js*", async route => {
    const body = require("fs").readFileSync(require("path").join(__dirname, "../../data/config.js"), "utf8").replace(/supabase: \{[\s\S]*?\n  \},/, "supabase: { url: null, anonKey: null },");
    await route.fulfill({ status: 200, body, contentType: "text/javascript" });
  });
  await page.goto(BASE + PAGES.en);
  await expect(page.locator(".pzx-mode")).toHaveCount(3);
  await expect(page.locator(".pzx-acc__btn")).toHaveCount(0);
});

// Order of the categories, the message after a whole category, and the announced fifth category (24.12.2026)
const CATS = {
  en: { soon: ["Play against a bot", "Coming soon"], h: "Category complete!", go: "Continue to Tactics", back: "Back to Learning Path", fin: "Finish checkpoint" },
  de: { soon: ["Gegen einen Bot spielen", "Demnächst"], h: "Kategorie abgeschlossen!", go: "Weiter: Taktik", back: "Zurück zum Lernpfad", fin: "Checkpoint abschliessen" }
};
/* Everything done in the given categories, except the checkpoint of one topic */
function almost(tracks, track, topic) {
  const st = { done: {}, stats: {}, checks: {}, finals: {}, level: "all", track, cat: DATA.catalogue, from: DATA.catalogue };
  DATA.puzzles.forEach(p => { if (tracks.includes(p.track) && !p.final && !(p.checkpoint && p.track === track && p.topic === topic)) st.done[p.id] = 1; });
  tracks.forEach(t => { st.finals[t + "/all"] = { at: 1, n: 9, t: 12, runs: 1 }; });
  return st;
}
async function finishCheckpoint(page, lang, track, topic) {
  await page.locator(`[data-check="${topic}"] button`).click();
  const n = DATA.puzzles.filter(p => p.track === track && p.topic === topic && p.checkpoint && !p.final).slice(0, 3).length;
  for (let i = 0; i < n; i++) {
    await page.locator(".pz-act--help").click();
    while (await page.locator(".pz-act--help").count()) await page.locator(".pz-act--help").click();
    await page.waitForTimeout(400);
    if (i < n - 1) await page.locator(".pz-act--next").click();
  }
  await expect(page.locator(".pz-act--fin")).toHaveText(CATS[lang].fin, { timeout: 15000 });
  await page.locator(".pz-act--fin").click();
}
for (const lang of ["en", "de"]) {
  test(`category complete: the next one is recommended, never opened by itself; the bot category is only announced (${lang})`, async ({ page }) => {
    const T = CATS[lang];
    await page.goto(BASE + PAGES[lang]);
    await setPath(page, almost(["principles"], "principles", "centre"));
    await page.goto(BASE + PAGES[lang] + "?mode=path");
    const soon = page.locator(".pzl-track").nth(4);
    await expect(page.locator(".pzl-track")).toHaveCount(5);
    await expect(soon).toBeDisabled();
    for (const x of T.soon) await expect(soon).toContainText(x);
    await expect(soon.locator(".pzl-bar")).toHaveCount(0);
    await finishCheckpoint(page, lang, "principles", "centre");
    const m = page.locator(".pzl-modal__in");
    await expect(m.locator("h3")).toHaveText(T.h);
    await expect(m.locator("button")).toHaveCount(2);
    await expect(m.locator("button").first()).toContainText(T.go);
    await expect(m.locator("button").last()).toHaveText(T.back);
    expect(await m.locator("button").last().evaluate(e => { const r = e.getBoundingClientRect(); return e.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)); }), "nothing covers the message").toBe(true);
    expect((await store(page, "qgz-pz-path")).track, "nothing chosen yet").toBe("principles");
    await m.locator("button").first().click();
    await expect(page.locator(".pzl-track").nth(1)).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator(".pzl-map .pzl-unit").first()).toBeVisible();
    // free choice stays
    await page.locator(".pzl-track").nth(3).click();
    await expect(page.locator(".pzl-track").nth(3)).toHaveAttribute("aria-pressed", "true");
  });
}
test("category complete: after the last open category only the way back, no bot", async ({ page }) => {
  await page.goto(BASE + PAGES.en);
  const first = DATA.tracks.find(t => t.id === "openings").topics[0].id;
  await setPath(page, almost(DATA.tracks.map(t => t.id), "openings", first));
  await page.goto(BASE + PAGES.en + "?mode=path");
  await finishCheckpoint(page, "en", "openings", first);
  const m = page.locator(".pzl-modal__in");
  await expect(m.locator("h3")).toHaveText("Category complete!");
  await expect(m.locator("button")).toHaveText(["Back to Learning Path"]);
  await expect(m).not.toContainText("bot");
});
