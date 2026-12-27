// Data and chess checks for data/puzzles.json (node --test tests/data/).
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");
const { ROOT, loadCollection, loadCore } = require("../helpers");

const P = loadCore();
const col = loadCollection();
const Chess = globalThis.Chess;

function texts(obj, where, out) {
  if (!obj) return;
  ["en", "de"].forEach(l => { if (!obj[l] || !String(obj[l]).trim()) out.push(`${where}: ${l} missing`); });
}

test("collection passes the shared validator (positions, lines, mates, answers, EN/DE)", () => {
  assert.deepEqual(P.validateCollection(col), []);
});

test("light index of the Learning Path map matches the exercises (python3 tools/build.py)", () => {
  const ix = JSON.parse(fs.readFileSync(path.join(ROOT, "data/puzzles-index.json"), "utf8"));
  assert.equal(ix.catalogue, col.catalogue);
  assert.deepEqual(ix.tracks, col.tracks);
  const keep = ["id", "track", "topic", "level", "skill", "checkpoint", "final", "since", "was"];
  assert.deepEqual(ix.puzzles, col.puzzles.map(p => {
    const q = {};
    keep.forEach(k => { if (p[k] !== undefined) q[k] = p[k]; });
    if ((p.questions || []).length) q.hasQ = 1;
    if ((p.hints || []).length) q.hasH = 1;
    return q;
  }));
});

test("no exercise offers the same answer twice", () => {
  for (const p of col.puzzles) for (const l of ["en", "de"]) { const o = (p.answer.options || []).map(x => x.label[l]); assert.equal(new Set(o).size, o.length, p.id + " " + l); }
});

test("collection basics", () => {
  assert.equal(col.version, 2);
  assert.ok(col.puzzles.length >= 256, "at least 256 exercises");
  const by = t => col.puzzles.filter(p => p.track === t).length;
  assert.ok(by("principles") >= 58 && by("openings") >= 98 && by("tactics") >= 74 && by("endgames") >= 26, "every path keeps its exercises");
  const ids = col.puzzles.map(p => p.id);
  assert.equal(new Set(ids).size, ids.length, "ids are unique");
  col.tracks.forEach(t => {
    assert.ok(col.puzzles.some(p => p.track === t.id), `track ${t.id} has exercises`);
    t.topics.forEach(tp => assert.ok(col.puzzles.some(p => p.track === t.id && p.topic === tp.id), `topic ${t.id}/${tp.id} has exercises`));
  });
});

test("every text exists in English and German (also new fields)", () => {
  const out = [];
  col.puzzles.forEach(p => {
    ["title", "task", "explanation"].forEach(k => texts(p[k], `${p.id}.${k}`, out));
    ["takeaway", "opening"].forEach(k => texts(p[k], `${p.id}.${k}`, out));
    (p.questions || []).forEach((q, i) => { texts(q.q, `${p.id}.q${i}`, out); texts(q.a, `${p.id}.a${i}`, out); });
    (p.hints || []).forEach((h, i) => texts(h.text, `${p.id}.hint${i}`, out));
    Object.entries(p.feedback || {}).forEach(([m, t]) => texts(t, `${p.id}.feedback.${m}`, out));
    (p.steps || []).forEach((st, i) => texts(st, `${p.id}.step${i}`, out));
    (p.prompts || []).forEach((st, i) => texts(st, `${p.id}.prompt${i}`, out));
    const a = p.answer;
    (a.options || []).forEach(o => { texts(o.label, `${p.id}.${o.id}.label`, out); texts(o.why, `${p.id}.${o.id}.why`, out); });
    (a.goodMoves || []).forEach(g => texts(g.text, `${p.id}.good.${g.move}`, out));
    if (a.whyBest) { texts(a.whyBest.q, `${p.id}.whyBest`, out); a.whyBest.options.forEach(o => { texts(o.label, `${p.id}.whyBest.${o.id}`, out); texts(o.why, `${p.id}.whyBest.${o.id}.why`, out); }); }
  });
  assert.deepEqual(out, []);
});

