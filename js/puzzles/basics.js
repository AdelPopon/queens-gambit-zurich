/* QGZ Chess Puzzles · Chess Fundamentals: the rules of chess from the first square, for people who
   have never played (?mode=basics). A section of its own: it is not part of the Learning Path, nothing
   here counts for the Skills or for the statistics of the exercises.
   Content: data/fundamentals.json (six topics). Steps are played with js/puzzles/steps.js.
   Progress: qgz-pz-basics { done: {step id: 1}, last: step id } in this browser, synced with an account. */
(function (root) {
  "use strict";
  var KEY = "qgz-pz-basics";
  var UI = {
    en: { title: "Chess Fundamentals", lead: "Learn chess from the very beginning: short explanations, then you try it yourself on the board. You need no previous knowledge.",
      start: "Start", cont: "Continue", again: "Repeat", done: "Completed", n: "{n} of {t}", topics: "All topics", prev: "Previous step", topic: "Topic {n}", error: "The lessons could not be loaded.", loading: "Loading…",
      endH: "Topic completed", endTxt: "Well done: you finished “{t}”.", next: "Next topic: {t}", finish: "Finish topic",
      allH: "You know the rules of chess", allTxt: "You have finished all six topics. Now you can play a game, and go on learning step by step.", path: "Go to the Learning Path", assess: "Assess my chess skills", know: "You already know the rules?" },
    de: { title: "Schachgrundlagen", lead: "Lerne Schach von Anfang an: kurze Erklärungen, dann probierst du es selbst auf dem Brett aus. Du brauchst keine Vorkenntnisse.",
      start: "Loslegen", cont: "Weitermachen", again: "Wiederholen", done: "Abgeschlossen", n: "{n} von {t}", topics: "Alle Themen", prev: "Vorheriger Schritt", topic: "Thema {n}", error: "Die Lektionen konnten nicht geladen werden.", loading: "Wird geladen…",
      endH: "Thema abgeschlossen", endTxt: "Gut gemacht: Du hast „{t}“ abgeschlossen.", next: "Nächstes Thema: {t}", finish: "Thema abschliessen",
      allH: "Du kennst die Schachregeln", allTxt: "Du hast alle sechs Themen abgeschlossen. Jetzt kannst du eine Partie spielen und Schritt für Schritt weiterlernen.", path: "Zum Lernpfad", assess: "Meine Schachkenntnisse einschätzen", know: "Du kennst die Regeln schon?" }
  };
  var file = null;
  function load() {
    var host = document.querySelector("[data-pz-app]"), url = (host && host.getAttribute("data-pz-basics")) || "/data/fundamentals.json";
    return file || (file = fetch(url).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).catch(function (e) { file = null; throw e; }));
  }

  function Basics(box, ctx) { this.box = box; this.ctx = ctx; this.lang = ctx.lang; this.t = UI[ctx.lang] || UI.en; this.Z = root.QGZPz; this.read(); this.start(ctx.resume); }
  Basics.prototype.read = function () { this.raw = this.Z.Store.raw(KEY); this.st = this.Z.Store.get(KEY, null) || {}; this.st.done = this.st.done || {}; };
  Basics.prototype.save = function () { this.raw = this.Z.Store.join(KEY, this.st, this.raw, root.QGZSync && root.QGZSync.mergeBasics); };
  Basics.prototype.tx = function (o) { return o[this.lang] || o.en; };
  Basics.prototype.start = function (want) {
    var self = this;
    this.box.innerHTML = '<p class="pzx-loading">' + this.Z.esc(this.t.loading) + "</p>";
    load().then(function (d) { self.topics = d.topics; if (self.box.isConnected) self.goTo(want); })
      .catch(function () { self.Z.failBox(self.box, self.t.error, self.lang, function () { self.start(want); }); });
  };
  Basics.prototype.count = function (tp) { var d = this.st.done; return tp.steps.filter(function (s) { return d[s.id]; }).length; };
  Basics.prototype.find = function (id) {
    var hit = null;
    this.topics.forEach(function (tp, i) { tp.steps.forEach(function (s, k) { if (s.id === id) hit = [i, k]; }); });
    return hit;
  };
  /* browser Back and Forward, reload, other language: the step in the address, or the list */
  Basics.prototype.goTo = function (id) {
    if (!this.topics || (id && this.player && this.player.step && this.player.step.id === id)) return;
    var at = id && this.find(id);
    if (at) this.open(at[0], at[1]); else if (id || this.player || !this.box.querySelector(".pzb")) this.list(true);
  };

  Basics.prototype.close = function () { if (this.player) { this.player.destroy(); this.player = null; } };
  Basics.prototype.list = function (popped) {
    var self = this, t = this.t, E = this.Z.esc, was = !!this.player, first = true;
    this.close();
    if (was && !popped) this.ctx.platform.leaveExercise();
    this.box.innerHTML = '<div class="pzb"><h2 class="pzb-title" tabindex="-1">' + E(t.title) + '</h2><p class="pzb-lead">' + E(t.lead) + '</p><ol class="pzb-list">' + this.topics.map(function (tp, i) {
      var n = self.count(tp), all = tp.steps.length, full = n === all, now = !full && first;
      if (now) first = false;
      return '<li><button type="button" class="pzb-topic' + (now ? " is-now" : full ? " is-done" : "") + '" data-topic="' + i + '"><span class="pzb-topic__pc"><img alt="" src="' + root.QGZ_PIECES["w" + tp.piece] + '"></span>' +
        '<span class="pzb-topic__n">' + E(t.topic.replace("{n}", i + 1)) + '</span><strong class="pzb-topic__t">' + E(self.tx(tp.title)) + '</strong><span class="pzb-topic__d">' + E(self.tx(tp.desc)) + "</span>" +
        '<span class="pzb-topic__p"><span class="pzl-bar" aria-hidden="true"><span style="width:' + Math.round(100 * n / all) + '%"></span></span><span>' + E(full ? t.done : t.n.replace("{n}", n).replace("{t}", all)) + "</span></span>" +
        '<span class="pzb-topic__go">' + E(full ? t.again : n ? t.cont : t.start) + "</span></button></li>";
    }).join("") + '</ol><p class="pzb-know">' + E(t.know) + ' <button type="button" class="pzx-linkbtn" data-assess>' + E(t.assess) + "</button></p></div>";
    [].forEach.call(this.box.querySelectorAll("[data-topic]"), function (b) { b.addEventListener("click", function () { self.enter(+b.dataset.topic); }); });
    this.box.querySelector("[data-assess]").addEventListener("click", function () { self.ctx.platform.show("assess"); });
    if (was) this.box.querySelector(".pzb-title").focus({ preventScroll: true });
  };
  /* a topic goes on at the first step not done; a finished topic starts again */
  Basics.prototype.enter = function (i) {
    var d = this.st.done, k = -1;
    this.topics[i].steps.some(function (s, n) { if (!d[s.id]) { k = n; return true; } return false; });
    this.open(i, Math.max(k, 0));
  };
  Basics.prototype.open = function (i, k) {
    var self = this, t = this.t, E = this.Z.esc, tp = this.topics[i], s = tp.steps[k];
    if (!this.player || this.at[0] !== i) {
      var had = !!this.player;
      this.close();
      this.box.innerHTML = '<div class="pzb pzb--run"><div class="pzb-top"><button type="button" class="pzx-back" data-list>‹ <span>' + E(t.topics) + '</span></button><strong class="pzb-top__t">' + E(this.tx(tp.title)) + '</strong><span class="pzb-top__n" data-n></span></div>' +
        '<div class="pzb-dots" data-dots aria-hidden="true"></div><div data-run></div></div>';
      this.box.querySelector("[data-list]").addEventListener("click", function () { self.list(); });
      this.player = new root.QGZSteps.Player(this.box.querySelector("[data-run]"), {
        lang: this.lang,
        onDone: function (r) { self.mark(r.step.id); },
        onNext: function (x) { self.next(x); },
        nextLabel: function (x) { var a = self.topics[self.at[0]].steps; return x === a[a.length - 1] ? t.finish : x.type === "learn" ? root.QGZSteps.UI[self.lang].got : null; }
      });
      if (!had && !this.ctx.platform.inExercise()) this.ctx.platform.exerciseUrl(s.id, true);
      var y = this.box.getBoundingClientRect().top + root.pageYOffset - 76;
      if (root.pageYOffset > y) root.scrollTo({ top: Math.max(0, y) });
    }
    this.at = [i, k];
    this.st.last = s.id; this.save();
    this.ctx.platform.exerciseUrl(s.id);
    this.player.show(s);
    this.dots();
  };
  Basics.prototype.dots = function () {
    var self = this, tp = this.topics[this.at[0]], k = this.at[1], box = this.box.querySelector("[data-dots]"), P = this.t.prev;
    this.box.querySelector("[data-n]").textContent = (k + 1) + " / " + tp.steps.length;
    box.innerHTML = tp.steps.map(function (s, n) { return '<i class="' + (self.st.done[s.id] ? "is-done" : "") + (n === k ? " is-cur" : "") + '"></i>'; }).join("");
    var acts = this.player.card.querySelector(".pzs-acts");
    if (k > 0 && acts && !acts.querySelector("[data-prev]")) {
      var b = this.Z.el("button", "pzl-ghost pzs-prev", "‹"); b.type = "button"; b.setAttribute("data-prev", ""); b.setAttribute("aria-label", P); b.title = P;
      b.addEventListener("click", function () { self.open(self.at[0], self.at[1] - 1); });
      acts.insertBefore(b, acts.firstChild);
    }
  };
  Basics.prototype.mark = function (id) { if (!this.st.done[id]) { this.st.done[id] = 1; this.save(); } this.dots(); };
  Basics.prototype.next = function (s) {
    if (s.type === "learn") this.mark(s.id);
    var i = this.at[0], k = this.at[1];
    if (k + 1 < this.topics[i].steps.length) return this.open(i, k + 1);
    this.end(i);
  };
  Basics.prototype.end = function (i) {
    var self = this, t = this.t, E = this.Z.esc, tp = this.topics[i], P = this.ctx.platform;
    var all = this.topics.every(function (x) { return self.count(x) === x.steps.length; }), open = -1;
    this.topics.forEach(function (x, n) { if (self.count(x) < x.steps.length && (open < 0 || (open < i && n > i))) open = n; });
    var d = this.Z.dialog({ lang: this.lang, title: all ? t.allH : t.endH, html: "<p>" + E(all ? t.allTxt : t.endTxt.replace("{t}", this.tx(tp.title))) + '</p><div class="pzx-acc__col">' +
      (all ? '<button type="button" class="pzl-start" data-go="path">' + E(t.path) + '</button><button type="button" class="pzl-ghost" data-go="assess">' + E(t.assess) + "</button>" :
        '<button type="button" class="pzl-start" data-go="next">' + E(t.next.replace("{t}", this.tx(this.topics[open].title))) + "</button>") +
      '<button type="button" class="pzl-ghost" data-go="list">' + E(t.topics) + "</button></div>" });
    [].forEach.call(d.body.querySelectorAll("[data-go]"), function (b) {
      b.addEventListener("click", function () {
        var g = b.dataset.go; d.close();
        if (g === "next") return self.enter(open);
        self.list(g !== "list");
        if (g !== "list") P.show(g);
      });
    });
    d.body.querySelector("[data-go]").focus();
  };
  /* another tab, or a sync, has changed the progress */
  Basics.prototype.external = function () { if (this.Z.Store.raw(KEY) === this.raw) return; this.read(); if (this.topics && !this.player) this.list(true); };

  root.QGZBasics = {
    KEY: KEY, UI: UI, load: load,
    mount: function (box, ctx) {
      var b = new Basics(box, ctx);
      return { el: box, goTo: function (id) { b.goTo(id); }, external: function () { b.external(); }, busy: function () { return !!b.player; }, exercise: function () { return b.player && b.player.step ? b.player.step.id : null; } };
    }
  };
})(window);
