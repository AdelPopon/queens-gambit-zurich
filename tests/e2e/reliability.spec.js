// Progress is never lost or mixed up: several tabs, leaving an exercise, Retry, late sign-in
// links, shared computers (Product Experience Audit, F2-01, F2-02, F3-01 to F3-06, F4-01, F4-02, F4-11, F5-01).
const { test, expect, BASE, PAGES } = require("./fixtures");
const fs = require("fs"), path = require("path");
const DATA = require("../../data/puzzles.json");
const TRAIN = require("../../data/training-puzzles.json").puzzles;
const byT = Object.fromEntries(TRAIN.map(p => [p.id, p]));
const store = (page, k) => page.evaluate(key => JSON.parse(localStorage.getItem(key)), k);
const LP = BASE + PAGES.en + "?mode=path", PZ = BASE + PAGES.en + "?mode=puzzles";
const sq = (page, s) => page.locator(`.pzx-view:not([hidden]) .qb__sq[data-sq="${s}"]`).first();
async function move(page, u) { await sq(page, u.slice(0, 2)).click(); await sq(page, u.slice(2, 4)).click(); }
const current = async page => byT[(await store(page, "qgz-pz-training")).current.id];
const centre = DATA.puzzles.filter(p => p.track === "principles" && p.topic === "centre" && !p.checkpoint && !p.final).sort((a, b) => a.level - b.level);

async function solveSquares(page, id) {
  const p = DATA.puzzles.find(x => x.id === id);
  for (const s of p.answer.squares) await page.locator(`.pz .qb__sq[data-sq="${s}"]`).click();
}

test("two tabs: results of both are kept (Learning Path and Puzzles)", async ({ page, context }) => {
  await page.goto(LP);
  const other = await context.newPage();
  await other.goto(LP);
  await expect(other.locator("[data-continue]")).toBeVisible();
  await page.locator("[data-continue]").click();
  await expect(page.locator(".pz-title")).toBeVisible();
  await solveSquares(page, "centre-squares");
  await expect.poll(async () => (await store(page, "qgz-pz-path")).done["centre-squares"]).toBe(1);
  await expect(other.locator(".pzl-track .pzx-vh").first()).toContainText("1 of");      // the other tab shows it at once
  await other.locator('[data-lv="l1"]').click();
  await other.locator("[data-continue]").click();
  await expect(other.locator(".pz-title")).toBeVisible();
  expect((await store(page, "qgz-pz-path")).done["centre-squares"]).toBe(1);

  await page.goto(PZ); await other.goto(PZ);
  await expect(other.locator("[data-turn]")).not.toBeEmpty();
  const p = await current(page);
  await page.locator('[data-act="solution"]').click();
  await expect.poll(async () => !!((await store(page, "qgz-pz-training")).res || {})[p.id], { timeout: 20000 }).toBe(true);
  await other.locator('[data-act="next"]').click();
  expect(Object.keys((await store(page, "qgz-pz-training")).res)).toContain(p.id);
});

test("Puzzles: going on while the solution is played never blocks the board", async ({ page }) => {
  await page.goto(PZ);
  await expect(page.locator("[data-turn]")).not.toBeEmpty();
  for (const wait of [100, 480, 700]) {
    await page.locator('[data-act="solution"]').click();
    await page.waitForTimeout(wait);
    await page.locator('[data-act="next"]').click();
    const p = await current(page);
    await page.waitForTimeout(600);
    await move(page, p.moves[0]);
    await expect(page.locator("[data-feedback]")).toHaveClass(/is-ok/);
    await page.waitForTimeout(900);
    await page.locator('[data-act="next"]').click();
  }
});

test("Puzzles: Retry and reload keep mistakes and hints, no false praise", async ({ page }) => {
  await page.goto(PZ);
  await expect(page.locator("[data-turn]")).not.toBeEmpty();
  let p = await current(page);
  while (p.moves.length > 1) { await page.locator('[data-act="next"]').click(); p = await current(page); }
  await page.locator('[data-act="hint"]').click();
  await page.locator('[data-act="retry"]').click();
  await page.reload();
  await expect(page.locator("[data-turn]")).not.toBeEmpty();
  await move(page, p.moves[0]);
  await expect(page.locator("[data-feedback]")).toHaveText("Solved!");
  const r = (await store(page, "qgz-pz-training")).res[p.id];
  expect(r.qf).toBe(0.75);
  // solving it again is not "at the first try" either
  await page.locator('[data-act="retry"]').click();
  await move(page, p.moves[0]);
  await expect(page.locator("[data-feedback]")).toHaveText("Solved!");
});

