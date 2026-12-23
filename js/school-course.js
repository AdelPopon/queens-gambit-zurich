/* ==========================================================================
   QGZ Kids · School course registration (/kids/kurs/, /en/kids/course/)
   --------------------------------------------------------------------------
   One page for all schools, two steps:
     1. school, child (name, age), parent (name, email, phone);
     2. the school's course (day, time, place, remaining lesson dates), the
        booking (next 5 lessons, or until the end of the school year −10%),
        more children, price, conditions → register.
   The open schools and their lesson dates come from the school course Apps
   Script (QGZ_CONFIG.schoolCourses.endpoint, Courses tab of the Sheet).
   Prices: js/kids-parents.js (window.QGZKidsPrice), the same rules as the
   parent price calculator; the script computes them again and never charges
   more than shown. ?schule=<id> or ?school=<id> preselects a school.
   Fast start: the form is shown at once with the school names from
   QGZ_CONFIG.schoolCourses.schools (or the list seen on the last visit),
   while the course data loads; "Continue" waits for it if needed.
   The success message is shown ONLY when the script confirms the rows were
   stored.
   ========================================================================== */
(function () {
  "use strict";

  var root = document.querySelector("[data-scr]");
  if (!root) return;

  var CONFIG = window.QGZ_CONFIG || {};
  var LANG = document.documentElement.lang === "de" ? "de" : "en";
  var SC = CONFIG.schoolCourses || {};
  var ENDPOINT = SC.endpoint;
  var Price = window.QGZKidsPrice;
  var MAX_CHILDREN = 5, SHORT = 5;

  var $ = function (sel, el) { return (el || root).querySelector(sel); };
  var $$ = function (sel, el) { return Array.prototype.slice.call((el || root).querySelectorAll(sel)); };
  var form = $("[data-scr-form]"), done = $("[data-scr-success]"), closedBox = $("[data-scr-closed]");
  var loading = $("[data-scr-loading]"), alertBox = $("[data-scr-alert]"), submit = $("[data-scr-submit]");
  var stage1 = $('[data-scr-stage="1"]'), stage2 = $('[data-scr-stage="2"]');
  var lead = document.querySelector(".kreg__lead");   // subtitle: only in step 1
  var schoolSel = $("[data-scr-school]"), firstChildBox = $("[data-scr-first-child]"), moreBox = $("[data-scr-more-children]");
  var nextBtn = $("[data-scr-next]"), nextLabel = nextBtn.textContent;
  var addBtn = $("[data-scr-add]"), childTpl = $("[data-scr-child]"), result = $("[data-scr-result]");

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
  var DAYS = {
    en: ["Sundays", "Mondays", "Tuesdays", "Wednesdays", "Thursdays", "Fridays", "Saturdays"],
    de: ["Sonntags", "Montags", "Dienstags", "Mittwochs", "Donnerstags", "Freitags", "Samstags"]
  };
  function parts(iso) { return iso.split("-").map(Number); }
  function dShort(iso) { var p = parts(iso); return LANG === "de" ? p[2] + ". " + MONTHS.de[p[1] - 1] : p[2] + " " + MONTHS.en[p[1] - 1]; }
  var MONTHS_LONG = {
    en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
    de: ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"]
  };
  function dLong(iso, year) {
    var p = parts(iso), d = LANG === "de" ? p[2] + ". " + MONTHS_LONG.de[p[1] - 1] : p[2] + " " + MONTHS_LONG.en[p[1] - 1];
    return year ? d + " " + p[0] : d;
  }
  function weekdays(iso) { var p = parts(iso); return DAYS[LANG][new Date(p[0], p[1] - 1, p[2]).getDay()]; }

  var courses = [], course = null, openedAt = Date.now();
  var loaded = false, waiting = false, CACHE = "qgz-school-course-list";

  function showClosed(key) {
    loading.hidden = true; form.hidden = true;
    closedBox.textContent = msg(key); closedBox.hidden = false;
  }

  /* ----- Children ----- */
  var childSeq = 0;
  function childBoxes() { return $$("[data-scr-child-box]", firstChildBox).concat($$("[data-scr-child-box]", moreBox)); }
  function addChild(box) {
    if (childBoxes().length >= MAX_CHILDREN) return null;
    var node = childTpl.content.firstElementChild.cloneNode(true);
    var k = ++childSeq;
    $$("[data-name]", node).forEach(function (el) {
      var nm = el.getAttribute("data-name");
      el.id = "scr-c" + k + "-" + nm;
      var lab = $('[data-for="' + nm + '"]', node); if (lab) lab.setAttribute("for", el.id);
      el.addEventListener("input", renderPrice); el.addEventListener("change", renderPrice);
    });
    var ageIn = $('[data-name="age"]', node);
    // Checked as soon as the parent leaves the field; while typing, a fixed
    // value clears the red at once.
    ageIn.addEventListener("change", function () { checkAge(ageIn, false); });
    ageIn.addEventListener("blur", function () { checkAge(ageIn, false); });
    ageIn.addEventListener("input", function () { if (ageIn.getAttribute("aria-invalid") && ageState(ageIn.value) === "ok") checkAge(ageIn, false); });
    $("[data-scr-remove]", node).addEventListener("click", function () { node.remove(); renumber(); renderPrice(); saveDraft(); });
    box.appendChild(node);
    renumber(); renderPrice();
    return node;
  }
  function renumber() {
    var boxes = childBoxes();
    boxes.forEach(function (b, i) {
      $("[data-scr-child-title]", b).textContent = boxes.length > 1 ? msg("childN", { n: i + 1 }) : msg("child1");
      $("[data-scr-remove]", b).hidden = i === 0;           // the first child stays
    });
    addBtn.hidden = boxes.length >= MAX_CHILDREN;
  }
  function readChildren() {
    return childBoxes().map(function (b) {
      return { box: b, first: $('[data-name="first"]', b).value.trim(), last: $('[data-name="last"]', b).value.trim(),
        age: $('[data-name="age"]', b).value.trim() };
    });
  }

  /* ----- Course and booking ----- */
  function plan() { var c = $('input[name="plan"]:checked'); return c ? c.value : ""; }
  function lessonsFor(p) {
    if (!course) return [];
    if ((p === "block1" || p === "block2") && hasBlocks()) return course.blocks[p === "block1" ? 0 : 1].slice();
    return p === "next5" ? course.lessons.slice(0, SHORT) : course.lessons.slice();
  }
  // Two blocks (split at the spring holidays) while both have lessons left;
  // an older script without blocks gets the "next 5 lessons" booking instead.
  function hasBlocks() { return !!(course && course.blocks && course.blocks.length === 2); }
  function canShort() { return course && !course.blocks && course.lessons.length > SHORT; }

  /* "Course info": one line per fact, each with a small icon. Day, time and
     dates come from the course; place and grades are per school (config). */
  var ICONS = {
    time: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    dates: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 9.5h17M8 3v4M16 3v4"/>',
    place: '<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
    lang: '<path d="M4 5.5h16v10H11l-4.5 4v-4H4z"/><path d="M8 10.5h8"/>',
    grades: '<circle cx="9" cy="8.5" r="3"/><path d="M3.5 19c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5"/><circle cx="17" cy="9.5" r="2.4"/><path d="M15.8 14.3c2.4-.3 4.3 1.2 4.8 4.2"/>',
    level: '<path d="M4 20h4v-5H4zM10 20h4v-9h-4zM16 20h4V6h-4z"/>'
  };
  function info(school) {
    var list = SC.schools || [];
    for (var i = 0; i < list.length; i++) if (list[i].id === school) return list[i];
    return {};
  }
  function renderFacts(ls) {
    var box = $("[data-scr-facts]");
    if (!box) return;
    var t = String(course.time || "").split(/\s*[–-]\s*/), extra = info(course.id), first = ls[0], last = ls[ls.length - 1];
    var sameYear = first.slice(0, 4) === last.slice(0, 4);
    var facts = [
      ["time", weekdays(first) + ", " + (t.length === 2 ? msg("timeRange", { from: t[0], to: t[1] }) : course.time)],
      ["dates", msg("dateRange", { from: dLong(first, !sameYear), to: dLong(last, true) })],
      ["place", extra.place && extra.place[LANG]],
      ["lang", msg("factLanguage")],
      ["grades", extra.grades && extra.grades[LANG]],
      ["level", msg("factLevel")]
    ];
    box.innerHTML = "";
    facts.forEach(function (f) {
      if (!f[1]) return;
      var li = document.createElement("li");
      li.className = "scr-facts__item";
      li.innerHTML = '<svg class="scr-facts__icon" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + ICONS[f[0]] + "</svg>";
      var span = document.createElement("span");
      span.textContent = f[1];
      li.appendChild(span);
      box.appendChild(li);
    });
  }

  /* Progress bar above the form: the current step, a tick on the one done. */
  function setProgress(n) {
    $$("[data-scr-progress]").forEach(function (li) {
      var k = +li.getAttribute("data-scr-progress"), label = li.querySelector(".scr-progress__label"), sr = li.querySelector(".scr-sr");
      li.classList.toggle("is-current", k === n);
      li.classList.toggle("is-done", k < n);
      if (k === n) li.setAttribute("aria-current", "step"); else li.removeAttribute("aria-current");
      if (k < n && !sr) { sr = document.createElement("span"); sr.className = "scr-sr"; sr.textContent = " (" + msg("stepDone") + ")"; label.appendChild(sr); }
      if (k >= n && sr) sr.remove();
    });
  }

  function renderCourse() {
    if (!course) return;
    var ls = course.lessons;
    $("[data-scr-course-school]").textContent = course.school;
    renderFacts(ls);
    var short = canShort(), next5 = $('input[name="plan"][value="next5"]');
    $("[data-scr-plan-next5]").hidden = !short;
    if (!short && next5.checked) $('input[name="plan"][value="year"]').checked = true;
    var y = lessonsFor("year"), f = lessonsFor("next5");
    $("[data-scr-year-hint]").textContent = short ? msg("yearHint", { n: y.length, from: dShort(y[0]), to: dShort(y[y.length - 1]) })
      : msg("fewLeft", { n: y.length });
    if (short) $("[data-scr-next5-hint]").textContent = msg("next5Hint", { from: dShort(f[0]), to: dShort(f[f.length - 1]) });
    var blocks = hasBlocks();
    $$("[data-scr-plan-block]").forEach(function (l) { l.hidden = !blocks; });
    if (!blocks && /^block/.test(plan())) $('input[name="plan"][value="year"]').checked = true;
    if (blocks) {
      ["block1", "block2"].forEach(function (b) {
        var l = lessonsFor(b);
        $("[data-scr-" + b + "-hint]").textContent = msg("yearHint", { n: l.length, from: dShort(l[0]), to: dShort(l[l.length - 1]) });
      });
      $("[data-scr-year-hint]").textContent = msg("yearHint", { n: y.length, from: dShort(y[0]), to: dShort(y[y.length - 1]) });
    }
    if (course.full) { closedBox.textContent = msg("full"); closedBox.hidden = false; closedBox.classList.add("is-info"); }
    else if (closedBox.classList.contains("is-info")) closedBox.hidden = true;
    renderDates(); renderPrice();
  }

  function renderDates() {
    var list = $("[data-scr-dates]"), booked = plan() ? lessonsFor(plan()) : course.lessons;
    list.innerHTML = "";
    course.lessons.forEach(function (d) {
      var li = document.createElement("li");
      li.textContent = dShort(d);
      if (booked.indexOf(d) < 0) li.className = "is-off";
      list.appendChild(li);
    });
  }

  /* ----- Price (same layout as the parent price calculator) ----- */
  var shownTotal = null;

  // Children registered earlier in this tab with the same email for the same
  // course make the new children siblings (−5%), as the script counts them.
  var REGISTERED = "qgz-school-course-registered";
  function regKey() { return course ? course.id + "|" + form.elements.email.value.trim().toLowerCase() : ""; }
  function earlierSiblings() {
    try { return (JSON.parse(sessionStorage.getItem(REGISTERED) || "{}")[regKey()]) || 0; } catch (e) { return 0; }
  }
  function rememberRegistered(n) {
    try {
      var m = JSON.parse(sessionStorage.getItem(REGISTERED) || "{}");
      m[regKey()] = (m[regKey()] || 0) + n;
      sessionStorage.setItem(REGISTERED, JSON.stringify(m));
    } catch (e) {}
  }
  // Price of `kids` new children when `earlier` siblings are already registered
  // (same rules as the script: per-child prices, family total rounded to CHF 0.05)
  function quote(n, kids, yearly, earlier) {
    if (!earlier) return Price.calculate(n, kids, yearly);
    var all = Price.calculate(n, kids + earlier, yearly), mine = all.children.slice(earlier);
    var exact = mine.reduce(function (s, c) { return s + c.exact; }, 0);
    var total = Math.floor((Math.round(exact * 10000) + 250) / 500) * 5;
    var full = 2700 * n * kids;
    return { children: mine, total: total, fullPrice: full, saved: full - total, sibling: true };
  }
  function renderPrice() {
    if (!course) return;
    var kids = childBoxes().length, p = plan(), lines = $("[data-scr-lines]");
    lines.innerHTML = ""; shownTotal = null;
    var n = p ? lessonsFor(p).length : 0;
    $("[data-scr-summary-line]").textContent = p ? msg(p === "next5" ? "summaryNext5" : /^block/.test(p) ? "summaryBlock" : "summaryYear",
      { kids: kids > 1 ? msg("kidsN", { k: kids }) : msg("kids1"), w: n, b: p.slice(-1) }) : "";
    if (!course.publishPrices || !Price || !p) {
      $("[data-scr-total]").textContent = p ? "" : "–";
      $("[data-scr-saving]").hidden = true;
      if (p) $("[data-scr-summary-line]").textContent += " · " + msg("noPrice");
      return;
    }
    var earlier = earlierSiblings();
    var r = quote(n, kids, p === "year", earlier);
    shownTotal = r.total;
    var names = readChildren();
    r.children.forEach(function (c, i) {
      var row = document.createElement("div");
      var dt = document.createElement("dt");
      var nm = names[i] && names[i].first;
      dt.textContent = i === 0 && !earlier ? (nm || msg("first1")) : (nm ? msg("siblingN", { name: nm }) : msg("firstN", { n: i + 1 + earlier }));
      var hint = document.createElement("span"); hint.className = "ksp-breakdown__hint";
      hint.textContent = msg("perLesson", { price: Price.chf(c.perLesson), w: n });
      dt.appendChild(hint);
      var dd = document.createElement("dd"); dd.textContent = Price.chf(c.total);
      row.appendChild(dt); row.appendChild(dd); lines.appendChild(row);
    });
    $("[data-scr-total]").textContent = Price.chf(r.total);
    $("[data-scr-saving]").hidden = !(r.saved > 0);
    $("[data-scr-full]").textContent = Price.chf(r.fullPrice);
    $("[data-scr-saved]").textContent = Price.chf(r.saved);
  }

  /* ----- Validation ----- */
  // Age 5–12: anything else is marked red at once with a note to get in touch.
  function ageState(v) {
    v = String(v).trim();
    if (!v) return "empty";
    var n = Number(v);
    return n % 1 === 0 && n >= 5 && n <= 12 ? "ok" : "range";
  }
  function checkAge(input, required) {
    var st = ageState(input.value), err = $('[data-error-for="age"]', input.closest("[data-scr-child-box]"));
    var bad = st === "range" || (required && st === "empty");
    if (bad) { input.setAttribute("aria-invalid", "true"); setError(err, st === "range" ? "ageRange" : "age", true); }
    else { input.removeAttribute("aria-invalid"); setError(err, "", false); }
    return !bad;
  }

  function setError(el, key, show) { if (el) { el.textContent = show ? msg(key) : ""; el.hidden = !show; } }
  function checker(scope) {
    var st = { ok: true, firstBad: null };
    $$("[aria-invalid]", scope).forEach(function (el) { el.removeAttribute("aria-invalid"); });
    $$(".reg-field__error", scope).forEach(function (e) { e.hidden = true; });
    st.bad = function (el, errEl, key) {
      setError(errEl, key, true); st.ok = false;
      if (!st.firstBad) st.firstBad = el;
      if (el && el.setAttribute) el.setAttribute("aria-invalid", "true");
    };
    return st;
  }
  function checkChildren(st, boxes) {
    readChildren().forEach(function (c) {
      if (boxes.indexOf(c.box) < 0) return;
      var b = c.box;
      if (!/\p{L}/u.test(c.first)) st.bad($('[data-name="first"]', b), $('[data-error-for="childFirst"]', b), "childFirst");
      if (!/\p{L}/u.test(c.last)) st.bad($('[data-name="last"]', b), $('[data-error-for="childLast"]', b), "childLast");
      var ageSt = ageState(c.age);
      if (ageSt !== "ok") st.bad($('[data-name="age"]', b), $('[data-error-for="age"]', b), ageSt === "range" ? "ageRange" : "age");
    });
  }
  function validateStep1() {
    var st = checker(stage1), f = form.elements;
    if (!schoolSel.value) st.bad(schoolSel, $('[data-error-for="school"]'), "school");
    checkChildren(st, $$("[data-scr-child-box]", firstChildBox));
    if (!/\p{L}/u.test(f.parentFirst.value)) st.bad(f.parentFirst, $('[data-error-for="parentFirst"]'), "parentFirst");
    if (!/\p{L}/u.test(f.parentLast.value)) st.bad(f.parentLast, $('[data-error-for="parentLast"]'), "parentLast");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email.value.trim())) st.bad(f.email, $('[data-error-for="email"]'), "email");
    var ph = f.phone.value.trim();
    if (!/^\+?[0-9 ()\/.\-]{6,25}$/.test(ph) || ph.replace(/\D/g, "").length < 7) st.bad(f.phone, $('[data-error-for="phone"]'), "phone");
    if (st.firstBad && st.firstBad.focus) st.firstBad.focus();
    return st.ok;
  }
  function validateStep2() {
    var st = checker(stage2), f = form.elements;
    if (!plan()) st.bad($('input[name="plan"]:not([hidden])'), $('[data-error-for="plan"]'), "plan");
    checkChildren(st, $$("[data-scr-child-box]", moreBox));
    if (!f.terms.checked) st.bad(f.terms, $('[data-error-for="terms"]'), "terms");
    if (st.firstBad && st.firstBad.focus) st.firstBad.focus();
    return st.ok;
  }

  /* ----- Steps ----- */
  function names(list) {
    return list.length < 2 ? list[0] : list.slice(0, -1).join(", ") + " " + msg("and") + " " + list[list.length - 1];
  }
  function goStep2(quiet) {
    if (!validateStep1()) return;
    if (!loaded) {                       // course data still on its way
      waiting = quiet !== true;
      if (waiting) { nextBtn.disabled = true; nextBtn.setAttribute("aria-busy", "true"); nextBtn.textContent = msg("waiting"); }
      return;
    }
    course = courses.filter(function (c) { return c.id === schoolSel.value; })[0];
    if (!course) return;
    var f = form.elements, c1 = readChildren()[0];
    $("[data-scr-recap]").textContent = msg("recap", {
      children: c1.first + " " + c1.last + " (" + msg("years", { n: c1.age }) + ")",
      parent: f.parentFirst.value.trim() + " " + f.parentLast.value.trim(), email: f.email.value.trim(), phone: f.phone.value.trim() });
    stage1.hidden = true; stage2.hidden = false; alertBox.hidden = true;
    if (lead) lead.hidden = true;
    setProgress(2);
    $("[data-scr-conditions]").hidden = false;
    renderCourse();
    saveDraft();
    var card = $("[data-scr-course]");
    if (quiet === true) return;
    var top = $(".scr-progress") || card;                 // the progress bar stays in view
    window.scrollTo({ top: top.getBoundingClientRect().top + window.pageYOffset - 90, behavior: "smooth" });
    card.focus({ preventScroll: true });
  }
  function goStep1() {
    stage2.hidden = true; stage1.hidden = false; alertBox.hidden = true;
    if (lead) lead.hidden = false;
    setProgress(1);
    $("[data-scr-conditions]").hidden = true;
    saveDraft();
    if (!closedBox.classList.contains("is-info")) closedBox.hidden = true;
    schoolSel.focus();
  }

  /* ----- Submit ----- */
  function showAlert(text) { alertBox.textContent = text; alertBox.hidden = false; alertBox.focus(); }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (stage2.hidden) { goStep2(); return; }
    alertBox.hidden = true;
    if (!validateStep2()) return;
    var f = form.elements, kids = readChildren();
    var body = {
      courseId: course.id, lang: LANG, plan: plan(),
      children: kids.map(function (c) { return { first: c.first, last: c.last, age: +c.age }; }),
      parentFirst: f.parentFirst.value.trim(), parentLast: f.parentLast.value.trim(),
      email: f.email.value.trim(), phone: f.phone.value.trim(), terms: f.terms.checked,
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
          var wait = res.status === "waitlist";
          $("[data-scr-done-title]").textContent = msg(wait ? "doneTitleWait" : "doneTitle");
          $("[data-scr-done-text]").textContent = msg(wait ? "doneWait" : "done", { children: names(first), isAre: msg(first.length > 1 ? "are" : "is"), email: body.email });
          clearDraft();
          rememberRegistered(kids.length);
          $("[data-scr-conditions]").hidden = true;          // already accepted: not repeated on the thank-you screen
          form.hidden = true; closedBox.hidden = true; done.hidden = false; done.focus();
          window.scrollTo({ top: root.getBoundingClientRect().top + window.pageYOffset - 80, behavior: "smooth" });
          return;
        }
        var code = res && res.code;
        if (code === "price") { load().then(function () { goStep2(); showAlert(msg("price")); }); return; }
        if (code === "invalid") {
          var fld = res.field;
          if (/^(parentFirst|parentLast|email|phone|school)$/.test(fld)) { goStep1(); validateStep1(); }
          showAlert(msg(fld && msgs[fld] ? fld : "invalid")); return;
        }
        showAlert(msg(code === "duplicate" ? "duplicate" : code === "closed" ? "closed" : code === "rate" ? "rate" : "server"));
      })
      .catch(function () { submit.disabled = false; submit.textContent = label; showAlert(msg("network")); });
  });

  $("[data-scr-another]").addEventListener("click", function () {
    $$("[data-scr-child-box]", moreBox).forEach(function (b) { b.remove(); });
    var c1 = childBoxes()[0];
    $('[data-name="first"]', c1).value = ""; $('[data-name="age"]', c1).value = "";
    form.elements.terms.checked = false;
    renumber();
    done.hidden = true; form.hidden = false; openedAt = Date.now();
    goStep1();
    $('[data-name="first"]', c1).focus();
  });

  /* ----- Draft: kept while switching language (same tab only) -----
     The details typed so far are kept in sessionStorage of this browser tab,
     so the DE/EN switch does not start the form again. Nothing is sent
     anywhere; the draft is deleted after registering and when the tab is
     closed. */
  var DRAFT = "qgz-school-course-draft", restoring = false;
  function saveDraft() {
    if (restoring) return;
    try {
      var f = form.elements;
      sessionStorage.setItem(DRAFT, JSON.stringify({
        school: schoolSel.value, stage: stage2.hidden ? 1 : 2, plan: plan(), terms: f.terms.checked,
        parentFirst: f.parentFirst.value, parentLast: f.parentLast.value, email: f.email.value, phone: f.phone.value,
        children: readChildren().map(function (c) { return { first: c.first, last: c.last, age: c.age }; })
      }));
    } catch (e) { /* storage unavailable: the form still works */ }
  }
  function clearDraft() { try { sessionStorage.removeItem(DRAFT); } catch (e) {} }
  function restoreDraft() {
    var d = null;
    try { d = JSON.parse(sessionStorage.getItem(DRAFT) || "null"); } catch (e) {}
    if (!d) return;
    restoring = true;
    var f = form.elements;
    if (d.school && Array.prototype.some.call(schoolSel.options, function (o) { return o.value === d.school; })) schoolSel.value = d.school;
    ["parentFirst", "parentLast", "email", "phone"].forEach(function (k) { if (d[k]) f[k].value = d[k]; });
    (d.children || []).forEach(function (c, i) {
      var box = i === 0 ? childBoxes()[0] : addChild(moreBox);
      if (!box) return;
      $('[data-name="first"]', box).value = c.first || "";
      $('[data-name="last"]', box).value = c.last || "";
      $('[data-name="age"]', box).value = c.age || "";
    });
    var r = d.plan && $('input[name="plan"][value="' + d.plan + '"]');
    if (r) r.checked = true;
    f.terms.checked = !!d.terms;
    restoring = false;
    if (d.stage === 2 && loaded && validateStep1()) goStep2(true);
    else renderPrice();
  }
  form.addEventListener("input", saveDraft);
  form.addEventListener("change", saveDraft);

  /* ----- Load the open courses ----- */
  function preselect() {
    var q = new URLSearchParams(location.search);
    return String(q.get("schule") || q.get("school") || q.get("course") || "").toLowerCase();
  }
  function fillSchools(list) {
    var keep = schoolSel.value || preselect();
    while (schoolSel.options.length > 1) schoolSel.remove(1);
    list.forEach(function (c) {
      var o = document.createElement("option"); o.value = c.id; o.textContent = c.school; schoolSel.appendChild(o);
    });
    if (list.length === 1) schoolSel.value = list[0].id;
    if (keep && list.some(function (c) { return c.id === keep; })) schoolSel.value = keep;
  }
  function quickList() {               // names only, to show the form at once
    var list = null;
    try { list = JSON.parse(localStorage.getItem(CACHE) || "null"); } catch (e) {}
    if (!Array.isArray(list) || !list.length) list = Array.isArray(SC.schools) ? SC.schools : [];
    return list.filter(function (c) { return c && c.id && c.school; });
  }
  function load() {
    return fetch(ENDPOINT, { cache: "no-store", redirect: "follow" })
      .then(function (r) { return r.json(); })
      .then(function (res) {
        if (!res || !res.ok || !Array.isArray(res.courses)) { showClosed("server"); return; }
        courses = res.courses.filter(function (c) { return c.open && c.lessons && c.lessons.length; });
        try { localStorage.setItem(CACHE, JSON.stringify(courses.map(function (c) { return { id: c.id, school: c.school }; }))); } catch (e) {}
        if (!courses.length) { showClosed("none"); return; }
        var wasShown = !form.hidden;
        fillSchools(courses);
        loaded = true;
        if (course) course = courses.filter(function (c) { return c.id === course.id; })[0] || null;
        loading.hidden = true; form.hidden = false;
        if (!wasShown && !course) restoreDraft();
        if (waiting || (pendingStage2 && stage2.hidden)) {
          nextBtn.disabled = false; nextBtn.removeAttribute("aria-busy"); nextBtn.textContent = nextLabel;
          var quiet = !waiting; waiting = false; pendingStage2 = false;
          goStep2(quiet);
        }
      })
      .catch(function () { showClosed("network"); });
  }

  $("[data-scr-next]").addEventListener("click", goStep2);
  $("[data-scr-back]").addEventListener("click", goStep1);
  $$('input[name="plan"]').forEach(function (r) { r.addEventListener("change", function () { $('[data-error-for="plan"]').hidden = true; renderDates(); renderPrice(); }); });
  addBtn.addEventListener("click", function () { var n = addChild(moreBox); if (n) $('[data-name="first"]', n).focus(); });
  addChild(firstChildBox);

  if (!ENDPOINT || SC.open === false) { showClosed("soon"); return; }
  var pendingStage2 = false;
  load();
  var quick = quickList();
  if (quick.length) {                  // show the form now; load() fills in the rest
    fillSchools(quick);
    courses = [];
    loading.hidden = true; form.hidden = false;
    try { var d0 = JSON.parse(sessionStorage.getItem(DRAFT) || "null"); pendingStage2 = !!(d0 && d0.stage === 2); } catch (e) {}
    restoreDraft();
  }
})();
