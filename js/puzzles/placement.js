/* QGZ Chess Puzzles · Chess Skills Assessment (?mode=assess): finds a starting point in the Learning Path
   for people who already know chess. The same method opens one locked unit ("Take a test to open this
   unit"). Optional, with or without an account, and it can be paused.

   METHOD (tried out with simulated learners: tools/assessment/simulate.js)
   Every category is assessed on its own, and in it every unit: knowing one unit well says something about the
   others, but not everything (someone may know all openings except the Sicilian). So the model has a general
   ability in the category and, for each unit, how far the person is above or below it there (standard
   deviation 1). Difficulty of an exercise = 1.1 x (level - 1), levels 1 Easy .. 4 Extra Hard, + 0.6 x place of
   the unit in the category (0 first .. 1 last). The chance of a right answer rises with ability - difficulty; it
   never falls under the chance of guessing (1 / number of answers, 5% for a move) and never reaches 100% (slips).
   - After each answer all probabilities are worked out again from ALL answers so far.
   - A unit counts as known when its Medium exercises would be solved in about 7 of 10 cases, and some Hard ones.
   - Next exercise: from the unit whose result matters most now (uncertain, and the units before it probably
     known), at the level that tells most: harder after right answers, easier after wrong ones. It also
     changes the kind of thinking, and prefers exercises not solved or asked before.
   - Starting point = the first unit not known with a probability of 60% (72% when an answer in it was wrong);
     every unit before it has been asked. It goes at most one unit beyond the last
     unit with a right answer, and needs two right answers, one of them Medium or harder.
   - One answer alone never makes a gap or an open unit: a unit with a single wrong answer is asked again when the
     rest looks well known.
   - Later units shown to be known (70%, with a right answer in that very unit) are opened as well.
   - End of a category: from 6 exercises on when the unit to start with is clearly not known yet (or all are
     known), from 5 on when it is the first unit and the general ability is low, at the latest after 12.
   - Test for one unit: exercises from the (up to) three units right before it, at least two from the last one.
     Passed when each of them is known with 55% and the last one with 65%; from 4 exercises on, 8 at most.

   RESULT IN PERCENT (Model.score), one for each category, apart from the Skills and from the starting point
   The share of the whole category that the person would solve today by knowing (guessing does not count): the
   average over all units and the four levels, each counting the same. Roughly, Easy / Medium / Hard / Extra
   Hard solved: 25% = 67 / 26 / 6 / 1 of 100, 50% = 93 / 70 / 30 / 7, 75% = 99 / 94 / 74 / 33. It follows from the same probabilities as above, that is from
   - right and wrong answers; - their difficulty (a right Hard answer raises it more, a wrong Easy one lowers it more);
   - how well they fit together (a right Hard answer beside wrong Easy ones counts partly as luck, a wrong Easy one
     beside right Hard ones partly as a slip); - which units were asked (the others are estimated from the general
     ability, which widens the range).
   No right answer at all = 0%, a rule: nothing was shown (the estimate itself would be about 6%). 100% is never reached
   with 5 to 12 exercises, and a shorter test stays more careful: everything right gives about 92% in Endgames (6 units,
   fewer exercises) and 95 to 97% elsewhere. The range holds the true value in about
   8 of 10 simulated cases. Overall level = the average of the categories tested, cut
   at 25, 50 and 75 (a convention; about 4 of 5 simulated learners get the level that is right for them, the others the next one). It is no Elo:
   that would need the results of players with a known rating (see PUZZLES.md).

   WHAT IS SAVED, each apart:
   qgz-pz-assess  { res: {category: result}, run, urun: tests being done, ended: [..], asked: {category: [ids]},
                    hist: [{ at, res: {category: result} }] }   the last 10 tests, a result for each category done in them
   qgz-pz-path    un (units opened), place (starting point chosen), onb (onboarding). Units are opened only when the person
   uses the result, or passes the test for a unit. Exercises solved, results, Skills and training time are
   never touched. */