test("Learning Path: leaving an exercise keeps its mistakes, Continue learning opens the next open one", async ({ page }) => {
  await page.goto(BASE + PAGES.en + "?p=centre-first-move");
  await page.locator('[data-opt="a4"]').click();
  await page.reload();
  await page.goto(BASE + PAGES.en + "?p=centre-first-move");
  await page.locator('[data-opt="e4"]').click();
  await page.locator('[data-opt="d4"]').click();
  await expect.poll(async () => ((await store(page, "qgz-pz-path")).stats["centre-first-move"] || {}).qf).toBeLessThan(0);
  expect((await store(page, "qgz-pz-path")).att["centre-first-move"]).toBeUndefined();
  await page.locator("[data-tomap]").click();
  await page.locator("[data-continue]").click();
  const at = centre.findIndex(p => p.id === "centre-first-move");
  await expect(page.locator(".pz-title")).toHaveText(centre[at + 1].title.en);
});

test("Learning Path: a shown solution says what to do, the end of a unit says what is missing", async ({ page }) => {
  await page.goto(BASE + PAGES.en);
  const open = centre[centre.length - 1];
  await page.evaluate(([ids]) => localStorage.setItem("qgz-pz-path", JSON.stringify({ done: Object.fromEntries(ids.map(i => [i, 1])), stats: {} })), [centre.slice(2, -1).map(p => p.id)]);
  await page.goto(BASE + PAGES.en + "?p=" + open.id);
  while (await page.locator(".pz-act--help").count()) await page.locator(".pz-act--help").click();
  await expect(page.locator(".pz-feedback")).toContainText("solve it yourself");
  await page.waitForTimeout(400);
  await page.locator(".pz-act--next").click();
  await expect(page.locator(".pzl-modal__in")).toContainText("3 exercises are not solved yet");
  await page.locator(".pzl-modal [data-b='0']").click();
  await expect(page.locator(".pz-title")).toHaveText(centre[0].title.en);
});

test("checkpoint: counts at once, goes on where it was left, is proposed after the unit", async ({ page }) => {
  const unit = DATA.puzzles.filter(p => p.track === "tactics" && p.topic === "mate" && !p.final);
  await page.goto(BASE + PAGES.en);
  await page.evaluate(([ids]) => localStorage.setItem("qgz-pz-path", JSON.stringify({ track: "tactics", done: Object.fromEntries(ids.map(i => [i, 1])), stats: {} })), [DATA.puzzles.filter(p => p.track === "tactics" && !p.checkpoint && !p.final).map(p => p.id)]);
  await page.goto(LP);
  await page.locator('[data-check="mate"] button').click();
  await expect(page.locator(".pzl-dots__n")).toHaveText(/^0 \/ /);
  while (await page.locator(".pz-act--help").count()) await page.locator(".pz-act--help").click();
  await expect(page.locator(".pzl-dots__n")).toHaveText(/^1 \/ /);
  const second = async () => { await page.waitForTimeout(600); await page.locator(".pz-act--next").click(); return page.locator(".pz-title").textContent(); };
  const t2 = await second();
  await page.locator("[data-tomap]").click();
  await page.locator('[data-check="mate"] button').click();
  await expect(page.locator(".pzl-dots__n")).toHaveText(/^1 \/ /);
  await expect(page.locator(".pz-title")).toHaveText(t2);
  expect(unit.length).toBeGreaterThan(0);
  // every unit done, only checkpoints left: Continue learning opens a checkpoint
  await page.locator("[data-tomap]").click();
  await page.locator("[data-continue]").click();
  await expect(page.locator(".pzl-dots__n")).toHaveText(/ \/ [123]$/);
});

