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
      rotate: "Rotate board", hint: "Hint", solution: "Solution", retry: "Retry", next: "Next puzzle",
      find: "Find the best move.",
      tasks: { mate: "Find the checkmate.", material: "Find the move that wins material.", best: "Find the best move.", defence: "Find the best defence." },
      explore: "Explore", exFree: "Free analysis", exSf: "Play against Stockfish", exStart: "Start position", exReached: "Reached position",
      exUndo: "Undo", exRedo: "Redo", exEval: "Evaluation", exBack: "Back to puzzle", exLoading: "Stockfish is loading…",
      exThinking: "Stockfish is thinking…", exYour: "Your move.", exFreeTip: "Move the pieces of both sides freely.", exNoEngine: "Stockfish could not be started in this browser.",
      exMate: "Mate in ", exOver: "Game over.",
      report: "Report puzzle", reportIntro: "Something wrong with this puzzle? The position, the solution and your moves are sent with your report.",
      reportComment: "Comment (optional)", reportSend: "Send report", reportThanks: "Thank you! Your report has been sent.",
      reportFail: "The report could not be sent. Please try again later.", reportLimit: "You have already reported this puzzle, or sent many reports. Thank you!",
      reportEmail: "Send by email", cancel: "Cancel",
      boardSettings: "Board settings", interaction: "Interaction",
      share: "Share this puzzle", shareText: "Can you solve this chess puzzle?", copied: "Link copied", copyFail: "Copy this link:",
      right: "Correct! Keep going.", solved: "Solved!", solvedFirst: "Solved at the first try!",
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
      rotate: "Brett drehen", hint: "Tipp", solution: "Lösung", retry: "Nochmal", next: "Nächstes Puzzle",
      find: "Finde den besten Zug.",
      tasks: { mate: "Finde das Schachmatt.", material: "Finde den Zug, der Material gewinnt.", best: "Finde den besten Zug.", defence: "Finde die beste Verteidigung." },
      explore: "Erkunden", exFree: "Freie Analyse", exSf: "Gegen Stockfish spielen", exStart: "Startstellung", exReached: "Erreichte Stellung",
      exUndo: "Zurück", exRedo: "Vor", exEval: "Bewertung", exBack: "Zurück zum Puzzle", exLoading: "Stockfish wird geladen…",
      exThinking: "Stockfish denkt nach…", exYour: "Du bist am Zug.", exFreeTip: "Ziehe die Figuren beider Seiten frei.", exNoEngine: "Stockfish konnte in diesem Browser nicht gestartet werden.",
      exMate: "Matt in ", exOver: "Partie beendet.",
      report: "Puzzle melden", reportIntro: "Stimmt etwas mit diesem Puzzle nicht? Stellung, Lösung und deine Züge werden mit der Meldung gesendet.",
      reportComment: "Kommentar (freiwillig)", reportSend: "Meldung senden", reportThanks: "Danke! Deine Meldung wurde gesendet.",
      reportFail: "Die Meldung konnte nicht gesendet werden. Bitte versuche es später noch einmal.", reportLimit: "Du hast dieses Puzzle schon gemeldet oder viele Meldungen gesendet. Danke!",
      reportEmail: "Per E-Mail senden", cancel: "Abbrechen",
      boardSettings: "Brett", interaction: "Bedienung",
      share: "Dieses Puzzle teilen", shareText: "Kannst du dieses Schachpuzzle lösen?", copied: "Link kopiert", copyFail: "Kopiere diesen Link:",
      right: "Richtig! Weiter so.", solved: "Gelöst!", solvedFirst: "Beim ersten Versuch gelöst!",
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
    explore: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/><path d="M8.5 11h5M11 8.5v5"/>',
    undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>',
    redo: '<path d="m15 14 5-5-5-5"/><path d="M20 9H10a6 6 0 0 0 0 12h3"/>',
    start: '<path d="M6 5v14"/><path d="m18 6-8 6 8 6Z"/>',
    flag: '<path d="M5 21V4"/><path d="M5 4h11l-2 4 2 4H5"/>',
    share: '<path d="M12 15V3m0 0-4 4m4-4 4 4"/><path d="M8 10H6v11h12V10h-2"/>',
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
    this.st.res = this.st.res || {};   // per puzzle: n tries, f first and v latest result, l level, g goal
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
    var shared = this.sharedFromUrl();
    if (shared) { this.shared = true; return this.load(shared, null); }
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
      '<button type="button" class="pzx-iconbtn pzt-flag" data-flag aria-expanded="false" aria-label="' + E(t.report) + '" title="' + E(t.report) + '">' + ico("flag") + "</button>" +
      "</div>" +
      '<div class="pzt-boardcol"><div class="pzt-board" data-board></div>' +
      '<button type="button" class="pzx-iconbtn pzt-rotate" data-act="rotate" aria-label="' + E(t.rotate) + '" title="' + E(t.rotate) + '"><svg class="pzx-ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + root.QGZBoard.ROTATE_ICON + "</svg></button></div>" +
      '<div class="pzt-side">' +
      '<div class="pzt-status"><span class="pzt-turn" data-turn></span><span class="pzt-mission" data-mission hidden></span></div>' +
      '<p class="pzt-feedback" data-feedback role="status" aria-live="polite"></p>' +
      '<div class="pzt-actions">' +
      '<button type="button" class="pzt-btn" data-act="hint">' + ico("hint") + "<span>" + E(t.hint) + "</span></button>" +
      '<button type="button" class="pzt-btn" data-act="solution">' + ico("solution") + "<span>" + E(t.solution) + "</span></button>" +
      '<button type="button" class="pzt-btn" data-act="retry">' + ico("retry") + "<span>" + E(t.retry) + "</span></button>" +
      '<button type="button" class="pzt-btn pzt-btn--explore" data-act="explore" hidden>' + ico("explore") + "<span>" + E(t.explore) + "</span></button>" +
      '<span class="pzt-nextrow">' +
      '<button type="button" class="pzt-btn pzt-btn--next" data-act="next"><span>' + E(t.next) + "</span>" + ico("next") + "</button>" +
      '<button type="button" class="pzt-btn pzt-btn--share" data-act="share" aria-label="' + E(t.share) + '" title="' + E(t.share) + '">' + ico("share") + "</button>" +
      "</span>" +
      '<span class="pzt-toast" data-toast role="status" aria-live="polite" hidden></span>' +
      "</div>" +
      '<div class="pzt-ex" data-ex hidden>' +
      '<div class="pzt-mini pzt-ex__mode" role="radiogroup" aria-label="' + E(t.explore) + '">' +
      '<button type="button" role="radio" data-exmode="free" aria-checked="true">' + E(t.exFree) + "</button>" +
      '<button type="button" role="radio" data-exmode="sf" aria-checked="false">' + E(t.exSf) + "</button></div>" +
      '<p class="pzt-ex__eval" data-exeval hidden></p>' +
      '<div class="pzt-ex__bar">' +
      '<button type="button" class="pzx-iconbtn" data-ex-act="start" title="' + E(t.exStart) + '" aria-label="' + E(t.exStart) + '">' + ico("start") + "</button>" +
      '<button type="button" class="pzx-iconbtn" data-ex-act="reached" title="' + E(t.exReached) + '" aria-label="' + E(t.exReached) + '">' + ico("retry") + "</button>" +
      '<button type="button" class="pzx-iconbtn" data-ex-act="undo" title="' + E(t.exUndo) + '" aria-label="' + E(t.exUndo) + '">' + ico("undo") + "</button>" +
      '<button type="button" class="pzx-iconbtn" data-ex-act="redo" title="' + E(t.exRedo) + '" aria-label="' + E(t.exRedo) + '">' + ico("redo") + "</button>" +
      '<label class="pzt-ex__evalsw"><input type="checkbox" class="pzx-switch" data-ex-evalsw><span>' + E(t.exEval) + "</span></label>" +
      "</div>" +
      '<button type="button" class="pzt-btn pzt-ex__back" data-ex-act="back">' + ico("next") + "<span>" + E(t.exBack) + "</span></button>" +
      "</div>" +
      "</div>" +
      '<div class="pzt-pop pzt-reportpop" data-reportpop role="dialog" aria-label="' + E(t.report) + '" hidden>' +
      '<div class="pzt-pop__head"><strong>' + E(t.report) + '</strong><button type="button" class="pzx-iconbtn" data-rclose aria-label="' + E(t.close) + '">✕</button></div>' +
      '<div class="pzt-report" data-reportbox></div></div>' +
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
    [].forEach.call(this.box.querySelectorAll("[data-ex-act]"), function (b) {
      b.addEventListener("click", function () { self.exAct(b.dataset.exAct); });
    });
    [].forEach.call(this.box.querySelectorAll("[data-exmode]"), function (b) {
      b.addEventListener("click", function () { self.exMode(b.dataset.exmode); });
    });
    this.box.querySelector("[data-ex-evalsw]").addEventListener("change", function (e) { self.ex.eval = e.target.checked; self.exAnalyse(); });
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
    var sec = document.createElement("div");
    sec.className = "pzt-setrows";
    function sw(k) { return '<label class="pzt-row"><span>' + E(t[k]) + '</span><input type="checkbox" class="pzx-switch" data-set="' + k + '"' + (s[k] ? " checked" : "") + "></label>"; }
    function seg(k, opts) {
      return '<div class="pzt-row pzt-row--seg"><span>' + E(t[k]) + '</span><div class="pzt-mini" role="radiogroup" aria-label="' + E(t[k]) + '">' +
        opts.map(function (o) { return '<button type="button" role="radio" data-seg="' + k + '" data-val="' + o + '" aria-checked="' + (s[k] === o) + '">' + E(t[o]) + "</button>"; }).join("") + "</div></div>";
    }
    function range(k, min, max, step) { return '<label class="pzt-row pzt-row--range"><span>' + E(t[k]) + '</span><input type="range" min="' + min + '" max="' + max + '" step="' + step + '" data-set="' + k + '" value="' + s[k] + '"></label>'; }
    // desktop: grouped in Board settings and Interaction (CSS order); phones keep the list as it was
    sec.className = "pzt-setrows pzt-setrows--puzzles";
    sec.innerHTML = '<p class="pzx-setpop__h pzt-seth pzt-seth--board">' + E(this.t.boardSettings) + "</p>" +
      sw("mission") + sw("legal") + sw("lastMove") + sw("coords") + seg("anim", ["off", "fast", "normal"]) + seg("method", ["drag", "click", "both"]) +
      sw("whiteBottom") + sw("sound") + range("opacity", 0.2, 1, 0.05) + range("width", 0.06, 0.22, 0.01) +
      '<p class="pzx-setpop__h pzt-seth pzt-seth--interaction">' + E(this.t.interaction) + "</p>";
    sec.addEventListener("input", function (e) {
      var k = e.target.dataset.set;
      if (!k) return;
      self.Z.Settings.set(k, e.target.type === "checkbox" ? e.target.checked : +e.target.value);
    });
    [].forEach.call(sec.querySelectorAll("[data-seg]"), function (b) {
      b.addEventListener("click", function () {
        [].forEach.call(sec.querySelectorAll('[data-seg="' + b.dataset.seg + '"]'), function (x) { x.setAttribute("aria-checked", x === b ? "true" : "false"); });
        self.Z.Settings.set(b.dataset.seg, b.dataset.val);
      });
    });
    if (this.ctx.platform && this.ctx.platform.addSettings) this.ctx.platform.addSettings("puzzles", sec);
    // Report puzzle: flag button next to the difficulty
    var pop = this.box.querySelector("[data-reportpop]"), flag = this.box.querySelector("[data-flag]");
    function close() { pop.hidden = true; flag.setAttribute("aria-expanded", "false"); self.closeReport(); }
    this.closeReportPop = close;
    flag.addEventListener("click", function (e) { e.stopPropagation(); if (!pop.hidden) return close(); pop.hidden = false; flag.setAttribute("aria-expanded", "true"); self.openReport(); });
    pop.querySelector("[data-rclose]").addEventListener("click", close);
    document.addEventListener("click", function (e) { if (!pop.hidden && e.target.isConnected && !pop.contains(e.target) && !flag.contains(e.target)) close(); });
    pop.addEventListener("keydown", function (e) { if (e.key === "Escape") { close(); flag.focus(); } });
  };

  Training.prototype.applySettings = function () {
    var s = this.Z.Settings.all(), was = this.s;
    this.s = s;
    this.boardEl.classList.toggle("qb--nocoords", !s.coords);
    this.root.style.setProperty("--pz-arrow-o", s.opacity);
    this.board.arrowWidth = s.width;
    this.board.drawArrows();
    if (this.p) {
      var o = s.whiteBottom ? "w" : this.player;
      // a view chosen with Rotate board stays, unless "White always on bottom" itself changes
      if (o !== this.board.orientation && (!was || was.whiteBottom !== s.whiteBottom)) { this.board.setOrientation(o); this.redraw(); }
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
    this.shared = false;
    var q = this.queue();
    if (!q.order.length) return;
    var p = this.byId[q.order[q.pos++]];
    this.load(p, null);
  };

  /* ps: play state {id, played: [uci...], done, shown, mistakes, hints} */
  Training.prototype.load = function (p, saved) {
    this.clearTimers();
    if (this.ex) this.exStop(true);
    this.p = p;
    this.ps = { id: p.id, played: [], done: false, shown: false, mistakes: 0, hints: 0, tries: [] };
    this.chess = new root.Chess(p.fen);
    this.player = this.chess.turn();
    this.selected = null;
    this.board.setOrientation(this.s.whiteBottom ? "w" : this.player);
    this.board.setArrows([]);
    var self = this;
    if (saved && saved.played) {
      saved.played.forEach(function (u) { self.apply(u, true); });
      this.ps.played = saved.played.slice();
      this.ps.done = !!saved.done; this.ps.shown = !!saved.shown; this.ps.recorded = !!saved.done;
      this.ps.mistakes = saved.mistakes || 0;
      this.ps.tries = (saved.tries || []).slice(0, 30);
    }
    this.redraw();
    this.markLast();
    this.feedback(this.ps.done ? (this.ps.shown ? this.t.shown : this.t.solved) : this.task(), this.ps.done ? "ok" : "");
    this.renderStatus();
    this.store();
  };

  /* What to look for: the puzzle's own mission when "Show puzzle mission" is on */
  Training.prototype.task = function () {
    return (this.s.mission && this.t.tasks[this.p.goal]) || this.t.find;
  };
  /* Shared link: ?mode=puzzles&puzzle=<id> opens exactly that puzzle */
  Training.prototype.sharedFromUrl = function () {
    try {
      var u = new URL(root.location.href), id = u.searchParams.get("puzzle");
      if (!id) return null;
      u.searchParams.delete("puzzle");
      root.history.replaceState(root.history.state, "", u.pathname + u.search + u.hash);
      return this.byId[id] || null;
    } catch (e) { return null; }
  };
  Training.prototype.share = function () {
    if (!this.p) return;
    var self = this, t = this.t;
    var url = root.location.origin + root.location.pathname + "?mode=puzzles&puzzle=" + encodeURIComponent(this.p.id);
    function toast(text) {
      var el = self.box.querySelector("[data-toast]");
      el.textContent = text; el.hidden = false;
      clearTimeout(self.toastT);
      self.toastT = setTimeout(function () { el.hidden = true; }, text.length > 40 ? 6000 : 2200);
    }
    function copy() {
      var done = function () { toast(t.copied); }, fail = function () { toast(t.copyFail + " " + url); };
      if (root.navigator.clipboard && root.navigator.clipboard.writeText) return root.navigator.clipboard.writeText(url).then(done, function () { legacy() ? done() : fail(); });
      if (legacy()) done(); else fail();
    }
    function legacy() {
      try {
        var ta = document.createElement("textarea");
        ta.value = url; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";
        document.body.appendChild(ta); ta.select();
        var ok = document.execCommand("copy"); ta.remove(); return ok;
      } catch (e) { return false; }
    }
    if (root.navigator.share) {
      root.navigator.share({ title: "QGZ Chess Puzzles", text: t.shareText, url: url }).catch(function (e) { if (!e || e.name !== "AbortError") copy(); });
    } else copy();
  };

  Training.prototype.store = function () {
    if (this.shared) return; /* a puzzle opened from a shared link is not saved as progress */ this.st.current = this.ps; this.save(); };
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
    this.box.querySelector('[data-act="explore"]').hidden = !this.ps.done;
    if (!this.ps.done && !this.busy && !this.ps.hints && this.fb.className === "pzt-feedback") this.feedback(this.task(), "");
  };

  Training.prototype.feedback = function (text, kind) {
    this.fb.textContent = text || "";
    this.fb.className = "pzt-feedback" + (kind ? " is-" + kind : "");
  };

  Training.prototype.act = function (a) {
    if (!this.p) return;
    if (a === "share") return this.share();
    if (a === "next") return this.next();
    if (a === "explore") return this.exStart();
    if (a === "rotate") return this.board.rotate();   // only the view; the next puzzle starts with its own again
    if (a === "retry") {
      var side = this.board.orientation;
      this.load(this.p, null);
      if (side !== this.board.orientation) this.board.rotate();   // same puzzle: keep the chosen view
      return;
    }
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
      if (!u) { self.busy = false; self.ps.done = true; self.recordResult(); self.board.setArrows([]); self.renderStatus(); self.store(); return; }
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
      if (this.ps.tries.length < 30) this.ps.tries.push(this.step() + ":" + uci);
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

  /* Result of a finished try (for the skills and the exercises completed): 1 = solved alone at
     the first try, less with mistakes and hints, 0 = solution shown. Retries add a try. */
  Training.prototype.recordResult = function () {
    if (this.ps.recorded || !this.p || this.shared) return;
    this.ps.recorded = true;
    var ps = this.ps, v = ps.shown ? 0 : Math.max(.3, 1 - .15 * Math.min(ps.mistakes, 3) - .1 * Math.min(ps.hints, 3));
    var r = this.st.res[this.p.id] || { n: 0, s: 0 };
    if (!r.n) r.f = +v.toFixed(2);
    r.n++; r.s = +((r.s || 0) + v).toFixed(2); r.v = +v.toFixed(2); r.l = this.p.level; r.g = this.p.goal; r.at = Date.now();
    this.st.res[this.p.id] = r;
    this.save();
  };

  Training.prototype.solved = function () {
    this.busy = false;
    this.ps.done = true;
    this.recordResult();
    if (this.s.sound) tone("ok");
    this.feedback(this.ps.mistakes || this.ps.hints ? this.t.solved : this.t.solvedFirst, "ok");
    this.renderStatus();
    this.store();
  };

  /* ---------------- Explore (after solving): free analysis or a game against Stockfish ---------------- */
  // ex: {chess, line: [uci], pos, startFen, reachedFen, mode, eval}
  Training.prototype.exStart = function () {
    if (!this.ps.done || this.ex) return;
    this.clearTimers();
    this.unselect();
    var reached = this.chess.fen();
    this.ex = { startFen: this.p.fen, reachedFen: reached, base: reached, line: [], pos: 0, mode: "free", eval: false, chess: new root.Chess(reached) };
    this.box.querySelector("[data-ex-evalsw]").checked = false;
    this.root.classList.add("is-exploring");
    this.box.querySelector(".pzt-actions").hidden = true;
    this.box.querySelector("[data-ex]").hidden = false;
    this.exModeUi();
    this.exShow();
  };
  Training.prototype.exStop = function (quiet) {
    engine.cancel();
    this.ex = null;
    this.unselect();
    this.root.classList.remove("is-exploring");
    this.box.querySelector(".pzt-actions").hidden = false;
    this.box.querySelector("[data-ex]").hidden = true;
    this.box.querySelector("[data-exeval]").hidden = true;
    if (quiet) return;
    this.board.setArrows([]);
    this.redraw();
    this.markLast();
    this.feedback(this.ps.shown ? this.t.shown : this.t.solved, "ok");
    this.renderStatus();
  };
  Training.prototype.exMode = function (m) {
    if (!this.ex || this.ex.mode === m) return;
    this.ex.mode = m;
    this.exModeUi();
    this.exShow();
  };
  Training.prototype.exModeUi = function () {
    var m = this.ex.mode;
    [].forEach.call(this.box.querySelectorAll("[data-exmode]"), function (b) { b.setAttribute("aria-checked", b.dataset.exmode === m ? "true" : "false"); });
  };
  /* rebuild the position from base + line[0..pos] */
  Training.prototype.exReplay = function () {
    var e = this.ex;
    e.chess = new root.Chess(e.base);
    for (var i = 0; i < e.pos; i++) e.chess.move({ from: e.line[i].slice(0, 2), to: e.line[i].slice(2, 4), promotion: e.line[i][4] || "q" });
  };
  Training.prototype.exShow = function () {
    var e = this.ex, t = this.t;
    if (!e) return;
    this.board.setArrows([]);
    this.board.setFen(e.chess.fen());
    this.board.clearMarks("is-last is-check is-hint");
    var h = e.chess.history({ verbose: true }), last = h.length ? h[h.length - 1].from + h[h.length - 1].to : (e.pos ? e.line[e.pos - 1] : null);
    if (last && this.s.lastMove) { this.board.mark(last.slice(0, 2), "is-last"); this.board.mark(last.slice(2, 4), "is-last"); }
    var self = this;
    if (e.chess.inCheck()) e.chess.board().forEach(function (row) { row.forEach(function (c) { if (c && c.type === "k" && c.color === e.chess.turn()) self.board.mark(c.square, "is-check"); }); });
    this.box.querySelector('[data-ex-act="undo"]').disabled = e.pos === 0;
    this.box.querySelector('[data-ex-act="redo"]').disabled = e.pos >= e.line.length;
    if (e.chess.isGameOver()) this.feedback(t.exOver, "");
    else if (e.mode === "sf") this.feedback(e.chess.turn() === this.player ? t.exYour : t.exThinking, "");
    else this.feedback(t.exFreeTip, "");
    this.exAnalyse();
    if (e.mode === "sf" && e.chess.turn() !== this.player && !e.chess.isGameOver()) this.exEngineMove();
  };
  Training.prototype.exMine = function (sq) {
    var e = this.ex, pc = e && e.chess.get(sq);
    if (!pc || pc.color !== e.chess.turn()) return false;
    return e.mode === "free" || (pc.color === this.player && !this.exBusy);
  };
  Training.prototype.exMove = function (uci, fromEngine) {
    var e = this.ex;
    if (!e) return;
    var before = e.chess.fen(), m = null;
    try { m = e.chess.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] || "q" }); } catch (err) { m = null; }
    if (!m) return;
    if (this.s.sound) tone(m.captured ? "capture" : "move");
    var u = m.from + m.to + (m.promotion || "");
    if (e.line[e.pos] === u) e.pos++;                       // same as the next move: just step forward
    else { e.line = e.line.slice(0, e.pos); e.line.push(u); e.pos++; }   // a new variation
    var self = this;
    this.board.animate(m.from + m.to, e.chess.fen(), ANIM_MS[this.s.anim] || 0, function () { if (self.ex === e) self.exShow(); }, before);
  };
  Training.prototype.exAct = function (a) {
    var e = this.ex;
    if (!e) return;
    if (a === "back") return this.exStop();
    engine.cancel();
    this.exBusy = false;
    if (a === "start" || a === "reached") { e.base = a === "start" ? e.startFen : e.reachedFen; e.line = []; e.pos = 0; }
    else if (a === "undo" && e.pos > 0) {
      e.pos--;
      if (e.mode === "sf") { this.exReplay(); if (e.pos > 0 && e.chess.turn() !== this.player) e.pos--; }   // back to your own move
    }
    else if (a === "redo" && e.pos < e.line.length) e.pos++;
    this.exReplay();
    this.unselect();
    this.exShow();
  };
  Training.prototype.exEngineMove = function () {
    var self = this, e = this.ex, fen = e.chess.fen();
    this.exBusy = true;
    engine.run(fen, "go movetime 700", function (res) {
      if (self.ex !== e || e.chess.fen() !== fen) return;
      self.exBusy = false;
      if (res.error) return self.feedback(self.t.exNoEngine, "bad");
      if (res.best) self.exMove(res.best, true);
    }, function () { if (self.ex === e) self.feedback(self.t.exLoading, ""); });
  };
  Training.prototype.exAnalyse = function () {
    var self = this, e = this.ex, out = this.box.querySelector("[data-exeval]");
    if (!e || !e.eval) { out.hidden = true; return; }
    out.hidden = false;
    var fen = e.chess.fen(), white = e.chess.turn() === "w";
    if (e.chess.isCheckmate()) { out.textContent = white ? "0-1" : "1-0"; return; }
    if (e.chess.isGameOver()) { out.textContent = "½-½"; return; }
    if (e.mode === "sf" && e.chess.turn() !== this.player) return;   // the engine's own search shows the score
    out.textContent = "…";
    engine.run(fen, "go depth 14", function (res) {
      if (self.ex !== e || e.chess.fen() !== fen) return;
      if (res.error) { out.textContent = self.t.exNoEngine; return; }
      out.textContent = self.exScore(res, white);
    }, function () { out.textContent = self.t.exLoading; }, function (res) {
      if (self.ex === e && e.chess.fen() === fen) out.textContent = self.exScore(res, white);
    });
  };
  Training.prototype.exScore = function (res, white) {
    if (res.mate != null) { var m = white ? res.mate : -res.mate; return (m > 0 ? "+" : "−") + this.t.exMate + Math.abs(m); }
    if (res.cp == null) return "…";
    var v = (white ? res.cp : -res.cp) / 100;
    return (v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(v).toFixed(1);
  };

  /* Stockfish (stockfish.js 18 lite, single thread, GPL-3.0) runs in a Web Worker,
     loaded only when Explore needs it. One search at a time. */
  var engine = {
    w: null, ready: false, failed: false, job: null, queued: null, searching: false,
    url: function () {
      var host = document.querySelector("[data-pz-app]");
      return (host && host.getAttribute("data-pz-engine")) || "/js/vendor/stockfish/stockfish-18-lite-single.js";
    },
    boot: function () {
      if (this.w || this.failed) return;
      var self = this;
      try { this.w = new Worker(this.url()); } catch (err) { this.fail(); return; }
      this.w.onmessage = function (ev) { self.line(String(ev.data || "")); };
      this.w.onerror = function () { self.fail(); };
      this.w.postMessage("uci");
      this.w.postMessage("isready");
    },
    fail: function () {
      this.failed = true;
      if (this.w) try { this.w.terminate(); } catch (e) { /* gone */ }
      this.w = null;
      var j = this.job || this.queued;
      this.job = this.queued = null;
      if (j) j.done({ error: true });
    },
    line: function (l) {
      if (l === "readyok" && !this.ready) { this.ready = true; this.next(); return; }
      var j = this.job;
      if (!j) { if (l.indexOf("bestmove") === 0) { this.searching = false; this.next(); } return; }
      if (l.indexOf("info") === 0 && l.indexOf(" pv ") > 0) {
        var mm = / score mate (-?\d+)/.exec(l), cc = / score cp (-?\d+)/.exec(l);
        if (mm) { j.res.mate = +mm[1]; j.res.cp = null; } else if (cc) { j.res.cp = +cc[1]; j.res.mate = null; }
        if (j.info) j.info(j.res);
      } else if (l.indexOf("bestmove") === 0) {
        this.searching = false;
        this.job = null;
        var b = l.split(/\s+/)[1];
        j.res.best = b && b !== "(none)" ? b : null;
        j.done(j.res);
        this.next();
      }
    },
    run: function (fen, go, done, waiting, info) {
      this.queued = { fen: fen, go: go, done: done, info: info, res: {} };
      if (this.failed) { var q = this.queued; this.queued = null; return q.done({ error: true }); }
      if (!this.w) { this.boot(); if (waiting) waiting(); }
      if (this.job) { this.job = null; this.w.postMessage("stop"); return; }   // the next search starts after "bestmove"
      this.next();
    },
    next: function () {
      if (!this.ready || this.searching || !this.queued) return;
      var j = this.job = this.queued;
      this.queued = null;
      this.searching = true;
      this.w.postMessage("position fen " + j.fen);
      this.w.postMessage(j.go);
    },
    cancel: function () {
      this.queued = null;
      if (this.job && this.w) { this.job = null; this.w.postMessage("stop"); }
    }
  };

  /* ---------------- Report puzzle (Settings menu) ---------------- */
  var REPORTS = "qgz-pz-reports";
  Training.prototype.openReport = function () {
    var self = this, t = this.t, E = this.Z.esc, box = this.box.querySelector("[data-reportbox]");
    if (!this.p) return;
    box.innerHTML = '<p class="pzt-report__intro">' + E(t.reportIntro) + "</p>" +
      '<label class="pzt-report__lbl"><span>' + E(t.reportComment) + '</span><textarea maxlength="500" rows="3" data-rc></textarea></label>' +
      '<input type="text" class="pzt-report__hp" tabindex="-1" autocomplete="off" aria-hidden="true" data-hp>' +
      '<div class="pzt-report__row"><button type="button" class="pzt-btn is-primary" data-rs>' + E(t.reportSend) + '</button>' +
      '<button type="button" class="pzx-linkbtn" data-rx>' + E(t.cancel) + "</button></div>" +
      '<p class="pzt-report__msg" role="status" aria-live="polite" data-rm></p>';
    var opened = Date.now();
    box.querySelector("[data-rx]").addEventListener("click", function () { if (self.closeReportPop) self.closeReportPop(); });
    box.querySelector("[data-rs]").addEventListener("click", function () { self.sendReport(opened); });
    box.querySelector("[data-rc]").focus();
  };
  Training.prototype.closeReport = function () {
    var box = this.box.querySelector("[data-reportbox]");
    if (box) box.innerHTML = "";
  };
  Training.prototype.reportData = function (comment) {
    var p = this.p, ps = this.ps;
    return {
      puzzle_id: p.id, kind: p.goal, level: p.level, fen: p.fen, solution: p.moves.join(" ").slice(0, 200),
      user_moves: (ps.played.join(" ") + (ps.tries.length ? " | wrong: " + ps.tries.join(" ") : "")).trim().slice(0, 400),
      comment: comment.slice(0, 500), lang: this.lang === "de" ? "de" : "en", client_date: new Date().toISOString()
    };
  };
  Training.prototype.sendReport = function (opened) {
    var self = this, t = this.t, box = this.box.querySelector("[data-reportbox]");
    var msg = box.querySelector("[data-rm]"), btn = box.querySelector("[data-rs]");
    var comment = box.querySelector("[data-rc]").value.trim();
    var sent = {};
    try { sent = JSON.parse(localStorage.getItem(REPORTS) || "{}") || {}; } catch (e) { sent = {}; }
    var day = new Date().toISOString().slice(0, 10), today = Object.keys(sent).filter(function (k) { return sent[k] === day; }).length;
    function done(text, kind) { msg.textContent = text; msg.className = "pzt-report__msg is-" + kind; }
    // bots fill the hidden field or send at once; nobody needs more than 10 reports a day
    if (box.querySelector("[data-hp]").value || Date.now() - opened < 1500) return done(t.reportThanks, "ok");
    if (sent[this.p.id] || today >= 10) return done(t.reportLimit, "ok");
    var data = this.reportData(comment);
    var cfg = (root.QGZ_CONFIG && root.QGZ_CONFIG.supabase) || {};
    function mark() {
      sent[data.puzzle_id] = day;
      try { localStorage.setItem(REPORTS, JSON.stringify(sent)); } catch (e) { /* private mode */ }
    }
    if (!cfg.url || !cfg.anonKey) return this.reportByMail(data, done, mark);
    btn.disabled = true;
    fetch(cfg.url.replace(/\/$/, "") + "/rest/v1/puzzle_reports", {
      method: "POST",
      headers: { apikey: cfg.anonKey, Authorization: "Bearer " + cfg.anonKey, "Content-Type": "application/json", Prefer: "return=minimal" },
      body: JSON.stringify(data)
    }).then(function (r) {
      if (r.ok) { mark(); box.querySelector("[data-rc]").disabled = true; btn.hidden = true; return done(t.reportThanks, "ok"); }
      return r.text().then(function (body) {
        btn.disabled = false;
        if (/too many|already reported|daily limit/.test(body)) { mark(); return done(t.reportLimit, "ok"); }
        done(t.reportFail, "bad");
      });
    }).catch(function () { btn.disabled = false; done(t.reportFail, "bad"); });
  };
  Training.prototype.reportByMail = function (data, done, mark) {
    var to = (root.QGZ_CONFIG && root.QGZ_CONFIG.email) || "info@queensgambitzurich.ch";
    var body = Object.keys(data).map(function (k) { return k + ": " + data[k]; }).join("\n");
    root.location.href = "mailto:" + to + "?subject=" + encodeURIComponent(this.t.report) + "&body=" + encodeURIComponent(body);
    mark();
    done(this.t.reportThanks, "ok");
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
    if (this.ex) return this.s.method !== "click" && this.exMine(sq);
    return !this.ps.done && !this.busy && this.s.method !== "click" && this.mine(sq);
  };
  Training.prototype.select = function (sq) {
    var self = this;
    this.unselect();
    this.selected = sq;
    this.board.mark(sq, "is-sel");
    if (this.s.legal) {
      (this.ex ? this.ex.chess : this.chess).moves({ square: sq, verbose: true }).forEach(function (m) {
        self.board.mark(m.to, m.captured ? "is-cap" : "is-dot");
      });
    }
  };
  Training.prototype.unselect = function () { this.selected = null; this.board.clearMarks("is-sel is-dot is-cap"); };
  Training.prototype.onSquare = function (sq) {
    if (this.ex) {
      if (this.s.method === "drag") return;
      if (this.selected && this.selected !== sq && !this.exMine(sq)) { var f = this.selected; this.unselect(); return this.exMove(f + sq); }
      if (this.exMine(sq)) { if (this.selected === sq) return this.unselect(); return this.select(sq); }
      return this.unselect();
    }
    if (this.ps.done || this.busy) return;
    if (this.s.method === "drag") return;
    if (this.selected && this.selected !== sq && !this.mine(sq)) return this.tryMove(this.selected + sq);
    if (this.mine(sq)) { if (this.selected === sq) return this.unselect(); return this.select(sq); }
    this.unselect();
  };
  Training.prototype.onDrop = function (from, to) {
    if (this.s.method === "click") return;
    if (this.ex) { this.unselect(); return this.exMove(from + to); }
    this.tryMove(from + to);
  };

  Training.prototype.shown = function () { if (this.board) this.board.drawArrows(); };

  root.QGZTraining = {
    UI: UI,
    mount: function (box, ctx) { var t = new Training(box, ctx); t.start(); return { el: box, shown: function () { t.shown(); } }; }
  };
})(window);
