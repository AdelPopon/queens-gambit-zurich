/**
 * Queen's Gambit Zürich · "Get involved" form (volunteering, donations, support)
 *
 * Its own Google Sheet ("QGZ Volunteers") and its own web app, separate from
 * event registrations. The website (js/site.js, section 8) posts JSON here;
 * the script validates, stores the offer in the "Volunteers" tab, reads it
 * back, and only then emails the person (EN/DE) and info@.
 *
 * Setup instructions: registration/volunteer/README.md
 */

var SETTINGS = {
  LOG_SHEET: 'Log',
  ADMIN_EMAIL: 'info@queensgambitzurich.ch',
  REPLY_TO: 'info@queensgambitzurich.ch',
  SENDER_NAME: "Queen's Gambit Zürich",
  MIN_FILL_MS: 3000,          // faster submissions are treated as bots
  MAX_PER_HOUR: 60,           // overall limit across all visitors
  MAX_PER_EMAIL_HOUR: 5       // repeated attempts with the same email address
};

function doPost(e) {
  var input;
  try { input = JSON.parse(e.postData.contents); } catch (err) { return reply_({ ok: false, code: 'invalid' }); }
  if (!input || input.kind !== 'volunteer') return reply_({ ok: false, code: 'invalid' });
  return volunteer_(input);
}

// Opening the web app URL in a browser shows only this (no data).
function doGet() {
  return ContentService.createTextOutput('QGZ Get involved form: OK');
}

/**
 * Run once from the editor (Run ▸ setup): creates the Volunteers and Log tabs.
 * Safe to run again; existing data is kept.
 */
function setup() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  volunteerSheet_();
  var log = ss.getSheetByName(SETTINGS.LOG_SHEET) || ss.insertSheet(SETTINGS.LOG_SHEET);
  if (log.getLastRow() === 0) log.appendRow(['Time', 'Type', 'Detail', 'Email (masked)']);
  var extra = ss.getSheetByName('Foglio1') || ss.getSheetByName('Sheet1') || ss.getSheetByName('Tabelle1');
  if (extra && extra.getLastRow() === 0 && ss.getSheets().length > 1) ss.deleteSheet(extra);
  Logger.log('Ready: tabs "' + VOL_SHEET + '" and "' + SETTINGS.LOG_SHEET + '".');
}

/** Optional (Run ▸ testEmails): sends you an English and a German confirmation. Nothing is stored. */
function testEmails() {
  var me = Session.getActiveUser().getEmail() || SETTINGS.ADMIN_EMAIL;
  ['en', 'de'].forEach(function (lang) {
    volunteerConfirmation_({ name: 'QGZ Test', email: me, lang: lang, help: ['coaching', 'materials', 'financial'], donation: '3 books', message: '' });
  });
  Logger.log('Test emails sent to ' + me);
}

function volunteerSheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(VOL_SHEET);
  if (!sheet) {
    sheet = ss.insertSheet(VOL_SHEET, 0);
    sheet.getRange(1, 1, 1, VOL_HEADERS.length).setValues([VOL_HEADERS]).setFontWeight('bold').setBackground('#E4E9FF');
    sheet.setFrozenRows(1);
    sheet.getRange('A:A').setNumberFormat('yyyy-mm-dd hh:mm:ss');
    sheet.setColumnWidth(2, 180); sheet.setColumnWidth(3, 220); sheet.setColumnWidth(4, 320); sheet.setColumnWidth(6, 320);
  }
  return sheet;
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
    var sheet = volunteerSheet_();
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
    'All offers: ' + SpreadsheetApp.getActiveSpreadsheet().getUrl()
  ];
  MailApp.sendEmail({
    to: SETTINGS.ADMIN_EMAIL,
    subject: 'Get involved: ' + r.name,
    body: lines.join('\n'), name: 'QGZ website', replyTo: r.email
  });
}

/* ---------- Helpers (same as the event registration script) ---------- */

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

function safe_(v) {
  v = String(v);
  return /^[=+\-@\t\r]/.test(v) ? "'" + v : v;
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

function toHtml_(lines) {
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };
  return '<div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.5;color:#202334">' +
    lines.map(function (l) { return l === '' ? '<br>' : '<div>' + esc(l) + '</div>'; }).join('') + '</div>';
}