test("every position is a legal chess position with the learner to move", () => {
  col.puzzles.forEach(p => {
    const fen = P.positionOf(p);
    const c = new Chess(fen);
    assert.ok(!c.isGameOver(), `${p.id}: game not over`);
  });
});

test("every solution line can be played to the end, any reply included (3 runs)", () => {
  col.puzzles.filter(p => p.answer.type === "move").forEach(p => {
    p.answer.lines.forEach((line, li) => {
      for (let run = 0; run < 3; run++) {
        const s = P.start(Object.assign({}, p, { answer: Object.assign({}, p.answer, { lines: [line] }) }));
        let guard = 0;
        while (!s.done && guard++ < 30) {
          const mv = P.nextSolutionMove(s);
          assert.ok(mv, `${p.id} line ${li + 1}: next move exists`);
          const r = P.tryMove(s, mv);
          assert.ok(r.ok, `${p.id} line ${li + 1}: ${mv} accepted`);
        }
        assert.ok(s.done, `${p.id} line ${li + 1}: solved`);
        if (p.answer.mate) assert.ok(s.chess.isCheckmate(), `${p.id}: ends in mate`);
      }
    });
  });
});

test("good moves are legal, not solutions, and keep the exercise open", () => {
  const withGood = col.puzzles.filter(p => (p.answer.goodMoves || []).length);
  assert.ok(withGood.length >= 3, "some exercises use good vs best moves");
  withGood.forEach(p => {
    const firsts = p.answer.lines.map(l => l[0]);
    p.answer.goodMoves.forEach(g => {
      assert.ok(!firsts.includes(g.move), `${p.id}: ${g.move} is not also a solution`);
      const s = P.start(p);
      const fen = P.fen(s);
      const r = P.tryMove(s, g.move);
      assert.equal(r.reason, "good", `${p.id}: ${g.move} is reported as a good move`);
      assert.equal(P.fen(s), fen, `${p.id}: position unchanged`);
      assert.equal(s.mistakes, 0, `${p.id}: not counted as a mistake`);
      assert.ok(!s.done, `${p.id}: still open`);
    });
    if (p.answer.whyBest) assert.ok(p.answer.whyBest.options.filter(o => o.ok).length === 1, `${p.id}: one right whyBest answer`);
  });
});

test("wrong first moves are rejected and counted", () => {
  col.puzzles.filter(p => p.answer.type === "move").forEach(p => {
    const s = P.start(p);
    const ok = new Set(p.answer.lines.map(l => l[0]).concat((p.answer.goodMoves || []).map(g => g.move)));
    const wrong = s.chess.moves({ verbose: true }).map(m => m.from + m.to + (m.promotion || ""))
      .filter(u => !ok.has(u) && !(p.answer.mate && (() => { const c = new Chess(P.fen(s)); c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] || "q" }); return c.isCheckmate(); })()));
    if (!wrong.length) return;
    const r = P.tryMove(s, wrong[0]);
    assert.equal(r.ok, false, `${p.id}: ${wrong[0]} rejected`);
    assert.equal(r.reason, "wrong", `${p.id}: reported as wrong`);
    assert.equal(s.mistakes, 1);
  });
});

test("choice exercises: normal and explore logic", () => {
  col.puzzles.filter(p => p.answer.type === "choice").forEach(p => {
    const a = p.answer, oks = a.options.filter(o => o.ok), bad = a.options.filter(o => !o.ok);
    a.options.forEach(o => { if (o.move) assert.ok(new Chess(P.positionOf(p)).moves({ verbose: true }).some(m => m.from + m.to === o.move.slice(0, 4)), `${p.id}: ${o.move} legal`); });
    let s = P.start(p);
    if (bad.length) { const r = P.choose(s, bad[0].id); assert.equal(r.ok, false); assert.ok(!s.done || a.explore, `${p.id}: wrong option keeps it open`); }
    s = P.start(p);
    if (!a.explore) { assert.ok(P.choose(s, oks[0].id).ok); assert.ok(s.done); return; }
    const r1 = P.choose(s, oks[0].id);
    assert.ok(r1.ok && !s.done, `${p.id}: first right option does not close an explore exercise`);
    if (oks.length === 1) {
      assert.equal(P.confirmOnly(s).result, "only", `${p.id}: "Only this one" confirms the single answer`);
    } else {
      assert.equal(P.confirmOnly(s).result, "more", `${p.id}: "Only this one" too early`);
      oks.slice(1).forEach(o => P.choose(s, o.id));
    }
    assert.ok(s.done, `${p.id}: solved`);
  });
});

