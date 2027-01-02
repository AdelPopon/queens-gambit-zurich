// One word for one idea in Chess Fundamentals, Learning Path and Puzzles (table: PUZZLES.md, "Chess vocabulary").
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");
const { ROOT } = require("../helpers");

const read = f => JSON.parse(fs.readFileSync(path.join(ROOT, f), "utf8"));
const NAMES = {   // names keep their word
  en: /\bExchange (Variation|Caro-Kann|Spanish)\b|\b[Hh]anging pawns\b|\bexchange sacrifice\b|\b[Tt]he exchange\b|\bDeclined, Exchange\b|\bin a row\b|\bThe rows that go from left to right\b/g,
  de: /\bAbtauschvariante\b|\b[Hh]ängende Bauern\b|\bhängt (nicht )?(davon|von)\b/g
};
const RETIRED = {
  en: /\brows?\b|\b(first|second|third|fourth|fifth|sixth|seventh|eighth) rank\b|\bprotectors?\b|\b(cover|covers|covered|covering)\b|\b(hang|hangs|hanging|loose|undefended)\b|\b(exchange[sd]?|exchanging|swap\w*)\b|\brecaptur\w*|\bfree pawns?\b|\bflight squares?\b|\b(pawn|rook|queen|piece) endings?\b|\bcounter-attack/i,
  de: /\b(erste|zweite|dritte|vierte|fünfte|sechste|siebte|achte)[nr]? Reihe\b|\bBeschützer|\b(hängt|hängen|hängende\w*)\b|\babtausch|\babzutauschen|\babgetauscht|\b(weiss|schwarz)feldrig/i
};

function walk(o, where, out) {
  if (Array.isArray(o)) return o.forEach((v, i) => walk(v, where + "/" + ((v && v.id) || i), out));
  if (!o || typeof o !== "object") return;
  for (const l of ["en", "de"]) if (typeof o[l] === "string") {
    const m = o[l].replace(NAMES[l], "").match(RETIRED[l]);
    if (m) out.push(`${where} ${l}: "${m[0]}" in: ${o[l].slice(0, 120)}`);
  }
  Object.entries(o).forEach(([k, v]) => walk(v, where + "/" + k, out));
}

for (const [name, file] of [["Chess Fundamentals", "data/fundamentals.json"], ["Learning Path", "data/puzzles.json"], ["Puzzles", "data/training-explanations.json"]]) {
  test(name + ": no retired chess words", () => {
    const out = [];
    walk(read(file), "", out);
    assert.deepEqual(out, []);
  });
}
