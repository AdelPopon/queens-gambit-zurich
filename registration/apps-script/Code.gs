/**
 * Queen's Gambit Zürich · event registration (Google Apps Script)
 * ------------------------------------------------------------------------
 * Receives registrations from the website form, stores them in this Google
 * Sheet and then sends the confirmation emails.
 *
 * Order of operations (so a visitor never sees a false confirmation):
 *   1. validate input and spam checks
 *   2. lock, check for duplicates (same email, case-insensitive), append row
 *   3. read the row back to confirm it was stored
 *   4. only then send the participant confirmation and the admin notification
 *   5. answer { ok: true, stored: true }; any failure before step 3 answers
 *      { ok: false, code } and sends no email.
 *
 * The web app only ACCEPTS registrations. It never returns stored data, so
 * the public URL cannot be used to read the participant list.
 * Setup instructions: registration/README.md
 */

var SETTINGS = {
  SHEET_NAME: 'Registrations',
  SUMMARY_SHEET: 'Summary',
  LOG_SHEET: 'Log',
  ADMIN_EMAIL: 'info@queensgambitzurich.ch',
  REPLY_TO: 'info@queensgambitzurich.ch',
  SENDER_NAME: "Queen's Gambit Zürich",
  MIN_FILL_MS: 3000,          // faster submissions are treated as bots
  MAX_PER_HOUR: 60,           // overall limit across all visitors
  MAX_PER_EMAIL_HOUR: 5       // repeated attempts with the same email address
};

// Events that accept registrations. The key is the event id from data/events.js.
var EVENTS = {
  'chess-club-2026-11-29': {
    open: true,
    en: {
      title: "QGZ × WINZ | Beyond the Chessboard",
      date: 'Sunday, 29 November 2026',
      time: 'from 13:00',
      location: "ROBIN’S, Zähringerstrasse 33, 8001 Zürich"
    },
    de: {
      title: "QGZ × WINZ | Beyond the Chessboard",
      date: 'Sonntag, 29. November 2026',
      time: 'ab 13:00 Uhr',
      location: "ROBIN’S, Zähringerstrasse 33, 8001 Zürich"
    }
  }
};

var HEADERS = ['Registration Date', 'Full Name', 'Email Address', 'Participation Type', 'Elo Rating', 'Language', 'Registration Status', 'Chess Club'];
var TYPES = { general: 'General', blitz: 'Blitz', both: 'Both' };
var TYPE_LABELS = {
  en: { general: 'General attendance', blitz: 'Blitz tournament', both: 'General attendance and blitz tournament' },
  de: { general: 'Allgemeine Teilnahme', blitz: 'Blitzturnier', both: 'Allgemeine Teilnahme und Blitzturnier' }
};

/* ---------------------------------------------------------------------- */

function doPost(e) {
  var input;
  try {
    input = JSON.parse((e && e.postData && e.postData.contents) || '{}');
  } catch (err) {
    return reply_({ ok: false, code: 'invalid' });
  }

  if (input && input.kind === 'volunteer') return volunteer_(input);   // "Get involved" form

  var check = validate_(input);
  if (!check.ok) {
    if (check.code !== 'spam') log_('rejected', check.code, input && input.email);
    return reply_({ ok: false, code: check.code === 'spam' ? 'invalid' : check.code });
  }
  var r = check.value;

  if (!rateLimit_(r.email)) {
    log_('rejected', 'rate', r.email);
    return reply_({ ok: false, code: 'rate' });
  }

  // --- store (under a lock, so two submissions cannot race) ---
  var lock = LockService.getScriptLock();
  var stored = false;
  var timestamp = new Date();
  try {
    lock.waitLock(20000);
    var sheet = sheet_();
    if (isDuplicate_(sheet, r.email)) {
      log_('rejected', 'duplicate', r.email);
      return reply_({ ok: false, code: 'duplicate' });
    }
    sheet.appendRow([
      timestamp, safe_(r.name), safe_(r.email), TYPES[r.type],
      (r.elo === '' || r.elo === 'None') ? r.elo : Number(r.elo), r.lang.toUpperCase(), 'Confirmed', safe_(r.club)
    ]);
    SpreadsheetApp.flush();
    var last = sheet.getLastRow();
    stored = String(sheet.getRange(last, 3).getValue()).toLowerCase() === safe_(r.email).toLowerCase();
  } catch (err) {
    log_('error', 'storage: ' + err, r.email);
    return reply_({ ok: false, code: 'server' });
  } finally {
    try { lock.releaseLock(); } catch (ignore) {}
  }
  if (!stored) {
    log_('error', 'storage: row not confirmed', r.email);
    return reply_({ ok: false, code: 'server' });
  }

  // --- emails: only after the registration is stored ---
  var mailOk = true;
  try {
    sendConfirmation_(r);
  } catch (err) {
    mailOk = false;
    log_('error', 'confirmation email: ' + err, r.email);
  }
  try {
    sendAdminNotice_(r, timestamp);
  } catch (err) {
    log_('error', 'admin email: ' + err, r.email);
  }
  log_('registered', TYPES[r.type] + (mailOk ? '' : ' (confirmation email failed)'), r.email);
  return reply_({ ok: true, stored: true, emailSent: mailOk });
}

