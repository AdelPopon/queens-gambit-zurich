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

const RSSZ = ["2027-03-03", "2027-03-10", "2027-03-17", "2027-03-24", "2027-03-31", "2027-04-14", "2027-05-19", "2027-05-26",
  "2027-06-02", "2027-06-09", "2027-06-16", "2027-06-23", "2027-06-30", "2027-07-07", "2027-07-14"];

function post(env, body) { return env.ctx.doPost({ postData: { contents: JSON.stringify(body) } }).body; }
function get(env, q) { return env.ctx.doGet({ parameter: q }).body; }

let n = 0;
function base(over) {
  n++;
  return Object.assign({
    courseId: "rssz", plan: "year", firstLesson: "2027-03-03",
    children: [{ first: "Lina", last: "Muster", cls: 2, experience: "never" }],
    parentFirst: "Anna", parentLast: "Muster", email: "parent" + n + "+regtest@example.com", phone: "+41 79 123 45 67",
    photo: "no", notes: "", consent: true, terms: true, marketing: false, lang: "de",
    website: "", elapsedMs: 9000
  }, over || {});
}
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

test("setup creates Courses (3 starting rows), Registrations, Dashboard, Log, Marketing Contacts", () => {
  const e = fresh();
  ["Courses", "Registrations", "Dashboard", "Log", "Marketing Contacts"].forEach((s) => assert(e.ss._sheets[s], s));
  assert(!e.ss._sheets.Sheet1, "empty default tab removed");
  const c = e.ctx.readCourses_();
  assert.strictEqual(Object.keys(c).join(), "rssz,serendipity-zollikon,serendipity-horgen");
  assert.strictEqual(JSON.stringify(c.rssz.dates), JSON.stringify(RSSZ));
  assert.strictEqual(c.rssz.start, "2027-03-03"); assert.strictEqual(c.rssz.end, "2027-07-14");
  assert.strictEqual(c.rssz.max, null); assert.strictEqual(c.rssz.min, 5);
  assert.strictEqual(c.rssz.classes.join(), "1,6"); assert.strictEqual(c.rssz.open, true); assert.strictEqual(c.rssz.publish, true);
  assert.strictEqual(c["serendipity-zollikon"].max, 10); assert.strictEqual(c["serendipity-zollikon"].open, false);
  assert.strictEqual(c["serendipity-zollikon"].dates.length, 0, "unknown data left empty");
  assert.strictEqual(e.ctx.courseProblems_().length, 0, e.ctx.courseProblems_().join("|"));
  assert.strictEqual(e.triggers.filter((t) => t === "dailyCheck").length, 1);
  e.ctx.setup();                                         // safe to run again
  assert.strictEqual(e.triggers.filter((t) => t === "dailyCheck").length, 1);
  assert.strictEqual(Object.keys(e.ctx.readCourses_()).length, 3);
});

test("GET: course facts and remaining lessons, no personal data", () => {
  const e = fresh();
  const r = get(e, { course: "RSSZ" });
  assert.strictEqual(r.ok, true); assert.strictEqual(r.course.school, "Rudolf Steiner Schule Zürich");
  assert.strictEqual(r.course.time, "13:30–14:30"); assert.strictEqual(r.course.room, "Raum 4");
  assert.deepStrictEqual(r.course.lessons, RSSZ); assert.strictEqual(r.course.open, true); assert.strictEqual(r.course.full, false);
  assert.deepStrictEqual(r.pricing, { currency: "CHF", perLesson: 27, yearDiscount: 10, siblingDiscount: 5 });
  assert.strictEqual(get(e, { course: "nope" }).code, "unknown");
  e.ctx._today = "2027-06-01";
  assert.deepStrictEqual(get(e, { course: "rssz" }).course.lessons, RSSZ.slice(8), "only lessons from today");
  courseCell(e, "rssz", "Publish prices", "No");
  assert.strictEqual(get(e, { course: "rssz" }).pricing, null);
});

