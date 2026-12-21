/* QGZ Chess Puzzles · Learning Path.
   The approved QGZ teaching exercises (data/puzzles.json, unchanged) shown as
   a map of units: one unit per topic of a path (Principles and Plans,
   Openings, Tactics, Endgames), in the original order. The exercises run
   in the original player (js/puzzles/app.js, platform "path"), so questions,
   hints, explanations and the way an exercise is solved stay exactly the same.

   Levels (the collection has levels 1-3):
     All          every exercise, topic by topic, easier ones first
     Easy/Medium  level 1
     Medium       level 2
     Hard         level 3, except the Extra Hard ones
     Extra Hard   level 3 exercises that ask for the most: a forced line of
                  at least three own moves, a best move that must also be
                  explained against a good alternative in a longer line, or
                  "find every good move" (the number of right answers is unknown)

   Progress (qgz-pz-path in this browser): exercises solved (by id, so the
   same in EN and DE and for every level), level, path, unit and the last
   exercise reached. A unit opens when the unit before it is complete. */
(function (root) {
  "use strict";
  var KEY = "qgz-pz-path";
  var LEVELS = ["all", "l1", "l2", "l3", "l4"];

  var UI = {
    en: {
      title: "Learning Path", lead: "A structured and progressive way to improve your chess understanding.",
      chooseLevel: "Choose level", levels: { all: "All (complete path)", l1: "Easy/Medium", l2: "Medium", l3: "Hard", l4: "Extra Hard" },
      paths: "Paths", complete: "complete", unit: "Unit", exercises: "Exercises", questions: "Guiding questions", hints: "Hints", explanation: "Explanation",
      start: "Start unit", cont: "Continue unit", review: "Review", locked: "Locked", lockedTxt: "Complete the unit before to open this one.",
      contLearning: "Continue learning", startLearning: "Start learning", map: "Map", of: "of",
      unitDone: "Unit complete!", unitDoneTxt: "Well done: you finished “{u}”.", nextUnit: "Next unit", backMap: "Back to the map",
      pathDone: "You completed every unit of this path at this level.", status: { completed: "Completed", progress: "In progress", available: "Available", locked: "Locked" },
      loading: "Loading exercises…", error: "The exercises could not be loaded. Please reload the page.", empty: "No exercises at this level in this path.",
      close: "Close", solvedN: "{n} of {t} solved"
    },
    de: {
      title: "Lernpfad", lead: "Strukturiert und Schritt für Schritt zu einem besseren Schachverständnis.",
      chooseLevel: "Stufe wählen", levels: { all: "Alle (ganzer Pfad)", l1: "Leicht/Mittel", l2: "Mittel", l3: "Schwer", l4: "Extra schwer" },
      paths: "Pfade", complete: "abgeschlossen", unit: "Einheit", exercises: "Aufgaben", questions: "Leitfragen", hints: "Tipps", explanation: "Erklärung",
      start: "Einheit starten", cont: "Einheit fortsetzen", review: "Wiederholen", locked: "Gesperrt", lockedTxt: "Schliesse zuerst die Einheit davor ab.",
      contLearning: "Weiterlernen", startLearning: "Loslegen", map: "Karte", of: "von",
      unitDone: "Einheit abgeschlossen!", unitDoneTxt: "Gut gemacht: Du hast „{u}“ abgeschlossen.", nextUnit: "Nächste Einheit", backMap: "Zurück zur Karte",
      pathDone: "Du hast alle Einheiten dieses Pfads auf dieser Stufe abgeschlossen.", status: { completed: "Abgeschlossen", progress: "In Arbeit", available: "Offen", locked: "Gesperrt" },
      loading: "Aufgaben werden geladen…", error: "Die Aufgaben konnten nicht geladen werden. Bitte lade die Seite neu.", empty: "Keine Aufgaben auf dieser Stufe in diesem Pfad.",
      close: "Schliessen", solvedN: "{n} von {t} gelöst"
    }
  };

  /* Path icons (stroke) */
  var TRACK_ICON = {
    principles: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1" fill="currentColor"/><path d="M17.5 6.5 21 3M18 3h3v3"/>',
    openings: '<path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5Z"/><path d="M12 6.5v13"/>',
    tactics: '<path d="M4 4l10.5 10.5M14.5 14.5l2 2-2 2-2-2M20 4 9.5 14.5M9.5 14.5l-2 2 2 2 2-2M4 4h4M4 4v4M20 4h-4M20 4v4"/>',
    endgames: '<path d="M7 20h10M8 17h8l-.8-6H8.8L8 17ZM8.5 11V8h7v3M7.5 8V4.5h2V6h1.6V4.5h1.8V6h1.6V4.5h2V8"/>'
  };
  /* A chess piece for each unit (pieces from js/puzzles/pieces.js) */
  var UNIT_PIECE = {
    centre: "P", development: "N", king: "K", activity: "N", plans: "B", structure: "P", prophylaxis: "R", sacrifice: "B", conversion: "Q",
    italian: "B", "queens-gambit": "Q", sicilian: "P", "french-caro": "P", london: "B", colle: "N", "grand-prix": "R", flexibility: "N",
    safety: "R", mate: "K", fork: "N", lines: "B", discovered: "B", defence: "R", combos: "Q", deflection: "R", removal: "N",
    opposition: "K", "pawn-endings": "P", "rook-endings": "R", "minor-endings": "B", technique: "K"
  };
  var I = {
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    lock: '<rect x="5.5" y="10.5" width="13" height="9.5" rx="2"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>',
    play: '<path d="M8 5.5v13l10.5-6.5z" fill="currentColor" stroke="none"/>',
    chev: '<path d="M9 5l7 7-7 7"/>',
    back: '<path d="M15 5l-7 7 7 7"/>',
    q: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.3a2.6 2.6 0 0 1 5 1c0 1.8-2.5 2.2-2.5 3.7M12 17.2v.1"/>',
    bulb: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3Z"/>',
    bars: '<path d="M5 20v-6M10 20V9M15 20v-8M20 20V4"/>',
    list: '<circle cx="12" cy="12" r="9"/><path d="M10 8.5v7l5.5-3.5z"/>'
  };
  function ico(path, cls) { return '<svg class="pzx-ico ' + (cls || "") + '" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + path + "</svg>"; }
  function fmt(s, o) { return s.replace(/\{(\w+)\}/g, function (_, k) { return o[k]; }); }

  /* Level of an exercise in the Learning Path (see the comment at the top) */
  function pathLevel(p) {
    if (p.level !== 3) return p.level === 1 ? "l1" : "l2";
    var a = p.answer || {}, n = 0;
    if (a.type === "move") (a.lines || []).forEach(function (l) { n = Math.max(n, Math.ceil(l.length / 2)); });
    if (n >= 3 || (a.whyBest && n >= 2) || (a.type === "choice" && a.explore)) return "l4";
    return "l3";
  }

  function Path(box, ctx) {
    this.box = box;
    this.ctx = ctx;
    this.lang = ctx.lang;
    this.t = UI[this.lang] || UI.en;
    this.Z = root.QGZPz;
    var s = this.Z.Store.get(KEY, null) || {};
    s.done = s.done || {};
    if (LEVELS.indexOf(s.level) < 0) s.level = "all";
    this.st = s;
  }
  Path.prototype.save = function () { this.Z.Store.set(KEY, this.st); };
  Path.prototype.tx = function (o) { return root.QGZPuzzle.text(o, this.lang); };
  Path.prototype.E = function (s) { return this.Z.esc(s); };

  Path.prototype.start = function () {
    var self = this;
    this.box.innerHTML = '<p class="pzx-loading">' + this.E(this.t.loading) + "</p>";
    fetch(this.Z.dataUrl(), { cache: "no-cache" })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (col) { self.init(col); })
      .catch(function () { self.box.innerHTML = '<p class="pzx-loading">' + self.E(self.t.error) + "</p>"; });
  };

  Path.prototype.init = function (col) {
    var self = this;
    this.col = col;
    this.byId = {};
    col.puzzles.forEach(function (p, i) { p._i = i; p._lv = pathLevel(p); self.byId[p.id] = p; });
    var tracks = col.tracks.map(function (t) { return t.id; });
    if (tracks.indexOf(this.st.track) < 0) this.st.track = tracks[0];
    // a link to one exercise (?p=...): open it, on "All" so that it is always in the list
    var want = this.ctx.exercise && this.byId[this.ctx.exercise];
    this.build();
    if (want) {
      this.st.level = "all";
      this.st.track = want.track;
      this.openUnit(want.track, want.topic, want.id);
    } else {
      this.showMap();
    }
  };

  /* ---------------- Data helpers ---------------- */
  Path.prototype.inLevel = function (p, lv) { lv = lv || this.st.level; return lv === "all" || p._lv === lv; };
  Path.prototype.track = function (id) { return this.col.tracks.filter(function (t) { return t.id === id; })[0]; };
  Path.prototype.units = function (trackId, lv) {
    var self = this, tr = this.track(trackId), out = [];
    tr.topics.forEach(function (tp) {
      var list = self.col.puzzles.filter(function (p) { return p.track === trackId && p.topic === tp.id && self.inLevel(p, lv); });
      if (lv === "all" || !lv && self.st.level === "all") list.sort(function (a, b) { return a.level - b.level || a._i - b._i; });
      if (!list.length) return;
      out.push({ id: tp.id, title: tp.title, list: list });
    });
    var prevDone = true;
    out.forEach(function (u, i) {
      u.n = i + 1;
      u.solved = u.list.filter(function (p) { return self.st.done[p.id]; }).length;
      u.complete = u.solved === u.list.length;
      u.open = prevDone || u.solved > 0 || (self.st.unit === u.id && self.st.track === trackId);
      u.state = u.complete ? "completed" : !u.open ? "locked" : u.solved > 0 ? "progress" : "available";
      prevDone = u.complete;
    });
    var cur = out.filter(function (u) { return u.state === "progress" || u.state === "available"; })[0];
    if (cur) cur.current = true;
    return out;
  };
  Path.prototype.trackProgress = function (trackId) {
    var self = this, all = this.col.puzzles.filter(function (p) { return p.track === trackId && self.inLevel(p); });
    var d = all.filter(function (p) { return self.st.done[p.id]; }).length;
    return { n: d, t: all.length, pct: all.length ? Math.round(100 * d / all.length) : 0 };
  };

  /* ---------------- Layout ---------------- */
  Path.prototype.build = function () {
    var self = this, t = this.t, E = this.E.bind(this);
    this.box.innerHTML =
      '<div class="pzl">' +
      '<header class="pzl-head"><div class="pzl-head__text"><h2 class="pzl-title">' + E(t.title) + '</h2><p class="pzl-lead">' + E(t.lead) + "</p></div>" +
      '<button type="button" class="pzl-continue" data-continue></button></header>' +
      '<div class="pzl-body">' +
      '<nav class="pzl-nav" aria-label="' + E(t.paths) + '">' +
      '<label class="pzl-level"><span>' + E(t.chooseLevel) + '</span><select data-level>' +
      LEVELS.map(function (k) { return '<option value="' + k + '">' + E(t.levels[k]) + "</option>"; }).join("") +
      '</select></label><div class="pzl-tracks" data-tracks></div></nav>' +
      '<section class="pzl-mapcard" data-mapcard></section>' +
      "</div>" +
      '<div class="pzl-run" data-run hidden></div>' +
      '<div class="pzl-sheet" data-sheet hidden></div>' +
      '<div class="pzl-modal" data-modal hidden></div>' +
      "</div>";
    this.rootEl = this.box.querySelector(".pzl");
    this.box.querySelector("[data-level]").addEventListener("change", function (e) {
      self.st.level = e.target.value; self.st.unit = null; self.save(); self.showMap();
    });
    this.box.querySelector("[data-continue]").addEventListener("click", function () { self.continueLearning(); });
  };

  Path.prototype.showMap = function () {
    this.closeRun();
    this.rootEl.classList.remove("is-running");
    this.box.querySelector("[data-level]").value = this.st.level;
    this.renderTracks();
    this.renderMap();
    this.renderContinue();
  };

  Path.prototype.renderTracks = function () {
    var self = this, t = this.t, E = this.E.bind(this), box = this.box.querySelector("[data-tracks]");
    box.innerHTML = "";
    this.col.tracks.forEach(function (tr) {
      var pr = self.trackProgress(tr.id);
      var b = document.createElement("button");
      b.type = "button";
      b.className = "pzl-track";
      b.setAttribute("aria-pressed", tr.id === self.st.track ? "true" : "false");
      b.disabled = !pr.t;
      b.innerHTML = ico(TRACK_ICON[tr.id] || TRACK_ICON.principles, "pzl-track__ico") +
        '<span class="pzl-track__name">' + E(shortTitle(self.tx(tr.title))) + "</span>" +
        '<span class="pzl-bar" aria-hidden="true"><span style="width:' + pr.pct + '%"></span></span>' +
        '<span class="pzl-track__pct">' + pr.pct + "%</span>" +
        '<span class="pzx-vh">' + E(fmt(t.solvedN, pr)) + "</span>";
      b.addEventListener("click", function () { self.st.track = tr.id; self.save(); self.renderTracks(); self.renderMap(); });
      box.appendChild(b);
    });
  };
  function shortTitle(s) { return s.split(/[:,]/)[0]; }

  Path.prototype.renderMap = function () {
    var self = this, t = this.t, E = this.E.bind(this);
    var tr = this.track(this.st.track), card = this.box.querySelector("[data-mapcard]");
    var units = this.units(tr.id), pr = this.trackProgress(tr.id);
    this.unitsNow = units;
    var html = '<div class="pzl-maphead"><div><h3 class="pzl-maptitle">' + E(shortTitle(this.tx(tr.title))) + '</h3><p class="pzl-mapintro">' + E(this.tx(tr.intro)) + "</p></div>" +
      '<div class="pzl-mapprog"><span><strong>' + pr.pct + "%</strong> " + E(t.complete) + '</span><span class="pzl-bar pzl-bar--lg" aria-hidden="true"><span style="width:' + pr.pct + '%"></span></span></div></div>';
    if (!units.length) {
      card.innerHTML = html + '<p class="pzx-loading">' + E(t.empty) + "</p>";
      return;
    }
    html += '<div class="pzl-mapgrid"><ol class="pzl-map" data-map>';
    units.forEach(function (u, i) {
      var side = ["c", "l", "c", "r"][i % 4];
      var node = u.state === "completed" ? ico(I.check, "pzl-node__ico") : u.state === "locked" ? ico(I.lock, "pzl-node__ico") :
        '<img class="pzl-node__pc" alt="" src="' + root.QGZ_PIECES["w" + (UNIT_PIECE[u.id] || "N")] + '">';
      html += '<li class="pzl-unit is-' + u.state + (u.current ? " is-current" : "") + " pzl-unit--" + side + '" data-unit="' + u.id + '">' +
        '<button type="button" class="pzl-node" aria-label="' + E(t.unit + " " + u.n + ": " + self.tx(u.title) + " · " + t.status[u.state]) + '">' + node + "</button>" +
        '<button type="button" class="pzl-label" tabindex="-1" aria-hidden="true"><span class="pzl-label__n">' + E(t.unit + " " + u.n) + '</span><span class="pzl-label__t">' + E(self.tx(u.title)) + "</span>" +
        (u.state === "completed" ? ico(I.check, "pzl-label__ico is-ok") : u.current ? ico(I.play, "pzl-label__ico is-play") : "") + "</button></li>";
    });
    html += '</ol><aside class="pzl-unitpanel" data-panel></aside></div>';
    card.innerHTML = html;
    [].forEach.call(card.querySelectorAll("[data-unit]"), function (li) {
      var u = units.filter(function (x) { return x.id === li.dataset.unit; })[0];
      [].forEach.call(li.querySelectorAll("button"), function (b) { b.addEventListener("click", function () { self.selectUnit(u, true); }); });
    });
    var sel = units.filter(function (u) { return u.id === self.selUnit; })[0] || units.filter(function (u) { return u.current; })[0] || units[units.length - 1];
    this.selectUnit(sel, false);
    this.drawPath();
  };

  /* The winding line behind the units */
  Path.prototype.drawPath = function () {
    var map = this.box.querySelector("[data-map]");
    if (!map) return;
    var old = map.querySelector(".pzl-line");
    if (old) old.remove();
    var nodes = map.querySelectorAll(".pzl-node");
    if (nodes.length < 2) return;
    var r0 = map.getBoundingClientRect();
    if (!r0.width) return;
    var pts = [].map.call(nodes, function (n) { var r = n.getBoundingClientRect(); return [r.left - r0.left + r.width / 2, r.top - r0.top + r.height / 2]; });
    var d = "M" + pts[0][0] + " " + pts[0][1];
    for (var i = 1; i < pts.length; i++) {
      var a = pts[i - 1], b = pts[i], my = (a[1] + b[1]) / 2;
      d += " C" + a[0] + " " + my + " " + b[0] + " " + my + " " + b[0] + " " + b[1];
    }
    var NS = "http://www.w3.org/2000/svg", svg = document.createElementNS(NS, "svg");
    svg.setAttribute("class", "pzl-line");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("width", r0.width); svg.setAttribute("height", map.scrollHeight);
    var back = document.createElementNS(NS, "path"); back.setAttribute("d", d); back.setAttribute("class", "pzl-line__base");
    svg.appendChild(back);
    // the part already walked
    var units = this.unitsNow || [], k = 0;
    units.forEach(function (u, i) { if (u.complete && i < pts.length - 1) k = i + 1; });
    if (k) {
      var d2 = "M" + pts[0][0] + " " + pts[0][1];
      for (var j = 1; j <= k; j++) { var p = pts[j - 1], q = pts[j], m = (p[1] + q[1]) / 2; d2 += " C" + p[0] + " " + m + " " + q[0] + " " + m + " " + q[0] + " " + q[1]; }
      var done = document.createElementNS(NS, "path"); done.setAttribute("d", d2); done.setAttribute("class", "pzl-line__done");
      svg.appendChild(done);
    }
    map.insertBefore(svg, map.firstChild);
  };

  Path.prototype.unitInfo = function (u) {
    var t = this.t, E = this.E.bind(this);
    var hasQ = u.list.some(function (p) { return (p.questions || []).length; });
    var hasH = u.list.some(function (p) { return (p.hints || []).length; });
    var btn = u.state === "locked" ? '<button type="button" class="pzl-start" disabled>' + ico(I.lock) + "<span>" + E(t.locked) + "</span></button>" +
      '<p class="pzl-locked">' + E(t.lockedTxt) + "</p>" :
      '<button type="button" class="pzl-start" data-start>' + ico(I.play) + "<span>" + E(u.complete ? t.review : u.solved ? t.cont : t.start) + "</span></button>";
    function row(icon, label, val) { return '<li>' + ico(icon) + "<span>" + E(label) + "</span>" + val + "</li>"; }
    var ok = ico(I.check, "is-ok");
    return '<p class="pzl-up__n">' + E(t.unit + " " + u.n) + " · " + E(t.status[u.state]) + "</p>" +
      '<h4 class="pzl-up__title">' + E(this.tx(u.title)) + "</h4>" +
      '<div class="pzl-up__art" aria-hidden="true"><img alt="" src="' + root.QGZ_PIECES["w" + (UNIT_PIECE[u.id] || "N")] + '"></div>' +
      '<ul class="pzl-up__list">' +
      row(I.list, t.exercises, '<b>' + (u.solved ? u.solved + " / " : "") + u.list.length + "</b>") +
      (hasQ ? row(I.q, t.questions, ok) : "") + (hasH ? row(I.bulb, t.hints, ok) : "") + row(I.bars, t.explanation, ok) +
      "</ul>" + btn;
  };

  Path.prototype.selectUnit = function (u, user) {
    var self = this, panel = this.box.querySelector("[data-panel]");
    if (!u || !panel) return;
    this.selUnit = u.id;
    [].forEach.call(this.box.querySelectorAll("[data-unit]"), function (li) { li.classList.toggle("is-selected", li.dataset.unit === u.id); });
    panel.innerHTML = this.unitInfo(u);
    var sb = panel.querySelector("[data-start]");
    if (sb) sb.addEventListener("click", function () { self.openUnit(self.st.track, u.id); });
    // phones: the unit details open in a sheet from the bottom
    if (user && root.matchMedia && root.matchMedia("(max-width: 899px)").matches) {
      var sheet = this.box.querySelector("[data-sheet]");
      sheet.innerHTML = '<div class="pzl-sheet__in" role="dialog" aria-modal="true"><button type="button" class="pzx-iconbtn pzl-sheet__x" data-x aria-label="' + this.E(this.t.close) + '">✕</button>' + this.unitInfo(u) + "</div>";
      sheet.hidden = false;
      var close = function () { sheet.hidden = true; sheet.innerHTML = ""; };
      sheet.querySelector("[data-x]").addEventListener("click", close);
      sheet.addEventListener("click", function (e) { if (e.target === sheet) close(); }, { once: true });
      var b2 = sheet.querySelector("[data-start]");
      if (b2) b2.addEventListener("click", function () { close(); self.openUnit(self.st.track, u.id); });
      var f = sheet.querySelector("[data-start]") || sheet.querySelector("[data-x]");
      if (f) f.focus();
    }
  };

  Path.prototype.renderContinue = function () {
    var t = this.t, E = this.E.bind(this), b = this.box.querySelector("[data-continue]");
    var last = this.st.last, p = last && this.byId[last.id], tr = p && this.track(p.track);
    var label = t.startLearning, sub = "";
    if (p && tr) {
      var units = this.units(p.track, this.inLevel(p) ? this.st.level : "all");
      var u = units.filter(function (x) { return x.id === p.topic; })[0];
      label = t.contLearning;
      sub = shortTitle(this.tx(tr.title)) + (u ? " · " + t.unit + " " + u.n + ": " + this.tx(u.title) : "");
    } else {
      sub = shortTitle(this.tx(this.track(this.st.track).title));
    }
    b.innerHTML = '<span class="pzl-continue__play">' + ico(I.play) + '</span><span class="pzl-continue__txt"><strong>' + E(label) + "</strong><span>" + E(sub) + "</span></span>" + ico(I.chev, "pzl-continue__chev");
  };

  Path.prototype.continueLearning = function () {
    var last = this.st.last, p = last && this.byId[last.id];
    if (p) {
      if (!this.inLevel(p)) this.st.level = "all";
      this.st.track = p.track;
      return this.openUnit(p.track, p.topic, p.id);
    }
    var units = this.units(this.st.track), u = units.filter(function (x) { return x.current; })[0] || units[0];
    if (u) this.openUnit(this.st.track, u.id);
  };

  /* ---------------- Running a unit ---------------- */
  Path.prototype.openUnit = function (trackId, unitId, exId) {
    var self = this, t = this.t, E = this.E.bind(this);
    this.st.track = trackId; this.st.unit = unitId;
    var units = this.units(trackId);
    var u = units.filter(function (x) { return x.id === unitId; })[0];
    if (!u) { this.st.level = "all"; units = this.units(trackId); u = units.filter(function (x) { return x.id === unitId; })[0]; }
    if (!u) return this.showMap();
    // start at the exercise asked for, else at the first one not solved yet
    var start = exId || (this.st.last && this.st.last.unit === unitId && this.st.last.track === trackId && this.st.last.id);
    if (!start || !u.list.some(function (p) { return p.id === start; })) {
      var open = u.list.filter(function (p) { return !self.st.done[p.id]; })[0];
      start = (open || u.list[0]).id;
    }
    this.save();
    this.closeRun();
    this.rootEl.classList.add("is-running");
    this.cur = { track: trackId, unit: u };
    var run = this.box.querySelector("[data-run]");
    run.hidden = false;
    run.innerHTML = '<div class="pzl-runbar">' +
      '<button type="button" class="pzx-back pzl-tomap" data-tomap>' + ico(I.back) + "<span>" + E(t.map) + "</span></button>" +
      '<div class="pzl-runbar__t"><span>' + E(shortTitle(this.tx(this.track(trackId).title)) + " · " + t.unit + " " + u.n) + "</span><strong>" + E(this.tx(u.title)) + "</strong></div>" +
      '<div class="pzl-dots" data-dots></div></div><div class="pzl-player" data-player></div>';
    run.querySelector("[data-tomap]").addEventListener("click", function () { self.showMap(); });
    this.app = root.QGZPuzzles.mount(run.querySelector("[data-player]"), {
      collection: this.col, lang: this.lang, platform: "path",
      list: u.list.map(function (p) { return p.id; }), startId: start,
      onChange: function (st) { self.st.last = { id: st.id, track: trackId, unit: unitId }; self.save(); self.renderDots(st.id); },
      onSolved: function (id) { self.solved(id); }
    });
    this.renderDots(start);
    var top = run.getBoundingClientRect().top + root.pageYOffset - 76;
    if (root.pageYOffset > top) root.scrollTo({ top: Math.max(0, top) });
  };

  Path.prototype.renderDots = function (curId) {
    var self = this, box = this.box.querySelector("[data-dots]");
    if (!box || !this.cur) return;
    var list = this.cur.unit.list, n = list.filter(function (p) { return self.st.done[p.id]; }).length;
    box.innerHTML = '<span class="pzl-dots__n">' + n + " / " + list.length + '</span><span class="pzl-dots__row" aria-hidden="true">' +
      list.map(function (p) { return '<i class="' + (self.st.done[p.id] ? "is-done" : "") + (p.id === curId ? " is-cur" : "") + '"></i>'; }).join("") + "</span>";
  };

  Path.prototype.solved = function (id) {
    var self = this;
    var already = this.st.done[id];
    this.st.done[id] = 1;
    this.save();
    if (!this.cur) return;
    this.renderDots(this.app && this.app.puzzle ? this.app.puzzle.id : id);
    var list = this.cur.unit.list;
    var complete = list.every(function (p) { return self.st.done[p.id]; });
    if (complete && !already) this.congratulate();
  };

  Path.prototype.congratulate = function () {
    var self = this, t = this.t, E = this.E.bind(this), modal = this.box.querySelector("[data-modal]");
    var units = this.units(this.cur.track), idx = -1;
    units.forEach(function (u, i) { if (u.id === self.cur.unit.id) idx = i; });
    var next = units[idx + 1];
    modal.innerHTML = '<div class="pzl-modal__in" role="dialog" aria-modal="true" aria-labelledby="pzl-done-t">' +
      '<div class="pzl-modal__badge">' + ico(I.check) + "</div>" +
      '<h3 id="pzl-done-t">' + E(t.unitDone) + "</h3><p>" + E(fmt(t.unitDoneTxt, { u: this.tx(this.cur.unit.title) })) + "</p>" +
      (next ? "" : "<p>" + E(t.pathDone) + "</p>") +
      '<div class="pzl-modal__btns">' +
      (next ? '<button type="button" class="pzl-start" data-next>' + ico(I.play) + "<span>" + E(t.nextUnit) + "</span></button>" : "") +
      '<button type="button" class="pzl-ghost" data-map>' + E(t.backMap) + "</button></div></div>";
    modal.hidden = false;
    var close = function () { modal.hidden = true; modal.innerHTML = ""; };
    var nb = modal.querySelector("[data-next]");
    if (nb) nb.addEventListener("click", function () { close(); self.openUnit(self.cur.track, next.id); });
    modal.querySelector("[data-map]").addEventListener("click", function () { close(); self.selUnit = next ? next.id : null; self.showMap(); });
    (nb || modal.querySelector("[data-map]")).focus();
  };

  Path.prototype.closeRun = function () {
    if (this.app) { this.app.destroy(); this.app = null; }
    this.cur = null;
    var run = this.box.querySelector("[data-run]");
    if (run) { run.hidden = true; run.innerHTML = ""; }
  };

  Path.prototype.shown = function () { if (!this.cur) this.drawPath(); };

  root.QGZPath = {
    UI: UI, level: pathLevel,
    mount: function (box, ctx) {
      var p = new Path(box, ctx);
      p.start();
      var redraw = function () { if (!box.hidden) p.drawPath(); };
      root.addEventListener("resize", function () { clearTimeout(p._rt); p._rt = setTimeout(redraw, 120); });
      return { el: box, shown: function () { p.shown(); } };
    }
  };
})(window);
