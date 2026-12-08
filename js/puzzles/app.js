/* QGZ Chess Puzzles: the puzzle page (/en/puzzles/, /aufgaben/).
   Three learning paths (tracks) with topics, exercises taught the Socratic
   way (questions first, then hints, then the solution) and a class mode for
   group lessons on a projector.

   Needs: js/vendor/chess.js, js/puzzles/pieces.js, js/puzzles/board.js,
   js/puzzles/core.js. Mounts on [data-pz-app]; the editor mounts it too:
   QGZPuzzles.mount(el, {lang, collection, only: puzzleId, embedded: true}).

   Links: ?p=<puzzle id> opens an exercise, ?track=<id> a path,
   &class=1 starts class mode. No cookies, no browser storage. */
(function (root) {
  "use strict";
  var P = root.QGZPuzzle;
  var KEYS = "Q A H M S R F B L O";

  var UI = {
    en: {
      white: "White to move", black: "Black to move", all: "All", level: "Level",
      levels: ["Easy", "Medium", "Hard"], of: "of", prev: "Previous", next: "Next exercise",
      question: "Ask me a question", questionN: "Question {n} of {t}", hint: "Hint", hintN: "Hint {n} of {t}",
      solution: "Show the solution", again: "Start again", answer: "Answer", think: "Think first",
      wrong: "Not this one. Look again.", illegal: "That move is not possible here.",
      wrongSq: "Not this square.", foundSq: "Yes! {n} left.", solved: "Solved!",
      solvedFirst: "Solved at the first try!", shown: "Here is the solution.", yourTurn: "Your turn again.",
      reply: "Reply", takeaway: "Remember", moves: "Moves", line: "How we got here",
      replay: "Replay the moves", classMode: "Class mode", exit: "Exit", flip: "Flip board",
      boardOnly: "Board only", showText: "Show text", move: "Next move", explain: "Explanation",
      fullscreen: "Full screen", keys: "Keys", empty: "No exercises match this choice.",
      loading: "Loading exercises…", error: "The exercises could not be loaded. Please reload the page.",
      good: "Good move! Is this the only good option, or is there another one?", onlyThis: "Only this one",
      onlyRight: "Right! This time there was only one good move.", allFound: "Well done: you found all the good moves!",
      moreLeft: "Not quite: there is another good move. Look again.", onlyWas: "The move you found was the only good one.",
      alsoRight: "Also right", stuck: "Stuck? Ask for a question or a hint.", opening: "Opening",
      exercise: "Exercise", pick: "Choose an exercise", count: "{n} exercises", boardInput: "Moves on the board",
      on: "on", off: "off"
    },
    de: {
      white: "Weiss am Zug", black: "Schwarz am Zug", all: "Alle", level: "Stufe",
      levels: ["Leicht", "Mittel", "Schwer"], of: "von", prev: "Zurück", next: "Nächste Aufgabe",
      question: "Stell mir eine Frage", questionN: "Frage {n} von {t}", hint: "Tipp", hintN: "Tipp {n} von {t}",
      solution: "Lösung zeigen", again: "Neu beginnen", answer: "Antwort", think: "Zuerst denken",
      wrong: "Nicht dieser. Schau noch einmal.", illegal: "Dieser Zug ist hier nicht möglich.",
      wrongSq: "Nicht dieses Feld.", foundSq: "Ja! Noch {n}.", solved: "Gelöst!",
      solvedFirst: "Beim ersten Versuch gelöst!", shown: "Hier ist die Lösung.", yourTurn: "Du bist wieder am Zug.",
      reply: "Antwort", takeaway: "Merke", moves: "Züge", line: "So kam es zu dieser Stellung",
      replay: "Züge nachspielen", classMode: "Klassenmodus", exit: "Beenden", flip: "Brett drehen",
      boardOnly: "Nur Brett", showText: "Text zeigen", move: "Nächster Zug", explain: "Erklärung",
      fullscreen: "Vollbild", keys: "Tasten", empty: "Keine Aufgaben für diese Auswahl.",
      loading: "Aufgaben werden geladen…", error: "Die Aufgaben konnten nicht geladen werden. Bitte lade die Seite neu.",
      good: "Guter Zug! Ist das die einzige gute Möglichkeit, oder gibt es noch eine?", onlyThis: "Nur dieser Zug",
      onlyRight: "Richtig! Diesmal gab es nur einen guten Zug.", allFound: "Gut gemacht: Du hast alle guten Züge gefunden!",
      moreLeft: "Nicht ganz: Es gibt noch einen guten Zug. Schau noch einmal.", onlyWas: "Dein gefundener Zug war der einzige gute.",
      alsoRight: "Auch richtig", stuck: "Kommst du nicht weiter? Frag nach einer Frage oder einem Tipp.", opening: "Eröffnung",
      exercise: "Aufgabe", pick: "Aufgabe wählen", count: "{n} Aufgaben", boardInput: "Züge auf dem Brett",
      on: "an", off: "aus"
    }
  };
  var SAN_DE = { N: "S", B: "L", R: "T", Q: "D", K: "K" };

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function fmt(s, o) { return s.replace(/\{(\w+)\}/g, function (_, k) { return o[k]; }); }

  function App(host, opts) {
    this.host = host;
    this.opts = opts || {};
    this.lang = this.opts.lang || (document.documentElement.lang || "en").slice(0, 2);
    if (!UI[this.lang]) this.lang = "en";
    this.t = UI[this.lang];
    this.filter = { track: null, topic: "all", level: 0 };
    this.solvedIds = {};
    this.classMode = false;
    this.textOff = false;
    this.boardInput = true;
    this.timers = [];
  }

  App.prototype.tx = function (o) { return P.text(o, this.lang); };
  App.prototype.san = function (s) { return this.lang === "de" ? s.replace(/[NBRQK]/g, function (c) { return SAN_DE[c]; }) : s; };

  /* ---------------- Loading ---------------- */
  App.prototype.start = function () {
    var self = this;
    if (this.opts.collection) return this.init(this.opts.collection);
    this.host.innerHTML = '<p class="pz-empty">' + esc(this.t.loading) + "</p>";
    fetch(this.opts.url || "/data/puzzles.json", { cache: "no-cache" })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (col) { self.init(col); })
      .catch(function () { self.host.innerHTML = '<p class="pz-empty">' + esc(self.t.error) + "</p>"; });
  };

  App.prototype.init = function (col) {
    this.col = col;
    this.tracks = col.tracks;
    var q = new URLSearchParams(root.location.search);
    var want = this.opts.only || q.get("p");
    var first = want && col.puzzles.filter(function (p) { return p.id === want; })[0];
    var tr = first ? first.track : q.get("track");
    if (!this.tracks.some(function (t) { return t.id === tr; })) tr = this.tracks[0].id;
    this.filter.track = tr;
    this.build();
    this.applyFilter(first ? first.id : null);
    if (q.get("class") === "1" && !this.opts.embedded) this.enterClass();
  };

  /* ---------------- Layout ---------------- */
  App.prototype.build = function () {
    var self = this, t = this.t;
    this.host.innerHTML = "";
    this.root = el("div", "pz" + (this.opts.embedded ? " pz--embedded" : ""));
    this.host.appendChild(this.root);

    if (!this.opts.embedded) {
      this.trackNav = el("div", "pz-tracks");
      this.trackNav.setAttribute("role", "tablist");
      this.tracks.forEach(function (tr) {
        var n = self.col.puzzles.filter(function (p) { return p.track === tr.id; }).length;
        var b = el("button", "pz-track",
          '<span class="pz-track__title">' + esc(self.tx(tr.title)) + "</span>" +
          '<span class="pz-track__intro">' + esc(self.tx(tr.intro)) + "</span>" +
          '<span class="pz-track__n">' + esc(fmt(t.count, { n: n })) + "</span>");
        b.type = "button"; b.dataset.track = tr.id; b.setAttribute("role", "tab");
        b.addEventListener("click", function () { self.filter.track = tr.id; self.filter.topic = "all"; self.applyFilter(); });
        self.trackNav.appendChild(b);
      });
      this.root.appendChild(this.trackNav);

      var bar = el("div", "pz-filters");
      this.topicBar = el("div", "pz-topics");
      this.levelBar = el("div", "pz-levels");
      this.levelBar.innerHTML = '<span class="pz-levels__label">' + esc(t.level) + "</span>";
      [0, 1, 2, 3].forEach(function (lv) {
        var b = el("button", "pz-chip pz-chip--sm", lv ? '<span class="pz-stars" aria-hidden="true">' + "★★★".slice(0, lv) + "</span> " + esc(t.levels[lv - 1]) : esc(t.all));
        b.type = "button"; b.dataset.level = lv;
        b.addEventListener("click", function () { self.filter.level = lv; self.applyFilter(); });
        self.levelBar.appendChild(b);
      });
      var cb = el("button", "btn btn--ghost pz-classbtn", esc(t.classMode));
      cb.type = "button";
      cb.addEventListener("click", function () { self.enterClass(); });
      var row = el("div", "pz-filterrow");
      row.appendChild(this.levelBar); row.appendChild(cb);
      bar.appendChild(this.topicBar); bar.appendChild(row);
      this.root.appendChild(bar);
    }

    // Class mode top bar (hidden on the normal page)
    this.classBar = el("div", "pz-classbar");
    this.classBar.innerHTML =
      '<span class="pz-classbar__brand">QGZ · ' + esc(t.classMode) + "</span>" +
      '<label class="pz-visually-hidden" for="pz-select">' + esc(t.pick) + "</label>" +
      '<select id="pz-select" class="pz-select" data-pz-select></select>' +
      '<span class="pz-classbar__n" data-pz-n></span>' +
      '<span class="pz-classbar__gap"></span>' +
      '<button type="button" class="btn btn--ghost btn--sm" data-pz-input></button>' +
      '<button type="button" class="btn btn--ghost btn--sm" data-pz-full>' + esc(t.fullscreen) + "</button>" +
      '<button type="button" class="btn btn--primary btn--sm" data-pz-exit>' + esc(t.exit) + " (Esc)</button>";
    this.root.appendChild(this.classBar);
    this.select = this.classBar.querySelector("[data-pz-select]");
    this.select.addEventListener("change", function () { self.go("select"); });
    this.classBar.querySelector("[data-pz-exit]").addEventListener("click", function () { self.exitClass(); });
    this.classBar.querySelector("[data-pz-full]").addEventListener("click", function () { self.fullscreen(); });
    this.inputBtn = this.classBar.querySelector("[data-pz-input]");
    this.inputBtn.addEventListener("click", function () { self.boardInput = !self.boardInput; self.renderInputBtn(); });
    this.renderInputBtn();

    var main = el("div", "pz-main");
    this.main = main;
    var wrap = el("div", "pz-board-wrap");
    this.boardEl = el("div", "pz-board");
    wrap.appendChild(this.boardEl);
    this.boardBar = el("div", "pz-boardbar");
    wrap.appendChild(this.boardBar);
    main.appendChild(wrap);

    this.actions = el("div", "pz-actions");
    main.appendChild(this.actions);

    this.panel = el("section", "pz-panel");
    this.panel.setAttribute("aria-live", "polite");
    main.appendChild(this.panel);
    this.root.appendChild(main);

    this.board = new root.QGZBoard(this.boardEl, {
      lang: this.lang, label: this.lang === "de" ? "Schachbrett" : "Chessboard",
      onSquare: function (sq) { self.onSquare(sq); },
      onDrop: function (a, b) { self.onDrop(a, b); },
      canDrag: function (sq) { return self.canMoveFrom(sq); },
      onDragStart: function (sq) { self.selectSq(sq); }
    });

    if (!this.opts.embedded) {
      this.keyHandler = function (e) { self.onKey(e); };
      document.addEventListener("keydown", this.keyHandler);
    }
  };

  App.prototype.renderInputBtn = function () {
    this.inputBtn.textContent = this.t.boardInput + ": " + (this.boardInput ? this.t.on : this.t.off);
    this.inputBtn.setAttribute("aria-pressed", this.boardInput ? "true" : "false");
  };

  /* ---------------- Filtering and navigation ---------------- */
  App.prototype.applyFilter = function (wantId) {
    var self = this, f = this.filter;
    var tr = this.tracks.filter(function (x) { return x.id === f.track; })[0];
    if (this.trackNav) {
      [].forEach.call(this.trackNav.children, function (b) { b.setAttribute("aria-selected", b.dataset.track === f.track ? "true" : "false"); });
      this.topicBar.innerHTML = "";
      [{ id: "all", title: null }].concat(tr.topics).forEach(function (tp) {
        var n = self.col.puzzles.filter(function (p) { return p.track === tr.id && (tp.id === "all" || p.topic === tp.id); }).length;
        if (!n) return;
        var b = el("button", "pz-chip", esc(tp.title ? self.tx(tp.title) : self.t.all) + ' <span class="pz-chip__n">' + n + "</span>");
        b.type = "button";
        b.setAttribute("aria-pressed", f.topic === tp.id ? "true" : "false");
        b.addEventListener("click", function () { self.filter.topic = tp.id; self.applyFilter(); });
        self.topicBar.appendChild(b);
      });
      [].forEach.call(this.levelBar.querySelectorAll("[data-level]"), function (b) { b.setAttribute("aria-pressed", +b.dataset.level === f.level ? "true" : "false"); });
    }
    var all = this.col.puzzles;
    if (this.opts.only) this.list = all.filter(function (p) { return p.id === self.opts.only; });
    else this.list = all.filter(function (p) {
      return p.track === f.track && (f.topic === "all" || p.topic === f.topic) && (!f.level || p.level === f.level);
    });
    this.fillSelect();
    if (!this.list.length) {
      this.panel.innerHTML = '<p class="pz-empty">' + esc(this.t.empty) + "</p>";
      this.actions.innerHTML = ""; this.boardBar.innerHTML = "";
      return;
    }
    var idx = 0;
    if (wantId) this.list.forEach(function (p, i) { if (p.id === wantId) idx = i; });
    this.go(idx, !wantId);
  };

  App.prototype.fillSelect = function () {
    var self = this;
    this.select.innerHTML = "";
    // In class mode the teacher may jump to any exercise of any path
    this.tracks.forEach(function (tr) {
      var g = document.createElement("optgroup");
      g.label = self.tx(tr.title);
      self.col.puzzles.forEach(function (p) {
        if (p.track !== tr.id) return;
        var o = document.createElement("option");
        o.value = "id:" + p.id;
        o.textContent = self.tx(p.title);
        g.appendChild(o);
      });
      self.select.appendChild(g);
    });
  };

  App.prototype.go = function (i, quiet) {
    if (i === "select") {
      var id = String(this.select.value).replace(/^id:/, "");
      var p = this.col.puzzles.filter(function (x) { return x.id === id; })[0];
      if (!p) return;
      if (!this.list.some(function (x) { return x.id === id; })) {
        this.filter = { track: p.track, topic: "all", level: 0 };
        return this.applyFilter(id);
      }
      this.list.forEach(function (x, k) { if (x.id === id) i = k; });
    }
    if (!this.list.length) return;
    this.index = (i + this.list.length) % this.list.length;
    this.load(this.list[this.index]);
    if (!quiet && !this.opts.embedded) this.updateUrl();
  };
  App.prototype.updateUrl = function () {
    try {
      var u = new URL(root.location.href);
      u.searchParams.set("p", this.puzzle.id);
      u.searchParams.delete("track");
      if (this.classMode) u.searchParams.set("class", "1"); else u.searchParams.delete("class");
      root.history.replaceState(null, "", u.pathname + u.search);
    } catch (e) { /* ignore */ }
  };

  /* ---------------- One exercise ---------------- */
  App.prototype.clearTimers = function () { this.timers.forEach(clearTimeout); this.timers = []; };
  App.prototype.later = function (fn, ms) { this.timers.push(setTimeout(fn, ms)); };

  App.prototype.load = function (p) {
    this.clearTimers();
    this.puzzle = p;
    this.s = P.start(p);
    this.qShown = 0; this.hShown = 0; this.answersShown = {};
    this.feedback = null; this.revealed = false; this.revealedMove = false; this.selected = null;
    this.board.setOrientation(this.s.player);
    this.board.setFen(this.s.startFen);
    this.board.clearMarks();
    this.board.setArrows(p.arrows || []);
    this.markLast(p.line && p.line.length ? p.line[p.line.length - 1] : null);
    if (this.select) this.select.value = "id:" + p.id;
    this.render();
  };

  App.prototype.markLast = function (uci) {
    this.board.clearMarks("is-last is-check");
    if (uci) { this.board.mark(uci.slice(0, 2), "is-last"); this.board.mark(uci.slice(2, 4), "is-last"); }
    var k = P.inCheckSquare(this.s);
    if (k) this.board.mark(k, "is-check");
  };

  App.prototype.render = function () {
    var self = this, t = this.t, p = this.puzzle, s = this.s;
    var tr = this.tracks.filter(function (x) { return x.id === p.track; })[0];
    var tp = tr && tr.topics.filter(function (x) { return x.id === p.topic; })[0];
    var html = '<div class="pz-meta">' +
      '<span class="pz-meta__topic">' + esc(tp ? this.tx(tp.title) : "") + "</span>" +
      '<span class="pz-stars" title="' + esc(t.level + " " + p.level) + '">' + "★★★".slice(0, p.level) + '<span class="pz-stars__off">' + "★★★".slice(p.level) + "</span></span>" +
      (p.opening ? '<span class="pz-opening">' + esc(this.tx(p.opening)) + "</span>" : "") + "</div>";
    html += '<h2 class="pz-title" tabindex="-1">' + esc(this.tx(p.title)) + "</h2>";
    if (p.line && p.line.length) html += '<p class="pz-line"><span class="pz-visually-hidden">' + esc(t.line) + ": </span>" + esc(this.san(P.lineSan(p))) + "</p>";
    html += '<p class="pz-task">' + esc(this.tx(p.task)) + "</p>";
    html += '<p class="pz-turn"><span class="pz-turn__dot pz-turn__dot--' + s.player + '" aria-hidden="true"></span>' + esc(s.player === "w" ? t.white : t.black) + "</p>";

    if (p.answer.type === "choice") {
      html += '<div class="pz-options" role="group">';
      var explore = !!p.answer.explore, last = s.picked[s.picked.length - 1];
      p.answer.options.forEach(function (o) {
        var picked = s.picked.indexOf(o.id) > -1;
        var show = picked || self.revealed || (!explore && s.done && o.ok);
        // explore: only the option just clicked explains itself (unless the solution is shown)
        var why = o.why && (explore ? (self.revealed || o.id === last) : show);
        var cls = show ? (o.ok ? " is-right" : (picked ? " is-wrong" : "")) : "";
        html += '<button type="button" class="pz-option' + cls + '" data-opt="' + esc(o.id) + '"' + (s.done || picked ? " aria-disabled=\"true\"" : "") + ">" +
          '<span class="pz-option__label">' + esc(self.tx(o.label)) + "</span>" +
          (why ? '<span class="pz-option__why">' + esc(self.tx(o.why)) + "</span>" : "") + "</button>";
      });
      html += "</div>";
      if (explore && !s.done && !this.revealed && P.foundCount(s) > 0) {
        html += '<div class="pz-confirm"><p>' + esc(t.good) + '</p><button type="button" class="btn btn--primary btn--sm pz-confirm__btn" data-only>' +
          (this.classMode ? '<kbd class="pz-kbd" aria-hidden="true">O</kbd>' : "") + "<span>" + esc(t.onlyThis) + "</span></button></div>";
      }
    }

    // Socratic questions and hints asked so far
    var asked = "";
    (p.questions || []).slice(0, this.qShown).forEach(function (q, i) {
      var a = q.a ? (self.answersShown[i] || s.done || self.revealed
        ? '<span class="pz-asked__a">' + esc(self.tx(q.a)) + "</span>"
        : '<button type="button" class="pz-linkbtn" data-ans="' + i + '">' + esc(t.answer) + "</button>") : "";
      asked += '<li class="pz-asked__q"><span>' + esc(self.tx(q.q)) + "</span>" + a + "</li>";
    });
    (p.hints || []).slice(0, this.hShown).forEach(function (h) { asked += '<li class="pz-asked__h"><span>' + esc(self.tx(h.text)) + "</span></li>"; });
    if (asked) html += '<ol class="pz-asked">' + asked + "</ol>";

    if (this.feedback) html += '<p class="pz-feedback is-' + this.feedback.kind + '" role="status">' + esc(this.feedback.text) + "</p>";

    if (s.log.length) {
      html += '<ol class="pz-log" aria-label="' + esc(t.moves) + '">';
      var mine = 0;
      s.log.forEach(function (m) {
        var note = m.by === "player" && p.steps && p.steps[mine] ? p.steps[mine] : null;
        if (m.by === "player") mine++;
        html += '<li class="is-' + m.by + '">' + esc(self.san(m.san)) + (note ? '<span class="pz-log__note">' + esc(self.tx(note)) + "</span>" : "") + "</li>";
      });
      html += "</ol>";
    }

    if (s.done || this.revealed) {
      html += '<div class="pz-explain"><p>' + esc(this.tx(p.explanation)) + "</p>" +
        (p.takeaway ? '<p class="pz-takeaway"><strong>' + esc(t.takeaway) + ":</strong> " + esc(this.tx(p.takeaway)) + "</p>" : "") + "</div>";
    }
    this.panel.innerHTML = html;
    this.panel.classList.toggle("is-done", s.done);

    [].forEach.call(this.panel.querySelectorAll("[data-opt]"), function (b) {
      var o = p.answer.options.filter(function (x) { return x.id === b.dataset.opt; })[0];
      b.addEventListener("click", function () { self.pick(b.dataset.opt); });
      if (o.move) {
        var show = function () { if (!self.s.done && self.s.picked.indexOf(o.id) < 0) self.board.setArrows(self.pickedArrows().concat([o.move])); };
        var hide = function () { if (!self.s.done) self.board.setArrows(self.pickedArrows()); };
        b.addEventListener("mouseenter", show); b.addEventListener("focus", show);
        b.addEventListener("mouseleave", hide); b.addEventListener("blur", hide);
      }
    });
    var focus = this.classMode && this.panel.querySelector(".pz-confirm, .pz-feedback");
    if (focus && focus.scrollIntoView) focus.scrollIntoView({ block: "nearest" });
    var ob = this.panel.querySelector("[data-only]");
    if (ob) ob.addEventListener("click", function () { self.confirmOnly(); });
    [].forEach.call(this.panel.querySelectorAll("[data-ans]"), function (b) {
      b.addEventListener("click", function () { self.answersShown[+b.dataset.ans] = true; self.render(); });
    });
    this.renderActions();
    this.renderBoardBar();
  };

  App.prototype.helpStage = function () {
    var p = this.puzzle, nq = (p.questions || []).length, nh = (p.hints || []).length;
    if (this.s.done || this.revealed) return null;
    if (this.qShown < nq) return { kind: "q", n: this.qShown + 1, t: nq };
    if (this.hShown < nh) return { kind: "h", n: this.hShown + 1, t: nh };
    return { kind: "s" };
  };

  App.prototype.renderActions = function () {
    var self = this, t = this.t, st = this.helpStage();
    var html = "";
    if (this.classMode) {
      var p = this.puzzle, nq = (p.questions || []).length, nh = (p.hints || []).length;
      var lastQ = this.qShown - 1, hasA = lastQ >= 0 && p.questions[lastQ].a && !this.answersShown[lastQ];
      html += btn("q", "Q", fmt(t.questionN, { n: Math.min(this.qShown + 1, nq), t: nq }), this.qShown >= nq || this.s.done);
      html += btn("a", "A", t.answer, !hasA);
      html += btn("h", "H", fmt(t.hintN, { n: Math.min(this.hShown + 1, nh), t: nh }), this.hShown >= nh || this.s.done);
      html += btn("m", "M", p.answer.type === "move" ? t.move : t.solution, this.s.done);
      html += btn("s", "S", t.explain, this.s.done || this.revealed);
      html += btn("r", "R", t.again, false);
      html += btn("f", "F", t.flip, false);
      html += btn("b", "B", this.textOff ? t.showText : t.boardOnly, false);
      if (p.line && p.line.length) html += btn("l", "L", t.replay, false);
      html += '<span class="pz-actions__nav">' + btn("prev", "←", t.prev, false) + btn("next", "→", t.next, false) + "</span>";
    } else {
      html += btn("prev", "", "←", false, t.prev);
      if (st) {
        var label = st.kind === "q" ? (this.qShown ? fmt(t.questionN, st) : t.question) : st.kind === "h" ? fmt(t.hintN, st) : t.solution;
        html += btn("help", "", label, false, null, st.kind === "s" ? "btn--ghost" : "btn--primary");
      } else {
        html += btn("r", "", t.again, false, null, "btn--ghost");
      }
      html += btn("next", "", t.next + " →", false, null, this.s.done || this.revealed ? "btn--primary" : "btn--ghost");
    }
    this.actions.innerHTML = html;
    [].forEach.call(this.actions.querySelectorAll("[data-act]"), function (b) {
      b.addEventListener("click", function () { if (b.getAttribute("aria-disabled") !== "true") self.act(b.dataset.act); });
    });
    function btn(act, key, label, disabled, aria, cls) {
      return '<button type="button" class="btn ' + (cls || "btn--ghost") + ' pz-act pz-act--' + act + '" data-act="' + act + '"' +
        (disabled ? ' aria-disabled="true"' : "") + (aria ? ' aria-label="' + esc(aria) + '"' : "") + ">" +
        (key ? '<kbd class="pz-kbd" aria-hidden="true">' + key + "</kbd>" : "") + "<span>" + esc(label) + "</span></button>";
    }
  };

  App.prototype.renderBoardBar = function () {
    var n = this.index + 1, tot = this.list.length, solved = this.solvedIds[this.puzzle.id];
    var html = '<span class="pz-count">' + esc(this.t.exercise) + " " + n + " " + esc(this.t.of) + " " + tot + (solved ? ' <span class="pz-count__ok" aria-hidden="true">✓</span>' : "") + "</span>";
    if (!this.classMode && this.puzzle.line && this.puzzle.line.length) html += '<button type="button" class="pz-linkbtn" data-replay>' + esc(this.t.replay) + "</button>";
    this.boardBar.innerHTML = html;
    var self = this, rb = this.boardBar.querySelector("[data-replay]");
    if (rb) rb.addEventListener("click", function () { self.replayLine(); });
    var cn = this.classBar.querySelector("[data-pz-n]");
    if (cn) cn.textContent = n + " / " + tot;
  };

  /* ---------------- Actions ---------------- */
  App.prototype.act = function (a) {
    var p = this.puzzle;
    if (a === "next") return this.go(this.index + 1);
    if (a === "prev") return this.go(this.index - 1);
    if (a === "r") return this.load(p);
    if (a === "f") { this.board.setOrientation(this.board.orientation === "w" ? "b" : "w"); this.markLast(P.lastMove(this.s) || (p.line && p.line[p.line.length - 1])); this.showHintMarks(); return; }
    if (a === "b") { this.textOff = !this.textOff; this.root.classList.toggle("pz--textoff", this.textOff); return this.renderActions(); }
    if (a === "l") return this.replayLine();
    if (a === "help") {
      var st = this.helpStage();
      if (!st) return;
      if (st.kind === "q") return this.act("q");
      if (st.kind === "h") return this.act("h");
      return this.showSolution();
    }
    if (a === "q") { if (this.qShown < (p.questions || []).length && !this.s.done) { this.qShown++; this.feedback = null; this.render(); } return; }
    if (a === "a") { var i = this.qShown - 1; if (i >= 0) { this.answersShown[i] = true; this.render(); } return; }
    if (a === "h") {
      if (this.hShown < (p.hints || []).length && !this.s.done) { this.hShown++; this.feedback = null; this.render(); this.showHintMarks(); }
      return;
    }
    if (a === "m") {
      if (p.answer.type !== "move") return this.showSolution();
      var mv = P.nextSolutionMove(this.s);
      if (mv) { this.revealedMove = true; this.playMove(mv, true); }
      return;
    }
    if (a === "s") { this.revealed = true; this.render(); this.showSolutionMarks(); }
  };

  App.prototype.showHintMarks = function () {
    var self = this, p = this.puzzle;
    this.board.clearMarks("is-hint");
    var arrows = (p.arrows || []).slice();
    (p.hints || []).slice(0, this.hShown).forEach(function (h) {
      (h.squares || []).forEach(function (sq) { self.board.mark(sq, "is-hint"); });
      arrows = arrows.concat(h.arrows || []);
    });
    this.board.setArrows(arrows);
  };

  App.prototype.showSolutionMarks = function () {
    var self = this, a = this.puzzle.answer;
    if (a.type === "squares") a.squares.forEach(function (sq) { self.board.mark(sq, "is-found"); });
    if (a.type === "choice") {
      var arr = a.options.filter(function (o) { return o.ok && o.move; }).map(function (o) { return { from: o.move.slice(0, 2), to: o.move.slice(2, 4), cls: "is-good" }; });
      this.board.setArrows(arr);
    }
  };

  App.prototype.showSolution = function () {
    var self = this, a = this.puzzle.answer;
    this.revealed = true;
    this.feedback = { kind: "hint", text: this.t.shown };
    if (a.type === "move") {
      var step = function () {
        var mv = P.nextSolutionMove(self.s);
        if (!mv) { self.render(); return; }
        self.playMove(mv, true);
        self.later(step, 1400);
      };
      this.load(this.puzzle);
      this.revealed = true;
      this.feedback = { kind: "hint", text: this.t.shown };
      this.render();
      this.later(step, 500);
      return;
    }
    this.render();
    this.showSolutionMarks();
  };

  /* Replays the opening line from the start position, then returns. */
  App.prototype.replayLine = function () {
    var self = this, p = this.puzzle;
    if (!p.line || !p.line.length) return;
    this.clearTimers();
    var c = new root.Chess(), i = 0;
    this.board.setArrows([]); this.board.clearMarks();
    this.board.setFen(c.fen());
    var step = function () {
      if (i >= p.line.length) { self.later(function () { self.load(p); }, 900); return; }
      var u = p.line[i++];
      c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] || "q" });
      self.board.setFen(c.fen());
      self.board.clearMarks("is-last"); self.board.mark(u.slice(0, 2), "is-last"); self.board.mark(u.slice(2, 4), "is-last");
      self.later(step, 750);
    };
    this.later(step, 600);
  };

  /* ---------------- Board input ---------------- */
  App.prototype.canMoveFrom = function (sq) {
    if (this.classMode && !this.boardInput) return false;
    return this.puzzle && this.puzzle.answer.type === "move" && P.targets(this.s, sq).length > 0;
  };
  App.prototype.selectSq = function (sq) {
    var self = this;
    this.selected = sq;
    this.board.clearMarks("is-sel is-dot is-cap");
    this.board.mark(sq, "is-sel");
    P.targets(this.s, sq).forEach(function (t) { self.board.mark(t, self.board.pieces[t] ? "is-cap" : "is-dot"); });
  };
  App.prototype.unselect = function () { this.selected = null; this.board.clearMarks("is-sel is-dot is-cap"); };

  App.prototype.onSquare = function (sq) {
    var a = this.puzzle && this.puzzle.answer;
    if (!a || this.s.done) return;
    if (this.classMode && !this.boardInput) return;
    if (a.type === "squares") return this.tapSquare(sq);
    if (a.type !== "move") return;
    if (this.selected && this.selected !== sq && P.targets(this.s, this.selected).indexOf(sq) > -1) {
      var from = this.selected; this.unselect();
      return this.playMove(from + sq + (P.isPromotion(this.s, from, sq) ? "q" : ""));
    }
    if (this.canMoveFrom(sq)) return this.selectSq(sq);
    this.unselect();
  };
  App.prototype.onDrop = function (from, to) {
    this.unselect();
    if (P.targets(this.s, from).indexOf(to) < 0) return;
    this.playMove(from + to + (P.isPromotion(this.s, from, to) ? "q" : ""));
  };

  App.prototype.playMove = function (uci, byTeacher) {
    var self = this, t = this.t, p = this.puzzle;
    var before = P.fen(this.s);
    var r = P.tryMove(this.s, uci);
    if (!r.ok) {
      this.board.flash(uci.slice(2, 4), "is-bad", 650);
      var note = r.note ? this.tx(r.note) : (r.reason === "illegal" ? t.illegal : t.wrong);
      if (r.reason === "wrong" && !r.note && this.s.mistakes >= 2 && this.helpStage()) note += " " + t.stuck;
      this.feedback = { kind: "bad", text: note };
      return this.render();
    }
    // Show the player's move first, the reply a moment later
    var mid = new root.Chess(before);
    mid.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] || "q" });
    this.board.setFen(mid.fen());
    this.board.clearMarks("is-hint is-last is-check");
    this.board.mark(uci.slice(0, 2), "is-last"); this.board.mark(uci.slice(2, 4), "is-last");
    this.board.setArrows([]);
    if (r.done) this.finish(byTeacher);
    else this.feedback = { kind: "ok", text: t.yourTurn };
    this.render();
    if (r.reply) {
      this.later(function () {
        self.board.setFen(P.fen(self.s));
        self.markLast(r.reply.uci);
        if (!self.s.done) self.feedback = { kind: "ok", text: t.reply + ": " + self.san(r.reply.san) + ". " + t.yourTurn };
        self.render();
      }, 550);
    } else {
      var k = P.inCheckSquare(this.s);
      if (k) this.board.mark(k, "is-check");
    }
  };

  App.prototype.finish = function (byTeacher) {
    var shown = byTeacher || this.revealed || this.revealedMove;
    if (!shown) this.solvedIds[this.puzzle.id] = true;
    this.feedback = { kind: "ok", text: shown ? this.t.shown : (this.s.mistakes === 0 && !this.hShown ? this.t.solvedFirst : this.t.solved) };
    if (this.revealedMove) this.revealed = true;
  };

  App.prototype.pick = function (id) {
    if (this.s.done) return;
    var r = P.choose(this.s, id);
    if (!r.option || r.result === "none") return;
    if (this.puzzle.answer.explore) return this.explorePicked(r);
    if (r.ok) {
      this.finish(this.revealed);
      if (r.option.move) this.board.setArrows([{ from: r.option.move.slice(0, 2), to: r.option.move.slice(2, 4), cls: "is-good" }]);
    } else {
      this.feedback = { kind: "bad", text: this.s.mistakes >= 2 && this.helpStage() ? this.t.wrong + " " + this.t.stuck : this.t.wrong };
      if (r.option.move) this.board.setArrows([{ from: r.option.move.slice(0, 2), to: r.option.move.slice(2, 4), cls: "is-bad" }]);
    }
    this.render();
  };

  /* Choice with unknown number of right answers: short feedback, keep looking. */
  App.prototype.arrow = function (o, cls) {
    if (o && o.move) this.board.setArrows([{ from: o.move.slice(0, 2), to: o.move.slice(2, 4), cls: cls }]);
  };
  /* Arrows of the options picked so far (green right, red wrong), plus the puzzle's own arrows. */
  App.prototype.pickedArrows = function () {
    var self = this, a = this.puzzle.answer, out = (this.puzzle.arrows || []).slice();
    if (a.type !== "choice") return out;
    a.options.forEach(function (o) {
      if (o.move && self.s.picked.indexOf(o.id) > -1) out.push({ from: o.move.slice(0, 2), to: o.move.slice(2, 4), cls: o.ok ? "is-good" : "is-bad" });
    });
    return out;
  };
  App.prototype.explorePicked = function (r) {
    var t = this.t;
    this.board.setArrows(this.pickedArrows());
    if (r.result === "all") { this.finish(this.revealed); this.feedback = { kind: "ok", text: t.allFound }; }
    else if (r.result === "onlyWas") { this.finish(this.revealed); this.feedback = { kind: "bad", text: t.onlyWas }; }
    else if (r.result === "good") this.feedback = null;
    else this.feedback = this.s.mistakes >= 2 && !P.foundCount(this.s) && this.helpStage() ? { kind: "bad", text: t.stuck } : null;
    this.render();
  };
  App.prototype.confirmOnly = function () {
    var r = P.confirmOnly(this.s);
    if (r.result === "none") return;
    if (r.ok) { this.finish(this.revealed); this.feedback = { kind: "ok", text: this.t.onlyRight }; }
    else this.feedback = { kind: "bad", text: this.t.moreLeft };
    this.render();
  };

  App.prototype.tapSquare = function (sq) {
    var r = P.tap(this.s, sq), a = this.puzzle.answer;
    if (!r.ok) {
      this.board.flash(sq, "is-bad", 650);
      this.feedback = { kind: "bad", text: this.t.wrongSq };
    } else {
      this.board.mark(sq, "is-found");
      if (r.done) this.finish(false);
      else this.feedback = { kind: "ok", text: fmt(this.t.foundSq, { n: a.squares.length - this.s.found.length }) };
    }
    this.render();
  };

  /* ---------------- Class mode ---------------- */
  App.prototype.enterClass = function () {
    if (this.classMode) return;
    this.classMode = true;
    this.placeholder = document.createComment("pz");
    this.root.parentNode.insertBefore(this.placeholder, this.root);
    document.body.appendChild(this.root);
    this.root.classList.add("pz--class");
    document.documentElement.classList.add("pz-classmode");
    this.board.setOrientation(this.board.orientation);
    this.render();
    this.updateUrl();
    var title = this.panel.querySelector(".pz-title");
    if (title) title.focus();
  };
  App.prototype.exitClass = function () {
    if (!this.classMode) return;
    this.classMode = false;
    this.textOff = false;
    this.root.classList.remove("pz--class", "pz--textoff");
    document.documentElement.classList.remove("pz-classmode");
    if (this.placeholder && this.placeholder.parentNode) {
      this.placeholder.parentNode.insertBefore(this.root, this.placeholder);
      this.placeholder.remove();
    }
    try { if (document.fullscreenElement) document.exitFullscreen(); } catch (e) { /* ignore */ }
    this.render();
    this.updateUrl();
  };
  App.prototype.fullscreen = function () {
    try {
      if (document.fullscreenElement) document.exitFullscreen();
      else if (this.root.requestFullscreen) this.root.requestFullscreen();
    } catch (e) { /* not supported */ }
  };

  App.prototype.onKey = function (e) {
    if (!this.classMode || e.ctrlKey || e.metaKey || e.altKey) return;
    var tag = (e.target && e.target.tagName) || "";
    if (tag === "SELECT" || tag === "INPUT" || tag === "TEXTAREA") return;
    if (e.key === "Escape") { if (!document.fullscreenElement) this.exitClass(); return; }
    var inBoard = e.target && e.target.closest && e.target.closest(".qb");
    if (!inBoard && e.key === "ArrowRight") { e.preventDefault(); return this.act("next"); }
    if (!inBoard && e.key === "ArrowLeft") { e.preventDefault(); return this.act("prev"); }
    var k = e.key.toUpperCase();
    if (k.length === 1 && KEYS.indexOf(k) > -1) {
      e.preventDefault();
      if (k === "L" && !(this.puzzle.line && this.puzzle.line.length)) return;
      if (k === "O") return this.confirmOnly();
      this.act(k.toLowerCase());
    }
  };

  /* ---------------- Public ---------------- */
  root.QGZPuzzles = {
    mount: function (host, opts) { var a = new App(host, opts); a.start(); return a; },
    UI: UI
  };

  function auto() {
    var host = document.querySelector("[data-pz-app]");
    if (!host || host.dataset.pzManual) return;
    var v = host.getAttribute("data-pz-data") || "/data/puzzles.json";
    root.QGZPuzzles.mount(host, { url: v });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", auto); else auto();
})(window);
