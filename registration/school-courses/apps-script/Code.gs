/**
 * QGZ Kids · School course registration (Google Apps Script)
 * ------------------------------------------------------------------------
 * Weekly Kids Chess courses at schools. Parents register and pay QGZ Kids
 * directly (invoice by email, TWINT or bank transfer). One Sheet for all
 * schools: "QGZ Kids – School Courses". Separate from the WINZ, Zollikon
 * and newsletter scripts (own Sheet, own web app URL).
 *
 * Tabs
 *   Courses        one row per course. Adding a school = adding a row
 *                  (no code change, no new deployment).
 *   Registrations  one row per child.
 *   Dashboard      per course: children, places, waiting list, minimum,
 *                  amounts paid / open. Updated by the script.
 *   Log            technical log, emails masked.
 *   Attendance …   printable attendance lists (menu QGZ Kids).
 *
 * Order of operations (so a parent never sees a false confirmation):
 *   validate + spam checks → lock → duplicates, places → write the rows →
 *   read them back → only then email the parent and QGZ Kids.
 *
 * Public endpoints
 *   POST  a registration (one or more children)  → { ok, code? }
 *   GET   ?course=<id>  → course facts, remaining lesson dates, open/full,
 *         price rules when "Publish prices" is Yes. Never personal data.
 *
 * Prices: the same rules as the parent price calculator (js/kids-parents.js):
 * CHF 27 per lesson; −10% when the lessons until the end of the school year
 * are booked; −5% for the second and each further child of the same family.
 * The functions in "Pricing" below are a copy of js/kids-parents.js; the
 * test registration/school-courses/test/run-tests.js compares both for every
 * combination, so they cannot drift apart.
 *
 * Setup: registration/school-courses/README.md
 */

var SETTINGS = {
  COURSES_SHEET: 'Courses',
  SHEET_NAME: 'Registrations',
  DASHBOARD_SHEET: 'Dashboard',
  LOG_SHEET: 'Log',
  MARKETING_SHEET: 'Marketing Contacts',
  FROM: 'kids@queensgambitzurich.ch',       // used when it is a "Send mail as" alias of the account
  REPLY_TO: 'kids@queensgambitzurich.ch',
  ADMIN_EMAIL: 'kids@queensgambitzurich.ch',
  SENDER_NAME: 'QGZ Kids',
  MIN_LESSONS: 5,             // smallest booking when not booking until the end of the school year
  MAX_CHILDREN: 5,            // children in one registration
  LESSON_REMINDER_DAYS: 2,    // reminder to parents before their first lesson
  RETENTION_MONTHS: 3,        // registrations of a course are deleted this long after its last lesson
  RETENTION_NOTICE_DAYS: 7,   // QGZ Kids is reminded this many days before the deletion
  MIN_FILL_MS: 4000,          // faster submissions are treated as bots
  MAX_PER_HOUR: 60,           // overall limit across all visitors
  MAX_PER_EMAIL_HOUR: 6       // repeated attempts with the same email
};

var COURSE_HEADERS = ['Course ID', 'School', 'Day', 'Time', 'Room / place', 'Start date', 'End date',
  'Lessons', 'Lesson dates', 'Max places', 'Minimum to start', 'Classes', 'Language',
  'Registration open', 'Publish prices', 'School contact (internal)', 'Notes'];

// Starting rows (setup writes them only into an empty Courses tab).
// Empty cells are not known yet: QGZ Kids fills them in.
var START_COURSES = [
  { 'Course ID': 'rssz', 'School': 'Rudolf Steiner Schule Zürich', 'Day': 'Wednesday', 'Time': '13:30–14:30',
    'Room / place': 'Raum 4', 'Lessons': 15,
    'Lesson dates': '2027-03-03, 2027-03-10, 2027-03-17, 2027-03-24, 2027-03-31, 2027-04-14, 2027-05-19, 2027-05-26, ' +
                    '2027-06-02, 2027-06-09, 2027-06-16, 2027-06-23, 2027-06-30, 2027-07-07, 2027-07-14',
    'Max places': '', 'Minimum to start': 5, 'Classes': '1-6', 'Language': 'DE',
    'Registration open': 'Yes', 'Publish prices': 'Yes', 'School contact (internal)': 'Rhea Dietschi',
    'Notes': 'Lessons per RSSZ calendar 2026/27: no lessons in the spring holidays (21 and 28 Apr, 5 May) nor on 7 Apr (Musik-Projektwoche) and 12 May (Projektwoche Eurythmie). To be confirmed with the school.' },
  { 'Course ID': 'serendipity-zollikon', 'School': 'Serendipity Montessori School Zollikon', 'Day': 'Thursday', 'Time': '15:45–16:45',
    'Max places': 10, 'Minimum to start': 5, 'Classes': '1-6', 'Registration open': 'No', 'Publish prices': 'No' },
  { 'Course ID': 'serendipity-horgen', 'School': 'Serendipity Montessori School Horgen (Trinity)', 'Day': 'Monday', 'Time': '16:00–17:00',
    'Max places': 10, 'Minimum to start': 5, 'Classes': '1-6', 'Registration open': 'No', 'Publish prices': 'No' }
];

var EXPERIENCE = { never: 'Never played before', beginner: 'Beginner', basic: 'Knows the basic rules', regular: 'Plays regularly' };
var EXPERIENCE_DE = { never: 'Hat noch nie gespielt', beginner: 'Anfänger/in', basic: 'Kennt die Grundregeln', regular: 'Spielt regelmässig' };
var STATUS = { confirmed: 'Confirmed', waitlist: 'Waiting list', cancelled: 'Cancelled' };
var PAYMENT = ['Open', 'Paid', 'Refunded'];
var PLAN = { year: 'Until the end of the school year', lessons: 'Number of lessons' };

var HEADERS = ['Registration ID', 'Family ID', 'Registration Date', 'Course ID', 'School',
  'Child First Name', 'Child Last Name', 'Class', 'Chess Experience', 'Photo Consent',
  'Parent First Name', 'Parent Last Name', 'Parent Email', 'Parent Phone',
  'Plan', 'First Lesson', 'Last Lesson', 'Lessons', 'Sibling Discount', 'Price per Lesson', 'Price', 'Family Total',
  'Registration Status', 'Payment Status', 'Invoice Sent', 'Lesson Reminder Sent',
  'Marketing Consent', 'Terms Accepted', 'Language', 'Parent Message', 'Notes'];

/* ---------------------------------------------------------------------- */
/* Pricing: copy of js/kids-parents.js (keep identical; see the test)      */

var U = 10000;                       // 1 franc = 10'000 units
var BASE = 27 * U;
function toCentimes(units) { return Math.floor((units + 50) / 100); }
function toFiveRappen(units) { return Math.floor((units + 250) / 500) * 5; }   // in centimes
function lessonUnits(sibling, yearly) {
  var p = BASE;
  if (yearly) p = p * 90 / 100;
  if (sibling) p = p * 95 / 100;
  return p;                          // exact: 270000, 243000, 256500, 230850
}

/*
 * Price of one registration. firstIndex = children of this family already
 * registered for the course (they make the new children siblings).
 * Returns per child { perLesson, total } in centimes and the payable family
 * total of this registration (rounded to CHF 0.05) in centimes.
 */
function quote_(lessons, kids, yearly, firstIndex) {
  var children = [], exact = 0;
  for (var i = 0; i < kids; i++) {
    var sib = firstIndex + i > 0;
    var per = lessonUnits(sib, yearly), tot = per * lessons;
    exact += tot;
    children.push({ sibling: sib, perLesson: toCentimes(per), total: toCentimes(tot) });
  }
  return { children: children, payable: toFiveRappen(exact), fullPrice: toFiveRappen(BASE * lessons * kids) };
}

function chf_(centimes) {
  var francs = String(Math.floor(centimes / 100)).replace(/\B(?=(\d{3})+(?!\d))/g, '’');
  var rest = String(centimes % 100);
  return 'CHF ' + francs + '.' + (rest.length < 2 ? '0' + rest : rest);
}

/* ---------------------------------------------------------------------- */
/* Web endpoints                                                           */

