/* QGZ Chess Puzzles: exercise logic and validation (no DOM code).
   Shared by the public page (js/puzzles/app.js), the offline editor
   (tools/puzzle-editor.html) and the build check (tools/validate_puzzles.js).
   Needs window.Chess / globalThis.Chess (js/vendor/chess.js, rules only, no engine).

   Data format: see PUZZLES.md. In short, every exercise has
   - a position: "fen", or "line" (moves from the start position, for openings),
   - texts in English and German: title, task, questions (Socratic, asked
     before the hints), hints (with highlighted squares and arrows),
     explanation and takeaway,
   - an answer of one type:
       move     play the move(s); several lines can be right, "*" = any reply
       choice   pick an answer (several can be right; options may show a move)
       squares  tap the right square(s) */
(function (root) {
  "use strict";
  var Chess = root.Chess;
  var SQ_RE = /^[a-h][1-8]$/;
  var UCI_RE = /^[a-h][1-8][a-h][1-8][qrbn]?$/;
  var ID_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;
  var START_FEN = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
  var LANGS = ["en", "de"];

  function text(obj, lang) {
    if (!obj) return "";
    if (typeof obj === "string") return obj;
    return obj[lang] || obj.en || "";
  }
  function uciOf(m) { return m.from + m.to + (m.promotion || ""); }
  function play(chess, uci) {
    try { return chess.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] || "q" }); }
    catch (e) { return null; }       // chess.js 1.x throws on illegal moves
  }
  function legalUci(chess) { return chess.moves({ verbose: true }).map(uciOf); }

  /* Position of an exercise: its FEN, or the position after its opening line. */
  function positionOf(p) {
    if (p.line && p.line.length) {
      var c = new Chess();
      for (var i = 0; i < p.line.length; i++) {
        if (!play(c, p.line[i])) throw new Error("illegal move in line: " + p.line[i]);
      }
      return c.fen();
    }
    return p.fen;
  }
  /* SAN of the opening line, e.g. "1.e4 e5 2.Nf3 Nc6" */
  function lineSan(p) {
    if (!p.line || !p.line.length) return "";
    var c = new Chess(), out = [];
    p.line.forEach(function (u, i) {
      var m = play(c, u);
      out.push((i % 2 === 0 ? (i / 2 + 1) + "." : "") + (m ? m.san : u));
    });
    return out.join(" ");
  }
  function san(fen, uci) {
    var c = new Chess(fen), m = play(c, uci);
    return m ? m.san : uci;
  }

  /* ---------------- Game state ---------------- */
  function start(p) {
    var fen = positionOf(p);
    var c = new Chess(fen);
    return {
      puzzle: p, chess: c, startFen: fen, player: c.turn(),
      ply: 0, lines: ((p.answer && p.answer.lines) || []).slice(),
      done: false, mistakes: 0, found: [], picked: [], log: []
    };
  }
  function fen(s) { return s.chess.fen(); }
  function lastMove(s) { return s.log.length ? s.log[s.log.length - 1].uci : null; }
  function inCheckSquare(s) {
    if (!s.chess.inCheck()) return null;
    var turn = s.chess.turn(), b = s.chess.board();
    for (var r = 0; r < 8; r++) for (var f = 0; f < 8; f++) {
      var x = b[r][f];
      if (x && x.type === "k" && x.color === turn) return "abcdefgh"[f] + (8 - r);
    }
    return null;
  }

  /* Squares the player's piece on `from` may move to. */
  function targets(s, from) {
    if (s.done || s.puzzle.answer.type !== "move") return [];
    var pc = s.chess.get(from);
    if (!pc || pc.color !== s.player || s.chess.turn() !== s.player) return [];
    var seen = {};
    return s.chess.moves({ square: from, verbose: true }).map(function (m) { return m.to; })
      .filter(function (t) { return seen[t] ? false : (seen[t] = true); });
  }
  function isPromotion(s, from, to) {
    var pc = s.chess.get(from);
    return !!pc && pc.type === "p" && (to[1] === "8" || to[1] === "1");
  }

  function matches(token, uci) { return token === "*" || token === uci || (token.length === 4 && uci.length === 5 && uci.slice(0, 4) === token && uci[4] === "q"); }

  /* Player move. Returns
     {ok:true, san, reply:{uci,san}|null, done, mate}  or
     {ok:false, reason:"illegal"|"wrong", note:{en,de}|null} */
  function tryMove(s, uci) {
    if (s.done || s.chess.turn() !== s.player) return { ok: false, reason: "illegal" };
    var a = s.puzzle.answer;
    var probe = new Chess(s.chess.fen());
    var m = play(probe, uci);
    if (!m) return { ok: false, reason: "illegal" };
    uci = uciOf(m);
    var ply = s.ply;
    var keep = s.lines.filter(function (l) { return l[ply] && matches(l[ply], uci); });
    var anyMate = a.mate && probe.isCheckmate();
    if (!keep.length && !anyMate && ply === 0) {
      var good = (a.goodMoves || []).filter(function (g) { return g.move === uci || g.move === uci.slice(0, 4); })[0];
      if (good) {
        // a valid move that is not the aim of the exercise: "acceptable" ones are not counted,
        // the others (the default) count as suboptimal (less than a first-try answer, not an error)
        s.goodTried = (s.goodTried || 0) + 1;
        if (good.kind !== "acceptable") s.subopt = (s.subopt || 0) + 1;
        return { ok: false, reason: "good", note: good.text };
      }
    }
    if (!keep.length && !anyMate) {
      s.mistakes++;
      var note = ply === 0 && s.puzzle.feedback ? s.puzzle.feedback[uci] || s.puzzle.feedback[uci.slice(0, 4)] : null;
      return { ok: false, reason: "wrong", note: note || null };
    }
    play(s.chess, uci);
    s.log.push({ uci: uci, san: m.san, by: "player" });
    s.ply++;
    if (anyMate && !keep.length) keep = [s.lines[0]];
    s.lines = keep;
    var finished = probe.isCheckmate() || keep.every(function (l) { return l.length <= s.ply; });
    var res = { ok: true, san: m.san, uci: uci, reply: null, done: false, mate: probe.isCheckmate() };
    if (!finished) {
      var reply = chooseReply(s);
      if (reply) {
        var rm = play(s.chess, reply);
        s.log.push({ uci: reply, san: rm.san, by: "reply" });
        s.lines = s.lines.filter(function (l) { return matches(l[s.ply], reply); });
        s.ply++;
        res.reply = { uci: reply, san: rm.san };
      }
      finished = !s.lines.length || s.lines.every(function (l) { return l.length <= s.ply; }) || s.chess.isGameOver();
    }
    if (finished) { s.done = true; res.done = true; }
    return res;
  }
  /* Opponent reply: the move written in the line; for "*" any legal move
     (every reply was checked by the validator). */
  function chooseReply(s) {
    var fixed = null, any = false;
    s.lines.forEach(function (l) {
      var t = l[s.ply];
      if (!t) return;
      if (t === "*") any = true; else if (!fixed) fixed = t;
    });
    if (fixed) return fixed;
    if (any) {
      var all = legalUci(s.chess);
      return all.length ? all[Math.floor(Math.random() * all.length)] : null;
    }
    return null;
  }
  /* Next correct move of the first remaining line (for "show the move"). */
  function nextSolutionMove(s) {
    if (s.done || s.puzzle.answer.type !== "move") return null;
    var l = s.lines[0];
    return l && l[s.ply] && l[s.ply] !== "*" ? l[s.ply] : null;
  }

  /* choice: returns {ok, option, done, result}.
     Normal choice: the first right option solves it.
     "explore" choice: the learner does not know how many options are right.
       result "good"  right option, maybe more to find (not done)
              "all"   every right option found (there were several)
              "wrong" wrong option, keep looking
              "onlyWas" wrong option after finding the only right one (done) */
  function okIds(s) { return (s.puzzle.answer.options || []).filter(function (o) { return o.ok; }).map(function (o) { return o.id; }); }
  function foundOk(s) { var ok = okIds(s); return s.picked.filter(function (id) { return ok.indexOf(id) > -1; }); }
  function choose(s, id) {
    var a = s.puzzle.answer, opts = a.options || [];
    var o = null;
    for (var i = 0; i < opts.length; i++) if (opts[i].id === id) o = opts[i];
    if (!o || s.done || s.picked.indexOf(id) > -1) return { ok: false, option: o, result: "none" };
    s.picked.push(id);
    if (!a.explore) {
      if (o.ok) s.done = true; else s.mistakes++;
      return { ok: !!o.ok, option: o, done: s.done, result: o.ok ? "all" : "wrong" };
    }
    var all = okIds(s).length, found = foundOk(s).length;
    if (o.ok) {
      if (all > 1 && found === all) { s.done = true; return { ok: true, option: o, done: true, result: "all" }; }
      return { ok: true, option: o, done: false, result: "good" };
    }
    s.mistakes++;
    if (found && found === all) { s.done = true; return { ok: false, option: o, done: true, result: "onlyWas" }; }
    return { ok: false, option: o, done: false, result: "wrong" };
  }
  /* explore choice, "Only this one": {ok, done, result: "only"|"more"|"none"} */
  function confirmOnly(s) {
    if (s.done) return { ok: false, result: "none" };
    var all = okIds(s).length, found = foundOk(s).length;
    if (!found) return { ok: false, result: "none" };
    if (found === all) { s.done = true; return { ok: true, done: true, result: "only" }; }
    s.mistakes++;
    return { ok: false, done: false, result: "more" };
  }
  function foundCount(s) { return foundOk(s).length; }

  /* squares: returns {ok, done, repeat} */
  function tap(s, sq) {
    var a = s.puzzle.answer;
    if (s.done) return { ok: false };
    if (a.squares.indexOf(sq) < 0) { s.mistakes++; return { ok: false, done: false }; }
    if (s.found.indexOf(sq) > -1) return { ok: true, repeat: true, done: false };
    s.found.push(sq);
    if (a.mode === "one" || s.found.length === a.squares.length) s.done = true;
    return { ok: true, done: s.done };
  }

  /* ---------------- Validation ---------------- */
  function needText(obj, where, errs, optional) {
    if (obj == null) { if (!optional) errs.push(where + ": text missing"); return; }
    LANGS.forEach(function (l) {
      if (!obj[l] || !String(obj[l]).trim()) errs.push(where + ": " + (l === "en" ? "English" : "German") + " text missing");
    });
  }

  /* Walks a solution line from `chess`; "*" expands every legal reply. */
  function walkLine(chess, line, i, mate, where, errs, budget) {
    if (budget.n-- < 0) { errs.push(where + ": too many branches to check (use fewer \"*\")"); return; }
    if (errs.length > 40) return;
    if (i === line.length) {
      if (mate && !chess.isCheckmate()) errs.push(where + ": does not end in checkmate");
      return;
    }
    var tok = line[i];
    var playerTurn = i % 2 === 0;
    if (tok === "*") {
      if (playerTurn) { errs.push(where + ": \"*\" only for the opponent's replies"); return; }
      var all = legalUci(chess);
      if (!all.length) { errs.push(where + ": no legal reply at move " + (i + 1)); return; }
      all.forEach(function (u) { play(chess, u); walkLine(chess, line, i + 1, mate, where, errs, budget); chess.undo(); });
      return;
    }
    if (!UCI_RE.test(tok)) { errs.push(where + ": \"" + tok + "\" is not a move like e2e4"); return; }
    if (!play(chess, tok)) { errs.push(where + ": move " + (i + 1) + " (" + tok + ") is illegal in " + chess.fen()); return; }
    if (chess.isGameOver() && i < line.length - 1) errs.push(where + ": game is over before the line ends");
    walkLine(chess, line, i + 1, mate, where, errs, budget);
    chess.undo();
  }

  function validatePuzzle(p, col) {
    var errs = [], id = p && p.id ? p.id : "(no id)";
    function E(msg) { errs.push(id + ": " + msg); }
    if (!p.id || !ID_RE.test(p.id)) E("id must be lowercase letters, digits and hyphens");
    var track = (col.tracks || []).filter(function (t) { return t.id === p.track; })[0];
    if (!track) E("unknown track \"" + p.track + "\"");
    else if (!(track.topics || []).some(function (t) { return t.id === p.topic; })) E("unknown topic \"" + p.topic + "\" for track " + p.track);
    if ([1, 2, 3, 4].indexOf(p.level) < 0) E("level must be 1, 2, 3 or 4 (4 = Extra Hard)");
    if (p.activity && ACTIVITIES.indexOf(p.activity) < 0) E("unknown activity " + p.activity);
    if (p.skill && SKILLS.indexOf(p.skill) < 0) E("unknown skill " + p.skill);
    if (p.compare) {
      try { new Chess(p.compare.fen); } catch (ex) { E("compare: bad position"); }
      needText(p.compare.label, "compare label", errs);
    }
    if (p.game && (!p.game.white || !p.game.black || !p.game.year)) E("game needs white, black and year");
    var e2 = [];
    needText(p.title, "title", e2);
    needText(p.task, "task", e2);
    needText(p.explanation, "explanation", e2);
    needText(p.takeaway, "takeaway", e2, true);
    needText(p.opening, "opening", e2, true);
    (p.questions || []).forEach(function (q, i) { needText(q.q, "question " + (i + 1), e2); needText(q.a, "answer to question " + (i + 1), e2, true); });
    (p.hints || []).forEach(function (h, i) {
      needText(h.text, "hint " + (i + 1), e2);
      (h.squares || []).forEach(function (s) { if (!SQ_RE.test(s)) e2.push("hint " + (i + 1) + ": bad square " + s); });
      (h.arrows || []).forEach(function (s) { if (!UCI_RE.test(s)) e2.push("hint " + (i + 1) + ": bad arrow " + s); });
    });
    (p.arrows || []).forEach(function (s) { if (!UCI_RE.test(s)) e2.push("bad arrow " + s); });
    if (!(p.hints || []).length && !(p.questions || []).length) e2.push("needs at least one question or hint");
    e2.forEach(E);

    if (!!p.fen === !!(p.line && p.line.length)) { E("give either fen or line"); return errs; }
    var startFen;
    try {
      startFen = positionOf(p);
      var v = new Chess(startFen);     // throws on an invalid FEN (both kings, etc.)
      if (v.isGameOver()) E("the game is already over in this position");
    } catch (ex) { E("position: " + ex.message); return errs; }

    if (p.continuation) {
      var cc = new Chess(startFen);
      p.continuation.forEach(function (u, i) { if (!play(cc, u)) E("continuation move " + (i + 1) + " (" + u + ") is illegal"); });
    }
    var a = p.answer;
    if (!a || ["move", "choice", "squares"].indexOf(a.type) < 0) { E("answer.type must be move, choice or squares"); return errs; }
    if (a.type === "move") {
      if (!a.lines || !a.lines.length) E("needs at least one solution line");
      (a.lines || []).forEach(function (l, i) {
        var where = id + ": line " + (i + 1);
        if (!l.length || l.length % 2 === 0) { errs.push(where + ": must start and end with the player's move"); return; }
        walkLine(new Chess(startFen), l, 0, !!a.mate, where, errs, { n: 4000 });
      });
      var firsts = (a.lines || []).map(function (l) { return l[0]; });
      if (p.feedback) Object.keys(p.feedback).forEach(function (u) {
        var c = new Chess(startFen);
        if (!play(c, u)) E("feedback for an illegal move " + u);
        else if (firsts.indexOf(u) > -1) E("feedback given for a correct move " + u);
        needText(p.feedback[u], "feedback " + u, errs);
      });
      (a.goodMoves || []).forEach(function (g, i) {
        var c = new Chess(startFen);
        if (!g.move || !play(c, g.move)) E("good move " + (i + 1) + " (" + g.move + ") is illegal");
        else if (firsts.indexOf(g.move) > -1) E("good move " + g.move + " is also a solution");
        if (p.feedback && p.feedback[g.move]) E("good move " + g.move + " also has wrong-move feedback");
        needText(g.text, "good move " + (i + 1), errs);
      });
      if (a.whyBest) {
        needText(a.whyBest.q, "whyBest question", errs);
        var wo = a.whyBest.options || [];
        if (wo.length < 2) E("whyBest needs at least two options");
        if (!wo.some(function (o) { return o.ok; })) E("whyBest has no correct option");
        wo.forEach(function (o, i) { needText(o.label, "whyBest option " + (i + 1), errs); needText(o.why, "whyBest option " + (i + 1) + " (why)", errs, true); });
      }
      if (p.prompts) {
        var mineP = a.lines[0] ? Math.ceil(a.lines[0].length / 2) : 0;
        if (p.prompts.length > mineP - 1) E("more prompts than opponent replies in line 1");
        p.prompts.forEach(function (st, i) { needText(st, "prompt " + (i + 1), errs); });
      }
      if (p.steps) {
        var mine = a.lines[0] ? Math.ceil(a.lines[0].length / 2) : 0;
        if (p.steps.length > mine) E("more step comments than player moves in line 1");
        p.steps.forEach(function (st, i) { needText(st, "step " + (i + 1), errs); });
      }
    } else if (a.type === "choice") {
      var opts = a.options || [], ids = {};
      if (opts.length < 2) E("needs at least two options");
      if (!opts.some(function (o) { return o.ok; })) E("no option is marked correct");
      opts.forEach(function (o, i) {
        if (!o.id || ids[o.id]) E("option " + (i + 1) + ": missing or repeated id");
        ids[o.id] = 1;
        needText(o.label, "option " + (i + 1), errs);
        needText(o.why, "option " + (i + 1) + " (why)", errs, true);
        if (o.move && !play(new Chess(startFen), o.move)) E("option " + (i + 1) + ": move " + o.move + " is illegal");
      });
    } else {
      if (["all", "one"].indexOf(a.mode) < 0) E("answer.mode must be all or one");
      if (!a.squares || !a.squares.length) E("needs answer squares");
      (a.squares || []).forEach(function (s) { if (!SQ_RE.test(s)) E("bad answer square " + s); });
      if (a.mode === "one" && a.squares && a.squares.length !== 1) E("mode one needs exactly one square");
    }
    return errs;
  }

  /* Learning Path activities and skills (optional fields of an exercise) */
  var ACTIVITIES = ["assessment", "candidates", "plan", "mistake", "opponent", "prophylaxis", "play", "compare", "game"];
  var SKILLS = ["positional", "tactical", "strategic", "defensive", "opening", "endgame"];
  /* The game went on like this (UCI from the start position of the exercise): SAN list */
  function continuationSan(p) {
    if (!p.continuation || !p.continuation.length) return [];
    var c = new Chess(positionOf(p)), out = [];
    p.continuation.forEach(function (u) {
      var n = c.moveNumber(), w = c.turn() === "w";
      var m = play(c, u);
      if (m) out.push({ uci: u, san: (w ? n + ". " : (out.length ? "" : n + "... ")) + m.san });
    });
    return out;
  }

  function validateCollection(col) {
    var errs = [];
    if (!col || col.version !== 2) return ["puzzles.json must have \"version\": 2"];
    if (!col.tracks || !col.tracks.length) errs.push("no tracks");
    (col.tracks || []).forEach(function (t) {
      if (!t.id || !ID_RE.test(t.id)) errs.push("track with a bad id");
      needText(t.title, "track " + t.id + " title", errs);
      needText(t.intro, "track " + t.id + " intro", errs);
      (t.topics || []).forEach(function (tp) { needText(tp.title, "topic " + tp.id + " title", errs); });
    });
    var seen = {};
    (col.puzzles || []).forEach(function (p) {
      if (seen[p.id]) errs.push(p.id + ": id used twice");
      seen[p.id] = 1;
      errs = errs.concat(validatePuzzle(p, col));
    });
    return errs;
  }

  root.QGZPuzzle = {
    START_FEN: START_FEN, text: text, positionOf: positionOf, lineSan: lineSan, san: san,
    start: start, fen: fen, lastMove: lastMove, inCheckSquare: inCheckSquare, targets: targets,
    isPromotion: isPromotion, tryMove: tryMove, nextSolutionMove: nextSolutionMove,
    choose: choose, confirmOnly: confirmOnly, continuationSan: continuationSan, ACTIVITIES: ACTIVITIES, SKILLS: SKILLS, foundCount: foundCount, tap: tap, validatePuzzle: validatePuzzle, validateCollection: validateCollection
  };
})(typeof window !== "undefined" ? window : globalThis);
