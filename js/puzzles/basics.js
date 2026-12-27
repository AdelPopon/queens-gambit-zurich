/* QGZ Chess Puzzles · Chess Fundamentals: the rules of chess from the first square to a first whole game,
   for people who have never played (?mode=basics). A section of its own: it is not part of the Learning
   Path, nothing here counts for the Skills or for the statistics of the exercises.
   Content: data/fundamentals.json (six topics > lessons > steps; the last lesson of a topic is its
   checkpoint). Steps are played with js/puzzles/steps.js.
   Address: ex = a step, a topic, or "complete" (the last screen).
   Progress: qgz-pz-basics { done: {step id: 1}, last: step id, end: 1 all finished, checks: {topic id: { at, r, now }} }
   (r: {step id: 1 right at the first try | 0}, the last complete checkpoint; now: the one being done)
   in this browser, synced with an account. */
(function (root) {
  "use strict";
  var KEY = "qgz-pz-basics", END = "complete";
  var UI = {
    en: { title: "Chess Fundamentals", lead: "Learn chess from the very beginning and play your first game. Short explanations, then you try it yourself on the board. You need no previous knowledge.",
      start: "Start", cont: "Continue", again: "Repeat", done: "Completed", n: "{n} of {t}", lessons: "{n} of {t} lessons", steps: "{n} steps", step1: "1 step", topics: "All topics", prev: "Previous step", topic: "Topic {n}", lesson: "Lesson {n}", error: "The lessons could not be loaded.", loading: "Loading…",
      first: "Begin with the first lesson", go: "Continue: {t}", check: "Checkpoint", checkD: "A few short questions on this topic", checkR: "{n} of {t} right at the first try", finish: "Finish lesson", result: "See the result",
      endH: "Checkpoint completed", endAll: "Everything right at the first try. You are ready for the next topic.", endSome: "Before you go on, it is worth looking at this again:", endOk: "You can go on at any time.", next: "Next topic: {t}", recheck: "Repeat the checkpoint",
      allH: "Congratulations! You can play chess", allTxt: "You know the board, the pieces and the rules. You have played through a whole game and you can read chess moves. The best thing now is to play. In the Learning Path you go on step by step.", plans: "Continue to Principles and Plans", path: "Back to Learning Path", assess: "Assess my chess skills", know: "You already know the rules?" },
    de: { title: "Schachgrundlagen", lead: "Lerne Schach von Anfang an und spiele deine erste Partie. Kurze Erklärungen, dann probierst du es selbst auf dem Brett aus. Du brauchst keine Vorkenntnisse.",
      start: "Loslegen", cont: "Weitermachen", again: "Wiederholen", done: "Abgeschlossen", n: "{n} von {t}", lessons: "{n} von {t} Lektionen", steps: "{n} Schritte", step1: "1 Schritt", topics: "Alle Themen", prev: "Vorheriger Schritt", topic: "Thema {n}", lesson: "Lektion {n}", error: "Die Lektionen konnten nicht geladen werden.", loading: "Wird geladen…",
      first: "Mit der ersten Lektion beginnen", go: "Weitermachen: {t}", check: "Checkpoint", checkD: "Ein paar kurze Fragen zu diesem Thema", checkR: "{n} von {t} beim ersten Versuch richtig", finish: "Lektion abschliessen", result: "Ergebnis ansehen",
      endH: "Checkpoint abgeschlossen", endAll: "Alles beim ersten Versuch richtig. Du bist bereit für das nächste Thema.", endSome: "Bevor du weitergehst, lohnt sich hier ein zweiter Blick:", endOk: "Du kannst jederzeit weitergehen.", next: "Nächstes Thema: {t}", recheck: "Checkpoint wiederholen",
      allH: "Herzlichen Glückwunsch! Du kannst Schach spielen", allTxt: "Du kennst das Brett, die Figuren und die Regeln. Du hast eine ganze Partie nachgespielt und kannst Schachzüge lesen. Am besten spielst du jetzt einfach. Im Lernpfad geht es Schritt für Schritt weiter.", plans: "Weiter zu «Prinzipien und Pläne»", path: "Zurück zum Lernpfad", assess: "Meine Schachkenntnisse einschätzen", know: "Du kennst die Regeln schon?" }
  };
  function fmt(x, o) { return x.replace(/\{(\w+)\}/g, function (_, k) { return o[k]; }); }
  var file = null;
  function load() {
    var host = document.querySelector("[data-pz-app]"), url = (host && host.getAttribute("data-pz-basics")) || "/data/fundamentals.json";
    return file || (file = fetch(url).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).catch(function (e) { file = null; throw e; }));
  }

  function Basics(box, ctx) { this.box = box; this.ctx = ctx; this.lang = ctx.lang; this.t = UI[ctx.lang] || UI.en; this.Z = root.QGZPz; this.read(); this.start(ctx.resume); }
  Basics.prototype.read = function () { this.raw = this.Z.Store.raw(KEY); var s = this.st = this.Z.Store.get(KEY, null) || {}; s.done = s.done || {}; s.checks = s.checks || {}; };
  Basics.prototype.save = function () { this.raw = this.Z.Store.join(KEY, this.st, this.raw, root.QGZSync && root.QGZSync.mergeBasics); };
  Basics.prototype.tx = function (o) { return o[this.lang] || o.en; };
  Basics.prototype.start = function (want) {
    var self = this;
    this.box.innerHTML = '<p class="pzx-loading">' + this.Z.esc(this.t.loading) + "</p>";
    load().then(function (d) { self.topics = d.topics; if (self.box.isConnected) self.goTo(want); })
      .catch(function () { self.Z.failBox(self.box, self.t.error, self.lang, function () { self.start(want); }); });
  };
  Basics.prototype.count = function (l) { var d = this.st.done; return l.steps.filter(function (s) { return d[s.id]; }).length; };
  Basics.prototype.full = function (l) { return this.count(l) === l.steps.length; };
  Basics.prototype.topicDone = function (tp) { return tp.lessons.every(this.full, this); };
  Basics.prototype.allDone = function () { return this.topics.every(this.topicDone, this); };
  Basics.prototype.isCheck = function (l) { return !!l.steps[0].check; };
  Basics.prototype.find = function (id) {
    var hit = null;
    this.topics.forEach(function (tp, i) { tp.lessons.forEach(function (l, j) { l.steps.forEach(function (s, k) { if (s.id === id) hit = [i, j, k]; }); }); });
    return hit;
  };
  /* the first step not done: in a lesson, a topic, or from topic i on (then from the beginning) */
  Basics.prototype.openStep = function (i, j) {
    var d = this.st.done, k = 0;
    this.topics[i].lessons[j].steps.some(function (s, n) { if (!d[s.id]) { k = n; return true; } return false; });
    return [i, j, k];
  };
  Basics.prototype.openIn = function (i) {
    var self = this, j = -1;
    this.topics[i].lessons.some(function (l, n) { if (!self.full(l)) { j = n; return true; } return false; });
    return j < 0 ? null : this.openStep(i, j);
  };
  Basics.prototype.nextOpen = function (from) {
    for (var n = 0; n < this.topics.length; n++) { var x = this.openIn((from + n) % this.topics.length); if (x) return x; }
    return null;
  };
  /* browser Back and Forward, reload, other language: what the address says, or the topics */
  Basics.prototype.goTo = function (id) {
    if (!this.topics || (id && this.player && this.player.step && this.player.step.id === id)) return;
    var at = id && this.find(id), tp = -1;
    if (at) return this.open(at[0], at[1], at[2]);
    this.topics.forEach(function (x, i) { if (x.id === id) tp = i; });
    if (tp > -1) return this.topic(tp, true);
    if (id === END && this.allDone()) return this.complete(true);
    this.list(true);
  };

  Basics.prototype.close = function () { if (this.player) { this.player.destroy(); this.player = null; } };
  /* a page of this section: address, focus, place on the screen */
  Basics.prototype.page = function (ex, popped, html) {
    var had = this.shown, url = this.ctx.platform;
    this.close();
    if (!popped) { if (ex) url.exerciseUrl(ex, !url.inExercise()); else url.leaveExercise(); }
    this.at = null;
    this.box.innerHTML = '<div class="pzb">' + html + "</div>";
    if (had || !popped) { var h = this.box.querySelector(".pzb-title"); if (h) h.focus({ preventScroll: true }); this.top(); }
    this.shown = true;
  };
  Basics.prototype.top = function () {
    var y = this.box.getBoundingClientRect().top + root.pageYOffset - 76;
    if (root.pageYOffset > y) root.scrollTo({ top: Math.max(0, y) });
  };
  Basics.prototype.on = function (q, fn) { [].forEach.call(this.box.querySelectorAll(q), function (b) { b.addEventListener("click", function () { fn(b); }); }); };
  Basics.prototype.bar = function (n, all, text) { return '<span class="pzb-topic__p"><span class="pzl-bar" aria-hidden="true"><span style="width:' + Math.round(100 * n / all) + '%"></span></span><span>' + this.Z.esc(text) + "</span></span>"; };

  /* ---- the six topics ---- */
  Basics.prototype.list = function (popped) {
    var self = this, t = this.t, E = this.Z.esc, any = Object.keys(this.st.done).length > 0, now = this.nextOpen(0);
    var last = this.st.last && this.find(this.st.last), go = last && !this.st.done[this.st.last] ? last : now;      // go on where you stopped
    var name = go && this.topics[go[0]].lessons[go[1]];
    this.page(null, popped, '<h2 class="pzb-title" tabindex="-1">' + E(t.title) + '</h2><p class="pzb-lead">' + E(t.lead) + '</p><p class="pzb-main">' +
      (go ? '<button type="button" class="pzl-start" data-go>' + E(any ? fmt(t.go, { t: this.isCheck(name) ? this.tx(this.topics[go[0]].title) + ", " + t.check : this.tx(name.title) }) : t.first) + "</button>" : '<button type="button" class="pzl-start" data-plans>' + E(t.plans) + "</button>") +
      '</p><ol class="pzb-list">' + this.topics.map(function (tp, i) {
        var n = tp.lessons.filter(self.full, self).length, all = tp.lessons.length, full = n === all, some = tp.lessons.some(function (l) { return self.count(l); });
        return '<li><button type="button" class="pzb-topic' + (go && go[0] === i ? " is-now" : full ? " is-done" : "") + '" data-topic="' + i + '"><span class="pzb-topic__pc"><img alt="" src="' + root.QGZ_PIECES["w" + tp.piece] + '"></span>' +
          '<span class="pzb-topic__n">' + E(fmt(t.topic, { n: i + 1 })) + '</span><strong class="pzb-topic__t">' + E(self.tx(tp.title)) + '</strong><span class="pzb-topic__d">' + E(self.tx(tp.desc)) + "</span>" +
          self.bar(n, all, full ? t.done : fmt(t.lessons, { n: n, t: all })) +
          '<span class="pzb-topic__go">' + E(full ? t.again : some ? t.cont : t.start) + "</span></button></li>";
      }).join("") + '</ol><p class="pzb-know">' + E(t.know) + ' <button type="button" class="pzx-linkbtn" data-assess>' + E(t.assess) + "</button></p>");
    this.on("[data-go]", function () { self.open(go[0], go[1], go[2]); });
    this.on("[data-plans]", function () { self.plans(); });
    this.on("[data-topic]", function (b) { self.topic(+b.dataset.topic); });
    this.on("[data-assess]", function () { self.ctx.platform.show("assess"); });
  };

  /* ---- one topic: its lessons and the checkpoint ---- */
  Basics.prototype.topic = function (i, popped) {
    var self = this, t = this.t, E = this.Z.esc, tp = this.topics[i], cur = this.openIn(i);
    this.page(tp.id, popped, '<div class="pzb-top"><button type="button" class="pzx-back" data-list>‹ <span>' + E(t.topics) + "</span></button></div>" +
      '<div class="pzb-page"><p class="pzb-kick">' + E(fmt(t.topic, { n: i + 1 })) + '</p><h2 class="pzb-title" tabindex="-1">' + E(this.tx(tp.title)) + '</h2><p class="pzb-lead">' + E(this.tx(tp.desc)) + '</p><ol class="pzb-lessons">' +
      tp.lessons.map(function (l, j) {
        var n = self.count(l), full = self.full(l), chk = self.isCheck(l), res = chk && self.result(i);
        return '<li><button type="button" class="pzb-lesson' + (full ? " is-done" : cur && cur[1] === j ? " is-now" : "") + (chk ? " is-check" : "") + '" data-lesson="' + j + '"><span class="pzb-lesson__n" aria-hidden="true">' + (full ? "✓" : chk ? "?" : j + 1) + "</span>" +
          '<span class="pzb-lesson__t"><strong>' + E(self.tx(l.title)) + "</strong><span>" + E(chk ? (full && res ? fmt(t.checkR, res) : t.checkD) : n && !full ? fmt(t.n, { n: n, t: l.steps.length }) : l.steps.length === 1 ? t.step1 : fmt(t.steps, { n: l.steps.length })) + "</span></span>" +
          '<span class="pzb-topic__go">' + E(full ? t.again : n ? t.cont : t.start) + "</span></button></li>";
      }).join("") + "</ol></div>");
    this.on("[data-list]", function () { self.list(); });
    this.on("[data-lesson]", function (b) { self.lesson(i, +b.dataset.lesson); });
  };
  /* a lesson goes on at the first step not done; a finished one starts again */
  Basics.prototype.lesson = function (i, j) {
    var l = this.topics[i].lessons[j];
    var c = this.st.checks[this.topics[i].id];
    if (c && this.isCheck(l) && this.full(l)) delete c.now;
    var x = this.openStep(i, j);
    this.open(x[0], x[1], x[2]);
  };

  /* ---- a step ---- */
  Basics.prototype.open = function (i, j, k) {
    var self = this, t = this.t, E = this.Z.esc, tp = this.topics[i], l = tp.lessons[j], s = l.steps[k], P = this.ctx.platform;
    if (!this.player || this.at[0] !== i || this.at[1] !== j) {
      this.close();
      this.box.innerHTML = '<div class="pzb pzb--run"><div class="pzb-top"><button type="button" class="pzx-back" data-up>‹ <span>' + E(fmt(t.topic, { n: i + 1 })) + '</span></button><strong class="pzb-top__t">' + E(this.tx(l.title)) + '</strong><span class="pzb-top__n" data-n></span></div>' +
        '<div class="pzb-dots" data-dots aria-hidden="true"></div><div data-run></div></div>';
      this.on("[data-up]", function () { self.topic(i); });
      this.player = new root.QGZSteps.Player(this.box.querySelector("[data-run]"), {
        lang: this.lang,
        onRender: function () { self.prevBtn(); },
        onMiss: function (x) { if (x.check) self.answer(x, 0); },
        onDone: function (r) { self.mark(r.step, r.clean); },
        onNext: function (x) { self.next(x); },
        onSkip: function (x) { self.mark(x); self.next(x); },
        nextLabel: function (x) { return x === l.steps[l.steps.length - 1] ? (x.check ? t.result : t.finish) : x.type === "learn" || x.type === "recap" ? root.QGZSteps.UI[self.lang].got : null; }
      });
      this.top();
    }
    this.shown = true;
    this.at = [i, j, k];
    this.st.last = s.id; this.save();
    P.exerciseUrl(s.id, !P.inExercise());
    this.player.show(s);
    this.dots();
  };
  Basics.prototype.dots = function () {
    var self = this, l = this.topics[this.at[0]].lessons[this.at[1]], k = this.at[2], box = this.box.querySelector("[data-dots]");
    this.box.querySelector("[data-n]").textContent = (k + 1) + " / " + l.steps.length;
    box.innerHTML = l.steps.map(function (s, n) { return '<i class="' + (self.st.done[s.id] ? "is-done" : "") + (n === k ? " is-cur" : "") + '"></i>'; }).join("");
  };
  Basics.prototype.prevBtn = function () {
    var self = this, k = this.at[2], P = this.t.prev, acts = this.player.card.querySelector(".pzs-acts");
    if (k > 0 && acts && !acts.querySelector("[data-prev]")) {
      var b = this.Z.el("button", "pzl-ghost pzs-prev", "‹"); b.type = "button"; b.setAttribute("data-prev", ""); b.setAttribute("aria-label", P); b.title = P;
      b.addEventListener("click", function () { self.open(self.at[0], self.at[1], self.at[2] - 1); });
      acts.insertBefore(b, acts.firstChild);
    }
  };
  /* checkpoint: the first answer counts, also after a reload; a new result replaces the old one when it is complete */
  Basics.prototype.answer = function (s, ok) {
    var tp = this.topics[this.at[0]], c = this.st.checks[tp.id] = this.st.checks[tp.id] || {};
    c.now = c.now || {};
    if (!(s.id in c.now)) c.now[s.id] = ok;
    this.save();
  };
  Basics.prototype.mark = function (s, clean) {
    if (s.check) this.answer(s, clean ? 1 : 0);
    if (!this.st.done[s.id]) { this.st.done[s.id] = 1; this.save(); }
    this.dots();
  };
  Basics.prototype.next = function (s) {
    if (s.type === "learn" || s.type === "recap") this.mark(s);
    var i = this.at[0], j = this.at[1], k = this.at[2], ls = this.topics[i].lessons, steps = ls[j].steps;
    if (k + 1 < steps.length) return this.open(i, j, k + 1);
    if (!s.check) return this.isCheck(ls[j + 1]) && this.full(ls[j + 1]) ? this.topic(i) : this.lesson(i, j + 1);      // straight on; the last lesson is always the checkpoint
    var c = this.st.checks[this.topics[i].id], left = -1;
    steps.forEach(function (x, n) { if (left < 0 && !(x.id in c.now)) left = n; });
    if (left > -1) return this.open(i, j, left);        // begun in the middle
    c.r = c.now; delete c.now; c.at = Date.now(); this.save();
    this.end(i);
  };

  /* ---- after a checkpoint ---- */
  Basics.prototype.result = function (i) {
    var c = this.st.checks[this.topics[i].id], r = (c && c.r) || {}, k = Object.keys(r);
    return k.length ? { n: k.filter(function (x) { return r[x]; }).length, t: k.length } : null;
  };
  Basics.prototype.end = function (i) {
    var self = this, t = this.t, E = this.Z.esc, tp = this.topics[i], ls = tp.lessons, res = this.result(i) || { n: 0, t: 0 }, r = this.st.checks[tp.id].r, look = [], to = this.nextOpen(i);
    ls[ls.length - 1].steps.forEach(function (s) { if (r[s.id] === 0 && look.indexOf(s.about) < 0) look.push(s.about); });
    if (!to && !look.length) return this.complete();
    this.page(tp.id, false, '<div class="pzb-page pzb-end"><p class="pzb-kick">' + E(this.tx(tp.title)) + '</p><h2 class="pzb-title" tabindex="-1">' + E(t.endH) + '</h2><p class="pzb-score">' + E(fmt(t.checkR, res)) + "</p>" +
      (look.length ? "<p>" + E(t.endSome) + '</p><ul class="pzb-look">' + look.map(function (id) {
        var x = self.lessonAt(id);
        return '<li><button type="button" class="pzl-ghost" data-look="' + x[0] + "/" + x[1] + '">' + E(self.tx(self.topics[x[0]].lessons[x[1]].title)) + "</button></li>";
      }).join("") + "</ul><p>" + E(t.endOk) + "</p>" : "<p>" + E(t.endAll) + "</p>") +
      '<div class="pza-acts"><button type="button" class="pzl-start" data-next>' + E(!to ? t.cont : to[0] === i ? fmt(t.go, { t: this.tx(ls[to[1]].title) }) : fmt(t.next, { t: this.tx(this.topics[to[0]].title) })) + '</button><button type="button" class="pzl-ghost" data-recheck>' + E(t.recheck) + '</button><button type="button" class="pzl-ghost" data-list>' + E(t.topics) + "</button></div></div>");
    this.on("[data-next]", function () { if (to) self.open(to[0], to[1], to[2]); else self.complete(); });
    this.on("[data-look]", function (b) { var x = b.dataset.look.split("/"); self.open(+x[0], +x[1], 0); });
    this.on("[data-recheck]", function () { self.lesson(i, ls.length - 1); });
    this.on("[data-list]", function () { self.list(); });
  };
  Basics.prototype.lessonAt = function (id) {
    var hit = null;
    this.topics.forEach(function (tp, i) { tp.lessons.forEach(function (l, j) { if (l.id === id) hit = [i, j]; }); });
    return hit;
  };
  /* ---- the whole section is done ---- */
  Basics.prototype.complete = function (popped) {
    var self = this, t = this.t, E = this.Z.esc;
    if (!this.st.end) { this.st.end = 1; this.save(); }
    this.page(END, popped, '<div class="pzb-page pzb-end pzb-all"><p class="pzb-all__pcs" aria-hidden="true">' + this.topics.map(function (tp) { return '<img alt="" src="' + root.QGZ_PIECES["w" + tp.piece] + '">'; }).join("") + '</p><h2 class="pzb-title" tabindex="-1">' + E(t.allH) + "</h2><p>" + E(t.allTxt) + "</p>" +
      '<div class="pza-acts"><button type="button" class="pzl-start" data-plans>' + E(t.plans) + '</button><button type="button" class="pzl-ghost" data-path>' + E(t.path) + "</button></div></div>");
    this.on("[data-plans]", function () { self.plans(); });
    this.on("[data-path]", function () { self.list(true); self.ctx.platform.show("path"); });
  };
  Basics.prototype.plans = function () { this.list(true); this.ctx.platform.show("path", { unit: ["principles"] }); };
  /* another tab, or a sync, has changed the progress */
  Basics.prototype.external = function () {
    if (this.Z.Store.raw(KEY) === this.raw) return;
    this.read();
    if (this.topics && !this.player && !this.box.querySelector(".pzb-end")) this.goTo(new URLSearchParams(root.location.search).get("ex"));
  };

  root.QGZBasics = {
    KEY: KEY, UI: UI, load: load,
    mount: function (box, ctx) {
      var b = new Basics(box, ctx);
      return { el: box, goTo: function (id) { b.goTo(id); }, external: function () { b.external(); }, busy: function () { return !!b.player; }, exercise: function () { return b.player && b.player.step ? b.player.step.id : null; } };
    }
  };
})(window);
