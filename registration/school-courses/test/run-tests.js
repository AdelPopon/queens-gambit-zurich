/*
 * Offline tests for registration/school-courses/apps-script/Code.gs.
 * Runs the real script in Node against an in-memory imitation of Google
 * Sheets, MailApp etc. No network, no real emails.
 *
 *   node registration/school-courses/test/run-tests.js
 */
"use strict";
const assert = require("assert");
const { makeEnv } = require("./mock-apps-script");
const Parents = require("../../../js/kids-parents.js");

const RSSZ = ["2027-03-03", "2027-03-10", "2027-03-17", "2027-03-24", "2027-03-31", "2027-04-07", "2027-04-14", "2027-05-12", "2027-05-19", "2027-05-26",
  "2027-06-02", "2027-06-09", "2027-06-16", "2027-06-23", "2027-06-30", "2027-07-07", "2027-07-14"];

function post(env, body) { return env.ctx.doPost({ postData: { contents: JSON.stringify(body) } }).body; }
function get(env, q) { return env.ctx.doGet({ parameter: q }).body; }

let n = 0;
function base(over) {
  n++;
  return Object.assign({
    courseId: "rssz", plan: "year",
    children: [{ first: "Lina", last: "Muster", age: 7 }],
    parentFirst: "Anna", parentLast: "Muster", email: "parent" + n + "+regtest@example.com", phone: "+41 79 123 45 67",
    terms: true, lang: "de", website: "", elapsedMs: 9000
  }, over || {});
}
const kid = (first, age, last) => ({ first, last: last || "Muster", age: age || 7 });
function rows(env) {
  const sh = env.ss._sheets.Registrations, head = sh._data[0];
  return sh._data.slice(1).map((r) => Object.fromEntries(head.map((h, i) => [h, r[i]]))).filter((r) => r["Registration ID"]);
}
function fresh() { const e = makeEnv(); e.ctx.setup(); return e; }
function courseCell(env, id, header, value) {
  const d = env.ss._sheets.Courses._data, c = d[0].indexOf(header);
  d.find((r) => r[0] === id)[c] = value;
}

const results = [];
function test(name, fn) {
  try { fn(); results.push(["PASS", name]); }
  catch (e) { results.push(["FAIL", name + " → " + (e && e.message)]); }
}

// ---------------------------------------------------------------------------
test("pricing is identical to the parent calculator (js/kids-parents.js) for every combination", () => {
  const e = fresh();
  for (let w = 1; w <= 45; w++) for (let k = 1; k <= 5; k++) for (const y of [false, true]) {
    const a = Parents.calculate(w, k, y), b = e.ctx.quote_(w, k, y, 0);
    assert.strictEqual(b.payable, a.total, `${w}/${k}/${y} total`);
    a.children.forEach((c, i) => {
      assert.strictEqual(b.children[i].perLesson, c.perLesson, `${w}/${k}/${y} child ${i} per lesson`);
      assert.strictEqual(b.children[i].total, c.total, `${w}/${k}/${y} child ${i} total`);
    });
  }
});

test("setup creates Courses (3 starting rows), Registrations, Dashboard, Log, Kids Contacts", () => {
  const e = fresh();
  ["Courses", "Registrations", "Dashboard", "Log", "Kids Contacts"].forEach((s) => assert(e.ss._sheets[s], s));
  assert(!e.ss._sheets.Sheet1, "empty default tab removed");
  const c = e.ctx.readCourses_();
  assert.strictEqual(Object.keys(c).join(), "rssz,serendipity-zollikon,serendipity-horgen");
  assert.strictEqual(JSON.stringify(c.rssz.dates), JSON.stringify(RSSZ));
  assert.strictEqual(c.rssz.max, null); assert.strictEqual(c.rssz.open, true); assert.strictEqual(c.rssz.publish, true);
  assert.strictEqual(c.rssz.lang, "ENGLISH");
  assert.strictEqual(c["serendipity-zollikon"].open, true); assert.strictEqual(c["serendipity-zollikon"].dates.length, 16);
  assert.strictEqual(c["serendipity-horgen"].dates.length, 16); assert.strictEqual(c["serendipity-horgen"].room, "", "unknown data left empty");
  assert(c["serendipity-zollikon"].dates.every((d) => new Date(d).getUTCDay() === 4), "Thursdays");
  assert(c["serendipity-horgen"].dates.every((d) => new Date(d).getUTCDay() === 1), "Mondays");
  assert.strictEqual(e.ctx.courseProblems_().length, 0, e.ctx.courseProblems_().join("|"));
  assert.strictEqual(e.triggers.filter((t) => t === "dailyCheck").length, 1);
  e.ctx.setup();                                         // safe to run again
  assert.strictEqual(e.triggers.filter((t) => t === "dailyCheck").length, 1);
  assert.strictEqual(Object.keys(e.ctx.readCourses_()).length, 3);
});

