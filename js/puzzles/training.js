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
  /* mission filter: all, one mission, or the puzzles whose latest try was not solved alone */
  var GOALS = ["all", "mate", "material", "best", "defence", "endgame", "retry"], HIST = 30;

  var UI = {
    en: {
      difficulty: "Difficulty", levels: { all: "All", easy: "Easy", medium: "Medium", hard: "Hard" },
      white: "White to move", black: "Black to move",
      goals: { mate: "Checkmate", material: "Win material", best: "Best move", defence: "Defence", endgame: "Endgames" },
      hint: "Hint", solution: "Solution", retry: "Retry", next: "Next puzzle",
      find: "Find the best move.",
      tasks: { mate: "Find the checkmate.", material: "Find the move that wins material.", best: "Find the best move.", defence: "Find the best defence." },
      explore: "Explore", exFree: "Free analysis", exSf: "Play against Stockfish", exSide: "Stockfish plays", exW: "White", exB: "Black", exBoth: "Both", exPause: "Pause", exGo: "Continue", exPaused: "Paused.", exWatch: "Stockfish plays both sides.", exStart: "Start position", exReached: "Reached position",
      exUndo: "Undo", exRedo: "Redo", exEval: "Evaluation", exBack: "Back to puzzle", exLoading: "Stockfish is loading…",
      exThinking: "Stockfish is thinking…", exYour: "Your move.", exFreeTip: "Move the pieces of both sides freely.", exNoEngine: "Stockfish could not be started in this browser.",
      exMate: "Mate in ", exOver: "Game over.",
      report: "Report puzzle", reportIntro: "Something wrong with this puzzle? The position, the solution and your moves are sent with your report.",
      reportComment: "Comment (optional)", reportSend: "Send report", reportThanks: "Thank you! Your report has been sent.",
      reportFail: "The report could not be sent. Please try again later.", reportLimit: "You have already reported this puzzle, or sent many reports. Thank you!",
      reportEmail: "Send by email", cancel: "Cancel",
      boardSettings: "Board settings", interaction: "Interaction",
      share: "Share this puzzle", shareText: "Can you solve this chess puzzle?", copied: "Link copied", copyFail: "Copy this link:",
      prev: "Previous puzzle", mission: "Mission", missions: "All missions", toRetry: "To try again ({n})", retryEmpty: "Nothing to try again here. Well done! Here is another puzzle.",
      stats: "Your training", again: "Try again", sharedP: "Shared puzzle · {l}", sharedNote: "It does not count in your statistics.", sharedBad: "This link does not lead to a puzzle. Here is another one.",
      replies: { w: "White answers {m}.", b: "Black answers {m}." }, promo: "Promote to", exFor: "For you: {s}", exMateFor: "mate in {n}", exMateBy: "your opponent mates in {n}",
      right: "Correct! Keep going.", solved: "Solved!", solvedFirst: "Solved at the first try!",
      wrong: "Not the right move. Try again.",
      why: "Why is this move wrong?", whyLoading: "The chess engine Stockfish is looking at your move…", whyNo: "Stockfish could not be started in this browser.",
      whyMate: "Your opponent answers {m} and it is checkmate.", whyMateIn: "Your opponent answers {m}. After that you cannot stop the mate in {n}.",
      whyTakes: "Your opponent answers {m} and takes your {p}.", whyFree: "You cannot take back.", whyCheck: "Your opponent answers {m} and gives check.", whyReply: "Your opponent's best answer is {m}.",
      whyNoMate: "The best move gives mate in {k}. After your move this mate is gone.", whySlower: "Your move also leads to mate, but it needs {n} moves. There is a faster way.",
      whyEval: "In numbers: {a} for you, but {b} with the best move. (1 is about one pawn.)", whySmall: "Your position gets a little worse.",
      whyLost: "Now you are worse.", whyWorse: "Your position gets much worse.", whyEqual: "Your advantage is gone. The position is about equal.", whyLess: "You are still better, but much less than before.",
      whyClose: "Stockfish thinks your move is almost as good as the solution. If you think this puzzle is wrong, please report it.",
      whyDraw: "After your move the game is a draw. It is stalemate, or there are too few pieces left for mate.", mateIn: "mate in {n}",
      review: "Explain this puzzle", revSol: "Why the solution works", revYours: "Your wrong moves", revNone: "You made no wrong moves.",
      revMate1: "{m} is checkmate.", revMate: "After {m} the mate cannot be stopped: mate in {n}.",
      revTakes: "{m} takes {p}.", revDef: "After {m}, your opponent's best defence is {r}.", revDefTakes: "After {m}, your opponent's best defence is {r}, which takes your {p}.",
      revEval: "In numbers, for you: {a} (1 is worth about a pawn).", revGood: "You are clearly better.", revSome: "You are better.", revHold: "You hold the position.", revMore: "and {n} more",
      oppPieces: { p: "a pawn", n: "a knight", b: "a bishop", r: "a rook", q: "the queen" }, pieces: { p: "pawn", n: "knight", b: "bishop", r: "rook", q: "queen" }, shown: "Here is the solution.", hintTxt: "Look at the highlighted piece.",
      hint2: "The arrow shows the move.", settings: "Settings", close: "Close", loading: "Loading puzzles…",
      error: "The puzzles could not be loaded.", board: "Chessboard",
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
      goals: { mate: "Schachmatt", material: "Material gewinnen", best: "Bester Zug", defence: "Verteidigung", endgame: "Endspiele" },
      hint: "Tipp", solution: "Lösung", retry: "Nochmal", next: "Nächstes Puzzle",
      find: "Finde den besten Zug.",
      tasks: { mate: "Finde das Schachmatt.", material: "Finde den Zug, der Material gewinnt.", best: "Finde den besten Zug.", defence: "Finde die beste Verteidigung." },
      explore: "Erkunden", exFree: "Freie Analyse", exSf: "Gegen Stockfish spielen", exSide: "Stockfish spielt", exW: "Weiss", exB: "Schwarz", exBoth: "Beide", exPause: "Pause", exGo: "Weiter", exPaused: "Pausiert.", exWatch: "Stockfish spielt beide Seiten.", exStart: "Startstellung", exReached: "Erreichte Stellung",
      exUndo: "Zurück", exRedo: "Vor", exEval: "Bewertung", exBack: "Zurück zum Puzzle", exLoading: "Stockfish wird geladen…",
      exThinking: "Stockfish denkt nach…", exYour: "Du bist am Zug.", exFreeTip: "Ziehe die Figuren beider Seiten frei.", exNoEngine: "Stockfish konnte in diesem Browser nicht gestartet werden.",
      exMate: "Matt in ", exOver: "Partie beendet.",
      report: "Puzzle melden", reportIntro: "Stimmt etwas mit diesem Puzzle nicht? Stellung, Lösung und deine Züge werden mit der Meldung gesendet.",
      reportComment: "Kommentar (freiwillig)", reportSend: "Meldung senden", reportThanks: "Danke! Deine Meldung wurde gesendet.",
      reportFail: "Die Meldung konnte nicht gesendet werden. Bitte versuche es später noch einmal.", reportLimit: "Du hast dieses Puzzle schon gemeldet oder viele Meldungen gesendet. Danke!",
      reportEmail: "Per E-Mail senden", cancel: "Abbrechen",
      boardSettings: "Brett", interaction: "Bedienung",
      share: "Dieses Puzzle teilen", shareText: "Kannst du dieses Schachpuzzle lösen?", copied: "Link kopiert", copyFail: "Kopiere diesen Link:",
      prev: "Vorheriges Puzzle", mission: "Aufgabe", missions: "Alle Ziele", toRetry: "Noch einmal versuchen ({n})", retryEmpty: "Hier gibt es nichts mehr zu wiederholen. Gut gemacht! Hier ist ein anderes Puzzle.",
      stats: "Dein Training", again: "Noch einmal versuchen", sharedP: "Geteiltes Puzzle · {l}", sharedNote: "Es zählt nicht in deiner Statistik.", sharedBad: "Dieser Link führt zu keinem Puzzle. Hier ist ein anderes.",
      replies: { w: "Weiss antwortet {m}.", b: "Schwarz antwortet {m}." }, promo: "Umwandeln in", exFor: "Für dich: {s}", exMateFor: "Matt in {n}", exMateBy: "dein Gegner setzt matt in {n}",
      right: "Richtig! Weiter so.", solved: "Gelöst!", solvedFirst: "Beim ersten Versuch gelöst!",
      wrong: "Nicht der richtige Zug. Versuch es noch einmal.",
      why: "Warum ist dieser Zug falsch?", whyLoading: "Das Schachprogramm Stockfish schaut sich deinen Zug an…", whyNo: "Stockfish konnte in diesem Browser nicht gestartet werden.",
      whyMate: "Dein Gegner antwortet {m}, und das ist Matt.", whyMateIn: "Dein Gegner antwortet {m}. Danach kannst du das Matt in {n} nicht mehr verhindern.",
      whyTakes: "Dein Gegner antwortet {m} und schlägt {p}.", whyFree: "Du kannst nicht zurückschlagen.", whyCheck: "Dein Gegner antwortet {m} und gibt Schach.", whyReply: "Die beste Antwort deines Gegners ist {m}.",
      whyNoMate: "Der beste Zug führt zum Matt in {k}. Nach deinem Zug ist dieses Matt weg.", whySlower: "Dein Zug führt auch zum Matt, aber er braucht {n} Züge. Es gibt einen schnelleren Weg.",
      whyEval: "In Zahlen: {a} für dich, aber {b} mit dem besten Zug. (1 ist etwa ein Bauer.)", whySmall: "Deine Stellung wird etwas schlechter.",
      whyLost: "Jetzt stehst du schlechter.", whyWorse: "Deine Stellung wird viel schlechter.", whyEqual: "Dein Vorteil ist weg. Die Stellung ist etwa ausgeglichen.", whyLess: "Du stehst noch besser, aber viel weniger als vorher.",
      whyClose: "Stockfish findet deinen Zug fast so gut wie die Lösung. Wenn du denkst, dass dieses Puzzle falsch ist, melde es bitte.",
      whyDraw: "Nach deinem Zug ist die Partie remis. Es ist Patt, oder es sind zu wenige Figuren für ein Matt da.", mateIn: "Matt in {n}",
      review: "Dieses Puzzle erklären", revSol: "Warum die Lösung funktioniert", revYours: "Deine falschen Züge", revNone: "Du hast keinen falschen Zug gemacht.",
      revMate1: "{m} ist Matt.", revMate: "Nach {m} ist das Matt nicht mehr aufzuhalten: Matt in {n}.",
      revTakes: "{m} schlägt {p}.", revDef: "Nach {m} ist die beste Verteidigung deines Gegners {r}.", revDefTakes: "Nach {m} ist die beste Verteidigung deines Gegners {r}, und sie schlägt {p}.",
      revEval: "In Zahlen, für dich: {a} (1 entspricht etwa einem Bauern).", revGood: "Du stehst klar besser.", revSome: "Du stehst besser.", revHold: "Du hältst die Stellung.", revMore: "und {n} weitere",
      oppPieces: { p: "einen Bauern", n: "einen Springer", b: "einen Läufer", r: "einen Turm", q: "die Dame" }, pieces: { p: "deinen Bauern", n: "deinen Springer", b: "deinen Läufer", r: "deinen Turm", q: "deine Dame" }, shown: "Hier ist die Lösung.", hintTxt: "Schau dir die markierte Figur an.",
      hint2: "Der Pfeil zeigt den Zug.", settings: "Einstellungen", close: "Schliessen", loading: "Puzzles werden geladen…",
      error: "Die Puzzles konnten nicht geladen werden.", board: "Schachbrett",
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
    prev: '<path d="M19 12H6M11 6l-6 6 6 6"/>',
    bars: '<path d="M5 20v-6M12 20V9M19 20V4"/>',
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
  /* Endgames in the mission filter: a kind of position, not a fifth goal (a puzzle keeps its own mission).
     Each side has at most 13 points of pieces, kings and pawns not counted. */
  function isEndgame(p) {
    var w = 0, b = 0, V = { n: 3, b: 3, r: 5, q: 9 };
    p.fen.split(" ")[0].split("").forEach(function (c) { var v = V[c.toLowerCase()] || 0; if (c === c.toLowerCase()) b += v; else w += v; });
    return Math.max(w, b) <= 13;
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
    this.raw = this.Z.Store.raw(KEY);
    if (LEVELS.indexOf(this.st.level) < 0) this.st.level = "all";
    this.st.queues = this.st.queues || {};
    if (GOALS.indexOf(this.st.goal) < 0) this.st.goal = "all";
    if (!Array.isArray(this.st.hist)) this.st.hist = [];      // the last puzzles, for Previous puzzle
    this.st.res = this.st.res || {};   // per puzzle: n tries, f first and v latest result, l level, g goal
    this.timers = [];
  }

  /* Another tab, or a sync, may have saved since this page last looked: its results are joined, never overwritten */
  Training.prototype.save = function () { this.raw = this.Z.Store.join(KEY, this.st, this.raw, root.QGZSync && root.QGZSync.mergeTraining); };
  Training.prototype.later = function (fn, ms) { this.timers.push(setTimeout(fn, ms)); };
  Training.prototype.clearTimers = function () { this.timers.forEach(clearTimeout); this.timers = []; };

  Training.prototype.start = function () {
    var self = this;
    this.box.innerHTML = '<p class="pzx-loading">' + this.Z.esc(this.t.loading) + "</p>";
    var host = document.querySelector("[data-pz-app]");
    var url = (host && host.getAttribute("data-pz-training")) || "/data/training-puzzles.json";
    fetch(url, /[?&]v=/.test(url) ? {} : { cache: "no-cache" })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (d) { self.init(d); })
      .catch(function () { self.Z.failBox(self.box, self.t.error, self.lang, function () { self.start(); }); });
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
    if (cur && (this.matches(cur) || this.st.goal === "retry")) this.load(cur, this.st.current);
    else this.next();
    if (shared === false) this.feedback(this.t.sharedBad, "hint");
  };

  Training.prototype.matches = function (p) {
    var g = this.st.goal;
    return (this.st.level === "all" || p.level === this.st.level) && (g === "all" || (g === "retry" ? this.toRetry(p) : g === "endgame" ? isEndgame(p) : p.goal === g));
  };
  /* the latest try was not solved alone at the first go (mistakes, help or the solution shown) */
  Training.prototype.toRetry = function (p) {
    var r = this.st.res[p.id];
    return !!(r && r.n && (r.ql != null ? r.ql < 1 : r.v < .99));
  };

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
      '<label class="pzt-goalsel"><span class="pzx-vh">' + E(t.mission) + '</span><select data-goalsel></select></label>' +
      '<button type="button" class="pzx-iconbtn pzt-statsbtn" data-statsbtn aria-label="' + E(t.stats) + '" title="' + E(t.stats) + '">' + ico("bars") + "</button>" +
      "</div>" +
      '<div class="pzt-boardcol"><div class="pzt-board" data-board></div>' +
      '<div class="pzt-under"><button type="button" class="pzt-prev" data-act="prev">' + ico("prev") + "<span>" + E(t.prev) + "</span></button>" +
      '<button type="button" class="pz-reportlink pzt-flag" data-flag aria-expanded="false">' + ico("flag") + "<span>" + E(t.report) + "</span></button></div></div>" +
      '<div class="pzt-side">' +
      '<div class="pzt-status"><span class="pzt-turn" data-turn></span><span class="pzt-mission" data-mission hidden></span><span class="pzt-shared" data-shared hidden></span></div>' +
      '<div class="pzt-fbrow"><p class="pzt-feedback" data-feedback role="status" aria-live="polite"></p>' +
      '<button type="button" class="pzt-why" data-why aria-expanded="false" aria-label="' + E(t.why) + '" title="' + E(t.why) + '" hidden>?</button></div>' +
      '<p class="pzt-whybox" data-whybox role="note" aria-live="polite" hidden></p>' +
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
      '<div class="pzt-ex__side" data-exsiderow hidden><span>' + E(t.exSide) + '</span><div class="pzt-mini" role="radiogroup" aria-label="' + E(t.exSide) + '">' +
      '<button type="button" role="radio" data-exside="w" aria-checked="false">' + E(t.exW) + "</button>" +
      '<button type="button" role="radio" data-exside="b" aria-checked="false">' + E(t.exB) + "</button>" +
      '<button type="button" role="radio" data-exside="both" aria-checked="false">' + E(t.exBoth) + "</button></div>" +
      '<button type="button" class="pzx-linkbtn pzt-ex__pause" data-ex-act="pause" hidden>' + E(t.exPause) + "</button></div>" +
      '<p class="pzt-ex__eval" data-exeval hidden></p>' +
      '<div class="pzt-ex__bar">' +
      '<button type="button" class="pzx-iconbtn" data-ex-act="start" title="' + E(t.exStart) + '" aria-label="' + E(t.exStart) + '">' + ico("start") + "</button>" +
      '<button type="button" class="pzx-iconbtn" data-ex-act="reached" title="' + E(t.exReached) + '" aria-label="' + E(t.exReached) + '">' + ico("retry") + "</button>" +
      '<button type="button" class="pzx-iconbtn" data-ex-act="undo" title="' + E(t.exUndo) + '" aria-label="' + E(t.exUndo) + '">' + ico("undo") + "</button>" +
      '<button type="button" class="pzx-iconbtn" data-ex-act="redo" title="' + E(t.exRedo) + '" aria-label="' + E(t.exRedo) + '">' + ico("redo") + "</button>" +
      '<label class="pzt-ex__evalsw"><input type="checkbox" class="pzx-switch" data-ex-evalsw><span>' + E(t.exEval) + "</span></label>" +
      "</div>" +
      '<div class="pzt-ex__end"><button type="button" class="pzt-btn pzt-ex__back" data-ex-act="back">' + ico("prev") + "<span>" + E(t.exBack) + "</span></button>" +
      '<button type="button" class="pzt-btn pzt-ex__next is-primary" data-ex-act="next"><span>' + E(t.next) + "</span>" + ico("next") + "</button></div>" +
      "</div>" +
      "</div>" +
      '<div class="pzt-pop pzt-reportpop" data-reportpop role="dialog" aria-label="' + E(t.report) + '" hidden>' +
      '<div class="pzt-pop__head"><strong>' + E(t.report) + '</strong><button type="button" class="pzx-iconbtn" data-rclose aria-label="' + E(t.close) + '">✕</button></div>' +
      '<div class="pzt-report" data-reportbox></div></div>' +
      "</div>";
    this.root = this.box.querySelector(".pzt");
    this.boardEl = this.box.querySelector("[data-board]");
    this.fb = this.box.querySelector("[data-feedback]");
    this.whyBtn = this.box.querySelector("[data-why]");
    this.whyBox = this.box.querySelector("[data-whybox]");
    this.whyBtn.addEventListener("click", function () { self.explain(); });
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
    this.box.querySelector("[data-goalsel]").addEventListener("change", function (e) { self.setGoal(e.target.value); });
    this.box.querySelector("[data-statsbtn]").addEventListener("click", function () { if (root.QGZStats) root.QGZStats.open(self.ctx.platform); });
    [].forEach.call(this.box.querySelectorAll("[data-act]"), function (b) {
      b.addEventListener("click", function () { self.act(b.dataset.act); });
    });
    [].forEach.call(this.box.querySelectorAll("[data-ex-act]"), function (b) {
      b.addEventListener("click", function () { self.exAct(b.dataset.exAct); });
    });
    [].forEach.call(this.box.querySelectorAll("[data-exside]"), function (b) {
      b.addEventListener("click", function () { self.exSide(b.dataset.exside); });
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
    // missions, each only when the chosen level has puzzles for it; "To try again" once there are some
    var self = this, t = this.t, E = this.Z.esc, sel = this.box.querySelector("[data-goalsel]");
    var n = this.all.filter(function (p) { return (lv === "all" || p.level === lv) && self.toRetry(p); }).length;
    sel.innerHTML = '<option value="all">' + E(t.missions) + "</option>" + ["mate", "material", "best", "defence", "endgame"].map(function (g) { return '<option value="' + g + '">' + E(t.goals[g]) + "</option>"; }).join("") +
      (n || this.st.goal === "retry" ? '<option value="retry">' + E(fmtT(t.toRetry, { n: n })) + "</option>" : "");
    sel.value = this.st.goal;
  };
  Training.prototype.setGoal = function (g) {
    if (GOALS.indexOf(g) < 0 || g === this.st.goal) return;
    this.st.goal = g;
    this.renderLevel();
    if (this.p && !this.shared && this.matches(this.p) && !this.ps.done) { this.save(); return; }
    this.next(true);
  };

  Training.prototype.setLevel = function (lv) {
    if (LEVELS.indexOf(lv) < 0 || lv === this.st.level) return;
    this.st.level = lv;
    this.renderLevel();
    if (this.p && !this.shared && this.matches(this.p) && !this.ps.done) { this.save(); return; }
    this.next(true);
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
    var self = this, lv = this.st.level + (this.st.goal === "all" ? "" : "/" + this.st.goal);
    var ids = this.all.filter(function (p) { return self.matches(p); }).map(function (p) { return p.id; });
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

  /* fresh: a new puzzle even after going back (another level or mission was chosen) */
  Training.prototype.next = function (fresh) {
    if (this.shared) this.clearShared();
    this.shared = false;
    var h = this.st.hist, at = this.st.at, self = this, p;
    if (!fresh && at < h.length - 1 && this.byId[h[at + 1].id]) { this.st.at = at + 1; return this.load(this.byId[h[at + 1].id], h[at + 1]); }
    if (this.st.goal === "retry") {
      // the ones waiting longest first
      var cur = this.p && this.p.id, list = this.all.filter(function (x) { return self.matches(x); }).sort(function (a, b) { return (self.st.res[a.id].at || 0) - (self.st.res[b.id].at || 0); });
      p = list.filter(function (x) { return x.id !== cur; })[0] || list[0];
      if (!p) { this.st.goal = "all"; this.renderLevel(); this.next(true); return this.feedback(this.t.retryEmpty, "ok"); }
    } else {
      var q = this.queue();
      if (!q.order.length) return;
      p = this.byId[q.order[q.pos++]];
    }
    this.st.at = h.length;                          // a new entry at the end (see store)
    this.load(p, null);
  };
  Training.prototype.prev = function () {
    var h = this.st.hist, at = this.shared ? h.length : this.st.at;
    while (--at >= 0 && !this.byId[h[at].id]) { /* a puzzle that is no longer in the collection */ }
    if (at < 0) return;
    if (this.shared) this.clearShared();
    this.shared = false;
    this.st.at = at;
    this.load(this.byId[h[at].id], h[at]);
  };

  /* ps: play state {id, played: [uci...], done, shown, mistakes, hints} */
  Training.prototype.load = function (p, saved, keep) {
    this.clearTimers();
    this.board.stop();
    this.busy = false;                 // whatever was still being shown belongs to the puzzle before
    if (this.ex) this.exStop(true);
    this.p = p;
    this.ps = { id: p.id, played: [], done: false, shown: false, mistakes: 0, hints: 0, tries: [] };
    // seen before (solved, or the solution shown): the next success is not "at the first try"
    this.ps.again = !!(this.st.res[p.id] && this.st.res[p.id].n);
    // Retry before the end is the same try: mistakes and help stay
    if (keep) { this.ps.mistakes = keep.mistakes || 0; this.ps.hints = keep.hints || 0; this.ps.explained = keep.explained || 0; this.ps.tries = keep.tries || []; this.ps.shown = !!keep.shown; }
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
      this.ps.hints = saved.hints || 0;
      this.ps.again = !!saved.again;
      this.ps.explained = saved.explained || 0;
      this.ps.tries = (saved.tries || []).slice(0, 30);
    }
    this.redraw();
    this.markLast();
    this.feedback(this.ps.done ? (this.ps.shown ? this.t.shown : this.t.solved) : this.shared ? this.task() + " " + this.t.sharedNote : this.task(), this.ps.done ? "ok" : "");
    this.renderStatus();
    this.store();
    this.renderPrev();
  };
  Training.prototype.renderPrev = function () {
    var self = this, h = this.st.hist, at = this.shared ? h.length : this.st.at;
    this.box.querySelector('[data-act="prev"]').disabled = !h.slice(0, at).some(function (x) { return self.byId[x.id]; });
    var s = this.box.querySelector("[data-shared]");
    s.hidden = !this.shared;
    s.textContent = this.shared ? fmtT(this.t.sharedP, { l: this.t.levels[this.p.level] }) : "";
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
      if (!this.byId[id]) { this.clearShared(); return false; }
      return this.byId[id];                          // the address keeps it, so a reload shows it again
    } catch (e) { return null; }
  };
  Training.prototype.clearShared = function () {
    try {
      var u = new URL(root.location.href);
      u.searchParams.delete("puzzle");
      root.history.replaceState(root.history.state, "", u.pathname + u.search + u.hash);
    } catch (e) { /* ignore */ }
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
    if (this.shared) return; /* a puzzle opened from a shared link is not saved as progress */ 
    this.st.current = this.ps;
    var h = this.st.hist, at = this.st.at;
    if (at == null || at > h.length || (h[at] && h[at].id !== this.ps.id)) at = h.length;
    h[at] = this.ps;
    if (h.length > HIST) { h.splice(0, h.length - HIST); at = Math.min(at, h.length - 1); }
    this.st.at = at;
    this.save();
  };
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

  Training.prototype.renderTurn = function (c) {
    this.box.querySelector("[data-turn]").innerHTML = '<span class="pzt-dot pzt-dot--' + c + '" aria-hidden="true"></span>' + this.Z.esc(c === "w" ? this.t.white : this.t.black);
  };
  Training.prototype.renderStatus = function () {
    var t = this.t, s = this.s, p = this.p;
    var mis = this.box.querySelector("[data-mission]");
    this.renderTurn(this.ex ? this.ex.chess.turn() : this.player);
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
    // after the puzzle: the same "?" explains the solution and the wrong moves (optional, counts nothing)
    var review = this.ps.done && !this.ex;
    if (review || !this.wrongAt) this.whyBtn.hidden = !review;
    var lbl = review ? t.review : t.why;
    this.whyBtn.setAttribute("aria-label", lbl); this.whyBtn.title = lbl;
    this.whyBtn.classList.toggle("is-review", review);
  };

  Training.prototype.feedback = function (text, kind) {
    this.fb.textContent = text || "";
    this.fb.className = "pzt-feedback" + (kind ? " is-" + kind : "");
    // any new message closes the explanation of the last wrong move
    this.wrongAt = null; this.whyTok = (this.whyTok || 0) + 1;
    this.whyBtn.hidden = true; this.whyBtn.setAttribute("aria-expanded", "false");
    this.whyBox.hidden = true; this.whyBox.textContent = ""; this.whyBox.classList.remove("is-review");
  };

  Training.prototype.act = function (a) {
    if (!this.p) return;
    if (a === "share") return this.share();
    if (a === "next") return this.next();
    if (a === "prev") return this.prev();
    if (a === "explore") return this.exStart();
    if (a === "retry") {
      var side = this.board.orientation;
      this.load(this.p, null, this.ps.done ? null : this.ps);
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
    this.store();
  };

  Training.prototype.solution = function () {
    var self = this;
    if (this.ps.done) return;
    this.clearTimers();
    this.ps.shown = true;
    this.store();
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
    var self = this, before = this.chess.fen(), ps = this.ps;
    var m = this.apply(u);
    if (!m) { if (fn) fn(); return; }
    this.ps.played.push(u);
    this.board.clearMarks("is-hint is-sel is-dot is-cap");
    var ms = ANIM_MS[this.s.anim] || 0;
    this.board.animate(m.from + m.to, this.chess.fen(), ms, function () {
      if (self.ps !== ps) return;
      self.markLast();
      if (fn) fn();
    }, before);
  };

  Training.prototype.isPromo = function (chess, uci) {
    var pc = chess.get(uci.slice(0, 2));
    return !!pc && pc.type === "p" && (uci[3] === "8" || uci[3] === "1");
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
    if (uci.length === 4 && this.isPromo(this.chess, uci)) return this.board.askPromotion(uci, this.t.promo, function (x) { if (x) self.tryMove(uci + x); else self.unselect(); });
    if (!this.isRight(uci)) {
      this.ps.mistakes++;
      if (this.ps.tries.length < 30) this.ps.tries.push(this.step() + ":" + uci);
      this.unselect();
      this.board.flash(uci.slice(2, 4), "is-bad", 650);
      if (this.s.sound) tone("bad");
      this.feedback(this.t.wrong, "bad");
      this.wrongAt = { fen: this.chess.fen(), uci: uci };   // for the optional explanation ("?")
      this.whyBtn.hidden = false;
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
        var side = self.player === "w" ? "b" : "w";
        self.play(self.expected(), function () {
          self.busy = false;
          var h = self.chess.history();
          self.feedback(self.t.right + " " + fmtT(self.t.replies[side], { m: self.sanL(h[h.length - 1]) }), "ok");
          self.store();
        });
      }, 380);
    });
  };

  /* Result of a finished try (for the skills and the exercises completed): 1 = solved alone at
     the first try, less with mistakes and hints, 0 = solution shown. Retries add a try. */
  Training.prototype.recordResult = function () {
    if (this.ps.recorded || !this.p || this.shared) return;
    this.ps.recorded = true;
    // an explanation of a wrong move ("?") is help, like a hint
    var ps = this.ps, help = (ps.hints || 0) + (ps.explained || 0);
    var v = ps.shown ? 0 : Math.max(.3, 1 - .15 * Math.min(ps.mistakes, 3) - .1 * Math.min(help, 3));
    // quality for the skills (same scale as the Learning Path): 1 − 0.5 per mistake − 0.25 per hint or explanation, 0 with the solution
    var q = ps.shown ? 0 : Math.max(0, 1 - .5 * ps.mistakes - .25 * help);
    var r = this.st.res[this.p.id] || { n: 0, s: 0 };
    if (!r.n) { r.f = +v.toFixed(2); r.qf = +q.toFixed(3); }
    if (!r.t0) r.t0 = r.n && r.at || Date.now();             // day it was first finished (yearly summary)
    r.ql = +q.toFixed(3);
    r.n++; r.s = +((r.s || 0) + v).toFixed(2); r.v = +v.toFixed(2); r.l = this.p.level; r.g = this.p.goal; r.at = Date.now();
    this.st.res[this.p.id] = r;
    this.save();
    this.renderLevel();
  };

  Training.prototype.solved = function () {
    this.busy = false;
    this.ps.done = true;
    this.recordResult();
    if (this.s.sound) tone("ok");
    var ps = this.ps, first = !ps.mistakes && !ps.hints && !ps.explained && !ps.shown && !ps.again;
    this.feedback(first ? this.t.solvedFirst : this.t.solved, "ok");
    this.renderStatus();
    this.store();
  };

  /* ---------------- Why is this move wrong? (optional, after a wrong move) ----------------
     Stockfish looks at the position after the wrong move (the opponent's best answer and the score)
     and at the position before it (the score of the best move). Only what the search shows is said:
     the opponent's answer and what it does (mate, capture, check), whether a forced mate is gone or
     slower, and the two scores. The solution is never named. Opening it counts as help. */
  var WHY_GO = "go depth 14 movetime 2500";
  Training.prototype.explain = function () {
    var self = this, w = this.wrongAt, t = this.t;
    if (this.ps.done) return this.review();
    if (!w) return;
    if (!this.whyBox.hidden) { this.whyBox.hidden = true; this.whyBtn.setAttribute("aria-expanded", "false"); return; }
    this.whyBtn.setAttribute("aria-expanded", "true");
    this.whyBox.hidden = false;
    if (!w.counted) { w.counted = true; this.ps.explained = (this.ps.explained || 0) + 1; this.store(); }
    if (w.text) { this.whyBox.textContent = w.text; return; }
    this.whyBox.textContent = t.whyLoading;
    var tok = this.whyTok, c = new root.Chess(w.fen), mv = c.move({ from: w.uci.slice(0, 2), to: w.uci.slice(2, 4), promotion: w.uci[4] || "q" });
    var after = c.fen();
    var cur = function () { return self.whyTok === tok && self.wrongAt === w; };
    if (c.isGameOver()) return this.whyShow(w, { fen: after, gameOver: true }, null);   // stalemate: nothing to search
    engine.run(after, WHY_GO, function (a) {
      if (!cur()) return;
      if (a.error) { self.whyBox.textContent = t.whyNo; return; }
      var b0 = self.whyCache && self.whyCache[w.fen];
      a.fen = after;
      if (b0) return self.whyShow(w, a, b0);
      engine.run(w.fen, WHY_GO, function (b) {
        if (b.error) { if (cur()) self.whyBox.textContent = t.whyNo; return; }
        self.whyCache = self.whyCache || {}; self.whyCache[w.fen] = b;
        if (cur()) self.whyShow(w, a, b);
      });
    });
  };
  /* one search as a promise (rejects when Stockfish cannot run) */
  function search(fen) {
    return new Promise(function (ok, no) { engine.run(fen, WHY_GO, function (r) { if (r.error) no(r); else { r.fen = fen; ok(r); } }); });
  }
  Training.prototype.searchBefore = function (fen) {
    var self = this;
    this.whyCache = this.whyCache || {};
    if (this.whyCache[fen]) return Promise.resolve(this.whyCache[fen]);
    return search(fen).then(function (b) { self.whyCache[fen] = b; return b; });
  };
  Training.prototype.sanL = function (san) {
    return this.lang === "de" ? san.replace(/[QRBN]/g, function (x) { return { Q: "D", R: "T", B: "L", N: "S" }[x]; }) : san;
  };
  /* The written explanations (data/training-explanations.json, EN and DE for every puzzle), loaded
     once, when the first one is opened: the page itself does not wait for them */
  var explanations = null;
  function loadExplanations() {
    if (explanations) return explanations;
    var host = document.querySelector("[data-pz-app]"), url = (host && host.getAttribute("data-pz-explain")) || "/data/training-explanations.json";
    explanations = fetch(url, /[?&]v=/.test(url) ? {} : { cache: "no-cache" }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); });
    explanations.catch(function () { explanations = null; });   // the next click tries again
    return explanations;
  }
  /* The solution's first move as Stockfish sees it: only when the written explanation is missing */
  Training.prototype.revEngine = function (p) {
    var self = this, t = this.t, c = new root.Chess(p.fen), u = p.moves[0], m = c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] || "q" });
    var san = this.sanL(m.san);
    if (c.isCheckmate()) return Promise.resolve(fmtT(t.revMate1, { m: san }));
    return search(c.fen()).then(function (a) {
      var out = [], after = whyScore(a, true);
      if (m.captured) out.push(fmtT(t.revTakes, { m: san, p: t.oppPieces[m.captured] }));
      if (after && after.mate != null && after.mate > 0) { out.push(fmtT(t.revMate, { m: san, n: after.mate + 1 })); return out.join(" "); }
      if (a.best) {
        var d = new root.Chess(a.fen), r = null;
        try { r = d.move({ from: a.best.slice(0, 2), to: a.best.slice(2, 4), promotion: a.best[4] || "q" }); } catch (e) { r = null; }
        if (r) out.push(r.captured ? fmtT(t.revDefTakes, { m: san, r: self.sanL(r.san), p: t.pieces[r.captured] }) : fmtT(t.revDef, { m: san, r: self.sanL(r.san) }));
      }
      if (after) {
        var n = whyNum(after);
        out.push(n >= 300 ? t.revGood : n >= 100 ? t.revSome : t.revHold);
        out.push(fmtT(t.revEval, { a: self.whyFmt(after) }));
      }
      return out.join(" ");
    });
  };
  /* After the puzzle (solved or solution shown): why the solution works, then each wrong move */
  Training.prototype.review = function () {
    var self = this, t = this.t, E = this.Z.esc, p = this.p, box = this.whyBox;
    if (!box.hidden) { box.hidden = true; this.whyBtn.setAttribute("aria-expanded", "false"); return; }
    this.whyBtn.setAttribute("aria-expanded", "true");
    box.hidden = false; box.classList.add("is-review");
    if (this.revFor === p.id + "|" + this.ps.tries.join(",") && this.revHtml) { box.innerHTML = this.revHtml; return; }
    box.textContent = t.whyLoading;
    var tok = this.whyTok, cur = function () { return self.whyTok === tok; };
    // why the solution works: the written explanation; without it (no connection) what Stockfish sees
    var sol = loadExplanations().then(function (d) {
      var x = d.texts && d.texts[p.id];
      return x ? x[self.lang] || x.en : self.revEngine(p);
    }, function () { return self.revEngine(p); });
    // the wrong moves of this try (each once, at most 3), each from the position where it was played
    var seen = {}, wrong = [];
    this.ps.tries.forEach(function (x) { if (!seen[x]) { seen[x] = 1; wrong.push(x); } });
    var more = Math.max(0, wrong.length - 3);
    wrong = wrong.slice(0, 3);
    var key = p.id + "|" + this.ps.tries.join(",");
    var html = function (solTxt, rows) {
      return "<strong>" + E(t.revSol) + "</strong><br>" + E(solTxt) +
        '<span class="pzt-whybox__sep"></span><strong class="pzt-whybox__bad">' + E(t.revYours) + "</strong><br>" +
        (!rows ? E(t.whyLoading) : rows.length ? rows.map(function (r) { return (r.m ? "<b>" + E(r.m) + "</b>: " : "") + E(r.text); }).join("<br>") + (more ? "<br>" + E(fmtT(t.revMore, { n: more })) : "") : E(t.revNone));
    };
    sol.then(function (solTxt) {
      var rows = [], failed = false, chain = Promise.resolve();
      if (wrong.length && cur()) box.innerHTML = html(solTxt, null);   // the explanation at once, the wrong moves when Stockfish is ready
      wrong.forEach(function (x) {
        chain = chain.then(function () {
          var step = +x.split(":")[0], w = x.split(":")[1], c2 = new root.Chess(p.fen);
          p.moves.slice(0, step).forEach(function (v) { c2.move({ from: v.slice(0, 2), to: v.slice(2, 4), promotion: v[4] || "q" }); });
          var fen = c2.fen(), mv = c2.move({ from: w.slice(0, 2), to: w.slice(2, 4), promotion: w[4] || "q" });
          var label = self.sanL(mv.san);
          if (c2.isGameOver()) { rows.push({ m: label, text: self.whyText({ fen: c2.fen(), gameOver: true }, null) }); return; }
          return search(c2.fen()).then(function (a) {
            return self.searchBefore(fen).then(function (b) { rows.push({ m: label, text: self.whyText(a, b, p.goal) || t.whyNo }); });
          });
        });
      });
      return chain.catch(function () {
        rows = [{ m: "", text: t.whyNo }]; failed = true;
      }).then(function () {
        if (!cur()) return;
        var h = html(solTxt, rows);
        if (!failed) { self.revFor = key; self.revHtml = h; }
        box.innerHTML = h;
      });
    }).catch(function () { if (cur()) box.textContent = t.whyNo; });
  };
  /* scores from the player's side: after = the search after the wrong move (opponent to move), best = before it */
  function whyScore(res, flip) {
    if (!res) return null;
    if (res.mate != null) return { mate: flip ? -res.mate : res.mate };
    return res.cp == null ? null : { cp: flip ? -res.cp : res.cp };
  }
  function whyNum(s) { return s.mate != null ? (s.mate > 0 ? 1e5 - s.mate : -1e5 - s.mate) : s.cp; }
  Training.prototype.whyFmt = function (s) {
    if (s.mate != null) return fmtT(this.t.mateIn, { n: Math.abs(s.mate) });
    var v = Math.round(s.cp / 10) / 10;
    return (v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(v).toFixed(1);
  };
  function fmtT(str, o) { return str.replace(/\{(\w+)\}/g, function (_, k) { return o[k] != null ? o[k] : ""; }); }
  Training.prototype.whyText = function (a, b, goal) {
    var t = this.t, out = [];
    if (a && a.gameOver) return t.whyDraw;
    var after = whyScore(a, true), best = whyScore(b, false);
    // 1. the opponent's best answer and what it does
    if (a && a.best) {
      var c = new root.Chess(a.fen), r = null;
      try { r = c.move({ from: a.best.slice(0, 2), to: a.best.slice(2, 4), promotion: a.best[4] || "q" }); } catch (e) { r = null; }
      if (r) {
        var m = this.sanL(r.san);
        if (c.isCheckmate()) out.push(fmtT(t.whyMate, { m: m }));
        else if (after && after.mate != null && after.mate < 0) out.push(fmtT(t.whyMateIn, { m: m, n: -after.mate - 1 || 1 }));
        else if (r.captured) {
          out.push(fmtT(t.whyTakes, { m: m, p: t.pieces[r.captured] }));
          if (!c.moves({ verbose: true }).some(function (x) { return x.to === r.to; })) out.push(t.whyFree);
        }
        else if (c.inCheck()) out.push(fmtT(t.whyCheck, { m: m }));
        else out.push(fmtT(t.whyReply, { m: m }));
      }
    }
    if (!after || !best) return out.join(" ");
    var na = whyNum(after), nb = whyNum(best);
    // 2. a forced mate that is gone or slower (counted from the move just played); only the mate
    //    the search found is named, never "no mate at all", which a short search cannot prove
    var mateGoal = best.mate != null && best.mate > 0;
    if (mateGoal) {
      if (after.mate != null && after.mate > 0) { out.push(fmtT(t.whySlower, { n: after.mate + 1 })); return out.join(" "); }
      out.push(fmtT(t.whyNoMate, { k: best.mate }));
    } else if (nb - na < 50) { out.push(t.whyClose); return out.join(" "); }
    // 3. the scores, and what they mean (a mate against you was already said in 1.)
    if (after.mate != null && after.mate < 0) return out.join(" ");
    if (na <= -150) out.push(nb <= -150 ? t.whyWorse : t.whyLost);
    else if (na < 100) out.push(nb >= 150 ? t.whyEqual : t.whySmall);
    else if (!mateGoal) out.push(nb - na >= 150 ? t.whyLess : t.whySmall);
    if (!mateGoal) out.push(fmtT(t.whyEval, { a: this.whyFmt(after), b: this.whyFmt(best) }));   // the lost mate says enough
    return out.join(" ");
  };
  Training.prototype.whyShow = function (w, a, b) {
    w.text = this.whyText(a, b, this.p.goal) || this.t.whyNo;
    this.whyBox.textContent = w.text;
  };

  /* ---------------- Explore (after solving): free analysis or a game against Stockfish ---------------- */
  // ex: {chess, line: [uci], pos, startFen, reachedFen, mode, eval}
  Training.prototype.exStart = function () {
    if (!this.ps.done || this.ex) return;
    this.clearTimers();
    this.unselect();
    // after a mate there is nothing left to play: begin at the start of the puzzle
    var reached = this.chess.fen(), over = this.chess.isGameOver();
    this.ex = { startFen: this.p.fen, reachedFen: reached, base: over ? this.p.fen : reached, line: [], pos: 0, mode: "free", eval: false, chess: new root.Chess(over ? this.p.fen : reached), sf: this.player === "w" ? "b" : "w", paused: false };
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
  /* which colour Stockfish plays: "w", "b" or "both" (it then plays on by itself, with Pause) */
  Training.prototype.exSide = function (side) {
    var e = this.ex;
    if (!e || e.sf === side) return;
    engine.cancel();
    this.exBusy = false;
    e.sf = side; e.paused = false;
    this.unselect();
    this.exModeUi();
    this.exShow();
  };
  Training.prototype.exEngineTurn = function () {
    var e = this.ex;
    return !!e && e.mode === "sf" && (e.sf === "both" || e.chess.turn() === e.sf);
  };
  Training.prototype.exModeUi = function () {
    var e = this.ex, m = e.mode;
    [].forEach.call(this.box.querySelectorAll("[data-exmode]"), function (b) { b.setAttribute("aria-checked", b.dataset.exmode === m ? "true" : "false"); });
    this.box.querySelector("[data-exsiderow]").hidden = m !== "sf";
    [].forEach.call(this.box.querySelectorAll("[data-exside]"), function (b) { b.setAttribute("aria-checked", b.dataset.exside === e.sf ? "true" : "false"); });
    var pb = this.box.querySelector(".pzt-ex__pause");
    pb.hidden = !(m === "sf" && e.sf === "both");
    pb.textContent = e.paused ? this.t.exGo : this.t.exPause;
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
    this.renderTurn(e.chess.turn());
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
    else if (e.mode === "sf") this.feedback(e.sf === "both" ? (e.paused ? t.exPaused : t.exWatch) : this.exEngineTurn() ? t.exThinking : t.exYour, "");
    else this.feedback(t.exFreeTip, "");
    this.exModeUi();
    this.exAnalyse();
    if (this.exEngineTurn() && !e.paused && !e.chess.isGameOver()) this.exEngineMove();
  };
  Training.prototype.exMine = function (sq) {
    var e = this.ex, pc = e && e.chess.get(sq);
    if (!pc || pc.color !== e.chess.turn()) return false;
    return e.mode === "free" || (e.sf !== "both" && pc.color !== e.sf && !this.exBusy);
  };
  Training.prototype.exMove = function (uci, fromEngine) {
    var e = this.ex;
    if (!e) return;
    var me = this;
    if (!fromEngine && uci.length === 4 && this.isPromo(e.chess, uci) && e.chess.moves({ square: uci.slice(0, 2), verbose: true }).some(function (x) { return x.to === uci.slice(2, 4); }))
      return this.board.askPromotion(uci, this.t.promo, function (x) { if (x) me.exMove(uci + x); });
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
    if (a === "next") return this.next();
    engine.cancel();
    this.exBusy = false;
    if (a === "pause") { e.paused = !e.paused; return this.exShow(); }
    if (e.sf === "both" && a !== "pause") e.paused = true;   // stepping through a game Stockfish plays alone: it waits
    if (a === "start" || a === "reached") { e.base = a === "start" ? e.startFen : e.reachedFen; e.line = []; e.pos = 0; }
    else if (a === "undo" && e.pos > 0) {
      e.pos--;
      if (e.mode === "sf" && e.sf !== "both") { this.exReplay(); if (e.pos > 0 && e.chess.turn() === e.sf) e.pos--; }   // back to your own move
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
    if (this.exEngineTurn() && !e.paused) return;   // the engine's own search shows the score
    out.textContent = "…";
    engine.run(fen, "go depth 14", function (res) {
      if (self.ex !== e || e.chess.fen() !== fen) return;
      if (res.error) { out.textContent = self.t.exNoEngine; return; }
      out.textContent = self.exScore(res, white);
    }, function () { out.textContent = self.t.exLoading; }, function (res) {
      if (self.ex === e && e.chess.fen() === fen) out.textContent = self.exScore(res, white);
    });
  };
  /* always from the side of the person solving the puzzle, as in the explanations ("?") */
  Training.prototype.exScore = function (res, white) {
    var mine = white === (this.player === "w"), t = this.t;
    if (res.mate != null) { var m = mine ? res.mate : -res.mate; return fmtT(t.exFor, { s: fmtT(m > 0 ? t.exMateFor : t.exMateBy, { n: Math.abs(m) }) }); }
    if (res.cp == null) return "…";
    var v = Math.round((mine ? res.cp : -res.cp) / 10) / 10;
    return fmtT(t.exFor, { s: (v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(v).toFixed(1) });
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

  /* opened from a skill in the Learning Path: show the puzzles of one mission */
  Training.prototype.showGoal = function (g) { if (this.p) this.setGoal(g); else if (GOALS.indexOf(g) > -1) this.st.goal = g; };
  Training.prototype.shown = function () { if (this.board) this.board.drawArrows(); };

  root.QGZTraining = {
    UI: UI,
    mount: function (box, ctx) { var t = new Training(box, ctx); t.start(); return { el: box, goal: function (g) { t.showGoal(g); }, shown: function () { t.shown(); }, rotate: function () { if (t.board) t.board.rotate(); } }; }
  };
})(window);
