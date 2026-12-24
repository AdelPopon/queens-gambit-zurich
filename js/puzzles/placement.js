/* QGZ Chess Puzzles · Chess Skills Assessment (?mode=assess): finds a starting point in the Learning Path
   for people who already know chess. The same method opens one locked unit ("Take a test to open this
   unit"). Optional, with or without an account, and it can be paused.

   METHOD (tried out with simulated learners: tools/assessment/simulate.js)
   Every category is assessed on its own. "Ability" is one number on the scale of the difficulty of the
   exercises: difficulty = 2 x place of the unit in its category (0 first .. 1 last) + 1.1 x (level - 1),
   levels 1 Easy .. 4 Extra Hard. The chance of a right answer rises with ability - difficulty; it never
   falls under the chance of guessing (1 / number of answers, 5% for a move) and never reaches 100% (slips).
   - After each answer the probabilities of all abilities are worked out again from ALL answers so far, so
     one answer alone never decides, and contradictory answers leave the picture open.
   - Next exercise: the one that tells most at the ability estimated now (harder after right answers, easier
     after wrong ones), changing unit and kind of thinking, first those not solved or asked before.
   - A unit counts as known when its exercises between Medium and Hard would be solved in about 7 of 10
     cases. Starting point = the furthest unit whose earlier units are all known with a probability of
     65% (careful: rather a unit too early). It needs two right answers, one of them Medium or harder, and
     goes at most two units beyond the last unit with a right answer, and beyond where it would be if any
     one of the right answers had been wrong.
   - End of a category: from 6 exercises on when the starting point is sure to one unit (85%) and
     no single answer would move it by more than two; from 5 on when it is the first unit (90%); at the
     latest after 10.
   - Test for one unit: exercises only from the units before it. Passed at 80%, not passed at 20%, from 4
     exercises on; after 8 it needs 65%.

   WHAT IS SAVED, each apart:
   qgz-pz-assess  { res: {category: result}, run: the test being done, ended, asked: {category: [ids]} }
   qgz-pz-path    un (units opened), place (starting point chosen), onb (onboarding). Units are opened only when the person
   uses the result, or passes the test for a unit. Exercises solved, results, Skills and training time are
   never touched. */
