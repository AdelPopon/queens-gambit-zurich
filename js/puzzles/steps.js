/* QGZ Chess Puzzles: a small player for one step at a time, on one board. Used by
     Chess Fundamentals (js/puzzles/basics.js): lessons and first exercises, with hints and solution,
     Chess Skills Assessment (js/puzzles/placement.js): test = true, one answer, no help and no word about right or
     wrong; the answer can be changed until "Next".
   Steps (data/fundamentals.json, see PUZZLES.md):
     learn   a text next to a position with marked squares and arrows
     tap     tap the right square(s): mode "all" or "one"
     move    play the move(s) of "lines"; "mate": every checkmate counts
     choice  choose an answer
     seq     several squares, asked one after the other ("items"; with "pc" the piece is set up there)
     collect mini game: free moves until every black piece is captured, or "to" is reached
     play    mini game against simple replies: "promote" (pawns only) or "mate"
     recap   what to remember (points)
   learn with "try": the piece can be moved about freely; with "demo": the moves can be watched.
   Positions may leave the kings out (one piece alone on the board), so the rules are asked with
   skipValidation. It saves nothing: onDone(result) tells the page what happened. */
(function (root) {
  "use strict";
  var UI = {
    en: { next: "Next", got: "Got it", hint: "Give me a hint", hint2: "One more hint", solution: "Show me the solution", right: "Right!", wrong: "Not yet. Try again.", wrongSq: "Not this square. Try again.",
      found: "Good. {n} to go.", found1: "Good. One more.", from: "This is where the piece stands. Where can it go?", shown: "This is the solution.", again: "Do it again", white: "White to move", black: "Black to move", board: "Chessboard",
      demo: "Watch it on the board", demo2: "Watch again", back: "Put it back", reset: "Start again", moves: "Moves: {n}", left: "{n} to go", best: "Done in {n} moves. The shortest way takes {m}.", bestOk: "Done in {n} moves. There is no shorter way.",
      win: "You did it!", lost: "Black got there first. Protect your pawns and try again.", drawn: "The side to move has no move left: a draw. Try again and keep a way open.", stale: "Stalemate: the king is not in check and cannot move. That is only a draw. Try again and leave him a square.", rook: "The king has taken a rook. Try again and keep your rooks at a distance.", long: "This takes long. Start again: one rook closes a rank, the other gives check on the next one.", skip: "Skip the game", checkok: "White is to move.",
      phase: { discover: "Discover", understand: "Understand", practise: "Practise", play: "Play", remember: "Remember" }, dunno: "I don't know", tHeld: "Your answer is marked. You can still change it.", tMove: "Your move is on the board. You can still take it back.", tBack: "Take it back", promote: "Promote to", task: "Your task" },
    de: { next: "Weiter", got: "Verstanden", hint: "Gib mir einen Tipp", hint2: "Noch ein Tipp", solution: "Zeig mir die Lösung", right: "Richtig!", wrong: "Noch nicht. Versuch es noch einmal.", wrongSq: "Nicht dieses Feld. Versuch es noch einmal.",
      found: "Gut. Noch {n}.", found1: "Gut. Noch eines.", from: "Hier steht die Figur selbst. Wohin kann sie ziehen?", shown: "Das ist die Lösung.", again: "Noch einmal machen", white: "Weiss am Zug", black: "Schwarz am Zug", board: "Schachbrett",
      demo: "Auf dem Brett anschauen", demo2: "Noch einmal anschauen", back: "Zurückstellen", reset: "Neu beginnen", moves: "Züge: {n}", left: "Noch {n}", best: "In {n} Zügen geschafft. Der kürzeste Weg braucht {m}.", bestOk: "In {n} Zügen geschafft. Kürzer geht es nicht.",
      win: "Geschafft!", lost: "Schwarz war schneller. Decke deine Bauern und versuch es noch einmal.", drawn: "Wer am Zug ist, kann nicht mehr ziehen: unentschieden. Versuch es noch einmal und halte einen Weg offen.", stale: "Patt: Der König steht nicht im Schach und kann nicht ziehen. Das ist nur ein Remis. Versuch es noch einmal und lass ihm ein Feld.", rook: "Der König hat einen Turm geschlagen. Versuch es noch einmal und halte deine Türme auf Abstand.", long: "Das dauert lange. Beginne neu: Ein Turm sperrt eine Reihe, der andere gibt auf der nächsten Schach.", skip: "Spiel überspringen", checkok: "Weiss ist am Zug.",
      phase: { discover: "Entdecken", understand: "Verstehen", practise: "Üben", play: "Spielen", remember: "Merken" }, dunno: "Ich weiss es nicht", tHeld: "Deine Antwort ist markiert. Du kannst sie noch ändern.", tMove: "Dein Zug ist auf dem Brett. Du kannst ihn noch zurücknehmen.", tBack: "Zurücknehmen", promote: "Umwandeln in", task: "Deine Aufgabe" }
  };
  function pos(fen) { return new root.Chess(fen, { skipValidation: true }); }
  function uci(m) { return m.from + m.to + (m.promotion || ""); }
  function turn(fen, side) { var f = fen.split(" "); f[1] = side; f[3] = "-"; return f.join(" "); }
  function noEp(c) { var f = c.fen().split(" "); f[3] = "-"; return pos(f.join(" ")); }        // the pawn race knows no en passant: it comes later
  /* A reply in words: the notation comes only in the last topic */
  var WHO = { en: { w: "White", b: "Black", p: "pawn", n: "knight", b_: "bishop", r: "rook", q: "queen", k: "king" },
    de: { w: "Weiss", b: "Schwarz", p: "Bauern", n: "Springer", b_: "Läufer", r: "Turm", q: "Dame", k: "König" } };
  function said(m, lang) {
    var L = WHO[lang] || WHO.en, who = L[m.color], p = L[m.piece === "b" ? "b_" : m.piece], de = lang === "de", h = de ? (m.piece === "q" ? ["die", "der"] : ["den", "dem"]) : null;
    if (/[kq]/.test(m.flags)) return de ? who + " rochiert." : who + " castles.";
    if (m.captured) return de ? who + " schlägt mit " + h[1] + " " + p + " auf " + m.to + "." : who + " captures on " + m.to + " with the " + p + ".";
    return de ? who + " zieht " + h[0] + " " + p + " nach " + m.to + "." : who + " moves the " + p + " to " + m.to + ".";
  }
  function fmt(x, o) { return x.replace(/\{(\w+)\}/g, function (_, k) { return o[k]; }); }
  function count(c, color, type) { var n = 0; c.board().forEach(function (r) { r.forEach(function (x) { if (x && x.color === color && (!type || x.type === type)) n++; }); }); return n; }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  /* Replies of the mini games. Kept simple on purpose: enough to make the rule felt, no strong opponent. */
  function pawnReply(c) {
    var ms = c.moves({ verbose: true });
    function after(m) { var d = pos(c.fen()); d.move(m); return d.moves({ verbose: true }); }
    function group(f) { var g = ms.filter(f); return g.length ? pick(g) : null; }
    return group(function (m) { return m.promotion; }) ||
      group(function (m) { return m.captured && !after(m).some(function (x) { return x.promotion; }); }) ||
      group(function (m) { return !after(m).some(function (x) { return x.captured || x.promotion; }); }) ||
      group(function (m) { return !after(m).some(function (x) { return x.promotion; }); }) || pick(ms);
  }
  function kingReply(c) {
    var ms = c.moves({ verbose: true }), take = ms.filter(function (m) { return m.captured; });
    if (take.length) return pick(take);
    // the king tries to stay away from the edge
    var mid = function (m) { return Math.abs("abcdefgh".indexOf(m.to[0]) - 3.5) + Math.abs(+m.to[1] - 4.5); }, best = Math.min.apply(null, ms.map(mid));
    return pick(ms.filter(function (m) { return mid(m) <= best + .5; }));
  }
  function same(a, b) { return a === b || (a.length === 4 && b === a + "q"); }

  function Player(host, o) {
    var Z = root.QGZPz, self = this;
    this.o = o; this.lang = o.lang; this.t = UI[o.lang] || UI.en; this.E = Z.esc;
    this.el = Z.el("div", "pzs" + (o.test ? " pzs--test" : ""));
    this.el.innerHTML = '<div class="pzs-board"><div data-b></div></div><div class="pzs-side"><section class="pzs-card" data-card></section></div>';
    host.appendChild(this.el);
    this.card = this.el.querySelector("[data-card]");
    this.board = new root.QGZBoard(this.el.querySelector("[data-b]"), {
      lang: o.lang, label: this.t.board,
      canDrag: function (sq) { return self.set.method !== "click" && self.targets(sq).length > 0; },
      onDragStart: function (sq) { self.select(sq); },
      onDragCancel: function () { self.unselect(); },
      onDrop: function (a, b) { self.unselect(); if (self.targets(a).indexOf(b) > -1) self.go(a + b); },
      onSquare: function (sq) { self.square(sq); }
    });
    this.settings();
    Z.Settings.on(function () { if (self.el.isConnected) self.settings(); });
  }
  Player.prototype.settings = function () {
    var s = this.set = root.QGZPz.Settings.all(), b = this.board;
    this.el.classList.toggle("pz--nolegal", s.legal === false);
    this.el.classList.toggle("pz--nolast", s.lastMove === false);
    b.el.classList.toggle("qb--nocoords", s.coords === false);
    this.el.style.setProperty("--pz-arrow-o", Math.max(s.opacity, .5));
    b.arrowWidth = s.width; b.drawArrows();
  };
  Player.prototype.tx = function (x) { return !x ? "" : typeof x === "string" ? x : x[this.lang] || x.en; };
  Player.prototype.later = function (fn, ms) { var self = this, n = this.run; setTimeout(function () { if (self.run === n && self.step && self.el.isConnected) fn(); }, ms); };

  Player.prototype.show = function (step, again) {
    this.step = step; this.run = (this.run || 0) + 1; this.missed = false; this.held = null; this.since = Date.now();       // run: timers of an earlier step or try do nothing
    this.c = pos(step.fen); this.me = this.c.turn(); this.ply = 0;
    this.lines = (step.lines || []).slice();
    this.found = []; this.picked = []; this.hints = 0; this.mist = 0; this.done = false; this.busy = false; this.msg = null; this.prompt = null; this.sel = null; this.gaveUp = false; this.i = 0; this.n = 0; this.over = null; this.demoed = false;
    this.board.stop();
    this.board.setOrientation(this.me === "b" && step.type !== "learn" && step.type !== "recap" && step.turn !== "b" ? "b" : "w");
    this.board.setFen(step.fen);
    this.base();
    this.render(!again);
  };
  /* learn: play the moves of "demo", from the position of the step */
  Player.prototype.demo = function () {
    var self = this, s = this.step, k = 0;
    this.c = pos(s.fen); this.board.stop(); this.board.setFen(s.fen); this.base(); this.busy = true;
    this.render();
    (function next() {
      self.later(function () {
        if (k >= s.demo.length) { self.busy = false; self.demoed = true; return self.render(); }
        var u = s.demo[k++], from = self.c.get(u.slice(0, 2));
        if (from && from.color !== self.c.turn()) self.c = pos(turn(self.c.fen(), from.color));
        self.c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] });
        self.board.setArrows([]); self.board.clearMarks("is-hint");
        self.glide(u, self.c.fen());
        next();
      }, k ? 950 : 350);
    })();
  };
  /* marks and arrows that belong to the position */
  Player.prototype.base = function () {
    var b = this.board, s = this.step;
    b.clearMarks();
    b.setArrows(s.arrows || []);
    (s.marks || []).forEach(function (q) { b.mark(q, "is-hint"); });
    if (s.last) { b.mark(s.last.slice(0, 2), "is-last"); b.mark(s.last.slice(2, 4), "is-last"); }
    this.check();
  };
  Player.prototype.check = function () {
    var c = this.c, b = this.board, q = null;
    b.clearMarks("is-check");
    try { if (!c.inCheck()) return; } catch (e) { return; }
    c.board().forEach(function (row) { row.forEach(function (x) { if (x && x.type === "k" && x.color === c.turn()) q = x.square; }); });
    if (q) b.mark(q, "is-check");
  };
  Player.prototype.legal = function (sq) { return this.c.moves({ square: sq, verbose: true }); };
  Player.prototype.targets = function (sq) {
    var s = this.step, k = s.type;
    if (!(k === "move" || k === "collect" || k === "play" || s.try) || this.done || this.busy || this.over || this.c.turn() !== this.me) return [];
    var p = this.c.get(sq), out = [];
    if (!p || p.color !== this.me || (k === "collect" && s.to && p.type !== "k")) return out;
    this.legal(sq).forEach(function (m) { if (out.indexOf(m.to) < 0) out.push(m.to); });
    return out;
  };
  Player.prototype.select = function (sq) {
    var b = this.board;
    b.clearMarks("is-sel is-dot is-cap");
    this.sel = sq; b.mark(sq, "is-sel");
    this.targets(sq).forEach(function (t) { b.mark(t, b.pieces[t] ? "is-cap" : "is-dot"); });
  };
  Player.prototype.unselect = function () { this.sel = null; this.board.clearMarks("is-sel is-dot is-cap"); };
  Player.prototype.square = function (sq) {
    var s = this.step;
    if (this.done || this.busy) return;
    if (s.type === "tap") return this.tap(sq);
    if (s.type === "seq") return this.tapNext(sq);
    if (s.type === "choice" || s.type === "recap" || (s.type === "learn" && !s.try) || this.set.method === "drag") return;
    if (this.sel && this.targets(this.sel).indexOf(sq) > -1) { var f = this.sel; this.unselect(); return this.go(f + sq); }
    if (this.sel !== sq && this.targets(sq).length) return this.select(sq);
    this.unselect();
  };
  Player.prototype.tap = function (sq) {
    var s = this.step, t = this.t;
    if (this.found.indexOf(sq) > -1) return;
    if (sq === s.from) { this.msg = ["info", t.from]; return this.render(); }
    if (s.squares.indexOf(sq) < 0) { this.mist++; this.board.flash(sq, "is-bad", 650); this.msg = ["bad", this.tx(s.wrongAll) || t.wrongSq]; return this.render(); }
    this.found.push(sq);
    this.board.mark(sq, "is-found");
    var left = s.mode === "one" ? 0 : s.squares.length - this.found.length;
    if (!left) return this.finish(true);
    this.msg = ["ok", left === 1 ? t.found1 : t.found.replace("{n}", left)];
    this.render();
  };
  Player.prototype.tapNext = function (sq, shown) {
    var s = this.step, x = s.items[this.i], b = this.board;
    if (x.squares.indexOf(sq) < 0 || this.found.indexOf(sq) > -1) { this.mist++; b.flash(sq, "is-bad", 650); this.msg = ["bad", this.tx(s.wrongAll) || this.t.wrongSq]; return this.render(); }
    b.clearMarks("is-hint is-found");
    if (x.pc) { this.found.push(sq); b.pieces[sq] = x.pc; b.render(); } else b.mark(sq, "is-found");
    this.i++; this.msg = null;
    if (this.i === s.items.length) return this.finish(!shown);
    this.render();
  };
  /* collect, try: only White moves */
  Player.prototype.free = function (u) {
    var s = this.step, t = this.t, m = this.c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] });
    this.c = pos(turn(this.c.fen(), "w")); this.n++;
    this.board.setArrows([]);
    this.glide(uci(m), this.c.fen());
    if (s.try) return this.render();
    var left = count(this.c, "b"), end = s.to ? m.to === s.to : !left, best = s.line.length;
    if (!end) { this.msg = ["ok", (s.to ? "" : fmt(t.left, { n: left }) + ". ") + fmt(t.moves, { n: this.n })]; return this.render(); }
    this.score = this.n <= best ? fmt(t.bestOk, { n: this.n }) : fmt(t.best, { n: this.n, m: best });
    this.finish(!this.gaveUp);
  };
  /* play: the person moves, then a simple reply */
  Player.prototype.game = function (u) {
    var self = this, s = this.step, t = this.t, m = this.c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] });
    this.n++; this.msg = null;
    if (s.goal === "promote") this.c = noEp(this.c);
    this.glide(uci(m), this.c.fen());
    if (s.goal === "promote" ? m.promotion || !count(this.c, "b") : this.c.isCheckmate()) return this.finish(true);
    if (!this.c.moves().length) return this.stopGame(s.goal === "mate" ? t.stale : t.drawn);
    this.busy = true; this.render();
    this.later(function () {
      var r = self.c.move(s.goal === "promote" ? pawnReply(self.c) : kingReply(self.c));
      self.busy = false;
      if (s.goal === "promote") self.c = noEp(self.c);
      self.glide(uci(r), self.c.fen());
      if (s.goal === "promote" && (r.promotion || !count(self.c, "w"))) return self.stopGame(t.lost);
      if (s.goal === "mate" && r.captured) return self.stopGame(t.rook);
      if (!self.c.moves().length) return self.stopGame(t.drawn);
      if (s.goal === "mate" && self.n >= 25) return self.stopGame(t.long);
      self.msg = ["info", said(r, self.lang) + " " + t.checkok];
      self.render();
    }, 600);
  };
  Player.prototype.stopGame = function (text) { this.over = text; this.busy = false; this.mist++; this.render(); };
  /* A move from the board: a pawn on the last rank asks for the piece first */
  Player.prototype.go = function (u) {
    var self = this, k = this.step.type;
    if (k === "collect" || this.step.try) return this.free(u);
    if (k === "play") return this.game(this.step.goal === "promote" && (u[3] === "8") ? u + "q" : u);
    if (this.legal(u.slice(0, 2)).some(function (m) { return m.to === u.slice(2, 4) && m.promotion; }))
      return this.board.askPromotion(u, this.t.promote, function (p) { if (p) self.play(u + p); });
    this.play(u);
  };
  Player.prototype.play = function (u, byUs) {
    var self = this, s = this.step, t = this.t, ply = this.ply;
    var probe = pos(this.c.fen()), m = probe.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] });
    var keep = this.lines.filter(function (l) { return l[ply] && same(l[ply], uci(m)); }), mate = s.mate && probe.isCheckmate();
    if (this.o.test) {
      // a test: the first move is the answer; it can be taken back
      this.busy = true;
      this.glide(uci(m), probe.fen());
      return this.hold(keep.length > 0 || mate || (s.good || []).some(function (g) { return same(g, uci(m)); }));
    }
    if (!keep.length && !mate) {
      this.mist++;
      this.board.flash(u.slice(2, 4), "is-bad", 650);
      this.msg = ["bad", this.tx((s.wrong || {})[uci(m)]) || this.tx(s.wrongAll) || t.wrong];
      return this.render();
    }
    this.c = probe; this.ply++;
    if (keep.length) this.lines = keep;
    this.board.clearMarks("is-hint is-last is-check"); this.board.setArrows([]);
    this.glide(uci(m), this.c.fen());
    var reply = keep.length && keep[0][this.ply];
    if (!reply) return this.finish(!byUs);
    this.busy = true; this.prompt = null; this.msg = null;
    this.render();
    this.later(function () {
      var r = self.c.move({ from: reply.slice(0, 2), to: reply.slice(2, 4), promotion: reply[4] });
      self.ply++; self.busy = !!byUs; self.hints = 0;
      self.glide(uci(r), self.c.fen());
      var p = s.prompts && s.prompts[self.ply / 2 - 1];
      self.msg = ["info", said(r, self.lang) + (p ? " " + self.tx(p) : "")];
      self.render();
      if (byUs) self.later(function () { self.play(self.lines[0][self.ply], true); }, 1300);
    }, 650);
  };
  Player.prototype.glide = function (u, fen) {
    var b = this.board, ms = { off: 0, fast: 140, normal: 260 }[this.set.anim] || 0, self = this;
    b.stop(); b.clearMarks("is-last");
    b.mark(u.slice(0, 2), "is-last"); b.mark(u.slice(2, 4), "is-last");
    if (ms) b.animate(u, fen, ms, function () { self.check(); }); else { b.setFen(fen); this.check(); }
  };
  Player.prototype.choose = function (id) {
    var o = this.step.options.filter(function (x) { return x.id === id; })[0];
    if (this.done || this.picked.indexOf(id) > -1) return;
    if (this.o.test) { this.picked = [id]; return this.hold(!!o.ok); }
    this.picked.push(id);
    if (o.ok) return this.finish(true);
    this.mist++; this.msg = null;
    this.render();
  };
  Player.prototype.help = function () {
    var s = this.step, b = this.board, self = this, h = s.hints || [];
    if (this.hints < h.length && !this.ply) {
      (h[this.hints].squares || []).forEach(function (q) { b.mark(q, "is-hint"); });
      this.hints++; this.msg = null;
      return this.render();
    }
    if (s.type === "play") return;                        // no solution: start again or skip the game
    this.gaveUp = true;
    if (s.type === "seq") { var x = s.items[this.i], q = x.squares.filter(function (y) { return self.found.indexOf(y) < 0; })[0]; return this.tapNext(q, true); }
    if (s.type === "collect") return this.showLine();
    if (s.type === "tap") { s.squares.forEach(function (q) { b.mark(q, "is-found"); }); return this.finish(false); }
    if (s.type === "choice") { s.options.forEach(function (o) { if (o.ok) self.picked.push(o.id); }); return this.finish(false); }
    this.unselect();
    this.play(this.lines[0][this.ply], true);
  };
  /* collect: the shortest way, from the start */
  Player.prototype.showLine = function () {
    var self = this, s = this.step, k = 0;
    this.c = pos(s.fen); this.n = 0; this.msg = null; this.unselect(); this.board.stop(); this.board.setFen(s.fen); this.base(); this.busy = true;
    this.render();
    (function next() { self.later(function () { var last = k === s.line.length - 1; self.busy = !last; self.free(s.line[k++]); if (!last) next(); }, 900); })();
  };
  /* test: the answer waits for "Next" */
  Player.prototype.hold = function (ok) { this.held = { ok: ok }; this.render(); };
  Player.prototype.commit = function (ok) {
    if (this.done) return;
    this.done = true;
    this.o.onDone({ step: this.step, ok: ok });
  };
  Player.prototype.finish = function (own) {
    this.done = true; this.busy = false; this.ok = own;
    this.unselect();
    this.render();
    if (this.o.onDone) this.o.onDone({ step: this.step, ok: own, clean: own && !this.mist && !this.hints });
    var n = this.card.querySelector("[data-next]");
    if (n) n.focus({ preventScroll: true });
  };

  Player.prototype.render = function (fresh) {
    var self = this, s = this.step, t = this.t, E = this.E, test = this.o.test, h = "";
    var a = document.activeElement, inside = a && this.card.contains(a), key = !inside ? null : a.dataset.opt ? '[data-opt="' + a.dataset.opt + '"]' : ["data-help", "data-demo", "data-again"].filter(function (k) { return a.hasAttribute(k); }).map(function (k) { return "[" + k + "]"; })[0];
    if (!this.missed && (this.mist || this.hints || this.gaveUp)) { this.missed = true; if (this.o.onMiss) this.o.onMiss(s); }
    function paras(x) { return self.tx(x).split("\n").map(function (p) { return "<p>" + E(p) + "</p>"; }).join(""); }
    var game = s.type === "collect" || s.type === "play";
    if (s.phase && !s.check && !test) h += '<p class="pzs-phase pzs-phase--' + s.phase + '">' + E(t.phase[s.phase]) + "</p>";
    if (s.title) h += '<h2 class="pzs-title" tabindex="-1">' + E(this.tx(s.title)) + "</h2>";
    if (s.type === "learn") h += '<div class="pzs-text">' + paras(s.text) + "</div>";
    else if (s.type === "recap") h += '<ul class="pzs-recap">' + s.points.map(function (p) { return "<li>" + E(self.tx(p)) + "</li>"; }).join("") + "</ul>";
    else {
      h += '<p class="pzs-task"' + (s.title ? "" : ' tabindex="-1"') + ">" + E(this.tx(s.task)) + "</p>";
      if (test || (s.type === "move" && this.me === "b")) h += '<p class="pzs-turn"><span class="pz-turn__dot pz-turn__dot--' + this.me + '" aria-hidden="true"></span>' + E(this.me === "w" ? t.white : t.black) + "</p>";
    }
    if (s.type === "seq" && !this.done) {
      var x = s.items[this.i];
      h += '<p class="pzs-ask" aria-live="polite">' + (x.pc ? '<img alt="" src="' + root.QGZ_PIECES[x.pc] + '">' : "") + "<strong>" + E(this.tx(x.ask)) + "</strong><span>" + (this.i + 1) + " / " + s.items.length + "</span></p>";
    }
    if (s.type === "choice") h += '<div class="pzs-opts" role="group">' + s.options.map(function (o) {
      var on = self.picked.indexOf(o.id) > -1, cls = !on || test ? (on ? " is-picked" : "") : o.ok ? " is-right" : " is-wrong";
      return '<button type="button" class="pzs-opt' + cls + '" data-opt="' + E(o.id) + '"' + (test ? ' aria-pressed="' + on + '"' : "") + (!test && (on || self.done) ? ' aria-disabled="true"' : "") + "><span>" + E(self.tx(o.label)) + "</span>" +
        (on && !test && o.why ? '<span class="pzs-opt__why">' + E(self.tx(o.why)) + "</span>" : "") + "</button>";
    }).join("") + "</div>";
    if (!test && !this.done) (s.hints || []).slice(0, this.hints).forEach(function (x) { h += '<p class="pzs-hint">' + E(self.tx(x.text)) + "</p>"; });
    h += '<div role="status" aria-live="polite">';
    if (test) h += '<p class="pzs-msg is-info">' + E(this.held ? (s.type === "move" ? t.tMove : t.tHeld) : "") + "</p>";
    else if (this.done) h += '<div class="pzs-why"><strong>' + E(this.gaveUp ? t.shown : s.type === "play" ? t.win : t.right) + "</strong>" + (s.type === "collect" && !this.gaveUp ? "<p>" + E(this.score) + "</p>" : "") + paras(s.why) + "</div>";
    else if (this.over) h += '<p class="pzs-msg is-bad">' + E(this.over) + "</p>";
    else if (this.msg) h += '<p class="pzs-msg is-' + this.msg[0] + '">' + E(this.msg[1]) + "</p>";
    h += "</div>" + '<div class="pzs-acts">';
    if (s.demo) h += '<button type="button" class="pzl-ghost" data-demo' + (this.busy ? " disabled" : "") + ">" + E(this.demoed ? t.demo2 : t.demo) + "</button>";
    if (s.try && this.n) h += '<button type="button" class="pzl-ghost" data-again>' + E(t.back) + "</button>";
    if (this.over) h += '<button type="button" class="pzl-start" data-again>' + E(t.reset) + "</button>";
    if (test) h += '<button type="button" class="pzl-start" data-commit' + (this.held ? "" : " disabled") + ">" + E(t.next) + "</button>" + (this.held && s.type === "move" ? '<button type="button" class="pzl-ghost" data-again>' + E(t.tBack) + "</button>" : '<button type="button" class="pzl-ghost" data-dunno>' + E(t.dunno) + "</button>");
    else if (s.type === "learn" || s.type === "recap" || this.done) h += '<button type="button" class="pzl-start" data-next>' + E(this.o.nextLabel ? this.o.nextLabel(s) || t.next : t.next) + "</button>";
    else if (!(s.type === "play" && this.hints >= s.hints.length)) h += '<button type="button" class="pzl-ghost" data-help' + (this.busy ? " disabled" : "") + ">" + E(this.ply || this.hints >= (s.hints || []).length ? t.solution : this.hints ? t.hint2 : t.hint) + "</button>";
    if (game && !this.done && !this.over && this.n && !this.busy) h += '<button type="button" class="pzl-ghost" data-again>' + E(t.reset) + "</button>";
    if (game && !this.done && this.o.onSkip) h += '<button type="button" class="pzx-linkbtn pzs-skip" data-skip>' + E(t.skip) + "</button>";
    if (this.done && !test) h += '<button type="button" class="pzl-ghost" data-again>' + E(t.again) + "</button>";
    this.card.innerHTML = h + "</div>";
    function on(q, fn) { [].forEach.call(self.card.querySelectorAll(q), function (b) { b.addEventListener("click", function () { fn(b); }); }); }
    on("[data-opt]", function (b) { self.choose(b.dataset.opt); });
    on("[data-help]", function () { self.help(); });
    on("[data-dunno]", function () { if (Date.now() - self.since > 600) self.commit(false); });       // a double click does not answer the next exercise too
    on("[data-commit]", function () { self.commit(self.held.ok); });
    on("[data-next]", function () { if (self.o.onNext) self.o.onNext(s); });
    on("[data-demo]", function () { self.demo(); });
    on("[data-skip]", function () { self.o.onSkip(s); });
    on("[data-again]", function () { self.show(s, true); });
    if (this.o.onRender) this.o.onRender();
    var k = !fresh && key && this.card.querySelector(key + ":not([disabled])");
    if (k) k.focus({ preventScroll: true });
    else if (fresh || inside) { var f = this.card.querySelector(".pzs-title, .pzs-task"); if (f) f.focus({ preventScroll: true }); }
  };
  Player.prototype.destroy = function () { this.board.stop(); this.step = null; this.el.remove(); };

  root.QGZSteps = { Player: Player, UI: UI };
})(window);
