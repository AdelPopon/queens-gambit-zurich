/* Home page: interactive Queen's Gambit board in the hero.
   - Starts by itself once: when the board is well in view and the visitor
     scrolls a little (up or down). A tap on the board or on "Tap the board to
     play it" also starts it. "Play again" replays it.
   - 1. d4 d5 2. c4 is played one move at a time: the start square lights up,
     the piece slides, then a pause.
   - Then Black chooses below the board: 2...dxc4 (Accepted, with the capture
     shown), 2...e6 (Declined) or 2...c6 (Slav Defense). A closable pop-up
     names the variation and links to the next date and to Instagram.
   Texts live in index.html (translated by tools/build.py). Nothing is stored. */
(function () {
  "use strict";
  var fig = document.querySelector("[data-hero-board]");
  if (!fig || !window.QGZBoard || !window.QGZ_PIECES) return;
  var el = fig.querySelector("[data-hero-board-el]");
  var choices = fig.querySelector("[data-hero-choices]");
  var pop = fig.querySelector("[data-hero-result]");
  var popName = fig.querySelector("[data-hero-result-name]"), popMoves = fig.querySelector("[data-hero-result-moves]");
  var replyOut = fig.querySelector("[data-hero-reply]");
  var playBtn = fig.querySelector("[data-hero-play]"), againBtn = fig.querySelector("[data-hero-again]");
  var label = fig.querySelector("[data-hero-label]");
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var LANG = document.documentElement.lang === "de" ? "de" : "en";

  var LIFT = 450, SLIDE = 900, PAUSE = 900;     // ms: start square lit, slide, pause between moves
  var START = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w - - 0 1";
  var GAMBIT = [   // [from, to, position after the move]
    ["d2", "d4", "rnbqkbnr/pppppppp/8/8/3P4/8/PPP1PPPP/RNBQKBNR b - - 0 1"],
    ["d7", "d5", "rnbqkbnr/ppp1pppp/8/3p4/3P4/8/PPP1PPPP/RNBQKBNR w - - 0 1"],
    ["c2", "c4", "rnbqkbnr/ppp1pppp/8/3p4/2PP4/8/PP2PPPP/RNBQKBNR b - - 0 1"]
  ];
  var ANSWER = {
    accept: ["d5", "c4", "rnbqkbnr/ppp1pppp/8/8/2pP4/8/PP2PPPP/RNBQKBNR w - - 0 1", " dxc4"],
    decline: ["e7", "e6", "rnbqkbnr/ppp2ppp/4p3/3p4/2PP4/8/PP2PPPP/RNBQKBNR w - - 0 1", " e6"],
    slav: ["c7", "c6", "rnbqkbnr/pp2pppp/2p5/3p4/2PP4/8/PP2PPPP/RNBQKBNR w - - 0 1", " c6"]
  };
  var state = "start", timers = [], run = 0;

  var board = new window.QGZBoard(el, {
    lang: LANG, label: label ? label.textContent.trim() : "Chessboard",
    onSquare: function () { if (state === "start") play(); },
    canDrag: function () { return false; }
  });
  board.setFen(START);
  if (playBtn) playBtn.addEventListener("click", play);
  if (againBtn) againBtn.addEventListener("click", function () { reset(); play(); });

  function later(fn, ms) {
    var id = run;
    timers.push(setTimeout(function () { if (id === run) fn(); }, ms));
  }

  /* Light the start square, slide the piece, show the new position.
     A captured piece fades out while the capturing piece arrives. */
  function move(from, to, fen, done) {
    var id = run;
    board.clearMarks("is-last is-ok is-sel");
    board.mark(from, "is-sel");
    later(function () {
      var a = board.cells[from], b = board.cells[to];
      var img = a && a.querySelector(".qb__pc"), victim = b && b.querySelector(".qb__pc");
      if (!img || reduced) { finish(); return; }
      var ra = img.getBoundingClientRect(), rb = b.getBoundingClientRect();
      var ghost = document.createElement("img");
      ghost.className = "hero-board__mover"; ghost.alt = ""; ghost.src = img.src;
      ghost.style.width = ra.width + "px"; ghost.style.height = ra.height + "px";
      ghost.style.transitionDuration = SLIDE + "ms";
      ghost.style.transform = "translate(" + ra.left + "px," + ra.top + "px)";
      document.body.appendChild(ghost);
      img.style.opacity = "0";
      if (victim) { victim.classList.add("hero-board__captured"); b.classList.add("is-cap-hit"); }
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          var dx = rb.left + (rb.width - ra.width) / 2, dy = rb.top + (rb.height - ra.height) / 2;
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
      board.setFen(fen);
      board.clearMarks("is-sel");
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
      if (i >= GAMBIT.length) { later(showChoices, 500); return; }
      var m = GAMBIT[i++];
      move(m[0], m[1], m[2], function () { later(next, PAUSE); });
    })();
  }

  function showChoices() {
    state = "choosing";
    choices.hidden = false;
    var first = choices.querySelector("[data-hero-choice]");
    if (first && fig.contains(document.activeElement)) first.focus({ preventScroll: true });
  }

  fig.querySelectorAll("[data-hero-choice]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      if (state !== "choosing") return;
      var key = btn.getAttribute("data-hero-choice"), m = ANSWER[key];
      state = "answering";
      choices.querySelectorAll("[data-hero-choice]").forEach(function (b) {
        b.disabled = true;
        b.classList.toggle("is-chosen", b === btn);
      });
      move(m[0], m[1], m[2], function () {
        if (replyOut) replyOut.textContent = m[3];
        popMoves.textContent = "1. d4 d5 2. c4" + m[3];
        popName.textContent = btn.querySelector("span").textContent;
        later(function () {
          state = "done";
          choices.hidden = true;
          pop.hidden = false;
          pop.focus({ preventScroll: true });
          if (againBtn) againBtn.hidden = false;
        }, 700);
      });
    });
  });

  /* Close the pop-up: the board stays in the position reached. */
  function dismiss() { pop.hidden = true; }
  fig.querySelectorAll("[data-hero-dismiss]").forEach(function (b) { b.addEventListener("click", dismiss); });
  fig.addEventListener("keydown", function (e) { if (e.key === "Escape" && !pop.hidden) { dismiss(); if (againBtn) againBtn.focus(); } });

  function reset() {
    run += 1;
    timers.forEach(clearTimeout); timers = [];
    document.querySelectorAll(".hero-board__mover").forEach(function (g) { g.remove(); });
    pop.hidden = true; choices.hidden = true;
    choices.querySelectorAll("[data-hero-choice]").forEach(function (b) { b.disabled = false; b.classList.remove("is-chosen"); });
    if (replyOut) replyOut.textContent = "";
    board.clearMarks(); board.setFen(START);
    if (againBtn) againBtn.hidden = true;
    if (playBtn) playBtn.hidden = false;
    state = "start";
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
})();
