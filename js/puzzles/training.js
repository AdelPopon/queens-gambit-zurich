/* QGZ Chess Puzzles · Puzzles mode: free training, chess.com/Lichess style.
   Puzzles: data/training-puzzles.json (generated and checked with Stockfish,
   see tools/training-puzzles/README.md). Random order inside the chosen
   difficulty, no repeat before every puzzle of that difficulty was shown,
   then a new random cycle. Saved in this browser (qgz-pz-training):
   difficulty, cycles, the current puzzle and how far it was played.

   Needs: js/vendor/chess.js, js/puzzles/pieces.js, js/puzzles/board.js,
   js/puzzles/platform.js (QGZPz). Mounted by the platform: QGZTraining.mount(el, ctx). */
(function (root) {
  "use strict";
  var KEY = "qgz-pz-training";
  var LEVELS = ["all", "easy", "medium", "hard"];

  var UI = {
    en: {
      difficulty: "Difficulty", levels: { all: "All", easy: "Easy", medium: "Medium", hard: "Hard" },
      white: "White to move", black: "Black to move",
      goals: { mate: "Checkmate", material: "Win material", best: "Best move", defence: "Defence" },
      hint: "Hint", solution: "Solution", retry: "Retry", next: "Next puzzle",
      find: "Find the best move.", right: "Correct! Keep going.", solved: "Solved!", solvedFirst: "Solved at the first try!",
      wrong: "Not the right move. Try again.", shown: "Here is the solution.", hintTxt: "Look at the highlighted piece.",
      hint2: "The arrow shows the move.", settings: "Settings", close: "Close", loading: "Loading puzzles…",
      error: "The puzzles could not be loaded. Please reload the page.", board: "Chessboard",
      s: {
        mission: "Show puzzle mission", legal: "Show legal moves", lastMove: "Highlight last move", coords: "Coordinates",
        anim: "Piece animations", method: "Move method", whiteBottom: "White always on bottom", sound: "Sound",
        opacity: "Arrow opacity", width: "Arrow thickness",
        off: "Off", fast: "Fast", normal: "Normal", drag: "Drag", click: "Click", both: "Both"
      }
    },
    de: {
      difficulty: "Schwierigkeit", levels: { all: "Alle", easy: "Leicht", medium: "Mittel", hard: "Schwer" },
      white: "Weiss am Zug", black: "Schwarz am Zug",
      goals: { mate: "Schachmatt", material: "Material gewinnen", best: "Bester Zug", defence: "Verteidigung" },
      hint: "Tipp", solution: "Lösung", retry: "Nochmal", next: "Nächstes Puzzle",
      find: "Finde den besten Zug.", right: "Richtig! Weiter so.", solved: "Gelöst!", solvedFirst: "Beim ersten Versuch gelöst!",
      wrong: "Nicht der richtige Zug. Versuch es noch einmal.", shown: "Hier ist die Lösung.", hintTxt: "Schau dir die markierte Figur an.",
      hint2: "Der Pfeil zeigt den Zug.", settings: "Einstellungen", close: "Schliessen", loading: "Puzzles werden geladen…",
      error: "Die Puzzles konnten nicht geladen werden. Bitte lade die Seite neu.", board: "Schachbrett",
      s: {
        mission: "Aufgabe des Puzzles zeigen", legal: "Mögliche Züge zeigen", lastMove: "Letzten Zug markieren", coords: "Koordinaten",
        anim: "Figurenanimation", method: "Ziehen mit", whiteBottom: "Weiss immer unten", sound: "Ton",
        opacity: "Pfeil-Deckkraft", width: "Pfeildicke",
        off: "Aus", fast: "Schnell", normal: "Normal", drag: "Ziehen", click: "Klicken", both: "Beides"
      }
    }
  };
  var ANIM_MS = { off: 0, fast: 140, normal: 260 };

  var ICON = {
    hint: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3Z"/>',
    solution: '<path d="M2.5 12s3.5-6.5 9.5-6.5S21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="3"/>',
    retry: '<path d="M4 4v6h6"/><path d="M5.6 15a7 7 0 1 0 1.3-7.6L4 10"/>',
    next: '<path d="M5 12h13M13 6l6 6-6 6"/>',
    gear: '<circle cx="12" cy="12" r="3.2"/><path d="M19.4 13.5a7.6 7.6 0 0 0 0-3l2-1.5-2-3.4-2.3 1a7.4 7.4 0 0 0-2.6-1.5L14.2 2.6h-4l-.4 2.5a7.4 7.4 0 0 0-2.6 1.5l-2.3-1-2 3.4 2 1.5a7.6 7.6 0 0 0 0 3l-2 1.5 2 3.4 2.3-1a7.4 7.4 0 0 0 2.6 1.5l.4 2.5h4l.4-2.5a7.4 7.4 0 0 0 2.6-1.5l2.3 1 2-3.4Z"/>'
  };
  function ico(n) { return '<svg class="pzx-ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + ICON[n] + "</svg>"; }

  /* ---------------- Sound: short tones made in the browser (no files) ---------------- */
  var actx = null;
  function tone(kind) {
    try {
      actx = actx || new (root.AudioContext || root.webkitAudioContext)();
      var f = { move: [520, .05], capture: [360, .08], ok: [880, .12], bad: [200, .16] }[kind] || [500, .05];
      var o = actx.createOscillator(), g = actx.createGain();
      o.type = kind === "bad" ? "sawtooth" : "sine";
      o.frequency.value = f[0];
      g.gain.setValueAtTime(.0001, actx.currentTime);
      g.gain.exponentialRampToValueAtTime(.12, actx.currentTime + .01);
      g.gain.exponentialRampToValueAtTime(.0001, actx.currentTime + f[1]);
      o.connect(g); g.connect(actx.destination);
      o.start(); o.stop(actx.currentTime + f[1] + .02);
    } catch (e) { /* no audio */ }
  }

  function shuffle(a, rnd) {
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  /* Mix the four goals: no goal three times in a row when it can be avoided */
  function mixGoals(ids, byId) {
    for (var i = 2; i < ids.length; i++) {
      var g = byId[ids[i]].goal;
      if (g === byId[ids[i - 1]].goal && g === byId[ids[i - 2]].goal) {
        for (var j = i + 1; j < ids.length; j++) {
          if (byId[ids[j]].goal !== g) { var t = ids[i]; ids[i] = ids[j]; ids[j] = t; break; }
        }
      }
    }
    return ids;
  }

  function Training(box, ctx) {
    this.box = box;
    this.ctx = ctx;
    this.lang = ctx.lang;
    this.t = UI[this.lang] || UI.en;
    this.Z = root.QGZPz;
    this.st = this.Z.Store.get(KEY, null) || {};
    if (LEVELS.indexOf(this.st.level) < 0) this.st.level = "all";
    this.st.queues = this.st.queues || {};
    this.timers = [];
  }

  Training.prototype.save = function () { this.Z.Store.set(KEY, this.st); };
  Training.prototype.later = function (fn, ms) { this.timers.push(setTimeout(fn, ms)); };
  Training.prototype.clearTimers = function () { this.timers.forEach(clearTimeout); this.timers = []; };

  Training.prototype.start = function () {
    var self = this;
    this.box.innerHTML = '<p class="pzx-loading">' + this.Z.esc(this.t.loading) + "</p>";
    var host = document.querySelector("[data-pz-app]");
    var url = (host && host.getAttribute("data-pz-training")) || "/data/training-puzzles.json";
    fetch(url, { cache: "no-cache" })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (d) { self.init(d); })
      .catch(function () { self.box.innerHTML = '<p class="pzx-loading">' + self.Z.esc(self.t.error) + "</p>"; });
  };

  Training.prototype.init = function (data) {
    var self = this;
    this.all = data.puzzles || [];
    this.byId = {};
    this.all.forEach(function (p) { self.byId[p.id] = p; });
    this.build();
    var cur = this.st.current && this.byId[this.st.current.id];
    if (cur && this.matches(cur)) this.load(cur, this.st.current);
    else this.next();
  };

  Training.prototype.matches = function (p) { return this.st.level === "all" || p.level === this.st.level; };

  /* ---------------- Layout ---------------- */
  Training.prototype.build = function () {
    var self = this, t = this.t, E = this.Z.esc;
    var lv = LEVELS.map(function (k) {
      return '<button type="button" class="pzt-seg__opt" data-level="' + k + '">' + E(t.levels[k]) + "</button>";
    }).join("");
    this.box.innerHTML =
      '<div class="pzt">' +
      '<div class="pzt-tools">' +
      '<div class="pzt-seg" role="group" aria-label="' + E(t.difficulty) + '">' + lv + "</div>" +
      '<label class="pzt-levelsel"><span class="pzx-vh">' + E(t.difficulty) + '</span><select data-levelsel>' +
      LEVELS.map(function (k) { return '<option value="' + k + '">' + E(t.levels[k]) + "</option>"; }).join("") + "</select></label>" +
      '<button type="button" class="pzx-iconbtn pzt-gear" data-gear aria-expanded="false" aria-label="' + E(t.settings) + '" title="' + E(t.settings) + '">' + ico("gear") + "</button>" +
      "</div>" +
      '<div class="pzt-boardcol"><div class="pzt-board" data-board></div></div>' +
      '<div class="pzt-side">' +
      '<div class="pzt-status"><span class="pzt-turn" data-turn></span><span class="pzt-mission" data-mission hidden></span></div>' +
      '<p class="pzt-feedback" data-feedback role="status" aria-live="polite"></p>' +
      '<div class="pzt-actions">' +
      '<button type="button" class="pzt-btn" data-act="hint">' + ico("hint") + "<span>" + E(t.hint) + "</span></button>" +
      '<button type="button" class="pzt-btn" data-act="solution">' + ico("solution") + "<span>" + E(t.solution) + "</span></button>" +
      '<button type="button" class="pzt-btn" data-act="retry">' + ico("retry") + "<span>" + E(t.retry) + "</span></button>" +
      '<button type="button" class="pzt-btn pzt-btn--next" data-act="next"><span>' + E(t.next) + "</span>" + ico("next") + "</button>" +
      "</div></div>" +
      '<div class="pzt-pop" data-pop role="dialog" aria-label="' + E(t.settings) + '" hidden></div>' +
      "</div>";
    this.root = this.box.querySelector(".pzt");
    this.boardEl = this.box.querySelector("[data-board]");
    this.fb = this.box.querySelector("[data-feedback]");
    this.board = new root.QGZBoard(this.boardEl, {
      lang: this.lang, label: t.board,
      onSquare: function (sq) { self.onSquare(sq); },
      onDrop: function (a, b) { self.onDrop(a, b); },
      canDrag: function (sq) { return self.canDrag(sq); },
      onDragStart: function (sq) { self.select(sq); }
    });
    [].forEach.call(this.box.querySelectorAll("[data-level]"), function (b) {
      b.addEventListener("click", function () { self.setLevel(b.dataset.level); });
    });
    this.box.querySelector("[data-levelsel]").addEventListener("change", function (e) { self.setLevel(e.target.value); });
    [].forEach.call(this.box.querySelectorAll("[data-act]"), function (b) {
      b.addEventListener("click", function () { self.act(b.dataset.act); });
    });
    this.buildSettings();
    this.Z.Settings.on(function () { self.applySettings(); });
    this.applySettings();
    this.renderLevel();
  };

  Training.prototype.renderLevel = function () {
    var lv = this.st.level;
    [].forEach.call(this.box.querySelectorAll("[data-level]"), function (b) { b.setAttribute("aria-pressed", b.dataset.level === lv ? "true" : "false"); });
    this.box.querySelector("[data-levelsel]").value = lv;
  };

  Training.prototype.setLevel = function (lv) {
    if (LEVELS.indexOf(lv) < 0 || lv === this.st.level) return;
    this.st.level = lv;
    this.renderLevel();
    if (this.p && this.matches(this.p) && !this.ps.done) { this.save(); return; }
    this.next();
  };

  /* ---------------- Settings ---------------- */
  Training.prototype.buildSettings = function () {
    var self = this, t = this.t.s, E = this.Z.esc, s = this.Z.Settings.all();
    var pop = this.box.querySelector("[data-pop]"), gear = this.box.querySelector("[data-gear]");
    function sw(k) { return '<label class="pzt-row"><span>' + E(t[k]) + '</span><input type="checkbox" class="pzx-switch" data-set="' + k + '"' + (s[k] ? " checked" : "") + "></label>"; }
    function seg(k, opts) {
      return '<div class="pzt-row pzt-row--seg"><span>' + E(t[k]) + '</span><div class="pzt-mini" role="radiogroup" aria-label="' + E(t[k]) + '">' +
        opts.map(function (o) { return '<button type="button" role="radio" data-seg="' + k + '" data-val="' + o + '" aria-checked="' + (s[k] === o) + '">' + E(t[o]) + "</button>"; }).join("") + "</div></div>";
    }
    function range(k, min, max, step) { return '<label class="pzt-row pzt-row--range"><span>' + E(t[k]) + '</span><input type="range" min="' + min + '" max="' + max + '" step="' + step + '" data-set="' + k + '" value="' + s[k] + '"></label>'; }
    pop.innerHTML = '<div class="pzt-pop__head"><strong>' + E(this.t.settings) + '</strong><button type="button" class="pzx-iconbtn" data-close aria-label="' + E(this.t.close) + '">✕</button></div>' +
      sw("mission") + sw("legal") + sw("lastMove") + sw("coords") + seg("anim", ["off", "fast", "normal"]) + seg("method", ["drag", "click", "both"]) +
      sw("whiteBottom") + sw("sound") + range("opacity", 0.2, 1, 0.05) + range("width", 0.06, 0.22, 0.01);
    function close() { pop.hidden = true; gear.setAttribute("aria-expanded", "false"); }
    gear.addEventListener("click", function (e) { e.stopPropagation(); pop.hidden = !pop.hidden; gear.setAttribute("aria-expanded", pop.hidden ? "false" : "true"); });
    pop.querySelector("[data-close]").addEventListener("click", close);
    document.addEventListener("click", function (e) { if (!pop.hidden && !pop.contains(e.target) && e.target !== gear) close(); });
    pop.addEventListener("keydown", function (e) { if (e.key === "Escape") { close(); gear.focus(); } });
    pop.addEventListener("input", function (e) {
      var k = e.target.dataset.set;
      if (!k) return;
      self.Z.Settings.set(k, e.target.type === "checkbox" ? e.target.checked : +e.target.value);
    });
    [].forEach.call(pop.querySelectorAll("[data-seg]"), function (b) {
      b.addEventListener("click", function () {
        [].forEach.call(pop.querySelectorAll('[data-seg="' + b.dataset.seg + '"]'), function (x) { x.setAttribute("aria-checked", x === b ? "true" : "false"); });
        self.Z.Settings.set(b.dataset.seg, b.dataset.val);
      });
    });
  };

  Training.prototype.applySettings = function () {
    var s = this.Z.Settings.all();
    this.s = s;
    this.boardEl.classList.toggle("qb--nocoords", !s.coords);
    this.root.style.setProperty("--pz-arrow-o", s.opacity);
    this.board.arrowWidth = s.width;
    this.board.drawArrows();
    if (this.p) {
      var o = s.whiteBottom ? "w" : this.player;
      if (o !== this.board.orientation) { this.board.setOrientation(o); this.redraw(); }
      this.markLast();
      this.renderStatus();
    }
  };

  /* ---------------- Puzzle flow ---------------- */
  Training.prototype.queue = function () {
    var self = this, lv = this.st.level;
    var ids = this.all.filter(function (p) { return lv === "all" || p.level === lv; }).map(function (p) { return p.id; });
    var q = this.st.queues[lv];
    if (q && q.order) {
      // puzzles added to the collection later join the current cycle; removed ones drop out
      var known = {};
      q.order = q.order.filter(function (id) { known[id] = 1; return !!self.byId[id]; });
      var extra = ids.filter(function (id) { return !known[id]; });
      if (extra.length) q.order = q.order.concat(shuffle(extra, Math.random));
    } else {
      q = this.st.queues[lv] = { order: [], pos: 0 };
    }
    if (q.pos >= q.order.length) {
      var cur = this.p && this.p.id;
      q.order = mixGoals(shuffle(ids.slice(), Math.random), this.byId);
      if (q.order.length > 1 && q.order[0] === cur) q.order.push(q.order.shift());
      q.pos = 0;
      q.cycle = (q.cycle || 0) + 1;
    }
    return q;
  };

  Training.prototype.next = function () {
    var q = this.queue();
    if (!q.order.length) return;
    var p = this.byId[q.order[q.pos++]];
    this.load(p, null);
  };

  /* ps: play state {id, played: [uci...], done, shown, mistakes, hints} */
  Training.prototype.load = function (p, saved) {
    this.clearTimers();
    this.p = p;
    this.ps = { id: p.id, played: [], done: false, shown: false, mistakes: 0, hints: 0 };
    this.chess = new root.Chess(p.fen);
    this.player = this.chess.turn();
    this.selected = null;
    this.board.setOrientation(this.s.whiteBottom ? "w" : this.player);
    this.board.setArrows([]);
    var self = this;
    if (saved && saved.played) {
      saved.played.forEach(function (u) { self.apply(u, true); });
      this.ps.played = saved.played.slice();
      this.ps.done = !!saved.done; this.ps.shown = !!saved.shown;
      this.ps.mistakes = saved.mistakes || 0;
    }
    this.redraw();
    this.markLast();
    this.feedback(this.ps.done ? (this.ps.shown ? this.t.shown : this.t.solved) : this.t.find, this.ps.done ? "ok" : "");
    this.renderStatus();
    this.store();
  };

  Training.prototype.store = function () { this.st.current = this.ps; this.save(); };
  Training.prototype.step = function () { return this.ps.played.length; };
  Training.prototype.expected = function () { return this.p.moves[this.step()]; };

  Training.prototype.apply = function (uci, quiet) {
    var m = this.chess.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] || "q" });
    if (m && !quiet && this.s.sound) tone(m.captured ? "capture" : "move");
    return m;
  };
  Training.prototype.redraw = function () { this.board.setFen(this.chess.fen()); };
  Training.prototype.lastUci = function () {
    var h = this.chess.history({ verbose: true });
    if (h.length) { var m = h[h.length - 1]; return m.from + m.to; }
    return this.p.last || null;
  };
  Training.prototype.markLast = function () {
    if (!this.p) return;
    this.board.clearMarks("is-last is-check");
    var u = this.lastUci();
    if (u && this.s.lastMove) { this.board.mark(u.slice(0, 2), "is-last"); this.board.mark(u.slice(2, 4), "is-last"); }
    if (this.chess.inCheck()) {
      var turn = this.chess.turn(), self = this;
      this.chess.board().forEach(function (row) { row.forEach(function (c) { if (c && c.type === "k" && c.color === turn) self.board.mark(c.square, "is-check"); }); });
    }
  };

  Training.prototype.renderStatus = function () {
    var t = this.t, s = this.s, p = this.p;
    var turn = this.box.querySelector("[data-turn]"), mis = this.box.querySelector("[data-mission]");
    turn.innerHTML = '<span class="pzt-dot pzt-dot--' + this.player + '" aria-hidden="true"></span>' + this.Z.esc(this.player === "w" ? t.white : t.black);
    mis.hidden = !s.mission;
    mis.textContent = t.goals[p.goal] || "";
    mis.className = "pzt-mission pzt-mission--" + p.goal;
    this.root.classList.toggle("is-done", this.ps.done);
    var nb = this.box.querySelector('[data-act="next"]');
    nb.classList.toggle("is-primary", this.ps.done);
    this.box.querySelector('[data-act="hint"]').disabled = this.ps.done;
    this.box.querySelector('[data-act="solution"]').disabled = this.ps.done;
  };

  Training.prototype.feedback = function (text, kind) {
    this.fb.textContent = text || "";
    this.fb.className = "pzt-feedback" + (kind ? " is-" + kind : "");
  };

  Training.prototype.act = function (a) {
    if (!this.p) return;
    if (a === "next") return this.next();
    if (a === "retry") return this.load(this.p, null);
    if (a === "hint") return this.hint();
    if (a === "solution") return this.solution();
  };

  Training.prototype.hint = function () {
    if (this.ps.done || this.busy) return;
    var u = this.expected();
    this.ps.hints++;
    this.board.clearMarks("is-hint");
    if (this.ps.hints === 1) {
      this.board.mark(u.slice(0, 2), "is-hint");
      this.feedback(this.t.hintTxt, "hint");
    } else {
      this.board.mark(u.slice(0, 2), "is-hint");
      this.board.setArrows([{ from: u.slice(0, 2), to: u.slice(2, 4), cls: "is-good" }]);
      this.feedback(this.t.hint2, "hint");
    }
  };

  Training.prototype.solution = function () {
    var self = this;
    if (this.ps.done) return;
    this.clearTimers();
    this.ps.shown = true;
    this.busy = true;
    this.unselect();
    this.feedback(this.t.shown, "hint");
    var go = function () {
      var u = self.expected();
      if (!u) { self.busy = false; self.ps.done = true; self.board.setArrows([]); self.renderStatus(); self.store(); return; }
      self.board.setArrows([{ from: u.slice(0, 2), to: u.slice(2, 4), cls: "is-good" }]);
      self.later(function () {
        self.board.setArrows([]);
        self.play(u, function () { self.later(go, 500); });
      }, 450);
    };
    go();
  };

  /* Animated move on the board, then fn() */
  Training.prototype.play = function (u, fn) {
    var self = this, before = this.chess.fen();
    var m = this.apply(u);
    if (!m) { if (fn) fn(); return; }
    this.ps.played.push(u);
    this.board.clearMarks("is-hint is-sel is-dot is-cap");
    var ms = ANIM_MS[this.s.anim] || 0;
    this.board.animate(m.from + m.to, this.chess.fen(), ms, function () {
      self.markLast();
      if (fn) fn();
    }, before);
  };

  Training.prototype.isRight = function (uci) {
    var e = this.expected();
    if (!e) return false;
    if (uci.slice(0, 4) === e.slice(0, 4) && (uci.length < 5 || e.length < 5 || uci[4] === e[4])) return true;
    // a different move that mates at once is right too
    var c = new root.Chess(this.chess.fen());
    var m = null;
    try { m = c.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] || "q" }); } catch (err) { m = null; }
    return !!(m && c.isCheckmate());
  };

  Training.prototype.tryMove = function (uci) {
    var self = this;
    if (this.ps.done || this.busy) return;
    var legal = this.legalFrom(uci.slice(0, 2)).indexOf(uci.slice(2, 4)) > -1;
    if (!legal) return;
    var e = this.expected();
    if (e && e.length === 5 && uci.slice(0, 4) === e.slice(0, 4)) uci = e;  // promotion piece of the solution
    if (!this.isRight(uci)) {
      this.ps.mistakes++;
      this.unselect();
      this.board.flash(uci.slice(2, 4), "is-bad", 650);
      if (this.s.sound) tone("bad");
      this.feedback(this.t.wrong, "bad");
      this.store();
      return;
    }
    this.busy = true;
    this.unselect();
    this.board.clearMarks("is-hint");
    this.board.setArrows([]);
    this.play(uci, function () {
      self.board.flash(uci.slice(2, 4), "is-ok", 650);
      if (self.chess.isCheckmate() || self.step() >= self.p.moves.length) return self.solved();
      self.feedback(self.t.right, "ok");
      self.later(function () {
        self.play(self.expected(), function () { self.busy = false; self.store(); });
      }, 380);
    });
  };

  Training.prototype.solved = function () {
    this.busy = false;
    this.ps.done = true;
    if (this.s.sound) tone("ok");
    this.feedback(this.ps.mistakes || this.ps.hints ? this.t.solved : this.t.solvedFirst, "ok");
    this.renderStatus();
    this.store();
  };

  /* ---------------- Input ---------------- */
  Training.prototype.legalFrom = function (sq) {
    return this.chess.moves({ square: sq, verbose: true }).map(function (m) { return m.to; });
  };
  Training.prototype.mine = function (sq) {
    var pc = this.chess.get(sq);
    return pc && pc.color === this.player && this.chess.turn() === this.player;
  };
  Training.prototype.canDrag = function (sq) {
    return !this.ps.done && !this.busy && this.s.method !== "click" && this.mine(sq);
  };
  Training.prototype.select = function (sq) {
    var self = this;
    this.unselect();
    this.selected = sq;
    this.board.mark(sq, "is-sel");
    if (this.s.legal) {
      this.chess.moves({ square: sq, verbose: true }).forEach(function (m) {
        self.board.mark(m.to, m.captured ? "is-cap" : "is-dot");
      });
    }
  };
  Training.prototype.unselect = function () { this.selected = null; this.board.clearMarks("is-sel is-dot is-cap"); };
  Training.prototype.onSquare = function (sq) {
    if (this.ps.done || this.busy) return;
    if (this.s.method === "drag") return;
    if (this.selected && this.selected !== sq && !this.mine(sq)) return this.tryMove(this.selected + sq);
    if (this.mine(sq)) { if (this.selected === sq) return this.unselect(); return this.select(sq); }
    this.unselect();
  };
  Training.prototype.onDrop = function (from, to) {
    if (this.s.method === "click") return;
    this.tryMove(from + to);
  };

  Training.prototype.shown = function () { if (this.board) this.board.drawArrows(); };

  root.QGZTraining = {
    UI: UI,
    mount: function (box, ctx) { var t = new Training(box, ctx); t.start(); return { el: box, shown: function () { t.shown(); } }; }
  };
})(window);