function doPost(e) {
  var input;
  try { input = JSON.parse((e && e.postData && e.postData.contents) || '{}'); }
  catch (err) { return reply_({ ok: false, code: 'invalid' }); }

  var courses;
  try { courses = readCourses_(); }
  catch (err) { log_('error', 'courses: ' + err, ''); return reply_({ ok: false, code: 'server' }); }

  var check = validate_(input, courses);
  if (!check.ok) {
    if (check.code !== 'spam') log_('rejected', check.code + (check.field ? ' (' + check.field + ')' : ''), input && input.email);
    return reply_({ ok: false, code: check.code === 'spam' ? 'invalid' : check.code, field: check.code === 'invalid' ? check.field : undefined });
  }
  var r = check.value, course = r.course;
  if (!rateLimit_(r.email)) { log_('rejected', 'rate', r.email); return reply_({ ok: false, code: 'rate' }); }

  var lock = LockService.getScriptLock();
  var timestamp = new Date(), stored = false;
  try {
    lock.waitLock(20000);
    var sheet = sheet_(), col = columnMap_(sheet), rows = dataRows_(sheet);
    var dup = r.children.filter(function (c) { return isDuplicate_(rows, col, course.id, r.email, c); });
    if (dup.length) {
      log_('rejected', 'duplicate', r.email);
      return reply_({ ok: false, code: 'duplicate', child: dup[0].first });
    }
    // Siblings registered earlier for the same course count for the discount
    var earlier = rows.filter(function (row) {
      return row[col['Registration ID'] - 1] && isActive_(row, col) &&
        key_(row[col['Course ID'] - 1]) === course.id && key_(row[col['Parent Email'] - 1]) === key_(r.email);
    }).length;
    var q = quote_(r.lessons.length, r.children.length, r.plan === 'year', earlier);
    // Never more than the total shown on the website
    if (r.expectedTotal !== null && course.publish && q.payable > r.expectedTotal) {
      log_('rejected', 'price: shown ' + r.expectedTotal + ', actual ' + q.payable, r.email);
      return reply_({ ok: false, code: 'price' });
    }
    var confirmed = countConfirmed_(rows, col, course.id);
    var wait = course.max !== null && confirmed + r.children.length > course.max;
    r.status = wait ? STATUS.waitlist : STATUS.confirmed;
    r.quote = q; r.earlier = earlier;
    r.familyId = familyId_(timestamp);
    var start = nextFreeRow_(rows, col);
    var values = r.children.map(function (c, i) { return rowFor_(sheet, col, r, c, i, timestamp); });
    sheet.getRange(start, 1, values.length, sheet.getLastColumn()).setValues(values);
    SpreadsheetApp.flush();
    var back = sheet.getRange(start, col['Registration ID'], values.length, 1).getValues();
    stored = back.every(function (v, i) { return String(v[0]) === r.familyId + '-' + (i + 1); });
  } catch (err) {
    log_('error', 'storage: ' + err, r.email);
    return reply_({ ok: false, code: 'server' });
  } finally {
    try { lock.releaseLock(); } catch (ignore) {}
  }
  if (!stored) { log_('error', 'storage: rows not confirmed', r.email); return reply_({ ok: false, code: 'server' }); }

  var mailOk = true;
  try { sendConfirmation_(r); } catch (err) { mailOk = false; log_('error', 'confirmation email: ' + err, r.email); }
  try { sendAdminNotice_(r, timestamp); } catch (err) { log_('error', 'admin email: ' + err, r.email); }
  try { refreshDashboard_(); } catch (err) { log_('error', 'dashboard: ' + err, ''); }
  log_(r.status === STATUS.waitlist ? 'waiting list' : 'registered',
    r.familyId + ' · ' + course.id + ' · ' + r.children.length + ' child(ren) · ' + r.lessons.length + ' lesson(s)' + (mailOk ? '' : ' (confirmation email failed)'), r.email);
  return reply_({ ok: true, stored: true, emailSent: mailOk, status: r.status === STATUS.waitlist ? 'waitlist' : 'confirmed',
    children: r.children.length, lessons: r.lessons.length, total: q.payable, siblingsEarlier: earlier });
}

function doGet(e) {
  var id = key_(e && e.parameter && e.parameter.course);
  if (!id) return reply_({ ok: true, service: 'qgz-kids-school-courses' });
  try {
    var course = readCourses_()[id];
    if (!course) return reply_({ ok: false, code: 'unknown' });
    var today = today_();
    var upcoming = course.dates.filter(function (d) { return d >= today; });
    var sheet = sheet_();
    var confirmed = countConfirmed_(dataRows_(sheet), columnMap_(sheet), course.id);
    return reply_({ ok: true, course: {
      id: course.id, school: course.school, time: course.time, room: course.room, language: course.lang,
      classes: course.classes, open: course.open && upcoming.length > 0, lessons: upcoming,
      totalLessons: course.dates.length, minLessons: SETTINGS.MIN_LESSONS,
      full: course.max !== null && confirmed >= course.max,      // no numbers: privacy
      publishPrices: course.publish
    }, pricing: course.publish ? { currency: 'CHF', perLesson: 27, yearDiscount: 10, siblingDiscount: 5 } : null });
  } catch (err) {
    log_('error', 'course info: ' + err, '');
    return reply_({ ok: false, code: 'server' });
  }
}

/* ---------------------------------------------------------------------- */
/* Validation                                                              */

function validate_(x, courses) {
  if (!x || typeof x !== 'object') return { ok: false, code: 'invalid' };
  if (x.website) return { ok: false, code: 'spam' };                                      // honeypot
  if (!(Number(x.elapsedMs) >= SETTINGS.MIN_FILL_MS)) return { ok: false, code: 'spam' };   // too fast
  var course = courses[key_(x.courseId)];
  if (!course) return { ok: false, code: 'closed', field: 'course' };
  if (!course.open || !course.dates.length) return { ok: false, code: 'closed' };
  if (x.consent !== true) return { ok: false, code: 'invalid', field: 'consent' };
  if (x.terms !== true) return { ok: false, code: 'invalid', field: 'terms' };

  var clean = function (v, max) { v = String(v == null ? '' : v).replace(/\s+/g, ' ').trim(); return v.length > max ? null : v; };
  var named = function (v) { return v && /\p{L}/u.test(v); };
  var v = {
    course: course,
    parentFirst: clean(x.parentFirst, 60), parentLast: clean(x.parentLast, 60),
    email: clean(x.email, 254), phone: clean(x.phone, 30),
    photo: String(x.photo || ''), notes: String(x.notes == null ? '' : x.notes).trim(),
    marketing: x.marketing === true, lang: x.lang === 'de' ? 'de' : 'en',
    plan: x.plan === 'year' ? 'year' : x.plan === 'lessons' ? 'lessons' : '',
    expectedTotal: x.expectedTotal === undefined || x.expectedTotal === null || x.expectedTotal === '' ? null : Number(x.expectedTotal)
  };
  if (!named(v.parentFirst)) return { ok: false, code: 'invalid', field: 'parentFirst' };
  if (!named(v.parentLast)) return { ok: false, code: 'invalid', field: 'parentLast' };
  if (!v.email || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email)) return { ok: false, code: 'invalid', field: 'email' };
  if (!v.phone || !/^\+?[0-9 ()\/.\-]{6,25}$/.test(v.phone) || v.phone.replace(/\D/g, '').length < 7) return { ok: false, code: 'invalid', field: 'phone' };
  if (v.photo !== 'yes' && v.photo !== 'no') return { ok: false, code: 'invalid', field: 'photo' };
  if (v.notes.length > 1000) return { ok: false, code: 'invalid', field: 'notes' };
  if (v.expectedTotal !== null && !isFinite(v.expectedTotal)) return { ok: false, code: 'invalid', field: 'expectedTotal' };

  // Children: 1–5, each with name, class within the course, experience
  if (!Array.isArray(x.children) || !x.children.length || x.children.length > SETTINGS.MAX_CHILDREN) return { ok: false, code: 'invalid', field: 'children' };
  var seen = {};
  v.children = [];
  for (var i = 0; i < x.children.length; i++) {
    var c = x.children[i] || {};
    var child = { first: clean(c.first, 60), last: clean(c.last, 60), cls: Number(c.cls), experience: String(c.experience || '') };
    if (!named(child.first)) return { ok: false, code: 'invalid', field: 'childFirst' };
    if (!named(child.last)) return { ok: false, code: 'invalid', field: 'childLast' };
    if (!(child.cls % 1 === 0 && child.cls >= course.classes[0] && child.cls <= course.classes[1])) return { ok: false, code: 'invalid', field: 'class' };
    if (!EXPERIENCE[child.experience]) return { ok: false, code: 'invalid', field: 'experience' };
    var k = key_(child.first) + '|' + key_(child.last);
    if (seen[k]) return { ok: false, code: 'invalid', field: 'children' };
    seen[k] = true;
    v.children.push(child);
  }

  // Lessons: from the chosen first lesson; either all until the end of the
  // school year (discount) or at least MIN_LESSONS consecutive lessons.
  var today = today_();
  var first = String(x.firstLesson || '');
  var remaining = course.dates.filter(function (d) { return d >= first; });
  if (course.dates.indexOf(first) < 0 || first < today) return { ok: false, code: 'invalid', field: 'firstLesson' };
  if (v.plan === 'year') v.lessons = remaining;
  else if (v.plan === 'lessons') {
    var n = Number(x.lessons);
    if (!(n % 1 === 0 && n >= SETTINGS.MIN_LESSONS && n < remaining.length)) return { ok: false, code: 'invalid', field: 'lessons' };
    v.lessons = remaining.slice(0, n);
  } else return { ok: false, code: 'invalid', field: 'plan' };
  return { ok: true, value: v };
}

