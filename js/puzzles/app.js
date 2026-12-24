/* QGZ Chess Puzzles: the puzzle page (/en/puzzles/, /aufgaben/).
   Four learning paths (tracks) with topics, exercises taught the Socratic
   way (questions first, then hints, then the solution) and a class mode for
   group lessons on a projector.

   Needs: js/vendor/chess.js, js/puzzles/pieces.js, js/puzzles/board.js,
   js/puzzles/core.js. Mounts on [data-pz-app]; the editor mounts it too:
   QGZPuzzles.mount(el, {lang, collection, only: puzzleId, embedded: true}).

   Inside the Chess Puzzles platform (js/puzzles/platform.js) it runs as
     opts.platform = "path"   the exercise player of the Learning Path: opts.list
                              (exercise ids of one unit), opts.startId,
                              opts.onSolved(id), opts.onChange({id, index})
                              opts.attempt(id) / opts.onAttempt(id, {m, h, q, w, s}): mistakes and help of a
                              try that is not finished yet, so that leaving the exercise does not erase them
     opts.platform = "class"  Class Mode: opts.startId, opts.onChange(state),
                              opts.onExit()
   The exercise logic is the same in every case. No cookies; the browser keeps
   only settings and the place reached (localStorage). */
(function (root) {
  "use strict";
  var P = root.QGZPuzzle;
  var KEYS = "Q A H M S R F B L O E U";

  var UI = {
    en: {
      white: "White to move", black: "Black to move", all: "All", level: "Level",
      levels: ["Easy", "Medium", "Hard"], of: "of", prev: "Previous", next: "Next exercise",
      question: "Ask me a question", questionN: "Question {n} of {t}", hint: "Hint", hintN: "Hint {n} of {t}",
      solution: "Show the solution", again: "Start again", answer: "Answer", think: "Think first",
      wrong: "Not this one. Look again.", notOption: "This move is not one of the answers. Compare the moves offered.", orBoard: "Choose an answer, or play the move on the board.", illegal: "That move is not possible here.",
      wrongSq: "Not this square.", foundSq: "Yes! {n} left.", solved: "Solved!",
      solvedFirst: "Solved at the first try!", shown: "Here is the solution.", shownAgain: "Start again and solve it yourself to complete this exercise.", yourTurn: "Your turn again.",
      reply: "Reply", takeaway: "Remember", moves: "Moves", line: "How we got here",
      replay: "Replay the moves", classMode: "Class mode", exit: "Exit", flip: "Flip board",
      boardOnly: "Board only", showText: "Show text", move: "Next move", explain: "Explanation",
      fullscreen: "Full screen", keys: "Keys", empty: "No exercises match this choice.",
      loading: "Loading exercises…", error: "The exercises could not be loaded. Please reload the page.",
      explore: "Explore position", exploreBack: "Back to the exercise", exploreUndo: "Undo",
      exploring: "Free play: move both colours to try your own ideas.",
      exploringLP: "Free play from the exercise position: move both colours to test your ideas. These moves do not count.",
      exploreReset: "Reset position",
      path: "Path", allPaths: "All paths", topic: "Topic", allLevels: "All levels", settings: "Settings", arrows: "Arrows", arrowWidth: "Arrow thickness",
      arrowOpacity: "Arrow transparency", install: "Install app", installIos: "Tap Share, then \u201cAdd to Home Screen\u201d.", installAndroid: "Open the browser menu (\u22ee), then \u201cAdd to Home screen\u201d or \u201cInstall app\u201d.",
      about: "About the puzzles", whyTitle: "One more question", close: "Close",
      good: "Good move! Is this the only good option, or is there another one?", onlyThis: "Only this one",
      onlyRight: "Right! This time there was only one good move.", allFound: "Well done: you found all the good moves!",
      moreLeft: "Not quite: there is another good move. Look again.", onlyWas: "The move you found was the only good one.",
      alsoRight: "Also right", stuck: "Stuck? Ask for a question or a hint.", opening: "Opening",
      exercise: "Exercise", goTo: "Go to exercise number", pick: "Choose an exercise", count: "{n} exercises", boardInput: "Moves on the board",
      on: "on", off: "off",
      act: { assessment: "Position assessment", candidates: "Candidate moves", plan: "Find the plan", mistake: "Find the mistake",
             opponent: "Opponent's perspective", prophylaxis: "Prophylactic thinking", play: "Play the position", compare: "Compare positions", game: "Game analysis" },
      followUp: "Follow-up question", correctNowWhy: "Correct move! Now answer the follow-up question.",
      contTitle: "The game continued", contPlay: "Play the continuation", compareWith: "Compare with"
    },
    de: {
      white: "Weiss am Zug", black: "Schwarz am Zug", all: "Alle", level: "Stufe",
      levels: ["Leicht", "Mittel", "Schwer"], of: "von", prev: "Zurück", next: "Nächste Aufgabe",
      question: "Stell mir eine Frage", questionN: "Frage {n} von {t}", hint: "Tipp", hintN: "Tipp {n} von {t}",
      solution: "Lösung zeigen", again: "Neu beginnen", answer: "Antwort", think: "Zuerst denken",
      wrong: "Nicht dieser. Schau noch einmal.", notOption: "Dieser Zug gehört nicht zu den Antworten. Vergleiche die angebotenen Züge.", orBoard: "Wähle eine Antwort oder spiel den Zug auf dem Brett.", illegal: "Dieser Zug ist hier nicht möglich.",
      wrongSq: "Nicht dieses Feld.", foundSq: "Ja! Noch {n}.", solved: "Gelöst!",
      solvedFirst: "Beim ersten Versuch gelöst!", shown: "Hier ist die Lösung.", shownAgain: "Beginne neu und löse sie selbst, um diese Aufgabe abzuschliessen.", yourTurn: "Du bist wieder am Zug.",
      reply: "Antwort", takeaway: "Merke", moves: "Züge", line: "So kam es zu dieser Stellung",
      replay: "Züge nachspielen", classMode: "Klassenmodus", exit: "Beenden", flip: "Brett drehen",
      boardOnly: "Nur Brett", showText: "Text zeigen", move: "Nächster Zug", explain: "Erklärung",
      fullscreen: "Vollbild", keys: "Tasten", empty: "Keine Aufgaben für diese Auswahl.",
      loading: "Aufgaben werden geladen…", error: "Die Aufgaben konnten nicht geladen werden. Bitte lade die Seite neu.",
      explore: "Stellung weiterspielen", exploreBack: "Zurück zur Aufgabe", exploreUndo: "Zug zurück",
      exploring: "Freies Spiel: Ziehe mit beiden Farben und probiere eigene Ideen aus.",
      exploringLP: "Freies Spiel ab der Aufgabenstellung: Ziehe mit beiden Farben und prüfe deine Ideen. Diese Züge zählen nicht.",
      exploreReset: "Stellung zurücksetzen",
      path: "Pfad", allPaths: "Alle Pfade", topic: "Thema", allLevels: "Alle Stufen", settings: "Einstellungen", arrows: "Pfeile", arrowWidth: "Pfeildicke",
      arrowOpacity: "Pfeiltransparenz", install: "App installieren", installIos: "Tippe auf Teilen und dann auf \u201eZum Home-Bildschirm\u201c.", installAndroid: "Öffne das Browsermenü (\u22ee) und wähle \u201eZum Startbildschirm hinzufügen\u201c oder \u201eApp installieren\u201c.",
      about: "Über die Aufgaben", whyTitle: "Noch eine Frage", close: "Schliessen",
      good: "Guter Zug! Ist das die einzige gute Möglichkeit, oder gibt es noch eine?", onlyThis: "Nur dieser Zug",
      onlyRight: "Richtig! Diesmal gab es nur einen guten Zug.", allFound: "Gut gemacht: Du hast alle guten Züge gefunden!",
      moreLeft: "Nicht ganz: Es gibt noch einen guten Zug. Schau noch einmal.", onlyWas: "Dein gefundener Zug war der einzige gute.",
      alsoRight: "Auch richtig", stuck: "Kommst du nicht weiter? Frag nach einer Frage oder einem Tipp.", opening: "Eröffnung",
      exercise: "Aufgabe", goTo: "Zu Aufgabe Nummer", pick: "Aufgabe wählen", count: "{n} Aufgaben", boardInput: "Züge auf dem Brett",
      on: "an", off: "aus",
      act: { assessment: "Stellung bewerten", candidates: "Kandidatenzüge", plan: "Finde den Plan", mistake: "Finde den Fehler",
             opponent: "Aus Sicht des Gegners", prophylaxis: "Prophylaktisch denken", play: "Spiel die Stellung", compare: "Stellungen vergleichen", game: "Partieanalyse" },
      followUp: "Folgefrage", correctNowWhy: "Richtiger Zug! Beantworte jetzt die Folgefrage.",
      contTitle: "So ging die Partie weiter", contPlay: "Fortsetzung nachspielen", compareWith: "Vergleiche mit"
    }
  };
  /* Universal icons for the most frequent actions (24x24, stroke). */
  var ICONS = {
    prev: '<path d="M15 5l-7 7 7 7"/>',
    next: '<path d="M9 5l7 7-7 7"/>',
    restart: '<path d="M4 4v6h6"/><path d="M5.6 15a7 7 0 1 0 1.3-7.6L4 10"/>',
    undo: '<path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>',
    replay: '<path d="M8 5v14l11-7z"/>',
    board: '<rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M8 20h8M12 16v4"/>'
  };
  function icon(name) {
    return '<svg class="pz-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + ICONS[name] + "</svg>";
  }
  var SAN_DE = { N: "S", B: "L", R: "T", Q: "D", K: "K" };

  /* Sound (Learning Path, Settings → Interaction): short tones made in the browser */
  var actx = null;
  function tone(kind) {
    try {
      actx = actx || new (root.AudioContext || root.webkitAudioContext)();
      var f = { move: [520, .05], ok: [880, .12], bad: [200, .16] }[kind] || [500, .05];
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

  /* Report a problem (Learning Path): same reports table as the Puzzles mode */
  var REPORT_UI = {
    en: { link: "Report a problem", title: "Report a problem", what: "What is wrong?", comment: "Comment (optional)", send: "Send report", cancel: "Cancel",
          intro: "The exercise, its position and your moves are sent with your report.",
          kinds: { position: "Chess position", question: "Question", answer: "Answers", explanation: "Explanation", translation: "Translation", other: "Something else" },
          thanks: "Thank you! Your report has been sent.", fail: "The report could not be sent. Please try again later.", limit: "You have already reported this exercise, or sent many reports. Thank you!" },
    de: { link: "Problem melden", title: "Problem melden", what: "Was stimmt nicht?", comment: "Kommentar (freiwillig)", send: "Meldung senden", cancel: "Abbrechen",
          intro: "Die Aufgabe, ihre Stellung und deine Züge werden mit der Meldung gesendet.",
          kinds: { position: "Schachstellung", question: "Frage", answer: "Antworten", explanation: "Erklärung", translation: "Übersetzung", other: "Etwas anderes" },
          thanks: "Danke! Deine Meldung wurde gesendet.", fail: "Die Meldung konnte nicht gesendet werden. Bitte versuche es später noch einmal.", limit: "Du hast diese Aufgabe schon gemeldet oder viele Meldungen gesendet. Danke!" }
  };
  var REPORTS = "qgz-pz-reports";

  var SETTINGS_KEY = "qgz-puzzles-settings";
  var DEFAULTS = { arrows: true, width: 0.1, opacity: 0.5 };
  function loadSettings() {
    if (root.QGZPz) {
      var c = root.QGZPz.Settings.all();
      return { arrows: c.arrows !== false, width: +c.width || DEFAULTS.width, opacity: +c.opacity || DEFAULTS.opacity,
               legal: c.legal !== false, lastMove: c.lastMove !== false, coords: c.coords !== false, method: c.method || "both", sound: !!c.sound, anim: c.anim || "fast" };
    }
    var o = {};
    try { o = JSON.parse(root.localStorage.getItem(SETTINGS_KEY) || "{}") || {}; } catch (e) { o = {}; }
    return { arrows: o.arrows !== false, width: +o.width || DEFAULTS.width, opacity: +o.opacity || DEFAULTS.opacity };
  }
  function saveSettings(st) {
    if (root.QGZPz) { ["arrows", "width", "opacity"].forEach(function (k) { root.QGZPz.Settings.set(k, st[k]); }); return; }
    try { root.localStorage.setItem(SETTINGS_KEY, JSON.stringify(st)); } catch (e) { /* storage unavailable */ } }

  /* Last exercise reached (kept only in this browser, never sent anywhere) */
  var POS_KEY = "qgz-puzzles-last";
  function loadPos() {
    try { var o = JSON.parse(root.localStorage.getItem(POS_KEY) || "null"); return o && o.id ? o : null; } catch (e) { return null; }
  }
  function savePos(o) { try { root.localStorage.setItem(POS_KEY, JSON.stringify(o)); } catch (e) { /* storage unavailable */ } }

  // Android/Chrome install prompt can fire before the page script mounts
  var installEvent = null;
  root.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); installEvent = e; root.dispatchEvent(new Event("qgz-installable")); });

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
    this.textOff = !!this.opts.textOff;
    this.boardInput = this.opts.boardInput !== false;
    this.timers = [];
    this.settings = loadSettings();
  }

  App.prototype.tx = function (o) { return P.text(o, this.lang); };
  App.prototype.san = function (s) { return this.lang === "de" ? s.replace(/[NBRQK]/g, function (c) { return SAN_DE[c]; }) : s; };

  /* ---------------- Loading ---------------- */
  App.prototype.start = function () {
    var self = this;
    if (this.opts.collection) return this.init(this.opts.collection);
    this.host.innerHTML = '<p class="pz-empty">' + esc(this.t.loading) + "</p>";
    fetch(this.opts.url || "/data/puzzles.json", /[?&]v=/.test(this.opts.url || "") ? {} : { cache: "no-cache" })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (col) { self.init(col); })
      .catch(function () { self.host.innerHTML = '<p class="pz-empty">' + esc(self.t.error) + "</p>"; });
  };

  App.prototype.init = function (col) {
    // exercises of the Learning Path's final Review & Practice units stay in the Learning Path only
    if (this.opts.platform !== "path" && col.puzzles.some(function (p) { return p.final; })) col = Object.assign({}, col, { puzzles: col.puzzles.filter(function (p) { return !p.final; }) });
    this.col = col;
    this.tracks = col.tracks;
    if (this.opts.platform) return this.initPlatform();
    var q = new URLSearchParams(root.location.search);
    var want = this.opts.only || q.get("p");
    // No exercise in the link: continue where this browser stopped last time
    var saved = (!want && !q.get("track") && !this.opts.embedded) ? loadPos() : null;
    if (saved) want = saved.id;
    var first = want && col.puzzles.filter(function (p) { return p.id === want; })[0];
    var tr = saved && first ? (saved.track === "all" ? "all" : first.track)
      : q.get("track") === "all" ? "all" : (first ? first.track : q.get("track"));
    if (tr !== "all" && !this.tracks.some(function (t) { return t.id === tr; })) tr = this.tracks[0].id;
    this.filter.track = tr;
    if (saved && first) {
      this.filter.topic = saved.topic || "all";
      this.filter.level = +saved.level || 0;
      if (!this.inTrackTopic(first) || (this.filter.level && first.level !== this.filter.level)) { this.filter.topic = "all"; this.filter.level = 0; }
    }
    this.build();
    this.applyFilter(first ? first.id : null);
    if (q.get("class") === "1" && !this.opts.embedded) this.enterClass();
  };

  App.prototype.initPlatform = function () {
    var o = this.opts, col = this.col, want = o.startId;
    var byId = {};
    col.puzzles.forEach(function (p) { byId[p.id] = p; });
    if (o.platform === "path") {
      this.unit = (o.list || []).map(function (id) { return byId[id]; }).filter(Boolean);
      this.build();
      this.applyFilter(want && byId[want] ? want : null);
      return;
    }
    // class mode: every exercise of every path, as before
    var first = want && byId[want];
    this.filter.track = first ? first.track : this.tracks[0].id;
    this.build();
    this.applyFilter(first ? first.id : null);
    this.enterClass();
    if (o.flipped && this.puzzle) this.act("f");
    if (this.textOff) this.root.classList.add("pz--textoff");
    this.renderActions();
  };
  App.prototype.changed = function () {
    if (!this.opts.onChange || !this.puzzle) return;
    this.opts.onChange(this.opts.platform === "class"
      ? { id: this.puzzle.id, boardInput: this.boardInput, textOff: this.textOff, flipped: this.board.orientation !== this.s.player }
      : { id: this.puzzle.id, index: this.index });
  };
  App.prototype.destroy = function () {
    this.destroyed = true;
    this.clearTimers();
    if (this.keyHandler) document.removeEventListener("keydown", this.keyHandler);
    if (this.classMode) {
      document.documentElement.classList.remove("pz-classmode");
      try { if (document.fullscreenElement) document.exitFullscreen(); } catch (e) { /* ignore */ }
      if (this.placeholder && this.placeholder.parentNode) this.placeholder.remove();
    }
    if (this.root && this.root.parentNode) this.root.remove();
  };

  /* ---------------- Layout ---------------- */
  App.prototype.build = function () {
    var self = this, t = this.t;
    this.host.innerHTML = "";
    this.root = el("div", "pz" + (this.opts.embedded ? " pz--embedded" : "") + (this.opts.platform ? " pz--" + this.opts.platform : ""));
    this.host.appendChild(this.root);

    if (!this.opts.embedded && !this.opts.platform) {
      this.trackNav = el("div", "pz-tracks");
      this.trackNav.setAttribute("role", "tablist");
      var allBtn = el("button", "pz-track pz-track--all",
        '<span class="pz-track__title">' + esc(t.allPaths) + "</span>" +
        '<span class="pz-track__n">' + esc(fmt(t.count, { n: self.col.puzzles.length })) + "</span>");
      allBtn.type = "button"; allBtn.dataset.track = "all"; allBtn.setAttribute("role", "tab");
      allBtn.addEventListener("click", function () { self.filter.track = "all"; self.filter.topic = "all"; self.applyFilter(); });
      this.trackNav.appendChild(allBtn);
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
      var row = el("div", "pz-filterrow");
      row.appendChild(this.levelBar);
      bar.appendChild(this.topicBar); bar.appendChild(row);
      this.root.appendChild(bar);

      // Phones: compact selectors instead of cards and chips
      this.selBar = el("div", "pz-selects");
      this.selBar.innerHTML =
        '<label><span class="pz-visually-hidden">' + esc(t.path) + '</span><select data-s="track"></select></label>' +
        '<label><span class="pz-visually-hidden">' + esc(t.topic) + '</span><select data-s="topic"></select></label>' +
        '<label><span class="pz-visually-hidden">' + esc(t.level) + '</span><select data-s="level"></select></label>';
      this.root.appendChild(this.selBar);
      this.selBar.addEventListener("change", function (e) {
        var k = e.target.dataset.s, v = e.target.value;
        if (k === "track") { self.filter.track = v; self.filter.topic = "all"; }
        if (k === "topic") self.filter.topic = v;
        if (k === "level") self.filter.level = +v;
        self.applyFilter();
      });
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
    this.inputBtn.addEventListener("click", function () { self.boardInput = !self.boardInput; self.renderInputBtn(); self.changed(); });
    this.renderInputBtn();

    var main = el("div", "pz-main");
    this.main = main;
    var wrap = el("div", "pz-board-wrap");
    this.boardEl = el("div", "pz-board");
    wrap.appendChild(this.boardEl);
    var under = el("div", "pz-under");
    this.boardBar = el("div", "pz-boardbar");
    under.appendChild(this.boardBar);
    // Learning Path: these settings are in the Settings menu of the top bar
    if (this.opts.platform !== "path") under.appendChild(this.buildSettings());
    wrap.appendChild(under);
    main.appendChild(wrap);

    this.actions = el("div", "pz-actions");
    this.panel = el("section", "pz-panel");
    this.panel.setAttribute("aria-live", "polite");
    if (this.opts.platform === "path") {
      // Learning Path: previous | progress | next above the exercise card, the actions under it
      this.navRow = el("div", "pz-navrow");
      this.navRow.innerHTML = '<span class="pz-navrow__prev"></span><div class="pz-navrow__mid"></div><span class="pz-navrow__next"></span>';
      this.navMid = this.navRow.querySelector(".pz-navrow__mid");
      main.appendChild(this.navRow);
      main.appendChild(this.panel);
      this.tools = el("div", "pz-actions pz-tools");
      under.insertBefore(this.tools, this.boardBar);
      this.actRow = el("div", "pz-actrow");
      this.actRow.appendChild(this.actions);
      main.appendChild(this.actRow);
    } else {
      main.appendChild(this.actions);
      main.appendChild(this.panel);
    }
    this.root.appendChild(main);

    this.board = new root.QGZBoard(this.boardEl, {
      lang: this.lang, label: this.lang === "de" ? "Schachbrett" : "Chessboard",
      onSquare: function (sq) { self.onSquare(sq); },
      onDrop: function (a, b) { self.onDrop(a, b); },
      canDrag: function (sq) { return (self.settings.method || "both") !== "click" && self.canMoveFrom(sq); },
      onDragStart: function (sq) { self.selectSq(sq); }
    });

    this.applySettings();
    if (this.opts.platform === "path" && root.QGZPz) {
      root.QGZPz.Settings.on(function () { if (self.destroyed) return; self.settings = loadSettings(); self.applySettings(); });
      this.buildReport(main);
    }
    if (!this.opts.embedded && !this.opts.platform) { this.setupIntro(); this.setupInstall(); }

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
  // track "all" = one path through every category; then a topic is "track/topic".
  App.prototype.inTrackTopic = function (p) {
    var f = this.filter;
    if (f.track !== "all" && p.track !== f.track) return false;
    if (f.topic === "all") return true;
    if (f.topic.indexOf("/") > -1) return p.track + "/" + p.topic === f.topic;
    return p.topic === f.topic;
  };
  App.prototype.applyFilter = function (wantId) {
    var self = this, f = this.filter;
    var tr = this.tracks.filter(function (x) { return x.id === f.track; })[0];
    // Exercises per level in the chosen path and topic: an empty level is disabled,
    // and a level that became empty after a topic change falls back to "all".
    var inTopic = this.col.puzzles.filter(function (p) { return self.inTrackTopic(p); });
    this.levelCount = [inTopic.length, 0, 0, 0];
    inTopic.forEach(function (p) { if (p.level >= 1 && p.level <= 3) self.levelCount[p.level]++; });
    if (f.level && !this.levelCount[f.level]) f.level = 0;
    if (this.trackNav) {
      [].forEach.call(this.trackNav.children, function (b) { b.setAttribute("aria-selected", b.dataset.track === f.track ? "true" : "false"); });
      this.topicBar.innerHTML = "";
      var topics = [{ id: "all", title: null }];
      (tr ? [tr] : self.tracks).forEach(function (x) {
        x.topics.forEach(function (tp) { topics.push({ id: tr ? tp.id : x.id + "/" + tp.id, track: x.id, topic: tp.id, title: tp.title }); });
      });
      topics.forEach(function (tp) {
        var n = self.col.puzzles.filter(function (p) {
          return (!tr || p.track === tr.id) && (tp.id === "all" || (p.track === tp.track && p.topic === tp.topic));
        }).length;
        if (!n) return;
        var b = el("button", "pz-chip", esc(tp.title ? self.tx(tp.title) : self.t.all) + ' <span class="pz-chip__n">' + n + "</span>");
        b.type = "button";
        b.setAttribute("aria-pressed", f.topic === tp.id ? "true" : "false");
        b.addEventListener("click", function () { self.filter.topic = tp.id; self.applyFilter(); });
        self.topicBar.appendChild(b);
      });
      [].forEach.call(this.levelBar.querySelectorAll("[data-level]"), function (b) {
        var lv = +b.dataset.level, empty = lv > 0 && !self.levelCount[lv];
        b.setAttribute("aria-pressed", lv === f.level ? "true" : "false");
        b.disabled = empty;
        if (empty) b.setAttribute("aria-disabled", "true"); else b.removeAttribute("aria-disabled");
      });
    }
    if (this.selBar) this.fillSelBar(tr);
    var all = this.col.puzzles;
    if (this.opts.only) this.list = all.filter(function (p) { return p.id === self.opts.only; });
    else if (this.unit) this.list = this.unit;
    else this.list = all.filter(function (p) {
      return self.inTrackTopic(p) && (!f.level || p.level === f.level);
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
    if (!this.opts.embedded && !this.opts.only && !this.opts.platform) {
      try {
        var u = new URL(root.location.href), had = u.searchParams.get("track");
        if (f.track === "all") u.searchParams.set("track", "all"); else u.searchParams.delete("track");
        if (had !== u.searchParams.get("track")) root.history.replaceState(null, "", u.pathname + u.search);
      } catch (e) { /* ignore */ }
    }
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
    if (this.opts.platform) return this.changed();
    if (!this.opts.embedded && !this.opts.only) savePos({ id: this.puzzle.id, track: this.filter.track, topic: this.filter.topic, level: this.filter.level });
    if (!quiet && !this.opts.embedded) this.updateUrl();
  };
  App.prototype.updateUrl = function () {
    if (this.opts.platform) return;
    try {
      var u = new URL(root.location.href);
      u.searchParams.set("p", this.puzzle.id);
      if (this.filter.track === "all") u.searchParams.set("track", "all"); else u.searchParams.delete("track");
      if (this.classMode) u.searchParams.set("class", "1"); else u.searchParams.delete("class");
      root.history.replaceState(null, "", u.pathname + u.search);
    } catch (e) { /* ignore */ }
  };

  /* ---------------- One exercise ---------------- */
  /* Learning Path: a "Finish ..." button once a unit, checkpoint or review is complete */
  App.prototype.setFinish = function (label, fn) { this.finishAct = label ? { label: label, fn: fn } : null; if (this.actions) this.renderActions(); };
  App.prototype.clearTimers = function () { this.timers.forEach(clearTimeout); this.timers = []; };
  App.prototype.later = function (fn, ms) {
    var self = this, id = setTimeout(function () {
      self.timers = self.timers.filter(function (x) { return x !== id; });
      fn();
      if (!self.timers.length && !self.classMode && self.actions && !self.destroyed) self.renderActions();
    }, ms);
    this.timers.push(id);
  };

  App.prototype.load = function (p, again) {
    this.clearTimers();
    if (this.board.stop) this.board.stop();
    this.exploring = null; this.exploreSaved = null;
    if (this.root) this.root.classList.remove("pz--exploring");
    if (this.panel) this.panel.inert = false;
    this.puzzle = p;
    this.s = P.start(p);
    this.qShown = 0; this.hShown = 0; this.answersShown = {};
    if (this.closeReport) this.closeReport(); this.whyDone = false; this.whyPicked = []; this.whyWrong = 0; this.explainForced = false; this.reported = false; this.pendingFeedback = null; this.pendingComplete = null;
    this.scrollKey = null;
    this.carried = false;
    this.wasTried = !!(this.opts.tried && this.opts.tried(p.id));
    var att = this.opts.attempt && !again && this.opts.attempt(p.id);
    if (att) {                                       // left before the end: mistakes and help of that try stay
      this.s.mistakes = att.m || 0; this.s.subopt = att.s || 0; this.whyWrong = att.w || 0;
      this.qShown = Math.min(att.q || 0, (p.questions || []).length); this.hShown = Math.min(att.h || 0, (p.hints || []).length);
      this.carried = true;
    }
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
      '<span class="pz-stars" title="' + esc(t.level + " " + p.level) + '">' + "★★★★".slice(0, p.level) + '<span class="pz-stars__off">' + (this.opts.platform === "path" ? "★★★★".slice(p.level) : "★★★".slice(Math.min(p.level, 3))) + "</span></span>" +
      (p.activity && t.act ? '<span class="pz-activity">' + esc(t.act[p.activity]) + "</span>" : "") +
      (p.opening ? '<span class="pz-opening">' + esc(this.tx(p.opening)) + "</span>" : "") + "</div>";
    html += '<h2 class="pz-title" tabindex="-1">' + esc(this.tx(p.title)) + "</h2>";
    if (p.line && p.line.length) html += '<p class="pz-line"><span class="pz-visually-hidden">' + esc(t.line) + ": </span>" + esc(this.san(P.lineSan(p))) + "</p>";
    if (p.game) html += '<p class="pz-game">' + esc(p.game.white + " – " + p.game.black + (p.game.event ? ", " + p.game.event : "") + " " + p.game.year) + "</p>";
    html += '<p class="pz-task">' + esc(this.tx(p.task)) + "</p>";
    if (p.compare) html += '<figure class="pz-compare"><div class="pz-compare__board" data-compare></div><figcaption><strong>' + esc(t.compareWith) + ":</strong> " + esc(this.tx(p.compare.label)) + "</figcaption></figure>";
    if (this.opts.platform !== "path" || p.answer.type !== "squares") html += '<p class="pz-turn"><span class="pz-turn__dot pz-turn__dot--' + s.player + '" aria-hidden="true"></span>' + esc(s.player === "w" ? t.white : t.black) + "</p>";

    if (p.answer.type === "choice") {
      if (this.boardChoice() && !s.done && !this.revealed && !s.picked.length) html += '<p class="pz-orboard">' + esc(t.orBoard) + "</p>";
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

    var wb = p.answer.whyBest, needWhy = this.needWhy();
    if (needWhy || (wb && this.whyDone && s.done)) {
      var lastW = this.whyPicked[this.whyPicked.length - 1];
      html += '<div class="pz-why' + (needWhy ? " is-active" + (this.whyPicked.length ? "" : " is-new") : " is-done") + '"><p class="pz-why__h">' + esc(t.followUp) + '</p><p class="pz-why__q">' + esc(this.tx(wb.q)) + '</p><div class="pz-options">';
      wb.options.forEach(function (o) {
        var picked = self.whyPicked.indexOf(o.id) > -1;
        html += '<button type="button" class="pz-option pz-option--sm' + (picked ? (o.ok ? " is-right" : " is-wrong") : "") + '" data-why="' + esc(o.id) + '"' + (picked ? ' aria-disabled="true"' : "") + ">" +
          '<span class="pz-option__label">' + esc(self.tx(o.label)) + "</span>" +
          (picked && o.why && o.id === lastW ? '<span class="pz-option__why">' + esc(self.tx(o.why)) + "</span>" : "") + "</button>";
      });
      html += "</div></div>";
    }
    if ((s.done || this.revealed) && !needWhy) {
      html += '<div class="pz-explain"><p>' + esc(this.tx(p.explanation)) + "</p>" +
        (p.takeaway ? '<p class="pz-takeaway"><strong>' + esc(t.takeaway) + ":</strong> " + esc(this.tx(p.takeaway)) + "</p>" : "") + "</div>";
      var cont = P.continuationSan ? P.continuationSan(p) : [];
      if (cont.length) html += '<div class="pz-cont"><p><strong>' + esc(t.contTitle) + ":</strong> " + esc(this.san(cont.map(function (m) { return m.san; }).join(" "))) + '</p><button type="button" class="pz-linkbtn" data-cont>' + esc(t.contPlay) + "</button></div>";
    }
    var focusKey = this.focusKey();
    this.panel.innerHTML = html;
    this.panel.classList.toggle("is-done", s.done);
    var cmp = this.panel.querySelector("[data-compare]");
    if (cmp && root.QGZBoard) { var mb = new root.QGZBoard(cmp, { lang: this.lang, label: t.compareWith }); mb.setOrientation(this.classMode ? s.player : this.board.orientation); mb.setFen(p.compare.fen); this.compareBoard = mb; cmp.setAttribute("aria-readonly", "true"); }
    var cb = this.panel.querySelector("[data-cont]");
    if (cb) cb.addEventListener("click", function () { self.playContinuation(); });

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
    var focus = this.classMode && this.panel.querySelector(".pz-why, .pz-confirm, .pz-feedback");
    if (focus && focus.scrollIntoView) focus.scrollIntoView({ block: "nearest" });
    this.phoneScroll();
    [].forEach.call(this.panel.querySelectorAll("[data-why]"), function (b) {
      b.addEventListener("click", function () { self.pickWhy(b.dataset.why); });
    });
    var ob = this.panel.querySelector("[data-only]");
    if (ob) ob.addEventListener("click", function () { self.confirmOnly(); });
    [].forEach.call(this.panel.querySelectorAll("[data-ans]"), function (b) {
      b.addEventListener("click", function () { self.answersShown[+b.dataset.ans] = true; self.render(); });
    });
    this.renderActions();
    this.renderBoardBar();
    this.refocus(focusKey);
    if (this.hShown && this.carried) { this.carried = false; this.showHintMarks(); }
    this.keepAttempt();
  };
  /* Keyboard and screen readers (Learning Path): the card is drawn again after every step, so the focus
     goes back to the same button; if that button is gone, to what has just appeared */
  App.prototype.focusKey = function () {
    var a = document.activeElement;
    if (this.opts.platform !== "path" || !a || !this.root.contains(a) || a.closest(".qb")) return null;
    var k = ["data-opt", "data-why", "data-act", "data-ans", "data-only"].filter(function (x) { return a.hasAttribute(x); })[0];
    return k ? { sel: "[" + k + '="' + a.getAttribute(k) + '"]', act: a.getAttribute("data-act") } : a === this.panel.querySelector(".pz-title") ? { sel: ".pz-title" } : null;
  };
  App.prototype.refocus = function (k) {
    if (!k) return;
    var x = k.act === "next" || k.act === "prev" || k.act === "next2" ? null : this.root.querySelector(k.sel);
    if (k.act === "next" || k.act === "prev" || k.act === "next2") x = this.panel.querySelector(".pz-title");
    else if (!x || (x.getAttribute("aria-disabled") === "true" && this.s.done)) {
      x = this.panel.querySelector(".pz-why.is-active .pz-why__q, .pz-explain") || this.panel.querySelector(".pz-feedback, .pz-asked li:last-child") || this.panel.querySelector(".pz-title");
    }
    if (!x) return;
    if (x.tagName !== "BUTTON") x.setAttribute("tabindex", "-1");
    x.focus({ preventScroll: true });
  };
  App.prototype.keepAttempt = function () {
    if (!this.opts.onAttempt || this.reported || this.revealed) return;
    var s = this.s, x = { m: s.mistakes || 0, h: this.hShown || 0, q: this.qShown || 0, w: this.whyWrong || 0, s: s.subopt || 0 };
    if (x.m + x.h + x.q + x.w + x.s) this.opts.onAttempt(this.puzzle.id, x);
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
      html += btn("s", "S", t.explain, (this.s.done || this.revealed) && !this.needWhy());
      html += ibtn("r", "R", "restart", t.again, false);
      if (this.s.done) html += btn(this.exploring ? "ex" : "e", "E", this.exploring ? t.exploreBack : t.explore, false);
      if (this.exploring) html += ibtn("u", "U", "undo", t.exploreUndo, !this.exploring.history().length);
      html += btn("f", "F", t.flip, false);
      html += btn("b", "B", this.textOff ? t.showText : t.boardOnly, false);
      if (p.line && p.line.length) html += ibtn("l", "L", "replay", t.replay, false);
      html += '<span class="pz-actions__nav">' + ibtn("prev", "←", "prev", t.prev, false) + ibtn("next", "→", "next", t.next, false) + "</span>";
    } else if (this.navRow) {
      // Learning Path: previous and next sit above the card; under it: finish, help
      var nextCls = this.s.done || this.revealed ? "btn--primary" : "btn--ghost";
      this.navRow.querySelector(".pz-navrow__prev").innerHTML = ibtn("prev", "", "prev", t.prev, false);
      this.navRow.querySelector(".pz-navrow__next").innerHTML = ibtn("next", "", "next", t.next, false, nextCls);
      [].forEach.call(this.navRow.querySelectorAll("[data-act]"), function (b) {
        b.addEventListener("click", function () { if (b.getAttribute("aria-disabled") !== "true") self.act(b.dataset.act); });
      });
      // phones: a second "Next exercise" under the explanation, the one above the card is out of sight by then
      if (!this.finishAct && (this.s.done || this.revealed) && !this.needWhy() && this.list.length > 1) html += btn("next2", "", t.next, false, null, "btn--primary");
      if (this.finishAct) html += btn("fin", "", this.finishAct.label, false, null, "btn--primary pz-act--finishbtn");
      if (st) {
        var lb = st.kind === "q" ? (this.qShown ? fmt(t.questionN, st) : t.question) : st.kind === "h" ? fmt(t.hintN, st) : t.solution;
        html += btn("help", "", lb, !!this.exploring, null, st.kind === "s" ? "btn--ghost" : this.finishAct ? "btn--ghost" : "btn--primary");
      }
      // under the board: start again (once solved), explore the position; Report a problem stays at the end of that row
      this.tools.innerHTML = (!st && !this.exploring ? '<button type="button" class="btn btn--ghost btn--sm pz-act pz-act--r pz-act--again" data-act="r">' + icon("restart") + "<span>" + esc(t.again) + "</span></button>" : "") +
        '<span class="pz-explore-row">' + btn(this.exploring ? "ex" : "e", "", this.exploring ? t.exploreBack : t.explore, !this.exploring && this.timers.length > 0, null, "btn--ghost btn--sm") +
        (this.exploring ? ibtn("u", "", "undo", t.exploreUndo, !this.exploring.history().length, "btn--ghost btn--sm") +
          ibtn("x", "", "restart", t.exploreReset, !this.exploring.history().length, "btn--ghost btn--sm") : "") + "</span>";
      [].forEach.call(this.tools.querySelectorAll("[data-act]"), function (b) {
        b.addEventListener("click", function () { if (b.getAttribute("aria-disabled") !== "true") self.act(b.dataset.act); });
      });
    } else {
      html += ibtn("prev", "", "prev", t.prev, false);
      if (st) {
        var label = st.kind === "q" ? (this.qShown ? fmt(t.questionN, st) : t.question) : st.kind === "h" ? fmt(t.hintN, st) : t.solution;
        html += btn("help", "", label, !!this.exploring, null, st.kind === "s" ? "btn--ghost" : "btn--primary");
      } else {
        if (!this.exploring) html += ibtn("r", "", "restart", t.again, false);   // exploring: Reset position takes its place
      }
      html += ibtn("next", "", "next", t.next, false, this.s.done || this.revealed ? "btn--primary" : "btn--ghost");
      // Learning Path: free exploration of the exercise position at any time
      html += '<span class="pz-explore-row">' + btn(this.exploring ? "ex" : "e", "", this.exploring ? t.exploreBack : t.explore, !this.exploring && this.timers.length > 0, null, "btn--ghost btn--sm") +
        (this.exploring ? ibtn("u", "", "undo", t.exploreUndo, !this.exploring.history().length, "btn--ghost btn--sm") +
          ibtn("x", "", "restart", t.exploreReset, !this.exploring.history().length, "btn--ghost btn--sm") : "") + "</span>";

    }
    this.actions.innerHTML = html;
    // before the exercise is solved, Explore position gets its own line on phones
    this.actions.classList.toggle("pz-actions--open", !this.classMode && !this.s.done);
    [].forEach.call(this.actions.querySelectorAll("[data-act]"), function (b) {
      b.addEventListener("click", function () { if (b.getAttribute("aria-disabled") !== "true") self.act(b.dataset.act); });
    });
    /* Icon button: the label goes to aria-label and title (localized). */
    function ibtn(act, key, name, label, disabled, cls) {
      return '<button type="button" class="btn ' + (cls || "btn--ghost") + ' pz-act pz-act--icon pz-act--' + act + '" data-act="' + act + '"' +
        (disabled ? ' aria-disabled="true"' : "") + ' aria-label="' + esc(label) + '" title="' + esc(label) + (key ? " (" + key + ")" : "") + '">' +
        (key ? '<kbd class="pz-kbd" aria-hidden="true">' + key + "</kbd>" : "") + icon(name) + "</button>";
    }
    function btn(act, key, label, disabled, aria, cls) {
      return '<button type="button" class="btn ' + (cls || "btn--ghost") + ' pz-act pz-act--' + act + '" data-act="' + act + '"' +
        (disabled ? ' aria-disabled="true"' : "") + (aria ? ' aria-label="' + esc(aria) + '"' : "") + ">" +
        (key ? '<kbd class="pz-kbd" aria-hidden="true">' + key + "</kbd>" : "") + "<span>" + esc(label) + "</span></button>";
    }
  };

  App.prototype.renderBoardBar = function () {
    var n = this.index + 1, tot = this.list.length, solved = this.solvedIds[this.puzzle.id];
    // Learning Path: the counter above the card is enough, no exercise number here
    var html = this.navRow ? "" : '<span class="pz-count">' + esc(this.t.exercise) + ' <input type="number" class="pz-count__n" data-pz-jump inputmode="numeric" min="1" max="' + tot + '" value="' + n + '" aria-label="' + esc(this.t.goTo) + '" title="' + esc(this.t.goTo) + '"> ' + esc(this.t.of) + " " + tot + (solved ? ' <span class="pz-count__ok" aria-hidden="true">✓</span>' : "") + "</span>";
    if (!this.classMode && this.puzzle.line && this.puzzle.line.length) html += '<button type="button" class="pz-iconbtn" data-replay aria-label="' + esc(this.t.replay) + '" title="' + esc(this.t.replay) + '">' + icon("replay") + "</button>";
    this.boardBar.innerHTML = html;
    var self = this, rb = this.boardBar.querySelector("[data-replay]");
    if (rb) rb.addEventListener("click", function () { self.replayLine(); });
    // Tap the number, type another one, Enter: jump straight to that exercise
    var jn = this.boardBar.querySelector("[data-pz-jump]");
    if (jn) {
      jn.addEventListener("focus", function () { jn.select(); });
      jn.addEventListener("keydown", function (e) { e.stopPropagation(); if (e.key === "Enter") jn.blur(); if (e.key === "Escape") { jn.value = n; jn.blur(); } });
      jn.addEventListener("change", function () {
        var v = parseInt(jn.value, 10);
        if (!(v >= 1 && v <= tot) || v === n) { jn.value = n; return; }
        self.go(v - 1);
      });
    }
    var cn = this.classBar.querySelector("[data-pz-n]");
    if (cn) cn.textContent = n + " / " + tot;
  };

  /* Learning Path: view from the other side. Only the view: the next exercise starts with its own again. */
  App.prototype.rotateBoard = function () {
    this.board.rotate();
    if (this.compareBoard && this.panel.contains(this.compareBoard.el)) this.compareBoard.rotate();
  };

  /* ---------------- Actions ---------------- */
  App.prototype.act = function (a) {
    var p = this.puzzle;
    if (a === "next2") a = "next";
    if (a === "next") {
      if (this.opts.onEnd && this.index === this.list.length - 1 && this.opts.onEnd()) return;   // the end of the unit: say what is missing
      this.go(this.index + 1); return this.scrollToBoard();
    }
    if (a === "prev") { this.go(this.index - 1); return this.scrollToBoard(); }
    if (a === "r") {
      var side = this.board.orientation;
      this.load(p, true);
      if (!this.classMode && side !== this.board.orientation) this.rotateBoard();   // same exercise: keep the chosen view
      return this.scrollToBoard();
    }
    if (a === "f") { this.board.setOrientation(this.board.orientation === "w" ? "b" : "w"); this.markLast(P.lastMove(this.s) || (p.line && p.line[p.line.length - 1])); this.showHintMarks(); return this.changed(); }
    if (a === "b") { this.textOff = !this.textOff; this.root.classList.toggle("pz--textoff", this.textOff); this.changed(); return this.renderActions(); }
    if (a === "l") return this.replayLine();
    if (a === "e") return this.startExplore();
    if (a === "ex") return this.stopExplore();
    if (a === "u") return this.exploreUndo();
    if (a === "x" && !this.classMode) return this.exploreReset();
    if (a === "fin") { if (this.finishAct) this.finishAct.fn(); return; }
    if (this.exploring && !this.classMode && /^(help|q|a|h|m|s|r)$/.test(a)) return;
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
    if (a === "s") { this.revealed = true; this.explainForced = true; if (this.pendingComplete) { var pc = this.pendingComplete; this.pendingComplete = null; this.pendingFeedback = null; pc(); } this.render(); this.showSolutionMarks(); }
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
    this.report(false);
    this.revealed = true;
    var shown = this.t.shown + (this.opts.platform === "path" ? " " + this.t.shownAgain : "");
    this.feedback = { kind: "hint", text: shown };
    if (a.type === "move") {
      var step = function () {
        var mv = P.nextSolutionMove(self.s);
        if (!mv) { self.render(); return; }
        self.playMove(mv, true);
        self.later(step, 1400);
      };
      this.load(this.puzzle, true);
      this.reported = true;                          // the result (solution shown) is already recorded
      this.revealed = true;
      this.feedback = { kind: "hint", text: shown };
      this.render();
      this.later(step, 500);
      return;
    }
    this.render();
    this.showSolutionMarks();
  };

  /* The game continuation from the exercise position (after solving), then back. */
  App.prototype.playContinuation = function () {
    var self = this, p = this.puzzle;
    var cont = P.continuationSan(p);
    if (!cont.length) return;
    this.clearTimers();
    var c = new root.Chess(P.positionOf(p)), i = 0;
    this.board.setArrows([]); this.board.clearMarks();
    this.board.setFen(c.fen());
    var step = function () {
      if (i >= cont.length) return;
      var u = cont[i++].uci;
      c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] || "q" });
      self.board.setFen(c.fen());
      self.board.clearMarks("is-last"); self.board.mark(u.slice(0, 2), "is-last"); self.board.mark(u.slice(2, 4), "is-last");
      self.later(step, 900);
    };
    this.later(step, 400);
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
  /* Learning Path: a choice whose answers are all moves can also be answered on the board */
  App.prototype.boardChoice = function () {
    var a = this.puzzle && this.puzzle.answer;
    return this.opts.platform === "path" && !!a && a.type === "choice" && a.options.every(function (o) { return o.move; });
  };
  App.prototype.targetsOf = function (sq) {
    if (this.exploring) return this.exploreTargets(sq);
    if (!this.boardChoice()) return P.targets(this.s, sq);
    if (this.s.done || this.revealed) return [];
    var c = this.s.chess, seen = {};
    return c.moves({ square: sq, verbose: true }).map(function (m) { return m.to; }).filter(function (x) { return seen[x] ? false : (seen[x] = true); });
  };
  App.prototype.playChoice = function (uci) {
    var o = this.puzzle.answer.options.filter(function (x) { return x.move.slice(0, 4) === uci.slice(0, 4); })[0];
    if (o) return this.pick(o.id);
    this.board.flash(uci.slice(2, 4), "is-bad", 650);
    this.feedback = { kind: "hint", text: this.t.notOption };
    this.render();
  };
  App.prototype.canMoveFrom = function (sq) {
    if (this.classMode && !this.boardInput) return false;
    if (this.exploring) return this.exploreTargets(sq).length > 0;
    return this.puzzle && (this.puzzle.answer.type === "move" || this.boardChoice()) && this.targetsOf(sq).length > 0;
  };
  App.prototype.selectSq = function (sq) {
    var self = this;
    this.selected = sq;
    this.board.clearMarks("is-sel is-dot is-cap");
    this.board.mark(sq, "is-sel");
    this.targetsOf(sq).forEach(function (t) { self.board.mark(t, self.board.pieces[t] ? "is-cap" : "is-dot"); });
  };
  App.prototype.unselect = function () { this.selected = null; this.board.clearMarks("is-sel is-dot is-cap"); };

  App.prototype.onSquare = function (sq) {
    var a = this.puzzle && this.puzzle.answer;
    if ((this.settings.method || "both") === "drag" && a && (a.type === "move" || this.boardChoice()) && !this.exploring) return;
    if (this.exploring) return this.exploreSquare(sq);
    if (!a || this.s.done) return;
    if (this.classMode && !this.boardInput) return;
    if (a.type === "squares") return this.tapSquare(sq);
    if (this.boardChoice()) {
      if (this.selected && this.selected !== sq && this.targetsOf(this.selected).indexOf(sq) > -1) { var f0 = this.selected; this.unselect(); return this.playChoice(f0 + sq); }
      if (this.selected !== sq && this.canMoveFrom(sq)) return this.selectSq(sq);
      return this.unselect();
    }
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
    if (this.exploring) { if (this.exploreTargets(from).indexOf(to) > -1) this.exploreMove(from + to); return; }
    if (this.boardChoice()) { if (this.targetsOf(from).indexOf(to) > -1) this.playChoice(from + to); return; }
    if (P.targets(this.s, from).indexOf(to) < 0) return;
    this.playMove(from + to + (P.isPromotion(this.s, from, to) ? "q" : ""));
  };

  /* Piece animations (Settings), Learning Path only: the piece glides, then the position is shown */
  App.prototype.glide = function (uci, fen) {
    var ms = this.opts.platform === "path" ? { off: 0, fast: 140, normal: 260 }[this.settings.anim] || 0 : 0;
    this.board.stop();
    if (ms) this.board.animate(uci, fen, ms); else this.board.setFen(fen);
  };
  App.prototype.playMove = function (uci, byTeacher) {
    var self = this, t = this.t, p = this.puzzle;
    var before = P.fen(this.s);
    var r = P.tryMove(this.s, uci);
    if (!r.ok && r.reason === "good") {
      this.board.flash(uci.slice(2, 4), "is-good", 900);
      this.feedback = { kind: "good", text: this.tx(r.note) };
      return this.render();
    }
    if (!r.ok) {
      this.board.flash(uci.slice(2, 4), "is-bad", 650);
      if (this.settings.sound) tone("bad");
      var note = r.note ? this.tx(r.note) : (r.reason === "illegal" ? t.illegal : t.wrong);
      if (r.reason === "wrong" && !r.note && this.s.mistakes >= 2 && this.helpStage()) note += " " + t.stuck;
      this.feedback = { kind: "bad", text: note };
      return this.render();
    }
    // Show the player's move first, the reply a moment later
    var mid = new root.Chess(before);
    mid.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] || "q" });
    this.glide(uci, mid.fen());
    this.board.clearMarks("is-hint is-last is-check");
    this.board.mark(uci.slice(0, 2), "is-last"); this.board.mark(uci.slice(2, 4), "is-last");
    this.board.setArrows([]);
    if (this.settings.sound) tone(r.done ? "ok" : "move");
    if (r.done) this.finish(byTeacher);
    else this.feedback = { kind: "ok", text: t.yourTurn };
    this.render();
    if (r.reply) {
      this.later(function () {
        self.glide(r.reply.uci, P.fen(self.s));
        self.markLast(r.reply.uci);
        if (self.settings.sound) tone("move");
        if (!self.s.done) {
          var mine = self.s.log.filter(function (m) { return m.by === "player"; }).length;
          var prompt = p.prompts && p.prompts[mine - 1];
          self.feedback = { kind: prompt ? "hint" : "ok", text: t.reply + ": " + self.san(r.reply.san) + ". " + (prompt ? self.tx(prompt) : t.yourTurn) };
        }
        self.render();
      }, 550);
    } else {
      var k = P.inCheckSquare(this.s);
      if (k) this.board.mark(k, "is-check");
    }
  };

  /* Learning Path: one result per exercise load (for Review & Practice and skills) */
  App.prototype.report = function (solved) {
    if (this.reported || !this.opts.onResult) return;
    this.reported = true;
    var s = this.s;
    this.opts.onResult({ id: this.puzzle.id, solved: solved, mistakes: s.mistakes || 0,
      hints: this.hShown || 0, questions: this.qShown || 0, why: this.whyWrong || 0, subopt: s.subopt || 0,
      quality: this.quality(solved) });
  };
  /* Quality of one try, for the skills (1 only for the right answer at the first go, alone):
       choices with n options        a wrong first pick gives -1/(n-1), whatever follows: so guessing
                                     is worth nothing on average (formula scoring) and lucky guesses
                                     are cancelled by unlucky ones; right at the first pick: 1
       moves and squares             1 − 0.5 per mistake (two mistakes: 0)
       solution shown                0 (or the negative value of a wrong pick)
       then, from a positive value,  0.25 per hint, 0.10 per guiding question, 0.25 per wrong answer to
       minus                         the follow-up question, 0.15 per suboptimal (valid but not aimed) move */
  App.prototype.quality = function (solved) {
    var a = this.puzzle.answer, s = this.s, m = s.mistakes || 0, q;
    if (a.type === "choice" && m > 0) return -Math.round(1000 / (Math.max(2, (a.options || []).length) - 1)) / 1000;
    if (!solved) return 0;
    q = a.type === "choice" ? 1 : Math.max(0, 1 - .5 * m);
    q -= .25 * (this.hShown || 0) + .1 * (this.qShown || 0) + .25 * (this.whyWrong || 0) + .15 * (s.subopt || 0);
    return Math.round(Math.max(0, Math.min(1, q)) * 1000) / 1000;
  };
  App.prototype.finish = function (byTeacher) {
    var shown = byTeacher || this.revealed || this.revealedMove, self = this;
    var complete = function () {
      self.report(!shown);
      if (!shown) self.solvedIds[self.puzzle.id] = true;
      if (!shown && self.opts.onSolved) { var id = self.puzzle.id, cb = self.opts.onSolved; setTimeout(function () { cb(id); }, 0); }
    };
    // Learning Path: the exercise counts as completed once the follow-up question is answered
    if (!shown && this.opts.platform === "path" && this.puzzle.answer.whyBest && !this.whyDone && !this.explainForced) this.pendingComplete = complete;
    else complete();
    this.feedback = { kind: "ok", text: shown ? this.t.shown + (this.opts.platform === "path" ? " " + this.t.shownAgain : "") : (this.s.mistakes === 0 && !this.hShown && !this.s.goodTried && !(this.opts.platform === "path" && (this.qShown || this.wasTried)) ? this.t.solvedFirst : this.t.solved) };
    // with a follow-up question, the final message waits until it is answered
    if (!shown && this.opts.platform === "path" && this.puzzle.answer.whyBest && !this.whyDone && !this.explainForced) {
      this.pendingFeedback = this.feedback;
      this.feedback = { kind: "ok", text: this.t.correctNowWhy };
    }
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

  /* ---------------- Free play after solving ---------------- */
  /* Learning Path: at any time, from the exercise's starting position (side to move as in the
     exercise); nothing played here counts and the exercise comes back exactly as it was.
     Class Mode: after solving, from the reached position (unchanged). */
  App.prototype.startExplore = function () {
    var lp = !this.classMode;
    if (!lp && !this.s.done) return;
    if (lp && this.timers.length) return;           // a move is still being shown
    this.board.stop();
    if (lp) {
      var marks = {};
      ["is-hint", "is-last", "is-check", "is-good", "is-bad", "is-target"].forEach(function (c) { marks[c] = []; });
      var cells = this.board.cells || {};
      Object.keys(cells).forEach(function (sq) { Object.keys(marks).forEach(function (c) { if (cells[sq].classList.contains(c)) marks[c].push(sq); }); });
      this.exploreSaved = { feedback: this.feedback, arrows: (this.board.arrowList || []).slice(), marks: marks };
      this.exploreFrom = this.s.startFen;
    } else {
      this.clearTimers();
      this.exploreSaved = null;
      this.exploreFrom = P.fen(this.s);
    }
    this.unselect();
    this.exploring = new root.Chess(this.exploreFrom);
    this.root.classList.add("pz--exploring");
    if (lp) this.panel.inert = true;               // answers and questions wait until "Back to the exercise"
    this.board.setFen(this.exploreFrom);
    this.board.setArrows([]);
    this.board.clearMarks("is-hint is-sel is-dot is-cap is-last is-check is-good is-bad is-target");
    this.feedback = { kind: "hint", text: lp ? this.t.exploringLP : this.t.exploring };
    this.render();
    this.scrollToBoard();
  };
  App.prototype.stopExplore = function () {
    if (!this.exploring) return;
    var saved = this.exploreSaved;
    this.exploring = null; this.exploreSaved = null;
    this.root.classList.remove("pz--exploring");
    this.panel.inert = false;
    this.unselect();
    this.board.stop();
    this.board.setFen(P.fen(this.s));
    if (saved) {
      var self = this;
      this.board.clearMarks("is-last is-check");
      Object.keys(saved.marks).forEach(function (c) { saved.marks[c].forEach(function (sq) { self.board.mark(sq, c); }); });
      this.board.setArrows(saved.arrows);
      this.feedback = saved.feedback;
    } else {
      this.markLast(P.lastMove(this.s));
      this.feedback = null;
    }
    this.render();
  };
  App.prototype.exploreReset = function () {
    if (!this.exploring) return;
    this.unselect();
    this.exploring = new root.Chess(this.exploreFrom);
    this.afterExplore(null);
  };
  App.prototype.exploreTargets = function (sq) {
    var c = this.exploring, pc = c && c.get(sq);
    if (!pc || pc.color !== c.turn()) return [];
    return c.moves({ square: sq, verbose: true }).map(function (m) { return m.to; });
  };
  App.prototype.exploreSquare = function (sq) {
    if (this.classMode && !this.boardInput) return;
    if (this.selected && this.selected !== sq && this.exploreTargets(this.selected).indexOf(sq) > -1) {
      var from = this.selected; this.unselect(); return this.exploreMove(from + sq);
    }
    if (this.exploreTargets(sq).length) return this.selectSq(sq);
    this.unselect();
  };
  App.prototype.exploreMove = function (uci) {
    var c = this.exploring, pc = c.get(uci.slice(0, 2)), m;
    var promo = pc && pc.type === "p" && (uci[3] === "8" || uci[3] === "1") ? "q" : undefined;
    try { m = c.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: promo }); } catch (e) { m = null; }
    if (!m) return;
    this.afterExplore(m.from + m.to, true);
  };
  App.prototype.exploreUndo = function () {
    if (!this.exploring || !this.exploring.history().length) return;
    this.exploring.undo();
    var h = this.exploring.history({ verbose: true }), last = h[h.length - 1];
    this.afterExplore(last ? last.from + last.to : null);
  };
  App.prototype.afterExplore = function (uci, played) {
    var c = this.exploring;
    if (played) this.glide(uci, c.fen()); else { this.board.stop(); this.board.setFen(c.fen()); }
    this.board.clearMarks("is-last is-check");
    if (uci) { this.board.mark(uci.slice(0, 2), "is-last"); this.board.mark(uci.slice(2, 4), "is-last"); }
    if (c.inCheck()) {
      var b = c.board(), turn = c.turn();
      for (var r = 0; r < 8; r++) for (var f = 0; f < 8; f++) { var x = b[r][f]; if (x && x.type === "k" && x.color === turn) this.board.mark("abcdefgh"[f] + (8 - r), "is-check"); }
    }
    var self = this, sans = c.history();
    var text = (this.classMode ? this.t.exploring : this.t.exploringLP) + (sans.length ? " " + this.t.moves + ": " + sans.map(function (x) { return self.san(x); }).join(" ") : "");
    this.feedback = { kind: "hint", text: text };
    this.render();
  };

  /* ---------------- Phones: bring the result into view ---------------- */
  App.prototype.isPhone = function () {
    return !this.classMode && !this.opts.embedded && root.matchMedia && root.matchMedia("(max-width: 767px)").matches;
  };
  App.prototype.reduced = function () { return root.matchMedia && root.matchMedia("(prefers-reduced-motion: reduce)").matches; };
  /* After solving, a "good move" hint, a follow-up question or the explanation:
     scroll gently so it is visible (the Next button sits just above it). */
  App.prototype.phoneScroll = function () {
    var s = this.s, f = this.feedback;
    var key = [s.done, this.needWhy(), this.whyDone, this.revealed, f && f.kind === "good" ? f.text : "", this.panel.querySelector(".pz-confirm") ? "c" : ""].join("|");
    var interesting = s.done || this.revealed || (f && f.kind === "good") || this.panel.querySelector(".pz-confirm");
    if (key === this.scrollKey) return;
    this.scrollKey = key;
    if (!interesting || !this.isPhone()) return;
    var target = this.panel.querySelector(".pz-why, .pz-explain") || this.panel.querySelector(".pz-confirm") || this.panel.querySelector(".pz-feedback");
    if (!target) return;
    var behavior = this.reduced() ? "auto" : "smooth";
    root.requestAnimationFrame(function () { target.scrollIntoView({ behavior: behavior, block: "nearest" }); });
  };
  /* Next exercise / Start again: back to the board. */
  App.prototype.scrollToBoard = function () {
    if (!this.isPhone()) return;
    var r = this.boardEl.getBoundingClientRect();
    var head = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-h")) || 68;
    if (r.top >= head && r.top < root.innerHeight * 0.35) return;
    root.scrollTo({ top: Math.max(0, r.top + root.pageYOffset - head - 8), behavior: this.reduced() ? "auto" : "smooth" });
  };

  /* ---------------- Best move: "why is it better?" ---------------- */
  App.prototype.needWhy = function () {
    return !!(this.puzzle.answer.whyBest && this.s.done && !this.whyDone && !this.explainForced);
  };
  App.prototype.pickWhy = function (id) {
    var wb = this.puzzle.answer.whyBest, o = wb.options.filter(function (x) { return x.id === id; })[0];
    if (!o || this.whyDone || this.whyPicked.indexOf(id) > -1) return;
    this.whyPicked.push(id);
    if (!o.ok) this.whyWrong = (this.whyWrong || 0) + 1;
    if (o.ok) {
      this.whyDone = true;
      if (this.pendingFeedback) { this.feedback = this.pendingFeedback; this.pendingFeedback = null; }
      if (this.pendingComplete) { var done = this.pendingComplete; this.pendingComplete = null; done(); }
    }
    this.render();
  };

  /* ---------------- Phone selectors, intro, install ---------------- */
  App.prototype.fillSelBar = function (tr) {
    var self = this, f = this.filter, t = this.t;
    function opts(list, cur) { return list.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (String(o[0]) === String(cur) ? " selected" : "") + (o[2] ? " disabled" : "") + ">" + esc(o[1]) + "</option>"; }).join(""); }
    this.selBar.querySelector('[data-s="track"]').innerHTML = opts([["all", t.allPaths]].concat(this.tracks.map(function (x) { return [x.id, self.tx(x.title)]; })), f.track);
    function topicOpts(x, prefix) {
      return x.topics.filter(function (tp) {
        return self.col.puzzles.some(function (p) { return p.track === x.id && p.topic === tp.id; });
      }).map(function (tp) { return [prefix + tp.id, self.tx(tp.title)]; });
    }
    var topicHtml = opts([["all", t.all]], f.topic);
    if (tr) topicHtml += opts(topicOpts(tr, ""), f.topic);
    else this.tracks.forEach(function (x) {
      topicHtml += '<optgroup label="' + esc(self.tx(x.title)) + '">' + opts(topicOpts(x, x.id + "/"), f.topic) + "</optgroup>";
    });
    this.selBar.querySelector('[data-s="topic"]').innerHTML = topicHtml;
    this.selBar.querySelector('[data-s="level"]').innerHTML = opts([[0, t.allLevels]].concat(t.levels.map(function (l, i) { return [i + 1, "★★★".slice(0, i + 1) + " " + l, self.levelCount && !self.levelCount[i + 1]]; })), f.level);
  };

  /* One row under the title: "About the puzzles" (left, opens the intro
     below the row) and "Class mode" (right). */
  App.prototype.setupIntro = function () {
    var self = this, head = document.querySelector(".pzp__head");
    if (!head || head.querySelector(".pzp__bar")) return;
    var bar = el("div", "pzp__bar");
    var b = el("button", "pzp__more", esc(this.t.about));
    b.type = "button"; b.setAttribute("aria-expanded", "false");
    b.addEventListener("click", function () {
      var open = head.classList.toggle("is-open");
      b.setAttribute("aria-expanded", open ? "true" : "false");
    });
    var c = el("button", "pz-classbtn", icon("board") + "<span>" + esc(this.t.classMode) + "</span>");
    c.type = "button";
    c.addEventListener("click", function () { self.enterClass(); });
    bar.appendChild(b); bar.appendChild(c);
    var title = head.querySelector(".pzp__title");
    if (title && title.nextSibling) head.insertBefore(bar, title.nextSibling); else head.appendChild(bar);
  };

  App.prototype.setupInstall = function (where) {
    var head = where || document.querySelector(".pzp__head"), t = this.t;
    if (!head) return;
    var standalone = (root.matchMedia && root.matchMedia("(display-mode: standalone)").matches) || root.navigator.standalone;
    if (standalone) return;
    var ua = root.navigator.userAgent || "";
    var ios = /iphone|ipad|ipod/i.test(ua) || (root.navigator.platform === "MacIntel" && root.navigator.maxTouchPoints > 1);
    var iosSafari = ios && !/crios|fxios|edgios/i.test(ua);
    var android = /android/i.test(ua);
    var wrap = el("div", "pz-install");
    wrap.innerHTML = '<button type="button" class="pz-install__btn" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v11m0 0-4-4m4 4 4-4M5 17v3h14v-3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg><span>' + esc(t.install) + "</span></button>" +
      '<div class="pz-install__tip" role="dialog" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3m0 0-4 4m4-4 4 4M6 11H5v10h14V11h-1" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg><p>' + esc(android && !iosSafari ? t.installAndroid : t.installIos) + '</p><button type="button" class="pz-linkbtn" data-close>' + esc(t.close) + "</button></div>";
    head.appendChild(wrap);
    var btn = wrap.querySelector(".pz-install__btn"), tip = wrap.querySelector(".pz-install__tip");
    function show() { btn.hidden = false; }
    if (installEvent) show();
    root.addEventListener("qgz-installable", show);
    root.addEventListener("appinstalled", function () { btn.hidden = true; tip.hidden = true; });
    if (iosSafari || android) show();
    btn.addEventListener("click", function () {
      if (installEvent) {
        installEvent.prompt();
        var ev = installEvent; installEvent = null;
        (ev.userChoice || Promise.resolve()).then(function () { btn.hidden = true; });
      } else if (iosSafari || android) {
        tip.hidden = !tip.hidden;
      }
    });
    tip.querySelector("[data-close]").addEventListener("click", function () { tip.hidden = true; });
  };

  /* ---------------- Report a problem (Learning Path) ---------------- */
  App.prototype.buildReport = function (main) {
    var self = this, R = REPORT_UI[this.lang] || REPORT_UI.en;
    var row = el("div", "pz-reportrow");
    row.innerHTML = '<button type="button" class="pz-reportlink" aria-expanded="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 21V4" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/><path d="M5 4h11l-2 4 2 4H5" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/></svg><span>' + esc(R.link) + "</span></button>" +
      '<div class="pz-reportform" role="dialog" aria-label="' + esc(R.title) + '" hidden></div>';
    var link = row.querySelector(".pz-reportlink"), box = row.querySelector(".pz-reportform");
    if (this.tools) {   // Learning Path: the link at the end of the row under the board, the form right below it
      var under = this.tools.parentNode, slot = el("span", "pz-reportslot");
      link.title = R.link;
      slot.appendChild(link); under.appendChild(slot);
      under.parentNode.insertBefore(row, under.nextSibling);
    }
    else main.insertBefore(row, this.actions.nextSibling);
    function close() { box.hidden = true; box.innerHTML = ""; link.setAttribute("aria-expanded", "false"); }
    box.addEventListener("keydown", function (e) { if (e.key === "Escape") { e.stopPropagation(); close(); link.focus(); } });
    link.addEventListener("click", function () {
      if (!box.hidden) return close();
      var opened = Date.now();
      box.innerHTML = '<div class="pzt-pop__head"><strong>' + esc(R.title) + '</strong><button type="button" class="pzx-iconbtn" data-rclose aria-label="' + esc(self.t.close) + '">✕</button></div><p class="pz-reportform__intro">' + esc(R.intro) + "</p>" +
        '<label class="pz-reportform__lbl"><span>' + esc(R.what) + '</span><select data-rk>' +
        Object.keys(R.kinds).map(function (k) { return '<option value="' + k + '">' + esc(R.kinds[k]) + "</option>"; }).join("") + "</select></label>" +
        '<label class="pz-reportform__lbl"><span>' + esc(R.comment) + '</span><textarea maxlength="500" rows="3" data-rc></textarea></label>' +
        '<input type="text" class="pzt-report__hp" tabindex="-1" autocomplete="off" aria-hidden="true" data-hp>' +
        '<div class="pz-reportform__row"><button type="button" class="pzl-start pz-reportform__send" data-rs>' + esc(R.send) + '</button><button type="button" class="pzx-linkbtn" data-rx>' + esc(R.cancel) + "</button></div>" +
        '<p class="pz-reportform__msg" role="status" aria-live="polite" data-rm></p>';
      box.hidden = false; link.setAttribute("aria-expanded", "true");
      if (self.tools && box.scrollIntoView) box.scrollIntoView({ block: "nearest" });
      box.querySelector("[data-rx]").addEventListener("click", function () { close(); link.focus(); });
      box.querySelector("[data-rclose]").addEventListener("click", function () { close(); link.focus(); });
      box.querySelector("[data-rk]").focus({ preventScroll: true });
      box.querySelector("[data-rs]").addEventListener("click", function () { self.sendReport(box, opened, R); });
    });
    this.closeReport = close;
  };
  App.prototype.reportData = function (problem, comment) {
    var p = this.puzzle, fen = p.fen;
    if (!fen) {
      try { var c = new root.Chess(); (p.line || []).forEach(function (u) { c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] || "q" }); }); fen = c.fen(); } catch (e) { fen = P.fen(this.s); }
    }
    var a = p.answer || {}, sol = a.type === "move" ? (a.lines || []).map(function (l) { return l.join(" "); }).join(" | ")
      : a.type === "choice" ? (a.options || []).filter(function (o) { return o.ok; }).map(function (o) { return o.id; }).join(", ")
      : (a.squares || []).join(" ");
    var moves = (this.s.log || []).filter(function (m) { return m.by === "player"; }).map(function (m) { return m.uci; }).join(" ");
    var picked = (this.s.picked || []).concat(this.whyPicked || []).join(" ");
    return {
      source: "path", problem: problem, puzzle_id: String(p.id).slice(0, 40), kind: String(p.activity || a.type || "exercise").slice(0, 40),
      level: "l" + (p.level || "?"), fen: fen, solution: ((p.line && p.line.length ? "line " + p.line.join(" ") + " · " : "") + a.type + ": " + sol).slice(0, 400),
      user_moves: (moves + (picked ? " | picked: " + picked : "")).trim().slice(0, 400),
      comment: comment.slice(0, 500), lang: this.lang === "de" ? "de" : "en", client_date: new Date().toISOString()
    };
  };
  App.prototype.sendReport = function (box, opened, R) {
    var msg = box.querySelector("[data-rm]"), btn = box.querySelector("[data-rs]");
    function done(text, kind) { msg.textContent = text; msg.className = "pz-reportform__msg is-" + kind; }
    var sent = {};
    try { sent = JSON.parse(root.localStorage.getItem(REPORTS) || "{}") || {}; } catch (e) { sent = {}; }
    var day = new Date().toISOString().slice(0, 10), today = Object.keys(sent).filter(function (k) { return sent[k] === day; }).length;
    var key = "lp:" + this.puzzle.id;
    // bots fill the hidden field or send at once; nobody needs more than 10 reports a day
    if (box.querySelector("[data-hp]").value || Date.now() - opened < 1500) return done(R.thanks, "ok");
    if (sent[key] || today >= 10) return done(R.limit, "ok");
    var data = this.reportData(box.querySelector("[data-rk]").value, box.querySelector("[data-rc]").value.trim());
    function mark() { sent[key] = day; try { root.localStorage.setItem(REPORTS, JSON.stringify(sent)); } catch (e) { /* private mode */ } }
    var cfg = (root.QGZ_CONFIG && root.QGZ_CONFIG.supabase) || {};
    if (!cfg.url || !cfg.anonKey) {
      var to = "info@queensgambitzurich.ch";
      root.location.href = "mailto:" + to + "?subject=" + encodeURIComponent(R.title) + "&body=" + encodeURIComponent(Object.keys(data).map(function (k) { return k + ": " + data[k]; }).join("\n"));
      mark(); return done(R.thanks, "ok");
    }
    btn.disabled = true;
    fetch(cfg.url.replace(/\/$/, "") + "/rest/v1/puzzle_reports", {
      method: "POST",
      headers: { apikey: cfg.anonKey, Authorization: "Bearer " + cfg.anonKey, "Content-Type": "application/json", Prefer: "return=minimal" },
      body: JSON.stringify(data)
    }).then(function (r) {
      if (r.ok) { mark(); btn.hidden = true; box.querySelector("[data-rc]").disabled = true; box.querySelector("[data-rk]").disabled = true; return done(R.thanks, "ok"); }
      return r.text().then(function (body) {
        btn.disabled = false;
        if (/too many|already reported|daily limit/.test(body)) { mark(); return done(R.limit, "ok"); }
        done(R.fail, "bad");
      });
    }).catch(function () { btn.disabled = false; done(R.fail, "bad"); });
  };

  /* ---------------- Settings (arrows) ---------------- */
  App.prototype.buildSettings = function () {
    var self = this, t = this.t, st = this.settings;
    var box = el("div", "pz-settings");
    box.innerHTML =
      '<button type="button" class="pz-gear" aria-expanded="false" aria-label="' + esc(t.settings) + '" title="' + esc(t.settings) + '">' +
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15.2a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4Z" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M19.4 13.5a7.6 7.6 0 0 0 0-3l2-1.5-2-3.4-2.3 1a7.4 7.4 0 0 0-2.6-1.5L14.2 2.6h-4l-.4 2.5a7.4 7.4 0 0 0-2.6 1.5l-2.3-1-2 3.4 2 1.5a7.6 7.6 0 0 0 0 3l-2 1.5 2 3.4 2.3-1a7.4 7.4 0 0 0 2.6 1.5l.4 2.5h4l.4-2.5a7.4 7.4 0 0 0 2.6-1.5l2.3 1 2-3.4Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg></button>' +
      '<div class="pz-pop" role="dialog" aria-label="' + esc(t.settings) + '" hidden>' +
      '<label class="pz-pop__row"><span>' + esc(t.arrows) + '</span><input type="checkbox" data-set="arrows"' + (st.arrows ? " checked" : "") + "></label>" +
      '<label class="pz-pop__row pz-pop__row--range"><span>' + esc(t.arrowWidth) + '</span><input type="range" min="0.05" max="0.22" step="0.01" data-set="width" value="' + st.width + '"></label>' +
      '<label class="pz-pop__row pz-pop__row--range"><span>' + esc(t.arrowOpacity) + '</span><input type="range" min="0.2" max="1" step="0.05" data-set="opacity" value="' + st.opacity + '"></label>' +
      "</div>";
    var gear = box.querySelector(".pz-gear"), pop = box.querySelector(".pz-pop");
    gear.addEventListener("click", function () { pop.hidden = !pop.hidden; gear.setAttribute("aria-expanded", pop.hidden ? "false" : "true"); });
    document.addEventListener("click", function (e) { if (!pop.hidden && !box.contains(e.target)) { pop.hidden = true; gear.setAttribute("aria-expanded", "false"); } });
    box.addEventListener("keydown", function (e) { if (e.key === "Escape" && !pop.hidden) { e.stopPropagation(); pop.hidden = true; gear.focus(); } });
    box.addEventListener("input", function (e) {
      var k = e.target.dataset.set;
      if (!k) return;
      self.settings[k] = k === "arrows" ? e.target.checked : +e.target.value;
      saveSettings(self.settings);
      self.applySettings();
    });
    return box;
  };
  App.prototype.applySettings = function () {
    var st = this.settings;
    this.root.classList.toggle("pz--noarrows", !st.arrows);
    this.root.classList.toggle("pz--nolegal", st.legal === false);
    this.root.classList.toggle("pz--nolast", st.lastMove === false);
    this.boardEl.classList.toggle("qb--nocoords", st.coords === false);
    this.root.style.setProperty("--pz-arrow-o", st.opacity);
    this.board.arrowWidth = st.width;
    this.board.drawArrows();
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
    if (this.opts.platform === "class" && this.opts.onExit) return this.opts.onExit();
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
    if (e.key === "Escape" && this.exploring && !this.classMode) { this.stopExplore(); return; }
    if (!this.classMode || e.ctrlKey || e.metaKey || e.altKey) return;
    var tag = (e.target && e.target.tagName) || "";
    if (tag === "SELECT" || tag === "INPUT" || tag === "TEXTAREA") return;
    if (e.key === "Escape") { if (this.exploring) return this.stopExplore(); if (!document.fullscreenElement) this.exitClass(); return; }
    var inBoard = e.target && e.target.closest && e.target.closest(".qb");
    if (!inBoard && e.key === "ArrowRight") { e.preventDefault(); return this.act("next"); }
    if (!inBoard && e.key === "ArrowLeft") { e.preventDefault(); return this.act("prev"); }
    var k = e.key.toUpperCase();
    if (k.length === 1 && KEYS.indexOf(k) > -1) {
      e.preventDefault();
      if (k === "L" && !(this.puzzle.line && this.puzzle.line.length)) return;
      if (k === "O") return this.confirmOnly();
      if (k === "E") return this.act(this.exploring ? "ex" : "e");
      this.act(k.toLowerCase());
    }
  };

  /* ---------------- Public ---------------- */
  root.QGZPuzzles = {
    /* "Install app" / Add to Home Screen, with the manual steps on iPhone and Android */
    installButton: function (head, lang) {
      var fake = { t: UI[lang] || UI.en };
      App.prototype.setupInstall.call(fake, head);
    },
    mount: function (host, opts) { var a = new App(host, opts); a.start(); return a; },
    UI: UI
  };

  function auto() {
    var host = document.querySelector("[data-pz-app]");
    if (!host || host.dataset.pzManual || root.QGZPz) return;  // the platform mounts the modes
    var v = host.getAttribute("data-pz-data") || "/data/puzzles.json";
    root.QGZPuzzles.mount(host, { url: v });
    // Offline support for the installed app (scope: this page's folder)
    if ("serviceWorker" in root.navigator && root.location.protocol === "https:" && /\/$/.test(root.location.pathname)) {
      root.navigator.serviceWorker.register("sw.js").catch(function () { /* offline support unavailable */ });
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", auto); else auto();
})(window);