(function (root) {
  "use strict";
  var KEY = "qgz-pz-path", OWN = "qgz-pz-assess", ORDER = ["principles", "tactics", "endgames", "openings"];
  var UI = {
    en: {
      h: "Find your starting point", lead: "For players who already know the rules. A few exercises show what you know in each category and where you can start in the Learning Path.",
      p1: "5 to 10 exercises for each category. They get harder or easier with your answers.", p2: "Take your time. You can pause and go on later.", p3: "There are no hints and no solutions during the test. Not knowing something is fine.", p4: "The test does not change your progress, your Skills or your statistics.",
      which: "What would you like to have assessed?", start: "Start", back: "Back to the Learning Path", loading: "Loading…", error: "The exercises could not be loaded.",
      goOn: "Continue the test", again: "Start again", paused: "Your test is paused: {c}, exercise {n}.", last: "See your last result", seeNow: "See the result so far",
      q: "Exercise {n}", max: "5 to 10 exercises", max1: "4 to 8 exercises", pause: "Pause",
      uh: "Test for unit {n}: {u}", ulead: "Show that you know what this unit builds on, and it opens at once.", up1: "4 to 8 exercises from the units before it.",
      resH: "Your result", resLead: "This is a first assessment of what you know today, not a grade. It is kept apart from your progress in the Learning Path.",
      startAt: "Suggested start: unit {n}, {u}", first: "Suggested start: the first unit, {u}", earlier: "The {n} units before it open too. They are not marked as done.", earlier1: "The unit before it opens too. It is not marked as done.",
      lv: ["A good base comes first", "Solid with easy exercises", "Solid up to Medium", "Solid up to Hard", "Solid up to Extra Hard"], good: "You showed: {x}", train: "Worth a second look: {x}", basis: "Based on {n} exercises", open: "Your answers were mixed, so the suggestion is careful.",
      use: "Use this starting point", used: "In use since {d}", beg: "Start from the beginning", begTxt: "Whatever you choose, all units open now stay open.", all: "To the Learning Path", redo: "Take it again", beginner: "If some rules are still new to you, begin with Chess Fundamentals.", fund: "Open Chess Fundamentals",
      passH: "Unit opened", pass: "You know what this unit builds on. Unit {n}, {u}, is open.", go: "Go to this unit", failH: "Not yet", fail: "The earlier units will help you with this one. Nothing has changed in your progress, and you can try again with other exercises.", failAt: "Go on with unit {n}: {u}",
      onH: "How would you like to begin?", onLead: "Your account is ready. You can change your mind at any time.", oNew: "I'm completely new to chess", oNewD: "Learn the rules step by step in Chess Fundamentals.", oTest: "Assess my chess skills", oTestD: "A few exercises find the right starting point in each category.",
      oStart: "Start from the beginning", oStartD: "Open the Learning Path at the first unit.", oLater: "Decide later", oLaterD: "You will find everything in the Learning Path and in your account."
    },
    de: {
      h: "Finde deinen Startpunkt", lead: "Für alle, die die Regeln schon kennen. Ein paar Aufgaben zeigen, was du in jeder Kategorie kannst und wo du im Lernpfad einsteigen kannst.",
      p1: "5 bis 10 Aufgaben pro Kategorie. Mit deinen Antworten werden sie schwerer oder leichter.", p2: "Nimm dir Zeit. Du kannst eine Pause machen und später weitermachen.", p3: "Während des Tests gibt es keine Tipps und keine Lösungen. Etwas nicht zu wissen, ist in Ordnung.", p4: "Der Test verändert weder deinen Fortschritt noch deine Fähigkeiten oder Statistiken.",
      which: "Was möchtest du einschätzen lassen?", start: "Loslegen", back: "Zurück zum Lernpfad", loading: "Wird geladen…", error: "Die Aufgaben konnten nicht geladen werden.",
      goOn: "Test fortsetzen", again: "Neu beginnen", paused: "Dein Test ist unterbrochen: {c}, Aufgabe {n}.", last: "Letztes Ergebnis ansehen", seeNow: "Bisheriges Ergebnis ansehen",
      q: "Aufgabe {n}", max: "5 bis 10 Aufgaben", max1: "4 bis 8 Aufgaben", pause: "Pause",
      uh: "Test für Einheit {n}: {u}", ulead: "Zeig, dass du kennst, worauf diese Einheit aufbaut, und sie öffnet sich sofort.", up1: "4 bis 8 Aufgaben aus den Einheiten davor.",
      resH: "Dein Ergebnis", resLead: "Das ist eine erste Einschätzung dessen, was du heute kannst, keine Note. Sie bleibt getrennt von deinem Fortschritt im Lernpfad.",
      startAt: "Vorgeschlagener Start: Einheit {n}, {u}", first: "Vorgeschlagener Start: die erste Einheit, {u}", earlier: "Die {n} Einheiten davor öffnen sich ebenfalls. Sie gelten nicht als erledigt.", earlier1: "Die Einheit davor öffnet sich ebenfalls. Sie gilt nicht als erledigt.",
      lv: ["Zuerst eine gute Grundlage", "Sicher bei leichten Aufgaben", "Sicher bis Mittel", "Sicher bis Schwer", "Sicher bis Extra schwer"], good: "Das hast du gezeigt: {x}", train: "Lohnt einen zweiten Blick: {x}", basis: "Beruht auf {n} Aufgaben", open: "Deine Antworten waren gemischt, deshalb ist der Vorschlag vorsichtig.",
      use: "Diesen Startpunkt verwenden", used: "In Verwendung seit {d}", beg: "Von vorn beginnen", begTxt: "Egal wofür du dich entscheidest: Alle schon geöffneten Einheiten bleiben offen.", all: "Zum Lernpfad", redo: "Noch einmal machen", beginner: "Falls dir einige Regeln noch neu sind, beginne mit den Schachgrundlagen.", fund: "Schachgrundlagen öffnen",
      passH: "Einheit geöffnet", pass: "Du kennst, worauf diese Einheit aufbaut. Einheit {n}, {u}, ist offen.", go: "Zu dieser Einheit", failH: "Noch nicht", fail: "Die früheren Einheiten helfen dir bei dieser. An deinem Fortschritt hat sich nichts geändert, und du kannst es mit anderen Aufgaben noch einmal versuchen.", failAt: "Weiter mit Einheit {n}: {u}",
      onH: "Wie möchtest du beginnen?", onLead: "Dein Konto ist bereit. Du kannst dich jederzeit anders entscheiden.", oNew: "Schach ist ganz neu für mich", oNewD: "Lerne die Regeln Schritt für Schritt in den Schachgrundlagen.", oTest: "Meine Schachkenntnisse einschätzen", oTestD: "Ein paar Aufgaben finden den passenden Startpunkt in jeder Kategorie.",
      oStart: "Von vorn beginnen", oStartD: "Öffne den Lernpfad bei der ersten Einheit.", oLater: "Später entscheiden", oLaterD: "Du findest alles im Lernpfad und in deinem Konto."
    }
  };
  function fmt(s, o) { return s.replace(/\{(\w+)\}/g, function (_, k) { return o[k]; }); }

  /* ---------------- The method itself (no page, no storage) ----------------
     n units; unit = test for this unit only (0 = first). item: { u: unit, lv: 1..4, g: chance of guessing }.
     The whole state follows from the answers, so a paused test goes on exactly where it was. */
  var A = 1.6, SLIP = .05, UNIT = 2, LEVEL = 1.1, KNOWN = .55;
  function diff(u, lv, n) { return UNIT * u / Math.max(1, n - 1) + LEVEL * (lv - 1); }
  function chance(th, it, n) { return it.g + (1 - SLIP - it.g) / (1 + Math.exp(-A * (th - diff(it.u, it.lv, n)))); }
  function Model(n, unit) {
    this.n = n; this.unit = unit == null ? null : unit; this.log = [];
    this.th = []; this.p = [];
    var m = this.unit == null ? 1.7 : this.need(this.unit) - .3, sd = this.unit == null ? 1.9 : 1.5;
    for (var x = -2.5; x <= 7.5; x += .2) { this.th.push(x); this.p.push(Math.exp(-(x - m) * (x - m) / (2 * sd * sd))); }
    this.norm();
  }
  Model.prototype.norm = function () { var s = this.p.reduce(function (a, b) { return a + b; }, 0); this.p = this.p.map(function (x) { return x / s; }); };
  /* ability needed so that the unit before s, and all before that, count as known */
  Model.prototype.need = function (s) { return diff(s - 1, 2.5, this.n) + KNOWN; };
  Model.prototype.answer = function (it, ok) {
    var self = this;
    this.log.push({ u: it.u, lv: it.lv, k: it.k, g: it.g, ok: !!ok });
    this.p = this.p.map(function (p, i) { var c = chance(self.th[i], it, self.n); return p * (ok ? c : 1 - c); });
    this.norm();
  };
  /* probability that the person can start at unit s or further on */
  Model.prototype.sure = function (s) { if (s <= 0) return 1; var need = this.need(s), self = this; return this.p.reduce(function (a, p, i) { return a + (self.th[i] >= need ? p : 0); }, 0); };
  Model.prototype.mean = function () { var self = this; return this.p.reduce(function (a, p, i) { return a + p * self.th[i]; }, 0); };
  Model.prototype.raw = function () { var s = 0; while (s < this.n - 1 && this.sure(s + 1) >= .65) s++; return s; };
  /* the starting points if one of the answers had been the other way round */
  Model.prototype.turned = function (which) {
    var self = this, base = this.log;
    return base.filter(function (x) { return which == null || x.ok === which; }).map(function (x) {
      var m = new Model(self.n, self.unit);
      base.forEach(function (y) { m.answer(y, y === x ? !y.ok : y.ok); });
      return m.raw();
    });
  };
  Model.prototype.start = function () {
    var right = this.log.filter(function (x) { return x.ok; }), s = this.raw();
    if (right.length < 2 || !right.some(function (x) { return x.lv > 1; })) return 0;
    return Math.min(s, Math.max.apply(null, right.map(function (x) { return x.u; })) + 2, Math.min.apply(null, this.turned(true)) + 2);
  };
  /* no single answer moves the starting point by more than two units */
  Model.prototype.steady = function () { var s = this.start(); return this.turned().every(function (x) { return Math.abs(x - s) <= 2; }); };
  /* probability that the starting point is right to one unit */
  Model.prototype.near = function () { var s = this.start(); return this.sure(s - 1) - (s + 2 < this.n ? this.sure(s + 2) : 0); };
  Model.prototype.end = function () {
    var k = this.log.length;
    if (this.unit != null) { var p = this.sure(this.unit); return k >= 8 || (k >= 4 && (p >= .8 || p <= .2)); }
    return k >= 10 || (k >= 6 && this.near() >= .85 && this.steady()) || (k >= 5 && this.sure(1) <= .1);
  };
  Model.prototype.passed = function () { return this.sure(this.unit) >= (this.log.length >= 8 ? .65 : .8) && this.log.filter(function (x) { return x.ok; }).length > 2; };
  /* the highest level solved that the person would also solve on average in this category (0 = none) */
  Model.prototype.level = function () {
    var self = this, th = this.mean(), out = 0;
    [1, 2, 3, 4].forEach(function (lv) { if (self.log.some(function (x) { return x.ok && x.lv === lv; }) && th >= diff((self.n - 1) / 2, lv, self.n) + .3) out = lv; });
    return out;
  };
  /* How well an exercise fits now: small = good. Information at the ability estimated, then variety. */
  Model.prototype.cost = function (it) {
    var th = this.mean(), c = chance(th, it, this.n), s = 1 / (1 + Math.exp(-A * (th - diff(it.u, it.lv, this.n)))), d = A * (1 - SLIP - it.g) * s * (1 - s), info = d * d / (c * (1 - c)), last = this.log[this.log.length - 1];
    var same = function (f) { return function (x) { return x[f] === it[f]; }; };
    return (.55 - info) * 6 + this.log.filter(same("u")).length * .55 + this.log.filter(same("k")).length * .3 + (last && last.k === it.k ? .3 : 0) + (last && last.u === it.u ? .5 : 0);
  };

  /* ---------------- Exercises ----------------
     data/assessment.json: the exercises of the Learning Path that are clear enough for a test, with their
     kind of thinking (made by tools/assessment/build.py, which says how they are chosen). */
  function items(col, pool, tr, unit) {
    var at = {}, out = [];
    tr.topics.forEach(function (x, i) { at[x.id] = i; });
    col.puzzles.forEach(function (p) {
      if (p.track !== tr.id || !pool.items[p.id] || (unit != null && at[p.topic] >= unit)) return;
      out.push({ id: p.id, p: p, u: at[p.topic], lv: Math.min(p.level, 4), k: pool.items[p.id], g: p.answer.type === "choice" ? 1 / p.answer.options.length : .05 });
    });
    return out;
  }
  function pick(model, list, used, seen, done) {
    var best = null, low = 1e9;
    list.forEach(function (it) {
      if (used[it.id]) return;
      var c = model.cost(it) + (seen[it.id] ? 2.5 : 0) + (done[it.id] ? 2 : 0) + (it.p.final || it.p.checkpoint ? .4 : 0) + Math.random() * .6;
      if (c < low) { low = c; best = it; }
    });
    return best;
  }
  /* The exercise as one step of js/puzzles/steps.js: no title (it can give the answer away) */
  function step(p) {
    var a = p.answer, s = { id: p.id, type: a.type, fen: root.QGZPuzzle.start(p).startFen, task: p.task, turn: "w" };
    if (p.line && p.line.length) s.last = p.line[p.line.length - 1];
    if (a.type === "move") { s.lines = a.lines; s.mate = a.mate; s.good = (a.goodMoves || []).map(function (g) { return g.move; }); }
    else s.options = a.options.map(function (o) { return { id: o.id, label: o.label, ok: o.ok }; });
    return s;
  }

  var data = null;
  function json(url) { return fetch(url).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }); }
  function load() {
    var host = document.querySelector("[data-pz-app]");
    return data || (data = Promise.all([json(root.QGZPz.dataUrl()), json((host && host.getAttribute("data-pz-assess")) || "/data/assessment.json")]).catch(function (e) { data = null; throw e; }));
  }
  function short(s) { return s.split(/[:,]| Schritt /)[0]; }

  /* ---------------- What is saved ---------------- */
  /* the Learning Path progress, also while the Learning Path is open in the page */
  function change(P, fn) {
    var S = root.QGZPz.Store, st = S.get(KEY, null) || {};
    st.done = st.done || {}; st.stats = st.stats || {};
    fn(st);
    S.set(KEY, st);
    if (P.views.path && P.views.path.external) P.views.path.external();
  }
  function saved() { return root.QGZPz.Store.get(KEY, null) || {}; }
  function own() { var o = root.QGZPz.Store.get(OWN, null) || {}; o.res = o.res || {}; o.asked = o.asked || {}; return o; }
  function keepOwn(fn) { var o = own(); fn(o); root.QGZPz.Store.set(OWN, o); return o; }
  function merge(a, b) {
    if (!a) return b; if (!b) return a;
    var out = JSON.parse(JSON.stringify((b._t || 0) > (a._t || 0) ? b : a)), A = a.res || {}, B = b.res || {};
    out.res = Object.assign({}, A);
    Object.keys(B).forEach(function (k) { if (!A[k] || (B[k].at || 0) > (A[k].at || 0)) out.res[k] = B[k]; else if (B[k].at === A[k].at && B[k].use) out.res[k] = B[k]; });
    out.asked = {};
    [a.asked || {}, b.asked || {}].forEach(function (s) { Object.keys(s).forEach(function (k) { out.asked[k] = (out.asked[k] || []).concat(s[k].filter(function (x) { return (out.asked[k] || []).indexOf(x) < 0; })).slice(-60); }); });
    // the test being done: the one begun last (of the same test: the copy with more answers), unless it has ended
    out.ended = Math.max(a.ended || 0, b.ended || 0);
    var r = a.run, q = b.run;
    out.run = !r ? q : !q ? r : q.at !== r.at ? (q.at > r.at ? q : r) : q.ans.length > r.ans.length ? q : r;
    if (!out.run || out.run.at <= out.ended) delete out.run;
    return out;
  }
  /* units at the start of a category that have been worked through */
  function through(c, tr) {
    var st = saved(), done = st.done || {}, ud = st.ud || {}, n = 0;
    tr.topics.every(function (tp) {
      var list = c.puzzles.filter(function (p) { return p.track === tr.id && p.topic === tp.id && !p.checkpoint && !p.final; });
      var ok = !!ud[tr.id + "/" + tp.id + "/all"] || list.every(function (p) { return done[p.id]; });
      if (ok) n++;
      return ok;
    });
    return Math.min(n, tr.topics.length - 1);
  }

  /* ---------------- The pages ---------------- */
  function Assess(box, ctx) {
    this.box = box; this.ctx = ctx; this.lang = ctx.lang; this.t = UI[ctx.lang] || UI.en; this.E = root.QGZPz.esc; this.P = ctx.platform;
    this.begin(ctx.test);
  }
  Assess.prototype.tx = function (o) { return o[this.lang] || o.en; };
  Assess.prototype.begin = function (test) {
    var self = this, t = this.t;
    this.test = test || null;
    this.box.innerHTML = '<p class="pzx-loading">' + this.E(t.loading) + "</p>";
    load().then(function (d) { self.col = d[0]; self.pool = d[1]; if (self.box.isConnected) self.intro(); })
      .catch(function () { root.QGZPz.failBox(self.box, t.error, self.lang, function () { self.begin(test); }); });
  };
  Assess.prototype.track = function (id) { return this.col.tracks.filter(function (x) { return x.id === id; })[0]; };
  Assess.prototype.name = function (id) { return short(this.tx(this.track(id).title)); };
  Assess.prototype.on = function (q, fn) { [].forEach.call(this.box.querySelectorAll(q), function (b) { b.addEventListener("click", function () { fn(b); }); }); };
  Assess.prototype.top = function () { var h = this.box.querySelector("h2"), y = this.box.getBoundingClientRect().top + root.pageYOffset - 76; if (root.pageYOffset > y) root.scrollTo({ top: Math.max(0, y) }); if (h) h.focus({ preventScroll: true }); };
  Assess.prototype.quit = function () { if (this.player) { this.player.destroy(); this.player = null; } };
  Assess.prototype.page = function (html, cls) { this.quit(); this.box.innerHTML = '<div class="pza' + (cls || "") + '"><section class="pza-card">' + html + "</section></div>"; var self = this; this.on("[data-path]", function () { self.P.show("path"); }); this.on("[data-fund]", function () { self.P.show("basics"); }); };
  Assess.prototype.index = function (tr, id) { var k = -1; tr.topics.forEach(function (x, i) { if (x.id === id) k = i; }); return k; };

  Assess.prototype.intro = function () {
    var self = this, t = this.t, E = this.E, o = own(), run = this.valid(o.run), u = this.test, tr = u && this.track(u.track), k = tr ? this.index(tr, u.unit) : -1;
    if (k < 1) this.test = u = null;
    if (run && u && !(run.unit === k && run.queue[0] === u.track)) run = null;      // another test: it is replaced when this one starts
    if (run && !u && run.unit != null) { u = this.test = { track: run.queue[0], unit: this.track(run.queue[0]).topics[run.unit].id }; tr = this.track(u.track); k = run.unit; }
    var has = !u && ORDER.filter(function (x) { return o.res[x] && self.track(x); }), fresh = run && has && has.some(function (x) { return o.res[x].at >= run.at; });
    this.page('<h2 class="pza-title" tabindex="-1">' + E(u ? fmt(t.uh, { n: k + 1, u: this.tx(tr.topics[k].title) }) : t.h) + '</h2><p class="pza-lead">' + E(u ? t.ulead : t.lead) + "</p>" +
      (run ? '<p class="pza-paused" role="status">' + E(fmt(t.paused, { c: this.name(run.queue[run.i]), n: this.mine(run).length + 1 })) + '</p><div class="pza-acts"><button type="button" class="pzl-start" data-goon>' + E(t.goOn) + '</button><button type="button" class="pzl-ghost" data-again>' + E(t.again) + "</button></div>" : "") +
      '<ul class="pza-points">' + [u ? t.up1 : t.p1, t.p2, t.p3, t.p4].map(function (x) { return "<li>" + E(x) + "</li>"; }).join("") + "</ul>" +
      (u || run ? "" : '<fieldset class="pza-pick"><legend>' + E(t.which) + "</legend>" + ORDER.map(function (x) { return '<label><input type="checkbox" value="' + x + '" checked><span>' + E(self.name(x)) + "</span></label>"; }).join("") + "</fieldset>") +
      '<div class="pza-acts">' + (run ? "" : '<button type="button" class="pzl-start" data-start>' + E(t.start) + "</button>") + (has && has.length ? '<button type="button" class="pzl-ghost" data-last>' + E(fresh ? t.seeNow : t.last) + "</button>" : "") + '<button type="button" class="pzl-ghost" data-path>' + E(t.back) + "</button></div>");
    this.on("[data-start]", function () {
      var q = u ? [u.track] : [].filter.call(self.box.querySelectorAll(".pza-pick input"), function (i) { return i.checked; }).map(function (i) { return i.value; });
      if (q.length) self.go({ at: Date.now(), queue: q, i: 0, unit: u ? k : null, ans: [] });
    });
    this.on("[data-goon]", function () { self.go(run); });
    this.on("[data-again]", function () { keepOwn(function (o) { o.ended = Date.now(); delete o.run; }); self.intro(); });
    this.on("[data-last]", function () { self.summary(has); });
    this.on(".pza-pick input", function () { self.box.querySelector("[data-start]").disabled = !self.box.querySelector(".pza-pick input:checked"); });
    this.top();
  };
  /* a saved test can be continued as long as its categories, unit and exercises exist */
  Assess.prototype.valid = function (r) {
    var self = this;
    if (!r || !r.queue || !r.ans || !(r.i < r.queue.length) || !r.queue.every(function (x) { return self.track(x); })) return null;
    if (r.unit != null && !(r.unit > 0 && r.unit < this.track(r.queue[0]).topics.length)) return null;
    return JSON.parse(JSON.stringify(r));
  };
  Assess.prototype.mine = function (r) { return r.ans.filter(function (a) { return a.t === r.queue[r.i]; }); };

  /* begins or goes on with a test */
  Assess.prototype.go = function (run) {
    this.run = run;
    this.box.innerHTML = '<div class="pza pza--run"><div class="pzb-top"><strong class="pzb-top__t" data-h></strong><span class="pzb-top__n" data-n></span><button type="button" class="pzl-ghost pza-pause" data-pause>' + this.E(this.t.pause) + '</button></div><div class="pza-bar" data-bar role="progressbar" aria-valuemin="0" aria-valuemax="100"></div><div data-run></div></div>';
    var self = this;
    this.quit();
    this.on("[data-pause]", function () { self.intro(); });
    this.player = new root.QGZSteps.Player(this.box.querySelector("[data-run]"), { lang: this.lang, test: true, onDone: function (x) { self.answer(x.ok); } });
    this.top();
    this.category();
  };
  Assess.prototype.category = function () {
    var r = this.run, tr = this.track(r.queue[r.i]), self = this, by = {};
    this.tr = tr; this.list = items(this.col, this.pool, tr, r.unit); this.model = new Model(tr.topics.length, r.unit);
    this.list.forEach(function (x) { by[x.id] = x; });
    this.used = {};
    this.mine(r).forEach(function (a) { self.used[a.id] = 1; if (by[a.id]) self.model.answer(by[a.id], a.ok); });
    this.by = by;
    this.ask();
  };
  Assess.prototype.ask = function () {
    var r = this.run, t = this.t, m = this.model, self = this, it = null;
    if (!m.end()) {
      it = r.cur && !this.used[r.cur] && this.by[r.cur];                  // the same exercise after a pause
      if (!it) {
        var seen = {}; (own().asked[this.tr.id] || []).forEach(function (x) { seen[x] = 1; });
        it = pick(m, this.list, this.used, seen, saved().done || {});
      }
    }
    if (!it) return this.close();
    r.cur = it.id; this.it = it;
    keepOwn(function (o) { o.run = r; });
    var n = m.log.length, most = r.unit != null ? 8 : 10, pct = Math.round(100 * (r.i + n / most) / r.queue.length), bar = this.box.querySelector("[data-bar]");
    this.box.querySelector("[data-h]").textContent = this.name(this.tr.id) + (r.queue.length > 1 ? " · " + (r.i + 1) + " / " + r.queue.length : "");
    this.box.querySelector("[data-n]").innerHTML = this.E(fmt(t.q, { n: n + 1 })) + "<small>" + this.E(r.unit != null ? t.max1 : t.max) + "</small>";
    bar.innerHTML = r.queue.map(function (_, i) { return "<i><b style=\"width:" + (i < r.i ? 100 : i > r.i ? 0 : Math.round(100 * n / most)) + '%"></b></i>'; }).join("");
    bar.setAttribute("aria-valuenow", pct); bar.setAttribute("aria-label", fmt(t.q, { n: n + 1 }));
    this.player.show(step(it.p));
    this.top();                                                          // phones: the new board, not the end of the last text
  };
  Assess.prototype.answer = function (ok) {
    var r = this.run, it = this.it, self = this;
    this.model.answer(it, ok); this.used[it.id] = 1;
    r.ans.push({ t: this.tr.id, id: it.id, ok: ok ? 1 : 0 }); delete r.cur;
    keepOwn(function (o) { o.run = r; var a = o.asked[self.tr.id] || []; o.asked[self.tr.id] = a.filter(function (x) { return x !== it.id; }).concat(it.id).slice(-60); });
    this.ask();
  };
  /* a category is finished */
  Assess.prototype.close = function () {
    var r = this.run, m = this.model, tr = this.tr, self = this, now = Date.now();
    if (r.unit != null) {
      var ok = m.passed();
      keepOwn(function (o) { o.ended = now; delete o.run; });
      if (ok) this.open(tr, r.unit);
      return this.unitEnd(ok, r.unit);
    }
    var good = {}, bad = {};
    m.log.forEach(function (x) { (x.ok ? good : bad)[tr.topics[x.u].id] = 1; });
    var s = Math.max(m.start(), through(this.col, tr));
    keepOwn(function (o) {
      o.res[tr.id] = { at: now, n: s, unit: tr.topics[s].id, lv: m.level(), q: m.log.length, sure: Math.round(100 * m.near()) / 100, good: Object.keys(good).filter(function (x) { return !bad[x]; }), bad: Object.keys(bad) };
      if (r.i + 1 < r.queue.length) { r.i++; o.run = r; } else { o.ended = now; delete o.run; }
    });
    if (own().run) return this.category();
    this.summary(r.queue);
  };
  /* opens the units up to number s (from 0) and makes it the starting point */
  Assess.prototype.open = function (tr, s) {
    var now = Date.now();
    change(this.P, function (st) {
      st.un = st.un || {}; st.place = st.place || {};
      for (var i = 0; i <= s; i++) if (!st.un[tr.id + "/" + tr.topics[i].id]) st.un[tr.id + "/" + tr.topics[i].id] = now;
      st.place[tr.id] = { at: now, n: s, unit: tr.topics[s].id };
    });
  };

  Assess.prototype.unitEnd = function (ok, k) {
    var self = this, t = this.t, E = this.E, tr = this.tr, at = ok ? k : Math.min(through(this.col, tr), k - 1), u = tr.topics[at];
    this.page('<h2 class="pza-title" tabindex="-1">' + E(ok ? t.passH : t.failH) + '</h2><p class="pza-lead">' + E(ok ? fmt(t.pass, { n: k + 1, u: this.tx(u.title) }) : t.fail) + '</p><div class="pza-acts"><button type="button" class="pzl-start" data-unit>' + E(ok ? t.go : fmt(t.failAt, { n: at + 1, u: this.tx(u.title) })) + "</button>" +
      (ok ? "" : '<button type="button" class="pzl-ghost" data-redo>' + E(t.redo) + "</button>") + '<button type="button" class="pzl-ghost" data-path>' + E(t.back) + "</button></div>");
    this.on("[data-unit]", function () { self.P.show("path", { unit: [tr.id, u.id] }); });
    this.on("[data-redo]", function () { self.begin(self.test); });
    this.top();
  };

  Assess.prototype.summary = function (ids) {
    var self = this, t = this.t, E = this.E, o = own();
    ids = ORDER.filter(function (x) { return ids.indexOf(x) > -1 && o.res[x]; });
    if (!ids.length) return this.intro();
    var R = ids.map(function (id) { var tr = self.track(id), r = o.res[id], k = self.index(tr, r.unit); return { id: id, tr: tr, r: r, s: k < 0 ? 0 : k }; });
    var ahead = R.some(function (x) { return x.s > 0; }), used = R.every(function (x) { return x.r.use; }), weak = R.every(function (x) { return x.s === 0 && x.r.lv < 2; });
    function names(tr, list) { return tr.topics.filter(function (x) { return (list || []).indexOf(x.id) > -1; }).map(function (x) { return self.tx(x.title); }).join(", "); }
    var date = used && new Date(Math.max.apply(null, R.map(function (x) { return x.r.use; }))).toLocaleDateString(this.lang === "de" ? "de-CH" : "en-GB");
    this.page('<h2 class="pza-title" tabindex="-1">' + E(t.resH) + '</h2><p class="pza-lead">' + E(t.resLead) + '</p><ul class="pza-res">' + R.map(function (x) {
      var u = self.tx(x.tr.topics[x.s].title), g = names(x.tr, x.r.good), b = names(x.tr, x.r.bad);
      return "<li><h3>" + E(self.name(x.id)) + '</h3><p class="pza-res__lv">' + E(t.lv[x.r.lv]) + '</p><p class="pza-res__at">' + E(x.s ? fmt(t.startAt, { n: x.s + 1, u: u }) : fmt(t.first, { u: u })) + "</p>" +
        (x.s ? "<p>" + E(x.s === 1 ? t.earlier1 : fmt(t.earlier, { n: x.s })) + "</p>" : "") + (g ? "<p>" + E(fmt(t.good, { x: g })) + "</p>" : "") + (b ? "<p>" + E(fmt(t.train, { x: b })) + "</p>" : "") +
        '<p class="pza-res__q">' + E(fmt(t.basis, { n: x.r.q }) + ".") + (x.r.sure < .7 ? " " + E(t.open) : "") + "</p></li>";
    }).join("") + "</ul>" + (weak ? '<p class="pza-weak">' + E(t.beginner) + ' <button type="button" class="pzx-linkbtn" data-fund>' + E(t.fund) + "</button></p>" : "") +
      (used ? '<p class="pza-paused">' + E(fmt(t.used, { d: date })) + "</p>" : "") +
      '<div class="pza-acts">' + (used ? '<button type="button" class="pzl-start" data-path>' + E(t.all) + "</button>" : ahead ? '<button type="button" class="pzl-start" data-use>' + E(t.use) + '</button><button type="button" class="pzl-ghost" data-beg>' + E(t.beg) + "</button>" : '<button type="button" class="pzl-start" data-beg>' + E(t.beg) + "</button>") +
      '<button type="button" class="pzl-ghost" data-redo>' + E(t.redo) + "</button></div>" + (used || !ahead ? "" : '<p class="pza-note">' + E(t.begTxt) + "</p>"));
    this.on("[data-use]", function () {
      R.forEach(function (x) { self.open(x.tr, x.s); });
      keepOwn(function (o) { R.forEach(function (x) { o.res[x.id].use = Date.now(); }); });
      self.P.show("path", { unit: [R[0].id, R[0].tr.topics[R[0].s].id] });
    });
    this.on("[data-beg]", function () {
      // a starting point chosen before gives way; units opened stay open
      change(self.P, function (st) { R.forEach(function (x) { if (st.place && st.place[x.id]) st.place[x.id] = { at: Date.now(), n: 0, unit: x.tr.topics[0].id }; }); });
      self.P.show("path", { unit: [R[0].id, R[0].tr.topics[0].id] });
    });
    this.on("[data-redo]", function () { if (own().run) return self.intro(); self.begin(null); });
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
      b.addEventListener("click", function () { var g = b.dataset.on; answer(g); d.close(); if (P.closeAccount) P.closeAccount(); if (g === "path") P.show("path", { unit: ["principles", "centre"] }); else if (g !== "later") P.show(g); });
    });
    return true;
  }

  root.QGZPlacement = {
    KEY: OWN, UI: UI, Model: Model, items: items, pick: pick, step: step, merge: merge, chance: chance, onboarding: onboarding,
    mount: function (box, ctx) {
      var a = new Assess(box, ctx);
      return { el: box, begin: function (x) { a.begin(x); }, busy: function () { return true; } };
    }
  };
})(typeof window !== "undefined" ? window : globalThis);