// Health check only. Never returns registrations.
function doGet() {
  return reply_({ ok: true, service: 'qgz-registration' });
}

/* ---------------------------------------------------------------------- */

function validate_(x) {
  if (!x || typeof x !== 'object') return { ok: false, code: 'invalid' };
  if (x.website) return { ok: false, code: 'spam' };                                   // honeypot
  if (!(Number(x.elapsedMs) >= SETTINGS.MIN_FILL_MS)) return { ok: false, code: 'spam' }; // too fast
  var ev = EVENTS[x.eventId];
  if (!ev || !ev.open) return { ok: false, code: 'closed' };
  if (x.consent !== true) return { ok: false, code: 'invalid' };

  var name = String(x.name || '').replace(/\s+/g, ' ').trim();
  var email = String(x.email || '').trim();
  var type = String(x.type || '');
  var elo = String(x.elo == null ? '' : x.elo).trim();
  var lang = x.lang === 'de' ? 'de' : 'en';
  var club = String(x.club == null ? '' : x.club).replace(/\s+/g, ' ').trim();   // optional

  if (name.length < 2 || name.length > 100) return { ok: false, code: 'invalid' };
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return { ok: false, code: 'invalid' };
  if (!TYPES[type]) return { ok: false, code: 'invalid' };
  // Elo and chess club are asked only for the blitz tournament (Blitz or Both). There
  // both are required, unless "No Elo rating" / "No chess club" is ticked (stored as "None").
  if (type === 'blitz' || type === 'both') {
    if (x.eloNone === true) elo = 'None';
    else if (!(/^\d{1,4}$/.test(elo) && +elo >= 100 && +elo <= 3500)) return { ok: false, code: 'invalid' };
    if (x.clubNone === true) club = 'None';
    else if (club.length < 2 || club.length > 100) return { ok: false, code: 'invalid' };
  } else {
    elo = ''; club = '';
  }

  return { ok: true, value: { eventId: x.eventId, name: name, email: email, type: type, elo: elo, club: club, lang: lang } };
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

function isDuplicate_(sheet, email) {
  var last = sheet.getLastRow();
  if (last < 2) return false;
  var target = safe_(email).toLowerCase();
  var values = sheet.getRange(2, 3, last - 1, 1).getValues();
  for (var i = 0; i < values.length; i++) {
    if (String(values[i][0]).toLowerCase() === target) return true;
  }
  return false;
}

// Prevent spreadsheet formula injection ("=", "+", "-", "@" at the start).
function safe_(v) {
  v = String(v);
  return /^[=+\-@\t\r]/.test(v) ? "'" + v : v;
}

function sheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SETTINGS.SHEET_NAME);
  if (!sheet) { setup(); sheet = ss.getSheetByName(SETTINGS.SHEET_NAME); }
  else if (sheet.getLastColumn() < HEADERS.length) {
    // A column was added in a later version: add its header, keep all data.
    sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]).setFontWeight('bold').setBackground('#E4E9FF');
  }
  return sheet;
}