function rateLimit_(email) {
  var cache = CacheService.getScriptCache();
  var hour = Utilities.formatDate(new Date(), 'Etc/UTC', 'yyyyMMddHH');
  var keys = ['all:' + hour, 'mail:' + hour + ':' + email.toLowerCase()];
  var limits = [SETTINGS.MAX_PER_HOUR, SETTINGS.MAX_PER_EMAIL_HOUR];
  for (var i = 0; i < keys.length; i++) {
    var n = Number(cache.get(keys[i]) || 0) + 1;
    if (n > limits[i]) return false;
    cache.put(keys[i], String(n), 3600);
  }
  return true;
}

/* ---------------------------------------------------------------------- */
/* Courses tab                                                             */

// Dates typed by hand become Date objects in Sheets; text stays text.
function iso_(v) {
  if (v instanceof Date && !isNaN(v)) return Utilities.formatDate(v, 'Europe/Zurich', 'yyyy-MM-dd');
  var s = String(v == null ? '' : v).trim();
  var m = s.match(/^(\d{4})-(\d{2})-(\d{2})$/) || s.match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/);
  if (!m) return '';
  return m[1].length === 4 ? s : m[3] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[1]).slice(-2);
}

function yes_(v) { return v === true || /^(yes|ja|true|y)$/i.test(String(v).trim()); }
function num_(v) { return v === '' || v === null || isNaN(Number(v)) ? null : Number(v); }
function key_(s) { return String(s == null ? '' : s).replace(/^'/, '').trim().toLowerCase(); }

function readCourses_() {
  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SETTINGS.COURSES_SHEET);
  if (!sh) { setup(); sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SETTINGS.COURSES_SHEET); }
  var last = sh.getLastRow();
  if (last < 2) return {};
  var head = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0].map(String);
  var c = function (name) { var i = head.indexOf(name); if (i < 0) throw new Error('Courses: missing column "' + name + '"'); return i; };
  var out = {};
  sh.getRange(2, 1, last - 1, head.length).getValues().forEach(function (row, i) {
    var id = key_(row[c('Course ID')]);
    if (!id) return;
    var dates = String(row[c('Lesson dates')] instanceof Date ? iso_(row[c('Lesson dates')]) : row[c('Lesson dates')])
      .split(/[,;\s]+/).map(iso_).filter(String);
    dates = dates.filter(function (d, j) { return dates.indexOf(d) === j; }).sort();
    var cv = row[c('Classes')];
    // Sheets may turn "1-6" into a date (1 June): read it back as day-month
    if (cv instanceof Date && !isNaN(cv)) { var d = iso_(cv); cv = Number(d.slice(8, 10)) + '-' + Number(d.slice(5, 7)); }
    var cls = String(cv || '1-6').match(/(\d+)\D+(\d+)/) || [0, 1, 6];
    out[id] = {
      id: id, row: i + 2,
      school: String(row[c('School')]).trim(), day: String(row[c('Day')]).trim(), time: String(row[c('Time')]).trim(),
      room: String(row[c('Room / place')]).trim(),
      dates: dates, start: dates[0] || iso_(row[c('Start date')]), end: dates[dates.length - 1] || iso_(row[c('End date')]),
      max: num_(row[c('Max places')]), min: num_(row[c('Minimum to start')]),
      classes: [Number(cls[1]), Number(cls[2])], lang: String(row[c('Language')] || '').trim().toUpperCase(),
      open: yes_(row[c('Registration open')]), publish: yes_(row[c('Publish prices')])
    };
  });
  return out;
}

/* ---------------------------------------------------------------------- */
/* Registrations tab                                                       */

function sheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SETTINGS.SHEET_NAME);
  if (!sheet) { setup(); sheet = ss.getSheetByName(SETTINGS.SHEET_NAME); }
  return sheet;
}

// Header name → column number (1-based). Columns may be added at the end.
function columnMap_(sheet) {
  var head = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
  var map = {};
  head.forEach(function (h, i) { if (h !== '') map[String(h)] = i + 1; });
  HEADERS.forEach(function (h) { if (!map[h]) throw new Error('Missing column "' + h + '". Run setup.'); });
  return map;
}

function dataRows_(sheet) {
  var last = sheet.getLastRow();
  if (last < 2) return [];
  return sheet.getRange(2, 1, last - 1, sheet.getLastColumn()).getValues();
}

function nextFreeRow_(rows, col) {
  for (var i = rows.length - 1; i >= 0; i--) if (String(rows[i][col['Registration ID'] - 1]) !== '') return i + 3;
  return 2;
}

function status_(row, col) { return key_(row[col['Registration Status'] - 1]); }
function isActive_(row, col) { return status_(row, col) !== key_(STATUS.cancelled); }
function isConfirmed_(row, col) { return status_(row, col) === key_(STATUS.confirmed); }

function countConfirmed_(rows, col, courseId) {
  return rows.filter(function (row) {
    return row[col['Registration ID'] - 1] && key_(row[col['Course ID'] - 1]) === courseId && isConfirmed_(row, col);
  }).length;
}

// Same course, same parent email, same child name, not cancelled.
function isDuplicate_(rows, col, courseId, email, child) {
  return rows.some(function (row) {
    return isActive_(row, col) && key_(row[col['Course ID'] - 1]) === courseId &&
      key_(row[col['Parent Email'] - 1]) === key_(email) &&
      key_(row[col['Child First Name'] - 1]) === key_(child.first) &&
      key_(row[col['Child Last Name'] - 1]) === key_(child.last);
  });
}

function familyId_(d) {
  return 'SC-' + Utilities.formatDate(d, 'Europe/Zurich', 'MMdd') + '-' +
    Utilities.getUuid().replace(/-/g, '').slice(0, 5).toUpperCase();
}

function rowFor_(sheet, col, r, child, i, timestamp) {
  var row = [];
  for (var j = 0; j < sheet.getLastColumn(); j++) row.push('');
  var set = function (name, value) { row[col[name] - 1] = value; };
  var q = r.quote.children[i], wait = r.status === STATUS.waitlist;
  set('Registration ID', r.familyId + '-' + (i + 1));
  set('Family ID', r.familyId);
  set('Registration Date', timestamp);
  set('Course ID', r.course.id);
  set('School', r.course.school);
  set('Child First Name', safe_(child.first));
  set('Child Last Name', safe_(child.last));
  set('Class', child.cls);
  set('Chess Experience', EXPERIENCE[child.experience]);
  set('Photo Consent', r.photo === 'yes' ? 'Yes' : 'No');
  set('Parent First Name', safe_(r.parentFirst));
  set('Parent Last Name', safe_(r.parentLast));
  set('Parent Email', safe_(r.email));
  set('Parent Phone', "'" + r.phone);                 // keep leading + and 0
  set('Plan', r.plan === 'year' ? PLAN.year : PLAN.lessons);
  set('First Lesson', "'" + r.lessons[0]);
  set('Last Lesson', "'" + r.lessons[r.lessons.length - 1]);
  set('Lessons', r.lessons.length);
  set('Sibling Discount', q.sibling ? 'Yes' : 'No');
  set('Price per Lesson', q.perLesson / 100);
  set('Price', q.total / 100);
  set('Family Total', i === 0 ? r.quote.payable / 100 : '');
  set('Registration Status', r.status);
  set('Payment Status', wait ? '' : PAYMENT[0]);
  set('Marketing Consent', r.marketing ? 'Yes' : 'No');
  set('Terms Accepted', 'Yes');
  set('Language', r.lang.toUpperCase());
  set('Parent Message', i === 0 ? safe_(r.notes || '') : '');
  return row;
}

