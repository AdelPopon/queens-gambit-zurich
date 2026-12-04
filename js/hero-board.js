/* Home page: interactive Queen's Gambit board in the hero.
   - Starts by itself once, 1 s after the page opens (or when the board
     comes into view on small screens); ▶ (or a tap on the board) also starts it, ⏮ goes back
     to the starting position at any moment, also during a game.
   - 1. d4 d5 2. c4 one move at a time (start square lit, the piece glides, pause).
   - Black chooses under the board: 2...dxc4 (capture shown), 2...e6 or 2...c6.
     The board stays visible; the variation name, links and "Continue playing"
     appear under it.
   - "Continue playing": the visitor plays White from that position, Black
     answers automatically. The chess rules (js/vendor/chess.js, also used by
     the puzzles) are loaded only at that moment.
   Texts live in index.html (translated by tools/build.py). Nothing is stored. */
(function () {
  "use strict";
  var fig = document.querySelector("[data-hero-board]");
  if (!fig || !window.QGZBoard || !window.QGZ_PIECES) return;
  var $ = function (s) { return fig.querySelector(s); };
  var el = $("[data-hero-board-el]"), choices = $("[data-hero-choices]"), result = $("[data-hero-result]");
  var resultName = $("[data-hero-result-name]"), replyOut = $("[data-hero-reply]"), status = $("[data-hero-status]");
  var playBtn = $("[data-hero-play]"), rewindBtn = $("[data-hero-rewind]"), continueBtn = $("[data-hero-continue]");
  var label = $("[data-hero-label]");
  var MSG = {};
  var tpl = $("[data-hero-msgs]");
  if (tpl) (tpl.content || tpl).querySelectorAll("[data-m]").forEach(function (m) { MSG[m.getAttribute("data-m")] = m.textContent.trim(); });
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var LANG = document.documentElement.lang === "de" ? "de" : "en";

  var LIFT = 300, SLIDE = 900, PAUSE = 900;     // ms: start square lit, slide, pause between moves
  // "Reduce motion": the moves are the content, so pieces still glide, but
  // shorter, and the board does not start by itself.
  if (reduced) { LIFT = 150; SLIDE = 450; }
  var START = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
  var GAMBIT = [   // [from, to, position after the move]
    ["d2", "d4", "rnbqkbnr/pppppppp/8/8/3P4/8/PPP1PPPP/RNBQKBNR b KQkq - 0 1"],
    ["d7", "d5", "rnbqkbnr/ppp1pppp/8/3p4/3P4/8/PPP1PPPP/RNBQKBNR w KQkq - 0 2"],
    ["c2", "c4", "rnbqkbnr/ppp1pppp/8/3p4/2PP4/8/PP2PPPP/RNBQKBNR b KQkq - 0 2"]
  ];
  var ANSWER = {
    accept: ["d5", "c4", "rnbqkbnr/ppp1pppp/8/8/2pP4/8/PP2PPPP/RNBQKBNR w KQkq - 0 3", " dxc4"],
    decline: ["e7", "e6", "rnbqkbnr/ppp2ppp/4p3/3p4/2PP4/8/PP2PPPP/RNBQKBNR w KQkq - 0 3", " e6"],
    slav: ["c7", "c6", "rnbqkbnr/pp2pppp/2p5/3p4/2PP4/8/PP2PPPP/RNBQKBNR w KQkq - 0 3", " c6"]
  };
  var state = "start", timers = [], run = 0, fen = START, chess = null, selected = null;

  var board = new window.QGZBoard(el, {
    lang: LANG, label: label ? label.textContent.trim() : "Chessboard",
    onSquare: onSquare,
    onDrop: function (from, to) { if (state === "game") userMove(from, to); },
    canDrag: function (sq) { return state === "game" && targets(sq).length > 0; },
    onDragStart: function (sq) { if (state === "game") select(sq); }
  });
  board.setFen(START);
  playBtn.addEventListener("click", function () { if (state !== "start") reset(); play(); });
  rewindBtn.addEventListener("click", function () { reset(); playBtn.focus(); });
  continueBtn.addEventListener("click", startGame);

  function later(fn, ms) {
    var id = run;
    timers.push(setTimeout(function () { if (id === run) fn(); }, ms));
  }
  function controls() {
    playBtn.disabled = state === "playing" || state === "answering";
    rewindBtn.disabled = state === "start";
  }
  function say(text) { status.textContent = text || ""; status.hidden = !text; }

  /* Light the start square, then let the piece itself glide to its new square
     inside the board (no floating copy, so scrolling and redrawing cannot make
     it jump). A captured piece fades out as the capturing piece arrives. */
  var EASE = "cubic-bezier(.45, 0, .2, 1)";
  function clearGlide(img) {
    img.classList.remove("is-gliding", "hero-board__captured");
    img.style.transition = ""; img.style.transform = "";
  }
  function move(from, to, nextFen, done) {
    var id = run;
    board.clearMarks("is-last is-ok is-sel is-dot is-cap");
    board.mark(from, "is-sel");
    later(function () {
      var a = board.cells[from], b = board.cells[to];
      var img = a && a.querySelector(".qb__pc"), victim = b && b.querySelector(".qb__pc");
      if (!img) { finish(); return; }
      var ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
      a.classList.add("is-moving");
      img.classList.add("is-gliding");
      img.style.transition = "transform " + SLIDE + "ms " + EASE;
      void img.offsetWidth;                         // Safari: apply the transition before moving
      requestAnimationFrame(function () {
        if (id !== run) return;
        img.style.transform = "translate(" + (rb.left - ra.left) + "px," + (rb.top - ra.top) + "px)";
        if (victim) later(function () { victim.classList.add("hero-board__captured"); b.classList.add("is-cap-hit"); }, SLIDE * 0.55);
      });
      var ended = false;
      function end(e) {
        if (ended || (e && e.target !== img)) return;
        ended = true;
        if (id !== run) return;
        // Put the piece in its new square in the same frame its glide ends.
        if (victim && victim.parentNode) victim.remove();
        a.classList.remove("is-moving");
        b.appendChild(img);
        clearGlide(img);
        finish();
      }
      img.addEventListener("transitionend", end);
      later(end, SLIDE + 200);
    }, LIFT);
    function finish() {
      if (board.cells[to]) board.cells[to].classList.remove("is-cap-hit");
      fen = nextFen;
      board.setFen(nextFen);
      board.clearMarks("is-sel");
      board.mark(from, "is-last"); board.mark(to, "is-last");
      if (done) done();
    }
  }

  /* ---------- The opening ---------- */
  function play() {
    if (state !== "start") return;
    state = "playing"; controls();
    var i = 0;
    (function next() {
      if (i >= GAMBIT.length) { later(showChoices, 500); return; }
      var m = GAMBIT[i++];
      move(m[0], m[1], m[2], function () { later(next, PAUSE); });
    })();
  }

  function showChoices() {
    state = "choosing"; controls();
    choices.hidden = false;
  }

  fig.querySelectorAll("[data-hero-choice]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      if (state !== "choosing") return;
      var m = ANSWER[btn.getAttribute("data-hero-choice")];
      state = "answering"; controls();
      choices.hidden = true;                       // the board stays fully visible
      move(m[0], m[1], m[2], function () {
        replyOut.textContent = m[3];
        resultName.textContent = btn.querySelector("span").textContent;
        state = "done"; controls();
        result.hidden = false;
        continueBtn.hidden = false;
      });
    });
  });

  /* ---------- Continue playing (White against the computer) ---------- */
  var chessLoading = null;
  function loadChess() {
    if (window.Chess) return Promise.resolve();
    if (chessLoading) return chessLoading;
    var own = document.querySelector('script[src*="hero-board.js"]');
    var v = own && /\?v=([^&"]+)/.exec(own.getAttribute("src"));
    chessLoading = new Promise(function (resolve, reject) {
      var s = document.createElement("script");
      s.src = "/js/vendor/chess.js" + (v ? "?v=" + v[1] : "");
      s.onload = resolve;
      s.onerror = function () { chessLoading = null; reject(); };
      document.head.appendChild(s);
    });
    return chessLoading;
  }

  function startGame() {
    if (state !== "done") return;
    var id = run;
    continueBtn.hidden = true;
    say(MSG.loading);
    loadChess().then(function () {
      if (id !== run) return;
      chess = new window.Chess(fen);
      state = "game"; controls();
      say(MSG.your);
    }, function () { if (id === run) say(MSG.error); });
  }

  function targets(sq) {
    if (state !== "game" || !chess || chess.turn() !== "w") return [];
    var p = chess.get(sq);
    if (!p || p.color !== "w") return [];
    var t = chess.moves({ square: sq, verbose: true }).map(function (m) { return m.to; });
    return t.filter(function (x, i) { return t.indexOf(x) === i; });
  }
  function select(sq) {
    board.clearMarks("is-sel is-dot is-cap");
    selected = sq;
    board.mark(sq, "is-sel");
    targets(sq).forEach(function (t) { board.mark(t, board.pieces[t] ? "is-cap" : "is-dot"); });
  }
  function onSquare(sq) {
    if (state === "start") { play(); return; }
    if (state !== "game") return;
    if (selected && selected !== sq && targets(selected).indexOf(sq) > -1) { userMove(selected, sq); return; }
    if (targets(sq).length) { select(sq); return; }
    selected = null; board.clearMarks("is-sel is-dot is-cap");
  }

  function userMove(from, to) {
    selected = null;
    var m;
    try { m = chess.move({ from: from, to: to, promotion: "q" }); } catch (e) { m = null; }
    if (!m) { board.flash(to, "is-bad", 500); return; }
    fen = chess.fen();
    board.setFen(fen);
    board.clearMarks();
    board.mark(from, "is-last"); board.mark(to, "is-last");
    if (over()) return;
    state = "thinking"; controls();
    say(MSG.thinking);
    later(blackMove, 500);
  }

  function blackMove() {
    var m = pickMove(chess);
    if (!m) { over(); return; }
    chess.move(m);
    state = "animating";
    move(m.from, m.to, chess.fen(), function () {
      state = "game"; controls();
      if (!over()) say(chess.inCheck() ? MSG.check + " " + MSG.your : MSG.your);
    });
  }

  function over() {
    if (chess.isCheckmate()) { state = "over"; say(chess.turn() === "b" ? MSG.win : MSG.lose); controls(); return true; }
    if (chess.isDraw() || chess.isStalemate()) { state = "over"; say(MSG.draw); controls(); return true; }
    return false;
  }

  /* Black's move: a light, friendly opponent. Prefers mate, then winning
     material without losing it back next move, with a little development
     and some randomness so games differ. */
  var VALUE = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
  function material(c) {
    var s = 0;
    c.board().forEach(function (row) { row.forEach(function (x) { if (x) s += (x.color === "b" ? 1 : -1) * VALUE[x.type]; }); });
    return s;
  }
  function pickMove(c) {
    var moves = c.moves({ verbose: true }), best = null, bestScore = -Infinity;
    moves.forEach(function (m) {
      var t = new window.Chess(c.fen());
      t.move(m);
      var score;
      if (t.isCheckmate()) score = 1000;
      else if (t.isDraw()) score = -5;
      else {
        score = material(t);
        var worst = 0;                              // White's best reply (captures and mates)
        t.moves({ verbose: true }).forEach(function (r) {
          if (r.san.indexOf("#") > -1) worst = Math.max(worst, 500);
          else if (r.captured) worst = Math.max(worst, VALUE[r.captured]);
        });
        score -= worst;
        if ((m.piece === "n" || m.piece === "b") && m.from[1] === "8") score += 0.3;   // develop
        if (m.san === "O-O" || m.san === "O-O-O") score += 0.4;
        if (m.piece === "k" && !m.san.startsWith("O")) score -= 0.2;
      }
      score += Math.random() * 0.25;
      if (score > bestScore) { bestScore = score; best = m; }
    });
    return best;
  }

  /* ---------- Back to the starting position ---------- */
  function reset() {
    run += 1;
    timers.forEach(clearTimeout); timers = [];
    el.querySelectorAll(".qb__pc").forEach(clearGlide);
    el.querySelectorAll(".is-moving").forEach(function (c) { c.classList.remove("is-moving"); });
    choices.hidden = true; result.hidden = true;
    say("");
    replyOut.textContent = "";
    chess = null; selected = null; fen = START;
    board.clearMarks(); board.setFen(START);
    state = "start"; controls();
  }

  /* Start once by itself, 1 s after the page opens, so the visitor can
     take in the page first. If the board is not in view yet (small screens),
     it starts as soon as it comes into view. */
  var START_DELAY = 1000, inView = !("IntersectionObserver" in window), waited = false, autoDone = false;
  function autoplay() {
    if (reduced || autoDone || !waited || !inView) return;
    autoDone = true;
    if (state === "start") play();
  }
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { inView = e.intersectionRatio >= 0.6; });
      autoplay();
    }, { threshold: [0, 0.6, 1] }).observe(el);
  }
  function arm() { setTimeout(function () { waited = true; autoplay(); }, START_DELAY); }
  if (document.readyState === "complete") arm(); else window.addEventListener("load", arm);
  controls();
})();
