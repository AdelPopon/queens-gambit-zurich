// Checks data/puzzles.json (format version 2): positions, every solution line
// (every opponent reply for "*"), mates, choice and square answers, and that
// every text exists in English and German. tools/build.py runs it and stops
// if anything is wrong. Run by hand: node tools/validate_puzzles.js [file.json]
const fs = require("fs"), path = require("path");
const root = path.join(__dirname, "..");
require(path.join(root, "js/vendor/chess.js"));
require(path.join(root, "js/puzzles/core.js"));
const file = process.argv[2] || path.join(root, "data/puzzles.json");
let col;
try { col = JSON.parse(fs.readFileSync(file, "utf8")); }
catch (e) { console.error("puzzles.json is not valid JSON: " + e.message); process.exit(1); }
const errors = globalThis.QGZPuzzle.validateCollection(col);
if (errors.length) { console.error("Puzzle errors:\n  - " + errors.join("\n  - ")); process.exit(1); }
const by = {};
col.puzzles.forEach(p => { by[p.track] = (by[p.track] || 0) + 1; });
console.log(`Puzzles OK: ${col.puzzles.length} exercises (` + col.tracks.map(t => `${t.id} ${by[t.id] || 0}`).join(", ") + ")");