/* ---------------------------------------------------------------------- */
/* Emails                                                                  */

var MONTHS = {
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  de: ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember']
};
var WEEKDAYS = {
  en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  de: ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag']
};
function weekday_(iso, lang) { var p = iso.split('-').map(Number); return WEEKDAYS[lang][new Date(Date.UTC(p[0], p[1] - 1, p[2])).getUTCDay()]; }
function dateLong_(iso, lang) {
  var p = iso.split('-').map(Number);
  return lang === 'de' ? weekday_(iso, lang) + ', ' + p[2] + '. ' + MONTHS.de[p[1] - 1] + ' ' + p[0]
    : weekday_(iso, lang) + ', ' + p[2] + ' ' + MONTHS.en[p[1] - 1] + ' ' + p[0];
}
function dateShort_(iso, lang) {
  var p = iso.split('-').map(Number);
  return lang === 'de' ? p[2] + '.' + p[1] + '.' : p[2] + ' ' + MONTHS.en[p[1] - 1].slice(0, 3);
}

var MAIL_TEXT = {
  en: {
    subject: { confirmed: 'Registration received: Kids Chess at {school}', waitlist: 'Waiting list: Kids Chess at {school}' },
    hello: 'Dear {fullName}',
    intro: {
      confirmed: 'Thank you for registering {children} for the Kids Chess course at {school}. We have received the registration.',
      waitlist: 'Thank you for your interest in the Kids Chess course at {school}. The course is currently full, so we have put {children} on the waiting list. We will contact you as soon as a place becomes available.'
    },
    children: 'Children', child: 'Child', course: 'Course', when: 'When', where: 'Where', lessons: 'Lessons',
    first: 'First lesson', plan: { year: 'Until the end of the school year (10% discount)', lessons: '{n} lessons' },
    dates: 'Dates', total: 'Total', perChild: '{child}: {n} × {per} = {total}', sibling: ' (sibling discount 5%)',
    extraSibling: 'The sibling discount also applies because a brother or sister is already registered for this course.',
    reference: 'Reference', classN: 'class {n}',
    invoice: 'You will receive the invoice by email in the next few days. You can pay it by TWINT or bank transfer.',
    minimum: 'The course takes place with at least {min} children. If it does not take place, there is no cost to you, and any amount already paid is refunded in full.',
    waitPayment: 'No payment is needed while {children} {isAre} on the waiting list.',
    change: 'If you have questions or would like to change the registration, simply reply to this email or write to {email}.',
    bye: { confirmed: 'We look forward to the first lesson!', waitlist: 'Thank you for your patience.' },
    team: 'Your QGZ Kids Team',
    and: ' and ', is: 'is', are: 'are',
    home: 'https://queensgambitzurich.ch/en/',
    remSubject: 'Reminder: Kids Chess starts on {date}',
    remIntro: 'A short reminder: {children} will start the Kids Chess course at {school} on {date}.',
    remBring: 'If your child cannot attend, please let us know by replying to this email.'
  },
  de: {
    subject: { confirmed: 'Anmeldung erhalten: Kids Chess an der {school}', waitlist: 'Warteliste: Kids Chess an der {school}' },
    hello: 'Guten Tag {fullName}',
    intro: {
      confirmed: 'Vielen Dank, dass Sie {children} für den Kids-Chess-Kurs an der {school} angemeldet haben. Wir haben die Anmeldung erhalten.',
      waitlist: 'Vielen Dank für Ihr Interesse am Kids-Chess-Kurs an der {school}. Der Kurs ist zurzeit ausgebucht. Wir haben {children} deshalb auf die Warteliste gesetzt und melden uns, sobald ein Platz frei wird.'
    },
    children: 'Kinder', child: 'Kind', course: 'Kurs', when: 'Wann', where: 'Wo', lessons: 'Lektionen',
    first: 'Erste Lektion', plan: { year: 'Bis Ende Schuljahr (10 % Rabatt)', lessons: '{n} Lektionen' },
    dates: 'Termine', total: 'Total', perChild: '{child}: {n} × {per} = {total}', sibling: ' (Geschwisterrabatt 5 %)',
    extraSibling: 'Der Geschwisterrabatt gilt auch, weil bereits ein Geschwister für diesen Kurs angemeldet ist.',
    reference: 'Referenz', classN: '{n}. Klasse',
    invoice: 'Die Rechnung erhalten Sie in den nächsten Tagen per E-Mail. Sie können sie per TWINT oder Banküberweisung bezahlen.',
    minimum: 'Der Kurs findet ab {min} Kindern statt. Kommt er nicht zustande, entstehen Ihnen keine Kosten; bereits bezahlte Beträge erstatten wir vollständig zurück.',
    waitPayment: 'Solange {children} auf der Warteliste {isAre}, ist keine Zahlung nötig.',
    change: 'Haben Sie Fragen oder möchten Sie die Anmeldung ändern? Antworten Sie einfach auf diese E-Mail oder schreiben Sie an {email}.',
    bye: { confirmed: 'Wir freuen uns auf die erste Lektion!', waitlist: 'Vielen Dank für Ihre Geduld.' },
    team: 'Ihr QGZ Kids Team',
    and: ' und ', is: 'steht', are: 'stehen',
    home: 'https://queensgambitzurich.ch/',
    remSubject: 'Erinnerung: Kids Chess beginnt am {date}',
    remIntro: 'Eine kurze Erinnerung: {children} {startsVerb} am {date} mit dem Kids-Chess-Kurs an der {school}.',
    remBring: 'Kann Ihr Kind nicht teilnehmen, antworten Sie bitte kurz auf diese E-Mail.'
  }
};

function fill_(s, vars) { return String(s).replace(/\{(\w+)\}/g, function (m, k) { return vars[k] == null ? m : vars[k]; }); }
function names_(list, lang) {
  return list.length < 2 ? list.join('') : list.slice(0, -1).join(', ') + MAIL_TEXT[lang].and + list[list.length - 1];
}

// From kids@ when the account may send as kids@; otherwise from the account
// itself with replies to kids@.
function sendMail_(m) {
  var useAlias = false;
  try { useAlias = typeof GmailApp !== 'undefined' && GmailApp.getAliases().indexOf(SETTINGS.FROM) >= 0; } catch (e) {}
  if (useAlias) {
    GmailApp.sendEmail(m.to, m.subject, m.body, { htmlBody: m.htmlBody, name: m.name, replyTo: m.replyTo, from: SETTINGS.FROM });
  } else {
    MailApp.sendEmail(m);
  }
}

function emailFrame_(title, inner) {
  return '<div style="background:#EAF3FF;padding:24px 12px;font-family:Arial,Helvetica,sans-serif">' +
    '<div style="max-width:560px;margin:0 auto;background:#FFFFFF;border-radius:18px;overflow:hidden;border:1px solid #DCE3F5">' +
    '<div style="background:#0070B4;padding:20px 24px;color:#FFFFFF">' +
    '<div style="font-size:12px;letter-spacing:.14em;text-transform:uppercase;opacity:.9">Queen\'s Gambit Zürich · Kids</div>' +
    '<div style="font-size:21px;font-weight:bold;margin-top:6px">' + esc_(title) + '</div></div>' +
    '<div style="padding:24px;font-size:15px;line-height:1.55;color:#202334">' + inner + '</div></div></div>';
}
function p_(txt, extra) { return '<p style="margin:0 0 12px' + (extra || '') + '">' + esc_(txt) + '</p>'; }
function row_(label, value) {
  return '<tr><td style="padding:6px 12px 6px 0;color:#4E5470;vertical-align:top;white-space:nowrap">' + esc_(label) +
    '</td><td style="padding:6px 0;color:#202334;vertical-align:top">' + value + '</td></tr>';
}