test("until the end of the school year: 15 lessons with 10% discount, siblings −5%", () => {
  const e = fresh();
  const r = post(e, base({ children: [{ first: "Lina", last: "Muster", cls: 2, experience: "never" }, { first: "Noah", last: "Muster", cls: 5, experience: "basic" }],
    expectedTotal: Parents.calculate(15, 2, true).total }));
  assert.strictEqual(r.ok, true, JSON.stringify(r)); assert.strictEqual(r.status, "confirmed");
  assert.strictEqual(r.lessons, 15); assert.strictEqual(r.total, 71080);        // 364.50 + 346.275 = 710.775 → 710.80 (CHF 0.05)
  const rs = rows(e);
  assert.strictEqual(rs.length, 2);
  assert.strictEqual(rs[0]["Price"], 364.5); assert.strictEqual(rs[1]["Price"], 346.28);
  assert.strictEqual(rs[0]["Price per Lesson"], 24.3); assert.strictEqual(rs[1]["Price per Lesson"], 23.09);
  assert.strictEqual(rs[0]["Family Total"], 710.8); assert.strictEqual(rs[1]["Family Total"], "");
  assert.strictEqual(rs[1]["Sibling Discount"], "Yes"); assert.strictEqual(rs[0]["Family ID"], rs[1]["Family ID"]);
  assert.strictEqual(rs[0]["Plan"], "Until the end of the school year");
  assert.strictEqual(rs[0]["First Lesson"], "2027-03-03"); assert.strictEqual(rs[0]["Last Lesson"], "2027-07-14");
  assert.strictEqual(rs[0]["Registration Status"], "Confirmed"); assert.strictEqual(rs[0]["Payment Status"], "Open");
  assert.strictEqual(rs[0]["Parent Phone"], "+41 79 123 45 67");
});

test("number of lessons: at least 5, fewer than the remaining lessons, no 10% discount", () => {
  const e = fresh();
  assert.strictEqual(post(e, base({ plan: "lessons", lessons: 4 })).field, "lessons");
  assert.strictEqual(post(e, base({ plan: "lessons", lessons: 15 })).field, "lessons", "all lessons = the discounted option");
  const r = post(e, base({ plan: "lessons", lessons: 5, firstLesson: "2027-03-10", expectedTotal: 13500 }));
  assert.strictEqual(r.ok, true, JSON.stringify(r)); assert.strictEqual(r.total, 13500);
  const row = rows(e)[0];
  assert.strictEqual(row["First Lesson"], "2027-03-10"); assert.strictEqual(row["Last Lesson"], "2027-04-14");
  assert.strictEqual(row["Lessons"], 5); assert.strictEqual(row["Plan"], "Number of lessons");
});

test("joining later: any lesson from today, the discount option covers the remaining lessons", () => {
  const e = fresh();
  e.ctx._today = "2027-06-01";
  assert.strictEqual(post(e, base({ firstLesson: "2027-03-03" })).field, "firstLesson", "past lesson");
  assert.strictEqual(post(e, base({ firstLesson: "2027-06-03" })).field, "firstLesson", "not a lesson date");
  const r = post(e, base({ firstLesson: "2027-06-02" }));
  assert.strictEqual(r.ok, true); assert.strictEqual(r.lessons, 7); assert.strictEqual(r.total, Parents.calculate(7, 1, true).total);
  // five lessons left: only the option until the end of the school year
  assert.strictEqual(post(e, base({ firstLesson: "2027-06-16", plan: "lessons", lessons: 5 })).field, "lessons");
  assert.strictEqual(post(e, base({ firstLesson: "2027-06-16", plan: "year" })).lessons, 5);
});

