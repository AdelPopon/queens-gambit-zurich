# QGZ Kids · School course registration

Registration for the weekly Kids Chess courses at schools. Parents register
on one page per school and pay QGZ Kids directly (invoice by email, TWINT or
bank transfer). This is a **separate** system from the WINZ event, Zollikon
Kids Chess and the newsletter: own Google Sheet, own Apps Script, own web app
address.

| What | Where |
|---|---|
| Script (backend) | `registration/school-courses/apps-script/Code.gs` |
| Tests | `node registration/school-courses/test/run-tests.js` |
| Local preview | `node registration/school-courses/test/serve.js` → http://localhost:8080/kids/kurs/ |
| Page (DE / EN) | `/kids/kurs/`, `/en/kids/course/`, made by `python3 tools/build.py` from `tools/school_course.html` |
| Page script | `js/school-course.js` (prices with `js/kids-parents.js`) |
| Web app address | `data/config.js` → `schoolCourses.endpoint` |

## How it works

* **One page for all schools:** `/kids/kurs/` (DE) and `/en/kids/course/`
  (EN). Step 1: school (menu), child (first and last name, age 5–12), parent
  (name, email, phone). Step 2: the school's day, time, place and remaining
  lesson dates; the booking; more children; the price; the conditions.
* **Short link per school** (for QR codes): `/kids/kurs/<id>/` opens the page
  with that school chosen (`?schule=<id>`). Listed in `SCHOOL_COURSE_LINKS` in
  `tools/build.py`; a link to `/kids/kurs/?schule=<id>` works without it.
* **Courses tab:** one row per school. The **Course ID** (for example `rssz`)
  is the value in the links. A school with *Registration open* = Yes and
  lesson dates left appears in the menu. **Adding a school = adding a row:
  no code change, no build, no new deployment.**
* **Lesson dates** (column *Lesson dates*, for example
  `2027-03-03, 2027-03-10, …`) are what counts. Menu **QGZ Kids ▸ Check
  courses** warns when *Lessons* does not match them.
* **Booking**, always from the next lesson on: **the next 5 lessons**
  (CHF 27 per lesson) or **until the end of the school year** (all remaining
  lessons, −10%). With 5 or fewer lessons left only the second is offered.
  −5% for the second and each further child of the same family, also when
  registered later. Total rounded to CHF 0.05. Same rules as the parent price
  calculator (`js/kids-parents.js`); the script recalculates and never
  charges more than the page showed.
* **Places:** *Max places* empty = no limit. With a number, families go on
  the **waiting list** when the course is full. The dashboard says when a
  course has more than 10 children (hint for a second group).
* **Emails:** confirmation to the parent (German with "Sie", or English),
  notice to kids@queensgambitzurich.ch, reminder 2 days before the first
  lesson (daily, 7:00).
* **Kids Contacts tab:** every registering parent once (name, email,
  language). The form and the confirmation say that QGZ Kids emails them about
  Kids Chess events and that they can unsubscribe; write a date in
  *Unsubscribed* when someone does.
* **Data retention:** three months after the last lesson of a course, its
  registrations are deleted automatically (a week before, kids@ gets a
  reminder to export what accounting needs). Kids Contacts stay.
* **Protection:** hidden honeypot field, minimum time to fill in the form,
  limits per hour (overall and per email address), duplicates refused (same
  course, email and child), places checked on the server, no formulas can be
  injected into the Sheet.

## Setup (once, about 20 minutes)

Use the QGZ Google account (queensgambitzurich@gmail.com), the same as for
the other registrations.

1. **Create the Sheet.** Google Drive ▸ New ▸ Google Sheets. Name it
   **QGZ Kids – School Courses**. Do not reuse the WINZ or Zollikon Sheet.
2. **Add the script.** In the Sheet: Extensions ▸ Apps Script. Rename the
   project **QGZ Kids school course registration**. Delete the code in
   `Code.gs`, paste the whole content of
   `registration/school-courses/apps-script/Code.gs`, click Save.
3. **Run setup.** At the top choose the function **setup** and click Run.
   Google asks for permission (Sheets, sending email, triggers): choose the
   QGZ account, "Advanced", "Go to … (unsafe)", Allow. This is normal for
   your own script. Back in the Sheet you now have the tabs Courses (with
   RSSZ and the two Serendipity rows), Registrations, Dashboard, Log and
   Kids Contacts, and a menu **QGZ Kids** (reload the Sheet if it is not
   there).
4. **Check the Courses tab.** RSSZ has its 15 lesson dates. Fill in what is
   still empty for the other schools when you know it. Menu QGZ Kids ▸ Check
   courses must say "All courses look fine."
5. **Deploy as a web app.** In Apps Script: Deploy ▸ New deployment ▸ type
   **Web app**. Description "v1". Execute as: **Me**. Who has access:
   **Anyone**. Deploy, then copy the **Web app URL** (ends in `/exec`).
6. **Send as kids@ (recommended).** In Gmail of the QGZ account: Settings ▸
   See all settings ▸ Accounts ▸ "Send mail as" ▸ Add another email address ▸
   `kids@queensgambitzurich.ch`, then confirm with the code sent to kids@.
   From then on, parent emails come from kids@. Without this step they come
   from the QGZ Gmail address, with "reply to" kids@.
7. **Test emails.** In the Sheet: QGZ Kids ▸ Send test emails to me. You
   receive the confirmation in German and English. Nothing is stored.
8. **Connect the website** (only with your OK, via a pull request): put the
   URL from step 5 into `data/config.js`:
   `schoolCourses: { endpoint: "https://script.google.com/macros/s/…/exec", open: true }`.
   Until then the page shows "Registration opens soon".
9. **Test registration** on the live page with an email address containing
   `regtest` (for example `yourname+regtest@gmail.com`). Then QGZ Kids ▸
   Remove test registrations.

**Changing the script later:** paste the new Code.gs, Save, then Deploy ▸
Manage deployments ▸ pencil ▸ Version: **New version** ▸ Deploy. The web app
address stays the same.

## Everyday use

* **New registration:** you get an email at kids@. Send the invoice, enter the
  date in *Invoice Sent*; when paid, set *Payment Status* to **Paid**.
* **Cancel:** set *Registration Status* to **Cancelled** (the row stays; it no
  longer counts for places or amounts).
* **Waiting list → place:** set the status to **Confirmed** and the payment
  status to **Open**, then write to the parents.
* **Attendance list:** QGZ Kids ▸ Create attendance list… ▸ enter the Course
  ID (e.g. `rssz`). A tab "Attendance RSSZ" is created with one column per
  lesson ("–" = lesson not booked). Print with File ▸ Print, landscape.
* **Close registration:** *Registration open* = No in the Courses tab.
* **Hide prices** on the page: *Publish prices* = No.
* **Dashboard:** updates by itself; menu QGZ Kids ▸ Update dashboard forces it.

## Adding a school

1. A new row in the Courses tab: Course ID (lowercase letters, numbers and
   "-"), school, day, time, room, lesson dates, *Language* English,
   *Registration open* = Yes, *Publish prices* = Yes. It appears in the menu
   at once.
2. Optional, for a QR code: add the ID to `SCHOOL_COURSE_LINKS` in
   `tools/build.py` and run `python3 tools/build.py` (short link
   `/kids/kurs/<id>/`), or use `https://queensgambitzurich.ch/kids/kurs/?schule=<id>`.