function sendConfirmation_(r) {
  var lang = r.lang, t = MAIL_TEXT[lang], c = r.course, kind = r.status === STATUS.waitlist ? 'waitlist' : 'confirmed';
  var firstNames = r.children.map(function (x) { return x.first; });
  var vars = { school: c.school, fullName: r.parentFirst + ' ' + r.parentLast, children: names_(firstNames, lang),
    email: SETTINGS.REPLY_TO, min: c.min || 5, n: r.lessons.length, isAre: firstNames.length > 1 ? t.are : t.is };
  var when = weekday_(r.lessons[0], lang) + ', ' + c.time;
  var planText = fill_(r.plan === 'year' ? t.plan.year : t.plan.lessons, vars);
  var dates = r.lessons.map(function (d) { return dateShort_(d, lang); }).join(', ');
  var lines = r.children.map(function (x, i) {
    var q = r.quote.children[i];
    return fill_(t.perChild, { child: x.first, n: r.lessons.length, per: chf_(q.perLesson), total: chf_(q.total) }) + (q.sibling ? t.sibling : '');
  });
  var showPrice = c.publish;
  var tail = kind === 'confirmed' ? [t.invoice, fill_(t.minimum, vars)] : [fill_(t.waitPayment, vars)];
  var childList = r.children.map(function (x) { return x.first + ' ' + x.last + ' (' + fill_(t.classN, { n: x.cls }) + ')'; });

  var text = [fill_(t.hello, vars), '', fill_(t.intro[kind], vars), '',
    (r.children.length > 1 ? t.children : t.child) + ': ' + childList.join('; '),
    t.course + ': Kids Chess · ' + c.school,
    t.when + ': ' + when + (c.room ? ' · ' + t.where + ': ' + c.room : ''),
    t.lessons + ': ' + planText,
    t.first + ': ' + dateLong_(r.lessons[0], lang),
    t.dates + ': ' + dates]
    .concat(showPrice ? lines.concat([t.total + ': ' + chf_(r.quote.payable)]) : [])
    .concat(r.earlier > 0 && showPrice ? [t.extraSibling] : [])
    .concat([t.reference + ': ' + r.familyId, ''], tail, ['', fill_(t.change, vars), '', fill_(t.bye[kind], vars), t.team, t.home]);

  var inner = p_(fill_(t.hello, vars)) + p_(fill_(t.intro[kind], vars), ';margin-bottom:18px') +
    '<div style="background:#F5F8FF;border:1px solid #DCE3F5;border-radius:12px;padding:14px 16px;margin:0 0 18px">' +
    '<table role="presentation" cellpadding="0" cellspacing="0" style="border-collapse:collapse;font-size:15px">' +
    row_(r.children.length > 1 ? t.children : t.child, childList.map(esc_).join('<br>')) +
    row_(t.course, 'Kids Chess · ' + esc_(c.school)) +
    row_(t.when, esc_(when)) +
    (c.room ? row_(t.where, esc_(c.room)) : '') +
    row_(t.lessons, esc_(planText)) +
    row_(t.first, '<strong>' + esc_(dateLong_(r.lessons[0], lang)) + '</strong>') +
    row_(t.dates, esc_(dates)) +
    (showPrice ? row_(t.total, '<strong>' + esc_(chf_(r.quote.payable)) + '</strong><br><span style="color:#4E5470;font-size:13px">' +
      lines.map(esc_).join('<br>') + (r.earlier > 0 ? '<br>' + esc_(t.extraSibling) : '') + '</span>') : '') +
    row_(t.reference, esc_(r.familyId)) +
    '</table></div>' +
    tail.map(function (x) { return '<div style="border-left:4px solid #0070B4;background:#F5F8FF;padding:10px 14px;margin:0 0 12px">' + esc_(x) + '</div>'; }).join('') +
    p_(fill_(t.change, vars), ';margin-top:18px') +
    '<p style="margin:0">' + esc_(fill_(t.bye[kind], vars)) + '</p>' +
    '<p style="margin:16px 0 0">' + esc_(t.team) + '<br><a href="' + t.home + '" style="color:#0070B4">queensgambitzurich.ch</a></p>';

  sendMail_({ to: r.email, subject: fill_(t.subject[kind], vars), body: text.join('\n'),
    htmlBody: emailFrame_('Kids Chess · ' + c.school, inner), name: SETTINGS.SENDER_NAME, replyTo: SETTINGS.REPLY_TO });
}

function sendAdminNotice_(r, timestamp) {
  var c = r.course, wait = r.status === STATUS.waitlist;
  var lines = [
    (wait ? 'WAITING LIST' : 'New registration') + ' · Kids Chess · ' + c.school + ' (' + c.id + ')', ''
  ].concat(r.children.map(function (x, i) {
    var q = r.quote.children[i];
    return 'Child ' + (i + 1) + ': ' + x.first + ' ' + x.last + ', class ' + x.cls + ', ' + EXPERIENCE[x.experience] +
      ' · ' + chf_(q.total) + (q.sibling ? ' (sibling discount)' : '');
  })).concat([
    'Photo consent: ' + (r.photo === 'yes' ? 'Yes' : 'No'), '',
    'Parent: ' + r.parentFirst + ' ' + r.parentLast, 'Email: ' + r.email, 'Phone: ' + r.phone, '',
    'Plan: ' + (r.plan === 'year' ? PLAN.year + ' (−10%)' : r.lessons.length + ' lessons'),
    'Lessons: ' + r.lessons.length + ' · ' + r.lessons[0] + ' to ' + r.lessons[r.lessons.length - 1],
    'Family total (invoice): ' + chf_(r.quote.payable) + (wait ? ' — waiting list, no invoice yet' : ''),
    r.earlier ? 'Siblings registered earlier for this course: ' + r.earlier + ' (discount applied)' : '',
    'Message from parent: ' + (r.notes || '-'),
    'Marketing consent: ' + (r.marketing ? 'Yes' : 'No'),
    'Language: ' + r.lang.toUpperCase(),
    'Reference: ' + r.familyId,
    'Registered: ' + Utilities.formatDate(timestamp, 'Europe/Zurich', 'yyyy-MM-dd HH:mm') + ' (Zürich time)', '',
    wait ? '' : 'To do: send the invoice, then enter the date in "Invoice Sent" and set "Payment Status" to Paid once paid.',
    'Sheet: ' + SpreadsheetApp.getActiveSpreadsheet().getUrl()
  ]).filter(function (x, i, a) { return x !== '' || a[i - 1] !== ''; });
  MailApp.sendEmail({
    to: SETTINGS.ADMIN_EMAIL,
    subject: 'Kids Chess ' + c.id.toUpperCase() + (wait ? ' WAITING LIST: ' : ' registration: ') +
      r.children.map(function (x) { return x.first + ' ' + x.last; }).join(', ') + ' · ' + chf_(r.quote.payable),
    body: lines.join('\n'), name: 'QGZ Kids registration'
  });
}

/* ---------------------------------------------------------------------- */
/* Daily: lesson reminders and data retention                              */

function addDays_(iso, days, months) {
  var p = iso.split('-').map(Number);
  return new Date(Date.UTC(p[0], p[1] - 1 + (months || 0), p[2] + (days || 0))).toISOString().slice(0, 10);
}
function today_() { return Utilities.formatDate(new Date(), 'Europe/Zurich', 'yyyy-MM-dd'); }
function retentionDate_(course) { return course.end ? addDays_(course.end, 0, SETTINGS.RETENTION_MONTHS) : ''; }

function dailyCheck() {
  sendLessonReminders_();
  retentionCheck_();
  refreshDashboard_();
}

