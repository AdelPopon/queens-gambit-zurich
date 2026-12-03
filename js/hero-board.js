/* Home page: interactive Queen's Gambit board in the hero.
   Tap the board (or "Tap the board to play it"): 1. d4 d5 2. c4 is played,
   then a small pop-up asks "Do you accept the gambit?". Accept plays
   2...dxc4, decline 2...e6; both end with a link to the next club date and
   to Instagram. Texts live in index.html (translated by tools/build.py).
   Uses js/puzzles/board.js and pieces.js; nothing is stored. */
(function () {
  "use strict";
  var fig = document.querySelector("[data-hero-board]");
  if (!fig || !window.QGZBoard || !window.QGZ_PIECES) return;
  var el = fig.querySelector("[data-hero-board-el]");
  var ask = fig.querySelector("[data-hero-ask]");
  var results = {
    accept: fig.querySelector('[data-hero-result="accept"]'),
    decline: fig.querySelector('[data-hero-result="decline"]')
  };
  var playBtn = fig.querySelector("[data-hero-play]"), againBtn = fig.querySelector("[data-hero-again]");
  var label = fig.querySelector("[data-hero-label]");
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var LANG = document.documentElement.lang === "de" ? "de" : "en";

  var START = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w - - 0 1";
  var GAMBIT = [   // [from, to, position after the move]
    ["d2", "d4", "rnbqkbnr/pppppppp/8/8/3P4/8/PPP1PPPP/RNBQKBNR b - - 0 1"],
    ["d7", "d5", "rnbqkbnr/ppp1pppp/8/3p4/3P4/8/PPP1PPPP/RNBQKBNR w - - 0 1"],
    ["c2", "c4", "rnbqkbnr/ppp1pppp/8/3p4/2PP4/8/PP2PPPP/RNBQKBNR b - - 0 1"]
  ];
  var ANSWER = {
    accept: ["d5", "c4", "rnbqkbnr/ppp1pppp/8/8/2pP4/8/PP2PPPP/RNBQKBNR w - - 0 1"],
    decline: ["e7", "e6", "rnbqkbnr/ppp2ppp/4p3/3p4/2PP4/8/PP2PPPP/RNBQKBNR w - - 0 1"]
  };
  var state = "start", timers = [];

  var board = new window.QGZBoard(el, {
    lang: LANG, label: label ? label.textContent.trim() : "Chessboard",
    onSquare: function () { if (state === "start") play(); },
    canDrag: function () { return false; }
  });
  board.setFen(START);
  if (playBtn) playBtn.addEventListener("click", play);
  if (againBtn) againBtn.addEventListener("click", reset);

  function later(fn, ms) { timers.push(setTimeout(fn, reduced ? Math.min(ms, 150) : ms)); }

  /* Slide a piece from one square to another, then show the new position. */
  function move(from, to, fen, done) {
    var a = board.cells[from], b = board.cells[to], img = a && a.querySelector(".qb__pc");
    board.clearMarks("is-last is-ok");
    if (!img || reduced) { finish(); return; }
    var ra = img.getBoundingClientRect(), rb = b.getBoundingClientRect();
    var ghost = document.createElement("img");
    ghost.className = "hero-board__mover"; ghost.alt = ""; ghost.src = img.src;
    ghost.style.width = ra.width + "px"; ghost.style.height = ra.height + "px";
    ghost.style.transform = "translate(" + ra.left + "px," + ra.top + "px)";
    document.body.appendChild(ghost);
    img.style.opacity = "0";
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        var dx = rb.left + (rb.width - ra.width) / 2, dy = rb.top + (rb.height - ra.height) / 2;
        ghost.style.transform = "translate(" + dx + "px," + dy + "px)";
      });
    });
    var ended = false;
    function end() { if (ended) return; ended = true; ghost.remove(); finish(); }
    ghost.addEventListener("transitionend", end);
    setTimeout(end, 700);
    function finish() {
      board.setFen(fen);
      board.mark(from, "is-last"); board.mark(to, "is-last");
      if (done) done();
    }
  }

  function play() {
    if (state !== "start") return;
    state = "playing";
    if (playBtn) playBtn.hidden = true;
    var i = 0;
    (function next() {
      if (i >= GAMBIT.length) { later(showAsk, 450); return; }
      var m = GAMBIT[i++];
      move(m[0], m[1], m[2], function () { later(next, 380); });
    })();
  }

  function showAsk() {
    state = "asking";
    board.mark("c4", "is-hint");
    ask.hidden = false;
    ask.focus({ preventScroll: true });
  }

  fig.querySelectorAll("[data-hero-choice]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      if (state !== "asking") return;
      var choice = btn.getAttribute("data-hero-choice"), m = ANSWER[choice];
      state = "answering";
      ask.hidden = true;
      board.clearMarks("is-hint");
      later(function () {
        move(m[0], m[1], m[2], function () {
          later(function () {
            state = "done";
            results[choice].hidden = false;
            results[choice].focus({ preventScroll: true });
            if (againBtn) againBtn.hidden = false;
          }, 500);
        });
      }, 150);
    });
  });

  // "See the next date" closes the pop-up (the link then scrolls to the dates)
  fig.querySelectorAll("[data-hero-close]").forEach(function (a) {
    a.addEventListener("click", function () { Object.keys(results).forEach(function (k) { results[k].hidden = true; }); });
  });

  function reset() {
    timers.forEach(clearTimeout); timers = [];
    ask.hidden = true; results.accept.hidden = true; results.decline.hidden = true;
    board.clearMarks(); board.setFen(START);
    if (againBtn) againBtn.hidden = true;
    if (playBtn) playBtn.hidden = false;
    state = "start";
    if (playBtn) playBtn.focus();
  }

  // Escape closes an open pop-up
  fig.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    if (!ask.hidden || !results.accept.hidden || !results.decline.hidden) reset();
  });
})();
