# "Get involved" form (Google Sheets + Apps Script)

The "I'd like to help" button in the Impact section opens a short form
(volunteering, donating books or materials, financial support). Offers go to
**their own** Google Sheet, separate from event registrations (one Sheet and
one script per event or action).

Until the web app URL is entered in `data/config.js` (`volunteer.endpoint`),
the button simply opens an email to info@queensgambitzurich.ch.

## One-time setup (about 10 minutes)

1. Go to <https://sheets.new> and name the Sheet `QGZ Volunteers`.
2. In the Sheet: *Extensions ▸ Apps Script*.
3. Replace everything in `Code.gs` with [`Code.gs`](Code.gs). Save.
4. *Project Settings* (gear icon) ▸ tick *Show "appsscript.json" manifest
   file in editor*. Open `appsscript.json` and replace its contents with
   [`appsscript.json`](appsscript.json). Save.
5. Choose `setup` in the function list and click *Run*. Allow the
   permissions (*Advanced ▸ Go to … (unsafe) ▸ Allow*; "unsafe" only means it
   is your own, unpublished script). The tabs **Volunteers** and **Log** appear.
6. *(Optional)* Run `testEmails`: you receive an English and a German
   confirmation; nothing is stored.
7. *Deploy ▸ New deployment ▸* gear icon ▸ *Web app*: Execute as **Me**,
   Who has access **Anyone**. Click *Deploy* and copy the **Web app URL**
   (ends in `/exec`).
8. Enter it in `data/config.js`: `volunteer: { endpoint: "https://script.google.com/macros/s/…/exec" }`.

## Working with offers

- **Volunteers tab:** one row per message (date, name, email, offers,
  donation details, message, language, status "New"). Change the status as
  you follow up (e.g. "Contacted", "Done").
- **Log tab:** technical events (rejected spam, email problems), emails masked.
- Privacy Policy section 7: delete rows when no longer needed, at the latest
  12 months after the last contact.
- After editing `Code.gs`: *Deploy ▸ Manage deployments ▸* pencil ▸
  *Version: New version ▸ Deploy* (the URL stays the same).
