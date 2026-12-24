/* QGZ Chess Puzzles: "Your training", a window with the training statistics and a summary of
   each year. Opened from Puzzles and from the Learning Path. Everything is worked out from
   what is already saved (qgz-pz-activity, qgz-pz-training, qgz-pz-path, qgz-pz-basics): no
   ranking, no points, nothing compared with other people.
   A year counts an exercise on the day it was first finished (t0; results from before 24.12.2026
   have no such date: their latest day is used). */
(function (root) {
  "use strict";
  var T = {
    en: {
      title: "Your training", time: "Training time", week: "+{t} this week", ex: "Exercises completed", exSub: "Puzzles & Learning Path", days: "Active training days", avg: "Average session", min: "{n} min",
      puzzles: "Puzzles", solved: "Solved", first: "Alone at the first try", retry: "To try again", missions: { mate: "Checkmate", material: "Win material", best: "Best move", defence: "Defence" }, of: "{n} of {t}",
      year: "Your year {y}", prevY: "Previous year", nextY: "Next year", months: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
      long: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
      y0: "Nothing recorded for {y} yet. Your summary grows with every session.",
      y1: "You trained on {d}, {t} in all.", day: "one day", daysN: "{n} days", y2: "You finished {n} exercises for the first time.", y21: "You finished one exercise for the first time.",
      y3: "Your most active month was {m}.", y4: "What you worked on most: {a}.", chart: "Training time per month", since: "Training time is recorded since December 2026.",
      skills: "See your skills", none: "Your first exercises will show up here."
    },
    de: {
      title: "Dein Training", time: "Trainingszeit", week: "+{t} diese Woche", ex: "Abgeschlossene Aufgaben", exSub: "Puzzles & Lernpfad", days: "Aktive Trainingstage", avg: "Durchschnittliche Sitzung", min: "{n} Min.",
      puzzles: "Puzzles", solved: "Gelöst", first: "Allein beim ersten Versuch", retry: "Noch einmal versuchen", missions: { mate: "Schachmatt", material: "Material gewinnen", best: "Bester Zug", defence: "Verteidigung" }, of: "{n} von {t}",
      year: "Dein Jahr {y}", prevY: "Vorheriges Jahr", nextY: "Nächstes Jahr", months: ["Jan", "Feb", "Mär", "Apr", "Mai", "Jun", "Jul", "Aug", "Sep", "Okt", "Nov", "Dez"],
      long: ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"],
      y0: "Für {y} ist noch nichts erfasst. Dein Rückblick wächst mit jeder Sitzung.",
      y1: "Du hast an {d} trainiert, insgesamt {t}.", day: "einem Tag", daysN: "{n} Tagen", y2: "Du hast {n} Aufgaben zum ersten Mal abgeschlossen.", y21: "Du hast eine Aufgabe zum ersten Mal abgeschlossen.",
      y3: "Dein aktivster Monat war der {m}.", y4: "Daran hast du am meisten gearbeitet: {a}.", chart: "Trainingszeit pro Monat", since: "Die Trainingszeit wird seit Dezember 2026 erfasst.",
      skills: "Deine Fähigkeiten ansehen", none: "Hier erscheinen deine ersten Aufgaben."
    }
  };
  function fmt(s, o) { return s.replace(/\{(\w+)\}/g, function (_, k) { return o[k]; }); }
  function time(min, lang) { var h = Math.floor(min / 60), m = min % 60; return h ? h + " h" + (m ? " " + m + " min" : "") : m + (lang === "de" ? " Min." : " min"); }
  var files = {};
  function json(attr, fb) {
    var host = document.querySelector("[data-pz-app]"), url = (host && host.getAttribute(attr)) || fb;
    return files[url] || (files[url] = fetch(url).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).catch(function () { delete files[url]; return { puzzles: [], tracks: [] }; }));
  }

  function collect(training, index) {
    var Z = root.QGZPz, tr = (Z.Store.get("qgz-pz-training", null) || {}).res || {}, pa = Z.Store.get("qgz-pz-path", null) || {};
    var goal = {}, track = {}, out = { items: [], puz: { n: 0, first: 0, retry: 0, goals: {} }, act: Z.Activity.get(), st: Z.Activity.stats(), done: 0 };
    training.puzzles.forEach(function (p) { goal[p.id] = p.goal; var g = out.puz.goals[p.goal] = out.puz.goals[p.goal] || { n: 0, t: 0 }; g.t++; });
    index.puzzles.forEach(function (p) { track[p.id] = p.track; });
    Object.keys(tr).forEach(function (id) {
      var r = tr[id];
      if (!r.n) return;
      out.done++;
      if (r.at) out.items.push({ at: r.t0 || r.at, area: "g:" + (goal[id] || r.g) });
      if (r.f > 0 || r.v > 0) { out.puz.n++; if (out.puz.goals[goal[id]]) out.puz.goals[goal[id]].n++; }
      if ((r.qf != null ? r.qf : r.f) >= .99) out.puz.first++;
      if (r.ql != null ? r.ql < 1 : r.v < .99) out.puz.retry++;
    });
    out.done += Object.keys(pa.done || {}).length;
    Object.keys(pa.stats || {}).forEach(function (id) { var s = pa.stats[id]; if (pa.done && pa.done[id] && (s.t0 || s.last)) out.items.push({ at: s.t0 || s.last, area: "t:" + track[id] }); });
    return out;
  }
  function yearOf(d, y, parse) {
    var o = { min: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], days: 0, n: 0, areas: {} };
    Object.keys(d.act.m).forEach(function (k) {
      if (+k.slice(0, 4) !== y) return;
      var n = Object.keys(parse(d.act.m[k])).length;
      if (n) { o.days++; o.min[+k.slice(5, 7) - 1] += n; }
    });
    d.items.forEach(function (x) { if (new Date(x.at).getFullYear() === y) { o.n++; o.areas[x.area] = (o.areas[x.area] || 0) + 1; } });
    o.total = o.min.reduce(function (a, b) { return a + b; }, 0);
    return o;
  }

  function open(platform) {
    var Z = root.QGZPz, lang = platform.lang, t = T[lang] || T.en, E = Z.esc;
    var dlg = Z.dialog({ title: t.title, cls: "pzx-dlg--stats", lang: lang, html: '<p class="pzx-loading" role="status">' + E(platform.t.loading) + "</p>" });
    Promise.all([json("data-pz-training", "/data/training-puzzles.json"), json("data-pz-index", "/data/puzzles-index.json")]).then(function (r) {
      var d = collect(r[0], r[1]), names = {}, now = new Date().getFullYear(), years = {}, st = d.st;
      (r[1].tracks || []).forEach(function (x) { names["t:" + x.id] = root.QGZPuzzle.text(x.title, lang).split(/[:,]/)[0]; });
      Object.keys(t.missions).forEach(function (g) { names["g:" + g] = t.puzzles + ", " + t.missions[g]; });
      years[now] = 1;
      d.items.forEach(function (x) { years[new Date(x.at).getFullYear()] = 1; });
      Object.keys(d.act.m).forEach(function (k) { years[+k.slice(0, 4)] = 1; });
      var ys = Object.keys(years).map(Number).sort(), y = now;
      var stat = function (l, v, s) { return '<div class="pzl-stat"><span class="pzl-stat__l">' + E(l) + '</span><strong class="pzl-stat__v">' + E(v) + "</strong>" + (s ? '<span class="pzl-stat__s">' + E(s) + "</span>" : "") + "</div>"; };
      var html = '<div class="pzl-stats">' + stat(t.time, time(st.minutes, lang), st.week ? fmt(t.week, { t: time(st.week, lang) }) : "") + stat(t.ex, String(d.done), t.exSub) + stat(t.days, String(st.days)) + stat(t.avg, st.sessions ? fmt(t.min, { n: st.avg }) : "–") + "</div>" +
        "<h3>" + E(t.puzzles) + '</h3><div class="pzl-stats pzl-stats--3">' + stat(t.solved, String(d.puz.n)) + stat(t.first, String(d.puz.first)) + stat(t.retry, String(d.puz.retry)) + "</div>" +
        '<div class="pzx-goals">' + Object.keys(t.missions).map(function (g) {
          var x = d.puz.goals[g] || { n: 0, t: 0 };
          return '<div><span>' + E(t.missions[g]) + '</span><span class="pzl-bar" aria-hidden="true"><span style="width:' + (x.t ? 100 * x.n / x.t : 0) + '%"></span></span><span>' + E(fmt(t.of, x)) + "</span></div>";
        }).join("") + "</div>" +
        '<section class="pzx-year" data-year></section><p><button type="button" class="pzx-linkbtn" data-skills>' + E(t.skills) + "</button></p>";
      dlg.body.innerHTML = html;
      dlg.body.querySelector("[data-skills]").addEventListener("click", function () { dlg.close(); platform.show("path", { skills: true }); });
      var draw = function (focus) {
        var o = yearOf(d, y, Z.Activity.parse), max = Math.max.apply(null, o.min.concat(1)), i = ys.indexOf(y), txt = [];
        if (o.days) txt.push(fmt(t.y1, { d: o.days === 1 ? t.day : fmt(t.daysN, { n: o.days }), t: time(o.total, lang) }));
        if (o.n) txt.push(o.n === 1 ? t.y21 : fmt(t.y2, { n: o.n }));
        if (o.min.filter(Boolean).length > 1) txt.push(fmt(t.y3, { m: t.long[o.min.indexOf(max)] }));
        var a = Object.keys(o.areas).filter(function (k) { return names[k]; }).sort(function (p, q) { return o.areas[q] - o.areas[p]; })[0];
        if (a && o.n >= 5) txt.push(fmt(t.y4, { a: names[a] }));
        var box = dlg.body.querySelector("[data-year]");
        box.innerHTML = '<div class="pzx-year__h"><h3>' + E(fmt(t.year, { y: y })) + "</h3>" +
          (ys.length > 1 ? '<button type="button" class="pzx-iconbtn" data-y="-1" aria-label="' + E(t.prevY) + '"' + (i ? "" : " disabled") + '>‹</button><button type="button" class="pzx-iconbtn" data-y="1" aria-label="' + E(t.nextY) + '"' + (i < ys.length - 1 ? "" : " disabled") + ">›</button>" : "") + "</div>" +
          "<p>" + E(txt.length ? txt.join(" ") : fmt(t.y0, { y: y })) + "</p>" +
          (o.total ? '<div class="pzx-months" role="img" aria-label="' + E(t.chart + ": " + o.min.map(function (m, k) { return m ? t.long[k] + " " + time(m, lang) : ""; }).filter(Boolean).join(", ")) + '">' + o.min.map(function (m, k) {
            return '<span title="' + E(t.long[k] + ": " + time(m, lang)) + '"><i style="height:' + (m ? Math.max(4, Math.round(100 * m / max)) : 0) + '%"></i><b>' + E(t.months[k]) + "</b></span>";
          }).join("") + "</div>" : "") + (y === 2026 ? '<p class="pzx-dlg__small">' + E(t.since) + "</p>" : "");
        [].forEach.call(box.querySelectorAll("[data-y]"), function (b) { b.addEventListener("click", function () { y = ys[i + +b.dataset.y]; draw(b.dataset.y); }); });
        if (focus) { var f = box.querySelector('[data-y="' + focus + '"]:not(:disabled)') || box.querySelector("[data-y]:not(:disabled)"); if (f) f.focus(); }
      };
      draw();
    });
  }
  root.QGZStats = { open: open, UI: T };
})(window);