test("squares exercises", () => {
  col.puzzles.filter(p => p.answer.type === "squares").forEach(p => {
    const s = P.start(p);
    const other = ["a1", "h8", "a8", "h1", "d1"].find(q => !p.answer.squares.includes(q));
    assert.equal(P.tap(s, other).ok, false);
    p.answer.squares.forEach(q => P.tap(s, q));
    assert.ok(s.done, `${p.id}: solved`);
  });
});

test("web app files: manifests, icons, service worker precache", () => {
  [["en/puzzles", "en"], ["aufgaben", "de-CH"]].forEach(([slug, lang]) => {
    const m = JSON.parse(fs.readFileSync(path.join(ROOT, slug, "manifest.webmanifest"), "utf8"));
    assert.equal(m.start_url, `/${slug}/`); assert.equal(m.scope, `/${slug}/`); assert.equal(m.lang, lang);
    assert.equal(m.display, "standalone");
    assert.ok(m.icons.some(i => i.sizes === "192x192") && m.icons.some(i => i.sizes === "512x512"), "192 and 512 icons");
    m.icons.forEach(i => assert.ok(fs.existsSync(path.join(ROOT, i.src)), `icon ${i.src} exists`));
    const sw = fs.readFileSync(path.join(ROOT, slug, "sw.js"), "utf8");
    const list = JSON.parse(sw.match(/PRECACHE = (\[[\s\S]*?\]);/)[1]);
    ["puzzles", "puzzles-index", "training-puzzles", "training-explanations"].forEach(n => assert.ok(list.some(u => u.startsWith(`/data/${n}.json?v=`)), n));
    list.forEach(u => {
      const f = path.join(ROOT, u.split("?")[0], u.endsWith("/") ? "index.html" : "");
      assert.ok(fs.existsSync(f), `precached ${u} exists`);
    });
    const html = fs.readFileSync(path.join(ROOT, slug, "index.html"), "utf8");
    assert.ok(html.includes(`<link rel="manifest" href="/${slug}/manifest.webmanifest">`), "page links its manifest");
  });
});

