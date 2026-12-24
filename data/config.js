/* ==========================================================================
   Queen's Gambit Zürich: site configuration
   --------------------------------------------------------------------------
   Edit links and contact details here. Every button on the page that points
   to one of these keys updates automatically.

   A value of null means "not provided yet": buttons for that link are hidden
   automatically, or point to an on-page section instead (e.g. "Get in touch").
   Nothing incomplete is shown to visitors.
   ========================================================================== */

window.QGZ_CONFIG = {
  // Chess Puzzles: optional account and sync (Supabase free plan).
  // url: "https://<project>.supabase.co", anonKey: the project's public "anon"
  // key (safe in the browser; Row Level Security protects the data). While url
  // is null the puzzles work without accounts, as before.
  // Setup: tools/supabase/README.md
  // accountInvite: after the first completed unit, one discreet invitation to create an
  // account. Set to true once sign-in emails go through an own mail service (SMTP): until
  // then Supabase sends only about 2 emails per hour (tools/supabase/README.md).
  accountInvite: false,
  supabase: {
    url: "https://ihuflifdsrgkaezhmvip.supabase.co",   // project qgz-learning-platform
    // public key, meant for the browser; access is limited by Row Level Security
    anonKey: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlodWZsaWZkc3Jna2FlemhtdmlwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc4NzAxMzMsImV4cCI6MjExMzQ0NjEzM30.UuXSy7tod3rz4CLz3uQyvUW_mpZDbwEhFiW2fX2F5fo"
  },

  links: {
    // Main "Join the community" destination (WhatsApp community invite URL)
    whatsapp: null,

    // Instagram profile URL, e.g. "https://www.instagram.com/<handle>/"
    instagram: "https://www.instagram.com/queensgambitzurich/",

    // LinkedIn page URL (shown in the footer)
    linkedin: "https://www.linkedin.com/company/queensgambitzurich/",

    // Kids Chess workshop registration (the "Register" button in the Kids
    // Chess section). Set automatically below once kidsChess.endpoint is set.
    kidsRegistration: null,

    // Legal pages (English / German)
    impressum: { en: "/en/impressum/", de: "/impressum/" },
    privacy: { en: "/en/privacy/", de: "/datenschutz/" }
  },

  // Visitor statistics (GoatCounter, https://www.goatcounter.com): the site
  // code chosen when creating the GoatCounter account, e.g. "queensgambitzurich"
  // (dashboard at https://<code>.goatcounter.com). No cookies, no personal
  // data; described in the Privacy Policy. While it is null, nothing is loaded.
  analytics: {
    goatcounter: "queensgambitzurich"
  },

  // Event registration (QGZ × WINZ). The URL of the deployed Google Apps
  // Script web app ("…/exec"). It is not a secret: it only accepts new
  // registrations and never returns stored data. While it is null, the
  // "Register for free" button stays hidden, so no form is shown that
  // cannot store registrations. Setup: registration/README.md
  registration: {
    endpoint: "https://script.google.com/macros/s/AKfycbyZVFaN3BAbUFEfRiGaCsAm0Nff1_6liDWFZa2aYx-9jTgwcTwWoAs0lFFPi-E61mMcbQ/exec"
  },

  // "Get involved" form in the Impact section (volunteering, donations, support).
  // Its own Google Sheet "QGZ Volunteers" and web app (registration/volunteer/,
  // setup in its README). Paste the web app URL (ends in /exec) here.
  // null = the button opens an email to info@ instead.
  volunteer: { endpoint: "https://script.google.com/macros/s/AKfycbwC0YVpC1ig585ggrkCbzkhqbLcY058T1qGvna3DVaGTF1tjH-Xbh8_8Apw9x9mke_J/exec" },

  // QGZ Kids school courses (registration/school-courses, Sheet "QGZ Kids –
  // School Courses"). Separate script and Sheet from WINZ, Zollikon and the
  // newsletter. The page /kids/kurs/<id>/ reads the lesson dates from it.
  // While endpoint is null the page shows "Registration opens soon".
  // Setup: registration/school-courses/README.md
  schoolCourses: {
    endpoint: "https://script.google.com/macros/s/AKfycbyEIKNQQss5XgGF4-H3ZX51FR13mqSJpldF_nvcPvDsUuEegsH5yLCnh74kitM4iBXOow/exec",
    open: true,
    // School names shown at once while the course data loads (the open
    // schools and their dates still come from the Sheet). Keep the ids and
    // names in step with the Courses tab.
    schools: [
      // place, grades: extra lines in "Course info" for that school (optional)
      { id: "rssz", school: "Rudolf Steiner Schule Zürich",
        place: { en: "Grade 4 classroom, 3rd floor, Haus 37", de: "Klassenzimmer der 4. Klasse, 3. Stock, Haus 37" },
        grades: { en: "Grades 1 to 6", de: "1. bis 6. Klasse" } },
      { id: "serendipity-zollikon", school: "Serendipity Montessori School – Zollikon" },
      { id: "serendipity-horgen", school: "Trinity Montessori School – Horgen" }
    ]
  },

  // Kids Chess workshop registration (Zollikon Kids Chess, /kids/zollikon/).
  // The URL of the deployed Kids Chess Apps Script web app ("…/exec"), a
  // separate script and Sheet from the WINZ registration above. Like that
  // URL, it is not a secret: it accepts registrations and says which sessions
  // are full, but never returns stored data. While it is null, the
  // registration page shows no form and the Kids Chess "Register" button
  // keeps its fallback. Setup: registration/kids-chess/README.md
  kidsChess: {
    endpoint: "https://script.google.com/macros/s/AKfycbx6P4P_y_yHfGL5wGcaEjloJhFeifZsG_-OL1BXsmbYlqFBGk5rZOfVUz3WwWRLDLev/exec",
    page: { en: "/en/kids/zollikon/", de: "/kids/zollikon/" },
    // false = registration closed: the registration page shows the "closed"
    // message and the Register buttons become a "Registration closed" label.
    // (Also set "Registration open" to No in the Sheet's Settings tab.)
    open: false
  },

  // Newsletter (Mailchimp audience "Queen's Gambit Zürich", double opt-in).
  // The form sends signups to a Google Apps Script web app (newsletter/),
  // which adds new addresses to Mailchimp as "pending" (Mailchimp then sends
  // its confirmation email) and never changes existing contacts. The Mailchimp
  // API key lives only in that script. While "endpoint" is null, the form
  // stays hidden. Setup: newsletter/README.md
  newsletter: {
    endpoint: "https://script.google.com/macros/s/AKfycbxsVjO5oMMFWyY_-zlMf4mamnJbldoe3oRCeUiQsexRnECnObBCPRafPxKHN-MRd3W97w/exec"
  },

  contact: {
    // Source: Kinder Schach banner, October 2026
    email: "info@queensgambitzurich.ch"
  }
};

// The Kids Chess "Register" button points to the registration page only once
// the registration backend is connected.
if (window.QGZ_CONFIG.kidsChess.endpoint && window.QGZ_CONFIG.kidsChess.open !== false) {
  window.QGZ_CONFIG.links.kidsRegistration = window.QGZ_CONFIG.kidsChess.page;
}
// Links whose registration is closed: shown as a "Registration closed" label.
window.QGZ_CONFIG.closedLinks = { kidsRegistration: window.QGZ_CONFIG.kidsChess.open === false };