test("setup rewrites an empty Registrations header (old columns go) and removes an empty old contacts tab", () => {
  const e = fresh();
  const sh = e.ss._sheets.Registrations;
  sh._data[0] = ["Registration ID", "Class", "Chess Experience", "Photo Consent"];
  e.ss.insertSheet("Marketing Contacts").appendRow(["x"]);
  e.ctx.setup();
  assert.strictEqual(sh._data[0].filter(String).join("|"), e.ctx.HEADERS.join("|"));
  assert(!e.ss._sheets["Marketing Contacts"], "old empty tab removed");
});

test("GET without a course: the open courses with remaining lessons and prices; no personal data", () => {
  const e = fresh();
  post(e, base());
  const r = get(e, {});
  assert.strictEqual(r.ok, true);
  assert.strictEqual(r.courses.map((x) => x.id).join(), "rssz,serendipity-zollikon,serendipity-horgen", "open courses, sorted by school");
  const c = r.courses[0];
  assert.strictEqual(c.id, "rssz"); assert.strictEqual(c.school, "Rudolf Steiner Schule Zürich");
  assert.strictEqual(c.time, "13:30–14:30"); assert.strictEqual(c.room, "Raum 4"); assert.strictEqual(c.language, "ENGLISH");
  assert.deepStrictEqual(c.lessons, RSSZ); assert.strictEqual(c.shortLessons, 5); assert.strictEqual(c.full, false);
  assert.deepStrictEqual(r.pricing, { currency: "CHF", perLesson: 27, yearDiscount: 10, siblingDiscount: 5 });
  assert(!/Muster|regtest/.test(JSON.stringify(r)), "no personal data");
  courseCell(e, "serendipity-horgen", "Registration open", "No");
  assert.strictEqual(get(e, {}).courses.map((x) => x.id).join(), "rssz,serendipity-zollikon", "closed course not listed");
  e.ctx._today = "2027-06-01";
  assert.deepStrictEqual(get(e, { course: "RSSZ" }).course.lessons, RSSZ.slice(10), "only lessons from today");
  assert.strictEqual(get(e, { course: "nope" }).code, "unknown");
  e.ctx._today = "2027-08-01";
  assert.strictEqual(get(e, {}).courses.length, 0, "no lessons left: not listed");
});

test("until the end of the school year: all remaining lessons, 10% discount, siblings −5%", () => {
  const e = fresh();
  const r = post(e, base({ children: [kid("Lina", 7), kid("Noah", 10)], expectedTotal: Parents.calculate(17, 2, true).total }));
  assert.strictEqual(r.ok, true, JSON.stringify(r)); assert.strictEqual(r.status, "confirmed");
  assert.strictEqual(r.lessons, 17); assert.strictEqual(r.total, 80555);        // 413.10 + 392.445 = 805.545 → 805.55
  const rs = rows(e);
  assert.strictEqual(rs.length, 2);
  assert.strictEqual(rs[0]["Age"], 7); assert.strictEqual(rs[1]["Age"], 10);
  assert.strictEqual(rs[0]["Price"], 413.1); assert.strictEqual(rs[1]["Price"], 392.45);
  assert.strictEqual(rs[0]["Family Total"], 805.55); assert.strictEqual(rs[1]["Family Total"], "");
  assert.strictEqual(rs[1]["Sibling Discount"], "Yes"); assert.strictEqual(rs[0]["Family ID"], rs[1]["Family ID"]);
  assert.strictEqual(rs[0]["Plan"], "Whole semester");
  assert.strictEqual(rs[0]["First Lesson"], "2027-03-03"); assert.strictEqual(rs[0]["Last Lesson"], "2027-07-14");
  assert.strictEqual(rs[0]["Registration Status"], "Confirmed"); assert.strictEqual(rs[0]["Payment Status"], "Open");
  assert.strictEqual(rs[0]["Parent Phone"], "+41 79 123 45 67");
  ["Class", "Chess Experience", "Photo Consent", "Marketing Consent"].forEach((h) => assert(!(h in rs[0]), h + " removed"));
});