/* ---------------- Accounts, with a mocked Supabase holding several people ---------------- */
const SB = "https://qgz-test.supabase.co";
async function supabase(page) {
  const db = { rows: {}, hand: {}, out: [] };
  await page.route("**/data/config.js*", route => route.fulfill({ status: 200, contentType: "text/javascript",
    body: fs.readFileSync(path.join(__dirname, "../../data/config.js"), "utf8").replace(/supabase: \{[\s\S]*?\n  \},/, `supabase: { url: "${SB}", anonKey: "anon-test" },`) }));
  await page.route(SB + "/**", route => {
    const r = route.request(), u = new URL(r.url()), who = (r.headers().authorization || "").replace("Bearer tok-", "");
    const json = (b, status = 200) => route.fulfill({ status, body: JSON.stringify(b), contentType: "application/json" });
    const body = r.postData() ? JSON.parse(r.postData()) : {};
    if (u.pathname === "/auth/v1/otp") { db.otp = u.searchParams.get("redirect_to"); return json({}); }
    if (u.pathname === "/auth/v1/user") return json({ id: who, email: who + "@example.org" });
    if (u.pathname === "/auth/v1/token") { const w = body.refresh_token.replace("r-", ""); return json({ access_token: "tok-" + w, refresh_token: "r-" + w, expires_in: 3600, user: { id: w, email: w + "@example.org" } }); }
    if (u.pathname === "/auth/v1/logout") { db.out.push(who + " " + u.search); return route.fulfill({ status: 204, body: "" }); }
    if (u.pathname.endsWith("put_sign_in_handoff")) { db.hand[body.pair] = body.refresh; return route.fulfill({ status: 204, body: "" }); }
    if (u.pathname.endsWith("claim_sign_in_handoff")) { const t = db.hand[body.pair] || null; delete db.hand[body.pair]; return json(t); }
    if (u.pathname === "/rest/v1/progress") {
      if (r.method() === "GET") return json(db.rows[who] ? [{ data: db.rows[who] }] : []);
      db.rows[body.user_id] = body.data;
      return route.fulfill({ status: 201, body: "" });
    }
    return route.fulfill({ status: 404, body: "" });
  });
  return db;
}
const link = (who, q = "") => BASE + PAGES.en + "?mode=path" + q + `#access_token=tok-${who}&refresh_token=r-${who}&expires_in=3600`;
const doneOf = db => who => Object.keys(((db.rows[who] || {})["qgz-pz-path"] || {}).done || {}).sort();
const give = (page, id) => page.evaluate(i => { const s = JSON.parse(localStorage.getItem("qgz-pz-path") || '{"done":{},"stats":{}}'); s.done[i] = 1; s._t = Date.now(); localStorage.setItem("qgz-pz-path", JSON.stringify(s)); }, id);

test("sign-in link opened late, or where nobody waits for it, signs in on the page it opens", async ({ page }) => {
  await supabase(page);
  await page.goto(BASE + PAGES.en);
  // asked for in this browser 25 minutes ago
  await page.evaluate(() => localStorage.setItem("qgz-pz-pair", JSON.stringify({ id: "p1".repeat(16), at: Date.now() - 25 * 60000 })));
  await page.goto(link("ada", "&qgzpair=" + "p1".repeat(16)));
  await expect.poll(() => page.evaluate(() => (JSON.parse(localStorage.getItem("qgz-pz-session")) || {}).email)).toBe("ada@example.org");
  // asked for on another device, more than ten minutes ago
  await page.evaluate(() => localStorage.clear());
  await page.goto("about:blank");
  await page.goto(link("ada", "&qgzpair=" + "p2".repeat(16) + "&qgzat=" + Math.floor(Date.now() / 1000 - 900)));
  await expect.poll(() => page.evaluate(() => (JSON.parse(localStorage.getItem("qgz-pz-session")) || {}).email)).toBe("ada@example.org");
  expect(page.url()).not.toMatch(/qgzpair|qgzat|access_token/);
});

test("sign-in link of another device: handed over, or taken here on request", async ({ page }) => {
  const db = await supabase(page);
  await page.goto(link("ada", "&qgzpair=" + "p3".repeat(16) + "&qgzat=" + Math.floor(Date.now() / 1000 - 60)));
  await expect(page.locator(".pzx-acc__msg")).toContainText("go back to the page or app");
  expect(await page.evaluate(() => localStorage.getItem("qgz-pz-session"))).toBeNull();
  expect(Object.keys(db.hand).length).toBe(1);
  await page.locator("[data-here]").click();
  await expect(page.locator(".pzx-acc__pop")).toContainText("Signed in as ada@example.org");
  expect(Object.keys(db.hand).length).toBe(0);
});

