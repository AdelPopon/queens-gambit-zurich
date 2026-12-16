/* ==========================================================================
   QGZ Kids · School course registration page (/kids/kurs/<id>/, /en/kids/course/<id>/)
   --------------------------------------------------------------------------
   Lesson dates, open/closed and whether prices are published come from the
   school course Google Apps Script (QGZ_CONFIG.schoolCourses.endpoint, Courses
   tab of the Sheet). Prices are calculated with js/kids-parents.js
   (window.QGZKidsPrice), the same rules as the parent price calculator; the
   script computes them again and never charges more than shown. A success
   message is shown ONLY when the script confirms the rows were stored.
   ========================================================================== */
(function () {
  "use strict";

  var root = document.querySelector("[data-scr]");
  if (!root) return;

  var CONFIG = window.QGZ_CONFIG || {};
  var LANG = document.documentElement.lang === "de" ? "de" : "en";
  var SC = CONFIG.schoolCourses || {};
  var ENDPOINT = SC.endpoint;
  var COURSE = root.getAttribute("data-course-id");
  var Price = window.QGZKidsPrice;
  var MAX_CHILDREN = 5;

  var $ = function (sel, el) { return (el || root).querySelector(sel); };
  var $$ = function (sel, el) { return Array.prototype.slice.call((el || root).querySelectorAll(sel)); };
  var form = $("[data-scr-form]"), done = $("[data-scr-success]"), closedBox = $("[data-scr-closed]");
  var loading = $("[data-scr-loading]"), alertBox = $("[data-scr-alert]"), submit = $("[data-scr-submit]");
  var firstSel = $("[data-scr-first]"), lessonsIn = $("[data-scr-lessons]"), stepper = $("[data-scr-stepper]");
  var childrenBox = $("[data-scr-children]"), addBtn = $("[data-scr-add]"), childTpl = $("[data-scr-child]");
  var summary = $("[data-scr-summary]"), totalLine = $("[data-scr-total-line]");

  var msgs = {};
  var tpl = $("[data-scr-messages]");
  (tpl && tpl.content ? tpl.content : root).querySelectorAll("[data-msg]").forEach(function (m) {
    msgs[m.getAttribute("data-msg")] = m.textContent.replace(/\s+/g, " ").trim();
  });
  function msg(key, vars) {
    return (msgs[key] || "").replace(/\{(\w+)\}/g, function (m, k) { return vars && vars[k] != null ? vars[k] : m; });
  }

  var MONTHS = {
    en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
    de: ["Jan.", "Feb.", "März", "Apr.", "Mai", "Juni", "Juli", "Aug.", "Sept.", "Okt.", "Nov.", "Dez."]
  };
  var DAYS = { en: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"], de: ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"] };
  function parts(iso) { return iso.split("-").map(Number); }
  function dShort(iso) { var p = parts(iso); return LANG === "de" ? p[2] + ". " + MONTHS.de[p[1] - 1] : p[2] + " " + MONTHS.en[p[1] - 1]; }
  function dLong(iso) {
    var p = parts(iso), wd = DAYS[LANG][new Date(p[0], p[1] - 1, p[2]).getDay()];
    return wd + ", " + (LANG === "de" ? p[2] + ". " + MONTHS.de[p[1] - 1] + " " + p[0] : p[2] + " " + MONTHS.en[p[1] - 1] + " " + p[0]);
  }

  var course = null, minLessons = 5, openedAt = Date.now();

  function showClosed(key) {
    loading.hidden = true; form.hidden = true;
    closedBox.textContent = msg(key); closedBox.hidden = false;
  }

  /* ----- Lessons ----- */
  function remaining() {
    var first = firstSel.value;
    return course.lessons.filter(function (d) { return d >= first; });
  }
  function plan() { var c = $('input[name="plan"]:checked'); return c ? c.value : "year"; }
  function lessonCount() {
    var rem = remaining().length;
    if (plan() === "year") return rem;
    var n = parseInt(lessonsIn.value, 10);
    return isNaN(n) ? NaN : n;
  }
  function lessonsOk() {
    var rem = remaining().length, n = lessonCount();
    return plan() === "year" ? rem > 0 : n >= minLessons && n < rem;
  }

  function renderLessons() {
    var rem = remaining();
    var canShort = rem.length > minLessons;
    $("[data-scr-year-hint]").textContent = msg("yearHint", { n: rem.length, from: dShort(rem[0]), to: dShort(rem[rem.length - 1]) });
    $("[data-scr-lessons-hint]").textContent = canShort ? msg("lessonsHint", { min: minLessons }) : msg("lessonsShort", { min: minLessons });
    var lessonsRadio = $('input[name="plan"][value="lessons"]');
    lessonsRadio.disabled = !canShort;
    if (!canShort && lessonsRadio.checked) $('input[name="plan"][value="year"]').checked = true;
    lessonsIn.min = minLessons; lessonsIn.max = Math.max(minLessons, rem.length - 1);
    if (!lessonsIn.value || +lessonsIn.value >= rem.length) lessonsIn.value = Math.min(Math.max(minLessons, 10), rem.length - 1);
    stepper.hidden = plan() !== "lessons";
    var n = lessonCount(), list = $("[data-scr-dates]");
    list.innerHTML = "";
    rem.forEach(function (d, i) {
      var li = document.createElement("li");
      li.textContent = dShort(d);
      if (!(i < n)) li.className = "is-off";
      list.appendChild(li);
    });
    var err = $('[data-error-for="lessons"]');
    if (plan() === "lessons" && !lessonsOk()) { err.textContent = msg("lessons", { min: minLessons, max: rem.length - 1 }); err.hidden = false; }
    else err.hidden = true;
    renderPrice();
  }

  /* ----- Children ----- */
  function childBoxes() { return $$("[data-scr-child-box]", childrenBox); }
  var childSeq = 0;
  function addChild() {
    if (childBoxes().length >= MAX_CHILDREN) return;
    var node = childTpl.content.firstElementChild.cloneNode(true);
    var k = ++childSeq;
    $$("[data-name]", node).forEach(function (el) {
      var nm = el.getAttribute("data-name");
      if (el.type === "radio") el.name = "exp-" + k;
      else { el.id = "scr-c" + k + "-" + nm; var lab = $('[data-for="' + nm + '"]', node); if (lab) lab.setAttribute("for", el.id); }
      el.addEventListener("input", renderPrice); el.addEventListener("change", renderPrice);
    });
    $("[data-scr-remove]", node).addEventListener("click", function () { node.remove(); renumber(); renderPrice(); });
    childrenBox.appendChild(node);
    renumber(); renderPrice();
    return node;
  }
  function renumber() {
    var boxes = childBoxes();
    boxes.forEach(function (b, i) {
      $("[data-scr-child-title]", b).textContent = boxes.length > 1 ? msg("childN", { n: i + 1 }) : msg("child1");
      $("[data-scr-remove]", b).hidden = boxes.length < 2;
    });
    addBtn.hidden = boxes.length >= MAX_CHILDREN;
  }
  function readChildren() {
    return childBoxes().map(function (b) {
      var exp = $('[data-name="experience"]:checked', b);
      return { box: b, first: $('[data-name="first"]', b).value.trim(), last: $('[data-name="last"]', b).value.trim(),
        cls: $('[data-name="cls"]', b).value, experience: exp ? exp.value : "" };
    });
  }

  /* ----- Price ----- */
  var shownTotal = null;
  function renderPrice() {
    if (!course) return;
    var n = lessonCount(), kids = childBoxes().length, lines = $("[data-scr-lines]"), saving = $("[data-scr-saving]");
    lines.innerHTML = ""; shownTotal = null;
    if (!lessonsOk() || !kids) { summary.hidden = true; totalLine.hidden = true; return; }
    summary.hidden = false;
    if (!course.publishPrices || !Price) {
      $("[data-scr-total]").textContent = msg("noPrice", { n: n });
      saving.hidden = true; totalLine.hidden = true; return;
    }
    var r = Price.calculate(n, kids, plan() === "year");
    shownTotal = r.total;
    var names = readChildren();
    r.children.forEach(function (c, i) {
      var li = document.createElement("li");
      var nm = names[i] && names[i].first ? names[i].first : (kids > 1 ? msg("childN", { n: i + 1 }) : msg("child1"));
      li.textContent = msg("line", { child: nm, n: n, per: Price.chf(c.perLesson), price: Price.chf(c.total) }) + (i > 0 ? " " + msg("siblingNote") : "");
      lines.appendChild(li);
    });
    $("[data-scr-total]").textContent = msg("total", { price: Price.chf(r.total) });
    saving.hidden = !(r.saved > 0);
    saving.textContent = msg("saving", { saving: Price.chf(r.saved), full: Price.chf(r.fullPrice) });
    totalLine.textContent = msg("totalShort", { n: n, price: Price.chf(r.total) }); totalLine.hidden = false;
  }

  /* ----- Validation and submit ----- */
  function setError(el, key, show) {
    if (!el) return;
    el.textContent = show ? msg(key) : ""; el.hidden = !show;
  }
  function validate() {
    var ok = true, firstBad = null;
    var bad = function (el, errEl, key) { setError(errEl, key, true); ok = false; if (!firstBad) firstBad = el; if (el && el.setAttribute) el.setAttribute("aria-invalid", "true"); };
    $$("[aria-invalid]").forEach(function (el) { el.removeAttribute("aria-invalid"); });
    $$(".reg-field__error").forEach(function (e) { if (e.getAttribute("data-error-for") !== "lessons") e.hidden = true; });
    if (!lessonsOk()) { ok = false; firstBad = firstBad || lessonsIn; renderLessons(); }
    readChildren().forEach(function (c) {
      var b = c.box;
      if (!/\p{L}/u.test(c.first)) bad($('[data-name="first"]', b), $('[data-error-for="childFirst"]', b), "childFirst");
      if (!/\p{L}/u.test(c.last)) bad($('[data-name="last"]', b), $('[data-error-for="childLast"]', b), "childLast");
      if (!c.cls) bad($('[data-name="cls"]', b), $('[data-error-for="class"]', b), "class");
      if (!c.experience) bad($('[data-name="experience"]', b), $('[data-error-for="experience"]', b), "experience");
    });
    var f = form.elements;
    if (!/\p{L}/u.test(f.parentFirst.value)) bad(f.parentFirst, $('[data-error-for="parentFirst"]'), "parentFirst");
    if (!/\p{L}/u.test(f.parentLast.value)) bad(f.parentLast, $('[data-error-for="parentLast"]'), "parentLast");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email.value.trim())) bad(f.email, $('[data-error-for="email"]'), "email");
    var ph = f.phone.value.trim();
    if (!/^\+?[0-9 ()\/.\-]{6,25}$/.test(ph) || ph.replace(/\D/g, "").length < 7) bad(f.phone, $('[data-error-for="phone"]'), "phone");
    if (!$('input[name="photo"]:checked')) bad($('input[name="photo"]'), $('[data-error-for="photo"]'), "photo");
    if (!f.terms.checked) bad(f.terms, $('[data-error-for="terms"]'), "terms");
    if (!f.consent.checked) bad(f.consent, $('[data-error-for="consent"]'), "consent");
    if (firstBad && firstBad.focus) firstBad.focus();
    return ok;
  }

  function showAlert(text) { alertBox.textContent = text; alertBox.hidden = false; alertBox.focus(); }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    alertBox.hidden = true;
    if (!validate()) return;
    var f = form.elements, kids = readChildren();
    var body = {
      courseId: COURSE, lang: LANG, plan: plan(), lessons: plan() === "lessons" ? lessonCount() : null,
      firstLesson: firstSel.value,
      children: kids.map(function (c) { return { first: c.first, last: c.last, cls: +c.cls, experience: c.experience }; }),
      parentFirst: f.parentFirst.value.trim(), parentLast: f.parentLast.value.trim(),
      email: f.email.value.trim(), phone: f.phone.value.trim(),
      photo: ($('input[name="photo"]:checked') || {}).value || "", notes: f.notes.value.trim(),
      terms: f.terms.checked, consent: f.consent.checked, marketing: f.marketing.checked,
      expectedTotal: shownTotal, website: f.website.value, elapsedMs: Date.now() - openedAt   // bots submit instantly
    };
    submit.disabled = true;
    var label = submit.textContent; submit.textContent = msg("sending");
    // text/plain avoids a CORS preflight; Apps Script answers with JSON.
    fetch(ENDPOINT, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(body), redirect: "follow" })
      .then(function (r) { return r.json(); })
      .then(function (res) {
        submit.disabled = false; submit.textContent = label;
        if (res && res.ok && res.stored) {
          var first = kids.map(function (c) { return c.first; });
          var names = first.length < 2 ? first[0] : first.slice(0, -1).join(", ") + " " + msg("and") + " " + first[first.length - 1];
          var wait = res.status === "waitlist";
          $("[data-scr-done-title]").textContent = msg(wait ? "doneTitleWait" : "doneTitle");
          $("[data-scr-done-text]").textContent = msg(wait ? "doneWait" : "done", { children: names, isAre: msg(first.length > 1 ? "are" : "is"), email: body.email });
          form.hidden = true; done.hidden = false; done.focus();
          window.scrollTo({ top: root.getBoundingClientRect().top + window.pageYOffset - 80, behavior: "smooth" });
          return;
        }
        var code = res && res.code;
        if (code === "price") { load().then(function () { showAlert(msg("price")); }); return; }
        if (code === "invalid") { showAlert(msg(res.field && msgs[res.field] ? res.field : "invalid")); return; }
        showAlert(msg(code === "duplicate" ? "duplicate" : code === "closed" ? "closed" : code === "rate" ? "rate" : "server"));
      })
      .catch(function () { submit.disabled = false; submit.textContent = label; showAlert(msg("network")); });
  });

  $("[data-scr-another]").addEventListener("click", function () {
    childBoxes().forEach(function (b) { b.remove(); });
    addChild();
    done.hidden = true; form.hidden = false; openedAt = Date.now();
    $('[data-name="first"]', childrenBox).focus();
  });

  /* ----- Load the course ----- */
  function load() {
    var url = ENDPOINT + (ENDPOINT.indexOf("?") < 0 ? "?" : "&") + "course=" + encodeURIComponent(COURSE);
    return fetch(url, { cache: "no-store", redirect: "follow" })
      .then(function (r) { return r.json(); })
      .then(function (res) {
        if (!res || !res.ok || !res.course) { showClosed("closed"); return; }
        course = res.course;
        minLessons = course.minLessons || 5;
        $("[data-scr-prices]").hidden = !course.publishPrices;
        if (!course.open || !course.lessons.length) { showClosed("closed"); return; }
        var keep = firstSel.value;
        firstSel.innerHTML = "";
        course.lessons.forEach(function (d) {
          var o = document.createElement("option"); o.value = d; o.textContent = dLong(d); firstSel.appendChild(o);
        });
        if (keep && course.lessons.indexOf(keep) >= 0) firstSel.value = keep;
        loading.hidden = true; form.hidden = false;
        if (course.full) { closedBox.textContent = msg("full"); closedBox.hidden = false; closedBox.classList.add("is-info"); }
        renderLessons();
      })
      .catch(function () { showClosed("network"); });
  }

  firstSel.addEventListener("change", renderLessons);
  $$('input[name="plan"]').forEach(function (r) { r.addEventListener("change", renderLessons); });
  lessonsIn.addEventListener("input", renderLessons);
  $$("[data-scr-step]").forEach(function (b) {
    b.addEventListener("click", function () {
      var v = parseInt(lessonsIn.value, 10) || minLessons, rem = remaining().length;
      lessonsIn.value = Math.min(rem - 1, Math.max(minLessons, v + +b.getAttribute("data-scr-step")));
      renderLessons();
    });
  });
  addBtn.addEventListener("click", function () { var n = addChild(); if (n) $('[data-name="first"]', n).focus(); });
  addChild();

  if (!ENDPOINT || SC.open === false) { showClosed("soon"); return; }
  load();
})();