test("next 5 lessons: always the next five dates, full price", () => {
  const e = fresh();
  const r = post(e, base({ plan: "next5", expectedTotal: 13500 }));
  assert.strictEqual(r.ok, true, JSON.stringify(r)); assert.strictEqual(r.total, 13500);
  const row = rows(e)[0];
  assert.strictEqual(row["First Lesson"], "2027-03-03"); assert.strictEqual(row["Last Lesson"], "2027-03-31");
  assert.strictEqual(row["Lessons"], 5); assert.strictEqual(row["Plan"], "Next 5 lessons");
  e.ctx._today = "2027-03-11";
  post(e, base({ plan: "next5" }));
  assert.strictEqual(rows(e)[1]["First Lesson"], "2027-03-17"); assert.strictEqual(rows(e)[1]["Last Lesson"], "2027-04-14");
  assert.strictEqual(post(e, base({ plan: "lessons", lessons: 6 })).field, "plan", "free numbers are not offered");
});

test("blocks: split at the spring holidays, full price, only while both blocks have lessons left", () => {
  const e = fresh();
  const g = get(e, { course: "rssz" }).course;
  assert.deepStrictEqual(g.blocks, [RSSZ.slice(0, 7), RSSZ.slice(7)], "7 + 10 lessons");
  const r1 = post(e, base({ plan: "block1", expectedTotal: 18900 }));
  assert.strictEqual(r1.ok, true, JSON.stringify(r1)); assert.strictEqual(r1.lessons, 7); assert.strictEqual(r1.total, 18900);
  assert.strictEqual(rows(e)[0]["Plan"], "Block 1"); assert.strictEqual(rows(e)[0]["Last Lesson"], "2027-04-14");
  const r2 = post(e, base({ plan: "block2", email: "b2+regtest@example.com" }));
  assert.strictEqual(r2.lessons, 10); assert.strictEqual(rows(e)[1]["First Lesson"], "2027-05-12");
  e.ctx._today = "2027-04-01";                                  // block 1 already running: its remaining lessons
  assert.strictEqual(post(e, base({ plan: "block1", email: "late+regtest@example.com" })).lessons, 2);
  e.ctx._today = "2027-04-20";                                  // only block 2 left: no block bookings
  assert.deepStrictEqual(get(e, { course: "rssz" }).course.blocks, []);
  assert.strictEqual(post(e, base({ plan: "block2", email: "x+regtest@example.com" })).field, "plan");
  for (const id of ["serendipity-zollikon", "serendipity-horgen"]) {
    e.ctx._today = "2027-01-01";
    const b = get(e, { course: id }).course.blocks;
    assert.deepStrictEqual([b[0].length, b[1].length], [7, 9], id);
  }
});

test("joining later: the year option covers the remaining lessons; with 5 or fewer left only that option", () => {
  const e = fresh();
  e.ctx._today = "2027-06-01";
  const r = post(e, base());
  assert.strictEqual(r.ok, true); assert.strictEqual(r.lessons, 7); assert.strictEqual(r.total, Parents.calculate(7, 1, true).total);
  e.ctx._today = "2027-06-16";
  assert.strictEqual(post(e, base({ plan: "next5" })).field, "plan");
  assert.strictEqual(post(e, base()).lessons, 5);
  e.ctx._today = "2027-07-15";
  assert.strictEqual(post(e, base()).code, "closed");
});

test("a sibling registered later still gets the 5% discount; never more than the shown total", () => {
  const e = fresh();
  const email = "family+regtest@example.com";
  assert(post(e, base({ email })).ok);
  const r = post(e, base({ email, children: [kid("Noah", 9)], expectedTotal: Parents.calculate(17, 1, true).total }));
  assert.strictEqual(r.ok, true); assert.strictEqual(r.siblingsEarlier, 1);
  assert.strictEqual(r.total, 39245);                       // 23.085 × 17 = 392.445 → 392.45
  assert.strictEqual(rows(e)[1]["Sibling Discount"], "Yes");
  const e2 = fresh();
  assert.strictEqual(post(e2, base({ expectedTotal: 30000 })).code, "price");
  assert.strictEqual(rows(e2).length, 0);
});