test("titles do not give away the answer (no solution or hint squares, no solution moves)", () => {
  const de = s => s.replace(/[NBRQK]/g, c => ({ N: "S", B: "L", R: "T", Q: "D", K: "K" })[c]);
  const out = [];
  col.puzzles.forEach(p => {
    const a = p.answer, fen = P.positionOf(p), moves = [];
    if (a.type === "move") a.lines.forEach(l => moves.push(l[0]));
    if (a.type === "choice") a.options.filter(o => o.ok && o.move).forEach(o => moves.push(o.move));
    const squares = a.type === "squares" ? a.squares.slice() : [];
    // squares the hints point at (targets such as "f7") count as part of the answer too
    (p.hints || []).forEach(h => { (h.squares || []).forEach(q => squares.push(q)); (h.arrows || []).forEach(ar => squares.push(ar.slice(2, 4))); });
    const sans = [];
    moves.forEach(u => {
      squares.push(u.slice(0, 2), u.slice(2, 4));
      const san = P.san(fen, u).replace(/[+#]/g, "");
      sans.push(san, de(san));
    });
    ["en", "de"].forEach(l => {
      const title = p.title[l];
      squares.forEach(sq => { if (new RegExp(`(^|[^a-z0-9])${sq}([^0-9]|$)`, "i").test(title)) out.push(`${p.id} [${l}] "${title}" shows square ${sq}`); });
      sans.forEach(sn => { if (sn.length > 1 && title.includes(sn)) out.push(`${p.id} [${l}] "${title}" shows move ${sn}`); });
    });
  });
  assert.deepEqual(out, []);
});

test("guided sequences: prompts only between the learner's moves", () => {
  const guided = col.puzzles.filter(p => p.prompts);
  assert.ok(guided.length >= 3, "some exercises are guided sequences");
  guided.forEach(p => {
    const mine = Math.ceil(p.answer.lines[0].length / 2);
    assert.ok(mine >= 2 && mine <= 3, `${p.id}: 2-3 moves for the learner`);
    assert.ok(p.prompts.length <= mine - 1, `${p.id}: one prompt per opponent reply at most`);
  });
});

test("category structure: four paths, openings unchanged, new topics with at least 5 exercises each", () => {
  const ids = col.tracks.map(t => t.id);
  assert.deepEqual(ids, ["principles", "openings", "tactics", "endgames"]);
  const topics = id => col.tracks.find(t => t.id === id).topics.map(tp => tp.id);
  assert.deepEqual(topics("openings"), ["italian", "queens-gambit", "sicilian", "french-caro", "london", "colle", "grand-prix", "flexibility"], "openings: existing topics unchanged, Colle and Grand Prix added");
  assert.deepEqual(topics("principles"), ["centre", "development", "king", "activity", "plans", "structure", "prophylaxis", "sacrifice", "conversion"]);
  assert.deepEqual(topics("tactics"), ["safety", "mate", "fork", "lines", "discovered", "defence", "combos", "deflection", "removal"]);
  assert.deepEqual(topics("endgames"), ["opposition", "pawn-endings", "rook-endings", "minor-endings", "queen-endings", "technique"]);
  const NEW = { principles: ["structure", "prophylaxis", "sacrifice", "conversion"], tactics: ["deflection", "removal"],
    endgames: ["opposition", "pawn-endings", "rook-endings", "minor-endings", "queen-endings", "technique"] };
  let total = 0;
  Object.entries(NEW).forEach(([tr, list]) => list.forEach(tp => {
    const n = col.puzzles.filter(p => p.track === tr && p.topic === tp).length;
    assert.ok(n >= 5, `${tr}/${tp}: at least 5 exercises (has ${n})`);
    total += n;
  }));
  assert.ok(total >= 55, "at least 55 exercises in the new topics");
  col.tracks.forEach(t => {
    texts(t.title, `track ${t.id}`, []); 
    ["en", "de"].forEach(l => { assert.ok(t.title[l] && t.intro[l], `track ${t.id} ${l}`); t.topics.forEach(tp => assert.ok(tp.title[l], `topic ${tp.id} ${l}`)); });
  });
  const eg = col.tracks.find(t => t.id === "endgames");
  assert.equal(eg.title.en, "Endgames: Logic Over Theory");
  assert.equal(eg.title.de, "Endspiele: Logik statt Theorie");
});

test("new topics teach the Socratic way and use good vs best moves and guided sequences", () => {
  const NEWT = ["structure", "prophylaxis", "sacrifice", "conversion", "deflection", "removal", "opposition", "pawn-endings", "rook-endings", "minor-endings", "queen-endings", "technique"];
  const fresh = col.puzzles.filter(p => NEWT.includes(p.topic));
  fresh.forEach(p => {
    assert.ok((p.questions || []).length >= 1, `${p.id}: at least one guiding question`);
    assert.ok((p.hints || []).length >= 1, `${p.id}: at least one hint`);
    assert.ok(p.takeaway && p.takeaway.en && p.takeaway.de, `${p.id}: short rule at the end`);
  });
  const withGood = fresh.filter(p => (p.answer.goodMoves || []).length && p.answer.whyBest);
  assert.ok(withGood.length >= 8, `good vs best with "why better" question in new topics (${withGood.length})`);
  const tricky = ["sacrifice", "conversion", "technique", "deflection", "removal"];
  tricky.forEach(tp => assert.ok(fresh.some(p => p.topic === tp && ((p.answer.goodMoves || []).length || p.answer.explore || p.prompts)), `${tp}: has good-move, explore or guided exercises`));
  assert.ok(fresh.filter(p => p.prompts).length >= 10, "guided 2-3 move sequences in new topics");
});

test("no empty subcategory and no empty level: every topic outside the openings has easy, medium and hard exercises", () => {
  col.tracks.forEach(t => t.topics.forEach(tp => {
    const list = col.puzzles.filter(p => p.track === t.id && p.topic === tp.id);
    assert.ok(list.length >= 5, `${t.id}/${tp.id}: at least 5 exercises (has ${list.length})`);
    if (t.id === "openings") return;
    [1, 2, 3].forEach(lv => assert.ok(list.some(p => p.level === lv), `${t.id}/${tp.id}: has level ${lv}`));
  }));
  const ids = col.puzzles.map(p => p.id);
  assert.equal(new Set(ids).size, ids.length, "unique ids");
  const pos = col.puzzles.map(p => p.fen || p.line);
  const dup = pos.filter((x, i) => pos.indexOf(x) !== i);
  // the same start position may be reused only for a deliberate two-step pair (find the threat, then stop it:
  // lp-opp-* / lp-pro-* of the same position)
  const pairs = dup.filter(x => col.puzzles.filter(p => p.fen === x).every(p => /^lp-(opp|pro)-/.test(p.id))).length;
  assert.ok(dup.length - pairs <= 3, `few repeated start positions (${dup.length - pairs})`);
});

test("the generator and engine-check tools are in the repository", () => {
  const fs = require("node:fs"), path = require("node:path");
  const dir = path.join(__dirname, "..", "..", "tools", "puzzle-gen");
  ["README.md", "h.py", "tracks.py", "build.py", "verify.py", "lab.py", "allmoves.py", "search_pawn_endings.py", "engine.py", "load.py", "content/__init__.py", "content/c_best.py"]
    .forEach(f => assert.ok(fs.existsSync(path.join(dir, f)), `tools/puzzle-gen/${f}`));
  const init = fs.readFileSync(path.join(dir, "content", "__init__.py"), "utf8");
  const mods = (init.match(/"c_[a-z0-9_]+"/g) || []).map(s => s.slice(1, -1));
  assert.ok(mods.length >= 9, "content modules listed");
  mods.forEach(m => assert.ok(fs.existsSync(path.join(dir, "content", m + ".py")), `content/${m}.py exists`));
});

test("Colle System: at least 25 exercises, bilingual, Socratic, with good moves and guided lines", () => {
  const tr = col.tracks.find(t => t.id === "openings");
  const tp = tr.topics.find(t => t.id === "colle");
  assert.ok(tp, "topic colle exists");
  assert.equal(tp.title.en, "Colle System");
  assert.equal(tp.title.de, "Colle-System");
  const list = col.puzzles.filter(p => p.track === "openings" && p.topic === "colle");
  assert.ok(list.length >= 25, `at least 25 Colle exercises (${list.length})`);
  [1, 2, 3].forEach(lv => assert.ok(list.some(p => p.level === lv), `Colle level ${lv}`));
  list.forEach(p => {
    ["title", "task", "explanation", "takeaway"].forEach(k => assert.ok(p[k] && p[k].en && p[k].de, `${p.id}: ${k} EN/DE`));
    assert.ok((p.questions || []).length >= 1 && (p.hints || []).length >= 1, `${p.id}: questions and hints`);
  });
  assert.ok(list.filter(p => (p.answer.goodMoves || []).length && p.answer.whyBest).length >= 3, "good moves with a why-question");
  assert.ok(list.filter(p => p.prompts).length >= 2, "guided sequences");
  // the other openings keep their exercises
  const others = { italian: 7, "queens-gambit": 10, sicilian: 8, "french-caro": 8, london: 5, flexibility: 14 };
  // (the Learning Path stage of 21.12.2026 and phase 4 added exercises, marked "since": the old ones all remain)
  Object.entries(others).forEach(([t, n]) => assert.ok(col.puzzles.filter(p => p.track === "openings" && p.topic === t && !p.id.startsWith("lp-") && !p.since && !p.final).length === n, `${t} unchanged`));
});

test("Grand Prix Attack: at least 20 exercises, mostly for White, bilingual, Socratic, all levels", () => {
  const tr = col.tracks.find(t => t.id === "openings");
  const tp = tr.topics.find(t => t.id === "grand-prix");
  assert.ok(tp, "topic grand-prix exists");
  assert.equal(tp.title.en, "Grand Prix Attack");
  assert.equal(tp.title.de, "Grand-Prix-Angriff");
  const list = col.puzzles.filter(p => p.track === "openings" && p.topic === "grand-prix");
  assert.ok(list.length >= 20, `at least 20 Grand Prix exercises (${list.length})`);
  [1, 2, 3].forEach(lv => assert.ok(list.filter(p => p.level === lv).length >= 3, `Grand Prix level ${lv} has at least 3 exercises`));
  const white = list.filter(p => (p.line || []).length % 2 === 0).length;
  assert.ok(white >= Math.ceil(list.length * 0.8), `mostly played by White (${white}/${list.length})`);
  list.forEach(p => {
    ["title", "task", "explanation", "takeaway"].forEach(k => assert.ok(p[k] && p[k].en && p[k].de && p[k].en !== p[k].de, `${p.id}: ${k} EN/DE`));
    assert.equal(p.opening.en, "Grand Prix Attack");
    assert.equal(p.opening.de, "Grand-Prix-Angriff");
    assert.ok((p.questions || []).length >= 1 && (p.hints || []).length >= 1, `${p.id}: questions and hints`);
  });
  const types = new Set(list.map(p => p.answer.type + (p.answer.explore ? "-explore" : "")));
  ["move", "choice", "choice-explore", "squares"].forEach(t => assert.ok(types.has(t), `answer type ${t} used`));
  assert.ok(list.filter(p => (p.answer.goodMoves || []).length && p.answer.whyBest).length >= 3, "good moves with a why-question");
  assert.ok(list.some(p => p.prompts && p.answer.lines[0].length >= 3), "guided sequence");
  const others = { italian: 7, "queens-gambit": 10, sicilian: 8, "french-caro": 8, london: 5, colle: 25, flexibility: 14 };
  // (the Learning Path stage of 21.12.2026 and phase 4 added exercises, marked "since": the old ones all remain)
  Object.entries(others).forEach(([t, n]) => assert.ok(col.puzzles.filter(p => p.track === "openings" && p.topic === t && !p.id.startsWith("lp-") && !p.since && !p.final).length === n, `${t} unchanged`));
});

/* Language revision of 27.12.2026 (tools/puzzle-gen/content/c_lang*.py) */
function allTexts(o, out) {
  if (Array.isArray(o)) o.forEach(v => allTexts(v, out));
  else if (o && typeof o === "object") {
    if (typeof o.en === "string" && typeof o.de === "string") out.push(o);
    else Object.values(o).forEach(v => allTexts(v, out));
  }
  return out;
}

test("no text made by a formula: every explanation speaks about its own position", () => {
  const formula = /about \d+ points|etwa \d+ Punkte|Squares controlled|Kontrollierte Felder|Engine line|Motorvariante|a natural-looking move|^The solution:|likely continuation|every move forces the reply|which deals with the threat|takes over the initiative|not the real danger/;
  const seen = new Map();
  col.puzzles.forEach(p => {
    allTexts(p, []).forEach(t => ["en", "de"].forEach(l => assert.ok(!formula.test(t[l]), `${p.id}: ${t[l]}`)));
    assert.ok(!seen.has(p.explanation.en), `${p.id} has the same explanation as ${seen.get(p.explanation.en)}`);
    seen.set(p.explanation.en, p.id);
  });
});

test("Easy exercises: short sentences", () => {
  col.puzzles.filter(p => p.level === 1).forEach(p => allTexts([p.task, p.explanation, p.takeaway, p.hints], []).forEach(t => ["en", "de"].forEach(l => {
    t[l].replace(/\.\.\./g, "").split(/[.!?:]\s+/).forEach(s => assert.ok(s.split(/\s+/).length <= 24, `${p.id}: ${s}`));
  })));
});
