/* QGZ Chess Puzzles platform (/en/puzzles/, /aufgaben/).
   Start screen with three equal modes, navigation between them, theme
   (Light / Dark / System) and the central browser storage.

     Puzzles        free training (js/puzzles/training.js, data/training-puzzles.json)
     Learning Path  the QGZ teaching exercises as a map of units (js/puzzles/path.js)
     Class Mode     the group-lesson view of the teaching exercises (js/puzzles/app.js)

   Everything is kept in this browser only (localStorage), never sent anywhere.
   Keys: qgz-pz-theme, qgz-pz-settings, qgz-pz-training, qgz-pz-path, qgz-pz-class, qgz-pz-activity.
   Links: ?mode=puzzles|path|class opens a mode; ?p=<exercise id> opens a
   teaching exercise in the Learning Path (with &class=1: in Class Mode). */
(function (root) {
  "use strict";

  /* ---------------- Storage (central) ---------------- */
  var Store = {
    get: function (key, fallback) {
      try {
        var v = root.localStorage.getItem(key);
        return v == null ? fallback : JSON.parse(v);
      } catch (e) { return fallback; }
    },
    set: function (key, value) {
      if (value && typeof value === "object" && !Array.isArray(value)) value._t = Date.now();   // newest copy wins when syncing
      try { root.localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* storage unavailable */ }
      if (root.QGZSync && key.indexOf("qgz-pz-") === 0) root.QGZSync.schedule();
    },
    raw: function (key) { try { return root.localStorage.getItem(key); } catch (e) { return null; } },
    /* Save progress held in memory. seen = the stored text this page last read or wrote: when something
       else is stored now (another tab, or a sync), it is joined into value first, so that nobody's
       results are overwritten. Returns the text now stored. */
    join: function (key, value, seen, merge) {
      var now = Store.raw(key);
      if (now != null && now !== seen && merge) {
        var other = null;
        try { other = JSON.parse(now); } catch (e) { other = null; }
        if (other && typeof other === "object") {
          value._t = Date.now();                       // this page is the one in use: its place wins
          var all = merge(value, other);
          Object.keys(all).forEach(function (k) { value[k] = all[k]; });
        }
      }
      Store.set(key, value);
      return Store.raw(key);
    }
  };

  /* Board and training settings, shared by all three modes */
  var SETTINGS_KEY = "qgz-pz-settings";
  var DEFAULTS = {
    contrast: 1, mission: true, legal: true, lastMove: true, coords: true, anim: "fast",
    method: "both", whiteBottom: false, sound: false, arrows: true, opacity: 0.5, width: 0.1
  };
  var Settings = {
    all: function () {
      var s = Store.get(SETTINGS_KEY, null);
      if (!s) {
        // first visit after the update: keep the old arrow settings
        var old = Store.get("qgz-puzzles-settings", {}) || {};
        s = {};
        if (old.arrows === false) s.arrows = false;
        if (+old.width) s.width = +old.width;
        if (+old.opacity) s.opacity = +old.opacity;
      }
      // version 2: the mission is shown by default; an older saved "off" was only the old default
      if (!s.sv) { delete s.mission; s.sv = 2; }
      var out = { sv: 2 };
      Object.keys(DEFAULTS).forEach(function (k) { out[k] = s[k] === undefined ? DEFAULTS[k] : s[k]; });
      return out;
    },
    set: function (k, v) {
      var s = Settings.all();
      s[k] = v;
      Store.set(SETTINGS_KEY, s);
      listeners.forEach(function (fn) { fn(s, k); });
    },
    on: function (fn) { listeners.push(fn); }
  };
  var listeners = [];

  /* ---------------- Theme ---------------- */
  var THEME_KEY = "qgz-pz-theme";
  var mq = root.matchMedia ? root.matchMedia("(prefers-color-scheme: dark)") : null;
  function themePref() { var t = Store.get(THEME_KEY, "system"); return t === "light" || t === "dark" ? t : "system"; }
  function applyContrast() {
    var c = +Settings.all().contrast;
    if (!(c > 0)) c = 1;
    document.documentElement.style.setProperty("--x-c", Math.max(0.4, Math.min(1.6, c)));
  }
  function applyTheme() {
    var pref = themePref();
    var eff = pref === "system" ? (mq && mq.matches ? "dark" : "light") : pref;
    var html = document.documentElement;
    html.setAttribute("data-pz-theme", eff);
    html.setAttribute("data-pz-theme-pref", pref);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", eff === "dark" ? "#141726" : "#EAF3FF");
  }
  if (mq && mq.addEventListener) mq.addEventListener("change", applyTheme);
  applyTheme();
  applyContrast();

  /* ---------------- Interface texts (EN / DE) ---------------- */
  var UI = {
    en: {
      eyebrow: "Queen's Gambit Zürich · Puzzles", title: "Chess Puzzles",
      modes: { puzzles: "Puzzles", path: "Learning Path", "class": "Class Mode", basics: "Chess Fundamentals", assess: "Chess Skills Assessment" },
      // start screen: definitive texts (Adela, 24.12.2026), one description per card and nothing else
      tag: { puzzles: "Challenge yourself with interactive chess puzzles across different difficulty levels.", path: "Develop your chess understanding through structured, progressive lessons.", "class": "Explore chess positions and exercises together in a group learning environment." },
      // Under the three cards (the title is heard by screen readers only): the description opens with the info icon only
      begin: { title: "Find your starting point", info: "About {n}",
        basics: ["Start learning", "Completely new to chess? Learn from the beginning."], assess: ["Start assessment", "Already playing chess? Discover your starting level."] },
      retry: "Try again", offLang: "The other language needs an internet connection.",
      resume: "Continue", home: "All modes", back: "Back",
      theme: "Theme", light: "Light", dark: "Dark", system: "System", settings: "Settings", rotate: "Rotate board", appearance: "Appearance", close: "Close", contrast: "Contrast", reset: "Reset",
      loading: "Loading…", error: "The puzzles could not be loaded. Please reload the page.",
      credit: "Chess pieces: Colin M.L. Burnett (BSD licence). Move rules: chess.js (BSD licence).",
      acc: {
        title: "Account (optional)", btn: "Account", create: "Create free account", createLong: "Create your free account", mine: "My account", intro: "Without an account your progress stays in this browser. With an account it is saved and available on all your devices.",
        email: "Email", send: "Send sign-in link", sent: "Check your inbox and open the link, on this device or any other. This page signs in by itself.",
        have: "Already have an account? Enter the same email: you sign in and get your saved progress.",
        login: "Log in", signup: "Sign up", choose: "Log in or sign up", loginIntro: "You already have an account: enter its email.", signupIntro: "New here? Create a free account with your email.",
        sendLogin: "Send sign-in link", sendSignup: "Create account",
        secureH: "Secure sign-in", secure: "For your security, we use passwordless authentication. Check your email for a secure sign-in link to access your account and sync your progress.",
        noAccount: "There is no account with this email yet. Choose Sign up to create one.", tooMany: "Too many sign-in emails have been sent just now. Please try again in about an hour. Until then your progress stays safe in this browser.", waiting: "Waiting for the link from the email…",
        handed: "Almost done: go back to the page or app where you asked for the link. It signs in by itself.", handedHere: "Sign in here instead", handedGone: "You are already signed in on the page where you asked for the link. You can close this one.",
        outH: "Sign out", outTxt: "Your progress is saved in your account. Should a copy also stay in this browser?", outKeep: "Sign out, keep the copy", outClear: "Sign out and remove it from this browser", outTip: "Remove it on a computer that others use too.", outFail: "Your account could not be reached, so nothing was removed. Please try again when you are online.", cancel: "Cancel",
        askH: "Whose progress is this?", askTxt: "This browser holds the progress of another account. What would you like to see in your account?", askMine: "Only my own progress", askJoin: "Add this browser's progress to mine", askTip: "“Only my own progress” takes the other copy off this browser. It stays in the other account.",
        bad: "Please enter a valid email address.",
        stores: "Stored: your progress, results for review, skills and settings. No name, no tracking.", minors: "Under 16? Please ask a parent before creating an account.",
        privacy: "Privacy policy", signedIn: "Signed in as {e}", synced: "Synced {t}", syncing: "Syncing…", offline: "Offline: saved in this browser, synced later.",
        syncNow: "Sync now", place: "Find your starting point", signOut: "Sign out", del: "Delete account and data", delConfirm: "Delete your account and all saved data? The copy in this browser stays.", deleted: "Account and data deleted.",
        error: "That did not work. Please try again later."
      }
    },
    de: {
      eyebrow: "Queen's Gambit Zürich · Aufgaben", title: "Schachaufgaben",
      modes: { puzzles: "Puzzles", path: "Lernpfad", "class": "Klassenmodus", basics: "Schachgrundlagen", assess: "Schachkenntnisse einschätzen" },
      tag: { puzzles: "Fordere dich mit interaktiven Schachaufgaben in verschiedenen Schwierigkeitsstufen heraus.", path: "Entwickle dein Schachverständnis mit strukturierten Lektionen, die aufeinander aufbauen.", "class": "Entdecke Schachstellungen und Aufgaben gemeinsam mit anderen in der Gruppe." },
      begin: { title: "Finde deinen Startpunkt", info: "Über {n}",
        basics: ["Jetzt lernen", "Ganz neu im Schach? Lerne von Anfang an."], assess: ["Test starten", "Du spielst schon Schach? Finde dein Einstiegsniveau heraus."] },
      retry: "Noch einmal versuchen", offLang: "Für die andere Sprache brauchst du eine Internetverbindung.",
      resume: "Weitermachen", home: "Alle Modi", back: "Zurück",
      theme: "Design", light: "Hell", dark: "Dunkel", system: "System", settings: "Einstellungen", rotate: "Brett drehen", appearance: "Erscheinungsbild", close: "Schliessen", contrast: "Kontrast", reset: "Zurücksetzen",
      loading: "Wird geladen…", error: "Die Aufgaben konnten nicht geladen werden. Bitte lade die Seite neu.",
      credit: "Schachfiguren: Colin M.L. Burnett (BSD-Lizenz). Zugregeln: chess.js (BSD-Lizenz).",
      acc: {
        title: "Konto (freiwillig)", btn: "Konto", create: "Gratis registrieren", createLong: "Kostenloses Konto erstellen", mine: "Mein Konto", intro: "Ohne Konto bleibt dein Fortschritt in diesem Browser. Mit Konto wird er gespeichert und ist auf all deinen Geräten verfügbar.",
        email: "E-Mail", send: "Anmeldelink senden", sent: "Schau in dein Postfach und öffne den Link, auf diesem oder einem anderen Gerät. Diese Seite meldet dich von selbst an.",
        have: "Du hast schon ein Konto? Gib dieselbe E-Mail ein: Du wirst angemeldet und erhältst deinen gespeicherten Fortschritt.",
        login: "Anmelden", signup: "Registrieren", choose: "Anmelden oder registrieren", loginIntro: "Du hast schon ein Konto: Gib seine E-Mail-Adresse ein.", signupIntro: "Neu hier? Erstelle mit deiner E-Mail ein kostenloses Konto.",
        sendLogin: "Anmeldelink senden", sendSignup: "Konto erstellen",
        secureH: "Sichere Anmeldung", secure: "Zu deiner Sicherheit melden wir dich ohne Passwort an. In deiner E-Mail findest du einen sicheren Anmeldelink, mit dem du auf dein Konto zugreifst und deinen Fortschritt synchronisierst.",
        noAccount: "Mit dieser E-Mail gibt es noch kein Konto. Wähle Registrieren, um eines zu erstellen.", tooMany: "Gerade wurden zu viele Anmelde-E-Mails verschickt. Bitte versuch es in etwa einer Stunde noch einmal. Dein Fortschritt bleibt so lange sicher in diesem Browser.", waiting: "Warte auf den Link aus der E-Mail…",
        handed: "Fast fertig: Geh zurück zur Seite oder App, in der du den Link angefordert hast. Sie meldet dich von selbst an.", handedHere: "Stattdessen hier anmelden", handedGone: "Du bist bereits dort angemeldet, wo du den Link angefordert hast. Du kannst diese Seite schliessen.",
        outH: "Abmelden", outTxt: "Dein Fortschritt ist in deinem Konto gespeichert. Soll auch in diesem Browser eine Kopie bleiben?", outKeep: "Abmelden, Kopie behalten", outClear: "Abmelden und aus diesem Browser entfernen", outTip: "Entferne sie auf einem Computer, den auch andere benutzen.", outFail: "Dein Konto war nicht erreichbar, deshalb wurde nichts entfernt. Bitte versuch es noch einmal, wenn du online bist.", cancel: "Abbrechen",
        askH: "Wem gehört dieser Fortschritt?", askTxt: "In diesem Browser liegt der Fortschritt eines anderen Kontos. Was möchtest du in deinem Konto sehen?", askMine: "Nur meinen eigenen Fortschritt", askJoin: "Den Fortschritt dieses Browsers zu meinem hinzufügen", askTip: "«Nur meinen eigenen Fortschritt» entfernt die andere Kopie aus diesem Browser. Im anderen Konto bleibt sie erhalten.",
        bad: "Bitte gib eine gültige E-Mail-Adresse ein.",
        stores: "Gespeichert werden: dein Fortschritt, Ergebnisse für die Wiederholung, Fähigkeiten und Einstellungen. Kein Name, kein Tracking.", minors: "Unter 16? Frag bitte zuerst deine Eltern, bevor du ein Konto erstellst.",
        privacy: "Datenschutzerklärung", signedIn: "Angemeldet als {e}", synced: "Synchronisiert {t}", syncing: "Wird synchronisiert…", offline: "Offline: in diesem Browser gespeichert, wird später synchronisiert.",
        syncNow: "Jetzt synchronisieren", place: "Deinen Startpunkt finden", signOut: "Abmelden", del: "Konto und Daten löschen", delConfirm: "Dein Konto und alle gespeicherten Daten löschen? Die Kopie in diesem Browser bleibt.", deleted: "Konto und Daten gelöscht.",
        error: "Das hat nicht geklappt. Bitte versuch es später noch einmal."
      }
    }
  };

  var ICON = {
    puzzles: '<path d="M13 2 4.5 13.5H11L10 22l8.5-11.5H12L13 2Z"/>',
    basics: '<path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5Z"/><path d="M12 6.5v13"/>',
    assess: '<path d="M15.5 4.5H18a1.5 1.5 0 0 1 1.5 1.5v13.5A1.5 1.5 0 0 1 18 21H6a1.5 1.5 0 0 1-1.5-1.5V6A1.5 1.5 0 0 1 6 4.5h2.5"/><rect x="8.5" y="2.8" width="7" height="3.6" rx="1.2"/><path d="m8.6 13.6 2.5 2.5 4.5-4.8"/>',
    info: '<circle cx="12" cy="12" r="8.8"/><path d="M12 11v5.2"/><circle cx="12" cy="7.8" r=".6" fill="currentColor"/>',
    path: '<circle cx="6" cy="19" r="2.2"/><circle cx="18" cy="5" r="2.2"/><path d="M8.2 19H15a3.5 3.5 0 0 0 0-7H9a3.5 3.5 0 0 1 0-7h6.8"/>',
    "class": '<rect x="3" y="3.5" width="18" height="12.5" rx="1.6"/><path d="M8 20.5h8M12 16v4.5"/><path d="M8.5 12.5V9M12 12.5V7M15.5 12.5v-2"/>',
    back: '<path d="M15 5l-7 7 7 7"/>',
    rotate: '<path d="M4 7.6 7.6 4l3.6 3.6"/><path d="M7.6 4.4v11.2c0 2.3 1 3.7 3 4.2"/><path d="M20 16.4 16.4 20l-3.6-3.6"/><path d="M16.4 19.6V8.4c0-2.3-1-3.7-3-4.2"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    gear: '<circle cx="12" cy="12" r="3.2"/><path d="M19.4 13.5a7.6 7.6 0 0 0 0-3l2-1.5-2-3.4-2.3 1a7.4 7.4 0 0 0-2.6-1.5L14.2 2.6h-4l-.4 2.5a7.4 7.4 0 0 0-2.6 1.5l-2.3-1-2 3.4 2 1.5a7.6 7.6 0 0 0 0 3l-2 1.5 2 3.4 2.3-1a7.4 7.4 0 0 0 2.6 1.5l.4 2.5h4l.4-2.5a7.4 7.4 0 0 0 2.6-1.5l2.3 1 2-3.4Z"/>',
    moon: '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 7 7 0 1 0 20 14.5Z"/>',
    auto: '<rect x="3" y="4" width="18" height="12" rx="1.6"/><path d="M8 20h8M12 16v4"/><path d="M12 7v6" opacity=".0"/><path d="M12 6.5a3.5 3.5 0 0 0 0 7Z" fill="currentColor"/>'
  };
  function svg(name, cls) {
    return '<svg class="' + (cls || "pzx-ico") + '" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + ICON[name] + "</svg>";
  }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }

  /* A window on top of the page: title, close button, Escape, click beside it; Tab stays inside and
     the focus goes back to where it was. Returns { body, close }. */
  function dialog(o) {
    var from = document.activeElement, wrap = el("div", "pzx-dlg " + (o.cls || "")), id = "pzx-dlg-" + (dialog.n = (dialog.n || 0) + 1);
    var t = UI[o.lang || (document.documentElement.lang || "en").slice(0, 2)] || UI.en;
    wrap.innerHTML = '<div class="pzx-dlg__in" role="dialog" aria-modal="true" aria-labelledby="' + id + '" tabindex="-1"><div class="pzx-dlg__head"><h2 id="' + id + '">' + esc(o.title) + "</h2>" +
      '<button type="button" class="pzx-iconbtn" data-x aria-label="' + esc(t.close) + '">✕</button></div><div class="pzx-dlg__body"></div></div>';
    var box = wrap.firstChild, body = wrap.querySelector(".pzx-dlg__body"), open = true;
    body.innerHTML = o.html || "";
    function close() {
      if (!open) return;
      open = false; wrap.remove();
      document.documentElement.classList.remove("pzx-hasdlg");
      if (from && from.isConnected && from.focus) from.focus({ preventScroll: true });
      if (o.onClose) o.onClose();
    }
    wrap.addEventListener("click", function (e) { e.stopPropagation(); if (e.target === wrap || e.target.closest("[data-x]")) close(); });
    wrap.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { e.stopPropagation(); return close(); }
      if (e.key !== "Tab") return;
      var f = [].filter.call(wrap.querySelectorAll("button, a[href], input, select, [tabindex='0']"), function (x) { return !x.disabled && x.offsetParent; }), a = document.activeElement;
      if (e.shiftKey && (a === f[0] || a === box)) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && a === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    });
    document.body.appendChild(wrap);
    document.documentElement.classList.add("pzx-hasdlg");
    box.focus({ preventScroll: true });
    return { el: wrap, body: body, close: close };
  }
  /* "could not be loaded", with a button to try again */
  function failBox(box, text, lang, again) {
    box.innerHTML = '<div class="pzx-fail" role="alert"><p>' + esc(text) + '</p><button type="button" class="pzl-start">' + esc((UI[lang] || UI.en).retry) + "</button></div>";
    box.querySelector("button").addEventListener("click", again);
  }
  /* Choices that behave like radio buttons (Light/Dark/System, Drag/Click/Both ...): arrow keys move */
  document.addEventListener("keydown", function (e) {
    var d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key], r = d && e.target.closest && e.target.closest('[role="radiogroup"] [role="radio"]');
    if (!r) return;
    e.preventDefault();
    var g = r.closest('[role="radiogroup"]'), all = [].slice.call(g.querySelectorAll('[role="radio"]')), i = (all.indexOf(r) + d + all.length) % all.length, label = all[i].textContent + all[i].getAttribute("aria-label");
    all[i].click();
    var now = [].filter.call((g.isConnected ? g : document).querySelectorAll('[role="radio"]'), function (x) { return x.textContent + x.getAttribute("aria-label") === label; })[0];
    if (now) now.focus();
  });

  /* ---------------- Platform ---------------- */
  var MODES = ["puzzles", "path", "class"];                        // the three choices of the start screen
  var VIEWS = MODES.concat(["basics", "assess"]);                  // plus Chess Fundamentals and the Chess Skills Assessment

  function Platform(host) {
    this.host = host;
    this.lang = (document.documentElement.lang || "en").slice(0, 2) === "de" ? "de" : "en";
    this.t = UI[this.lang];
    this.views = {};
    this.mode = null;
    this.section = host.closest(".pzp") || host.parentNode;
  }

  Platform.prototype.start = function () {
    var self = this, t = this.t;
    this.host.innerHTML = "";
    this.rootEl = el("div", "pzx");
    this.host.appendChild(this.rootEl);

    // top bar: back to the start screen, mode name, theme
    this.bar = el("div", "pzx-bar");
    this.bar.innerHTML =
      '<button type="button" class="pzx-back" data-home>' + svg("back") + '<span>' + esc(t.home) + "</span></button>" +
      '<span class="pzx-bar__mode" data-mode-name></span>' +
      '<span class="pzx-bar__gap"></span>' +
      // Settings (top right): Appearance for every mode, plus the settings of the open mode
      '<div class="pzx-set">' +
      '<button type="button" class="pzx-iconbtn pzt-gear pzx-setbtn" data-setbtn aria-expanded="false" aria-label="' + esc(t.settings) + '" title="' + esc(t.settings) + '">' + svg("gear") + "</button>" +
      '<div class="pzt-pop pzx-setpop" data-setpop role="dialog" aria-label="' + esc(t.settings) + '" hidden>' +
      '<div class="pzt-pop__head"><strong>' + esc(t.settings) + '</strong><button type="button" class="pzx-iconbtn" data-setclose aria-label="' + esc(t.close) + '">✕</button></div>' +
      '<div class="pzt-row pzt-row--seg pzx-setpop__theme"><span>' + esc(t.appearance) + '</span>' +
      '<div class="pzx-theme" role="radiogroup" aria-label="' + esc(t.appearance) + '">' +
      ["light", "dark", "system"].map(function (k) {
        return '<button type="button" role="radio" class="pzx-theme__opt" data-theme="' + k + '" title="' + esc(t[k]) + '" aria-label="' + esc(t[k]) + '">' +
          svg(k === "light" ? "sun" : k === "dark" ? "moon" : "auto") + "</button>";
      }).join("") + "</div></div>" +
      '<div class="pzt-row pzt-row--range pzx-setpop__contrast"><span class="pzx-setpop__ctop"><span>' + esc(t.contrast) + '</span><button type="button" class="pzx-linkbtn" data-contrastreset>' + esc(t.reset) + '</button></span>' +
      '<input type="range" min="0.4" max="1.6" step="0.05" data-contrast aria-label="' + esc(t.contrast) + '" value="' + Settings.all().contrast + '"></div>' +
      '<div data-modeset></div>' +
      "</div></div>" +
      // Rotate board: only while a board of Puzzles or the Learning Path is open (css); turns the view, nothing else
      '<button type="button" class="pzx-iconbtn pzx-rotate" data-rotate aria-label="' + esc(t.rotate) + '" title="' + esc(t.rotate) + '">' + svg("rotate") + "</button>";
    this.rootEl.appendChild(this.bar);
    this.bar.querySelector("[data-rotate]").addEventListener("click", function () { var v = self.views[self.mode]; if (v && v.rotate) v.rotate(); });
    (function () {
      var sb = self.bar.querySelector("[data-setbtn]"), sp = self.bar.querySelector("[data-setpop]"), wrap = self.bar.querySelector(".pzx-set");
      function close() { if (sp.classList.contains("is-inline")) return; sp.hidden = true; sb.setAttribute("aria-expanded", "false"); self.emitSettings("close"); }
      sb.addEventListener("click", function (e) { e.stopPropagation(); if (!sp.hidden) return close(); if (self.closeAccount) self.closeAccount(); sp.hidden = false; sb.setAttribute("aria-expanded", "true"); });
      sp.querySelector("[data-setclose]").addEventListener("click", close);
      document.addEventListener("click", function (e) { if (!sp.hidden && e.target.isConnected && !wrap.contains(e.target)) close(); });
      sp.addEventListener("keydown", function (e) { if (e.key === "Escape" && !sp.classList.contains("is-inline")) { close(); sb.focus(); } });
      self.closeSettings = close;
      self.setPop = sp; self.setWrap = wrap;
      // Contrast: separation between page, cards and panels (texts, board and brand colours stay)
      var cr = sp.querySelector("[data-contrast]"), rs = sp.querySelector("[data-contrastreset]");
      function showReset() { rs.hidden = Math.abs(+cr.value - 1) < 0.001; }
      cr.addEventListener("input", function () { Settings.set("contrast", +cr.value); applyContrast(); showReset(); });
      rs.addEventListener("click", function (e) { e.preventDefault(); cr.value = 1; Settings.set("contrast", 1); applyContrast(); showReset(); });
      Settings.on(function () { var v = Settings.all().contrast; if (+cr.value !== v) cr.value = v; applyContrast(); showReset(); });
      showReset();
    })();
    this.buildAccount();
    this.bar.querySelector("[data-home]").addEventListener("click", function () { self.show(null); });
    [].forEach.call(this.bar.querySelectorAll("[data-theme]"), function (b) {
      b.addEventListener("click", function () { Store.set(THEME_KEY, b.dataset.theme); applyTheme(); self.renderTheme(); });
    });
    this.renderTheme();

    // start screen: three equal choices, Find your starting point, install section (phones and tablets);
    // on phones the account buttons and Settings are the row above (top bar)
    this.home = el("div", "pzx-home");
    this.buildHomeAccount();
    var grid = el("div", "pzx-modes");
    MODES.forEach(function (m) {
      var b = el("button", "pzx-mode pzx-mode--" + m);
      b.type = "button";
      b.dataset.mode = m;
      b.innerHTML = '<span class="pzx-mode__icon">' + svg(m) + "</span>" +
        '<span class="pzx-mode__name">' + esc(t.modes[m]) + "</span>" +
        '<span class="pzx-mode__tag">' + esc(t.tag[m]) + "</span>" +
        '<span class="pzx-mode__resume" data-resume hidden>' + esc(t.resume) + "</span>";
      b.addEventListener("click", function () { self.show(m); });
      grid.appendChild(b);
    });
    this.home.appendChild(grid);
    this.buildBegin();
    this.rootEl.appendChild(this.home);
    // Installable app: a section under the modes on phones and tablets, a button in the top bar on computers
    if (root.QGZInstall && root.QGZInstall.mobile()) root.QGZInstall.mount(this.home, this.lang, root.QGZPuzzles && root.QGZPuzzles.nativeInstall);
    else if (root.QGZPuzzles && root.QGZPuzzles.installButton) {
      var slot = el("span", "pzx-install");
      this.bar.insertBefore(slot, this.bar.querySelector(".pzx-bar__gap").nextSibling);
      root.QGZPuzzles.installButton(slot, this.lang);
    }

    this.stage = el("div", "pzx-stage");
    this.rootEl.appendChild(this.stage);

    // another tab has saved progress: take it over
    root.addEventListener("storage", function (e) {
      var v = e.key === "qgz-pz-path" ? self.views.path : e.key === "qgz-pz-basics" ? self.views.basics : null;
      if (v && v.external) v.external();
      if (!self.mode && e.key && e.key.indexOf("qgz-pz-") === 0) self.renderResume();
    });
    // offline: the other language opens only if its page is stored too (see the service workers below)
    document.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest("a[data-lang-link]");
      if (!a || root.navigator.onLine !== false || !root.caches) return;
      e.preventDefault();
      var url = a.getAttribute("href");
      root.caches.match(url.split("?")[0]).then(function (hit) { if (hit) root.location.href = url; else root.alert(self.t.offLang); });
    });
    root.addEventListener("popstate", function () { self.fromUrl(true); });
    this.fromUrl(false);
  };

  /* ---------------- Optional account (js/puzzles/sync.js) ---------------- */
  Platform.prototype.buildAccount = function () {
    var self = this, S = root.QGZSync, a = this.t.acc;
    if (!S || !S.enabled) return;
    var wrap = el("div", "pzx-acc");
    wrap.innerHTML = '<button type="button" class="pzx-iconbtn pzx-acc__btn" aria-expanded="false" aria-label="' + esc(a.btn) + '" title="' + esc(a.btn) + '">' + svg("user") + '<span class="pzx-acc__dot" hidden></span></button>' +
      '<div class="pzx-acc__pop" role="dialog" aria-label="' + esc(a.title) + '" hidden></div>';
    this.bar.insertBefore(wrap, this.bar.querySelector(".pzx-set"));
    var btn = wrap.querySelector("button"), pop = wrap.querySelector(".pzx-acc__pop");
    btn.addEventListener("click", function (e) { e.stopPropagation(); pop.hidden = !pop.hidden; btn.setAttribute("aria-expanded", pop.hidden ? "false" : "true"); self.accView = null; if (!pop.hidden) { if (self.closeSettings) self.closeSettings(); self.renderAccount(); fit(); var f = pop.querySelector("input, button"); if (f && !phone()) f.focus(); } });
    // Phones: the panel spans the screen width under the top bar and stays inside the part of the
    // screen that the keyboard leaves free (visual viewport). It is moved to <body> while it is open
    // on a phone: inside the sticky top bar (which has a backdrop filter) Safari on iPhone uses the
    // bar as the panel's frame and cuts it off.
    var vv = root.visualViewport, phone = function () { return root.matchMedia && root.matchMedia("(max-width: 719px)").matches; };
    function place() {
      if (self.accInline) {
        if (pop.parentNode !== self.accInline) self.accInline.appendChild(pop);
        pop.classList.remove("pzx-acc__pop--sheet"); pop.classList.add("is-inline");
        return;
      }
      pop.classList.remove("is-inline");
      if (pop.parentNode !== wrap && pop.parentNode !== document.body) wrap.appendChild(pop);
      var onBody = pop.parentNode === document.body, want = phone() && !pop.hidden;
      if (want && !onBody) document.body.appendChild(pop);
      else if (!want && onBody) wrap.appendChild(pop);
      pop.classList.toggle("pzx-acc__pop--sheet", want);
    }
    function fit() {
      place();
      if (pop.hidden || self.accInline) { pop.style.top = pop.style.maxHeight = ""; return; }
      if (!phone()) { pop.style.top = pop.style.maxHeight = ""; return; }
      var vTop = vv ? vv.offsetTop : 0, vH = vv ? vv.height : root.innerHeight;
      var from = btn.getClientRects().length || !self.homeAcc ? btn : self.homeAcc;   // phones, start screen: under the account buttons
      var top = Math.max(vTop + 8, Math.min(from.getBoundingClientRect().bottom + 8, vTop + vH - 160));
      pop.style.top = Math.round(top) + "px";
      pop.style.maxHeight = Math.max(140, Math.round(vTop + vH - top - 8)) + "px";
    }
    var obs = root.MutationObserver && new root.MutationObserver(function () { if (pop.hidden) fit(); });
    if (obs) obs.observe(pop, { attributes: true, attributeFilter: ["hidden"] });
    if (vv) { vv.addEventListener("resize", fit); vv.addEventListener("scroll", fit); }
    root.addEventListener("resize", fit);
    pop.addEventListener("focusin", function () { setTimeout(fit, 300); });
    document.addEventListener("click", function (e) { if (!pop.hidden && !self.accInline && e.target.isConnected && !wrap.contains(e.target) && !pop.contains(e.target)) { pop.hidden = true; btn.setAttribute("aria-expanded", "false"); } });
    this.accPop = pop; this.accFit = fit; this.accDot = wrap.querySelector(".pzx-acc__dot");
    // just signed in: kept for this tab, because the page may start again in between ("Only my own progress")
    var IN = "qgz-pz-in", justIn = false;
    try { justIn = root.sessionStorage.getItem(IN) === "1" && !!S.session(); } catch (e) { /* ignore */ }
    var entered = function (on) { justIn = on; try { if (on) root.sessionStorage.setItem(IN, "1"); else root.sessionStorage.removeItem(IN); } catch (e) { /* ignore */ } };
    function close(back) { if (pop.hidden || self.accInline) return; pop.hidden = true; self.accView = null; btn.setAttribute("aria-expanded", "false"); if (back) (btn.getClientRects().length || !self.accFrom ? btn : self.accFrom).focus(); }
    this.closeAccount = close;
    pop.addEventListener("keydown", function (e) { if (e.key === "Escape") { e.stopPropagation(); close(true); } });
    btn.addEventListener("keydown", function (e) { if (e.key === "Escape") close(true); });
    S.on(function (state) {
      if (state === "cleared") return root.location.reload();      // the progress of this browser was taken off: start again
      if (state === "ask" && pop.hidden) { pop.hidden = false; btn.setAttribute("aria-expanded", "true"); fit(); }
      self.accDot.hidden = !S.session();
      self.renderHomeAccount();
      if (state === "in") entered(true);
      if (state === "out") entered(false);
      if (!pop.hidden && !self.accHold) self.renderAccount();
      if (state === "synced" && justIn && !S.foreign()) {
        entered(false);
        if (S.changed) self.refreshViews();
        if (root.QGZPlacement) root.QGZPlacement.onboarding(self);       // a new account: how would you like to begin?
      }
      if (state === "synced" && self.afterSync) self.afterSync();
    });
    this.accDot.hidden = !S.session();
    // back from the sign-in link, or a saved session: sync once at the start
    S.fromUrl().then(function (r) {
      if (r === "handed") { self.handed = true; pop.hidden = false; btn.setAttribute("aria-expanded", "true"); self.renderAccount(); fit(); return false; }
      if (r) entered(true);
      return S.sync();
    }).then(function (ok) { if (ok && S.changed) self.refreshViews(); });
    // a sign-in link was asked here and not opened yet: keep waiting for it
    if (S.waiting()) S.waitHandoff();
  };
  /* Opens the account panel, on Sign up or Log in when nobody is signed in */
  Platform.prototype.openAccount = function (mode) {
    var b = this.bar.querySelector(".pzx-acc__btn"), self = this;
    if (!b) return;
    if (mode) this.accMode = mode;
    setTimeout(function () { if (self.accPop.hidden) b.click(); else self.renderAccount(); }, 0);
  };
  /* Start screen, under the three modes: Chess Fundamentals and Chess Skills Assessment, two equal cards.
     The description of a card opens and closes with its info icon (click, tap or keyboard). */
  Platform.prototype.buildBegin = function () {
    var self = this, t = this.t, B = t.begin, s = el("section", "pzx-begin"), open = null;
    s.setAttribute("aria-labelledby", "pzx-begin-t");
    s.innerHTML = '<h2 id="pzx-begin-t" class="pz-visually-hidden">' + esc(B.title) + '</h2><div class="pzx-begin__cards">' + ["basics", "assess"].map(function (k) {
      var n = t.modes[k];
      return '<div class="pzx-start"><span class="pzx-start__ico">' + svg(k) + "</span><h3>" + esc(n) + "</h3>" +
        '<button type="button" class="pzx-start__i" data-info aria-expanded="false" aria-controls="pzx-info-' + k + '" aria-label="' + esc(B.info.replace("{n}", n)) + '">' + svg("info") + "</button>" +
        '<p class="pzx-start__pop" id="pzx-info-' + k + '" role="status" hidden>' + esc(B[k][1]) + "</p>" +
        '<button type="button" class="pzx-inst__btn pzx-start__go" data-begin="' + k + '" aria-label="' + esc(n + ": " + B[k][0]) + '">' + esc(B[k][0]) + "</button></div>";
    }).join("") + "</div>";
    function set(b) {
      if (open) { open.setAttribute("aria-expanded", "false"); open.nextSibling.hidden = true; }
      open = b === open ? null : b;
      if (open) { open.setAttribute("aria-expanded", "true"); open.nextSibling.hidden = false; open.nextSibling.scrollIntoView({ block: "nearest" }); }
    }
    s.addEventListener("click", function (e) {
      var i = e.target.closest("[data-info]"), g = e.target.closest("[data-begin]");
      if (i) return set(i);
      if (g) { set(null); self.show(g.dataset.begin); }
    });
    s.addEventListener("keydown", function (e) { if (e.key === "Escape" && open) { var b = open; set(null); b.focus(); } });
    document.addEventListener("click", function (e) { if (open && !open.parentNode.contains(e.target)) set(null); });
    this.home.appendChild(s);
  };
  /* Start screen on phones: Create free account and Log in, or My account when signed in, in one frame
     at the left of Settings; on wider screens one button beside the account icon. */
  Platform.prototype.buildHomeAccount = function () {
    var S = root.QGZSync, self = this;
    if (!S || !S.enabled || !this.accPop) return;
    this.homeAcc = el("div", "pzx-home__acc pzx-pair");
    this.bar.insertBefore(this.homeAcc, this.bar.querySelector(".pzx-acc"));
    this.homeCreate = el("button", "pzx-create", '<span class="pzx-create__l">' + esc(this.t.acc.createLong) + '</span><span class="pzx-create__s">' + esc(this.t.acc.create) + "</span>");
    this.homeCreate.type = "button";
    this.homeCreate.addEventListener("click", function () { self.openAccount("signup"); });
    this.bar.insertBefore(this.homeCreate, this.bar.querySelector(".pzx-acc"));
    this.homeAcc.addEventListener("click", function (e) {
      var b = e.target.closest("[data-acc]");
      if (!b) return;
      self.accFrom = b;
      self.openAccount(b.dataset.acc === "mine" ? null : b.dataset.acc);
    });
    this.renderHomeAccount();
  };
  Platform.prototype.renderHomeAccount = function () {
    if (!this.homeAcc) return;
    var a = this.t.acc, on = !!root.QGZSync.session();
    this.homeCreate.hidden = on;
    if (this.homeAcc.dataset.on === String(on)) return;
    this.homeAcc.dataset.on = on;
    this.homeAcc.classList.toggle("pzx-pair--one", on);
    this.homeAcc.innerHTML = on ? '<button type="button" class="pzx-inst__btn" data-acc="mine">' + esc(a.mine) + "</button>" :
      '<button type="button" class="pzx-inst__btn pzx-inst__btn--main" data-acc="signup">' + esc(a.create) + '</button><button type="button" class="pzx-inst__btn" data-acc="login">' + esc(a.login) + "</button>";
    this.accFrom = this.homeAcc.querySelector("button");
  };
  Platform.prototype.renderAccount = function () {
    var self = this, S = root.QGZSync, a = this.t.acc, pop = this.accPop, s = S.session();
    var priv = this.lang === "de" ? "/datenschutz/" : "/en/privacy/";
    var head = function (h) { return '<div class="pzx-acc__top"><strong class="pzx-acc__h">' + esc(h) + '</strong><button type="button" class="pzx-iconbtn pzx-acc__x" data-accx aria-label="' + esc(self.t.close) + '">✕</button></div>'; };
    var html = function (h) { pop.innerHTML = h; var x = pop.querySelector("[data-accx]"); if (x) x.addEventListener("click", function (e) { e.stopPropagation(); if (self.closeAccount) self.closeAccount(true); }); };
    if (!s && this.handed) {
      html(head(a.title) + '<p class="pzx-acc__msg" role="status">' + esc(a.handed) + '</p><button type="button" class="pzl-ghost" data-here>' + esc(a.handedHere) + "</button>");
      pop.querySelector("[data-here]").addEventListener("click", function (e) {
        e.stopPropagation();
        var m = pop.querySelector(".pzx-acc__msg"), b = this;
        b.disabled = true; m.textContent = "…";
        S.takeBack().then(function (ok) { self.handed = false; if (ok) return self.renderAccount(); m.textContent = a.handedGone; b.remove(); }, function () { m.textContent = a.error; b.disabled = false; });
      });
      return;
    }
    if (s && S.foreign()) {
      html(head(a.askH) + "<p>" + esc(a.signedIn.replace("{e}", s.email || "")) + "</p><p>" + esc(a.askTxt) + '</p><div class="pzx-acc__col"><button type="button" class="pzl-start" data-ask="mine">' + esc(a.askMine) + '</button><button type="button" class="pzl-ghost" data-ask="join">' + esc(a.askJoin) + '</button></div><p class="pzx-acc__small">' + esc(a.askTip) + "</p>");
      [].forEach.call(pop.querySelectorAll("[data-ask]"), function (b) {
        b.addEventListener("click", function (e) { e.stopPropagation(); S.choose(b.dataset.ask).then(function () { self.renderAccount(); self.refreshViews(); }); });
      });
      return;
    }
    if (s && this.accView === "out") {
      html(head(a.outH) + "<p>" + esc(a.outTxt) + '</p><div class="pzx-acc__col"><button type="button" class="pzl-start" data-keep>' + esc(a.outKeep) + '</button><button type="button" class="pzl-ghost" data-clear>' + esc(a.outClear) + '</button></div><p class="pzx-acc__small">' + esc(a.outTip) + '</p><p class="pzx-acc__msg" role="status"></p><button type="button" class="pzx-linkbtn" data-cancel>' + esc(a.cancel) + "</button>");
      pop.querySelector("[data-keep]").addEventListener("click", function (e) { e.stopPropagation(); self.accView = null; S.signOut(); });
      pop.querySelector("[data-cancel]").addEventListener("click", function (e) { e.stopPropagation(); self.accView = null; self.renderAccount(); });
      pop.querySelector("[data-clear]").addEventListener("click", function (e) {
        e.stopPropagation();
        self.accHold = true;                             // the sync's own messages do not replace this panel
        S.signOutAndClear().then(function (ok) { self.accHold = false; if (!ok) { var m = pop.querySelector(".pzx-acc__msg"); if (m) m.textContent = a.outFail; } });
      });
      return;
    }
    if (!s) {
      var mode = this.accMode || (S.known() || S.waiting() ? "login" : "signup"), login = mode === "login";
      html(head(a.title) + '<p>' + esc(a.intro) + '</p>' +
        '<div class="pzx-acc__tabs" role="radiogroup" aria-label="' + esc(a.choose) + '">' +
        '<button type="button" role="radio" data-accmode="login" aria-checked="' + login + '">' + esc(a.login) + "</button>" +
        '<button type="button" role="radio" data-accmode="signup" aria-checked="' + !login + '">' + esc(a.signup) + "</button></div>" +
        '<p class="pzx-acc__lead">' + esc(login ? a.loginIntro : a.signupIntro) + "</p>" +
        '<form class="pzx-acc__form" novalidate><label><span class="pzx-vh">' + esc(a.email) + '</span><input type="email" required autocomplete="email" placeholder="' + esc(a.email) + '"></label>' +
        '<button type="submit" class="pzl-start">' + esc(login ? a.sendLogin : a.sendSignup) + '</button></form>' +
        '<div class="pzx-acc__msg" role="status" aria-live="polite"></div>' +
        '<p class="pzx-acc__small">' + esc(a.stores) + (login ? "" : " " + esc(a.minors)) + ' <a href="' + priv + '">' + esc(a.privacy) + "</a></p>");
      var f = pop.querySelector("form"), msg = pop.querySelector(".pzx-acc__msg");
      var secure = function () { msg.innerHTML = '<strong class="pzx-acc__ok">' + esc(a.secureH) + "</strong><span>" + esc(a.secure) + "</span>"; };
      [].forEach.call(pop.querySelectorAll("[data-accmode]"), function (b) {
        b.addEventListener("click", function (e) {
          e.stopPropagation();
          var v = f.querySelector("input").value;
          self.accMode = b.dataset.accmode; self.renderAccount();
          var inp = pop.querySelector(".pzx-acc__form input"); if (inp) inp.value = v;
        });
      });
      f.addEventListener("submit", function (e) {
        e.preventDefault();
        var v = f.querySelector("input").value.trim();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) { msg.textContent = a.bad; return; }
        msg.textContent = "…";
        S.sendLink(v, !login).then(function () { if (login) secure(); else msg.textContent = a.sent; }, function (err) {
          var st = +String(err && err.message || "").replace(/\D+/g, "");
          msg.textContent = login && (st === 400 || st === 422) ? a.noAccount : st === 429 ? a.tooMany : a.error;
        });
      });
      if (S.waiting()) { if (login) secure(); else msg.textContent = a.sent + " " + a.waiting; }
      return;
    }
    var when = S.lastSync() ? new Date(S.lastSync()).toLocaleString(this.lang === "de" ? "de-CH" : "en-GB", { dateStyle: "short", timeStyle: "short" }) : "";
    var st = S.state === "syncing" ? a.syncing : S.state === "offline" ? a.offline : when ? a.synced.replace("{t}", when) : "";
    html(head(a.title) + '<p>' + esc(a.signedIn.replace("{e}", s.email || "")) + '</p><p class="pzx-acc__msg" role="status">' + esc(st) + "</p>" +
      '<div class="pzx-acc__row"><button type="button" class="pzl-ghost" data-sync>' + esc(a.syncNow) + '</button><button type="button" class="pzl-ghost" data-out>' + esc(a.signOut) + "</button></div>" +
      '<p><button type="button" class="pzx-linkbtn" data-place>' + esc(a.place) + "</button></p>" +
      '<button type="button" class="pzx-acc__del" data-del>' + esc(a.del) + '</button><p class="pzx-acc__small"><a href="' + priv + '">' + esc(a.privacy) + "</a></p>");
    pop.querySelector("[data-sync]").addEventListener("click", function () { S.sync().then(function (ok) { if (ok) self.refreshViews(); }); });
    pop.querySelector("[data-place]").addEventListener("click", function (e) { e.stopPropagation(); if (self.closeAccount) self.closeAccount(); if (root.QGZPlacement) root.QGZPlacement.onboarding(self, true); });
    pop.querySelector("[data-out]").addEventListener("click", function (e) { e.stopPropagation(); self.accView = "out"; self.renderAccount(); });
    pop.querySelector("[data-del]").addEventListener("click", function () {
      if (!root.confirm(a.delConfirm)) return;
      S.deleteAccount().then(function () { pop.querySelector(".pzx-acc__msg") && (pop.innerHTML = "<p>" + esc(a.deleted) + "</p>"); }, function () { var m = pop.querySelector(".pzx-acc__msg"); if (m) m.textContent = a.error; });
    });
  };
  /* After a sync the saved data may have changed: rebuild the modes that are not in use */
  Platform.prototype.refreshViews = function () {
    var self = this;
    Object.keys(this.views).forEach(function (k) {
      if (k === "class" || (k === self.mode && self.views[k].busy && self.views[k].busy())) return;
      var v = self.views[k];
      if (v.el) v.el.remove();
      delete self.views[k];
    });
    if (this.mode && !this.views[this.mode]) this.views[this.mode] = this.mount(this.mode, null, this.mode === "basics" ? new URLSearchParams(root.location.search).get("ex") : null);
    if (!this.mode) this.renderResume();
    applyTheme(); this.renderTheme();
    applyContrast();
    var cr = this.bar.querySelector("[data-contrast]"); if (cr) cr.value = Settings.all().contrast;
  };

  Platform.prototype.renderTheme = function () {
    var pref = themePref();
    [].forEach.call(this.bar.querySelectorAll("[data-theme]"), function (b) {
      b.setAttribute("aria-checked", b.dataset.theme === pref ? "true" : "false");
    });
  };

  Platform.prototype.renderResume = function () {
    var has = {
      puzzles: !!(Store.get("qgz-pz-training", null) || {}).current,
      path: !!(Store.get("qgz-pz-path", null) || {}).last,
      "class": !!(Store.get("qgz-pz-class", null) || {}).id
    };
    [].forEach.call(this.home.querySelectorAll("[data-mode]"), function (b) {
      b.querySelector("[data-resume]").hidden = !has[b.dataset.mode];
    });
  };

  Platform.prototype.fromUrl = function (pop) {
    var q = new URLSearchParams(root.location.search);
    var m = q.get("mode");
    var legacy = q.get("p");
    if (!m && legacy) m = q.get("class") === "1" ? "class" : "path";
    if (!m && q.get("class") === "1") m = "class";
    if (VIEWS.indexOf(m) < 0) m = null;
    this.show(m, { fromUrl: true, pop: pop, exercise: legacy, resume: m === "path" || m === "basics" ? q.get("ex") : null });
  };

  Platform.prototype.show = function (mode, o) {
    o = o || {};
    var self = this;
    if (this.mode === "class" && mode !== "class" && this.views["class"]) {
      this.views["class"].destroy();
      delete this.views["class"];
    }
    if (this.views.assess && (mode !== "assess" || !o.pop)) { this.views.assess.el.remove(); delete this.views.assess; }   // always a new assessment
    this.inlinePanels(null);
    this.mode = mode;
    this.rootEl.setAttribute("data-view", mode || "home");
    if (this.section) this.section.setAttribute("data-pzx-view", mode || "home");
    this.home.hidden = !!mode;
    this.stage.hidden = !mode;
    this.bar.querySelector("[data-mode-name]").textContent = mode ? this.t.modes[mode] : "";
    [].forEach.call(this.bar.querySelectorAll("[data-modeset] > [data-for]"), function (x) { x.hidden = x.getAttribute("data-for") !== mode; });
    if (this.closeSettings) this.closeSettings();
    Object.keys(this.views).forEach(function (k) { if (self.views[k].el) self.views[k].el.hidden = k !== mode; });
    if (!mode) this.renderResume();
    if (mode && !this.views[mode]) this.views[mode] = this.mount(mode, o.exercise, o.resume, o.test);
    else if (mode) {
      if (this.views[mode].shown) this.views[mode].shown();
      if (o.pop && this.views[mode].goTo) this.views[mode].goTo(o.resume);      // browser Back and Forward: map or exercise
    }
    if (!o.pop) this.setUrl(mode, o.fromUrl, o.resume || (mode && this.views[mode].exercise && this.views[mode].exercise()));
    this.updateLangLinks();
    if (o.goal && this.views.puzzles && this.views.puzzles.goal) this.views.puzzles.goal(o.goal);
    if (o.unit && this.views.path && this.views.path.unit) this.views.path.unit(o.unit);
    if (o.skills && this.views.path && this.views.path.skills) this.views.path.skills();
    if (!o.fromUrl) {
      var top = this.section ? this.section.getBoundingClientRect().top + root.pageYOffset - 80 : 0;
      if (root.pageYOffset > top) root.scrollTo({ top: Math.max(0, top) });
    }
  };

  /* Phones, Learning Path "More": Account and Settings shown as open panels inside host
     (the same panels as in the top bar, with all their functions). null gives them back. */
  Platform.prototype.inlinePanels = function (host) {
    var sp = this.setPop, pop = this.accPop;
    if (host) {
      host.innerHTML = "";
      if (pop) { var a = el("div", "pzl-more__card pzl-more__card--acc"); host.appendChild(a); this.accInline = a; pop.hidden = false; this.renderAccount(); this.accFit(); }
      if (sp) { var s = el("div", "pzl-more__card pzl-more__card--set"); host.appendChild(s); s.appendChild(sp); sp.classList.add("is-inline"); sp.hidden = false; }
      return;
    }
    if (sp && sp.classList.contains("is-inline")) {
      sp.classList.remove("is-inline"); sp.hidden = true; this.setWrap.appendChild(sp);
      this.bar.querySelector("[data-setbtn]").setAttribute("aria-expanded", "false");
      this.emitSettings("close");
    }
    if (pop && this.accInline) { this.accInline = null; pop.hidden = true; this.accFit(); }
  };

  /* A mode adds its own settings to the Settings menu (shown only in that mode) */
  Platform.prototype.addSettings = function (mode, node) {
    var slot = this.bar.querySelector("[data-modeset]"), old = slot.querySelector('[data-for="' + mode + '"]');
    if (old) old.remove();   // a rebuilt view brings its section again
    node.setAttribute("data-for", mode);
    node.hidden = this.mode !== mode;
    slot.appendChild(node);
  };
  Platform.prototype.emitSettings = function () { /* hook for modes */ };
  Platform.prototype.mount = function (mode, exercise, resume, test) {
    var self = this, box = el("div", "pzx-view pzx-view--" + mode);
    this.stage.appendChild(box);
    var ctx = { lang: this.lang, store: Store, settings: Settings, ui: this.t, platform: this, exercise: exercise, resume: resume, test: test };
    var api = { el: box };
    if (mode === "puzzles" && root.QGZTraining) api = root.QGZTraining.mount(box, ctx) || api;
    if (mode === "puzzles") api.busy = function () { return true; };   // never rebuilt under the player's hands
    if (mode === "path" && root.QGZPath) api = root.QGZPath.mount(box, ctx) || api;
    if (mode === "basics" && root.QGZBasics) api = root.QGZBasics.mount(box, ctx) || api;
    if (mode === "assess" && root.QGZPlacement) api = root.QGZPlacement.mount(box, ctx) || api;
    if (mode === "class" && root.QGZPuzzles) api = mountClass(box, ctx, function () { self.show(null); }) || api;
    api.el = api.el || box;
    return api;
  };

  /* URL: ?mode=... (keeps old links working, drops their parameters once read) */
  Platform.prototype.setUrl = function (mode, replace, ex) {
    try {
      var u = new URL(root.location.href);
      ["p", "class", "track", "ex"].concat(mode === "puzzles" ? [] : ["puzzle"]).forEach(function (k) { u.searchParams.delete(k); });
      if (mode) u.searchParams.set("mode", mode); else u.searchParams.delete("mode");
      if (ex) u.searchParams.set("ex", ex);
      var url = u.pathname + u.search + u.hash;
      if (url === root.location.pathname + root.location.search + root.location.hash) return;
      if (replace) root.history.replaceState({ pzx: mode }, "", url);
      else root.history.pushState({ pzx: mode }, "", url);
    } catch (e) { /* ignore */ }
  };
  /* Learning Path: the open exercise is part of the address (?ex=...), so reloading the page or changing
     the language comes back to it, and the browser's Back leads from an exercise to the map */
  Platform.prototype.inExercise = function () { return !!new URLSearchParams(root.location.search).get("ex"); };
  /* Chess Fundamentals: back from a step to the list of topics */
  Platform.prototype.leaveExercise = function () {
    if (root.history.state && root.history.state.run) root.history.back(); else this.exerciseUrl(null);
  };
  Platform.prototype.exerciseUrl = function (id, push) {
    if (this.mode !== "path" && this.mode !== "basics") return;
    try {
      var u = new URL(root.location.href), st = root.history.state || {};
      if (id) u.searchParams.set("ex", id); else u.searchParams.delete("ex");
      var url = u.pathname + u.search + u.hash;
      if (push) root.history.pushState({ pzx: this.mode, run: true }, "", url);
      else root.history.replaceState(id ? st : { pzx: this.mode }, "", url);
    } catch (e) { /* ignore */ }
    this.updateLangLinks();
  };
  /* EN/DE switch keeps the open mode and exercise (progress itself is shared by both languages) */
  Platform.prototype.updateLangLinks = function () {
    var mode = this.mode, q = new URLSearchParams(root.location.search), ex = (mode === "path" || mode === "basics") && q.get("ex"), pz = mode === "puzzles" && q.get("puzzle");
    [].forEach.call(document.querySelectorAll("a[data-lang-link]"), function (a) {
      var base = a.getAttribute("href").split("?")[0];
      a.setAttribute("href", base + (mode ? "?mode=" + mode : "") + (ex ? "&ex=" + encodeURIComponent(ex) : "") + (pz ? "&puzzle=" + encodeURIComponent(pz) : ""));
    });
  };

  /* ---------------- Class Mode: the existing group-lesson view ---------------- */
  var CLASS_KEY = "qgz-pz-class";
  function mountClass(box, ctx, onExit) {
    var t = ctx.ui;
    box.innerHTML = '<p class="pzx-loading">' + esc(t.loading) + "</p>";
    var saved = Store.get(CLASS_KEY, {}) || {};
    var app = root.QGZPuzzles.mount(box, {
      url: dataUrl(), lang: ctx.lang, platform: "class",
      startId: ctx.exercise || saved.id,
      boardInput: saved.boardInput, textOff: saved.textOff, flipped: saved.flipped,
      onChange: function (st) { Store.set(CLASS_KEY, st); },
      onExit: onExit
    });
    return { el: box, destroy: function () { app.destroy(); box.remove(); } };
  }
  function dataUrl() {
    var host = document.querySelector("[data-pz-app]");
    return (host && host.getAttribute("data-pz-data")) || "/data/puzzles.json";
  }

  /* ---------------- Training time (qgz-pz-activity) ----------------
     Only real training counts: Puzzles, or an exercise running in the Learning Path; the page
     visible and in front; some input (mouse, touch, keys) in the last 3 minutes. Time is kept as the
     minutes of each local day in which at least 20 seconds were trained ("540-562,600" = 9:00-9:22
     and 10:00). Minutes are a set: two tabs or two devices training at the same time count each
     minute once (merged as a union when syncing). Sessions, active days and the weekly increase
     are derived from these minutes; nothing is invented for the time before this was recorded. */
  var ACT_KEY = "qgz-pz-activity", IDLE = 180000, TICK = 5000, MIN_SEC = 20, GAP = 10;
  function dayKey(d) { return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function parseMins(str) {
    var out = {};
    String(str || "").split(",").forEach(function (r) {
      if (!r) return;
      var ab = r.split("-"), a = +ab[0], b = ab.length > 1 ? +ab[1] : a;
      for (var m = a; m <= b && m < 1440; m++) if (m >= 0) out[m] = 1;
    });
    return out;
  }
  function packMins(set) {
    var ms = Object.keys(set).map(Number).sort(function (x, y) { return x - y; }), out = [], i = 0;
    while (i < ms.length) {
      var a = ms[i], b = a;
      while (i + 1 < ms.length && ms[i + 1] === b + 1) { b = ms[++i]; }
      out.push(a === b ? String(a) : a + "-" + b); i++;
    }
    return out.join(",");
  }
  function mergeActivity(a, b) {
    if (!a) return b; if (!b) return a;
    var out = { m: {}, sk: {}, _t: Math.max(a._t || 0, b._t || 0) };
    [a.m || {}, b.m || {}].forEach(function (m) {
      Object.keys(m).forEach(function (d) { out.m[d] = packMins(Object.assign(parseMins(out.m[d]), parseMins(m[d]))); });
    });
    [a.sk || {}, b.sk || {}].forEach(function (sk) {
      Object.keys(sk).forEach(function (k) { var x = out.sk[k], y = sk[k]; out.sk[k] = !x || (y.at || 0) > (x.at || 0) ? y : x; });
    });
    return out;
  }
  var Activity = {
    key: ACT_KEY, merge: mergeActivity, parse: parseMins,
    get: function () { var a = Store.get(ACT_KEY, null) || {}; a.m = a.m || {}; a.sk = a.sk || {}; return a; },
    /* add trained minutes (minute-of-day numbers) to a day, re-reading the store so other tabs are kept */
    addMinutes: function (day, mins) {
      var a = Activity.get(), set = parseMins(a.m[day]), n = Object.keys(set).length;
      mins.forEach(function (m) { set[m] = 1; });
      if (Object.keys(set).length === n) return;
      a.m[day] = packMins(set);
      Store.set(ACT_KEY, a);
    },
    stats: function (now) {
      now = now || new Date();
      var a = Activity.get(), all = [], days = 0, week = 0;
      var monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() + 6) % 7));
      Object.keys(a.m).sort().forEach(function (d) {
        var ms = Object.keys(parseMins(a.m[d])).map(Number);
        if (!ms.length) return;
        days++;
        var p = d.split("-"), base = new Date(+p[0], +p[1] - 1, +p[2]);
        if (base >= monday) week += ms.length;
        var t0 = base.getTime() / 60000;
        ms.forEach(function (m) { all.push(t0 + m); });
      });
      all.sort(function (x, y) { return x - y; });
      var sessions = 0;
      all.forEach(function (m, i) { if (!i || m - all[i - 1] > GAP) sessions++; });
      return { minutes: all.length, week: week, days: days, sessions: sessions, avg: sessions ? Math.round(all.length / sessions) : 0 };
    },
    /* monthly snapshot of the skills, for the change since last month */
    /* Monthly skill snapshot. snap = { v: shown values, m: method, p: points, c: programme size per area }.
       Returns { prev: last month's snapshot or null, cur: this month's }. With method 2 the first
       snapshot of a month also keeps c0, the programme size at its start, so a larger programme can be
       shown during the month. Snapshots of an older method are never compared with newer ones. */
    skillSnapshot: function (snap) {
      var now = new Date(), k = now.getFullYear() + "-" + ("0" + (now.getMonth() + 1)).slice(-2), a = Activity.get();
      var prev = Object.keys(a.sk).filter(function (x) { return x < k; }).sort().pop();
      var cur = a.sk[k], next = { at: Date.now(), v: snap.v, m: snap.m, p: snap.p, c: snap.c };
      next.c0 = cur && cur.m === snap.m && cur.c0 ? cur.c0 : snap.c;
      var same = cur && JSON.stringify([cur.v, cur.m, cur.p, cur.c, cur.c0]) === JSON.stringify([next.v, next.m, next.p, next.c, next.c0]);
      if (!same) { a.sk[k] = next; Store.set(ACT_KEY, a); cur = next; }
      return { prev: prev ? a.sk[prev] : null, cur: cur };
    }
  };
  /* The tracker: counts engaged seconds per minute and saves a minute once it has 20 seconds */
  function startTracker(platform) {
    if (root.__qgzTracker) return;
    root.__qgzTracker = true;
    var lastInput = Date.now(), bucket = {}, saved = {};
    ["pointerdown", "keydown", "touchstart", "wheel", "mousemove"].forEach(function (ev) {
      document.addEventListener(ev, function () { lastInput = Date.now(); }, { passive: true, capture: true });
    });
    function training() {
      var m = platform.mode;
      if (m === "puzzles") return true;
      if (m === "path") return !!document.querySelector(".pzl.is-running");
      if (m === "basics") return !!document.querySelector(".pzs");
      return false;
    }
    setInterval(function () {
      var now = Date.now();
      if (document.visibilityState !== "visible" || (document.hasFocus && !document.hasFocus())) return;
      if (now - lastInput > IDLE || !training()) return;
      var d = new Date(now), day = dayKey(d), min = d.getHours() * 60 + d.getMinutes(), k = day + "|" + min;
      bucket[k] = (bucket[k] || 0) + TICK / 1000;
      if (bucket[k] >= MIN_SEC && !saved[k]) { saved[k] = 1; Activity.addMinutes(day, [min]); }
      // forget old buckets
      if (Object.keys(bucket).length > 30) Object.keys(bucket).slice(0, 15).forEach(function (x) { delete bucket[x]; });
    }, TICK);
  }

  root.QGZPz = { Store: Store, Settings: Settings, UI: UI, esc: esc, el: el, applyTheme: applyTheme, dataUrl: dataUrl, Activity: Activity, dialog: dialog, failBox: failBox };

  function auto() {
    var host = document.querySelector("[data-pz-app]");
    if (!host || host.dataset.pzManual) return;
    var pf = new Platform(host);
    pf.start();
    startTracker(pf);
    // Offline support for the installed app (scope: this page's folder)
    if ("serviceWorker" in root.navigator && root.location.protocol === "https:" && /\/$/.test(root.location.pathname)) {
      // after the page has loaded, so that filling the offline copy never slows it down
      var reg = function () { 
        root.navigator.serviceWorker.register("sw.js").catch(function () { /* offline support unavailable */ });
        // the page of the other language too, so that EN / DE also works offline
        var a = document.querySelector("a[data-lang-link]:not([aria-current])"), dir = a && a.getAttribute("href").split("?")[0];
        if (dir && /\/(aufgaben|puzzles)\/$/.test(dir)) root.navigator.serviceWorker.register(dir + "sw.js").catch(function () { /* not needed online */ });
      };
      if (document.readyState === "complete") reg(); else root.addEventListener("load", reg);
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", auto); else auto();
})(window);
