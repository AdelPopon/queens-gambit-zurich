// Shared helpers for the automatic tests (not part of the website).
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const BASE = "http://qgz.test";
const PAGES = { en: "/en/puzzles/", de: "/aufgaben/" };

function loadCollection() {
  return JSON.parse(fs.readFileSync(path.join(ROOT, "data/puzzles.json"), "utf8"));
}

/* Loads chess.js and the puzzle logic into Node (globalThis.Chess, globalThis.QGZPuzzle). */
function loadCore() {
  require(path.join(ROOT, "js/vendor/chess.js"));
  require(path.join(ROOT, "js/puzzles/core.js"));
  return globalThis.QGZPuzzle;
}

const TYPES = {
  ".html": "text/html; charset=utf-8", ".wasm": "application/wasm", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".json": "application/json", ".webmanifest": "application/manifest+json", ".png": "image/png", ".jpg": "image/jpeg",
  ".svg": "image/svg+xml", ".woff2": "font/woff2", ".ico": "image/x-icon", ".xml": "application/xml", ".txt": "text/plain"
};

/* Serves the repository through Playwright request routing: no server
   process needed, locally or in CI. Other hosts (analytics etc.) get an empty
   204 so they neither load nor log errors. */
async function serveRepo(context) {
  await context.route("**/*", async route => {
    const url = new URL(route.request().url());
    if (url.hostname !== "qgz.test") return route.fulfill({ status: 204, body: "" });
    let file = path.join(ROOT, decodeURIComponent(url.pathname));
    if (url.pathname.endsWith("/")) file = path.join(file, "index.html");
    if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
      return route.fulfill({ status: 404, body: "not found" });
    }
    return route.fulfill({ status: 200, body: fs.readFileSync(file), contentType: TYPES[path.extname(file)] || "application/octet-stream" });
  });
}

/* Collects console errors and page errors; call check() at the end of a test. */
function watchErrors(page) {
  const errors = [];
  page.on("console", m => { if (m.type() === "error") errors.push("console: " + m.text()); });
  page.on("pageerror", e => errors.push("page: " + e.message));
  return errors;
}

module.exports = { ROOT, BASE, PAGES, loadCollection, loadCore, serveRepo, watchErrors };