test("a sibling registered later still gets the 5% discount; never more than the shown total", () => {
  const e = fresh();
  const email = "family+regtest@example.com";
  assert(post(e, base({ email })).ok);
  const r = post(e, base({ email, children: [{ first: "Noah", last: "Muster", cls: 4, experience: "beginner" }], expectedTotal: Parents.calculate(15, 1, true).total }));
  assert.strictEqual(r.ok, true); assert.strictEqual(r.siblingsEarlier, 1);
  assert.strictEqual(r.total, 34630);                       // 23.085 × 15 = 346.275 → 346.30
  assert.strictEqual(rows(e)[1]["Sibling Discount"], "Yes");
  // a total higher than shown is refused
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
  assert.strictEqual(post(e, base({ children: [{ first: "Lina", last: "Muster", cls: 2, experience: "never" }, { first: "lina", last: "muster", cls: 2, experience: "never" }] })).field, "children");
});

test("spam protection: honeypot, too fast, rate limit per email", () => {
  const e = fresh();
  assert.strictEqual(post(e, base({ website: "x" })).code, "invalid");
  assert.strictEqual(post(e, base({ elapsedMs: 500 })).code, "invalid");
  assert.strictEqual(rows(e).length, 0);
  const email = "many+regtest@example.com";
  for (let i = 0; i < 6; i++) post(e, base({ email, children: [{ first: "Kid" + "abcdef"[i], last: "X", cls: 1, experience: "never" }] }));
  assert.strictEqual(post(e, base({ email, children: [{ first: "Kidz", last: "X", cls: 1, experience: "never" }] })).code, "rate");
});

test("validation: class 1–6, experience, names, email, phone, consent, terms, closed course", () => {
  const e = fresh();
  const kid = (o) => [Object.assign({ first: "Lina", last: "M", cls: 2, experience: "never" }, o)];
  assert.strictEqual(post(e, base({ children: kid({ cls: 7 }) })).field, "class");
  assert.strictEqual(post(e, base({ children: kid({ cls: 0 }) })).field, "class");
  assert.strictEqual(post(e, base({ children: kid({ experience: "x" }) })).field, "experience");
  assert.strictEqual(post(e, base({ children: kid({ first: "123" }) })).field, "childFirst");
  assert.strictEqual(post(e, base({ children: [] })).field, "children");
  assert.strictEqual(post(e, base({ children: Array.from({ length: 6 }, (_, i) => ({ first: "K" + "abcdef"[i], last: "M", cls: 1, experience: "never" })) })).field, "children");
  assert.strictEqual(post(e, base({ email: "no" })).field, "email");
  assert.strictEqual(post(e, base({ phone: "12" })).field, "phone");
  assert.strictEqual(post(e, base({ consent: false })).field, "consent");
  assert.strictEqual(post(e, base({ terms: false })).field, "terms");
  assert.strictEqual(post(e, base({ photo: "" })).field, "photo");
  assert.strictEqual(post(e, base({ plan: "x" })).field, "plan");
  assert.strictEqual(post(e, base({ courseId: "serendipity-zollikon" })).code, "closed");
  assert.strictEqual(post(e, base({ courseId: "nope" })).code, "closed");
  courseCell(e, "rssz", "Registration open", "No");
  assert.strictEqual(post(e, base()).code, "closed");
  assert.strictEqual(rows(e).length, 0);
});

test("formula injection is neutralised", () => {
  const e = fresh();
  assert(post(e, base({ parentFirst: "=HYPERLINK(1)", children: [{ first: "Lina", last: "+Muster", cls: 2, experience: "never" }] })).ok);
  const r = rows(e)[0];
  // stored as text (the mock turns unprotected "=..." into a formula object)
  assert.strictEqual(r["Parent First Name"], "=HYPERLINK(1)");
  assert.strictEqual(r["Child Last Name"], "+Muster");
});