function reply_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function log_(kind, detail, email) {
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var log = ss.getSheetByName(SETTINGS.LOG_SHEET) || ss.insertSheet(SETTINGS.LOG_SHEET);
    if (log.getLastRow() === 0) log.appendRow(['Time', 'Type', 'Detail', 'Email (masked)']);
    log.appendRow([new Date(), kind, String(detail).slice(0, 500), mask_(email)]);
  } catch (err) {
    console.error('log failed: ' + err);
  }
  if (kind === 'error') console.error(kind + ': ' + detail);
}

function mask_(email) {
  email = String(email || '');
  var at = email.indexOf('@');
  return at > 1 ? email.charAt(0) + '***' + email.slice(at) : (email ? '***' : '');
}

/* ---------------------------------------------------------------------- */

function sendConfirmation_(r) {
  var ev = EVENTS[r.eventId][r.lang];
  var de = r.lang === 'de';
  var type = TYPE_LABELS[r.lang][r.type];
  var subject = de ? 'Anmeldebestätigung: ' + ev.title : 'Registration confirmed: ' + ev.title;
  var lines = de ? [
    'Hallo ' + r.name,
    '',
    'Vielen Dank für deine Anmeldung. Hiermit bestätigen wir deine Teilnahme:',
    '',
    ev.title,
    'Datum: ' + ev.date,
    'Zeit: ' + ev.time,
    'Ort: ' + ev.location,
    'Art der Teilnahme: ' + type
  ].concat(r.club && r.club !== 'None' ? ['Schachclub: ' + r.club] : []).concat([
    '',
    'Die Teilnahme ist kostenlos.',
    '',
    'Falls du nicht teilnehmen kannst oder deine Anmeldung ändern möchtest, antworte einfach auf diese E-Mail oder schreib an ' + SETTINGS.REPLY_TO + '.',
    '',
    'Wir freuen uns auf dich!',
    "Queen's Gambit Zürich",
    'https://queensgambitzurich.ch/'
  ]) : [
    'Hello ' + r.name,
    '',
    'Thank you for registering. This email confirms your place:',
    '',
    ev.title,
    'Date: ' + ev.date,
    'Time: ' + ev.time,
    'Location: ' + ev.location,
    'Participation type: ' + type
  ].concat(r.club && r.club !== 'None' ? ['Chess club: ' + r.club] : []).concat([
    '',
    'Participation is free of charge.',
    '',
    'If you cannot attend or would like to change your registration, simply reply to this email or write to ' + SETTINGS.REPLY_TO + '.',
    '',
    'We look forward to seeing you!',
    "Queen's Gambit Zürich",
    'https://queensgambitzurich.ch/en/'
  ]);
  MailApp.sendEmail({
    to: r.email,
    subject: subject,
    body: lines.join('\n'),
    htmlBody: toHtml_(lines),
    name: SETTINGS.SENDER_NAME,
    replyTo: SETTINGS.REPLY_TO
  });
}

function sendAdminNotice_(r, timestamp) {
  var ev = EVENTS[r.eventId].en;
  var when = Utilities.formatDate(timestamp, 'Europe/Zurich', 'yyyy-MM-dd HH:mm:ss');
  var lines = [
    'New registration for ' + ev.title,
    '',
    'Name: ' + r.name,
    'Email: ' + r.email,
    'Participation type: ' + TYPES[r.type],
    'Elo rating: ' + (r.elo || 'not asked (general attendance)'),
    'Chess club: ' + (r.club || 'not asked (general attendance)'),
    'Language: ' + r.lang.toUpperCase(),
    'Registered: ' + when + ' (Zürich time)',
    '',
    'All registrations: ' + SpreadsheetApp.getActiveSpreadsheet().getUrl()
  ];
  MailApp.sendEmail({
    to: SETTINGS.ADMIN_EMAIL,
    subject: 'New registration: ' + r.name + ' (' + TYPES[r.type] + ')',
    body: lines.join('\n'),
    name: 'QGZ registration'
  });
}

