/* Home page: interactive Queen's Gambit board in the hero.
   - Starts by itself once, when the board is well in view and the visitor
     scrolls a little; ▶ (or a tap on the board) also starts it, ⏮ goes back
     to the starting position at any moment, also during a game.
   - 1. d4 d5 2. c4 one move at a time (start square lit, smooth slide, pause).
   - Black chooses under the board: 2...dxc4 (capture shown), 2...e6 or 2...c6.
     The board stays visible; the variation name, links and "Continue playing"
     appear under it.
   - "Continue playing": the visitor plays White from that position, Black
     answers automatically. The chess rules (js/vendor/chess.js, also used by
     the puzzles) are loaded only at that moment.
   - The notation in the caption follows the moves, and a line ties the text
     under the board to the pawn it is about.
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
  var frame = $(".hero-board") || fig, moveEls = fig.querySelectorAll("[data-hero-move]"), lead = null, leadAt = null;
  var MSG = {};
  var tpl = $("[data-hero-msgs]");
  if (tpl) (tpl.content || tpl).querySelectorAll("[data-m]").forEach(function (m) { MSG[m.getAttribute("data-m")] = m.textContent.trim(); });
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var LANG = document.documentElement.lang === "de" ? "de" : "en";

  var LIFT = 450, SLIDE = 900, PAUSE = 900;     // ms: start square lit, slide, pause between moves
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

  /* Light the start square, slide the piece, show the new position.
     A captured piece fades out while the capturing piece arrives. */
  function move(from, to, nextFen, done) {
    var id = run;
    board.clearMarks("is-last is-ok is-sel is-dot is-cap");
    board.mark(from, "is-sel");
    later(function () {
      var a = board.cells[from], b = board.cells[to];
      var img = a && a.querySelector(".qb__pc"), victim = b && b.querySelector(".qb__pc");
      if (!img || reduced) { finish(); return; }
      // Measured inside the frame, so the piece stays on course while the page scrolls.
      var ra = img.getBoundingClientRect(), rb = b.getBoundingClientRect(), rf = frame.getBoundingClientRect();
      var ox = rf.left + frame.clientLeft, oy = rf.top + frame.clientTop;
      var ghost = document.createElement("img");
      ghost.className = "hero-board__mover"; ghost.alt = ""; ghost.src = img.src;
      ghost.style.width = ra.width + "px"; ghost.style.height = ra.height + "px";
      ghost.style.transitionDuration = SLIDE + "ms";
      ghost.style.transform = "translate(" + (ra.left - ox) + "px," + (ra.top - oy) + "px)";
      frame.appendChild(ghost);
      img.style.opacity = "0";
      if (victim) { victim.classList.add("hero-board__captured"); b.classList.add("is-cap-hit"); }
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          var dx = rb.left - ox + (rb.width - ra.width) / 2, dy = rb.top - oy + (rb.height - ra.height) / 2;
          ghost.style.transform = "translate(" + dx + "px," + dy + "px)";
        });
      });
      var ended = false;
      function end() { if (ended) return; ended = true; ghost.remove(); if (id === run) finish(); }
      ghost.addEventListener("transitionend", end);
      setTimeout(end, SLIDE + 300);
    }, LIFT);
    function finish() {
      if (board.cells[to]) board.cells[to].classList.remove("is-cap-hit");
      // The board reuses the captured piece's image for the piece that arrives:
      // take the fade-out class off, or the capturing piece stays invisible.
      var old = board.cells[to] && board.cells[to].querySelector(".hero-board__captured");
      if (old) old.classList.remove("hero-board__captured");
      fen = nextFen;
      board.setFen(nextFen);
      board.clearMarks("is-sel");
      board.mark(from, "is-last"); board.mark(to, "is-last");
      if (done) done();
    }
  }

  /* Notation in the caption: moves up to n are played, move n is lit. */
  function note(n) {
    for (var k = 0; k < moveEls.length; k++) {
      moveEls[k].classList.toggle("is-played", k < n);
      moveEls[k].classList.toggle("is-now", k === n - 1);
    }
  }

  /* A line from the block under the board (the choices or the result) up to
     the square it is about. tie(null) removes it. */
  function tie(block, sq) {
    if (lead) { lead.remove(); lead = null; }
    leadAt = block ? [block, sq] : null;
    var cell = block && board.cells[sq];
    if (!cell || block.hidden) return;
    var rc = cell.getBoundingClientRect(), rg = fig.getBoundingClientRect(), rb = block.getBoundingClientRect();
    var top = rc.bottom - rc.height * 0.12 - rg.top - fig.clientTop;
    lead = document.createElement("span");
    lead.className = "hero-board__lead"; lead.setAttribute("aria-hidden", "true");
    lead.style.left = (rc.left + rc.width / 2 - rg.left - fig.clientLeft) + "px";
    lead.style.top = top + "px";
    lead.style.height = Math.max(0, rb.top - rg.top - fig.clientTop - 4 - top) + "px";
    fig.appendChild(lead);
  }
  window.addEventListener("resize", function () { if (leadAt) tie(leadAt[0], leadAt[1]); });

  /* ---------- The opening ---------- */
  function play() {
    if (state !== "start") return;
    state = "playing"; controls();
    var i = 0;
    (function next() {
      if (i >= GAMBIT.length) { later(showChoices, 500); return; }
      var m = GAMBIT[i++], n = i;
      move(m[0], m[1], m[2], function () { note(n); later(next, PAUSE); });
    })();
  }

  function showChoices() {
    state = "choosing"; controls();
    choices.hidden = false;
    tie(choices, "c4");
  }

  fig.querySelectorAll("[data-hero-choice]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      if (state !== "choosing") return;
      var m = ANSWER[btn.getAttribute("data-hero-choice")];
      state = "answering"; controls();
      choices.hidden = true;                       // the board stays fully visible
      tie(null);
      move(m[0], m[1], m[2], function () {
        replyOut.textContent = m[3]; note(4);
        resultName.textContent = btn.querySelector("span").textContent;
        state = "done"; controls();
        result.hidden = false;
        continueBtn.hidden = false;
        tie(result, m[1]);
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
    tie(null); note(5);                            // the game goes on: no move in the caption is the latest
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
    document.querySelectorAll(".hero-board__mover").forEach(function (g) { g.remove(); });
    choices.hidden = true; result.hidden = true;
    say("");
    replyOut.textContent = ""; note(0); tie(null);
    chess = null; selected = null; fen = START;
    board.clearMarks(); board.setFen(START);
    state = "start"; controls();
  }

  /* Start once by itself: board well in view + a little scrolling. */
  var inView = false, autoDone = false;
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { inView = e.intersectionRatio >= 0.6; });
    }, { threshold: [0, 0.6, 1] }).observe(el);
    window.addEventListener("scroll", function () {
      if (autoDone || !inView || state !== "start") return;
      autoDone = true;
      play();
    }, { passive: true });
  }
  controls();
})();