(function (root) {
  "use strict";
  var KEY = "qgz-pz-path", OWN = "qgz-pz-assess", ORDER = ["principles", "tactics", "endgames", "openings"];
  var UI = {
    en: {
      h: "Find your starting point", lead: "For players who already know the rules. A few exercises show what you know in each category and where you can start in the Learning Path.",
      p1: "5 to 12 exercises for each category. They get harder or easier with your answers.", p2: "Take your time. You can pause and go on later.", p3: "There are no hints and no solutions during the test. Not knowing something is fine.", p4: "The test does not change your progress, your Skills or your statistics.",
      which: "What would you like to have assessed?", start: "Start", back: "Back to the Learning Path", toTest: "Back to the assessment", loading: "Loading…", error: "The exercises could not be loaded.",
      goOn: "Continue the test", again: "Start again", paused: "Your test is paused: {c}, exercise {n}.", pastH: "Your past results", pastD: "Small differences between two tests are normal. Your last ten tests are kept.", pastAll: "Latest result in each category", pastOf: "Result of {d}", seeNow: "See the result so far",
      q: "Exercise {n}", max: "5 to 12 exercises", max1: "4 to 8 exercises", pause: "Pause",
      uh: "Test for unit {n}: {u}", ulead: "Show that you know what this unit builds on, and it opens at once.", up1: "4 to 8 exercises from the units right before it. If you pass, the units before it open too.",
      resH: "Assessment results", overall: "Overall level", elo: "Estimated Elo", none: "Not available", levels: ["Beginner", "Elementary", "Intermediate", "Advanced"], ex: ["{n} exercise", "{n} exercises"], cats: ["{n} category", "{n} categories"],
      profile: "Competency profile", how: "What the percentages mean", unit: "Unit {n} · {u}", noPc: "no percentage",
      howP: ["The percentage estimates how much of a category you would solve today, from easy to extra hard. It takes into account which answers were right, how difficult the exercises were, how well your answers fit together and how many topics were tested.", "It is a first assessment, not a grade, and separate from your Skills and your progress. A short test is not exact: open a category to see the likely range. Small differences between categories mean little.", "The overall level is the average of the categories tested: Elementary from 25%, Intermediate from 50%, Advanced from 75%.", "An Elo estimate is not available yet: it needs test results from players with a known rating."],
      good: "Shown", mix: "Partly shown", mixD: "Some answers were right, others not.", train: "To strengthen", basis: "Based on", basisD: "{q} from {a} of {n} topics", range: "Likely range", rangeD: "{a} to {b}%", open: "Your answers were mixed, so the suggested unit is a careful choice.",
      same: "You solved what was asked in unit {n}, but that is not enough to skip it.", sameEnd: "You solved what was asked in unit {n} too. It is the last unit of this category, so the path goes on there.", before: "If you apply the path, the units before unit {n} open too. They are not marked as done.", also: "These later units open too, because your answers there were strong enough: {x}.", weakBefore: "Still worth repeating before unit {n}: {x}. Your answers as a whole were strong enough to go on.", zero: "There was no right answer in this category yet, so it shows 0%.",
      old: "This result is from before the percentages were introduced. Take the assessment again to see them.",
      lv: ["A good base comes first", "Solid with easy exercises", "Solid up to Medium", "Solid up to Hard", "Solid up to Extra Hard"],
      use: "Apply personalised learning path", used: "In use since {d}", beg: "Start from the beginning", begTxt: "Whatever you choose, all units open now stay open.", all: "To the Learning Path", redo: "Take it again", retake: "Retake assessment", beginner: "If some rules are still new to you, begin with Chess Fundamentals.", fund: "Open Chess Fundamentals",
      passH: "Unit opened", pass: "You know what this unit builds on. Unit {n}, {u}, is open, and so are the units before it. They are not marked as done.", go: "Go to this unit", failH: "Not yet", fail: "The earlier units will help you with this one. Nothing has changed in your progress, and you can try again with other exercises.", failAt: "Go on with unit {n}: {u}",
      onH: "How would you like to begin?", onLead: "Your account is ready. You can change your mind at any time.", oNew: "I'm completely new to chess", oNewD: "Learn the rules step by step in Chess Fundamentals.", oTest: "Assess my chess skills", oTestD: "A few exercises find the right starting point in each category.",
      oStart: "Start from the beginning", oStartD: "Open the Learning Path at the first unit.", oLater: "Decide later", oLaterD: "You will find everything in the Learning Path and in your account."
    },
    de: {
      h: "Finde deinen Startpunkt", lead: "Für alle, die die Regeln schon kennen. Ein paar Aufgaben zeigen, was du in jeder Kategorie kannst und wo du im Lernpfad einsteigen kannst.",
      p1: "5 bis 12 Aufgaben pro Kategorie. Mit deinen Antworten werden sie schwerer oder leichter.", p2: "Nimm dir Zeit. Du kannst eine Pause machen und später weitermachen.", p3: "Während des Tests gibt es keine Tipps und keine Lösungen. Etwas nicht zu wissen, ist in Ordnung.", p4: "Der Test verändert weder deinen Fortschritt noch deine Fähigkeiten oder Statistiken.",
      which: "Was möchtest du einschätzen lassen?", start: "Loslegen", back: "Zurück zum Lernpfad", toTest: "Zurück zum Test", loading: "Wird geladen…", error: "Die Aufgaben konnten nicht geladen werden.",
      goOn: "Test fortsetzen", again: "Neu beginnen", paused: "Dein Test ist unterbrochen: {c}, Aufgabe {n}.", pastH: "Deine bisherigen Ergebnisse", pastD: "Kleine Unterschiede zwischen zwei Tests sind normal. Deine letzten zehn Tests bleiben gespeichert.", pastAll: "Neustes Ergebnis jeder Kategorie", pastOf: "Ergebnis vom {d}", seeNow: "Bisheriges Ergebnis ansehen",
      q: "Aufgabe {n}", max: "5 bis 12 Aufgaben", max1: "4 bis 8 Aufgaben", pause: "Pause",
      uh: "Test für Einheit {n}: {u}", ulead: "Zeig, dass du kennst, worauf diese Einheit aufbaut, und sie öffnet sich sofort.", up1: "4 bis 8 Aufgaben aus den Einheiten direkt davor. Wenn du bestehst, öffnen sich auch die Einheiten davor.",
      resH: "Testergebnis", overall: "Gesamtniveau", elo: "Geschätzte Elo", none: "Nicht verfügbar", levels: ["Einstieg", "Grundstufe", "Mittelstufe", "Fortgeschritten"], ex: ["{n} Aufgabe", "{n} Aufgaben"], cats: ["{n} Kategorie", "{n} Kategorien"],
      profile: "Kompetenzprofil", how: "Was die Prozentwerte bedeuten", unit: "Einheit {n} · {u}", noPc: "kein Prozentwert",
      howP: ["Der Prozentwert schätzt, wie viel einer Kategorie du heute lösen würdest, von leicht bis extra schwer. Er berücksichtigt, welche Antworten richtig waren, wie schwierig die Aufgaben waren, wie gut deine Antworten zusammenpassen und wie viele Themen geprüft wurden.", "Er ist eine erste Einschätzung, keine Note, und unabhängig von deinen Fähigkeiten im Lernpfad und deinem Fortschritt. Ein kurzer Test ist nicht genau: Öffne eine Kategorie, um die Spanne zu sehen. Kleine Unterschiede zwischen den Kategorien sagen wenig aus.", "Das Gesamtniveau ist der Durchschnitt der geprüften Kategorien: Grundstufe ab 25%, Mittelstufe ab 50%, Fortgeschritten ab 75%.", "Eine Elo-Schätzung ist noch nicht verfügbar: Dafür braucht es Testergebnisse von Spielerinnen und Spielern mit bekannter Wertungszahl."],
      good: "Gezeigt", mix: "Teilweise gezeigt", mixD: "Einige Antworten waren richtig, andere nicht.", train: "Zu festigen", basis: "Grundlage", basisD: "{q} aus {a} von {n} Themen", range: "Spanne", rangeD: "{a} bis {b}%", open: "Deine Antworten waren gemischt, deshalb ist die vorgeschlagene Einheit vorsichtig gewählt.",
      same: "In Einheit {n} hast du alles Gefragte gelöst, aber das reicht noch nicht, um sie zu überspringen.", sameEnd: "Auch in Einheit {n} hast du alles Gefragte gelöst. Sie ist die letzte dieser Kategorie, deshalb geht der Lernpfad dort weiter.", before: "Wenn du den Lernpfad verwendest, öffnen sich auch die Einheiten vor Einheit {n}. Sie gelten nicht als erledigt.", also: "Auch diese späteren Einheiten öffnen sich, weil deine Antworten dort gut genug waren: {x}.", weakBefore: "Vor Einheit {n} lohnt sich eine Wiederholung: {x}. Insgesamt waren deine Antworten gut genug, um weiterzugehen.", zero: "In dieser Kategorie war noch keine Antwort richtig, deshalb steht hier 0%.",
      old: "Dieses Ergebnis stammt aus der Zeit vor den Prozentwerten. Wiederhole den Test, um sie zu sehen.",
      lv: ["Zuerst eine gute Grundlage", "Sicher bei leichten Aufgaben", "Sicher bis Mittel", "Sicher bis Schwer", "Sicher bis Extra schwer"],
      use: "Persönlichen Lernpfad verwenden", used: "In Verwendung seit {d}", beg: "Von vorn beginnen", begTxt: "Egal wofür du dich entscheidest: Alle schon geöffneten Einheiten bleiben offen.", all: "Zum Lernpfad", redo: "Noch einmal machen", retake: "Test wiederholen", beginner: "Falls dir einige Regeln noch neu sind, beginne mit den Schachgrundlagen.", fund: "Schachgrundlagen öffnen",
      passH: "Einheit geöffnet", pass: "Du kennst, worauf diese Einheit aufbaut. Einheit {n}, {u}, ist offen, ebenso die Einheiten davor. Sie gelten nicht als erledigt.", go: "Zu dieser Einheit", failH: "Noch nicht", fail: "Die früheren Einheiten helfen dir bei dieser. An deinem Fortschritt hat sich nichts geändert, und du kannst es mit anderen Aufgaben noch einmal versuchen.", failAt: "Weiter mit Einheit {n}: {u}",
      onH: "Wie möchtest du beginnen?", onLead: "Dein Konto ist bereit. Du kannst dich jederzeit anders entscheiden.", oNew: "Schach ist ganz neu für mich", oNewD: "Lerne die Regeln Schritt für Schritt in den Schachgrundlagen.", oTest: "Meine Schachkenntnisse einschätzen", oTestD: "Ein paar Aufgaben finden den passenden Startpunkt in jeder Kategorie.",
      oStart: "Von vorn beginnen", oStartD: "Öffne den Lernpfad bei der ersten Einheit.", oLater: "Später entscheiden", oLaterD: "Du findest alles im Lernpfad und in deinem Konto."
    }
  };
  function fmt(s, o) { return s.replace(/\{(\w+)\}/g, function (_, k) { return o[k]; }); }

  /* ---------------- The method itself (no page, no storage) ----------------
     n units; unit = test for this unit only (0 = first). item: { u: unit, lv: 1..4, k: kind, g: chance of guessing }.
     The whole state follows from the answers, so a paused test goes on exactly where it was. */
  var A = 1.6, SLIP = .05, UNIT = .6, LEVEL = 1.1, OWNSD = 1, MAX = 12, MAX1 = 8, TH = [], DL = [], DW = [];
  (function () {
    for (var x = -2.4; x <= 7.21; x += .4) TH.push(x);
    for (var d = -2.4; d <= 2.41; d += .4) { DL.push(d); DW.push(Math.exp(-d * d / (2 * OWNSD * OWNSD))); }
    var s = DW.reduce(function (a, b) { return a + b; }, 0); DW = DW.map(function (w) { return w / s; });
  })();
  function diff(u, lv, n) { return UNIT * u / Math.max(1, n - 1) + LEVEL * (lv - 1); }
  function chance(th, it, n) { return it.g + (1 - SLIP - it.g) / (1 + Math.exp(-A * (th - diff(it.u, it.lv, n)))); }
  /* share of the exercises of unit u, the four levels counting the same, that somebody with this ability solves by knowing */
  function share(th, u, n) { return [1, 2, 3, 4].reduce(function (s, lv) { return s + 1 / (1 + Math.exp(-A * (th - diff(u, lv, n)))); }, 0) / 4; }
  /* ability needed in unit u for it to count as known */
  function need(u, n) { return diff(u, 2.15, n) + .5; }
  function Model(n, unit) {
    this.n = n; this.unit = unit == null ? null : unit; this.log = [];
    var m = this.unit == null ? 1.6 : 1.9, sd = 1.5;
    this.prior = TH.map(function (x) { return Math.exp(-(x - m) * (x - m) / (2 * sd * sd)); });
    this.L = [];                                             // per unit: likelihood of its answers for ability x deviation
    for (var u = 0; u < n; u++) this.L.push(TH.map(function () { return DL.map(function () { return 1; }); }));
    this.sum();
  }
  Model.prototype.sum = function () {
    var self = this, n = this.n;
    var W = this.L.map(function (L) { return L.map(function (row) { return row.reduce(function (a, l, d) { return a + l * DW[d]; }, 0); }); });
    var p = TH.map(function (_, i) { return self.prior[i] * W.reduce(function (a, w) { return a * w[i]; }, 1); }), s = p.reduce(function (a, b) { return a + b; }, 0);
    p = p.map(function (x) { return x / s; });
    this.post = p;
    this.mean = p.reduce(function (a, x, i) { return a + x * TH[i]; }, 0);
    this.at = []; this.known = [];
    for (var u = 0; u < n; u++) {
      var k = 0, m = 0, nd = need(u, n);
      p.forEach(function (x, i) { DL.forEach(function (d, j) { var w = x * self.L[u][i][j] * DW[j] / W[u][i], a = TH[i] + d; m += w * a; k += w / (1 + Math.exp(-6 * (a - nd))); }); });
      this.known.push(k); this.at.push(m);                   // probability that the unit is known, ability expected in it
    }
  };
  Model.prototype.answer = function (it, ok) {
    var n = this.n;
    this.log.push({ u: it.u, lv: it.lv, k: it.k, g: it.g, ok: !!ok });
    this.L[it.u] = this.L[it.u].map(function (row, i) { return row.map(function (l, j) { var c = chance(TH[i] + DL[j], it, n); return l * (ok ? c : 1 - c); }); });
    this.sum();
  };
  Model.prototype.count = function (u, ok) { return this.log.filter(function (x) { return x.u === u && (ok == null || x.ok === ok); }).length; };
  Model.prototype.enough = function () { var r = this.log.filter(function (x) { return x.ok; }); return r.length > 1 && r.some(function (x) { return x.lv > 1; }); };
  Model.prototype.start = function () {
    var s = 0, last = -1;
    this.log.forEach(function (x) { if (x.ok) last = Math.max(last, x.u); });
    if (!this.enough()) return 0;
    while (s < this.n - 1 && s <= last && this.count(s) && this.known[s] >= (this.count(s, false) ? .72 : .6)) s++;
    return s;
  };
  /* later units shown to be known */
  Model.prototype.extra = function () {
    var out = [], s = this.start();
    if (this.enough()) for (var u = s + 1; u < this.n; u++) if (this.known[u] >= .7 && this.count(u, true)) out.push(u);
    return out;
  };
  /* one wrong answer in a unit, while the person seems able: not settled yet */
  Model.prototype.open = function (u) { return this.count(u) === 1 && this.count(u, false) === 1 && this.mean > need(u, this.n) - .4; };
  Model.prototype.sure = function () { var s = this.start(); return this.known.slice(0, s).every(function (k) { return k >= .65; }) && (s === this.n - 1 || (this.count(s) && this.known[s] <= .4)); };
  Model.prototype.end = function () {
    var k = this.log.length, s;
    if (this.unit != null) return k >= MAX1 || (k >= 4 && (this.passed() || this.lost()));
    s = this.start();
    if (k >= MAX) return true;
    if (this.open(s)) return false;
    return (k >= 6 && this.sure()) || (k >= 5 && s === 0 && this.known[0] <= .25 && this.mean < need(0, this.n));
  };
  Model.prototype.base = function () { var out = []; for (var u = Math.max(0, this.unit - 3); u < this.unit; u++) out.push(u); return out; };
  Model.prototype.passed = function () {
    var self = this, last = this.unit - 1;
    return this.enough() && this.count(last) > 1 && this.count(last, true) > 0 && this.known[last] >= .65 && this.base().every(function (u) { return self.count(u) && self.known[u] >= .55; });
  };
  Model.prototype.lost = function () { var last = this.unit - 1; return (this.count(last) > 1 && this.known[last] <= .2) || this.mean < need(last, this.n) - 1.3; };
  /* the highest level solved that the person would also solve on average in this category (0 = none) */
  Model.prototype.level = function () {
    var self = this, out = 0;
    [1, 2, 3, 4].forEach(function (lv) { if (self.log.some(function (x) { return x.ok && x.lv === lv; }) && self.mean >= diff((self.n - 1) / 2, lv, self.n) + .3) out = lv; });
    return out;
  };
  /* The percentage of the category (see RESULT IN PERCENT above): value, and the range in which it lies in about 8 of
     10 cases. Worked out from the same probabilities as everything else, so from all answers and nothing but them. */
  Model.prototype.score = function () {
    var self = this, n = this.n, some = this.log.some(function (x) { return x.ok; }), v = [], sum = 0, sq = 0;
    TH.forEach(function (th, i) {
      var e = 0, va = 0;
      for (var u = 0; u < n; u++) {
        var a = 0, b = 0, w = 0;
        DL.forEach(function (d, j) { var p = self.L[u][i][j] * DW[j], s = share(th + d, u, n); w += p; a += p * s; b += p * s * s; });
        a /= w; e += a / n; va += (b / w - a * a) / (n * n);
      }
      v.push([e, va]);
    });
    // starts out almost open (standard deviation 2.5 instead of 1.5): the answers decide, not what is usual
    var post = this.post.map(function (p, i) { return p / self.prior[i] * Math.exp(-(TH[i] - 1.8) * (TH[i] - 1.8) / 12.5); }), tot = post.reduce(function (a, b) { return a + b; }, 0);
    post = post.map(function (p) { return p / tot; });
    post.forEach(function (p, i) { sum += p * v[i][0]; });
    post.forEach(function (p, i) { sq += p * (v[i][1] + (v[i][0] - sum) * (v[i][0] - sum)); });
    var r = 1.28 * Math.sqrt(sq), pc = function (x) { return Math.round(1000 * Math.max(0, Math.min(1, x))) / 10; };
    return { p: some ? pc(sum) : 0, lo: some ? pc(sum - r) : 0, hi: pc(sum + r) };
  };
  /* How much the units matter for the next exercise */
  Model.prototype.weights = function () {
    var self = this, reach = 1, only = this.unit != null ? this.base() : null, last = this.log[this.log.length - 1];
    return this.known.map(function (k, u) {
      var c = self.count(u), w;
      if (only) {
        if (only.indexOf(u) < 0) return -9;
        w = k * (1 - k) * 4 + (c ? 0 : 1.2) + (u === self.unit - 1 && c < 2 ? .9 : 0);
      } else { w = 4 * k * (1 - k) * Math.sqrt(reach) + (c ? 0 : .45 * reach) + (self.open(u) ? .8 * reach : 0); reach *= k; }
      return w - .28 * c - (last && last.u === u ? .35 : 0);
    });
  };
  /* How well an exercise fits now: small = good */
  Model.prototype.cost = function (it, w) {
    var th = .75 * this.at[it.u] + .25 * need(it.u, this.n), b = diff(it.u, it.lv, this.n), s = 1 / (1 + Math.exp(-A * (th - b))), c = it.g + (1 - SLIP - it.g) * s, d = A * (1 - SLIP - it.g) * s * (1 - s), info = d * d / (c * (1 - c)), last = this.log[this.log.length - 1];
    return (.55 - info) * 3 - 3 * w[it.u] + this.log.filter(function (x) { return x.k === it.k; }).length * .3 + (last && last.k === it.k ? .3 : 0);
  };

  /* ---------------- Exercises ----------------
     data/assessment.json: the exercises of the Learning Path that are clear enough for a test, with their
     kind of thinking (made by tools/assessment/build.py, which says how they are chosen); good: moves other than
     the solution that are as good and count as right. */
  function items(col, pool, tr, unit) {
    var at = {}, out = [];
    tr.topics.forEach(function (x, i) { at[x.id] = i; });
    col.puzzles.forEach(function (p) {
      if (p.track !== tr.id || !pool.items[p.id] || (unit != null && (at[p.topic] >= unit || at[p.topic] < unit - 3))) return;
      out.push({ id: p.id, p: p, good: (pool.good || {})[p.id] || [], u: at[p.topic], lv: Math.min(p.level, 4), k: pool.items[p.id], g: p.answer.type === "choice" ? 1 / p.answer.options.length : .05 });
    });
    return out;
  }
  function pick(model, list, used, seen, done) {
    var best = null, low = 1e9, w = model.weights();
    list.forEach(function (it) {
      if (used[it.id]) return;
      var c = model.cost(it, w) + (seen[it.id] ? 2.5 : 0) + (done[it.id] ? 2 : 0) + (it.p.final || it.p.checkpoint ? .4 : 0) + Math.random() * .6;
      if (c < low) { low = c; best = it; }
    });
    return best;
  }
  /* The exercise as one step of js/puzzles/steps.js: no title (it can give the answer away) */
  function step(it) {
    var p = it.p, a = p.answer, s = { id: p.id, type: a.type, fen: root.QGZPuzzle.start(p).startFen, task: p.task, turn: "w" };
    if (p.line && p.line.length) s.last = p.line[p.line.length - 1];
    if (a.type === "move") { s.lines = a.lines; s.mate = a.mate; s.good = it.good; }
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
  /* run: the test of the categories being done, urun: the test for one unit, ended: tests that are over (their "at") */
  var mem = null;                                            // when the browser does not let the page save
  function own() { var o = root.QGZPz.Store.get(OWN, null) || mem || {}; o.res = o.res || {}; o.asked = o.asked || {}; o.ended = o.ended || []; return o; }
  function keepOwn(fn) { var S = root.QGZPz.Store, o = own(); fn(o); mem = null; S.set(OWN, o); if (!S.get(OWN, null)) mem = o; return o; }
  function over(o, slot, at) { o.ended = o.ended.filter(function (x) { return x !== at; }).concat(at).slice(-20); if (o[slot] && o[slot].at === at) delete o[slot]; }
  /* The tests of the past, newest first. A test = { at: when it began, res: its categories }; the date shown is when its last
     category was finished. Results that are in no test yet (from before 02.01.2027, or from a device with the old page) are
     put together by day. A result is never in two tests. */
  function when(h) { return Math.max.apply(null, Object.keys(h.res).map(function (k) { return h.res[k].at || 0; })); }
  function plain(r) { var c = Object.assign({}, r); delete c.ans; delete c.use; return c; }
  function tidy(list) {
    var at = {}, had = {};
    list.forEach(function (h) {
      if (!h || !h.res) return;
      var x = at[h.at] = at[h.at] || { at: h.at, res: {} };
      Object.keys(h.res).forEach(function (k) { if (!x.res[k] || (h.res[k].at || 0) > (x.res[k].at || 0)) x.res[k] = h.res[k]; });
    });
    function full(h) { return Object.keys(h.res).length; }
    return Object.keys(at).map(function (k) { return at[k]; }).filter(full).sort(function (x, y) { return when(y) - when(x) || full(y) - full(x); }).filter(function (h) {
      Object.keys(h.res).forEach(function (k) { var id = k + "/" + h.res[k].at; if (had[id]) delete h.res[k]; else had[id] = 1; });
      return full(h);
    }).slice(0, 10);
  }
  function past(o) {
    var list = JSON.parse(JSON.stringify(o.hist || [])), had = {}, day = {};
    list.forEach(function (h) { Object.keys(h.res).forEach(function (k) { had[k + "/" + h.res[k].at] = 1; }); });
    ORDER.forEach(function (k) {
      var r = (o.res || {})[k];
      if (!r || !(r.q > 0) || had[k + "/" + r.at]) return;
      var d = new Date(r.at || 0).toDateString();
      day[d] = day[d] || { res: {} }; day[d].res[k] = plain(r);
    });
    Object.keys(day).forEach(function (d) { day[d].at = when(day[d]); list.push(day[d]); });
    return tidy(list);
  }
  function merge(a, b) {
    if (!a) return b; if (!b) return a;
    var out = JSON.parse(JSON.stringify((b._t || 0) > (a._t || 0) ? b : a)), A = a.res || {}, B = b.res || {};
    out.res = Object.assign({}, A);
    Object.keys(B).forEach(function (k) { if (!A[k] || (B[k].at || 0) > (A[k].at || 0)) out.res[k] = B[k]; else if (B[k].at === A[k].at && (B[k].use || 0) > (A[k].use || 0)) out.res[k] = B[k]; });
    if (a.hist || b.hist) out.hist = tidy(JSON.parse(JSON.stringify((a.hist || []).concat(b.hist || []))));
    out.asked = {};
    [a.asked || {}, b.asked || {}].forEach(function (s) { Object.keys(s).forEach(function (k) { out.asked[k] = (out.asked[k] || []).concat(s[k].filter(function (x) { return (out.asked[k] || []).indexOf(x) < 0; })).slice(-60); }); });
    out.ended = (a.ended || []).concat((b.ended || []).filter(function (x) { return (a.ended || []).indexOf(x) < 0; })).sort(function (x, y) { return x - y; }).slice(-20);
    // a test being done: the one begun last (of the same test: the copy with more answers), unless it is over
    ["run", "urun"].forEach(function (s) {
      var c = [a[s], b[s]].filter(function (r) { return r && out.ended.indexOf(r.at) < 0; }).sort(function (x, y) { return y.at - x.at || y.ans.length - x.ans.length; });
      if (c[0]) out[s] = c[0]; else delete out[s];
    });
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
    var self = this, t = this.t, E = this.E, o = own(), u = this.test, tr = u && this.track(u.track), k = tr ? this.index(tr, u.unit) : -1;
    if (k < 1) this.test = u = null;
    var run = this.valid(u ? o.urun : o.run);
    if (run && u && !(run.unit === k && run.queue[0] === u.track)) run = null;      // the test for another unit gives way
    var has = !u && ORDER.filter(function (x) { return o.res[x] && o.res[x].q > 0 && self.track(x); }), fresh = run && has && has.some(function (x) { return o.res[x].at >= run.at; });
    this.page('<h2 class="pza-title" tabindex="-1">' + E(u ? fmt(t.uh, { n: k + 1, u: this.tx(tr.topics[k].title) }) : t.h) + '</h2><p class="pza-lead">' + E(u ? t.ulead : t.lead) + "</p>" +
      (run ? '<p class="pza-paused" role="status">' + E(fmt(t.paused, { c: this.name(run.queue[run.i]), n: this.mine(run).length + 1 })) + '</p><div class="pza-acts"><button type="button" class="pzl-start" data-goon>' + E(t.goOn) + '</button><button type="button" class="pzl-ghost" data-again>' + E(t.again) + "</button></div>" : "") +
      '<ul class="pza-points">' + [u ? t.up1 : t.p1, t.p2, t.p3, t.p4].map(function (x) { return "<li>" + E(x) + "</li>"; }).join("") + "</ul>" +
      (u || run ? "" : '<fieldset class="pza-pick"><legend>' + E(t.which) + "</legend>" + ORDER.map(function (x) { return '<label><input type="checkbox" value="' + x + '" checked><span>' + E(self.name(x)) + "</span></label>"; }).join("") + "</fieldset>") +
      '<div class="pza-acts">' + (run ? "" : '<button type="button" class="pzl-start" data-start>' + E(t.start) + "</button>") + (fresh ? '<button type="button" class="pzl-ghost" data-last>' + E(t.seeNow) + "</button>" : "") + (has && past(o).length ? '<button type="button" class="pzl-ghost" data-past>' + E(t.pastH) + "</button>" : "") + '<button type="button" class="pzl-ghost" data-path>' + E(t.back) + "</button></div>");
    this.on("[data-start]", function () {
      var q = u ? [u.track] : [].filter.call(self.box.querySelectorAll(".pza-pick input"), function (i) { return i.checked; }).map(function (i) { return i.value; });
      if (q.length) self.go({ at: Date.now(), queue: q, i: 0, unit: u ? k : null, ans: [] });
    });
    this.on("[data-goon]", function () { self.go(run); });
    this.on("[data-again]", function () { keepOwn(function (o) { over(o, u ? "urun" : "run", run.at); }); self.intro(); });
    this.on("[data-last]", function () { self.summary(has); });
    this.on("[data-past]", function () { self.history(); });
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
    if (!this.keep()) return;
    var n = m.log.length, most = r.unit != null ? MAX1 : MAX, pct = Math.round(100 * (r.i + n / most) / r.queue.length), bar = this.box.querySelector("[data-bar]");
    this.box.querySelector("[data-h]").textContent = this.name(this.tr.id) + (r.queue.length > 1 ? " · " + (r.i + 1) + " / " + r.queue.length : "");
    this.box.querySelector("[data-n]").innerHTML = this.E(fmt(t.q, { n: n + 1 })) + "<small>" + this.E(r.unit != null ? t.max1 : t.max) + "</small>";
    bar.innerHTML = r.queue.map(function (_, i) { return "<i><b style=\"width:" + (i < r.i ? 100 : i > r.i ? 0 : Math.round(100 * n / most)) + '%"></b></i>'; }).join("");
    bar.setAttribute("aria-valuenow", pct); bar.setAttribute("aria-label", fmt(t.q, { n: n + 1 }));
    this.player.show(step(it));
    this.top();                                                          // phones: the new board, not the end of the last text
  };
  Assess.prototype.answer = function (ok) {
    var r = this.run, it = this.it, self = this;
    this.model.answer(it, ok); this.used[it.id] = 1;
    r.ans.push({ t: this.tr.id, id: it.id, ok: ok ? 1 : 0 }); delete r.cur;
    if (!this.keep()) return;
    keepOwn(function (o) { var a = o.asked[self.tr.id] || []; o.asked[self.tr.id] = a.filter(function (x) { return x !== it.id; }).concat(it.id).slice(-60); });
    this.ask();
  };
  /* Saves the test. Another tab or device may have gone further with it, or ended it: false, and this page follows. */
  Assess.prototype.keep = function () {
    var r = this.run, slot = r.unit != null ? "urun" : "run", o = own(), x = this.valid(o[slot]);
    if (o.ended.indexOf(r.at) > -1 || (x && x.at > r.at)) { this.intro(); return false; }
    if (x && x.at === r.at && x.ans.length > r.ans.length) { this.run = x; this.category(); return false; }
    keepOwn(function (o) { o[slot] = r; });
    return true;
  };
  /* a category is finished */
  Assess.prototype.close = function () {
    var r = this.run, m = this.model, tr = this.tr, self = this, now = Date.now();
    if (r.unit != null) {
      var ok = m.passed();
      keepOwn(function (o) { over(o, "urun", r.at); });
      if (ok) this.open(tr, r.unit);
      return this.unitEnd(ok, r.unit);
    }
    var good = {}, bad = {}, pc = m.score();
    m.log.forEach(function (x) { (x.ok ? good : bad)[tr.topics[x.u].id] = 1; });
    var s = Math.max(m.start(), through(this.col, tr)), last = r.i + 1 >= r.queue.length;
    keepOwn(function (o) {
      o.hist = past(o);                                       // the result that gives way now stays in its test
      o.res[tr.id] = { at: now, n: s, unit: tr.topics[s].id, lv: m.level(), q: m.log.length, sure: m.sure() ? 1 : 0, more: m.extra().filter(function (u) { return u > s; }).map(function (u) { return tr.topics[u].id; }), good: Object.keys(good).filter(function (x) { return !bad[x]; }), bad: Object.keys(bad),
        mix: Object.keys(bad).filter(function (x) { return good[x]; }), p: pc.p, lo: pc.lo, hi: pc.hi, ans: self.mine(r).map(function (a) { return [a.id, a.ok]; }) };
      var one = { at: r.at, res: {} }; r.queue.slice(0, r.i + 1).forEach(function (id) { if (o.res[id] && o.res[id].at >= r.at) one.res[id] = plain(o.res[id]); }); o.hist = tidy(o.hist.concat(one));
      if (last) over(o, "run", r.at); else { r.i++; o.run = r; }
    });
    if (!last) return this.category();
    this.fill(r);
    this.summary(r.queue);
  };
  /* categories of this test finished before there were percentages (26.12.2026): worked out from their answers, still in the test */
  Assess.prototype.fill = function (r) {
    var self = this;
    keepOwn(function (o) {
      r.queue.forEach(function (id) {
        var x = o.res[id], tr = self.track(id), m = new Model(tr.topics.length), by = {}, mine = r.ans.filter(function (a) { return a.t === id; });
        if (!x || pct(x) || !(x.at >= r.at) || mine.length !== x.q) return;
        items(self.col, self.pool, tr).forEach(function (it) { by[it.id] = it; });
        if (!mine.every(function (a) { return by[a.id]; })) return;
        mine.forEach(function (a) { m.answer(by[a.id], a.ok); });
        var s = m.score(), ids = function (ok) { return m.log.filter(function (l) { return l.ok === ok; }).map(function (l) { return tr.topics[l.u].id; }); };
        x.p = s.p; x.lo = s.lo; x.hi = s.hi; x.mix = x.bad.filter(function (u) { return ids(true).indexOf(u) > -1; }); x.ans = mine.map(function (a) { return [a.id, a.ok]; });
        (o.hist || []).forEach(function (h) { if (h.res[id] && h.res[id].at === x.at) h.res[id] = plain(x); });
      });
    });
  };
  /* opens the units up to number s (from 0) and those in more; with start: s is the starting point from now on */
  Assess.prototype.open = function (tr, s, more, start) {
    var now = Date.now();
    change(this.P, function (st) {
      st.un = st.un || {}; st.place = st.place || {};
      tr.topics.forEach(function (x, i) { if ((i <= s || (more || []).indexOf(x.id) > -1) && !st.un[tr.id + "/" + x.id]) st.un[tr.id + "/" + x.id] = now; });
      if (start) st.place[tr.id] = { at: now, n: s, unit: tr.topics[s].id };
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

  Assess.prototype.day = function (at) { return new Date(at).toLocaleDateString(this.lang === "de" ? "de-CH" : "en-GB", { day: "numeric", month: "long", year: "numeric" }); };
  Assess.prototype.level = function (rs) { return rs.every(pct) ? this.t.levels[Math.min(3, Math.floor(rs.reduce(function (a, r) { return a + r.p; }, 0) / rs.length / 25))] : ""; };
  /* The list of past tests. A test whose results are all still the latest ones opens as the result in use (with "Apply ..."),
     an older one only to look at. When the latest results come from several tests, they stand together in the first line. */
  Assess.prototype.history = function () {
    var self = this, t = this.t, E = this.E, o = own(), list = past(o).map(function (h) { return { at: when(h), res: h.res }; });
    var now = ORDER.filter(function (k) { return o.res[k] && o.res[k].q > 0; });
    function live(x) { return Object.keys(x.res).every(function (k) { return o.res[k] && o.res[k].at === x.res[k].at; }); }
    if (!list.length) return this.intro();
    if (now.length > Object.keys(list[0].res).length) { var all = { all: 1, res: {} }; now.forEach(function (k) { all.res[k] = o.res[k]; }); list.unshift(all); }
    this.page('<header class="pza-head"><button type="button" class="pza-back" data-intro aria-label="' + E(t.toTest) + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14.5 6-6 6 6 6"/></svg></button><h2 class="pza-title" tabindex="-1">' + E(t.pastH) + '</h2></header><p class="pza-past__d">' + E(t.pastD) + '</p><ul class="pza-past">' +
      list.map(function (x, i) {
        var ids = ORDER.filter(function (k) { return x.res[k]; });
        return '<li><button type="button" data-open="' + i + '"><span class="pza-past__t">' + E(x.all ? t.pastAll : self.day(x.at)) + '</span><span class="pza-past__l">' + E(self.level(ids.map(function (k) { return x.res[k]; }))) + '</span><svg class="pza-cat__v" viewBox="0 0 24 24" aria-hidden="true"><path d="m9.5 6 6 6-6 6"/></svg><span class="pza-past__c">' +
          ids.map(function (k) { var r = x.res[k]; return "<span>" + E(self.name(k)) + " <b>" + (pct(r) ? Math.round(r.p) + "%" : "–") + "</b></span>"; }).join("") + "</span></button></li>";
      }).join("") + "</ul>", " pza--res");
    this.on("[data-intro]", function () { self.intro(); });
    this.on("[data-open]", function (b) { var x = list[+b.dataset.open]; self.summary(Object.keys(x.res), live(x) ? null : x, true); });
    this.top();
  };

  /* results from before 26.12.2026 have no percentage: shown as they are, nothing is made up */
  function pct(r) { return [r.p, r.lo, r.hi].every(function (x) { return typeof x === "number"; }); }
  /* old: a test of the past, only to look at; list: opened from the list, the arrow goes back there */
  Assess.prototype.summary = function (ids, old, list) {
    var self = this, t = this.t, E = this.E, o = old || own(), more = !list && past(own()).length > 1;
    ids = ORDER.filter(function (x) { return ids.indexOf(x) > -1 && o.res[x] && o.res[x].q > 0; });
    if (!ids.length) return this.intro();
    var R = ids.map(function (id) { var tr = self.track(id), r = o.res[id], k = self.index(tr, r.unit); return { id: id, tr: tr, r: r, s: k < 0 ? 0 : k }; });
    var ahead = R.some(function (x) { return x.s > 0 || (x.r.more || []).length; }), used = !old && R.every(function (x) { return x.r.use; }), weak = !old && R.every(function (x) { return x.s === 0 && x.r.lv < 2; });
    function names(tr, list) { return tr.topics.filter(function (x) { return (list || []).indexOf(x.id) > -1; }).map(function (x) { return self.tx(x.title); }).join(" · "); }
    function count(a, n) { return fmt(a[n === 1 ? 0 : 1], { n: n }); }
    function row(k, v, more) { return v ? "<div><dt>" + E(k) + "</dt><dd>" + E(v) + (more ? "<small>" + E(more) + "</small>" : "") + "</dd></div>" : ""; }
    var date = used && new Date(Math.max.apply(null, R.map(function (x) { return x.r.use; }))).toLocaleDateString(this.lang === "de" ? "de-CH" : "en-GB");
    var known = R.every(function (x) { return pct(x.r); });
    function cat(x, i) {
      var r = x.r, has = pct(r), n = x.s + 1, mix = r.mix || [], bad = (r.bad || []).filter(function (u) { return mix.indexOf(u) < 0; }), asked = (r.good || []).concat(r.bad || []), weak = bad.filter(function (u) { return self.index(x.tr, u) < x.s; }), here = x.tr.topics[x.s].id;
      var notes = [(r.good || []).indexOf(here) > -1 ? fmt(n === x.tr.topics.length ? t.sameEnd : t.same, { n: n }) : "", x.s && !old ? fmt(t.before, { n: n }) : "", weak.length ? fmt(t.weakBefore, { n: n, x: names(x.tr, weak) }) : "", has && !r.p ? t.zero : "", !old && (r.more || []).length ? fmt(t.also, { x: names(x.tr, r.more) }) : "", has ? "" : t.lv[r.lv] ? t.lv[r.lv] + "." + (old ? "" : " " + t.old) : old ? "" : t.old].filter(Boolean);
      return '<li class="pza-cat"><h4><button type="button" aria-expanded="false" aria-controls="pza-d' + i + '" data-cat>' +
        '<span class="pza-cat__n">' + E(self.name(x.id)) + '</span><span class="pza-cat__p"' + (has ? ">" + Math.round(r.p) + "%" : '><span aria-hidden="true">–</span><span class="visually-hidden">' + E(t.noPc) + "</span>") + "</span>" +
        '<span class="pza-cat__bar" aria-hidden="true"><i style="width:' + (has ? r.p : 0) + '%"></i></span>' +
        '<span class="pza-cat__u">' + E(fmt(t.unit, { n: n, u: self.tx(x.tr.topics[x.s].title) })) + '</span><svg class="pza-cat__v" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9.5 6 6 6-6"/></svg></button></h4>' +
        '<div class="pza-cat__d" id="pza-d' + i + '" hidden><dl>' + row(t.good, names(x.tr, r.good)) + row(t.mix, names(x.tr, mix), t.mixD) + row(t.train, names(x.tr, bad)) +
        row(t.basis, fmt(t.basisD, { q: count(t.ex, r.q), a: asked.length, n: x.tr.topics.length })) + (has ? row(t.range, fmt(t.rangeD, { a: Math.round(r.lo), b: Math.round(r.hi) }), r.sure ? "" : t.open) : "") + "</dl>" + notes.map(function (s) { return "<p>" + E(s) + "</p>"; }).join("") + "</div></li>";
    }
    this.page('<header class="pza-head"><button type="button" class="pza-back" ' + (list ? "data-past" : "data-path") + ' aria-label="' + E(list ? t.pastH : t.back) + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14.5 6-6 6 6 6"/></svg></button><h2 class="pza-title" tabindex="-1">' + E(old ? fmt(t.pastOf, { d: this.day(old.at) }) : t.resH) + "</h2></header>" +
      '<section class="pza-over"><dl><div><dt>' + E(t.overall) + '</dt><dd class="' + (known ? "pza-over__lv" : "pza-over__no") + '">' + E(this.level(R.map(function (x) { return x.r; })) || t.none) + "</dd></div><div><dt>" + E(t.elo) + '</dt><dd class="pza-over__no">' + E(t.none) + "</dd></div></dl>" +
      "<p>" + E(count(t.ex, R.reduce(function (a, x) { return a + x.r.q; }, 0)) + " · " + count(t.cats, R.length) + (used ? " · " + fmt(t.used, { d: date }) : "")) + "</p></section>" +
      '<section class="pza-prof"><div class="pza-prof__h"><h3>' + E(t.profile) + '</h3><button type="button" class="pza-info" aria-expanded="false" aria-controls="pza-how" aria-label="' + E(t.how) + '" data-how><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.6v.1"/></svg></button></div>' +
      '<div class="pza-how" id="pza-how" hidden>' + t.howP.concat(old || used || !ahead ? [] : t.begTxt).map(function (s) { return "<p>" + E(s) + "</p>"; }).join("") + "</div>" +
      '<ul class="pza-res">' + R.map(cat).join("") + "</ul></section>" +
      (weak ? '<p class="pza-weak">' + E(t.beginner) + ' <button type="button" class="pzx-linkbtn" data-fund>' + E(t.fund) + "</button></p>" : "") +
      (old ? "" : '<div class="pza-final">' + (used ? '<button type="button" class="pzl-start" data-path>' + E(t.all) + "</button>" : ahead ? '<button type="button" class="pzl-start" data-use>' + E(t.use) + "</button>" : '<button type="button" class="pzl-start" data-beg>' + E(t.beg) + "</button>") +
      (used || ahead ? '<button type="button" class="pza-text" data-beg>' + E(t.beg) + "</button>" : "") + '<button type="button" class="pza-text" data-redo>' + E(t.retake) + "</button>" + (more ? '<button type="button" class="pza-text" data-past>' + E(t.pastH) + "</button>" : "") + "</div>"), " pza--res");
    this.on("[data-past]", function () { self.history(); });
    this.on("[data-cat], [data-how]", function (b) { var open = b.getAttribute("aria-expanded") !== "true"; b.setAttribute("aria-expanded", open); document.getElementById(b.getAttribute("aria-controls")).hidden = !open; });
    this.on("[data-use]", function () {
      R.forEach(function (x) { self.open(x.tr, x.s, x.r.more, true); });
      keepOwn(function (o) { R.forEach(function (x) { o.res[x.id].use = Date.now(); }); });
      self.P.show("path", { unit: [R[0].id, R[0].tr.topics[R[0].s].id] });
    });
    this.on("[data-beg]", function () {
      // a starting point chosen before gives way; units opened stay open
      change(self.P, function (st) { R.forEach(function (x) { if (st.place && st.place[x.id]) st.place[x.id] = { at: Date.now(), n: 0, unit: x.tr.topics[0].id }; }); });
      self.P.show("path", { unit: [R[0].id, R[0].tr.topics[0].id] });
    });
    this.on("[data-redo]", function () { self.begin(null); });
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
    KEY: OWN, UI: UI, Model: Model, items: items, pick: pick, step: step, merge: merge, past: past, diff: diff, need: need, onboarding: onboarding,
    mount: function (box, ctx) {
      var a = new Assess(box, ctx);
      return { el: box, begin: function (x) { a.begin(x); }, busy: function () { return true; } };
    }
  };
})(typeof window !== "undefined" ? window : globalThis);