function toHtml_(lines) {
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };
  return '<div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.5;color:#202334">' +
    lines.map(function (l) { return l === '' ? '<br>' : '<div>' + esc(l) + '</div>'; }).join('') + '</div>';
}

/* ---------------------------------------------------------------------- */

/**
 * Run once from the Apps Script editor (Run ▸ setup). Creates the
 * Registrations, Summary and Log sheets with headers, formats and a filter.
 * Safe to run again: existing data is kept.
 */
function setup() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  ss.setSpreadsheetTimeZone('Europe/Zurich');

  var sheet = ss.getSheetByName(SETTINGS.SHEET_NAME) || ss.insertSheet(SETTINGS.SHEET_NAME, 0);
  sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]).setFontWeight('bold').setBackground('#E4E9FF');
  sheet.setFrozenRows(1);
  sheet.getRange('A:A').setNumberFormat('yyyy-mm-dd hh:mm:ss');
  sheet.getRange('E:E').setNumberFormat('0');
  sheet.setColumnWidths(1, HEADERS.length, 170);
  if (!sheet.getFilter()) sheet.getRange(1, 1, Math.max(sheet.getMaxRows(), 2), HEADERS.length).createFilter();

  buildSummary_(ss);

  var log = ss.getSheetByName(SETTINGS.LOG_SHEET) || ss.insertSheet(SETTINGS.LOG_SHEET);
  if (log.getLastRow() === 0) log.appendRow(['Time', 'Type', 'Detail', 'Email (masked)']);
  log.setFrozenRows(1);
}

/**
 * Summary tab: totals per participation type and the list of blitz players.
 * Works in every spreadsheet language: the counts use no argument separator at
 * all, and the separator for the lists (";" in Italian or German, "," in
 * English) is detected from the spreadsheet itself.
 */
function buildSummary_(ss) {
  var sum = ss.getSheetByName(SETTINGS.SUMMARY_SHEET) || ss.insertSheet(SETTINGS.SUMMARY_SHEET, 1);
  sum.getRange('A1:E' + Math.max(sum.getMaxRows(), 1)).clearContent();
  var sep = separator_(sum);
  var R = "'" + SETTINGS.SHEET_NAME + "'";
  var type = R + '!D2:D', names = R + '!B2:B', elo = R + '!E2:E';
  var count = function (t) { return 'SUMPRODUCT(--(' + type + '="' + t + '"))'; };
  var blitz = '(' + type + '="Blitz")+(' + type + '="Both")';
  var rows = [
    ['Overview', ''],
    ['Total registrations', '=COUNTA(' + R + '!C2:C)'],
    ['General only', '=' + count('General')],
    ['Blitz only', '=' + count('Blitz')],
    ['Both', '=' + count('Both')],
    ['Blitz tournament players (Blitz + Both)', '=' + count('Blitz') + '+' + count('Both')]
  ];
  rows.forEach(function (r, i) {
    sum.getRange(i + 1, 1).setValue(r[0]);
    if (r[1]) sum.getRange(i + 1, 2).setFormula(r[1]);
  });
  sum.getRange('A1').setFontWeight('bold');
  sum.getRange('D1:E1').setValues([['Blitz tournament players', 'Elo']]).setFontWeight('bold');
  sum.getRange('D2').setFormula('=IFERROR(FILTER(' + names + sep + blitz + ')' + sep + '"")');
  sum.getRange('E2').setFormula('=IFERROR(FILTER(' + elo + sep + blitz + ')' + sep + '"")');
  sum.setColumnWidth(1, 300);
  sum.setColumnWidth(4, 220);
}

/* ";" when the spreadsheet writes decimals with a comma (Italian, German, ...), else ",". */
function separator_(sheet) {
  var cell = sheet.getRange('Z1');
  cell.setFormula('=1/2');
  SpreadsheetApp.flush();
  var shown = String(cell.getDisplayValue());
  cell.clearContent();
  return shown.indexOf(',') > -1 ? ';' : ',';
}

/**
 * Run once from the editor (Run ▸ getReady) before registrations open:
 * repairs the Summary formulas and removes the test registrations (names
 * marked "please delete" / "bitte löschen", or +regtest email addresses).
 * Real registrations are never touched. Safe to run again.
 */