test("places: a course with a maximum puts the family on the waiting list when full", () => {
  const e = fresh();
  courseCell(e, "rssz", "Max places", 2);
  assert.strictEqual(post(e, base()).status, "confirmed");
  const r = post(e, base({ children: [{ first: "A", last: "B", cls: 1, experience: "never" }, { first: "C", last: "B", cls: 1, experience: "never" }] }));
  assert.strictEqual(r.status, "waitlist", "two children, one place left");
  const rs = rows(e);
  assert.strictEqual(rs[1]["Registration Status"], "Waiting list"); assert.strictEqual(rs[1]["Payment Status"], "");
  assert.strictEqual(get(e, { course: "rssz" }).course.full, false);
  assert.strictEqual(post(e, base()).status, "confirmed");
  assert.strictEqual(get(e, { course: "rssz" }).course.full, true);
  assert(e.mails.some((m) => /^Warteliste:/.test(m.subject)));
});

test("emails: German (Sie) and English confirmation, notice to QGZ Kids, no false confirmation", () => {
  const e = fresh();
  post(e, base({ lang: "de", email: "de+regtest@example.com",
    children: [{ first: "Lina", last: "Muster", cls: 2, experience: "never" }, { first: "Noah", last: "Muster", cls: 5, experience: "basic" }] }));
  const de = e.mails.find((m) => m.to === "de+regtest@example.com");
  assert(de, "parent email");
  assert.strictEqual(de.subject, "Anmeldung erhalten: Kids Chess an der Rudolf Steiner Schule Zürich");
  ["Guten Tag Anna Muster", "Lina und Noah", "Mittwoch, 13:30–14:30", "Raum 4", "Bis Ende Schuljahr (10 % Rabatt)",
    "Mittwoch, 3. März 2027", "CHF 710.80", "Geschwisterrabatt 5 %", "TWINT oder Banküberweisung", "ab 5 Kindern", "Ihr QGZ Kids Team"]
    .forEach((s) => assert(de.body.includes(s), "DE body: " + s));
  assert(!/\bdu\b|\bdein/i.test(de.body), "formal Sie");
  assert.strictEqual(de.replyTo, "kids@queensgambitzurich.ch"); assert.strictEqual(de.name, "QGZ Kids");
  const admin = e.mails.find((m) => m.to === "kids@queensgambitzurich.ch");
  assert(admin && /RSSZ registration: Lina Muster, Noah Muster · CHF 710.80/.test(admin.subject), admin && admin.subject);
  assert(/To do: send the invoice/.test(admin.body));
  post(e, base({ lang: "en", email: "en+regtest@example.com", plan: "lessons", lessons: 6 }));
  const en = e.mails.find((m) => m.to === "en+regtest@example.com");
  ["Dear Anna Muster", "Wednesday, 3 March 2027", "6 lessons", "CHF 162.00", "TWINT or bank transfer", "Your QGZ Kids Team"]
    .forEach((s) => assert(en.body.includes(s), "EN body: " + s));
  const before = e.mails.length;
  post(e, base({ website: "bot" }));
  assert.strictEqual(e.mails.length, before, "no email when nothing was stored");
});

