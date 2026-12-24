/* QGZ Chess Puzzles · Placement Assessment (?mode=assess): finds the starting point in the Learning
   Path. The same test opens a single locked unit ("Take a test to open this unit"). Optional, and
   possible at any time, with or without an account.

   How it works. Every category is a row of units. A round looks at the units up to one point of the row
   with exercises from them: two right answers show that they are known and the next round goes further on;
   two wrong ones end it and the next round goes back. After each answer the next exercise is one level
   harder or easier. At most three rounds, so two to nine exercises for a category. The test for one unit is one
   round over the units before it, with three right answers.

   What it changes: st.un (units opened, "track/unit": time) and st.place (latest result of each category)
   in qgz-pz-path. It never touches the exercises solved, the results, the Skills or the training
   statistics of exercises: an exercise counts as done only when it is solved in the Learning Path. */
(function (root) {
  "use strict";
  var KEY = "qgz-pz-path", ROUNDS = 3;
  var UI = {
    en: {
      title: "Placement Assessment", h: "Find your starting point", lead: "A few exercises show where you can start in the Learning Path. They get harder or easier with your answers.",
      p1: "2 to 9 exercises for each category, one answer each. You can stop at any time.", p2: "Units you already master are opened. You can still work through them whenever you like.", p3: "It does not count for your skills or statistics, and exercises you have not done stay open.",
      which: "What would you like to be assessed in?", start: "Start", back: "Back to the Learning Path", q: "Exercise {n}", stop: "Finish here", loading: "Loading…", error: "The exercises could not be loaded.",
      uh: "Test for unit {n}: {u}", ulead: "Show that you know the units before it, and this unit opens at once.", up1: "Solve three exercises from the earlier units. The second mistake ends the test.",
      resH: "Your result", resLead: "This is where we suggest you start. All opened units stay available, whatever you choose.", startAt: "Start with unit {n}: {u}", opened: "Units open: {n} of {t}", none: "Start at the beginning of this path. That is a good place to build a solid base.",
      level: "Solved up to level: {l}", good: "Went well: {x}", train: "Worth practising: {x}", go: "Go to this unit", all: "To the Learning Path", redo: "Take it again", beginner: "If some rules are still new to you, begin with Chess Fundamentals.", fund: "Open Chess Fundamentals",
      passH: "Unit opened", pass: "You know the earlier units. Unit {n}, {u}, is open.", failH: "Not yet", fail: "The earlier units will help you with this one. Practise them, or try again with other exercises.", failAt: "Go on with unit {n}: {u}",
      onH: "How would you like to begin?", onLead: "Your account is ready. You can change your mind at any time.", oNew: "I'm completely new to chess", oNewD: "Learn the rules step by step in Chess Fundamentals.", oTest: "Assess my chess skills", oTestD: "A few exercises find the right starting point in each category.",
      oStart: "Start from the beginning", oStartD: "Open the Learning Path at the first unit.", oLater: "Decide later", oLaterD: "You will find the assessment in the Learning Path and in your account."
    },
    de: {
      title: "Einstufung", h: "Finde deinen Startpunkt", lead: "Ein paar Aufgaben zeigen, wo du im Lernpfad einsteigen kannst. Mit deinen Antworten werden sie schwerer oder leichter.",
      p1: "2 bis 9 Aufgaben pro Kategorie, je eine Antwort. Du kannst jederzeit aufhören.", p2: "Einheiten, die du schon beherrschst, werden geöffnet. Du kannst sie trotzdem jederzeit durcharbeiten.", p3: "Es zählt nicht für deine Fähigkeiten oder Statistiken, und Aufgaben, die du nicht gemacht hast, bleiben offen.",
      which: "Worin möchtest du dich einschätzen?", start: "Loslegen", back: "Zurück zum Lernpfad", q: "Aufgabe {n}", stop: "Hier beenden", loading: "Wird geladen…", error: "Die Aufgaben konnten nicht geladen werden.",
      uh: "Test für Einheit {n}: {u}", ulead: "Zeig, dass du die Einheiten davor kennst, und diese Einheit öffnet sich sofort.", up1: "Löse drei Aufgaben aus den früheren Einheiten. Der zweite Fehler beendet den Test.",
      resH: "Dein Ergebnis", resLead: "Hier schlagen wir dir vor zu beginnen. Alle geöffneten Einheiten bleiben verfügbar, egal wofür du dich entscheidest.", startAt: "Beginne mit Einheit {n}: {u}", opened: "Offene Einheiten: {n} von {t}", none: "Beginne am Anfang dieses Pfads. Das ist ein guter Ort für eine solide Grundlage.",
      level: "Gelöst bis Stufe: {l}", good: "Das ging gut: {x}", train: "Das lohnt sich zu üben: {x}", go: "Zu dieser Einheit", all: "Zum Lernpfad", redo: "Noch einmal machen", beginner: "Falls dir einige Regeln noch neu sind, beginne mit den Schachgrundlagen.", fund: "Schachgrundlagen öffnen",
      passH: "Einheit geöffnet", pass: "Du kennst die früheren Einheiten. Einheit {n}, {u}, ist offen.", failH: "Noch nicht", fail: "Die früheren Einheiten helfen dir bei dieser. Übe sie, oder versuch es noch einmal mit anderen Aufgaben.", failAt: "Weiter mit Einheit {n}: {u}",
      onH: "Wie möchtest du beginnen?", onLead: "Dein Konto ist bereit. Du kannst dich jederzeit anders entscheiden.", oNew: "Schach ist ganz neu für mich", oNewD: "Lerne die Regeln Schritt für Schritt in den Schachgrundlagen.", oTest: "Meine Schachkenntnisse einschätzen", oTestD: "Ein paar Aufgaben finden den passenden Startpunkt in jeder Kategorie.",
      oStart: "Von vorn beginnen", oStartD: "Öffne den Lernpfad bei der ersten Einheit.", oLater: "Später entscheiden", oLaterD: "Du findest die Einstufung im Lernpfad und in deinem Konto."
    }
  };
  function fmt(s, o) { return s.replace(/\{(\w+)\}/g, function (_, k) { return o[k]; }); }

  /* ---------------- The test itself (no page, no storage) ----------------
     n units, the first lo of them known already. Units are counted from 0; mid = units the round looks at.
     unit = open just this unit (one round). */
  function Ladder(n, lo, unit) {
    this.lo = Math.min(lo || 0, n - 1); this.hi = unit == null ? n - 1 : unit; this.one = unit != null;
    this.level = 2; this.rounds = 0; this.top = 0; this.asked = 0; this.block = null;
    this.passed = false; this.end = this.hi;
  }
  Ladder.prototype.next = function () {
    if (!this.block) {
      if (this.lo >= this.hi || this.rounds >= (this.one ? 1 : ROUNDS)) return null;
      this.rounds++;
      this.block = { mid: this.one || (this.rounds === ROUNDS && this.hi === this.end) ? this.hi : Math.ceil((this.lo + this.hi) / 2), ok: 0, bad: 0, n: 0 };
    }
    // the units of this round in turn, the last one first
    var b = this.block, size = b.mid - this.lo;
    return { unit: b.mid - 1 - (b.n * Math.max(1, Math.floor(size / 2))) % size, level: this.level };
  };
  Ladder.prototype.answer = function (ok, level) {
    var b = this.block, need = this.one ? 3 : 2;
    b.n++; this.asked++;
    if (ok) { b.ok++; this.top = Math.max(this.top, level || this.level); } else b.bad++;
    this.level = Math.max(1, Math.min(3, this.level + (ok ? 1 : -1)));
    if (b.ok >= need) { this.lo = b.mid; this.block = null; this.passed = true; }
    else if (b.bad >= 2) { this.hi = b.mid - 1; this.block = null; }
  };

  /* An exercise for a unit: new positions first (final units, checkpoints), near the level, not solved or asked before */
  function pick(col, track, topic, level, used, done) {
    var all = col.puzzles.filter(function (p) { return p.track === track && p.topic === topic && p.answer && p.answer.type !== "squares" && !used[p.id]; });
    function cost(p) { return Math.abs(Math.min(p.level, 4) - level) * 4 + (p.final ? 0 : p.checkpoint ? 1 : 3) + (done[p.id] ? 6 : 0) + (p.answer.type === "move" ? 0 : 1) + Math.random() * 1.5; }
    return all.map(function (p) { return [cost(p), p]; }).sort(function (a, b) { return a[0] - b[0]; }).map(function (x) { return x[1]; })[0] || null;
  }
  /* The exercise as one step of js/puzzles/steps.js: no title (it can give the answer away) */
  function step(p) {
    var a = p.answer, s = { id: p.id, type: a.type, fen: root.QGZPuzzle.start(p).startFen, task: p.task, turn: "w" };
    if (p.line && p.line.length) s.last = p.line[p.line.length - 1];
    if (a.type === "move") { s.lines = a.lines; s.mate = a.mate; s.good = (a.goodMoves || []).map(function (g) { return g.move; }); }
    else s.options = a.options.map(function (o) { return { id: o.id, label: o.label, ok: o.ok }; });
    return s;
  }

  var col = null;
  function load() { return col || (col = fetch(root.QGZPz.dataUrl()).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).catch(function (e) { col = null; throw e; })); }
  function short(s) { return s.split(/[:,]| Schritt /)[0]; }

  /* Reads and changes the saved Learning Path progress, also while the Learning Path is open in the page */
  function change(P, fn) {
    var S = root.QGZPz.Store, st = S.get(KEY, null) || {};
    st.done = st.done || {}; st.stats = st.stats || {};
    fn(st);
    S.set(KEY, st);
    if (P.views.path && P.views.path.external) P.views.path.external();
  }
  function saved() { return root.QGZPz.Store.get(KEY, null) || {}; }
  /* units at the start of a category that are known: completed, or shown in an earlier assessment */
  function known(c, tr) {
    var st = saved(), done = st.done || {}, ud = st.ud || {}, n = 0;
    tr.topics.every(function (tp) {
      var list = c.puzzles.filter(function (p) { return p.track === tr.id && p.topic === tp.id && !p.checkpoint && !p.final; });
      var ok = !!ud[tr.id + "/" + tp.id + "/all"] || list.every(function (p) { return done[p.id]; });
      if (ok) n++;
      return ok;
    });
    return Math.max(n, ((st.place || {})[tr.id] || {}).n || 0);
  }

  function Assess(box, ctx) {
    this.box = box; this.ctx = ctx; this.lang = ctx.lang; this.t = UI[ctx.lang] || UI.en; this.E = root.QGZPz.esc; this.P = ctx.platform;
    this.begin(ctx.test);
  }
  Assess.prototype.tx = function (o) { return o[this.lang] || o.en; };
  Assess.prototype.begin = function (test) {
    var self = this, t = this.t;
    this.test = test || null; this.results = [];
    this.box.innerHTML = '<p class="pzx-loading">' + this.E(t.loading) + "</p>";
    load().then(function (c) { self.col = c; if (self.box.isConnected) self.intro(); })
      .catch(function () { root.QGZPz.failBox(self.box, t.error, self.lang, function () { self.begin(test); }); });
  };
  Assess.prototype.track = function (id) { return this.col.tracks.filter(function (x) { return x.id === id; })[0]; };
  Assess.prototype.on = function (q, fn) { [].forEach.call(this.box.querySelectorAll(q), function (b) { b.addEventListener("click", function () { fn(b); }); }); };
  Assess.prototype.top = function () { var h = this.box.querySelector("h2"), y = this.box.getBoundingClientRect().top + root.pageYOffset - 76; if (root.pageYOffset > y) root.scrollTo({ top: Math.max(0, y) }); if (h) h.focus({ preventScroll: true }); };

  Assess.prototype.intro = function () {
    var self = this, t = this.t, E = this.E, u = this.test, tr = u && this.track(u.track), k = -1;
    if (tr) tr.topics.forEach(function (x, i) { if (x.id === u.unit) k = i; });
    if (k < 1) this.test = u = null;
    this.quit();
    this.box.innerHTML = '<div class="pza"><section class="pza-card"><h2 class="pza-title" tabindex="-1">' + E(u ? fmt(t.uh, { n: k + 1, u: this.tx(tr.topics[k].title) }) : t.h) + '</h2><p class="pza-lead">' + E(u ? t.ulead : t.lead) + '</p><ul class="pza-points">' +
      [u ? t.up1 : t.p1, u ? null : t.p2, t.p3].filter(Boolean).map(function (x) { return "<li>" + E(x) + "</li>"; }).join("") + "</ul>" +
      (u ? "" : '<fieldset class="pza-pick"><legend>' + E(t.which) + "</legend>" + this.col.tracks.map(function (x) { return '<label><input type="checkbox" value="' + x.id + '" checked><span>' + E(short(self.tx(x.title))) + "</span></label>"; }).join("") + "</fieldset>") +
      '<div class="pza-acts"><button type="button" class="pzl-start" data-start>' + E(t.start) + '</button><button type="button" class="pzl-ghost" data-path>' + E(t.back) + "</button></div></section></div>";
    this.on("[data-path]", function () { self.P.show("path"); });
    this.on("[data-start]", function () {
      self.queue = u ? [u.track] : [].filter.call(self.box.querySelectorAll(".pza-pick input"), function (i) { return i.checked; }).map(function (i) { return i.value; });
      self.unit = u ? k : null;
      if (self.queue.length) { self.total = self.queue.length; self.nextTrack(); }
    });
    this.on(".pza-pick input", function () { self.box.querySelector("[data-start]").disabled = !self.box.querySelector(".pza-pick input:checked"); });
    this.top();
  };
  Assess.prototype.quit = function () { if (this.player) { this.player.destroy(); this.player = null; } };

  Assess.prototype.nextTrack = function () {
    var id = this.queue.shift(), self = this;
    if (!id) return this.summary();
    var tr = this.track(id), old = (saved().place || {})[id] || {};
    var lo = known(this.col, tr);
    if (this.unit != null) lo = Math.min(lo, this.unit - 1);
    this.run = { tr: tr, no: this.total - this.queue.length, lad: new Ladder(tr.topics.length, lo, this.unit), used: {}, good: {}, bad: {}, ask: [] };
    (old.ask || []).forEach(function (x) { self.run.used[x] = 1; });
    this.ask();
  };
  Assess.prototype.ask = function () {
    var self = this, r = this.run, q = r.lad.next(), t = this.t, E = this.E;
    if (!q) { this.keep(); return this.nextTrack(); }
    var tp = r.tr.topics[q.unit], done = saved().done || {}, p = pick(this.col, r.tr.id, tp.id, q.level, r.used, done) || pick(this.col, r.tr.id, tp.id, q.level, {}, done);
    r.used[p.id] = 1; r.ask.push(p.id); r.topic = tp; r.level = Math.min(p.level, 4);
    if (!this.player) {
      this.box.innerHTML = '<div class="pza pza--run"><div class="pzb-top"><strong class="pzb-top__t" data-h></strong><span class="pzb-top__n" data-n></span><button type="button" class="pzx-linkbtn" data-stop>' + E(t.stop) + '</button></div><div data-run></div></div>';
      this.on("[data-stop]", function () { if (self.run.lad.asked) self.keep(); self.queue = []; if (self.results.length) self.summary(); else self.intro(); });
      this.player = new root.QGZSteps.Player(this.box.querySelector("[data-run]"), {
        lang: this.lang, test: true,
        onDone: function (x) { var c = self.run; c.lad.answer(x.ok, c.level); (x.ok ? c.good : c.bad)[c.topic.id] = 1; },
        onNext: function () { self.ask(); }
      });
      var y = this.box.getBoundingClientRect().top + root.pageYOffset - 76;
      if (root.pageYOffset > y) root.scrollTo({ top: Math.max(0, y) });
    }
    this.box.querySelector("[data-h]").textContent = short(this.tx(r.tr.title)) + (this.total > 1 ? " · " + r.no + " / " + this.total : "");
    this.box.querySelector("[data-n]").textContent = fmt(t.q, { n: r.lad.asked + 1 });
    this.player.show(step(p));
  };

  /* The result of a category: opens the units that were shown to be known and the next one */
  Assess.prototype.keep = function () {
    var r = this.run, tr = r.tr, L = r.lad, one = this.unit != null, now = Date.now();
    if (r.kept) return;
    r.kept = true;
    var at = L.lo;                                        // the unit to start with (0 = the first)
    if (one && !L.passed) at = Math.min(known(this.col, tr), this.unit);
    this.results.push({ tr: tr, at: at, top: L.top, good: Object.keys(r.good), bad: Object.keys(r.bad).filter(function (x) { return !r.good[x]; }), passed: L.passed, asked: L.asked });
    change(this.P, function (st) {
      st.un = st.un || {}; st.place = st.place || {};
      var old = st.place[tr.id] || {};
      if (!one || L.passed) for (var i = 0; i <= at; i++) if (!st.un[tr.id + "/" + tr.topics[i].id]) st.un[tr.id + "/" + tr.topics[i].id] = now;
      st.place[tr.id] = { at: now, n: Math.max(old.n || 0, at), unit: tr.topics[Math.max(old.n || 0, at)].id, lv: Math.max(old.lv || 0, L.top), ask: (old.ask || []).concat(r.ask).slice(-24) };
    });
  };

  Assess.prototype.summary = function () {
    var self = this, t = this.t, E = this.E, T = root.QGZPath.UI[this.lang] || root.QGZPath.UI.en, one = this.unit != null;
    function names(tr, ids) { return tr.topics.filter(function (x) { return ids.indexOf(x.id) > -1; }).map(function (x) { return self.tx(x.title); }).join(", "); }
    this.quit();
    var weak = !one && this.results.every(function (r) { return r.at === 0 && r.top < 2; });
    var html = '<div class="pza"><section class="pza-card">';
    if (one) {
      var r0 = this.results[0], u = r0.tr.topics[r0.passed ? this.unit : r0.at];
      html += '<h2 class="pza-title" tabindex="-1">' + E(r0.passed ? t.passH : t.failH) + '</h2><p class="pza-lead">' + E(r0.passed ? fmt(t.pass, { n: this.unit + 1, u: this.tx(u.title) }) : t.fail) + "</p>" +
        '<div class="pza-acts"><button type="button" class="pzl-start" data-unit="' + r0.tr.id + "/" + u.id + '">' + E(r0.passed ? t.go : fmt(t.failAt, { n: r0.at + 1, u: this.tx(u.title) })) + "</button>" +
        (r0.passed ? "" : '<button type="button" class="pzl-ghost" data-redo>' + E(t.redo) + "</button>") + '<button type="button" class="pzl-ghost" data-path>' + E(t.back) + "</button></div>";
    } else {
      html += '<h2 class="pza-title" tabindex="-1">' + E(t.resH) + '</h2><p class="pza-lead">' + E(t.resLead) + '</p><ul class="pza-res">' + this.results.map(function (r) {
        var u = r.tr.topics[r.at], g = names(r.tr, r.good), b = names(r.tr, r.bad);
        return '<li><h3>' + E(short(self.tx(r.tr.title))) + '</h3><p class="pza-res__at">' + E(fmt(t.startAt, { n: r.at + 1, u: self.tx(u.title) })) + "</p>" +
          (r.at ? "<p>" + E(fmt(t.opened, { n: r.at + 1, t: r.tr.topics.length })) + (r.top ? " · " + E(fmt(t.level, { l: T.levels["l" + r.top] })) : "") + "</p>" : "<p>" + E(t.none) + "</p>") +
          (g ? "<p>" + E(fmt(t.good, { x: g })) + "</p>" : "") + (b ? "<p>" + E(fmt(t.train, { x: b })) + "</p>" : "") +
          '<button type="button" class="pzx-linkbtn" data-unit="' + r.tr.id + "/" + u.id + '">' + E(t.go) + "</button></li>";
      }).join("") + "</ul>" + (weak ? '<p class="pza-weak">' + E(t.beginner) + ' <button type="button" class="pzx-linkbtn" data-fund>' + E(t.fund) + "</button></p>" : "") +
        '<div class="pza-acts"><button type="button" class="pzl-start" data-path>' + E(t.all) + '</button><button type="button" class="pzl-ghost" data-redo>' + E(t.redo) + "</button></div>";
    }
    this.box.innerHTML = html + "</section></div>";
    this.on("[data-unit]", function (b) { var x = b.dataset.unit.split("/"); self.P.show("path", { unit: x }); });
    this.on("[data-path]", function () { self.P.show("path"); });
    this.on("[data-fund]", function () { self.P.show("basics"); });
    this.on("[data-redo]", function () { self.begin(self.test); });
    this.top();
  };

  /* After an account has been created (or at the first sign-in of an account from before): how to begin.
     Asked once for an account; the answer is part of the saved progress (st.onb). */
  function onboarding(P, force) {
    if (!force && saved().onb) return false;
    var t = UI[P.lang] || UI.en, E = root.QGZPz.esc, answered = false;
    function answer(c) { if (answered) return; answered = true; change(P, function (st) { st.onb = { at: Date.now(), c: c }; }); }
    var d = root.QGZPz.dialog({ lang: P.lang, cls: "pza-on", title: t.onH, onClose: function () { answer("later"); },
      html: "<p>" + E(t.onLead) + '</p><div class="pza-choices">' + [["basics", t.oNew, t.oNewD], ["assess", t.oTest, t.oTestD], ["path", t.oStart, t.oStartD], ["later", t.oLater, t.oLaterD]].map(function (o) {
        return '<button type="button" data-on="' + o[0] + '"><strong>' + E(o[1]) + "</strong><span>" + E(o[2]) + "</span></button>";
      }).join("") + "</div>" });
    [].forEach.call(d.body.querySelectorAll("[data-on]"), function (b) {
      b.addEventListener("click", function () { var g = b.dataset.on; answer(g); d.close(); if (P.closeAccount) P.closeAccount(); if (g !== "later") P.show(g); });
    });
    return true;
  }

  root.QGZPlacement = {
    UI: UI, Ladder: Ladder, pick: pick, step: step, onboarding: onboarding,
    mount: function (box, ctx) {
      var a = new Assess(box, ctx);
      return { el: box, begin: function (x) { a.begin(x); }, busy: function () { return true; } };
    }
  };
})(window);