function getReady() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = sheet_();
  var removed = 0;
  for (var r = sheet.getLastRow(); r >= 2; r--) {
    var name = String(sheet.getRange(r, 2).getValue());
    var email = String(sheet.getRange(r, 3).getValue()).toLowerCase();
    if (/please delete|bitte löschen/i.test(name) || /\+regtest/.test(email)) { sheet.deleteRow(r); removed++; }
  }
  buildSummary_(ss);
  var extra = ss.getSheetByName('Foglio1') || ss.getSheetByName('Sheet1') || ss.getSheetByName('Tabelle1');
  if (extra && extra.getLastRow() === 0 && ss.getSheets().length > 1) ss.deleteSheet(extra);
  SpreadsheetApp.flush();
  Logger.log('Test registrations removed: ' + removed + '. Summary rebuilt. Registrations now: ' +
    Math.max(sheet.getLastRow() - 1, 0) + '.');
}

/**
 * Optional: run from the editor to send yourself a test confirmation (EN and DE)
 * without touching the Registrations sheet.
 */
function testEmails() {
  var me = Session.getActiveUser().getEmail();
  ['en', 'de'].forEach(function (lang) {
    sendConfirmation_({ eventId: 'chess-club-2026-11-29', name: 'Test Person', email: me, type: 'both', elo: '1500', club: 'Test Chess Club', lang: lang });
  });
}

/* ======================================================================
 * "Get involved" form (Impact section): volunteering, donations, support.
 * Stored in the "Volunteers" sheet of this spreadsheet; the person gets a
 * confirmation and info@ a notification. Same order as registrations:
 * validate, store, read back, then email.
 * ==================================================================== */
var VOL_SHEET = 'Volunteers';
var VOL_HEADERS = ['Date', 'Full Name', 'Email Address', 'Offers', 'Donation (materials)', 'Message', 'Language', 'Status'];
var VOL_HELP = {
  en: { coaching: 'Coach or teach chess', youth: 'Help develop the youth center project', materials: 'Donate chess books or materials', financial: 'Support the project financially', other: 'Something else' },
  de: { coaching: 'Coachen oder Schach unterrichten', youth: 'Das Projekt mit dem Jugendzentrum mitentwickeln', materials: 'Schachbücher oder Material spenden', financial: 'Das Projekt finanziell unterstützen', other: 'Etwas anderes' }
};

function volunteer_(x) {
  if (x.website) return reply_({ ok: false, code: 'invalid' });                         // honeypot
  if (!(Number(x.elapsedMs) >= SETTINGS.MIN_FILL_MS)) return reply_({ ok: false, code: 'invalid' });
  var name = String(x.name || '').trim().replace(/\s+/g, ' ');
  var email = String(x.email || '').trim();
  var lang = x.lang === 'de' ? 'de' : 'en';
  var help = (Array.isArray(x.help) ? x.help : []).filter(function (h, i, a) { return VOL_HELP.en[h] && a.indexOf(h) === i; });
  var donation = help.indexOf('materials') > -1 ? String(x.donation || '').trim().slice(0, 300) : '';
  var message = String(x.message || '').trim().slice(0, 1000);
  if (name.length < 2 || name.length > 100 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 254 || !help.length || x.consent !== true) {
    log_('rejected', 'volunteer: invalid', email);
    return reply_({ ok: false, code: 'invalid' });
  }
  if (!rateLimit_(email)) { log_('rejected', 'volunteer: rate', email); return reply_({ ok: false, code: 'rate' }); }

  var r = { name: name, email: email, lang: lang, help: help, donation: donation, message: message };
  var lock = LockService.getScriptLock(), stored = false, timestamp = new Date();
  try {
    lock.waitLock(20000);
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName(VOL_SHEET);
    if (!sheet) {
      sheet = ss.insertSheet(VOL_SHEET);
      sheet.getRange(1, 1, 1, VOL_HEADERS.length).setValues([VOL_HEADERS]).setFontWeight('bold').setBackground('#E4E9FF');
      sheet.setFrozenRows(1);
      sheet.getRange('A:A').setNumberFormat('yyyy-mm-dd hh:mm:ss');
    }
    sheet.appendRow([timestamp, safe_(name), safe_(email), help.map(function (h) { return VOL_HELP.en[h]; }).join(', '),
      safe_(donation), safe_(message), lang.toUpperCase(), 'New']);
    SpreadsheetApp.flush();
    stored = String(sheet.getRange(sheet.getLastRow(), 3).getValue()).toLowerCase() === safe_(email).toLowerCase();
  } catch (err) {
    log_('error', 'volunteer storage: ' + err, email);
    return reply_({ ok: false, code: 'server' });
  } finally {
    try { lock.releaseLock(); } catch (ignore) {}
  }
  if (!stored) return reply_({ ok: false, code: 'server' });

  var mailOk = true;
  try { volunteerConfirmation_(r); } catch (err) { mailOk = false; log_('error', 'volunteer confirmation: ' + err, email); }
  try { volunteerNotice_(r, timestamp); } catch (err) { log_('error', 'volunteer admin email: ' + err, email); }
  log_('volunteer', help.join(',') + (mailOk ? '' : ' (confirmation email failed)'), email);
  return reply_({ ok: true, stored: true, emailSent: mailOk });
}