test("lesson reminder: two days before the first lesson, once per family", () => {
  const e = fresh();
  post(e, base({ email: "rem+regtest@example.com", children: [{ first: "Lina", last: "M", cls: 2, experience: "never" }, { first: "Noah", last: "M", cls: 3, experience: "never" }] }));
  post(e, base({ email: "later+regtest@example.com", firstLesson: "2027-03-10" }));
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

test("dashboard: confirmed, waiting list, minimum, amounts paid and open", () => {
  const e = fresh();
  post(e, base()); post(e, base());
  const sh = e.ss._sheets.Registrations, head = sh._data[0];
  sh._data[1][head.indexOf("Payment Status")] = "Paid";
  e.ctx.refreshDashboard();
  const d = e.ss._sheets.Dashboard._data, hdr = d[3], row = d.find((r) => r[0] === "rssz");
  const v = (h) => row[hdr.indexOf(h)];
  assert.strictEqual(v("Children (confirmed)"), 2); assert.strictEqual(v("Max places"), "no limit");
  assert.strictEqual(v("Minimum reached?"), "No, 3 missing");
  assert.strictEqual(v("Expected CHF"), 729); assert.strictEqual(v("Paid CHF"), 364.5); assert.strictEqual(v("Open CHF"), 364.5);
  for (let i = 0; i < 9; i++) post(e, base());
  e.ctx.refreshDashboard();
  const row2 = e.ss._sheets.Dashboard._data.find((r) => r[0] === "rssz");
  assert.strictEqual(row2[hdr.indexOf("Minimum reached?")], "Yes");
  assert(/second group/.test(row2[hdr.indexOf("Note")]));
});

test("attendance list: confirmed children, sorted, a column per lesson, – outside the booking", () => {
  const e = fresh();
  post(e, base({ children: [{ first: "Zoe", last: "Weber", cls: 3, experience: "never" }] }));
  post(e, base({ children: [{ first: "Ali", last: "Amann", cls: 1, experience: "never" }], plan: "lessons", lessons: 5 }));
  const r = e.ctx.attendanceList_("rssz");
  assert.strictEqual(r.children, 2);
  const d = e.ss._sheets["Attendance RSSZ"]._data;
  assert.strictEqual(d[3][4], "3.3."); assert.strictEqual(d[3].length, 4 + 15);
  assert.strictEqual(d[4][1], "Amann Ali"); assert.strictEqual(d[5][1], "Weber Zoe");
  assert.strictEqual(d[4][4], ""); assert.strictEqual(d[4][4 + 5], "–", "Ali booked 5 lessons only");
});

test("data retention: three months after the last lesson, marketing contacts kept, other courses untouched", () => {
  const e = fresh();
  post(e, base({ marketing: true, email: "keep+regtest@example.com" }));
  post(e, base());
  courseCell(e, "serendipity-zollikon", "Lesson dates", "2027-08-19, 2027-08-26");
  courseCell(e, "serendipity-zollikon", "Registration open", "Yes");
  e.ctx._today = "2027-08-18";
  assert(post(e, base({ courseId: "serendipity-zollikon", firstLesson: "2027-08-19" })).ok);
  e.mails.length = 0;
  e.ctx._today = "2027-10-07"; e.ctx.dailyCheck();
  assert(e.mails.some((m) => /RSSZ: registrations will be deleted on 2027-10-14/.test(m.subject)), "notice a week before");
  e.ctx._today = "2027-10-14"; e.ctx.dailyCheck();
  const left = rows(e);
  assert.strictEqual(left.length, 1); assert.strictEqual(left[0]["Course ID"], "serendipity-zollikon");
  const mk = e.ss._sheets["Marketing Contacts"]._data;
  assert.strictEqual(mk.length, 2); assert.strictEqual(mk[1][2], "keep+regtest@example.com");
  assert(e.mails.some((m) => /RSSZ: registrations deleted/.test(m.subject)));
});

test("course checks: lessons count vs dates, open without dates, ID format", () => {
  const e = fresh();
  courseCell(e, "rssz", "Lessons", 17);
  courseCell(e, "serendipity-horgen", "Registration open", "Yes");
  const p = e.ctx.courseProblems_();
  assert(p.some((x) => /rssz: "Lessons" says 17 but 15/.test(x)), p.join("|"));
  assert(p.some((x) => /serendipity-horgen: registration is open but there are no lesson dates/.test(x)));
});

test("Classes turned into a date by Sheets (\"1-6\" → 1 June) is still read as classes 1–6, and setup repairs it", () => {
  const e = fresh();
  courseCell(e, "rssz", "Classes", require("vm").runInContext("new Date(Date.UTC(2026, 5, 1))", e.ctx));   // a Date of the script's own realm, like Sheets
  const g = get(e, { course: "rssz" });
  assert.strictEqual(JSON.stringify(g.course.classes), "[1,6]");
  e.ctx.setup();
  const d = e.ss._sheets.Courses._data, c = d[0].indexOf("Classes");
  assert.strictEqual(d.find((r) => r[0] === "rssz")[c], "1-6");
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
