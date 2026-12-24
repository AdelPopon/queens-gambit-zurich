/* QGZ Chess Puzzles: "Your chess app, always at hand" (start screen, phones and tablets only).
   A section under the three modes with two buttons:
     Install app      the browser's own installation where it offers one (Android), else the guide
     How to install   the guide: numbered steps with icons for this device and this browser
   Nothing opens by itself. In the installed app the section is not there. */
(function (root) {
  "use strict";

  /* In the texts *...* marks a label as it is written in the browser (shown bold) */
  var UI = {
    en: {
      title: "Your chess app, always at hand.", sub: "Add QGZ to your Home Screen for instant access.",
      install: "Install app", how: "How to install", guide: "How to install", close: "Close", ok: "Got it",
      on: { safari: "Safari on {d}", chrome: "Chrome on {d}", edge: "Edge on {d}", firefox: "Firefox on {d}", samsung: "Samsung Internet", other: "{d}", inapp: "You are inside another app" },
      shareSafari: "Tap *Share*. If you don't see it, tap *•••* first.",
      shareChrome: "Tap *Share* at the right of the address bar.",
      shareMenu: "Open the browser menu and tap *Share*.",
      shareOther: "Tap *Share* in your browser or in its menu.",
      addIos: "Scroll down and tap *Add to Home Screen*.",
      confirmIos: "Tap *Add*. If you see the switch *Open as Web App*, leave it on.",
      menuDots: "Tap the menu *⋮* next to the address bar.", menuSamsung: "Tap the menu *☰* at the bottom right.", menuOther: "Open the menu of your browser.",
      addChrome: "Tap *Add to Home screen* or *Install app*.", addSamsung: "Tap *Add page to*, then *Home screen*.",
      confirmAndroid: "Confirm with *Install* or *Add*.",
      done: "Open QGZ from your Home Screen, like any other app.",
      inMenu: "Tap *•••* or *⋮* in the corner of this screen.",
      inOpenIos: "Choose *Open in Safari* or *Open in browser*.", inOpenAndroid: "Choose *Open in Chrome* or *Open in browser*.",
      inAgain: "There, tap *Install app* on this page again."
    },
    de: {
      the: "dem ", title: "Deine Schach-App, immer griffbereit.", sub: "Füge QGZ zu deinem Startbildschirm hinzu und leg sofort los.",
      install: "App installieren", how: "So geht's", guide: "So installierst du die App", close: "Schliessen", ok: "Verstanden",
      on: { safari: "Safari auf {d}", chrome: "Chrome auf {d}", edge: "Edge auf {d}", firefox: "Firefox auf {d}", samsung: "Samsung Internet", other: "{d}", inapp: "Du bist gerade in einer anderen App" },
      shareSafari: "Tippe auf *Teilen*. Falls du es nicht siehst, tippe zuerst auf *•••*.",
      shareChrome: "Tippe rechts in der Adressleiste auf *Teilen*.",
      shareMenu: "Öffne das Browsermenü und tippe auf *Teilen*.",
      shareOther: "Tippe in deinem Browser oder in seinem Menü auf *Teilen*.",
      addIos: "Scrolle nach unten und tippe auf *Zum Home-Bildschirm*.",
      confirmIos: "Tippe auf *Hinzufügen*. Siehst du einen Schalter für die Web-App, lass ihn eingeschaltet.",
      menuDots: "Tippe neben der Adressleiste auf das Menü *⋮*.", menuSamsung: "Tippe unten rechts auf das Menü *☰*.", menuOther: "Öffne das Menü deines Browsers.",
      addChrome: "Tippe auf *Zum Startbildschirm hinzufügen* oder *App installieren*.", addSamsung: "Tippe auf *Seite hinzufügen zu* und dann auf *Startbildschirm*.",
      confirmAndroid: "Bestätige mit *Installieren* oder *Hinzufügen*.",
      done: "Öffne QGZ vom Startbildschirm aus, wie jede andere App.",
      inMenu: "Tippe in der Ecke dieses Bildschirms auf *•••* oder *⋮*.",
      inOpenIos: "Wähle *In Safari öffnen* oder *Im Browser öffnen*.", inOpenAndroid: "Wähle *In Chrome öffnen* oder *Im Browser öffnen*.",
      inAgain: "Tippe dort auf dieser Seite noch einmal auf *App installieren*."
    }
  };
  var ICON = {
    phone: '<rect x="6.5" y="2.5" width="11" height="19" rx="2.6"/><path d="M10.8 5h2.4"/><path d="M12 9v5.5m0 0-2.2-2.2M12 14.5l2.2-2.2M9.6 17.6h4.8"/>',
    download: '<path d="M12 3.5v11m0 0-4-4m4 4 4-4M5 17v3h14v-3"/>',
    share: '<path d="M12 15V3.5m0 0L8.2 7.3M12 3.5l3.8 3.8"/><path d="M8 10.5H6v10h12v-10h-2"/>',
    dots: '<circle cx="12" cy="5" r="1.3" fill="currentColor"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/><circle cx="12" cy="19" r="1.3" fill="currentColor"/>',
    menu: '<path d="M4.5 7h15M4.5 12h15M4.5 17h15"/>',
    add: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8.5v7M8.5 12h7"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    browser: '<circle cx="12" cy="12" r="8.5"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>'
  };
  function svg(k) { return '<svg class="pzx-ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + ICON[k] + "</svg>"; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function rich(s) { return esc(s).replace(/\*([^*]+)\*/g, "<strong>$1</strong>"); }

  /* Device and browser: { os: "ios" | "android" | null, name, browser } */
  function device() {
    var n = root.navigator, ua = n.userAgent || "";
    var ipad = /ipad/i.test(ua) || (n.platform === "MacIntel" && n.maxTouchPoints > 1);
    var os = ipad || /iphone|ipod/i.test(ua) ? "ios" : /android/i.test(ua) ? "android" : null;
    var inapp = /instagram|fban|fbav|fb_iab|messenger|line\/|linkedinapp|snapchat|pinterest|tiktok|musical_ly|bytedance|gsa\//i.test(ua) ||
      (os === "android" && /; wv\)/.test(ua)) || (os === "ios" && !ipad && !/safari\//i.test(ua));
    var b = inapp ? "inapp" : /edgios|edga\//i.test(ua) ? "edge" : /fxios|firefox/i.test(ua) ? "firefox" : /samsungbrowser/i.test(ua) ? "samsung" :
      /opt\/|opr\/|opera|duckduckgo|ddg\/|brave|vivaldi|yabrowser|ucbrowser/i.test(ua) ? "other" : /crios|chrome\//i.test(ua) ? "chrome" : os === "ios" ? "safari" : "other";
    return { os: os, name: ipad ? "iPad" : os === "ios" ? "iPhone" : "Android", browser: b };
  }
  function installed() {
    var mm = root.matchMedia;
    return !!root.navigator.standalone || !!(mm && ["standalone", "fullscreen", "minimal-ui"].some(function (m) { return mm.call(root, "(display-mode: " + m + ")").matches && !document.fullscreenElement; }));
  }
  /* The steps for a device: [icon, text] */
  function steps(d, t) {
    if (d.browser === "inapp") return [["dots", t.inMenu], ["browser", d.os === "ios" ? t.inOpenIos : t.inOpenAndroid], ["download", t.inAgain]];
    if (d.os === "ios") return [
      ["share", { safari: t.shareSafari, chrome: t.shareChrome, edge: t.shareMenu, firefox: t.shareMenu }[d.browser] || t.shareOther],
      ["add", t.addIos], ["check", t.confirmIos], ["phone", t.done]];
    return [
      d.browser === "samsung" ? ["menu", t.menuSamsung] : d.browser === "chrome" || d.browser === "firefox" ? ["dots", t.menuDots] : ["menu", t.menuOther],
      ["add", d.browser === "samsung" ? t.addSamsung : t.addChrome], ["check", t.confirmAndroid], ["phone", t.done]];
  }

  function openGuide(t, back) {
    var d = device(), dlg = document.createElement("dialog");
    dlg.className = "pzx-guide";
    dlg.setAttribute("aria-labelledby", "pzx-guide-t");
    dlg.innerHTML = '<div class="pzx-guide__in"><div class="pzx-guide__head"><div><h2 id="pzx-guide-t">' + esc(t.guide) + "</h2><p>" + esc(t.on[d.browser].replace("{d}", (t.the && d.os === "ios" && d.browser !== "other" ? t.the : "") + d.name)) + "</p></div>" +
      '<button type="button" class="pzx-iconbtn" data-x aria-label="' + esc(t.close) + '">' + svg("close") + "</button></div>" +
      '<ol class="pzx-guide__steps">' + steps(d, t).map(function (s, i) {
        return '<li><span class="pzx-guide__ico">' + svg(s[0]) + '<span class="pzx-guide__n" aria-hidden="true">' + (i + 1) + "</span></span><span>" + rich(s[1]) + "</span></li>";
      }).join("") + "</ol>" +
      '<button type="button" class="pzx-inst__btn pzx-inst__btn--main" data-ok>' + esc(t.ok) + "</button></div>";
    document.body.appendChild(dlg);
    function close() { if (dlg.open && dlg.close) dlg.close(); else gone(); }
    function gone() { if (!dlg.isConnected) return; dlg.remove(); if (back && back.isConnected) back.focus({ preventScroll: true }); }
    dlg.addEventListener("close", gone);                       // also Esc and the back gesture
    dlg.addEventListener("click", function (e) { if (e.target === dlg) close(); });   // outside the panel
    dlg.querySelector("[data-x]").addEventListener("click", close);
    dlg.querySelector("[data-ok]").addEventListener("click", close);
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute("open", "");
    return close;
  }

  root.QGZInstall = {
    UI: UI, device: device, installed: installed,
    mobile: function () { return !!device().os; },
    /* native = { ready(), prompt() } from app.js (the browser's own installation, where it exists) */
    mount: function (host, lang, native) {
      if (!device().os || installed()) return null;
      var t = UI[lang] || UI.en, closeGuide = null;
      var s = document.createElement("section");
      s.className = "pzx-inst";
      s.setAttribute("aria-labelledby", "pzx-inst-t");
      s.innerHTML = '<div class="pzx-inst__head"><span class="pzx-inst__ico">' + svg("phone") + '</span><div><h2 id="pzx-inst-t">' + esc(t.title) + "</h2><p>" + esc(t.sub) + "</p></div></div>" +
        '<div class="pzx-inst__btns"><button type="button" class="pzx-inst__btn pzx-inst__btn--main" data-install>' + svg("download") + "<span>" + esc(t.install) + "</span></button>" +
        '<button type="button" class="pzx-inst__btn" data-how aria-haspopup="dialog">' + esc(t.how) + "</button></div>";
      host.appendChild(s);
      var main = s.querySelector("[data-install]"), how = s.querySelector("[data-how]");
      main.addEventListener("click", function () {
        if (native && native.ready()) native.prompt();
        else closeGuide = openGuide(t, main);
      });
      how.addEventListener("click", function () { closeGuide = openGuide(t, how); });
      root.addEventListener("appinstalled", function () { s.hidden = true; if (closeGuide) closeGuide(); });
      return s;
    }
  };
})(window);