function volunteerConfirmation_(r) {
  var de = r.lang === 'de';
  var offers = r.help.map(function (h) { return '• ' + VOL_HELP[r.lang][h]; });
  var money = r.help.indexOf('financial') > -1;
  var lines = de ? [
    'Hallo ' + r.name, '',
    'Vielen Dank, dass du Queen\'s Gambit Zürich unterstützen möchtest! Wir haben deine Nachricht erhalten:', ''
  ].concat(offers).concat(r.donation ? ['', 'Spende: ' + r.donation] : []).concat([
    '',
    money ? 'Wegen einer finanziellen Unterstützung melden wir uns persönlich bei dir.' : 'Wir melden uns bald bei dir.',
    '',
    'Falls du noch etwas ergänzen möchtest, antworte einfach auf diese E-Mail.',
    '',
    'Herzliche Grüsse',
    "Queen's Gambit Zürich",
    'https://queensgambitzurich.ch/'
  ]) : [
    'Hello ' + r.name, '',
    'Thank you for wanting to support Queen\'s Gambit Zürich! We have received your message:', ''
  ].concat(offers).concat(r.donation ? ['', 'Donation: ' + r.donation] : []).concat([
    '',
    money ? 'We will get in touch with you personally about financial support.' : 'We will get in touch with you soon.',
    '',
    'If you would like to add anything, simply reply to this email.',
    '',
    'Kind regards',
    "Queen's Gambit Zürich",
    'https://queensgambitzurich.ch/en/'
  ]);
  MailApp.sendEmail({
    to: r.email,
    subject: de ? 'Danke für deine Unterstützung' : 'Thank you for your support',
    body: lines.join('\n'), htmlBody: toHtml_(lines),
    name: SETTINGS.SENDER_NAME, replyTo: SETTINGS.REPLY_TO
  });
}

function volunteerNotice_(r, timestamp) {
  var lines = [
    'New "Get involved" message from the website', '',
    'Name: ' + r.name,
    'Email: ' + r.email,
    'Would like to: ' + r.help.map(function (h) { return VOL_HELP.en[h]; }).join(', '),
    'Donation (materials): ' + (r.donation || '-'),
    'Message: ' + (r.message || '-'),
    'Language: ' + r.lang.toUpperCase(),
    'Received: ' + Utilities.formatDate(timestamp, 'Europe/Zurich', 'yyyy-MM-dd HH:mm:ss') + ' (Zürich time)', '',
    'All offers: ' + SpreadsheetApp.getActiveSpreadsheet().getUrl() + ' (tab "Volunteers")'
  ];
  MailApp.sendEmail({
    to: SETTINGS.ADMIN_EMAIL,
    subject: 'Get involved: ' + r.name,
    body: lines.join('\n'), name: 'QGZ website', replyTo: r.email
  });
}
