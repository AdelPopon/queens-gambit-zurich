#!/usr/bin/env node
// Pictures of site pages for Claude to look at (not part of the website).
//
//   node .claude/skills/design-review/shots.js "/en/puzzles/?mode=path" /aufgaben/
//   node .claude/skills/design-review/shots.js / --only phone
//   node .claude/skills/design-review/shots.js /en/puzzles/ --click ".pz-settings-btn" --name settings
//   node .claude/skills/design-review/shots.js /en/puzzles/ --out .claude/skills/design-review/out/before
//
// Serves the repository the same way the browser tests do (tests/helpers.js),
// opens each page at phone, tablet and desktop width, in the light and the
// dark theme, and writes PNG files to .claude/skills/design-review/out/
// (ignored by git, and not wiped by the browser tests as test-results/ is).
// It also prints console errors, sideways scrolling and, at phone width,
// buttons and links smaller than 44 px.
// Needs: npm ci, and a browser: `npx playwright install chromium`, or Google Chrome.
const path = require("path");
const fs = require("fs");

const ROOT = path.join(__dirname, "..", "..", "..");
let chromium, serveRepo, BASE;
try {
  ({ chromium } = require(path.join(ROOT, "node_modules", "@playwright/test")));
  ({ serveRepo, BASE } = require(path.join(ROOT, "tests", "helpers.js")));
} catch (e) {
  console.error("Playwright is not installed here. Run: npm ci");
  process.exit(2);
}

const SIZES = {
  phone: { width: 375, height: 812, isMobile: true, hasTouch: true, deviceScaleFactor: 2 },
  tablet: { width: 768, height: 1024, isMobile: false, hasTouch: true, deviceScaleFactor: 1 },
  desktop: { width: 1440, height: 900, isMobile: false, hasTouch: false, deviceScaleFactor: 1 },
};

function parse(argv) {
  const o = { pages: [], themes: ["light", "dark"], sizes: Object.keys(SIZES), out: path.join(__dirname, "out"), full: false, wait: 400, click: [], name: "" };
  const value = (flag, i) => { if (argv[i] === undefined || argv[i].startsWith("--")) throw new Error(flag + " needs a value"); return argv[i]; };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--theme") { const t = value(a, ++i); o.themes = t === "both" ? ["light", "dark"] : [t]; }
    else if (a === "--only") o.sizes = value(a, ++i).split(",");
    else if (a === "--out") o.out = path.resolve(value(a, ++i));
    else if (a === "--full") o.full = true;
    else if (a === "--wait") o.wait = Number(value(a, ++i));
    else if (a === "--click") o.click.push(value(a, ++i));
    else if (a === "--name") o.name = value(a, ++i).replace(/[^a-zA-Z0-9]+/g, "-");
    else if (a.startsWith("/")) o.pages.push(a);
    else throw new Error("Unknown argument: " + a + " (page paths start with /)");
  }
  if (!o.pages.length) throw new Error("Give at least one page path, for example /en/puzzles/");
  for (const s of o.sizes) if (!SIZES[s]) throw new Error("Unknown size: " + s + " (phone, tablet, desktop)");
  for (const t of o.themes) if (t !== "light" && t !== "dark") throw new Error("Unknown theme: " + t + " (light, dark, both)");
  if (o.click.length && !o.name) o.name = "click" + o.click.length;
  return o;
}

// Playwright's own browser first, then Google Chrome where Playwright looks
// for it, then the path a Linux or cloud machine names.
async function launch() {
  const tries = [{}, { channel: "chrome" }];
  for (const p of [process.env.CHROME_PATH, "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser"]) {
    if (p && fs.existsSync(p)) tries.push({ executablePath: p });
  }
  for (const t of tries) {
    try { return await chromium.launch(t); } catch (e) { /* next */ }
  }
  throw new Error("No browser found. Run: npx playwright install chromium (or set CHROME_PATH to a Chrome or Chromium)");
}

function fileName(page, size, theme, name) {
  const slug = page.replace(/^\/|\/$/g, "").replace(/[^a-zA-Z0-9]+/g, "-").replace(/^-|-$/g, "") || "home";
  return slug + (name ? "--" + name : "") + "--" + size + "-" + theme + ".png";
}

(async () => {
  const o = parse(process.argv.slice(2));
  fs.mkdirSync(o.out, { recursive: true });
  const browser = await launch();
  let problems = 0;
  for (const pagePath of o.pages) {
    for (const size of o.sizes) {
      let themed = true;
      for (const theme of o.themes) {
        if (!themed && theme === "dark") continue;   // this page has one theme: one picture is enough
        const { width, height, ...rest } = SIZES[size];
        const ctx = await browser.newContext({ viewport: { width, height }, colorScheme: theme, ...rest });
        await serveRepo(ctx);
        // The puzzle pages keep their theme in the browser (JSON, like their own Store).
        await ctx.addInitScript(t => { try { localStorage.setItem("qgz-pz-theme", JSON.stringify(t)); } catch (e) {} }, theme);
        const page = await ctx.newPage();
        const errors = [];
        page.on("console", m => { if (m.type() === "error") errors.push(m.text()); });
        page.on("pageerror", e => errors.push(e.message));
        const res = await page.goto(BASE + pagePath, { waitUntil: "load" });
        if (!res || res.status() >= 400) errors.push("page answered " + (res ? res.status() : "nothing"));
        await page.evaluate(() => document.fonts && document.fonts.ready);
        for (const sel of o.click) { await page.locator(sel).first().click(); }
        await page.waitForTimeout(o.wait);
        const seen = await page.evaluate(() => {
          const d = document.documentElement;
          const small = [];
          for (const el of document.querySelectorAll("a[href], button, select, input, [role=button]")) {
            const b = el.getBoundingClientRect();
            const st = getComputedStyle(el);
            if (!b.width || !b.height || st.visibility === "hidden" || st.display === "none") continue;
            if (b.bottom < 0 || b.top > innerHeight) continue;            // first screen only
            if (st.display === "inline" && el.tagName === "A") continue;   // links inside running text
            if (b.width < 42 || b.height < 42) small.push((el.getAttribute("aria-label") || el.textContent || el.tagName).trim().slice(0, 24) + " " + Math.round(b.width) + "x" + Math.round(b.height));
          }
          return { sideways: d.scrollWidth - d.clientWidth, themed: d.hasAttribute("data-pz-theme"), small };
        });
        themed = seen.themed;
        const file = path.join(o.out, fileName(pagePath, size, theme, o.name));
        await page.screenshot({ path: file, fullPage: o.full });
        const notes = [];
        if (seen.sideways > 1) notes.push("scrolls sideways by " + seen.sideways + " px");
        if (errors.length) notes.push(errors.length + " error(s): " + errors.slice(0, 3).join(" | "));
        if (notes.length) problems++;
        console.log(path.relative(ROOT, file) + (notes.length ? "   PROBLEM: " + notes.join("; ") : ""));
        if (size === "phone" && seen.small.length) console.log("   under 44 px on the first screen (" + seen.small.length + "): " + seen.small.slice(0, 6).join(", "));
        await ctx.close();
      }
    }
  }
  await browser.close();
  console.log(problems ? problems + " picture(s) with problems. Open the pictures and look at them." : "No errors found by the script. Now open the pictures and look at them.");
  process.exit(problems ? 1 : 0);
})().catch(e => { console.error(e.message); process.exit(2); });