// Parents of confirmed children get one reminder LESSON_REMINDER_DAYS before
// their first lesson (one email per family).
function sendLessonReminders_() {
  var courses = readCourses_(), sheet = sheet_(), col = columnMap_(sheet), rows = dataRows_(sheet);
  var target = addDays_(today_(), SETTINGS.LESSON_REMINDER_DAYS), families = {};
  rows.forEach(function (row, i) {
    if (!row[col['Registration ID'] - 1] || !isConfirmed_(row, col) || row[col['Lesson Reminder Sent'] - 1] !== '') return;
    var first = iso_(String(row[col['First Lesson'] - 1]).replace(/^'/, ''));
    if (first !== target) return;
    var fam = String(row[col['Family ID'] - 1]);
    (families[fam] = families[fam] || []).push({ row: row, index: i });
  });
  Object.keys(families).forEach(function (fam) {
    var list = families[fam], row = list[0].row, lang = String(row[col['Language'] - 1]).toLowerCase() === 'de' ? 'de' : 'en';
    var course = courses[key_(row[col['Course ID'] - 1])];
    if (!course) return;
    var t = MAIL_TEXT[lang];
    var kids = list.map(function (x) { return String(x.row[col['Child First Name'] - 1]); });
    var vars = { children: names_(kids, lang), school: course.school, date: dateLong_(target, lang),
      fullName: row[col['Parent First Name'] - 1] + ' ' + row[col['Parent Last Name'] - 1],
      startsVerb: kids.length > 1 ? 'beginnen' : 'beginnt', email: SETTINGS.REPLY_TO };
    var facts = weekday_(target, lang) + ', ' + course.time + (course.room ? ' · ' + course.room : '');
    var body = [fill_(t.hello, vars), '', fill_(t.remIntro, vars), facts, '', t.remBring, '', t.team, t.home];
    try {
      sendMail_({ to: String(row[col['Parent Email'] - 1]), subject: fill_(t.remSubject, vars), body: body.join('\n'),
        htmlBody: emailFrame_('Kids Chess · ' + course.school, p_(fill_(t.hello, vars)) + p_(fill_(t.remIntro, vars)) +
          '<p style="margin:0 0 12px"><strong>' + esc_(facts) + '</strong></p>' + p_(t.remBring) + '<p style="margin:16px 0 0">' + esc_(t.team) + '</p>'),
        name: SETTINGS.SENDER_NAME, replyTo: SETTINGS.REPLY_TO });
      list.forEach(function (x) { sheet.getRange(x.index + 2, col['Lesson Reminder Sent']).setValue(new Date()); });
      log_('reminder', fam + ' · first lesson ' + target, row[col['Parent Email'] - 1]);
    } catch (err) { log_('error', 'reminder ' + fam + ': ' + err, row[col['Parent Email'] - 1]); }
  });
}

/*
 * Data retention (Privacy Policy): RETENTION_MONTHS after the last lesson of
 * a course, its registrations are deleted. Names and emails of parents with
 * marketing consent are first copied to "Marketing Contacts". QGZ Kids gets
 * an email RETENTION_NOTICE_DAYS before, to export what accounting needs.
 */
var MARKETING_HEADERS = ['Parent First Name', 'Parent Last Name', 'Parent Email', 'Language', 'Consent Given', 'Source'];

function retentionCheck_() {
  var props = PropertiesService.getScriptProperties(), today = today_();
  var courses = readCourses_();
  Object.keys(courses).forEach(function (id) {
    var c = courses[id], del = retentionDate_(c);
    if (!del) return;
    if (today >= addDays_(del, -SETTINGS.RETENTION_NOTICE_DAYS) && today < del && !props.getProperty('notice:' + id + ':' + del)) {
      MailApp.sendEmail({ to: SETTINGS.ADMIN_EMAIL, name: 'QGZ Kids registration',
        subject: 'Kids Chess ' + id.toUpperCase() + ': registrations will be deleted on ' + del,
        body: 'As stated in the Privacy Policy, the registrations for ' + c.school + ' are deleted automatically on ' + del +
          ' (' + SETTINGS.RETENTION_MONTHS + ' months after the last lesson).\n\nExport what accounting needs before then (File > Download).\n' +
          'Marketing contacts are kept in "' + SETTINGS.MARKETING_SHEET + '".\n\n' + SpreadsheetApp.getActiveSpreadsheet().getUrl() });
      props.setProperty('notice:' + id + ':' + del, today);
    }
    if (today >= del && !props.getProperty('deleted:' + id + ':' + del)) applyRetention_(c, del);
  });
}

function applyRetention_(course, del) {
  var ss = SpreadsheetApp.getActiveSpreadsheet(), sheet = sheet_(), col = columnMap_(sheet), rows = dataRows_(sheet);
  var mk = ss.getSheetByName(SETTINGS.MARKETING_SHEET) || ss.insertSheet(SETTINGS.MARKETING_SHEET);
  if (mk.getLastRow() === 0) mk.appendRow(MARKETING_HEADERS);
  var known = {};
  if (mk.getLastRow() > 1) mk.getRange(2, 3, mk.getLastRow() - 1, 1).getValues().forEach(function (r) { known[key_(r[0])] = true; });
  var kept = 0, deleted = 0;
  for (var i = rows.length - 1; i >= 0; i--) {
    var row = rows[i];
    if (!row[col['Registration ID'] - 1] || key_(row[col['Course ID'] - 1]) !== course.id) continue;
    var email = String(row[col['Parent Email'] - 1]).trim();
    if (row[col['Marketing Consent'] - 1] === 'Yes' && !known[key_(email)]) {
      known[key_(email)] = true;
      mk.appendRow([safe_(row[col['Parent First Name'] - 1]), safe_(row[col['Parent Last Name'] - 1]), safe_(email),
        row[col['Language'] - 1], row[col['Registration Date'] - 1], 'Kids Chess ' + course.school]);
      kept++;
    }
    sheet.deleteRow(i + 2);
    deleted++;
  }
  // Log entries older than the retention period go as well
  var log = ss.getSheetByName(SETTINGS.LOG_SHEET);
  if (log && log.getLastRow() > 1) {
    var limit = addDays_(today_(), 0, -SETTINGS.RETENTION_MONTHS), times = log.getRange(2, 1, log.getLastRow() - 1, 1).getValues();
    for (var j = times.length - 1; j >= 0; j--) {
      var t = times[j][0] instanceof Date ? Utilities.formatDate(times[j][0], 'Europe/Zurich', 'yyyy-MM-dd') : String(times[j][0]).slice(0, 10);
      if (t && t < limit) log.deleteRow(j + 2);
    }
  }
  PropertiesService.getScriptProperties().setProperty('deleted:' + course.id + ':' + del, today_());
  log_('retention', course.id + ': ' + deleted + ' registration(s) deleted; ' + kept + ' marketing contact(s) kept', '');
  MailApp.sendEmail({ to: SETTINGS.ADMIN_EMAIL, name: 'QGZ Kids registration',
    subject: 'Kids Chess ' + course.id.toUpperCase() + ': registrations deleted',
    body: deleted + ' registration(s) for ' + course.school + ' were deleted on ' + today_() + ' as stated in the Privacy Policy. ' +
      kept + ' marketing contact(s) kept.\n\n' + ss.getUrl() });
  return { deleted: deleted, kept: kept };
}

/* ---------------------------------------------------------------------- */
/* Dashboard (values written by the script: no formulas, so no locale      */
/* problems with "," and ";")                                              */

var DASH_HEADERS = ['Course', 'School', 'Children (confirmed)', 'Max places', 'Places left', 'Waiting list', 'Cancelled',
  'Minimum', 'Minimum reached?', 'Expected CHF', 'Paid CHF', 'Open CHF', 'Note'];

function refreshDashboard_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var d = ss.getSheetByName(SETTINGS.DASHBOARD_SHEET) || ss.insertSheet(SETTINGS.DASHBOARD_SHEET, 0);
  var courses = readCourses_(), sheet = sheet_(), col = columnMap_(sheet), rows = dataRows_(sheet);
  var out = Object.keys(courses).map(function (id) {
    var c = courses[id], mine = rows.filter(function (r) { return r[col['Registration ID'] - 1] && key_(r[col['Course ID'] - 1]) === id; });
    var conf = mine.filter(function (r) { return isConfirmed_(r, col); });
    var sum = function (list, pay) {
      return Math.round(list.filter(function (r) { return !pay || String(r[col['Payment Status'] - 1]) === pay; })
        .reduce(function (s, r) { return s + (Number(r[col['Price'] - 1]) || 0); }, 0) * 100) / 100;
    };
    var n = conf.length, min = c.min || 0;
    var note = [];
    if (n > 10) note.push('More than 10 children: consider a second group');
    if (!c.open) note.push('Registration closed');
    if (!c.dates.length) note.push('No lesson dates yet');
    return [id, c.school, n, c.max === null ? 'no limit' : c.max, c.max === null ? '–' : Math.max(0, c.max - n),
      mine.filter(function (r) { return status_(r, col) === key_(STATUS.waitlist); }).length,
      mine.filter(function (r) { return status_(r, col) === key_(STATUS.cancelled); }).length,
      min || '–', min ? (n >= min ? 'Yes' : 'No, ' + (min - n) + ' missing') : '–',
      sum(conf), sum(conf, 'Paid'), sum(conf, 'Open'), note.join('; ')];
  });
  d.clear();
  var head = [['QGZ Kids · School courses · Dashboard', '', '', '', '', '', '', '', '', '', '', '', ''],
    ['Updated by the script after each registration, when the Registrations or Courses tab is edited, and every morning. ' +
     'Only "Confirmed" children count for places and amounts. Updated: ' + Utilities.formatDate(new Date(), 'Europe/Zurich', 'yyyy-MM-dd HH:mm'),
     '', '', '', '', '', '', '', '', '', '', '', ''],
    ['', '', '', '', '', '', '', '', '', '', '', '', ''], DASH_HEADERS];
  d.getRange(1, 1, head.length, DASH_HEADERS.length).setValues(head);
  if (out.length) d.getRange(5, 1, out.length, DASH_HEADERS.length).setValues(out);
  d.getRange('A1').setFontWeight('bold').setFontSize(14).setFontColor('#0070B4');
  d.getRange('A2').setFontColor('#4E5470').setFontStyle('italic');
  d.getRange(4, 1, 1, DASH_HEADERS.length).setFontWeight('bold').setBackground('#E4E9FF');
  if (out.length) d.getRange(5, 10, out.length, 3).setNumberFormat('#,##0.00');
  d.setColumnWidth(1, 170); d.setColumnWidth(2, 280); d.setColumnWidths(3, 10, 120); d.setColumnWidth(13, 320);
}

function onEdit(e) {
  try {
    var name = e && e.range && e.range.getSheet().getName();
    if (name === SETTINGS.SHEET_NAME || name === SETTINGS.COURSES_SHEET) refreshDashboard_();
  } catch (err) { /* the dashboard is refreshed again every morning */ }
}

/* ---------------------------------------------------------------------- */
/* Attendance list (menu): one printable tab per course                     */

function attendanceList_(courseId) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var course = readCourses_()[key_(courseId)];
  if (!course) throw new Error('Unknown course ID: ' + courseId);
  var sheet = sheet_(), col = columnMap_(sheet);
  var kids = dataRows_(sheet).filter(function (r) {
    return r[col['Registration ID'] - 1] && key_(r[col['Course ID'] - 1]) === course.id && isConfirmed_(r, col);
  }).sort(function (a, b) {
    return String(a[col['Child Last Name'] - 1]).localeCompare(String(b[col['Child Last Name'] - 1])) ||
      String(a[col['Child First Name'] - 1]).localeCompare(String(b[col['Child First Name'] - 1]));
  });
  var name = 'Attendance ' + course.id.toUpperCase();
  var sh = ss.getSheetByName(name) || ss.insertSheet(name);
  sh.clear();
  var dates = course.dates;
  var width = 4 + dates.length;
  var blank = function () { var a = []; for (var i = 0; i < width; i++) a.push(''); return a; };
  var line = function (vals) { var a = blank(); vals.forEach(function (v, i) { a[i] = v; }); return a; };
  var rows = [line(['Kids Chess · ' + course.school]),
    line([(course.day || '') + ' ' + course.time + (course.room ? ' · ' + course.room : '') + ' · ' + kids.length + ' children · printed ' + today_()]),
    blank(),
    line(['#', 'Child', 'Class', 'Parent phone'].concat(dates.map(function (d) { var p = d.split('-'); return "'" + Number(p[2]) + '.' + Number(p[1]) + '.'; })))];
  kids.forEach(function (r, i) {
    var first = iso_(String(r[col['First Lesson'] - 1]).replace(/^'/, '')), last = iso_(String(r[col['Last Lesson'] - 1]).replace(/^'/, ''));
    rows.push(line([i + 1, r[col['Child Last Name'] - 1] + ' ' + r[col['Child First Name'] - 1], r[col['Class'] - 1],
      "'" + String(r[col['Parent Phone'] - 1]).replace(/^'/, '')].concat(dates.map(function (d) { return d < first || d > last ? '–' : ''; }))));
  });
  sh.getRange(1, 1, rows.length, width).setValues(rows);
  sh.getRange('A1').setFontWeight('bold').setFontSize(13);
  sh.getRange(4, 1, 1, width).setFontWeight('bold').setBackground('#E4E9FF');
  sh.getRange(4, 1, Math.max(1, kids.length + 1), width).setBorder(true, true, true, true, true, true);
  sh.setColumnWidth(1, 30); sh.setColumnWidth(2, 200); sh.setColumnWidth(3, 50); sh.setColumnWidth(4, 130);
  if (dates.length) sh.setColumnWidths(5, dates.length, 42);
  return { sheet: name, children: kids.length };
}

function createAttendanceList() {
  var ui = SpreadsheetApp.getUi();
  var ans = ui.prompt('Attendance list', 'Course ID (for example rssz):', ui.ButtonSet.OK_CANCEL);
  if (ans.getSelectedButton() !== ui.Button.OK) return;
  try {
    var r = attendanceList_(ans.getResponseText());
    ui.alert('Tab "' + r.sheet + '" created with ' + r.children + ' children. Print it with File ▸ Print (landscape).');
  } catch (err) { ui.alert(String(err.message || err)); }
}

/* ---------------------------------------------------------------------- */
/* Menu, checks, tests, setup                                              */

function onOpen() {
  SpreadsheetApp.getUi().createMenu('QGZ Kids')
    .addItem('Update dashboard', 'refreshDashboard')
    .addItem('Create attendance list…', 'createAttendanceList')
    .addItem('Check courses', 'checkCourses')
    .addItem('Send test emails to me', 'testEmails')
    .addItem('Remove test registrations (email contains "regtest")', 'removeTestRegistrations')
    .addItem('Data retention: show deletion dates', 'showRetention')
    .addSeparator()
    .addItem('Repair sheets (setup)', 'setup')
    .addToUi();
}

function refreshDashboard() { refreshDashboard_(); }

// Problems in the Courses tab, in plain words (also used by the test).
function courseProblems_() {
  var courses = readCourses_(), out = [];
  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SETTINGS.COURSES_SHEET);
  var head = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0].map(String);
  Object.keys(courses).forEach(function (id) {
    var c = courses[id];
    var typed = num_(sh.getRange(c.row, head.indexOf('Lessons') + 1).getValue());
    if (typed !== null && c.dates.length && typed !== c.dates.length) out.push(id + ': "Lessons" says ' + typed + ' but ' + c.dates.length + ' lesson dates are listed (the dates count).');
    if (c.open && !c.dates.length) out.push(id + ': registration is open but there are no lesson dates.');
    if (c.open && !c.time) out.push(id + ': registration is open but the time is empty.');
    if (!/^[a-z0-9-]+$/.test(id)) out.push(id + ': use only lowercase letters, numbers and "-" in the Course ID (it is part of the web address).');
  });
  return out;
}

function checkCourses() {
  var p = courseProblems_();
  var msg = p.length ? p.join('\n') : 'All courses look fine.';
  try { SpreadsheetApp.getUi().alert(msg); } catch (e) { console.log(msg); }
}

function showRetention() {
  var courses = readCourses_();
  var msg = Object.keys(courses).map(function (id) {
    var d = retentionDate_(courses[id]);
    return id + ': ' + (d ? 'registrations deleted on ' + d : 'no lesson dates yet');
  }).join('\n');
  try { SpreadsheetApp.getUi().alert(msg); } catch (e) { console.log(msg); }
}

/**
 * Menu ▸ Send test emails to me: the parent confirmation (DE and EN, two
 * children, until the end of the school year) and the lesson reminder text,
 * for the first open course. Nothing is stored, QGZ Kids is not notified.
 */
function testEmails() {
  var me = Session.getActiveUser().getEmail();
  var courses = readCourses_();
  var c = courses[Object.keys(courses).filter(function (id) { return courses[id].open && courses[id].dates.length; })[0]];
  if (!c) return;
  ['de', 'en'].forEach(function (lang) {
    sendConfirmation_({ familyId: 'SC-TEST', course: c, parentFirst: 'Test', parentLast: 'Parent', email: me, phone: '+41 00 000 00 00',
      children: [{ first: 'Lina', last: 'Test', cls: 2, experience: 'never' }, { first: 'Noah', last: 'Test', cls: 4, experience: 'basic' }],
      photo: 'no', notes: '', plan: 'year', lessons: c.dates, status: STATUS.confirmed, earlier: 0,
      quote: quote_(c.dates.length, 2, true, 0), marketing: false, lang: lang });
  });
}

function removeTestRegistrations() {
  var sheet = sheet_(), col = columnMap_(sheet), rows = dataRows_(sheet), removed = 0;
  for (var i = rows.length - 1; i >= 0; i--) {
    if (/regtest/i.test(String(rows[i][col['Parent Email'] - 1]))) { sheet.deleteRow(i + 2); removed++; }
  }
  log_('cleanup', removed + ' test registration(s) removed', '');
  refreshDashboard_();
  try { SpreadsheetApp.getUi().alert(removed + ' test registration(s) removed.'); } catch (e) { console.log(removed + ' removed'); }
  return removed;
}

/**
 * Run once from the Apps Script editor (Run ▸ setup). Creates the tabs and
 * the daily trigger. Safe to run again: courses and registrations are kept.
 */
function setup() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  ss.setSpreadsheetTimeZone('Europe/Zurich');
  var yesNo = SpreadsheetApp.newDataValidation().requireValueInList(['Yes', 'No'], true).build();

  // --- Courses (starting rows only into an empty tab) ---
  var cs = ss.getSheetByName(SETTINGS.COURSES_SHEET) || ss.insertSheet(SETTINGS.COURSES_SHEET, 0);
  if (cs.getMaxColumns() < COURSE_HEADERS.length) cs.insertColumnsAfter(cs.getMaxColumns(), COURSE_HEADERS.length - cs.getMaxColumns());
  if (cs.getLastRow() === 0) {
    cs.getRange(1, 1, 1, COURSE_HEADERS.length).setValues([COURSE_HEADERS]);
    var start = START_COURSES.map(function (c) {
      var dates = String(c['Lesson dates'] || '').split(/,\s*/).filter(String);
      return COURSE_HEADERS.map(function (h) {
        if (h === 'Start date') return dates.length ? "'" + dates[0] : '';
        if (h === 'End date') return dates.length ? "'" + dates[dates.length - 1] : '';
        var v = c[h];
        if (h === 'Classes' && v) return "'" + v;
        return v == null ? '' : v;
      });
    });
    cs.getRange(2, 1, start.length, COURSE_HEADERS.length).setValues(start);
  }
  // Text columns: stop Sheets from turning "1-6" or "13:30–14:30" into dates or times
  ['Time', 'Start date', 'End date', 'Lesson dates', 'Classes'].forEach(function (h) {
    var col = COURSE_HEADERS.indexOf(h) + 1;
    var rg = cs.getRange(2, col, Math.max(cs.getLastRow() - 1, 1), 1);
    var vals = rg.getValues().map(function (r) {
      var v = r[0];
      if (h === 'Classes' && v instanceof Date && !isNaN(v)) { var d = iso_(v); v = Number(d.slice(8, 10)) + '-' + Number(d.slice(5, 7)); }
      else if (v instanceof Date && !isNaN(v)) v = iso_(v);
      return [v === '' ? '' : "'" + String(v).replace(/^'/, '')];
    });
    cs.getRange(2, col, cs.getMaxRows() - 1, 1).setNumberFormat('@');
    rg.setValues(vals);
  });
  cs.getRange(1, 1, 1, COURSE_HEADERS.length).setFontWeight('bold').setBackground('#E4E9FF').setWrap(true);
  cs.setFrozenRows(1);
  cs.setFrozenColumns(1);
  var cc = function (h) { return COURSE_HEADERS.indexOf(h) + 1; };
  cs.getRange(2, cc('Registration open'), cs.getMaxRows() - 1, 2).setDataValidation(yesNo);
  cs.getRange(2, cc('Lesson dates'), cs.getMaxRows() - 1, 1).setWrap(true);
  cs.setColumnWidths(1, COURSE_HEADERS.length, 120);
  cs.setColumnWidth(cc('School'), 260); cs.setColumnWidth(cc('Lesson dates'), 320); cs.setColumnWidth(cc('Notes'), 320);

  // --- Registrations ---
  var sheet = ss.getSheetByName(SETTINGS.SHEET_NAME) || ss.insertSheet(SETTINGS.SHEET_NAME, 1);
  if (sheet.getMaxColumns() < HEADERS.length) sheet.insertColumnsAfter(sheet.getMaxColumns(), HEADERS.length - sheet.getMaxColumns());
  if (sheet.getLastRow() === 0) sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
  else {
    var head = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0].map(String);
    var missing = HEADERS.filter(function (h) { return head.indexOf(h) < 0; });
    if (missing.length) sheet.getRange(1, head.length + 1, 1, missing.length).setValues([missing]);   // never move existing columns
  }
  sheet.getRange(1, 1, 1, sheet.getLastColumn()).setFontWeight('bold').setBackground('#E4E9FF').setWrap(true);
  sheet.setFrozenRows(1);
  sheet.setFrozenColumns(1);
  var col = columnMap_(sheet), rows = sheet.getMaxRows() - 1;
  sheet.getRange(2, col['Registration Date'], rows, 1).setNumberFormat('yyyy-mm-dd hh:mm');
  ['Price per Lesson', 'Price', 'Family Total'].forEach(function (h) { sheet.getRange(2, col[h], rows, 1).setNumberFormat('#,##0.00'); });
  ['Invoice Sent', 'Lesson Reminder Sent'].forEach(function (h) { sheet.getRange(2, col[h], rows, 1).setNumberFormat('yyyy-mm-dd'); });
  sheet.getRange(2, col['Registration Status'], rows, 1).setDataValidation(
    SpreadsheetApp.newDataValidation().requireValueInList([STATUS.confirmed, STATUS.waitlist, STATUS.cancelled], true).build());
  sheet.getRange(2, col['Payment Status'], rows, 1).setDataValidation(
    SpreadsheetApp.newDataValidation().requireValueInList(PAYMENT, true).build());
  sheet.setColumnWidths(1, HEADERS.length, 125);
  sheet.setColumnWidth(col['Parent Email'], 210); sheet.setColumnWidth(col['Parent Message'], 220); sheet.setColumnWidth(col['Notes'], 240);
  if (!sheet.getFilter()) sheet.getRange(1, 1, sheet.getMaxRows(), sheet.getLastColumn()).createFilter();

  // --- Log, Marketing Contacts ---
  var log = ss.getSheetByName(SETTINGS.LOG_SHEET) || ss.insertSheet(SETTINGS.LOG_SHEET);
  if (log.getLastRow() === 0) log.appendRow(['Time', 'Type', 'Detail', 'Email (masked)']);
  log.setFrozenRows(1);
  var mk = ss.getSheetByName(SETTINGS.MARKETING_SHEET) || ss.insertSheet(SETTINGS.MARKETING_SHEET);
  if (mk.getLastRow() === 0) {
    mk.appendRow(MARKETING_HEADERS);
    mk.getRange(1, 1, 1, MARKETING_HEADERS.length).setFontWeight('bold').setBackground('#E4E9FF');
    mk.setFrozenRows(1);
  }

  // --- Remove the empty default tab of a new spreadsheet ---
  ss.getSheets().forEach(function (sh) {
    var known = [SETTINGS.COURSES_SHEET, SETTINGS.SHEET_NAME, SETTINGS.DASHBOARD_SHEET, SETTINGS.LOG_SHEET, SETTINGS.MARKETING_SHEET];
    if (known.indexOf(sh.getName()) < 0 && sh.getName().indexOf('Attendance') !== 0 && sh.getLastRow() === 0 && sh.getLastColumn() === 0 && ss.getSheets().length > 1) ss.deleteSheet(sh);
  });

  // --- Daily trigger: lesson reminders, data retention, dashboard ---
  var exists = ScriptApp.getProjectTriggers().some(function (t) { return t.getHandlerFunction() === 'dailyCheck'; });
  if (!exists) ScriptApp.newTrigger('dailyCheck').timeBased().everyDays(1).atHour(7).create();

  refreshDashboard_();
}

/* ---------------------------------------------------------------------- */
/* Helpers                                                                 */

function safe_(v) { v = String(v); return /^[=+\-@\t\r]/.test(v) ? "'" + v : v; }   // no formula injection
function reply_(obj) { return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON); }
function esc_(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function mask_(email) {
  email = String(email || '');
  var at = email.indexOf('@');
  return at > 1 ? email.charAt(0) + '***' + email.slice(at) : (email ? '***' : '');
}
function log_(kind, detail, email) {
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var log = ss.getSheetByName(SETTINGS.LOG_SHEET) || ss.insertSheet(SETTINGS.LOG_SHEET);
    if (log.getLastRow() === 0) log.appendRow(['Time', 'Type', 'Detail', 'Email (masked)']);
    log.appendRow([new Date(), kind, String(detail).slice(0, 500), mask_(email)]);
  } catch (err) { console.error('log failed: ' + err); }
  if (kind === 'error') console.error(kind + ': ' + detail);
}
