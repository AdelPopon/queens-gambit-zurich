/* QGZ Chess Puzzles: a small player for one step at a time, on one board. Used by
     Chess Fundamentals (js/puzzles/basics.js): lessons and first exercises, with hints and solution,
     Placement Assessment (js/puzzles/placement.js): test = true, one answer, no help.
   Steps (data/fundamentals.json, see PUZZLES.md):
     learn   a text next to a position with marked squares and arrows
     tap     tap the right square(s): mode "all" or "one"
     move    play the move(s) of "lines"; "mate": every checkmate counts
     choice  choose an answer
   Positions may leave the kings out (one piece alone on the board), so the rules are asked with
   skipValidation. It saves nothing: onDone(result) tells the page what happened. */
(function (root) {
  "use strict";
  var UI = {
    en: { next: "Next", got: "Got it", hint: "Give me a hint", hint2: "One more hint", solution: "Show me the solution", right: "Right!", wrong: "Not yet. Try again.", wrongSq: "Not this square. Try again.",
      found: "Good. {n} to go.", found1: "Good. One more.", reply: "Black plays {m}.", replyW: "White plays {m}.", shown: "This is the solution.", again: "Do it again", white: "White to move", black: "Black to move", board: "Chessboard",
      dunno: "I don't know", tRight: "Right.", tWrong: "Not the best answer.", tDunno: "No problem, that helps to find your starting point.", promote: "Promote to", task: "Your task" },
    de: { next: "Weiter", got: "Verstanden", hint: "Gib mir einen Tipp", hint2: "Noch ein Tipp", solution: "Zeig mir die Lösung", right: "Richtig!", wrong: "Noch nicht. Versuch es noch einmal.", wrongSq: "Nicht dieses Feld. Versuch es noch einmal.",
      found: "Gut. Noch {n}.", found1: "Gut. Noch eines.", reply: "Schwarz spielt {m}.", replyW: "Weiss spielt {m}.", shown: "Das ist die Lösung.", again: "Noch einmal machen", white: "Weiss am Zug", black: "Schwarz am Zug", board: "Schachbrett",
      dunno: "Ich weiss es nicht", tRight: "Richtig.", tWrong: "Nicht die beste Antwort.", tDunno: "Kein Problem, das hilft, deinen Startpunkt zu finden.", promote: "Umwandeln in", task: "Deine Aufgabe" }
  };
  var DE = { N: "S", B: "L", R: "T", Q: "D", K: "K" };
  function pos(fen) { return new root.Chess(fen, { skipValidation: true }); }
  function uci(m) { return m.from + m.to + (m.promotion || ""); }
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
  Player.prototype.later = function (fn, ms) { var self = this, s = this.step; setTimeout(function () { if (self.step === s && self.el.isConnected) fn(); }, ms); };

  Player.prototype.show = function (step, again) {
    this.step = step;
    this.c = pos(step.fen); this.me = this.c.turn(); this.ply = 0;
    this.lines = (step.lines || []).slice();
    this.found = []; this.picked = []; this.hints = 0; this.mist = 0; this.done = false; this.busy = false; this.msg = null; this.prompt = null; this.sel = null; this.gaveUp = false;
    this.board.stop();
    this.board.setOrientation(this.me === "b" && step.type !== "learn" && step.turn !== "b" ? "b" : "w");
    this.board.setFen(step.fen);
    this.base();
    this.render(!again && !this.first);
    this.first = false;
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
    if (this.step.type !== "move" || this.done || this.busy || this.c.turn() !== this.me) return [];
    var p = this.c.get(sq), out = [];
    if (!p || p.color !== this.me) return out;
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
    if (s.type !== "move" || this.set.method === "drag") return;
    if (this.sel && this.targets(this.sel).indexOf(sq) > -1) { var f = this.sel; this.unselect(); return this.go(f + sq); }
    if (this.sel !== sq && this.targets(sq).length) return this.select(sq);
    this.unselect();
  };
  Player.prototype.tap = function (sq) {
    var s = this.step, t = this.t;
    if (this.found.indexOf(sq) > -1) return;
    if (s.squares.indexOf(sq) < 0) { this.mist++; this.board.flash(sq, "is-bad", 650); this.msg = ["bad", t.wrongSq]; return this.render(); }
    this.found.push(sq);
    this.board.mark(sq, "is-found");
    var left = s.mode === "one" ? 0 : s.squares.length - this.found.length;
    if (!left) return this.finish(true);
    this.msg = ["ok", left === 1 ? t.found1 : t.found.replace("{n}", left)];
    this.render();
  };
  /* A move from the board: a pawn on the last rank asks for the piece first */
  Player.prototype.go = function (u) {
    var self = this;
    if (this.legal(u.slice(0, 2)).some(function (m) { return m.to === u.slice(2, 4) && m.promotion; }))
      return this.board.askPromotion(u, this.t.promote, function (p) { if (p) self.play(u + p); });
    this.play(u);
  };
  Player.prototype.play = function (u, byUs) {
    var self = this, s = this.step, t = this.t, ply = this.ply;
    var probe = pos(this.c.fen()), m = probe.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] });
    var keep = this.lines.filter(function (l) { return l[ply] && same(l[ply], uci(m)); }), mate = s.mate && probe.isCheckmate();
    if (this.o.test) {
      // a test: the first move is the answer
      this.busy = true;
      this.glide(uci(m), probe.fen());
      return this.finish(keep.length > 0 || mate || (s.good || []).some(function (g) { return same(g, uci(m)); }));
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
      self.ply++; self.busy = false; self.hints = 0;
      self.glide(uci(r), self.c.fen());
      var p = s.prompts && s.prompts[self.ply / 2 - 1];
      self.msg = ["info", (r.color === "b" ? t.reply : t.replyW).replace("{m}", self.san(r.san)) + (p ? " " + self.tx(p) : "")];
      self.render();
      if (byUs) self.later(function () { self.play(self.lines[0][self.ply], true); }, 1300);
    }, 650);
  };
  Player.prototype.san = function (s) { return this.lang === "de" ? s.replace(/[NBRQK]/g, function (c) { return DE[c]; }) : s; };
  Player.prototype.glide = function (u, fen) {
    var b = this.board, ms = { off: 0, fast: 140, normal: 260 }[this.set.anim] || 0, self = this;
    b.stop(); b.clearMarks("is-last");
    b.mark(u.slice(0, 2), "is-last"); b.mark(u.slice(2, 4), "is-last");
    if (ms) b.animate(u, fen, ms, function () { self.check(); }); else { b.setFen(fen); this.check(); }
  };
  Player.prototype.choose = function (id) {
    var o = this.step.options.filter(function (x) { return x.id === id; })[0];
    if (this.done || this.picked.indexOf(id) > -1) return;
    this.picked.push(id);
    if (this.o.test) return this.finish(!!o.ok);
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
    this.gaveUp = true;
    if (s.type === "tap") { s.squares.forEach(function (q) { b.mark(q, "is-found"); }); return this.finish(false); }
    if (s.type === "choice") { s.options.forEach(function (o) { if (o.ok) self.picked.push(o.id); }); return this.finish(false); }
    this.unselect();
    this.play(this.lines[0][this.ply], true);
  };
  Player.prototype.dunno = function () { if (!this.done) { this.gaveUp = true; this.finish(false); } };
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
    var a = document.activeElement, key = a && this.card.contains(a) ? (a.dataset.opt ? '[data-opt="' + a.dataset.opt + '"]' : a.hasAttribute("data-help") ? "[data-help]" : null) : null;
    function paras(x) { return self.tx(x).split("\n").map(function (p) { return "<p>" + E(p) + "</p>"; }).join(""); }
    if (this.o.head) h += this.o.head(s);
    if (s.title) h += '<h2 class="pzs-title" tabindex="-1">' + E(this.tx(s.title)) + "</h2>";
    if (s.type === "learn") h += '<div class="pzs-text">' + paras(s.text) + "</div>";
    else {
      h += '<p class="pzs-task"' + (s.title ? "" : ' tabindex="-1"') + ">" + E(this.tx(s.task)) + "</p>";
      if (test || (s.type === "move" && this.me === "b")) h += '<p class="pzs-turn"><span class="pz-turn__dot pz-turn__dot--' + this.me + '" aria-hidden="true"></span>' + E(this.me === "w" ? t.white : t.black) + "</p>";
    }
    if (s.type === "choice") h += '<div class="pzs-opts" role="group">' + s.options.map(function (o) {
      var on = self.picked.indexOf(o.id) > -1, cls = !on || test ? (on ? " is-picked" : "") : o.ok ? " is-right" : " is-wrong";
      return '<button type="button" class="pzs-opt' + cls + '" data-opt="' + E(o.id) + '"' + (on || self.done ? ' aria-disabled="true"' : "") + "><span>" + E(self.tx(o.label)) + "</span>" +
        (on && !test && o.why ? '<span class="pzs-opt__why">' + E(self.tx(o.why)) + "</span>" : "") + "</button>";
    }).join("") + "</div>";
    if (!test && !this.done) (s.hints || []).slice(0, this.hints).forEach(function (x) { h += '<p class="pzs-hint">' + E(self.tx(x.text)) + "</p>"; });
    h += '<div role="status" aria-live="polite">';
    if (this.done && test) h += '<p class="pzs-msg is-' + this.kind() + '">' + E(this.gaveUp ? t.tDunno : this.ok ? t.tRight : t.tWrong) + "</p>";
    else if (this.done) h += '<div class="pzs-why"><strong>' + E(this.gaveUp ? t.shown : t.right) + "</strong>" + paras(s.why) + "</div>";
    else if (this.msg) h += '<p class="pzs-msg is-' + this.msg[0] + '">' + E(this.msg[1]) + "</p>";
    h += "</div>" + '<div class="pzs-acts">';
    if (s.type === "learn" || this.done) h += '<button type="button" class="pzl-start" data-next>' + E(this.o.nextLabel ? this.o.nextLabel(s) || t.next : t.next) + "</button>";
    else if (test) h += '<button type="button" class="pzl-ghost" data-dunno>' + E(t.dunno) + "</button>";
    else h += '<button type="button" class="pzl-ghost" data-help' + (this.busy ? " disabled" : "") + ">" + E(this.ply || this.hints >= (s.hints || []).length ? t.solution : this.hints ? t.hint2 : t.hint) + "</button>";
    if (this.done && !test && this.o.again !== false) h += '<button type="button" class="pzl-ghost" data-again>' + E(t.again) + "</button>";
    this.card.innerHTML = h + "</div>";
    function on(q, fn) { [].forEach.call(self.card.querySelectorAll(q), function (b) { b.addEventListener("click", function () { fn(b); }); }); }
    on("[data-opt]", function (b) { self.choose(b.dataset.opt); });
    on("[data-help]", function () { self.help(); });
    on("[data-dunno]", function () { self.dunno(); });
    on("[data-next]", function () { if (self.o.onNext) self.o.onNext(s); });
    on("[data-again]", function () { self.show(s, true); });
    if (fresh) { var f = this.card.querySelector(".pzs-title, .pzs-task"); if (f) f.focus({ preventScroll: true }); }
    else if (key) { var k = this.card.querySelector(key); if (k) k.focus({ preventScroll: true }); }
  };
  Player.prototype.kind = function () { return this.gaveUp ? "info" : this.ok ? "ok" : "bad"; };
  Player.prototype.destroy = function () { this.board.stop(); this.step = null; this.el.remove(); };

  root.QGZSteps = { Player: Player, UI: UI };
})(window);