test("duplicates refused (same course, email and child); cancelled rows do not count", () => {
  const e = fresh();
  const b = base();
  assert(post(e, b).ok);
  assert.strictEqual(post(e, Object.assign({}, b)).code, "duplicate");
  const sh = e.ss._sheets.Registrations, c = sh._data[0].indexOf("Registration Status");
  sh._data[1][c] = "Cancelled";
  assert(post(e, Object.assign({}, b)).ok);
  assert.strictEqual(post(e, base({ children: [kid("Lina"), kid("lina", 7, "muster")] })).field, "children");
});

test("spam protection: honeypot, too fast, rate limit per email", () => {
  const e = fresh();
  assert.strictEqual(post(e, base({ website: "x" })).code, "invalid");
  assert.strictEqual(post(e, base({ elapsedMs: 500 })).code, "invalid");
  assert.strictEqual(rows(e).length, 0);
  const email = "many+regtest@example.com";
  for (let i = 0; i < 6; i++) post(e, base({ email, children: [kid("Kid" + "abcdef"[i])] }));
  assert.strictEqual(post(e, base({ email, children: [kid("Kidz")] })).code, "rate");
});

test("validation: age 5–12, names, email, phone, terms, plan, closed course", () => {
  const e = fresh();
  assert.strictEqual(post(e, base({ children: [kid("Lina", 4)] })).field, "age");
  assert.strictEqual(post(e, base({ children: [kid("Lina", 13)] })).field, "age");
  assert.strictEqual(post(e, base({ children: [kid("Lina", 7.5)] })).field, "age");
  assert.strictEqual(post(e, base({ children: [kid("123")] })).field, "childFirst");
  assert.strictEqual(post(e, base({ children: [] })).field, "children");
  assert.strictEqual(post(e, base({ children: Array.from({ length: 6 }, (_, i) => kid("K" + "abcdef"[i])) })).field, "children");
  assert.strictEqual(post(e, base({ email: "no" })).field, "email");
  assert.strictEqual(post(e, base({ phone: "12" })).field, "phone");
  assert.strictEqual(post(e, base({ terms: false })).field, "terms");
  assert.strictEqual(post(e, base({ plan: "x" })).field, "plan");
  courseCell(e, "serendipity-zollikon", "Registration open", "No");
  assert.strictEqual(post(e, base({ courseId: "serendipity-zollikon" })).code, "closed");
  assert.strictEqual(post(e, base({ courseId: "nope" })).code, "closed");
  courseCell(e, "rssz", "Registration open", "No");
  assert.strictEqual(post(e, base()).code, "closed");
  assert.strictEqual(rows(e).length, 0);
});

test("formula injection is neutralised", () => {
  const e = fresh();
  assert(post(e, base({ parentFirst: "=HYPERLINK(1)", children: [kid("Lina", 7, "+Muster")] })).ok);
  const r = rows(e)[0];
  assert.strictEqual(r["Parent First Name"], "=HYPERLINK(1)");
  assert.strictEqual(r["Child Last Name"], "+Muster");
});

test("places: a course with a maximum puts the family on the waiting list when full", () => {
  const e = fresh();
  courseCell(e, "rssz", "Max places", 2);
  assert.strictEqual(post(e, base()).status, "confirmed");
  const r = post(e, base({ children: [kid("A", 6, "B"), kid("C", 8, "B")] }));
  assert.strictEqual(r.status, "waitlist", "two children, one place left");
  assert.strictEqual(rows(e)[1]["Payment Status"], "");
  assert.strictEqual(post(e, base()).status, "confirmed");
  assert.strictEqual(get(e, { course: "rssz" }).course.full, true);
  assert(e.mails.some((m) => /^Warteliste:/.test(m.subject)));
});