test("shared computer: signing out can remove the progress, and two accounts never mix without asking", async ({ page }) => {
  const db = await supabase(page), done = doneOf(db);
  await page.goto(BASE + PAGES.en);
  await give(page, "centre-squares");
  await page.goto(link("ada"));
  await expect.poll(() => done("ada")).toEqual(["centre-squares"]);
  await page.keyboard.press("Escape");                            // "How would you like to begin?": decide later
  // sign out, keep the copy; the session is closed on the server for this device only
  await page.locator(".pzx-acc__btn").click();
  await page.locator("[data-out]").click();
  await page.locator("[data-keep]").click();
  await expect.poll(() => db.out).toEqual(["ada ?scope=local"]);
  // Berta signs in on the same computer: nothing is joined before she has chosen
  await page.goto("about:blank");
  await page.goto(link("berta"));
  await expect(page.locator(".pzx-acc__pop")).toContainText("Whose progress is this?");
  expect(db.rows.berta).toBeUndefined();
  await page.locator('[data-ask="mine"]').click();
  await expect.poll(() => db.rows.berta !== undefined).toBe(true);
  expect(done("berta")).toEqual([]);
  expect(done("ada")).toEqual(["centre-squares"]);
  // sign out and remove: saved in the account, gone from the browser
  await expect(page.locator('[data-on="later"]')).toBeVisible();   // Berta is asked too, after the page has started again
  await page.locator('[data-on="later"]').click();
  await give(page, "centre-first-move");
  await page.goto(BASE + PAGES.en + "?mode=path");
  await page.locator(".pzx-acc__btn").click();
  await page.locator("[data-out]").click();
  await page.locator("[data-clear]").click();
  await expect.poll(() => page.evaluate(() => localStorage.getItem("qgz-pz-session")).catch(() => "x")).toBeNull();
  await expect.poll(() => done("berta")).toEqual(["centre-first-move"]);
  await expect.poll(async () => Object.keys(((await store(page, "qgz-pz-path").catch(() => null)) || {}).done || {})).toEqual([]);
});

test("after creating an account: how would you like to begin, once, on any device", async ({ page, browser }) => {
  const db = await supabase(page);
  await page.goto(link("carla"));
  const d = page.getByRole("dialog", { name: "How would you like to begin?" });
  await expect(d).toBeVisible();
  await d.getByText("Assess my chess skills").click();
  await expect(page.locator(".pza-title")).toHaveText("Find your starting point");
  await expect.poll(() => ((db.rows.carla || {})["qgz-pz-path"] || {}).onb && db.rows.carla["qgz-pz-path"].onb.c, { timeout: 15000 }).toBe("assess");
  // signed in again in an empty browser: not asked a second time
  await page.evaluate(() => localStorage.clear());
  await page.goto("about:blank");
  await page.goto(link("carla"));
  await expect.poll(() => page.evaluate(() => !!(JSON.parse(localStorage.getItem("qgz-pz-path")) || {}).onb)).toBe(true);
  await page.waitForTimeout(400);
  await expect(d).toBeHidden();
  // the choice stays available in the account panel
  await page.locator(".pzx-acc__btn").click();
  await page.locator(".pzx-acc__pop [data-place]").click();
  await expect(d).toBeVisible();
});

test("Invitation to create an account: once, after the first completed unit, leads to Sign up; none when signed in", async ({ page }) => {
  await supabase(page);
  const D = require("../../data/puzzles.json"), unit = D.puzzles.filter(p => p.track === "principles" && p.topic === "centre" && !p.checkpoint && !p.final).sort((a, b) => a.level - b.level);
  const last = unit.filter(p => p.answer.type === "move" && p.answer.lines[0].length === 1 && !p.answer.whyBest && !(p.steps || []).length).at(-1);
  const finish = async () => {
    await page.evaluate(ids => { const st = { level: "all", track: "principles", done: {}, stats: {}, checks: {} }; ids.forEach(i => { st.done[i] = 1; }); localStorage.setItem("qgz-pz-path", JSON.stringify(st)); }, unit.filter(p => p !== last).map(p => p.id));
    await page.goto(BASE + PAGES.en + "?mode=path&ex=" + last.id);
    const u = last.answer.lines[0][0];
    await page.locator(`.pz .qb__sq[data-sq="${u.slice(0, 2)}"]`).click(); await page.locator(`.pz .qb__sq[data-sq="${u.slice(2, 4)}"]`).click();
    await page.locator(".pz-act--fin").click();
    await expect(page.locator(".pzl-modal__in")).toBeVisible();
  };
  await page.goto(BASE + PAGES.en);
  await finish();
  await expect(page.locator("[data-invite]")).toContainText("Your progress is only in this browser");
  await page.locator("[data-invite] [data-yes]").click();
  await expect(page.getByRole("radio", { name: "Sign up" })).toHaveAttribute("aria-checked", "true");
  await finish();
  await expect(page.locator("[data-invite]")).toHaveCount(0);
});
