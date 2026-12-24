/* QGZ Chess Puzzles · Learning Path.
   The approved QGZ teaching exercises (data/puzzles.json, unchanged) shown as
   a map of units: one unit per topic of a path (Principles and Plans,
   Openings, Tactics, Endgames), in the original order. The exercises run
   in the original player (js/puzzles/app.js, platform "path"), so questions,
   hints, explanations and the way an exercise is solved stay exactly the same.

   Levels: All (every exercise, topic by topic, easier ones first),
   Easy/Medium = level 1, Medium = 2, Hard = 3, Extra Hard = 4.

   Each unit ends with a short checkpoint (exercises marked "checkpoint": new
   positions on the same topic). Review & Practice brings back the exercises
   that needed help, and positions on the same topic that were not seen yet.
   Skills: six indicators from the results (see skillScores()).

   Progress (qgz-pz-path in this browser): exercises solved (by id, so the
   same in EN and DE and for every level), level, path, unit and the last
   exercise reached. A unit opens when the unit before it is complete.

   When the catalogue grows (data/puzzles.json "catalogue", exercises with
   "since", changed levels in "was"), nothing already reached is lost:
   see keepProgress(). */
(function (root) {
  "use strict";
  var KEY = "qgz-pz-path";
  var LEVELS = ["all", "l1", "l2", "l3", "l4"];

  var UI = {
    en: {
      title: "Learning Path", lead: "A structured and progressive way to improve your chess understanding.",
      chooseLevel: "Choose level", levels: { all: "Mixed", l1: "Easy", l2: "Medium", l3: "Hard", l4: "Extra Hard" },
      paths: "Paths", complete: "complete", unit: "Unit", exercises: "Exercises", questions: "Guiding questions", hints: "Hints", explanation: "Explanation",
      start: "Start unit", cont: "Continue unit", review: "Review", locked: "Locked", lockedTxt: "Complete the unit before to open this one.", unitTest: "Take a test to open this unit", newD: "New to chess? From the rules to your first game.", newGo: "Start", newCont: "Continue", newBtn: "Chess Fundamentals", placeQ: "Not sure where to start?", placeBtn: "Assess my chess skills",
      contLearning: "Continue learning", startLearning: "Start learning", map: "Map", of: "of",
      finishUnit: "Finish unit", finishCheck: "Finish checkpoint", finishReview: "Finish review",
      unitDone: "Unit complete!", unitDoneTxt: "Well done: you finished “{u}”.", nextUnit: "Next unit", backMap: "Back to the map",
      pathDone: "You completed every unit of this path at this level.", status: { completed: "Completed", progress: "In progress", available: "Available", locked: "Locked" },
      loading: "Loading exercises…", error: "The exercises could not be loaded.", empty: "No exercises at this level in this path.",
      close: "Close", solvedN: "{n} of {t} solved",
      checkpoint: "Checkpoint", checkTxt: "Apply what you've learned.", checkStart: "Start checkpoint", checkRetry: "Try again",
      endOpen: "End of the unit", endOpenTxt: "{n} exercises are not solved yet. The unit is complete once you have solved all of them yourself.", endOpen1: "One exercise is not solved yet. The unit is complete once you have solved all of them yourself.", goOpen: "Go to the open exercises", goOpen1: "Go to the open exercise", toCheck: "Go to the checkpoint",
      checkDone: "Checkpoint finished", checkRes: "{n} of {t} solved on your own.", checkReview: "The others are waiting in Review & Practice.",
      review: "Review & Practice", reviewN: "{n} recommended", reviewNone: "Nothing to review yet", reviewTopics: "To consolidate: {t}", reviewDone: "Review finished",
      reviewEnd: "{n} of {t} solved on your own. Exercises that still need help come back sooner.",
      skills: "Skills",
      skillsHow: "How skills are calculated",
      levelInfo: { all: "All exercises, from easy to extra hard.", l1: "Only easy exercises.", l2: "Only medium exercises.", l3: "Only hard exercises.", l4: "Only extra hard exercises." }, trains: "Trains",
      final: "Final Review", finalSub: "Final unit", finalInfo: "Revisit what you studied, new positions and mixed exercises.",
      finalLocked: "Complete every unit and checkpoint of this path to open it.", finalStart: "Start practice", finalAgain: "Practise again",
      finalDone: "Practice finished", finalRes: "{n} of {t} solved on your own. You can practise again with a new selection at any time.",
      finalReviewN: "Review", finalNewN: "New positions", finalMixN: "Mixed",
      notYet: "not enough data", basedOn: "{n} exercises", skillsLater: "Shown after {k} exercises in an area.",
      dev: "Your chess development", stats: "Training statistics", time: "Training time", thisWeek: "{t} this week",
      exDone: "Exercises completed", exSrc: "Puzzles & Learning Path", days: "Active training days", daysN: "{n} days", day1: "1 day",
      avg: "Average session", min: "{n} min", noTime: "not recorded yet", monthUp: "+{n} this month", monthDown: "−{n} this month", monthSame: "no change this month",
      notEnough: "Not enough data", exN: "{n} exercises", ex1: "1 exercise", newEx: "+{n} new exercises", newEx1: "+1 new exercise", practiseNew: "Practise new exercises",
      skillsShort: "Each bar shows how much of the whole programme for a skill you have mastered, in every path and level. Exercises solved alone at the first try count most, so the bars grow slowly.", more: "Read more", less: "Show less",
      need8: "Appears after {k} exercises", need2: "Appears after a second topic", share: "Your share of the whole programme", recH: "Good units for this skill", recN: "{n} to do", rec1: "1 to do", recDone: "all done, good for a review", recLocked: "opens later on the path", recPuz: "Puzzles: {g}", goals: { mate: "Checkmate", material: "Win material", defence: "Defence" },
      yourYear: "Your training and your year", invite: "Your progress is only in this browser. A free account keeps it safe and brings it to all your devices.", inviteBtn: "Create a free account", inviteNo: "Not now",
      skillsCalc2: "Each skill shows how much of the whole programme for that area you have mastered: all Learning Path exercises of the area in every path and level, plus the Puzzles puzzles that belong to it (checkmate and winning material: tactics; defence: defensive thinking). It does not depend on the path or level you have chosen.",
      skillsCalc3: "An exercise counts fully only when it is solved right at the first try, alone: no mistakes, hints, guiding questions or solution. Mistakes, guessing, wrong answers to the follow-up question and help count less; a shown solution counts nothing; exercises not tried yet count nothing. Harder exercises weigh more. Repeating an exercise only changes its last result, which counts for a quarter.",
      skillsCalc4: "So the bars grow slowly with the whole programme. 100% means every exercise of the area solved right at the first try; values are rounded down, so 100% never appears early. New exercises make the programme larger: what you have mastered stays, and the extension is shown under the bar.",
      skillsWhen2: "A value appears from {k} exercises in at least two topics and is provisional below {f}. The change this month counts what you have added since the end of last month.",
      provisional: "provisional", progExt: "Programme: +{n} new exercises", progExt1: "Programme: +1 new exercise",
      tabs: { learn: "Learn", stats: "Stats", more: "More" }, tabsNav: "Learning Path sections", category: "Category",
      sk: { positional: "Positional Understanding", tactical: "Tactical Awareness", strategic: "Strategic Planning", defensive: "Defensive Thinking", opening: "Opening Understanding", endgame: "Endgame Technique" }
    },
    de: {
      title: "Lernpfad", lead: "Strukturiert und Schritt für Schritt zu einem besseren Schachverständnis.",
      chooseLevel: "Stufe wählen", levels: { all: "Gemischt", l1: "Leicht", l2: "Mittel", l3: "Schwer", l4: "Extra schwer" },
      paths: "Pfade", complete: "abgeschlossen", unit: "Einheit", exercises: "Aufgaben", questions: "Leitfragen", hints: "Tipps", explanation: "Erklärung",
      start: "Einheit starten", cont: "Einheit fortsetzen", review: "Wiederholen", locked: "Gesperrt", lockedTxt: "Schliesse zuerst die Einheit davor ab.", unitTest: "Mit einem Test diese Einheit öffnen", newD: "Neu im Schach? Von den Regeln bis zu deiner ersten Partie.", newGo: "Loslegen", newCont: "Weitermachen", newBtn: "Schachgrundlagen", placeQ: "Unsicher, wo du beginnen sollst?", placeBtn: "Schachkenntnisse einschätzen",
      contLearning: "Weiterlernen", startLearning: "Loslegen", map: "Karte", of: "von",
      finishUnit: "Einheit abschliessen", finishCheck: "Checkpoint abschliessen", finishReview: "Wiederholung abschliessen",
      unitDone: "Einheit abgeschlossen!", unitDoneTxt: "Gut gemacht: Du hast „{u}“ abgeschlossen.", nextUnit: "Nächste Einheit", backMap: "Zurück zur Karte",
      pathDone: "Du hast alle Einheiten dieses Pfads auf dieser Stufe abgeschlossen.", status: { completed: "Abgeschlossen", progress: "In Arbeit", available: "Offen", locked: "Gesperrt" },
      loading: "Aufgaben werden geladen…", error: "Die Aufgaben konnten nicht geladen werden.", empty: "Keine Aufgaben auf dieser Stufe in diesem Pfad.",
      close: "Schliessen", solvedN: "{n} von {t} gelöst",
      checkpoint: "Checkpoint", checkTxt: "Wende an, was du gelernt hast.", checkStart: "Checkpoint starten", checkRetry: "Noch einmal",
      endOpen: "Ende der Einheit", endOpenTxt: "{n} Aufgaben sind noch nicht gelöst. Die Einheit ist abgeschlossen, sobald du alle selbst gelöst hast.", endOpen1: "Eine Aufgabe ist noch nicht gelöst. Die Einheit ist abgeschlossen, sobald du alle selbst gelöst hast.", goOpen: "Zu den offenen Aufgaben", goOpen1: "Zur offenen Aufgabe", toCheck: "Zum Checkpoint",
      checkDone: "Checkpoint beendet", checkRes: "{n} von {t} selbstständig gelöst.", checkReview: "Die anderen warten in «Wiederholen & Üben».",
      review: "Wiederholen & Üben", reviewN: "{n} empfohlen", reviewNone: "Noch nichts zu wiederholen", reviewTopics: "Festigen: {t}", reviewDone: "Wiederholung beendet",
      reviewEnd: "{n} von {t} selbstständig gelöst. Aufgaben, bei denen du noch Hilfe brauchst, kommen früher wieder.",
      skills: "Fähigkeiten",
      skillsHow: "So werden die Fähigkeiten berechnet",
      levelInfo: { all: "Alle Aufgaben, von leicht bis extra schwer.", l1: "Nur leichte Aufgaben.", l2: "Nur mittlere Aufgaben.", l3: "Nur schwere Aufgaben.", l4: "Nur extra schwere Aufgaben." }, trains: "Trainiert",
      final: "Abschlusswiederholung", finalSub: "Abschlusseinheit", finalInfo: "Wiederhole, was du gelernt hast, mit neuen Stellungen und gemischten Aufgaben.",
      finalLocked: "Schliesse alle Einheiten und Checkpoints dieses Pfads ab, um sie zu öffnen.", finalStart: "Üben starten", finalAgain: "Noch einmal üben",
      finalDone: "Übung beendet", finalRes: "{n} von {t} selbstständig gelöst. Du kannst jederzeit mit einer neuen Auswahl weiterüben.",
      finalReviewN: "Wiederholung", finalNewN: "Neue Stellungen", finalMixN: "Gemischt",
      notYet: "noch zu wenige Daten", basedOn: "{n} Aufgaben", skillsLater: "Wird nach {k} Aufgaben in einem Bereich angezeigt.",
      dev: "Deine Schachentwicklung", stats: "Trainingsstatistik", time: "Trainingszeit", thisWeek: "{t} diese Woche",
      exDone: "Abgeschlossene Aufgaben", exSrc: "Puzzles & Lernpfad", days: "Aktive Trainingstage", daysN: "{n} Tage", day1: "1 Tag",
      avg: "Durchschnittliche Sitzung", min: "{n} Min.", noTime: "noch nicht erfasst", monthUp: "+{n} diesen Monat", monthDown: "−{n} diesen Monat", monthSame: "unverändert diesen Monat",
      notEnough: "Zu wenige Daten", exN: "{n} Aufgaben", ex1: "1 Aufgabe", newEx: "+{n} neue Aufgaben", newEx1: "+1 neue Aufgabe", practiseNew: "Neue Aufgaben üben",
      skillsShort: "Jeder Balken zeigt, wie viel des ganzen Programms du für eine Fähigkeit beherrschst, in allen Kategorien und Stufen. Am meisten zählen Aufgaben, die du beim ersten Versuch allein löst. Deshalb wachsen die Balken langsam.", more: "Mehr lesen", less: "Weniger zeigen",
      need8: "Erscheint nach {k} Aufgaben", need2: "Erscheint nach einem zweiten Thema", share: "Dein Anteil am ganzen Programm", recH: "Gute Einheiten für diese Fähigkeit", recN: "{n} offen", rec1: "1 offen", recDone: "alles gelöst, gut zum Wiederholen", recLocked: "öffnet sich später auf dem Pfad", recPuz: "Puzzles: {g}", goals: { mate: "Schachmatt", material: "Material gewinnen", defence: "Verteidigung" },
      yourYear: "Dein Training und dein Jahr", invite: "Dein Fortschritt liegt nur in diesem Browser. Mit einem kostenlosen Konto ist er sicher und auf all deinen Geräten da.", inviteBtn: "Kostenloses Konto erstellen", inviteNo: "Jetzt nicht",
      skillsCalc2: "Jede Fähigkeit zeigt, wie viel des ganzen Programms für diesen Bereich du beherrschst: alle Lernpfad-Aufgaben des Bereichs in allen Kategorien und Stufen, dazu die Puzzles, die dazugehören (Matt und Materialgewinn: Taktik; Verteidigung: Verteidigung und Vorbeugung). Sie hängt nicht von der gewählten Kategorie oder Stufe ab.",
      skillsCalc3: "Eine Aufgabe zählt nur dann voll, wenn sie beim ersten Versuch allein richtig gelöst ist: ohne Fehler, Tipps, Leitfragen oder Lösung. Fehler, Raten, falsche Antworten auf die Nachfrage und Hilfe zählen weniger; eine angezeigte Lösung zählt nichts; noch nicht versuchte Aufgaben zählen nichts. Schwierigere Aufgaben wiegen mehr. Eine Wiederholung ändert nur das letzte Ergebnis, das zu einem Viertel zählt.",
      skillsCalc4: "So wachsen die Balken langsam mit dem ganzen Programm. 100 % heisst: jede Aufgabe des Bereichs beim ersten Versuch richtig gelöst. Werte werden abgerundet, 100 % erscheint also nie zu früh. Neue Aufgaben machen das Programm grösser: Was du beherrschst, bleibt, und die Erweiterung wird unter dem Balken angezeigt.",
      skillsWhen2: "Ein Wert erscheint ab {k} Aufgaben in mindestens zwei Themen und ist unter {f} vorläufig. Die Veränderung diesen Monat zählt, was seit Ende des letzten Monats dazugekommen ist.",
      provisional: "vorläufig", progExt: "Programm: +{n} neue Aufgaben", progExt1: "Programm: +1 neue Aufgabe",
      tabs: { learn: "Lernen", stats: "Statistik", more: "Mehr" }, tabsNav: "Bereiche des Lernpfads", category: "Kategorie",
      sk: { positional: "Positionelles Verständnis", tactical: "Taktisches Gespür", strategic: "Strategische Planung", defensive: "Verteidigung und Vorbeugung", opening: "Eröffnungsverständnis", endgame: "Endspieltechnik" }
    }
  };

  /* Categories: order on the screen and in the recommendation after a completed one (Adela, 24.12.2026).
     data/puzzles.json, Class Mode, progress and unlocking do not depend on it. */
  var ORDER = ["principles", "tactics", "endgames", "openings"];
  /* Fifth category, announced only: no exercises, not selectable, not part of progress, Skills or
     recommendations until it is developed. */
  var SOON = {
    en: { name: "Play against a bot", soon: "Coming soon" },
    de: { name: "Gegen einen Bot spielen", soon: "Demnächst" },
    icon: '<rect x="5" y="8" width="14" height="11" rx="3"/><path d="M12 8V4.6M9.5 15.6h5M2.8 12.5v3M21.2 12.5v3"/><circle cx="12" cy="3.6" r="1"/><path d="M9.3 12v.1M14.7 12v.1" stroke-width="2.4"/>'
  };
  var CAT = {
    en: { h: "Category complete!", txt: "Congratulations: you have completed “{c}”.", txtLv: "Congratulations: you have completed “{c}” at level {l}.",
          next: "Recommended next: {n}. You can also choose any other category.", all: "You have now completed every category.", allLv: "You have now completed every category at this level.",
          go: "Continue to {n}", back: "Back to Learning Path" },
    de: { h: "Kategorie abgeschlossen!", txt: "Herzlichen Glückwunsch: Du hast „{c}“ abgeschlossen.", txtLv: "Herzlichen Glückwunsch: Du hast „{c}“ auf der Stufe {l} abgeschlossen.",
          next: "Als Nächstes empfohlen: {n}. Du kannst auch jede andere Kategorie wählen.", all: "Damit hast du alle Kategorien abgeschlossen.", allLv: "Damit hast du alle Kategorien auf dieser Stufe abgeschlossen.",
          go: "Weiter: {n}", back: "Zurück zum Lernpfad" }
  };

  /* Path icons (stroke) */
  var TRACK_ICON = {
    principles: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1" fill="currentColor"/><path d="M17.5 6.5 21 3M18 3h3v3"/>',
    openings: '<path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5Z"/><path d="M12 6.5v13"/>',
    tactics: '<path d="M4 4l10.5 10.5M14.5 14.5l2 2-2 2-2-2M20 4 9.5 14.5M9.5 14.5l-2 2 2 2 2-2M4 4h4M4 4v4M20 4h-4M20 4v4"/>',
    endgames: '<path d="M7 20h10M8 17h8l-.8-6H8.8L8 17ZM8.5 11V8h7v3M7.5 8V4.5h2V6h1.6V4.5h1.8V6h1.6V4.5h2V8"/>'
  };
  /* Phones: bottom navigation (Learn, Stats, More) and the category picker (23.12) */
  var TAB_ICON = {
    learn: '<path d="M4 11 12 4l8 7"/><path d="M6 9.5V20h12V9.5"/><path d="M10 20v-5h4v5"/>',
    stats: '<path d="M6 20v-6M12 20V10M18 20V4"/>',
    more: '<circle cx="5" cy="12" r="1.3" fill="currentColor"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/><circle cx="19" cy="12" r="1.3" fill="currentColor"/>'
  };
  var CHEVRON = '<path d="m6 9 6 6 6-6"/>';
  function phone() { return !!(root.matchMedia && root.matchMedia("(max-width: 719px)").matches); }
  /* A chess piece for each unit (pieces from js/puzzles/pieces.js) */
  var UNIT_PIECE = {
    centre: "P", development: "N", king: "K", activity: "N", plans: "B", structure: "P", prophylaxis: "R", sacrifice: "B", conversion: "Q",
    italian: "B", "queens-gambit": "Q", sicilian: "P", "french-caro": "P", london: "B", colle: "N", "grand-prix": "R", flexibility: "N",
    safety: "R", mate: "K", fork: "N", lines: "B", discovered: "B", defence: "R", combos: "Q", deflection: "R", removal: "N",
    opposition: "K", "pawn-endings": "P", "rook-endings": "R", "minor-endings": "B", "queen-endings": "Q", technique: "K"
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
    list: '<circle cx="12" cy="12" r="9"/><path d="M10 8.5v7l5.5-3.5z"/>',
    flag: '<path d="M6 21V4M6 4h11l-2 4 2 4H6"/>',
    loop: '<path d="M4 12a8 8 0 0 1 14-5.3L20 9M20 4v5h-5M20 12a8 8 0 0 1-14 5.3L4 15M4 20v-5h5"/>'
  };
  function ico(path, cls) { return '<svg class="pzx-ico ' + (cls || "") + '" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + path + "</svg>"; }
  function fmt(s, o) { return s.replace(/\{(\w+)\}/g, function (_, k) { return o[k]; }); }

  /* Level of an exercise in the Learning Path (see the comment at the top) */
  function pathLevel(p) { return "l" + Math.min(Math.max(p.level || 1, 1), 4); }
  /* Level an exercise had in an earlier catalogue: "was": {"1": 3} = level 3 up to catalogue 1 */
  function levelAt(p, cat) {
    var w = p.was || {}, k = Object.keys(w).map(Number).sort(function (a, b) { return a - b; }).filter(function (c) { return cat <= c; })[0];
    return k ? w[k] : p.level;
  }

  /* Skill of an exercise: its own "skill" field, else from path and topic */
  var TOPIC_SKILL = {
    centre: "positional", development: "positional", activity: "positional", structure: "positional",
    king: "defensive", prophylaxis: "defensive", defence: "defensive",
    plans: "strategic", sacrifice: "strategic", conversion: "strategic"
  };
  function skillOf(p) {
    if (p.skill) return p.skill;
    if (p.track === "openings") return "opening";
    if (p.track === "endgames") return "endgame";
    if (p.track === "tactics") return p.topic === "defence" ? "defensive" : "tactical";
    return TOPIC_SKILL[p.topic] || "positional";
  }
  var SKILLS = ["positional", "tactical", "strategic", "defensive", "opening", "endgame"];
  var DAY = 864e5, BOX_DAYS = [0, 1, 3, 7, 14, 30];

  /* Result of one try: 1 = solved alone at the first try; less with mistakes,
     questions and hints; 0 = solution shown */
  function resultValue(r) {
    if (!r.solved) return 0;
    return Math.max(.3, 1 - .15 * Math.min(r.mistakes, 3) - .1 * Math.min(r.hints, 3) - .05 * Math.min(r.questions, 2));
  }

  function Path(box, ctx) {
    this.box = box;
    this.ctx = ctx;
    this.lang = ctx.lang;
    this.t = UI[this.lang] || UI.en;
    this.Z = root.QGZPz;
    this.raw = this.Z.Store.raw(KEY);
    var s = this.Z.Store.get(KEY, null) || {};
    s.done = s.done || {};
    s.stats = s.stats || {};   // per exercise: tries, alone, help, shown, box, due, last
    s.checks = s.checks || {}; // per topic: last checkpoint result {n, t, at}
    if (LEVELS.indexOf(s.level) < 0) s.level = "all";
    this.st = s;
  }
  Path.prototype.save = function () { this.st.seen = root.QGZPath.count(this.st); this.raw = this.Z.Store.join(KEY, this.st, this.raw, root.QGZSync && root.QGZSync.mergePath); };
  /* Another tab has saved: take its results over; the map shows them at once */
  Path.prototype.external = function () {
    if (!this.col || this.Z.Store.raw(KEY) === this.raw) return;
    var other = this.Z.Store.get(KEY, null), self = this;
    if (!other || !root.QGZSync) return;
    var t = this.st._t; this.st._t = Date.now();
    var all = root.QGZSync.mergePath(this.st, other);
    Object.keys(all).forEach(function (k) { self.st[k] = all[k]; });
    this.st._t = Math.max(t || 0, other._t || 0);
    this.raw = this.Z.Store.raw(KEY);
    if (!this.cur && !this.pend && this.rootEl) this.showMap();
  };
  Path.prototype.tx = function (o) { return root.QGZPuzzle.text(o, this.lang); };
  Path.prototype.E = function (s) { return this.Z.esc(s); };

  /* ---------------- Loading ----------------
     The map needs only a light index of the exercises (data/puzzles-index.json, made by
     tools/build.py: id, path, topic, level and marks). It is shown at once; the complete exercises
     (data/puzzles.json, large) follow in the background and are filled into the same objects.
     Both stay in memory, so a view rebuilt after a sync does not load anything again. */
  var shared = { col: null, full: false, loading: null, classics: null };
  var IDX = ["track", "topic", "level", "skill", "checkpoint", "final", "since"];
  function getJson(url) { return fetch(url, /[?&]v=/.test(url) ? {} : { cache: "no-cache" }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }); }
  function sameIndex(a, b) {
    return (a.catalogue || 1) === (b.catalogue || 1) && a.puzzles.length === b.puzzles.length && a.puzzles.every(function (p, i) {
      var q = b.puzzles[i];
      return p.id === q.id && IDX.every(function (k) { return p[k] === q[k]; }) && JSON.stringify(p.was) === JSON.stringify(q.was);
    });
  }
  function loadFull() {
    if (shared.full) return Promise.resolve(shared.col);
    if (!shared.loading) shared.loading = getJson(root.QGZPz.dataUrl()).then(function (col) {
      if (shared.col && sameIndex(shared.col, col)) {
        shared.col.puzzles.forEach(function (p, i) { Object.assign(p, col.puzzles[i]); });
        shared.col.tracks = col.tracks;
      } else shared.col = col;                             // no index, or a different one: the exercises decide
      shared.full = true;
      return shared.col;
    }).catch(function (e) { shared.loading = null; throw e; });
    return shared.loading;
  }
  Path.prototype.fail = function (e) { var self = this; if (root.console) console.warn(e); this.Z.failBox(this.box, this.t.error, this.lang, function () { self.start(); }); };
  /* The complete exercises are here: go on (true). Otherwise show "loading" in the place of the
     exercise, call again() when they have arrived, and return false. */
  Path.prototype.ready = function (again) {
    if (shared.full && this.col === shared.col) return true;
    var self = this, mark = {};
    this.closeRun();
    this.pend = mark;                                      // closeRun (e.g. back to the map) cancels it
    this.running();
    var run = this.box.querySelector("[data-run]");
    run.hidden = false;
    run.innerHTML = '<p class="pzx-loading">' + this.E(this.t.loading) + "</p>";
    this.mapButton();
    loadFull().then(function (col) {
      if (self.col !== col) self.adopt(col);
      if (self.pend !== mark || !self.box.isConnected) return;
      self.pend = null;
      again();
    }).catch(function (e) {
      if (root.console) console.warn(e);
      if (self.pend === mark) self.Z.failBox(run, self.t.error, self.lang, again);
    });
    return false;
  };

  Path.prototype.start = function () {
    var self = this;
    if (shared.col && (shared.full || !this.ctx.exercise)) return this.init(shared.col);
    this.box.innerHTML = '<p class="pzx-loading">' + this.E(this.t.loading) + "</p>";
    var host = document.querySelector("[data-pz-app]"), idx = host && host.getAttribute("data-pz-index");
    var first = !idx || this.ctx.exercise ? loadFull() :   // a link to one exercise needs that exercise
      getJson(idx).then(function (col) { return shared.col || (shared.col = col); }, function () { return loadFull(); });
    first.then(function (col) { if (self.box.isConnected) self.init(col); }).catch(function (e) { self.fail(e); });
  };

  /* Take over a catalogue and look at the saved progress with it */
  Path.prototype.adopt = function (col) {
    var self = this;
    this.col = col;
    this.byId = {};
    col.puzzles.forEach(function (p, i) { p._i = i; p._lv = pathLevel(p); self.byId[p.id] = p; });
    this.keepProgress();
    var tracks = col.tracks.map(function (t) { return t.id; });
    if (tracks.indexOf(this.st.track) < 0) this.st.track = tracks[0];
  };
  Path.prototype.init = function (col) {
    var self = this;
    this.adopt(col);
    // the complete exercises follow once the map is on the screen
    if (!shared.full) (root.requestIdleCallback ? function (f) { root.requestIdleCallback(f, { timeout: 1500 }); } : function (f) { setTimeout(f, 200); })(function () {
      loadFull().then(function (c) {
        if (self.col === c || !self.box.isConnected || self.pend || self.cur) return;
        self.adopt(c); self.showMap();                     // the index was not the one of these exercises
      }).catch(function () { /* asked again when an exercise is opened */ });
    });
    // a link to one exercise (?p=...): open it, on "All" so that it is always in the list
    var want = this.ctx.exercise && this.byId[this.ctx.exercise];
    this.build();
    if (this.wantUnit) return this.toUnit();
    if (this.wantSkills) { this.wantSkills = false; this.showMap(); return this.toSkills(); }
    if (want) {
      this.st.level = "all";
      this.st.track = want.track;
      if (want.final) {
        // an exercise of a final Review & Practice unit: open it on its own
        return this.openRun("final", shortTitle(this.tx(this.track(want.track).title)), this.t.final, [want], function () { return function () { self.showMap(); }; });
      }
      if (want.checkpoint) {
        // a checkpoint exercise: open the checkpoint of its unit, starting there
        var u = this.units(want.track).filter(function (x) { return x.id === want.topic; })[0];
        if (u) {
          var list = [want].concat(u.check.filter(function (p) { return p.id !== want.id; }));
          return this.openCheck(want.track, Object.assign({}, u, { check: list }));
        }
      }
      this.openUnit(want.track, want.topic, want.id);
    } else if (this.ctx.resume) {
      this.resume(this.ctx.resume);
    } else {
      this.showMap();
    }
  };
  /* Open the exercise named in the address (reload, other language, browser Forward), if it can be opened */
  Path.prototype.resume = function (id) {
    var self = this, p = this.byId[id], st = this.st;
    if (!p) return this.showMap();
    if (p.final) {
      var k = "final/" + this.finalKey(p.track), part = (st.part || {})[k];
      return part && part.ids.indexOf(id) > -1 ? this.openFinal(p.track) : this.showMap();
    }
    if (!this.inLevel(p) && !p.checkpoint) st.level = "all";
    var u = this.units(p.track).filter(function (x) { return x.id === p.topic; })[0];
    if (!u || !u.open || (p.checkpoint && !u.complete)) return this.showMap();
    st.track = p.track;
    if (p.checkpoint) return this.openCheck(p.track, u);
    this.openUnit(p.track, p.topic, id);
  };
  /* The browser's Back and Forward: no exercise in the address = the map */
  Path.prototype.goTo = function (id) {
    if (!this.col) return;
    if (!id) { if (this.cur || this.pend) this.showMap(true); return; }
    if (this.app && this.app.puzzle && this.app.puzzle.id === id) return;
    this.resume(id);
  };
  Path.prototype.url = function (id) { if (this.ctx.platform && this.ctx.platform.exerciseUrl) this.ctx.platform.exerciseUrl(id); };

  /* ---------------- The catalogue grows: keep what was reached ----------------
     st.cat  = catalogue this progress was last looked at with (0 or missing: look again),
     st.from = catalogue it began with (missing: 1),
     st.seen = how many results it held then, or at the last save of this page. If the number is
               different, a page from before (still open or offline) has joined or added results: look again.
     When the site has a newer catalogue, look at the progress once with every EARLIER one it has
     lived through, at every level, and write down
       ud   units that were complete (they stay complete; new exercises show as "+N new exercises"),
       op   units and final Review & Practice units that were open (they stay open),
       lv   in each result, the level the exercise had when it was solved (skills do not drop when
            an exercise gets another level).
     When two devices are joined (sync.js) and each has solved something the other has not,
     st.cat is 0 and the joined progress is looked at in the same way. */
  Path.prototype.keepProgress = function () {
    var st = this.st, now = this.col.catalogue || 1, self = this;
    if (!(st.last || Object.keys(st.done).length || Object.keys(st.stats).length)) {   // a new player
      st.cat = now;
      st.from = st.from || now;
      return;
    }
    Object.keys(st.stats).forEach(function (id) { var p = self.byId[id], r = st.stats[id]; if (p && !r.lv) r.lv = levelAt(p, 1); });
    if ((st.cat || 0) >= now && st.seen === root.QGZPath.count(st)) return;
    for (var c = st.from || 1; c < now; c++) this.keepFrom(c);
    st.cat = now;
    this.save();
  };
  Path.prototype.keepFrom = function (old) {
    var self = this, st = this.st, ud = st.ud = st.ud || {}, op = st.op = st.op || {}, at = Date.now();
    this.col.tracks.forEach(function (tr) {
      LEVELS.forEach(function (lv) {
        var prev = true, all = true, n = 0;
        tr.topics.forEach(function (tp) {
          var was = self.col.puzzles.filter(function (p) { return p.track === tr.id && p.topic === tp.id && !p.final && (p.since || 1) <= old; });
          var inLv = function (p) { return lv === "all" || "l" + levelAt(p, old) === lv; };
          var list = was.filter(function (p) { return !p.checkpoint && inLv(p); });
          if (!list.length) return;
          n++;
          var k = tr.id + "/" + tp.id + "/" + lv, solved = list.filter(function (p) { return st.done[p.id]; }).length;
          if (solved === list.length && !ud[k]) ud[k] = at;
          if (prev || solved || ud[k]) op[k] = 1;
          prev = !!ud[k];
          var checks = was.filter(function (p) { return p.checkpoint; }), own = checks.filter(inLv);
          checks = (own.length ? own : checks).slice(0, 3);
          if (!prev || (checks.length && !st.checks[tr.id + "/" + tp.id] && !checks.every(function (p) { return st.done[p.id]; }))) all = false;
        });
        if (n && all) op[tr.id + "/final/" + lv] = 1;
      });
    });
  };

  /* ---------------- Data helpers ---------------- */
  Path.prototype.inLevel = function (p, lv) { lv = lv || this.st.level; return lv === "all" || p._lv === lv; };
  Path.prototype.track = function (id) { return this.col.tracks.filter(function (t) { return t.id === id; })[0]; };
  Path.prototype.units = function (trackId, lv) {
    var self = this, tr = this.track(trackId), out = [];
    tr.topics.forEach(function (tp) {
      var list = self.col.puzzles.filter(function (p) { return p.track === trackId && p.topic === tp.id && !p.checkpoint && !p.final && self.inLevel(p, lv); });
      var checks = self.col.puzzles.filter(function (p) { return p.track === trackId && p.topic === tp.id && p.checkpoint && !p.final; });
      var lvChecks = checks.filter(function (p) { return self.inLevel(p, lv); });
      if (lv === "all" || !lv && self.st.level === "all") list.sort(function (a, b) { return a.level - b.level || a._i - b._i; });
      if (!list.length) return;
      out.push({ id: tp.id, title: tp.title, list: list, check: (lvChecks.length ? lvChecks : checks).slice(0, 3) });
    });
    var prevDone = true, ud = this.st.ud = this.st.ud || {}, op = this.st.op || {}, lvk = lv || this.st.level, rec = false;
    out.forEach(function (u, i) {
      u.n = i + 1;
      u.solved = u.list.filter(function (p) { return self.st.done[p.id]; }).length;
      // a unit once completed stays completed when new exercises are added to it
      var k = trackId + "/" + u.id + "/" + lvk;
      if (u.solved === u.list.length && !ud[k]) { ud[k] = Date.now(); rec = true; }
      u.complete = u.solved === u.list.length || !!ud[k];
      u.newN = u.complete ? u.list.length - u.solved : 0;
      u.open = prevDone || u.solved > 0 || !!op[k] || !!(self.st.un || {})[trackId + "/" + u.id] || (self.st.unit === u.id && self.st.track === trackId);
      u.state = u.complete ? "completed" : !u.open ? "locked" : u.solved > 0 ? "progress" : "available";
      u.checkDone = u.check.length && (u.check.every(function (p) { return self.st.done[p.id]; }) || !!self.st.checks[trackId + "/" + u.id]);
      prevDone = u.complete;
    });
    if (rec) this.save();
    // the unit to go on with: the first one open from the starting point of the assessment on, else the first one open
    var place = (this.st.place || {})[trackId], from = 0, openNow = out.filter(function (u, i) { if (place && u.id === place.unit) from = i; return u.state === "progress" || u.state === "available"; });
    var cur = openNow.filter(function (u) { return u.n > from; })[0] || openNow[0];
    if (cur) cur.current = true;
    return out;
  };
  /* The categories in the order of the screen */
  Path.prototype.tracks = function () {
    var pos = function (t) { var i = ORDER.indexOf(t.id); return i < 0 ? ORDER.length : i; };
    return this.col.tracks.slice().sort(function (a, b) { return pos(a) - pos(b); });
  };
  /* A whole category at the chosen level: every unit, every checkpoint and the final unit */
  Path.prototype.categoryDone = function (trackId) {
    var units = this.units(trackId);
    return units.length > 0 && units.every(function (u) { return u.complete && (!u.check.length || u.checkDone); }) && (!this.hasFinal(trackId) || this.finalDone(trackId));
  };
  /* Congratulations for a category, with the next one still open as a recommendation (never automatic) */
  Path.prototype.categoryMessage = function (trackId) {
    var self = this, c = CAT[this.lang] || CAT.en, lv = this.st.level, all = this.tracks(), at = 0;
    all.forEach(function (t, i) { if (t.id === trackId) at = i; });
    var name = function (t) { return shortTitle(self.tx(t.title)); };
    var next = all.slice(at + 1).concat(all.slice(0, at)).filter(function (t) { return self.trackProgress(t.id).t && !self.categoryDone(t.id); })[0];
    var buttons = [[c.back, function () { self.selUnit = null; self.showMap(); }]];
    if (next) buttons.unshift([fmt(c.go, { n: name(next) }), function () { self.st.track = next.id; self.st.unit = null; self.selUnit = null; self.save(); self.showMap(); root.scrollTo({ top: 0 }); }]);
    this.endMessage(c.h, fmt(lv === "all" ? c.txt : c.txtLv, { c: name(all[at]), l: this.t.levels[lv] }) + " " +
      (next ? fmt(c.next, { n: name(next) }) : lv === "all" ? c.all : c.allLv), buttons);
  };
  Path.prototype.trackProgress = function (trackId) {
    var self = this, all = this.col.puzzles.filter(function (p) { return p.track === trackId && !p.final && self.inLevel(p); });
    var d = all.filter(function (p) { return self.st.done[p.id]; }).length, t = all.length;
    if (t && this.hasFinal(trackId)) { t += FINAL_N; if (this.finalDone(trackId)) d += FINAL_N; }
    return { n: d, t: t, pct: t ? Math.round(100 * d / t) : 0 };
  };

  /* ---------------- Final unit: Review & Practice of a path ---------------- */
  var FINAL_N = 12;
  Path.prototype.finalPool = function (trackId) { return this.col.puzzles.filter(function (p) { return p.track === trackId && p.final; }); };
  Path.prototype.hasFinal = function (trackId) { return this.finalPool(trackId).length > 0; };
  Path.prototype.finalKey = function (trackId) { return trackId + "/" + this.st.level; };
  Path.prototype.finalDone = function (trackId) { var f = (this.st.finals || {})[this.finalKey(trackId)]; return !!(f && f.at); };
  Path.prototype.finalOpen = function (trackId, units) {
    units = units || this.units(trackId);
    if ((this.st.op || {})[trackId + "/final/" + this.st.level]) return true;   // it was open before the catalogue grew
    return units.length > 0 && units.every(function (u) { return u.complete && (!u.check.length || u.checkDone); });
  };
  /* A new selection each time: exercises already done in this path, new positions and mixed
     ones (new positions from other topics of the path), at the chosen level */
  Path.prototype.finalList = function (trackId) {
    var self = this, rnd = function (a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x; } return a; };
    var lv = this.st.level, near = function (p) { return lv === "all" || Math.abs(p.level - (+lv.slice(1))) <= 1; };
    var seen = rnd(this.col.puzzles.filter(function (p) { return p.track === trackId && !p.final && self.st.done[p.id] && self.inLevel(p); }));
    // weaker results first among the seen ones
    seen.sort(function (a, b) { var sa = self.st.stats[a.id], sb = self.st.stats[b.id]; return (sa ? sa.v : 1) - (sb ? sb.v : 1); });
    var pool = this.finalPool(trackId), fresh = rnd(pool.filter(function (p) { return self.inLevel(p); }));
    if (fresh.length < 8) fresh = fresh.concat(rnd(pool.filter(function (p) { return !self.inLevel(p) && near(p); })));
    var out = [], used = {}, topics = {};
    function take(list, n, newTopic) {
      for (var i = 0; i < list.length && n > 0; i++) {
        var p = list[i];
        if (used[p.id] || (newTopic && topics[p.topic])) continue;
        out.push(p); used[p.id] = 1; topics[p.topic] = 1; n--;
      }
    }
    take(seen.slice(0, 12), 4);                   // review
    take(fresh, 5);                                // new positions
    take(fresh, 3, true);                          // mixed: new positions from topics not in the session yet
    take(fresh, FINAL_N - out.length);             // fill up
    take(seen, FINAL_N - out.length);
    return rnd(out);
  };
  Path.prototype.openFinal = function (trackId) {
    var self = this, t = this.t, list = this.finalList(trackId);
    if (!list.length) return;
    this.openRun("final", shortTitle(this.tx(this.track(trackId).title)), t.final, list, function (n, total) {
      self.st.finals = self.st.finals || {};
      var k = self.finalKey(trackId), prev = self.st.finals[k] || {}, was = self.categoryDone(trackId);
      self.st.finals[k] = { at: Date.now(), n: n, t: total, runs: (prev.runs || 0) + 1 };
      self.save();
      return function () {
        if (!was && self.categoryDone(trackId)) return self.categoryMessage(trackId);
        self.endMessage(t.finalDone, fmt(t.finalRes, { n: n, t: total }), [
          [t.finalAgain, function () { self.openFinal(trackId); }], [t.backMap, function () { self.selUnit = "final"; self.showMap(); }]]);
      };
    }, "final/" + this.finalKey(trackId));
  };
  Path.prototype.finalInfo = function (trackId, state) {
    var t = this.t, E = this.E.bind(this), f = (this.st.finals || {})[this.finalKey(trackId)];
    function row(icon, label, val) { return '<li>' + ico(icon) + "<span>" + E(label) + "</span>" + val + "</li>"; }
    var btn = state === "locked" ? '<button type="button" class="pzl-start" disabled>' + ico(I.lock) + "<span>" + E(t.locked) + "</span></button>" +
      '<p class="pzl-locked">' + E(t.finalLocked) + "</p>" :
      '<button type="button" class="pzl-start" data-start>' + ico(I.play) + "<span>" + E(f && f.at ? t.finalAgain : t.finalStart) + "</span></button>";
    return '<p class="pzl-up__n"><span class="pzl-up__state is-' + state + '">' + E(t.status[state]) + "</span></p>" +
      '<ul class="pzl-up__list">' +
      row(I.list, t.exercises, "<b>" + FINAL_N + "</b>") +
      row(I.loop, t.finalReviewN, ico(I.check, "is-ok")) + row(I.flag, t.finalNewN, ico(I.check, "is-ok")) + row(I.bars, t.finalMixN, ico(I.check, "is-ok")) +
      (f && f.at ? row(I.check, t.status.completed, "<b>" + f.n + " / " + f.t + "</b>") : "") +
      "</ul>" + btn;
  };

  /* ---------------- Layout ---------------- */
  Path.prototype.build = function () {
    var self = this, t = this.t, E = this.E.bind(this);
    this.box.innerHTML =
      '<div class="pzl">' +
      '<div class="pzl-body">' +
      '<section class="pzl-mapcard" aria-label="' + E(t.title) + '"><div class="pzl-mapmain">' +
      '<div class="pzl-acts"><button type="button" class="pzl-act pzl-act--go" data-continue></button><button type="button" class="pzl-act pzl-act--review" data-review></button></div>' +
      '<button type="button" class="pzl-fund" data-basics><img alt="" src="' + root.QGZ_PIECES.wP + '"><span class="pzl-fund__t"><strong>' + E(t.newBtn) + "</strong><span>" + E(t.newD) + '</span></span><span class="pzl-fund__go" data-fundgo></span></button>' +
      '<p class="pzl-place"><span>' + E(t.placeQ) + ' <button type="button" class="pzx-linkbtn" data-place>' + E(t.placeBtn) + "</button></span></p>" +
      '<div data-mapcard></div></div>' +
      '<div class="pzl-more" data-more></div>' +
      '<aside class="pzl-side"><div class="pzl-mapprog" data-prog></div>' +
      '<nav class="pzl-nav" aria-label="' + E(t.paths) + '">' +
      '<div class="pzl-lvl"><input type="range" class="pzl-lvl__range" min="0" max="' + (LEVELS.length - 1) + '" step="1" value="0" data-level aria-label="' + E(t.chooseLevel) + '">' +
      '<div class="pzl-lvl__labels">' + LEVELS.map(function (k) { return '<button type="button" class="pzl-lvl__opt" data-lv="' + k + '" aria-pressed="false">' + E(t.levels[k]) + "</button>"; }).join("") + "</div>" +
      '<label class="pzl-lvl__sel"><span class="pzx-vh">' + E(t.chooseLevel) + '</span><select data-lvsel>' + LEVELS.map(function (k) { return '<option value="' + k + '">' + E(t.levels[k]) + "</option>"; }).join("") + "</select></label>" +
      '<p class="pzl-lvl__info" data-lvinfo></p></div>' +
      '<button type="button" class="pzl-pick" data-pick aria-expanded="false"></button>' +
      '<div class="pzl-tracks" data-tracks></div><div class="pzl-dev" data-skills></div></nav></aside>' +
      "</section></div>" +
      '<div class="pzl-run" data-run hidden></div>' +
      '<div class="pzl-modal" data-modal hidden></div>' +
      '<nav class="pzl-tabs" aria-label="' + E(t.tabsNav) + '">' + ["learn", "stats", "more"].map(function (k) {
        return '<button type="button" class="pzl-tab" data-tab-btn="' + k + '" aria-current="false">' + ico(TAB_ICON[k], "pzl-tab__ico") + '<span>' + E(t.tabs[k]) + "</span></button>";
      }).join("") + "</nav>" +
      "</div>";
    this.rootEl = this.box.querySelector(".pzl");
    // difficulty: slider with five steps (Mixed, Easy, Medium, Hard, Extra Hard); labels clickable
    var range = this.box.querySelector("[data-level]");
    var setLevel = function (k) { if (k === self.st.level) return self.showLevel(); self.st.level = k; self.st.unit = null; self.save(); self.showMap(); };
    range.addEventListener("input", function () { self.showLevel(LEVELS[+range.value]); });
    range.addEventListener("change", function () { setLevel(LEVELS[+range.value]); });
    [].forEach.call(this.box.querySelectorAll("[data-lv]"), function (b) { b.addEventListener("click", function () { setLevel(b.dataset.lv); }); });
    this.box.querySelector("[data-lvsel]").addEventListener("change", function (e) { setLevel(e.target.value); });
    this.box.querySelector("[data-continue]").addEventListener("click", function () { self.continueLearning(); });
    this.box.querySelector("[data-basics]").addEventListener("click", function () { self.ctx.platform.show("basics"); });
    this.box.querySelector("[data-place]").addEventListener("click", function () { self.ctx.platform.show("assess"); });
    this.box.querySelector("[data-review]").addEventListener("click", function () { self.openReview(); });
    // phones: category picker and bottom navigation
    var pick = this.box.querySelector("[data-pick]");
    pick.addEventListener("click", function () {
      var open = !self.rootEl.classList.contains("is-picking");
      self.rootEl.classList.toggle("is-picking", open);
      pick.setAttribute("aria-expanded", open ? "true" : "false");
    });
    [].forEach.call(this.box.querySelectorAll("[data-tab-btn]"), function (b) {
      b.addEventListener("click", function () {
        self.setTab(b.dataset.tabBtn);
        var top = self.box.getBoundingClientRect().top + root.pageYOffset - 76;
        if (root.pageYOffset > top) root.scrollTo({ top: Math.max(0, top) });
      });
    });
    this.setTab(this.tab || "learn", true);
    if (!this.tabWatch && root.matchMedia) {
      this.tabWatch = true;
      var mq = root.matchMedia("(max-width: 719px)"), back = function () { if (!mq.matches && self.tab !== "learn") self.setTab("learn"); };
      if (mq.addEventListener) mq.addEventListener("change", back); else if (mq.addListener) mq.addListener(back);
    }
  };

  /* Phones: Learn (the path), Stats (skills and development), More (account and settings).
     On larger screens nothing changes: the attribute is only read by the phone layout. */
  Path.prototype.setTab = function (k, quiet) {
    var P = this.ctx.platform, el = this.rootEl;
    if (!el) return;
    if (k === "more" && !phone()) k = "learn";
    if (this.tab === "more" && k !== "more" && P && P.inlinePanels) P.inlinePanels(null);
    this.tab = k;
    el.setAttribute("data-tab", k);
    el.classList.remove("is-picking");
    var pick = this.box.querySelector("[data-pick]");
    if (pick) pick.setAttribute("aria-expanded", "false");
    [].forEach.call(this.box.querySelectorAll("[data-tab-btn]"), function (b) { b.setAttribute("aria-current", b.dataset.tabBtn === k ? "page" : "false"); });
    if (k === "more" && P && P.inlinePanels) P.inlinePanels(this.box.querySelector("[data-more]"));
    if (k === "learn" && !quiet && this.col && !el.classList.contains("is-running")) this.drawPath();
  };
  /* An exercise opens: back to Learn (the bottom bar is hidden while an exercise runs) */
  Path.prototype.running = function () {
    if (this.tab && this.tab !== "learn") this.setTab("learn", true);
    // from the map: a new step in the browser's history, so that Back leads to the map
    var P = this.ctx.platform, inUrl = false;
    try { inUrl = !!new URLSearchParams(root.location.search).get("ex"); } catch (e) { /* ignore */ }
    if (!this.rootEl.classList.contains("is-running") && !inUrl && P && P.exerciseUrl) P.exerciseUrl("0", true);
    this.rootEl.classList.add("is-running");
  };

  Path.prototype.showLevel = function (k) {
    k = k || this.st.level;
    var range = this.box.querySelector("[data-level]"), i = Math.max(0, LEVELS.indexOf(k));
    if (+range.value !== i) range.value = i;
    range.style.setProperty("--pzl-lvl", (i / (LEVELS.length - 1) * 100) + "%");
    range.setAttribute("aria-valuetext", this.t.levels[k]);
    this.box.querySelector("[data-lvsel]").value = k;
    this.box.querySelector("[data-lvinfo]").textContent = this.t.levelInfo[k];
    [].forEach.call(this.box.querySelectorAll("[data-lv]"), function (b) { b.setAttribute("aria-pressed", b.dataset.lv === k ? "true" : "false"); });
  };

  Path.prototype.showMap = function (popped) {
    var was = this.rootEl.classList.contains("is-running");
    this.closeRun();
    this.rootEl.classList.remove("is-running");
    if (was && !popped) {
      if (root.history.state && root.history.state.run) root.history.back();     // leaves the exercise's step; goTo() finds the map already open
      else this.url(null);
    }
    this.showLevel();
    var fd = root.QGZPz.Store.get("qgz-pz-basics", null) || {};
    this.box.querySelector("[data-fundgo]").textContent = fd.end ? this.t.status.completed : fd.last ? this.t.newCont : this.t.newGo;
    this.renderTracks();
    this.renderMap();
    this.renderContinue();
    this.renderReview();
    this.renderSkills();
  };

  Path.prototype.renderTracks = function () {
    var self = this, t = this.t, E = this.E.bind(this), box = this.box.querySelector("[data-tracks]");
    box.innerHTML = "";
    this.tracks().forEach(function (tr) {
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
      b.addEventListener("click", function () {
        self.st.track = tr.id; self.save();
        self.rootEl.classList.remove("is-picking");
        self.renderTracks(); self.renderMap(); self.renderContinue(); self.renderReview();
      });
      box.appendChild(b);
    });
    var so = SOON[this.lang] || SOON.en, sb = document.createElement("button");
    sb.type = "button"; sb.className = "pzl-track pzl-track--soon"; sb.disabled = true;
    sb.innerHTML = ico(SOON.icon, "pzl-track__ico") + '<span class="pzl-track__name">' + E(so.name) + '</span><span class="pzl-track__soon">' + E(so.soon) + "</span>";
    box.appendChild(sb);
    var pick = this.box.querySelector("[data-pick]"), cur = this.track(this.st.track) || this.col.tracks[0];
    if (pick && cur) {
      pick.innerHTML = ico(TRACK_ICON[cur.id] || TRACK_ICON.principles, "pzl-pick__ico") + '<span class="pzx-vh">' + E(t.category) + ": </span>" +
        '<span class="pzl-pick__name">' + E(shortTitle(this.tx(cur.title))) + "</span>" + ico(CHEVRON, "pzl-pick__chev");
      pick.setAttribute("aria-expanded", this.rootEl.classList.contains("is-picking") ? "true" : "false");
    }
  };
  function shortTitle(s) { return s.split(/[:,]| Schritt /)[0]; }

  Path.prototype.renderMap = function () {
    var self = this, t = this.t, E = this.E.bind(this);
    var tr = this.track(this.st.track), card = this.box.querySelector("[data-mapcard]");
    var units = this.units(tr.id), pr = this.trackProgress(tr.id);
    this.unitsNow = units;
    var html = "";
    // the path's progress sits right above the side card
    this.box.querySelector("[data-prog]").innerHTML = '<span><strong>' + pr.pct + "%</strong> " + E(t.complete) + '</span><span class="pzl-bar pzl-bar--lg" aria-hidden="true"><span style="width:' + pr.pct + '%"></span></span>';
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
        '<button type="button" class="pzl-node" aria-expanded="false" aria-controls="pzl-drop-' + u.id + '" aria-label="' + E(t.unit + " " + u.n + ": " + self.tx(u.title) + " · " + t.status[u.state]) + '">' + node + "</button>" +
        '<button type="button" class="pzl-label" tabindex="-1" aria-hidden="true"><span class="pzl-label__n">' + E(t.unit + " " + u.n) +
        (u.newN ? ' <span class="pzl-label__new">' + E(u.newN === 1 ? t.newEx1 : fmt(t.newEx, { n: u.newN })) + "</span>" : "") + '</span><span class="pzl-label__t">' + E(self.tx(u.title)) + "</span>" +
        (u.state === "completed" ? ico(I.check, "pzl-label__ico is-ok") : u.current ? ico(I.play, "pzl-label__ico is-play") : "") + "</button>" +
        '<div class="pzl-drop" id="pzl-drop-' + u.id + '" data-drop hidden></div></li>';
      if (u.check.length) {
        var cst = !u.complete ? "locked" : u.checkDone ? "completed" : "available";
        html += '<li class="pzl-check is-' + cst + " pzl-unit--" + side + '" data-check="' + u.id + '">' +
          '<button type="button" class="pzl-cnode" aria-label="' + E(t.checkpoint + ": " + self.tx(u.title) + " · " + t.status[cst]) + '" title="' + E(t.checkpoint + " · " + t.status[cst]) + '"' + (cst === "locked" ? " disabled" : "") + ">" +
          ico(cst === "completed" ? I.check : cst === "locked" ? I.lock : I.flag) + "</button></li>";
      }
    });
    if (this.hasFinal(tr.id)) {
      var fst = !this.finalOpen(tr.id, units) ? "locked" : this.finalDone(tr.id) ? "completed" : "available";
      this.finalState = fst;
      var fside = ["c", "l", "c", "r"][units.length % 4];
      html += '<li class="pzl-unit pzl-final is-' + fst + " pzl-unit--" + fside + '" data-unit="final">' +
        '<button type="button" class="pzl-node" aria-expanded="false" aria-controls="pzl-drop-final" aria-label="' + E(t.final + " · " + t.status[fst]) + '">' + ico(fst === "locked" ? I.lock : I.loop, "pzl-node__ico") + "</button>" +
        '<button type="button" class="pzl-label" tabindex="-1" aria-hidden="true"><span class="pzl-label__n">' + E(t.finalSub) + '</span><span class="pzl-label__t">' + E(t.final) + "</span>" +
        (fst === "completed" ? ico(I.check, "pzl-label__ico is-ok") : "") + "</button>" +
        '<div class="pzl-drop" id="pzl-drop-final" data-drop hidden></div></li>';
    }
    html += "</ol></div>";
    card.innerHTML = html;
    [].forEach.call(card.querySelectorAll("[data-unit]"), function (li) {
      if (li.dataset.unit === "final") {
        [].forEach.call(li.querySelectorAll("button"), function (b) { b.addEventListener("click", function () { self.selectUnit({ id: "final", final: true }, true); }); });
        return;
      }
      var u = units.filter(function (x) { return x.id === li.dataset.unit; })[0];
      [].forEach.call(li.querySelectorAll("button"), function (b) { b.addEventListener("click", function () { self.selectUnit(u, true); }); });
    });
    [].forEach.call(card.querySelectorAll("[data-check] button"), function (b) {
      var u = units.filter(function (x) { return x.id === b.closest("[data-check]").dataset.check; })[0];
      b.addEventListener("click", function () { self.openCheck(self.st.track, u); });
    });
    // the dropdown that was open stays open (e.g. back from a unit); none at the start
    var sel = this.selUnit === "final" && this.hasFinal(tr.id) ? { id: "final", final: true } :
      units.filter(function (u) { return u.id === self.selUnit; })[0];
    if (sel) this.selectUnit(sel, false);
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
    var sk = {};
    u.list.forEach(function (p) { var k = skillOf(p); sk[k] = (sk[k] || 0) + 1; });
    var main = Object.keys(sk).sort(function (a, b) { return sk[b] - sk[a]; }).filter(function (k, i) { return !i || sk[k] >= u.list.length / 3; }).slice(0, 2);
    var btn = u.state === "locked" ? '<button type="button" class="pzl-start" disabled>' + ico(I.lock) + "<span>" + E(t.locked) + "</span></button>" +
      '<p class="pzl-locked">' + E(t.lockedTxt) + "</p>" + '<button type="button" class="pzx-linkbtn pzl-totest" data-unittest>' + E(t.unitTest) + "</button>" :
      '<button type="button" class="pzl-start" data-start>' + ico(I.play) + "<span>" + E(u.newN ? t.practiseNew : u.complete ? t.review : u.solved ? t.cont : t.start) + "</span></button>";
    function row(icon, label, val) { return '<li>' + ico(icon) + "<span>" + E(label) + "</span>" + val + "</li>"; }
    return '<p class="pzl-up__n"><span class="pzl-up__state is-' + u.state + '">' + E(t.status[u.state]) + "</span></p>" +
      '<ul class="pzl-up__list">' +
      row(I.list, t.exercises, '<b>' + (u.solved ? u.solved + " / " : "") + u.list.length + "</b>") +
      row(I.bars, t.trains + ": " + main.map(function (k) { return t.sk[k]; }).join(", "), "") +
      "</ul>" + btn +
      (u.check.length ? '<p class="pzl-up__check">' + ico(I.flag) + "<span>" + E(t.checkpoint + ": " + t.checkTxt) + "</span></p>" : "");
  };

  /* A click on a unit opens its details right under its card (one at a time); a second click closes them */
  Path.prototype.selectUnit = function (u, user) {
    var self = this, map = this.box.querySelector("[data-map]");
    if (!u || !map) return;
    var li = map.querySelector('[data-unit="' + u.id + '"]');
    if (!li) return;
    var open = user && this.selUnit === u.id && li.classList.contains("is-open") ? null : u.id;
    this.selUnit = open;
    [].forEach.call(map.querySelectorAll("[data-unit]"), function (x) {
      var on = x.dataset.unit === open, d = x.querySelector("[data-drop]"), nb = x.querySelector(".pzl-node");
      x.classList.toggle("is-selected", on); x.classList.toggle("is-open", on);
      if (nb) nb.setAttribute("aria-expanded", on ? "true" : "false");
      if (!d) return;
      if (!on) { d.hidden = true; d.innerHTML = ""; return; }
      d.innerHTML = '<div class="pzl-drop__in">' + (u.final ? self.finalInfo(self.st.track, self.finalState || "locked") : self.unitInfo(u)) + "</div>";
      d.hidden = false;
      var sb = d.querySelector("[data-start]");
      var ut = d.querySelector("[data-unittest]");
      if (ut) ut.addEventListener("click", function () { self.ctx.platform.show("assess", { test: { track: self.st.track, unit: u.id } }); });
      if (sb) sb.addEventListener("click", function () { if (u.final) self.openFinal(self.st.track); else self.openUnit(self.st.track, u.id); });
    });
    this.drawPath();
    if (open && user) {
      var d = li.querySelector("[data-drop]"), r = d.getBoundingClientRect();
      if (r.bottom > root.innerHeight - 12 && d.scrollIntoView) d.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }
  };

  /* Continue learning and Review & Practice work on the path and the level chosen in the side card */
  Path.prototype.lastHere = function () {
    var last = this.st.last, p = last && this.byId[last.id];
    return p && p.track === this.st.track && !p.final && this.inLevel(p) ? p : null;
  };
  Path.prototype.renderContinue = function () {
    var t = this.t, E = this.E.bind(this), b = this.box.querySelector("[data-continue]"), self = this;
    var started = !!this.lastHere() || this.col.puzzles.some(function (p) { return p.track === self.st.track && self.st.done[p.id] && self.inLevel(p); });
    b.innerHTML = ico(I.play, "pzl-act__ico") + "<span>" + E(started ? t.contLearning : t.startLearning) + "</span>";
  };

  Path.prototype.continueLearning = function () {
    var tr = this.st.track, units = this.units(tr), place = (this.st.place || {})[tr];
    // an assessment made after the last exercise decides where to go on
    var p = place && place.at > ((this.st.last || {}).at || 0) ? null : this.lastHere();
    var of = function (f) { return units.filter(f)[0]; };
    // the unit in progress (new exercises of a completed unit do not call back), then the first one still open,
    // then the checkpoints, then the final unit
    var u = p && of(function (x) { return x.id === p.topic && !x.complete; }) || of(function (x) { return x.current; });
    if (u) return this.openUnit(tr, u.id);
    var c = of(function (x) { return x.complete && x.check.length && !x.checkDone; });
    if (c) return this.openCheck(tr, c);
    if (this.hasFinal(tr) && this.finalOpen(tr, units)) return this.openFinal(tr);
    if (units.length) this.openUnit(tr, (p && of(function (x) { return x.id === p.topic; }) || units[0]).id);
  };

  /* Where to go on in a unit: the exercise reached if it is not solved, else the next one not solved
     (from there to the end, then from the beginning); the first one when all are solved */
  Path.prototype.firstOpen = function (u, trackId) {
    var st = this.st, l = st.last, at = 0;
    if (l && l.unit === u.id && l.track === trackId) u.list.forEach(function (p, i) { if (p.id === l.id) at = i; });
    var open = u.list.slice(at).concat(u.list.slice(0, at)).filter(function (p) { return !st.done[p.id]; })[0];
    return (open || u.list[0]).id;
  };

  /* ---------------- Running a unit ---------------- */
  Path.prototype.openUnit = function (trackId, unitId, exId) {
    var self = this, t = this.t, E = this.E.bind(this);
    if (!this.ready(function () { self.openUnit(trackId, unitId, exId); })) return;
    this.st.track = trackId; this.st.unit = unitId;
    var units = this.units(trackId);
    var u = units.filter(function (x) { return x.id === unitId; })[0];
    if (!u) { this.st.level = "all"; units = this.units(trackId); u = units.filter(function (x) { return x.id === unitId; })[0]; }
    if (!u) return this.showMap();
    // start at the exercise asked for, else at the first one not solved yet
    var start = exId && u.list.some(function (p) { return p.id === exId; }) ? exId : this.firstOpen(u, trackId);
    this.save();
    this.closeRun();
    this.running();
    this.cur = { track: trackId, unit: u };
    var run = this.box.querySelector("[data-run]");
    run.hidden = false;
    run.innerHTML = '<div class="pzl-player" data-player></div>';
    this.mapButton();
    this.app = root.QGZPuzzles.mount(run.querySelector("[data-player]"), {
      collection: this.col, lang: this.lang, platform: "path",
      list: u.list.map(function (p) { return p.id; }), startId: start,
      onChange: function (st) { self.url(st.id); self.st.last = { id: st.id, track: trackId, unit: unitId, at: Date.now() }; self.save(); self.renderDots(st.id); },
      onSolved: function (id) { self.solved(id); },
      onResult: function (r) { self.record(r); },
      attempt: function (id) { return self.attempt(id); }, onAttempt: function (id, x) { self.keepAttempt(id, x); },
      tried: function (id) { return !!self.st.stats[id]; },
      onEnd: function () { return self.unitEnd(); }
    });
    this.renderDots(start);
    var top = run.getBoundingClientRect().top + root.pageYOffset - 76;
    if (root.pageYOffset > top) root.scrollTo({ top: Math.max(0, top) });
  };

  /* Mistakes and help of an exercise that is not finished yet (st.att), so that leaving it, or
     reloading the page, does not turn the next answer into a first try */
  Path.prototype.attempt = function (id) { return (this.st.att || {})[id]; };
  Path.prototype.keepAttempt = function (id, x) {
    var att = this.st.att = this.st.att || {}, o = att[id];
    if (o && o.m === x.m && o.h === x.h && o.q === x.q && o.w === x.w && o.s === x.s) return;
    x.at = Date.now(); att[id] = x;
    this.save();
  };
  /* "Next" on the last exercise of a unit: finish it, or say what is still open */
  Path.prototype.unitEnd = function () {
    var self = this, t = this.t, c = this.cur;
    if (!c || c.mode) return false;
    var open = c.unit.list.filter(function (p) { return !self.st.done[p.id]; });
    if (!open.length) { if (this.app && this.app.finishAct) { this.app.finishAct.fn(); return true; } return false; }
    var one = open.length === 1;
    this.endMessage(t.endOpen, one ? t.endOpen1 : fmt(t.endOpenTxt, { n: open.length }), [
      [one ? t.goOpen1 : t.goOpen, function () { self.app.go(c.unit.list.indexOf(open[0])); self.app.scrollToBoard(); }],
      [t.backMap, function () { self.showMap(); }]]);
    return true;
  };

  /* "Map" sits in the top bar next to "All modes" while an exercise is open (shown by CSS only
     in the Learning Path with a run open); the bar's mode name is hidden meanwhile */
  Path.prototype.mapButton = function () {
    var self = this, bar = this.ctx.platform && this.ctx.platform.bar;
    if (!bar || bar.querySelector("[data-tomap]")) return;
    var b = document.createElement("button");
    b.type = "button"; b.className = "pzx-back pzl-tomap"; b.setAttribute("data-tomap", "");
    b.innerHTML = ico(I.back) + "<span>" + this.E(this.t.map) + "</span>";
    b.addEventListener("click", function () { self.showMap(); });
    var home = bar.querySelector("[data-home]");
    bar.insertBefore(b, home ? home.nextSibling : bar.firstChild);
  };

  Path.prototype.renderDots = function (curId) {
    var self = this, box = this.app && this.app.navMid;
    if (!box || !this.cur) return;
    box.classList.add("pzl-dots");
    var list = this.cur.unit.list, res = this.cur.mode && this.cur.results;
    // checkpoint, review, final unit: what was done in this session, not before
    var is = function (p) { return res ? res[p.id] != null : self.st.done[p.id]; };
    var n = list.filter(is).length;
    box.innerHTML = '<span class="pzl-dots__n">' + n + " / " + list.length + '</span><span class="pzl-dots__row" aria-hidden="true">' +
      list.map(function (p) { return '<i class="' + (is(p) ? "is-done" : "") + (p.id === curId ? " is-cur" : "") + '"></i>'; }).join("") + "</span>";
  };

  Path.prototype.solved = function (id) {
    var self = this;
    var already = this.st.done[id];
    this.st.done[id] = 1;
    this.save();
    if (!this.cur || this.cur.mode) return;
    this.renderDots(this.app && this.app.puzzle ? this.app.puzzle.id : id);
    var list = this.cur.unit.list;
    var complete = list.every(function (p) { return self.st.done[p.id]; });
    // progress is saved above; the message only comes with "Finish unit", so the board, the solution
    // and the explanation stay as long as the person wants
    if (complete && !already && this.app && this.app.setFinish) this.app.setFinish(this.t.finishUnit, function () { self.congratulate(); });
  };

  Path.prototype.congratulate = function () {
    if (this.categoryDone(this.cur.track)) return this.categoryMessage(this.cur.track);
    var self = this, t = this.t, E = this.E.bind(this), modal = this.box.querySelector("[data-modal]");
    var units = this.units(this.cur.track), idx = -1;
    units.forEach(function (u, i) { if (u.id === self.cur.unit.id) idx = i; });
    var next = units[idx + 1], me = units[idx], chk = me && me.check.length && !me.checkDone ? me : null;
    modal.innerHTML = '<div class="pzl-modal__in" role="dialog" aria-modal="true" aria-labelledby="pzl-done-t">' +
      '<div class="pzl-modal__badge">' + ico(I.check) + "</div>" +
      '<h3 id="pzl-done-t">' + E(t.unitDone) + "</h3><p>" + E(fmt(t.unitDoneTxt, { u: this.tx(this.cur.unit.title) })) + "</p>" +
      (next || chk ? "" : "<p>" + E(t.pathDone) + "</p>") +
      '<div class="pzl-modal__btns">' +
      (chk ? '<button type="button" class="pzl-start" data-chk>' + ico(I.flag) + "<span>" + E(t.toCheck) + "</span></button>" : "") +
      (next ? '<button type="button" class="' + (chk ? "pzl-ghost" : "pzl-start") + '" data-next>' + (chk ? "" : ico(I.play)) + "<span>" + E(t.nextUnit) + "</span></button>" : "") +
      '<button type="button" class="pzl-ghost" data-map>' + E(t.backMap) + "</button></div>" + this.invitation() + "</div>";
    modal.hidden = false;
    var inv = modal.querySelector("[data-invite]"), P = this.ctx.platform;
    if (inv) {
      inv.querySelector("[data-yes]").addEventListener("click", function () { close(); self.showMap(); if (P && P.openAccount) P.openAccount("signup"); });
      inv.querySelector("[data-no]").addEventListener("click", function () { inv.remove(); (cb || nb || modal.querySelector("[data-map]")).focus(); });
    }
    var close = function () { modal.hidden = true; modal.innerHTML = ""; };
    var nb = modal.querySelector("[data-next]");
    if (nb) nb.addEventListener("click", function () { close(); self.openUnit(self.cur.track, next.id); });
    var cb = modal.querySelector("[data-chk]");
    if (cb) cb.addEventListener("click", function () { close(); self.openCheck(self.cur.track, chk); });
    modal.querySelector("[data-map]").addEventListener("click", function () { close(); self.selUnit = next ? next.id : null; self.showMap(); });
    this.trap(modal, function () { modal.querySelector("[data-map]").click(); });
    (cb || nb || modal.querySelector("[data-map]")).focus();
  };

  /* One discreet invitation to create an account, after the first completed unit. Never again after
     that, and only while accounts can be offered (data/config.js, accountInvite) */
  Path.prototype.invitation = function () {
    var S = root.QGZSync, t = this.t, E = this.E.bind(this), cfg = root.QGZ_CONFIG || {};
    if (!cfg.accountInvite || !S || !S.enabled || S.session() || this.Z.Store.get("qgz-pz-invited", null)) return "";
    try { root.localStorage.setItem("qgz-pz-invited", String(Date.now())); } catch (e) { return ""; }
    return '<div class="pzl-invite" data-invite><p>' + E(t.invite) + '</p><button type="button" class="pzx-linkbtn" data-yes>' + E(t.inviteBtn) + '</button> <button type="button" class="pzx-linkbtn is-quiet" data-no>' + E(t.inviteNo) + "</button></div>";
  };

  /* ---------------- Results, checkpoints, review, skills ---------------- */
  Path.prototype.record = function (r) {
    var st = this.st.stats[r.id] || { tries: 0, alone: 0, help: 0, shown: 0, box: 0, sum: 0 };
    var v = resultValue(r);
    if (!st.tries) st.f = +v.toFixed(2);                   // result of the first try
    if (r.quality != null) {                               // skills v2 (22.12.2026): quality of the first and the latest try
      if (!st.tries) st.qf = r.quality;
      st.ql = r.quality;
    }
    if (r.solved && !st.t0) st.t0 = this.st.done[r.id] && st.last || Date.now();     // day it was first solved (yearly summary)
    st.tries++; st.sum = +(st.sum + v).toFixed(3); st.last = Date.now();
    st.v = +v.toFixed(2);                                  // latest result
    st.lv = Math.max(st.lv || 0, (this.byId[r.id] || {}).level || 1);   // highest level it was solved at
    if (!r.solved) st.shown++;
    else if (v >= .99) st.alone++;
    else st.help++;
    // spacing: alone at the first try moves the exercise up a box, help keeps it, the solution sends it back
    st.box = v >= .99 ? Math.min(st.box + 1, 5) : v >= .6 ? Math.max(st.box, 1) : 0;
    st.due = Date.now() + BOX_DAYS[st.box] * DAY;
    this.st.stats[r.id] = st;
    if (this.st.att) delete this.st.att[r.id];
    if (this.cur && this.cur.mode) {
      this.cur.results[r.id] = v;
      if (this.cur.key) (this.st.part = this.st.part || {})[this.cur.key] = { ids: this.cur.list.map(function (p) { return p.id; }), res: this.cur.results, at: Date.now() };
    }
    this.save();
  };

  /* Exercises to bring back: tried, still needing help, and due */
  Path.prototype.reviewList = function () {
    var self = this, now = Date.now(), weak = [];
    Object.keys(this.st.stats).forEach(function (id) {
      var p = self.byId[id], st = self.st.stats[id];
      if (!p || st.box >= 4 || p.track !== self.st.track || p.final || !self.inLevel(p)) return;
      var trouble = st.shown * 2 + st.help + (st.v < .99 ? 1 : 0) - st.alone * .5;
      if (trouble <= 0 && st.box >= 2) return;
      if (st.due > now && st.v >= .99) return;
      weak.push({ p: p, score: trouble + (5 - st.box) * .5 + (st.due <= now ? 1 : 0) });
    });
    // opened but not finished
    var lh = this.lastHere();
    if (lh && !this.st.done[lh.id] && !this.st.stats[lh.id]) weak.push({ p: lh, score: 1 });
    weak.sort(function (a, b) { return b.score - a.score; });
    // the same idea in a position not seen yet: same topic, not tried, near the same level
    var used = {}, out = [];
    weak.slice(0, 6).forEach(function (w) {
      out.push(w.p); used[w.p.id] = 1;
      var fresh = self.col.puzzles.filter(function (q) {
        return q.track === w.p.track && q.topic === w.p.topic && !q.final && !q.checkpoint && !used[q.id] && !self.st.stats[q.id] && !self.st.done[q.id] && self.inLevel(q) && Math.abs(q.level - w.p.level) <= 1;
      })[0];
      if (fresh) { out.push(fresh); used[fresh.id] = 1; }
    });
    return { list: out.slice(0, 8), weak: weak };
  };

  Path.prototype.renderReview = function () {
    var t = this.t, E = this.E.bind(this), b = this.box.querySelector("[data-review]");
    if (!b) return;
    var r = this.reviewList();
    b.disabled = !r.list.length;
    b.title = r.list.length ? fmt(t.reviewN, { n: r.list.length }) : t.reviewNone;
    b.innerHTML = ico(I.loop, "pzl-act__ico") + "<span>" + E(t.review) + "</span>";
  };

  /* ---------------- Your chess development: skills (method 2, 22.12.2026) ----------------
     A skill is the share of the whole teaching programme for that area that has been mastered:
       programme      every Learning Path exercise of the area (all four paths, checkpoints and final
                      units included) and the Puzzles puzzles that clearly belong to it (checkmate and
                      winning material: tactical awareness; defence: defensive thinking; "best move" is
                      not counted, it can belong to any area). Never the chosen path or level.
       weight         Easy 1, Medium 1.5, Hard 2, Extra Hard 2.5; Puzzles puzzles half of that
       quality q      per exercise 0.75 x first try + 0.25 x latest try (see App.quality: 1 only for the
                      right answer at the first go, alone; a wrong pick in a choice is negative, so
                      guessing averages 0); not tried = 0
       skill          sum(weight x q) / sum(weight of the whole programme), never below 0
     So exercises not tried add nothing, a few perfect exercises give a small value, and 100% needs
     every exercise of the area right at the first try (and at the latest try) with no mistake, hint,
     guiding question or solution. Shown rounded down, so 100 appears only when it is exact.
     Shown from 8 exercises in at least 2 topics; "provisional" below 20.
     Results recorded before method 2 (no quality yet) are converted from the recorded result only:
     solved alone at the first go = 1, otherwise (result - .55) / .45 x 0.5, solution shown = 0.
     The monthly change counts the points earned (sum weight x q) in % of today's programme and is only
     compared with months already measured with method 2; a larger programme is shown as such. */
  var SKILL_METHOD = 2, MIN_SKILL = 8, MIN_TOPICS = 2, FIRM_SKILL = 20;
  var LW = [0, 1, 1.5, 2, 2.5], CLASSIC_W = .5;
  var PUZ_SKILL = { mate: "tactical", material: "tactical", defence: "defensive" }, PUZ_LEVEL = { easy: 1, medium: 2, hard: 3 };
  function legacyQ(v) { return v == null ? 0 : v >= .99 ? 1 : Math.max(0, (v - .55) / .45) * .5; }
  function exQ(first, last) { return Math.max(-1, Math.min(1, .75 * first + .25 * last)); }
  function lvOf(x) { return Math.min(Math.max(Math.round(+x || 1), 1), 4); }
  /* the Puzzles puzzles are part of the programme: loaded once (the file is small and cached) */
  Path.prototype.loadClassics = function () {
    var self = this;
    if (this.classics || this.classicsLoading) return;
    if (shared.classics) { this.classics = shared.classics; return; }
    this.classicsLoading = true;
    var host = document.querySelector("[data-pz-app]");
    var url = (host && host.getAttribute("data-pz-training")) || "/data/training-puzzles.json";
    fetch(url).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (d) { self.classics = shared.classics = (d.puzzles || d).map(function (p) { return { id: p.id, goal: p.goal, level: p.level }; }); self.renderSkills(); })
      .catch(function () { self.classicsFailed = true; self.renderSkills(); });
  };
  Path.prototype.skillScores = function () {
    var self = this, out = {}, tr = (this.Z.Store.get("qgz-pz-training", null) || {}).res || {};
    SKILLS.forEach(function (k) { out[k] = { n: 0, pts: 0, tot: 0, count: 0, topics: {} }; });
    // the Learning Path programme
    this.col.puzzles.forEach(function (p) {
      var o = out[skillOf(p)], w = LW[lvOf(p.level)], st = self.st.stats[p.id];
      o.tot += w; o.count++;
      if (!st || !st.tries) return;
      var mean = st.sum / st.tries;
      var first = st.qf != null ? st.qf : legacyQ(st.f != null ? st.f : mean);
      var last = st.ql != null ? st.ql : legacyQ(st.v != null ? st.v : mean);
      o.pts += w * exQ(first, last); o.n++; o.topics[p.track + "/" + p.topic] = 1;
    });
    // the Puzzles puzzles that belong to an area
    (this.classics || []).forEach(function (p) {
      var k = PUZ_SKILL[p.goal], d = PUZ_LEVEL[p.level];
      if (!k || !d) return;
      var o = out[k], w = LW[d] * CLASSIC_W, r = tr[p.id];
      o.tot += w; o.count++;
      if (!r || !r.n) return;
      var mean = r.s / r.n;
      var first = r.qf != null ? r.qf : legacyQ(r.f != null ? r.f : mean);
      var last = r.ql != null ? r.ql : legacyQ(r.v != null ? r.v : mean);
      o.pts += w * exQ(first, last); o.n++; o.topics["puzzles/" + p.goal] = 1;
    });
    SKILLS.forEach(function (k) {
      var o = out[k], nt = Object.keys(o.topics).length;
      o.ok = o.n >= MIN_SKILL && nt >= MIN_TOPICS;
      o.provisional = o.n < FIRM_SKILL;
      var share = o.tot ? Math.max(0, o.pts / o.tot) : 0;       // wrong guesses can cancel lucky ones, never below 0
      o.value = share >= 1 - 1e-9 ? 100 : Math.floor(share * 100);   // rounded down: 100 only when exact
      delete o.topics;
    });
    return out;
  };
  function fmtTime(min, lang) {
    var h = Math.floor(min / 60), m = min % 60;
    return h ? h + "h " + (m < 10 ? "0" : "") + m + "m" : m + (lang === "de" ? " Min." : "m");
  }
  Path.prototype.completedCount = function () {
    var n = Object.keys(this.st.done).length, tr = (this.Z.Store.get("qgz-pz-training", null) || {}).res || {};
    Object.keys(tr).forEach(function (id) { if (tr[id].n) n++; });
    return n;
  };
  Path.prototype.renderSkills = function () {
    var t = this.t, E = this.E.bind(this), box = this.box.querySelector("[data-skills]"), self = this;
    if (!box) return;
    var A = this.Z.Activity, st = A ? A.stats() : { minutes: 0, week: 0, days: 0, sessions: 0, avg: 0 };
    if (!this.classics && !this.classicsFailed) this.loadClassics();
    var ready = !!this.classics || !!this.classicsFailed;    // the whole programme is known
    var sc = this.skillScores(), snap = { m: SKILL_METHOD, v: {}, p: {}, c: {} };
    SKILLS.forEach(function (k) { if (sc[k].ok) snap.v[k] = sc[k].value; snap.p[k] = Math.round(sc[k].pts * 1000) / 1000; snap.c[k] = sc[k].count; });
    var mo = A && this.classics ? A.skillSnapshot(snap) : null;
    var prev = mo && mo.prev && mo.prev.m === SKILL_METHOD ? mo.prev : null;   // never compare with an older method
    var open = !!this.skillsTipOpen;
    var stat = function (label, value, sub) { return '<div class="pzl-stat"><span class="pzl-stat__l">' + E(label) + '</span><strong class="pzl-stat__v">' + E(value) + "</strong>" + (sub ? '<span class="pzl-stat__s">' + E(sub) + "</span>" : "") + "</div>"; };
    var exN = this.completedCount();
    var html = '<p class="pzl-skills__h"><span>' + E(t.skills) + '</span><button type="button" class="pzl-skills__i" data-skillinfo aria-expanded="' + open + '" aria-label="' + E(t.skillsHow) + '" title="' + E(t.skillsHow) + '">i</button></p>' +
      '<div class="pzl-skills__tip" data-skilltip role="note"' + (open ? "" : " hidden") + '><strong>' + E(t.skillsHow) + "</strong><p>" + E(t.skillsShort) + "</p>" +
      '<button type="button" class="pzx-linkbtn" data-skillmore aria-expanded="false">' + E(t.more) + '</button><div data-skilllong hidden><p>' + E(t.skillsCalc2) + "</p><p>" + E(t.skillsCalc3) + "</p><p>" + E(t.skillsCalc4) + "</p><p>" + E(fmt(t.skillsWhen2, { k: MIN_SKILL, f: FIRM_SKILL })) + "</p></div></div>" +
      '<p class="pzl-skills__sub">' + E(t.share) + "</p>" +
      '<div class="pzl-skills">' + SKILLS.map(function (k) {
        var a = sc[k], ok = a.ok && ready, cnt = a.n === 1 ? t.ex1 : fmt(t.exN, { n: a.n }), ch = "", ext = "", on = self.skillOpen === k;
        if (ok && a.provisional) cnt += " · " + t.provisional;
        // change this month: points earned since last month, in % of today's programme (a larger
        // programme does not count as a drop; it is shown on its own line)
        if (ok && prev && prev.p && prev.p[k] != null && a.tot) {
          var d = Math.round((a.pts - prev.p[k]) / a.tot * 100);
          ch = d > 0 ? fmt(t.monthUp, { n: d }) : d < 0 ? fmt(t.monthDown, { n: -d }) : t.monthSame;
        }
        var base = prev && prev.c ? prev.c[k] : mo && mo.cur && mo.cur.c0 ? mo.cur.c0[k] : null;
        if (ok && base != null && a.count > base) ext = fmt(a.count - base === 1 ? t.progExt1 : t.progExt, { n: a.count - base });
        // no value yet: say what is missing
        var none = !ready ? "…" : a.n ? a.n < MIN_SKILL ? fmt(t.need8, { k: MIN_SKILL }) : t.need2 : "–";
        return '<div class="pzl-skill' + (ok ? "" : " is-none") + (on ? " is-open" : "") + '"><button type="button" class="pzl-skill__btn" data-skill="' + k + '" aria-expanded="' + on + '" aria-controls="pzl-rec-' + k + '"><span class="pzl-skill__n">' + E(t.sk[k]) + '</span><span class="pzl-skill__v">' + (ok ? a.value + "%" : E(none)) + "</span>" +
          '<span class="pzl-bar pzl-skill__bar" aria-hidden="true"><span style="width:' + (ok ? a.value : 0) + '%"></span></span>' +
          '<span class="pzl-skill__m"><span>' + E(cnt) + "</span>" + (ch ? '<span class="pzl-skill__ch' + (ch.charAt(0) === "+" ? " is-up" : "") + '">' + E(ch) + "</span>" : "") + "</span>" +
          (ext ? '<span class="pzl-skill__ext">' + E(ext) + "</span>" : "") + ico(CHEVRON, "pzl-skill__chev") + '</button><div class="pzl-rec" id="pzl-rec-' + k + '"' + (on ? "" : " hidden") + ">" + (on ? self.recommend(k) : "") + "</div></div>";
      }).join("") + "</div>" +
      '<h4 class="pzl-dev__h">' + E(t.dev) + "</h4>" +
      '<div class="pzl-stats" role="group" aria-label="' + E(t.stats) + '">' +
      stat(t.time, st.minutes ? fmtTime(st.minutes, this.lang) : "0m", st.minutes ? fmt(t.thisWeek, { t: "+" + fmtTime(st.week, this.lang) }) : t.noTime) +
      stat(t.exDone, String(exN), t.exSrc) +
      stat(t.days, st.days === 1 ? t.day1 : fmt(t.daysN, { n: st.days }), "") +
      stat(t.avg, st.sessions ? fmt(t.min, { n: st.avg }) : "–", "") + "</div>" +
      '<button type="button" class="pzx-linkbtn pzl-yearbtn" data-openstats>' + E(t.yourYear) + "</button>";
    box.innerHTML = html;
    box.querySelector("[data-openstats]").addEventListener("click", function () { if (root.QGZStats) root.QGZStats.open(self.ctx.platform); });
    var mb = box.querySelector("[data-skillmore]"), lg = box.querySelector("[data-skilllong]");
    mb.addEventListener("click", function (e) { e.stopPropagation(); lg.hidden = !lg.hidden; mb.setAttribute("aria-expanded", lg.hidden ? "false" : "true"); mb.textContent = lg.hidden ? t.more : t.less; });
    [].forEach.call(box.querySelectorAll("[data-skill]"), function (sb) {
      sb.addEventListener("click", function () {
        self.skillOpen = self.skillOpen === sb.dataset.skill ? null : sb.dataset.skill;
        self.renderSkills();
        var f = box.querySelector('[data-skill="' + sb.dataset.skill + '"]'); if (f) f.focus({ preventScroll: true });
      });
    });
    [].forEach.call(box.querySelectorAll("[data-goto]"), function (b) {
      b.addEventListener("click", function () {
        var x = b.dataset.goto.split("/");
        if (x[0] === "puzzles") return self.ctx.platform.show("puzzles", { goal: x[1] });
        self.goUnit(x[0], x[1]);
      });
    });
    var b = box.querySelector("[data-skillinfo]"), tip = box.querySelector("[data-skilltip]");
    b.addEventListener("click", function (e) { e.stopPropagation(); self.skillsTipOpen = tip.hidden; tip.hidden = !tip.hidden; b.setAttribute("aria-expanded", tip.hidden ? "false" : "true"); });
    if (!self.skillsTipDoc) {
      self.skillsTipDoc = true;
      var shut = function () { var tp = self.box.querySelector("[data-skilltip]"), bb = self.box.querySelector("[data-skillinfo]"); if (tp && !tp.hidden) { tp.hidden = true; self.skillsTipOpen = false; if (bb) bb.setAttribute("aria-expanded", "false"); } };
      document.addEventListener("click", function (e) { var tp = self.box.querySelector("[data-skilltip]"); if (tp && !tp.contains(e.target)) shut(); });
      document.addEventListener("keydown", function (e) { if (e.key === "Escape") shut(); });
    }
  };

  /* Units that develop a skill: the ones you are working on or can open now, then the next ones on their
     path; when everything is solved, the units with the weakest results. Up to three, plus Puzzles. */
  Path.prototype.recommend = function (k) {
    var self = this, t = this.t, E = this.E.bind(this), out = [], st = this.st;
    this.col.tracks.forEach(function (tr) {
      self.units(tr.id, "all").forEach(function (u) {
        var mine = u.list.filter(function (p) { return skillOf(p) === k; });
        if (mine.length < 2) return;
        var open = mine.filter(function (p) { return !st.done[p.id]; }).length, sum = 0;
        mine.forEach(function (p) { var s = st.stats[p.id]; sum += s ? (s.ql != null ? s.ql : legacyQ(s.v)) : 0; });
        out.push({ tr: tr, u: u, open: open, q: sum / mine.length, rank: !open ? 3 : u.state === "progress" ? 0 : u.open ? 1 : 2 });
      });
    });
    out.sort(function (a, b) { return a.rank - b.rank || (a.rank === 3 ? a.q - b.q : a.u.n - b.u.n); });
    var html = "<p>" + E(t.recH) + "</p><ul>" + out.slice(0, 3).map(function (x) {
      return '<li><button type="button" data-goto="' + E(x.tr.id + "/" + x.u.id) + '"><b>' + E(self.tx(x.u.title)) + "</b><span>" + E(shortTitle(self.tx(x.tr.title)) + " · " + (x.rank === 2 ? t.recLocked : !x.open ? t.recDone : x.open === 1 ? t.rec1 : fmt(t.recN, { n: x.open }))) + "</span></button></li>";
    }).join("");
    Object.keys(PUZ_SKILL).forEach(function (g) { if (PUZ_SKILL[g] === k) html += '<li><button type="button" data-goto="puzzles/' + g + '"><b>' + E(fmt(t.recPuz, { g: t.goals[g] })) + "</b></button></li>"; });
    return html + "</ul>";
  };
  Path.prototype.goUnit = function (track, id) {
    var has = function (list) { return list.filter(function (u) { return u.id === id; })[0]; };
    this.st.track = track;
    if (id && !has(this.units(track))) this.st.level = "all";
    this.selUnit = id || null;
    this.save();
    this.setTab("learn", true);
    this.showMap();
    var li = id && this.box.querySelector('[data-unit="' + id + '"]');
    if (li) { li.scrollIntoView({ block: "center" }); li.querySelector(".pzl-node").focus({ preventScroll: true }); }
  };
  /* from "Your training": the skills */
  /* from the result of the assessment: [path, unit]; from the end of Chess Fundamentals: [path] */
  Path.prototype.toUnit = function () {
    var x = this.wantUnit; this.wantUnit = null;
    this.showMap(); this.goUnit(x[0], x[1]);
  };
  Path.prototype.toSkills = function () {
    var self = this;
    if (!this.rootEl) { this.wantSkills = true; return; }
    if (this.cur || this.pend) this.showMap();
    if (phone()) this.setTab("stats");
    setTimeout(function () { var b = self.box.querySelector("[data-skill]"); if (b) { b.scrollIntoView({ block: "center" }); b.focus({ preventScroll: true }); } }, 60);
  };

  /* A run that is not a unit: checkpoint or review */
  Path.prototype.openRun = function (mode, title, sub, list, onEnd, key) {
    var self = this, t = this.t, E = this.E.bind(this);
    if (!list.length) return;
    if (!this.ready(function () { self.openRun(mode, title, sub, list, onEnd, key); })) return;
    // left before the end: go on with the same exercises and the results so far (st.part)
    var part = key && (this.st.part || {})[key];
    if (part && !part.ids.every(function (id) { return self.byId[id]; })) part = null;
    if (part) list = part.ids.map(function (id) { return self.byId[id]; });
    list = list.map(function (p) { return self.byId[p.id]; }).filter(Boolean);
    if (!list.length) return this.showMap();
    this.closeRun();
    this.running();
    var from = part && list.filter(function (p) { return part.res[p.id] == null; })[0] || list[0];
    this.cur = { mode: mode, list: list, key: key, results: part ? Object.assign({}, part.res) : {}, unit: { id: mode, list: list, title: null }, track: list[0].track, onEnd: onEnd };
    var run = this.box.querySelector("[data-run]");
    run.hidden = false;
    run.innerHTML = '<div class="pzl-player" data-player></div>';
    this.mapButton();
    var done = {};
    var ended = false;
    var check = function () {
      if (ended || !self.cur || !self.cur.results || Object.keys(self.cur.results).length < list.length) return;
      ended = true;
      var n = list.filter(function (p) { return self.cur.results[p.id] >= .99; }).length;
      if (key && self.st.part) delete self.st.part[key];
      var show = onEnd(n, list.length);              // saves the result now
      if (show && self.app && self.app.setFinish) self.app.setFinish(mode === "check" ? t.finishCheck : t.finishReview, show);
    };
    this.app = root.QGZPuzzles.mount(run.querySelector("[data-player]"), {
      collection: this.col, lang: this.lang, platform: "path",
      list: list.map(function (p) { return p.id; }), startId: from.id,
      attempt: function (id) { return self.attempt(id); }, onAttempt: function (id, x) { self.keepAttempt(id, x); },
      tried: function (id) { return !!self.st.stats[id]; },
      onEnd: function () { if (ended && self.app && self.app.finishAct) { self.app.finishAct.fn(); return true; } return false; },
      onChange: function (st) { self.url(st.id); self.renderDots(st.id); },
      onSolved: function (id) { self.st.done[id] = 1; self.save(); },
      onResult: function (r) { self.record(r); self.renderDots(r.id); check(); }
    });
    this.renderDots(from.id);
  };

  Path.prototype.openCheck = function (trackId, u) {
    var self = this, t = this.t, was = this.categoryDone(trackId);
    this.openRun("check", this.tx(u.title), t.checkpoint, u.check, function (n, total) {
      self.st.checks[trackId + "/" + u.id] = { n: n, t: total, at: Date.now() };
      self.save();
      return function () {
        if (!was && self.categoryDone(trackId)) return self.categoryMessage(trackId);
        self.endMessage(t.checkDone, fmt(t.checkRes, { n: n, t: total }) + (n < total ? " " + t.checkReview : ""), [
          [t.checkRetry, function () { self.openCheck(trackId, u); }], [t.backMap, function () { self.showMap(); }]]);
      };
    }, "check/" + trackId + "/" + u.id);
  };
  Path.prototype.openReview = function () {
    var self = this, t = this.t, r = this.reviewList();
    this.openRun("review", t.review, fmt(t.reviewN, { n: r.list.length }), r.list, function (n, total) {
      return function () { self.endMessage(t.reviewDone, fmt(t.reviewEnd, { n: n, t: total }), [[t.backMap, function () { self.showMap(); }]]); };
    });
  };
  Path.prototype.endMessage = function (title, text, buttons) {
    var E = this.E.bind(this), modal = this.box.querySelector("[data-modal]");
    modal.innerHTML = '<div class="pzl-modal__in" role="dialog" aria-modal="true"><div class="pzl-modal__badge">' + ico(I.flag) + "</div><h3>" + E(title) + "</h3><p>" + E(text) + '</p><div class="pzl-modal__btns">' +
      buttons.map(function (b, i) { return '<button type="button" class="' + (i ? "pzl-ghost" : "pzl-start") + '" data-b="' + i + '">' + E(b[0]) + "</button>"; }).join("") + "</div></div>";
    modal.hidden = false;
    [].forEach.call(modal.querySelectorAll("[data-b]"), function (el) {
      el.addEventListener("click", function () { modal.hidden = true; modal.innerHTML = ""; buttons[+el.dataset.b][1](); });
    });
    this.trap(modal, function () { modal.querySelector("[data-b]:last-of-type").click(); });
    modal.querySelector("[data-b]").focus();
  };
  /* A message on top of the page: Tab stays inside, Escape takes the last button (back to the map) */
  Path.prototype.trap = function (modal, esc) {
    modal.onkeydown = function (e) {
      if (e.key === "Escape") { e.preventDefault(); return esc(); }
      if (e.key !== "Tab") return;
      var f = modal.querySelectorAll("button"), a = document.activeElement;
      if (e.shiftKey && a === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && a === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    };
  };

  Path.prototype.closeRun = function () {
    if (this.app) { this.app.destroy(); this.app = null; }
    this.cur = null;
    this.pend = null;
    var run = this.box.querySelector("[data-run]");
    if (run) { run.hidden = true; run.innerHTML = ""; }
  };

  Path.prototype.shown = function () { if (this.tab === "more") this.setTab("learn", true); if (!this.cur && !this.pend && this.rootEl) this.drawPath(); };

  /* Settings menu of the top bar (Learning Path): Board settings and Interaction.
     Same shared settings as the Puzzles mode, saved and synced the same way. */
  var SET_UI = {
    en: { board: "Board settings", interaction: "Interaction", legal: "Show legal moves", lastMove: "Highlight last move", coords: "Coordinates", arrows: "Arrows", anim: "Piece animations", off: "Off", fast: "Fast", normal: "Normal",
          width: "Arrow thickness", opacity: "Arrow opacity", method: "Move method", sound: "Sound", drag: "Drag", click: "Click", both: "Both" },
    de: { board: "Brett", interaction: "Bedienung", legal: "Mögliche Züge zeigen", lastMove: "Letzten Zug markieren", coords: "Koordinaten", arrows: "Pfeile", anim: "Figurenanimation", off: "Aus", fast: "Schnell", normal: "Normal",
          width: "Pfeildicke", opacity: "Pfeil-Deckkraft", method: "Ziehen mit", sound: "Ton", drag: "Ziehen", click: "Klicken", both: "Beides" }
  };
  function buildPathSettings(ctx) {
    var Z = root.QGZPz, t = SET_UI[ctx.lang] || SET_UI.en, E = Z.esc, s = Z.Settings.all();
    var sec = document.createElement("div");
    sec.className = "pzt-setrows pzl-setrows";
    function sw(k) { return '<label class="pzt-row"><span>' + E(t[k]) + '</span><input type="checkbox" class="pzx-switch" data-set="' + k + '"' + (s[k] ? " checked" : "") + "></label>"; }
    function range(k, min, max, step) { return '<label class="pzt-row pzt-row--range"><span>' + E(t[k]) + '</span><input type="range" min="' + min + '" max="' + max + '" step="' + step + '" data-set="' + k + '" value="' + s[k] + '"></label>'; }
    function seg(k, opts) {
      return '<div class="pzt-row pzt-row--seg"><span>' + E(t[k]) + '</span><div class="pzt-mini" role="radiogroup" aria-label="' + E(t[k]) + '">' +
        opts.map(function (o) { return '<button type="button" role="radio" data-seg="' + k + '" data-val="' + o + '" aria-checked="' + (s[k] === o) + '">' + E(t[o]) + "</button>"; }).join("") + "</div></div>";
    }
    sec.innerHTML = '<p class="pzx-setpop__h">' + E(t.board) + "</p>" + sw("legal") + sw("lastMove") + sw("coords") + seg("anim", ["off", "fast", "normal"]) + sw("arrows") + range("width", 0.05, 0.22, 0.01) + range("opacity", 0.2, 1, 0.05) +
      '<p class="pzx-setpop__h">' + E(t.interaction) + "</p>" +
      seg("method", ["drag", "click", "both"]) +
      sw("sound");
    sec.addEventListener("input", function (e) {
      var k = e.target.dataset.set;
      if (k) Z.Settings.set(k, e.target.type === "checkbox" ? e.target.checked : +e.target.value);
    });
    [].forEach.call(sec.querySelectorAll("[data-seg]"), function (b) {
      b.addEventListener("click", function () {
        [].forEach.call(sec.querySelectorAll('[data-seg="' + b.dataset.seg + '"]'), function (x) { x.setAttribute("aria-checked", x === b ? "true" : "false"); });
        Z.Settings.set(b.dataset.seg, b.dataset.val);
      });
    });
    // the same settings can change in the Puzzles mode: keep the controls in step
    Z.Settings.on(function () {
      var c = Z.Settings.all();
      [].forEach.call(sec.querySelectorAll("[data-set]"), function (i) { if (i.type === "checkbox") i.checked = !!c[i.dataset.set]; else if (document.activeElement !== i) i.value = c[i.dataset.set]; });
      [].forEach.call(sec.querySelectorAll("[data-seg]"), function (x) { x.setAttribute("aria-checked", x.dataset.val === c[x.dataset.seg] ? "true" : "false"); });
    });
    if (ctx.platform && ctx.platform.addSettings) ctx.platform.addSettings("path", sec);
  }

  root.QGZPath = {
    // results held in saved progress (also used by sync.js, see keepProgress)
    count: function (st) { return Object.keys(st.done || {}).length + Object.keys(st.checks || {}).length; },
    UI: UI, level: pathLevel, skillOf: skillOf, resultValue: resultValue,
    mount: function (box, ctx) {
      var p = new Path(box, ctx);
      buildPathSettings(ctx);
      p.start();
      var redraw = function () { if (!box.hidden) p.drawPath(); };
      root.addEventListener("resize", function () { clearTimeout(p._rt); p._rt = setTimeout(redraw, 120); });
      return { el: box, external: function () { p.external(); }, goTo: function (id) { p.goTo(id); }, skills: function () { p.toSkills(); }, unit: function (x) { p.wantUnit = x; if (p.col && p.rootEl) p.toUnit(); },
        exercise: function () { return p.app && p.app.puzzle ? p.app.puzzle.id : null; }, shown: function () { p.shown(); }, busy: function () { return !!(p.cur || p.pend); }, rotate: function () { if (p.app) p.app.rotateBoard(); } };
    }
  };
})(window);