test("emails: German (Sie) and English confirmation, lessons in English, events notice, notice to QGZ Kids", () => {
  const e = fresh();
  post(e, base({ lang: "de", email: "de+regtest@example.com", children: [kid("Lina", 7), kid("Noah", 10)] }));
  const de = e.mails.find((m) => m.to === "de+regtest@example.com");
  assert(de, "parent email");
  assert.strictEqual(de.subject, "Anmeldung erhalten: Kids Chess an der Rudolf Steiner Schule Zürich");
  ["Guten Tag Anna Muster", "Lina und Noah", "Lina Muster (7 Jahre)", "Mittwoch, 13:30–14:30", "Raum 4",
    "Ganzes Semester: 17 Lektionen (10 % Rabatt)", "Mittwoch, 3. März 2027", "CHF 805.55", "Geschwisterrabatt 5 %",
    "TWINT oder Banküberweisung", "Der Unterricht findet auf Englisch statt.", "Kids-Chess-Anlässen. Keine Werbung.", "Ihr QGZ Kids Team"]
    .forEach((s) => assert(de.body.includes(s), "DE body: " + s));
  assert(!/\bdu\b|\bdein/i.test(de.body), "formal Sie");
  assert(!/Klasse|Kindern statt/.test(de.body), "no class, no minimum");
  assert.strictEqual(de.replyTo, "kids@queensgambitzurich.ch"); assert.strictEqual(de.name, "QGZ Kids");
  const admin = e.mails.find((m) => m.to === "kids@queensgambitzurich.ch");
  assert(admin && /RSSZ registration: Lina Muster, Noah Muster · CHF 805.55/.test(admin.subject), admin && admin.subject);
  assert(/Lina Muster, 7 years/.test(admin.body) && /To do: send the invoice/.test(admin.body));
  post(e, base({ lang: "en", email: "en+regtest@example.com", plan: "next5" }));
  const en = e.mails.find((m) => m.to === "en+regtest@example.com");
  ["Dear Anna Muster", "Wednesday, 3 March 2027", "The next 5 lessons", "CHF 135.00", "TWINT or bank transfer",
    "The lessons are taught in English.", "Kids Chess event invitations. No advertising.", "Your QGZ Kids Team"]
    .forEach((s) => assert(en.body.includes(s), "EN body: " + s));
  const before = e.mails.length;
  post(e, base({ website: "bot" }));
  assert.strictEqual(e.mails.length, before, "no email when nothing was stored");
});

test("Kids Contacts: each parent once, kept after the data retention", () => {
  const e = fresh();
  post(e, base({ email: "same+regtest@example.com" }));
  post(e, base({ email: "SAME+regtest@example.com", children: [kid("Noah", 9)] }));
  post(e, base({ email: "other+regtest@example.com", lang: "en" }));
  const mk = e.ss._sheets["Kids Contacts"]._data;
  assert.strictEqual(mk.length, 3);
  assert.strictEqual(mk[0].join("|"), "Parent First Name|Parent Last Name|Parent Email|Language|Added|Source|Unsubscribed");
  assert.strictEqual(mk[1][2], "same+regtest@example.com"); assert.strictEqual(mk[2][3], "EN");
  assert.strictEqual(mk[1][5], "Kids Chess Rudolf Steiner Schule Zürich");
});

test("lesson reminder: two days before the first lesson, once per family", () => {
  const e = fresh();
  post(e, base({ email: "rem+regtest@example.com", children: [kid("Lina", 7, "M"), kid("Noah", 9, "M")] }));
  e.ctx._today = "2027-03-05";
  post(e, base({ email: "later+regtest@example.com" }));              // first lesson 10 March
  e.mails.length = 0;
  e.ctx._today = "2027-02-28"; e.ctx.dailyCheck();
  assert.strictEqual(e.mails.length, 0, "too early");
  e.ctx._today = "2027-03-01"; e.ctx.dailyCheck();
  const rem = e.mails.filter((m) => /Erinnerung/.test(m.subject));
  assert.strictEqual(rem.length, 1); assert.strictEqual(rem[0].to, "rem+regtest@example.com");
  assert(rem[0].body.includes("Lina und Noah beginnen am Mittwoch, 3. März 2027"), rem[0].body);
  e.ctx.dailyCheck();
  assert.strictEqual(e.mails.filter((m) => /Erinnerung/.test(m.subject)).length, 1, "only once");
  e.ctx._today = "2027-03-08"; e.ctx.dailyCheck();
  assert.strictEqual(e.mails.filter((m) => /Erinnerung/.test(m.subject) && m.to === "later+regtest@example.com").length, 1);
});

test("dashboard: confirmed children, amounts paid and open, second group hint", () => {
  const e = fresh();
  post(e, base()); post(e, base());
  const sh = e.ss._sheets.Registrations, head = sh._data[0];
  sh._data[1][head.indexOf("Payment Status")] = "Paid";
  e.ctx.refreshDashboard();
  const d = e.ss._sheets.Dashboard._data, hdr = d[3], row = d.find((r) => r[0] === "rssz");
  const v = (h) => row[hdr.indexOf(h)];
  assert.strictEqual(v("Children (confirmed)"), 2); assert.strictEqual(v("Max places"), "no limit");
  assert.strictEqual(v("Expected CHF"), 826.2); assert.strictEqual(v("Paid CHF"), 413.1); assert.strictEqual(v("Open CHF"), 413.1);
  for (let i = 0; i < 9; i++) post(e, base());
  e.ctx.refreshDashboard();
  const row2 = e.ss._sheets.Dashboard._data.find((r) => r[0] === "rssz");
  assert(/second group/.test(row2[hdr.indexOf("Note")]));
});

test("attendance list: confirmed children, sorted, age, a column per lesson, – outside the booking", () => {
  const e = fresh();
  post(e, base({ children: [kid("Zoe", 9, "Weber")] }));
  post(e, base({ children: [kid("Ali", 6, "Amann")], plan: "next5" }));
  const r = e.ctx.attendanceList_("rssz");
  assert.strictEqual(r.children, 2);
  const d = e.ss._sheets["Attendance RSSZ"]._data;
  assert.strictEqual(d[3][2], "Age"); assert.strictEqual(d[3][4], "3.3."); assert.strictEqual(d[3].length, 4 + 17);
  assert.strictEqual(d[4][1], "Amann Ali"); assert.strictEqual(d[4][2], 6); assert.strictEqual(d[5][1], "Weber Zoe");
  assert.strictEqual(d[4][4], ""); assert.strictEqual(d[4][4 + 5], "–", "Ali booked 5 lessons only");
});

test("data retention: three months after the last lesson; contacts kept; other courses untouched", () => {
  const e = fresh();
  post(e, base({ email: "keep+regtest@example.com" }));
  post(e, base());
  courseCell(e, "serendipity-zollikon", "Lesson dates", "2027-08-19, 2027-08-26");
  courseCell(e, "serendipity-zollikon", "Registration open", "Yes");
  e.ctx._today = "2027-08-18";
  assert(post(e, base({ courseId: "serendipity-zollikon" })).ok);
  e.mails.length = 0;
  e.ctx._today = "2027-10-07"; e.ctx.dailyCheck();
  assert(e.mails.some((m) => /RSSZ: registrations will be deleted on 2027-10-14/.test(m.subject)), "notice a week before");
  e.ctx._today = "2027-10-14"; e.ctx.dailyCheck();
  const left = rows(e);
  assert.strictEqual(left.length, 1); assert.strictEqual(left[0]["Course ID"], "serendipity-zollikon");
  assert.strictEqual(e.ss._sheets["Kids Contacts"]._data.length, 4, "contacts stay");
  assert(e.mails.some((m) => /RSSZ: registrations deleted/.test(m.subject)));
});

test("course checks: lessons count vs dates, open without dates, ID format", () => {
  const e = fresh();
  courseCell(e, "rssz", "Lessons", 18);
  courseCell(e, "serendipity-horgen", "Lesson dates", "");
  const p = e.ctx.courseProblems_();
  assert(p.some((x) => /rssz: "Lessons" says 18 but 17/.test(x)), p.join("|"));
  assert(p.some((x) => /serendipity-horgen: registration is open but there are no lesson dates/.test(x)));
});

test("times and dates typed into the Courses tab stay text; a date in Classes is repaired", () => {
  const e = fresh();
  courseCell(e, "rssz", "Classes", require("vm").runInContext("new Date(Date.UTC(2026, 5, 1))", e.ctx));
  e.ctx.setup();
  const d = e.ss._sheets.Courses._data, c = d[0].indexOf("Classes");
  assert.strictEqual(d.find((r) => r[0] === "rssz")[c], "1-6");
  assert.strictEqual(get(e, { course: "rssz" }).course.time, "13:30–14:30");
});

test("test emails menu sends DE and EN to the owner only, stores nothing", () => {
  const e = fresh();
  e.ctx.testEmails();
  assert.strictEqual(e.mails.length, 2); assert(e.mails.every((m) => m.to === "owner@example.com"));
  assert.strictEqual(rows(e).length, 0);
});

// ---------------------------------------------------------------------------
let failed = 0;
results.forEach(([s, name]) => { if (s === "FAIL") failed++; console.log(s + "  " + name); });
console.log(`\n${results.length - failed}/${results.length} passed`);
process.exit(failed ? 1 : 0);
