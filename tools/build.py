"""
Queen's Gambit Zürich · build the German site and the legal pages.

    python3 tools/build.py

English is the source: edit en/index.html (and the legal texts in this file),
then run the build. It needs Python 3 and Node.js (for the event data). It writes:

    index.html                 German home page (en/index.html + i18n/de.json)
    impressum/, datenschutz/   legal pages (DE)   en/impressum/, en/privacy/ (EN)
    winz/, en/winz/            QGZ × WINZ event page (event has taken place)
    kids/zollikon/, en/kids/zollikon/   Kids Chess workshop registration
    kids/schulen/, en/kids/schools/     Kids Chess school pricing calculator
    sitemap.xml                all pages with hreflang alternates
    and, in en/index.html and the pages above, the upcoming events for search
    engines and visitors without JavaScript (between the @events markers).

The build stops if any English text in en/index.html has no German translation.
"""
import hashlib
import json, pathlib, re, runpy, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "tools"))
from i18n_text import TOKEN, ATTR_RE, TRANSLATABLE_META, norm, has_words  # noqa: E402

SITE = "https://queensgambitzurich.ch"
EMAIL = "info@queensgambitzurich.ch"


# --------------------------------------------------------------------------
# 0. Upcoming events written into the HTML (search engines, AI tools and
#    visitors without JavaScript). Same data and function as the website
#    (data/events.js, js/event-schema.js), run with Node.js.
# --------------------------------------------------------------------------
import html as _html, subprocess, datetime  # noqa: E402

def zurich_today():
    try:
        from zoneinfo import ZoneInfo
        return datetime.datetime.now(ZoneInfo("Europe/Zurich")).date().isoformat()
    except Exception:
        return datetime.date.today().isoformat()

TODAY = zurich_today()

def event_data(lang, only=None, page_url=None):
    args = ["node", str(ROOT / "tools" / "events_data.js"), lang, TODAY] + ([only, page_url] if only else [])
    try:
        return json.loads(subprocess.run(args, check=True, capture_output=True, text=True).stdout)
    except FileNotFoundError:
        sys.exit("Node.js is needed for the event data: install it from https://nodejs.org/ and run the build again.")

def ld_script(graph, scope):
    data = json.dumps({"@context": "https://schema.org", "@graph": graph}, ensure_ascii=False, indent=1)
    return f'<script type="application/ld+json" id="qgz-events-ld" data-scope="{scope}">\n{data}\n</script>'

NOSCRIPT_INTRO = {"en": "Upcoming dates:", "de": "Nächste Termine:"}

def noscript_list(items, lang):
    rows = "\n".join(
        f'          <li><strong>{_html.escape(i["date"])}{" · " + _html.escape(i["time"]) if i["time"] else ""}</strong> · '
        f'{_html.escape(i["title"])} · {_html.escape(i["place"])}</li>' for i in items)
    return (f'<noscript>\n        <p class="event-empty">{NOSCRIPT_INTRO[lang]}</p>\n'
            f'        <ul class="event-noscript">\n{rows}\n        </ul>\n      </noscript>')

def strip_regions(html):
    """Generated regions back to plain markers (before translating)."""
    return re.sub(r"<!-- @(events-[a-z]+):start -->.*?<!-- @\1:end -->", r"<!-- @\1 -->", html, flags=re.S)

def fill_regions(html, lang):
    data = event_data(lang)
    parts = {"events-ld": ld_script(data["schema"], "list") if data["schema"] else "",
             "events-noscript": noscript_list(data["list"], lang) if data["list"] else ""}
    def sub(m):
        key = m.group(1)
        return f"<!-- @{key}:start -->{parts[key]}<!-- @{key}:end -->"
    html = strip_regions(html)
    return re.sub(r"<!-- @(events-[a-z]+)(?:: [^>]*)? -->", sub, html)

# --------------------------------------------------------------------------
# 1. German home page
# --------------------------------------------------------------------------
def translate_html(html, strings, keep):
    missing = []

    def tr_text(raw):
        n = norm(raw)
        if not has_words(n) or n in keep:
            return raw
        if n not in strings:
            missing.append(n)
            return raw
        lead = raw[: len(raw) - len(raw.lstrip())]
        trail = raw[len(raw.rstrip()):]
        return lead + strings[n] + trail

    def tr_tag(tag):
        def sub(m):
            name, val = m.group(1), m.group(2)
            if name == "content":
                meta = re.search(r'\b(?:name|property)="([^"]+)"', tag)
                if not meta or meta.group(1) not in TRANSLATABLE_META:
                    return m.group(0)
            if not has_words(val) or val in keep:
                return m.group(0)
            if val not in strings:
                missing.append(val)
                return m.group(0)
            return f'{name}="{strings[val]}"'
        return ATTR_RE.sub(sub, tag)

    out = []
    for part in TOKEN.split(html):
        if not part:
            continue
        if part.startswith("<!--") or part.lower().startswith(("<script", "<style")):
            out.append(part)
        elif part.startswith("<"):
            out.append(tr_tag(part))
        else:
            out.append(tr_text(part))
    return "".join(out), sorted(set(missing))


def set_lang_switch(html, current, en_href, de_href):
    def fix(m):
        lang = m.group(1)
        tag = m.group(0)
        tag = re.sub(r'\shref="[^"]*"', f' href="{en_href if lang == "en" else de_href}"', tag)
        tag = tag.replace(' aria-current="page"', "")
        if lang == current:
            tag = tag.replace(f'data-lang-link="{lang}"', f'data-lang-link="{lang}" aria-current="page"')
        return tag
    return re.sub(r'<a class="lang-switch__link" data-lang-link="(en|de)"[^>]*>', fix, html)


def build_home_de():
    src = strip_regions((ROOT / "en" / "index.html").read_text())
    data = json.loads((ROOT / "i18n" / "de.json").read_text())
    html, missing = translate_html(src, data["strings"], set(data["_keep"]))
    if missing:
        sys.exit("Missing German translations in i18n/de.json:\n  - " + "\n  - ".join(missing))

    html = html.replace('<html lang="en">', '<html lang="de">', 1)
    # assets are shared with the English site
    html = re.sub(r'\b(src|href)="(assets|css|data|js)/', r'\1="/\2/', html)
    html = html.replace('<link rel="canonical" href="https://queensgambitzurich.ch/en/">',
                        '<link rel="canonical" href="https://queensgambitzurich.ch/">')
    html = html.replace('<meta property="og:url" content="https://queensgambitzurich.ch/en/">',
                        '<meta property="og:url" content="https://queensgambitzurich.ch/">')
    html = html.replace('<meta property="og:locale" content="en_GB">\n<meta property="og:locale:alternate" content="de_CH">',
                        '<meta property="og:locale" content="de_CH">\n<meta property="og:locale:alternate" content="en_GB">')
    html = html.replace('"inLanguage": "en"', '"inLanguage": "de"')
    html = html.replace(
        '"description": "Women\'s chess in Switzerland: our club and community in Zürich offers regular meetings and coaching for all levels, plus Kids Chess for children."',
        '"description": "Frauenschach in der Schweiz: Schachclub und Community in Zürich mit regelmässigen Treffs und Coaching für alle Spielstärken, dazu Kids Chess für Kinder."')
    for en_s, de_s in [
        ('"knowsAbout": ["Chess", "Women\'s chess", "Chess for children"]', '"knowsAbout": ["Schach", "Frauenschach", "Schach für Kinder"]'),
        ('"name": "Switzerland"', '"name": "Schweiz"'),
        ('"name": "Programmes"', '"name": "Programme"'),
        ('"name": "Coaching Sessions"', '"name": "Coaching-Sessions"'),
        ('"name": "Regular chess club meetings"', '"name": "Regelmässige Schachclub-Treffs"'),
        ('"description": "Fridays from 19:00. All levels welcome."', '"description": "Freitags ab 19:00. Alle Spielstärken willkommen."'),
        ('"description": "Sundays from 15:00. All levels welcome."', '"description": "Sonntags ab 15:00. Alle Spielstärken willkommen."'),
        ('"description": "Our educational chess programme for children."', '"description": "Unser Bildungsprogramm für Kinder."'),
    ]:
        assert en_s in html, en_s
        html = html.replace(en_s, de_s)
    html = html.replace('"slogan": "A place for women to play chess."', '"slogan": "Ein Ort, an dem Frauen Schach spielen."')
    html = html.replace('href="/en/privacy/"', 'href="/datenschutz/"')
    html = html.replace('href="/en/puzzles/"', 'href="/aufgaben/"')
    html = html.replace('href="/en/impressum/"', 'href="/impressum/"')
    html = html.replace('href="/en/winz/"', 'href="/winz/"')
    html = html.replace('?subject=Get%20involved"', '?subject=Mithelfen"')
    html = set_lang_switch(html, "de", "/en/", "/")
    html = html.replace("<!-- ======================================================================\n     Queen's Gambit Zürich · Website v1",
                        "<!-- GENERATED by tools/build.py from en/index.html + i18n/de.json. Do not edit this file directly. -->\n"
                        "<!-- ======================================================================\n     Queen's Gambit Zürich · Website v1", 1)
    html = fill_regions(html, "de")
    (ROOT / "index.html").write_text(html)
    return html


# --------------------------------------------------------------------------
# 2. Legal pages (EN + DE)
# --------------------------------------------------------------------------
LEGAL = {
    "en": {
        "impressum": {"slug": "en/impressum", "title": "Impressum", "lead": "Information about the operator of this website.",
                      "description": "Impressum of Queen's Gambit Zürich, a women's chess club and community in Zürich, Switzerland."},
        "privacy": {"slug": "en/privacy", "title": "Privacy Policy", "lead": "How we handle data on this website.",
                    "description": "Privacy policy of Queen's Gambit Zürich and QGZ Kids: no cookies, privacy-friendly visitor statistics; how registrations, courses and the newsletter are handled under the Swiss FADP."},
        "eyebrow": "Legal", "updated": "Last updated", "home": "/en/",
    },
    "de": {
        "impressum": {"slug": "impressum", "title": "Impressum", "lead": "Angaben zur Betreiberin dieser Website.",
                      "description": "Impressum von Queen's Gambit Zürich, Schachclub und Community für Frauen in Zürich."},
        "privacy": {"slug": "datenschutz", "title": "Datenschutzerklärung", "lead": "Wie wir mit Daten auf dieser Website umgehen.",
                    "description": "Datenschutzerklärung von Queen's Gambit Zürich und QGZ Kids: keine Cookies, datenschutzfreundliche Besucherstatistik; wie Anmeldungen, Kurse und der Newsletter gemäss DSG bearbeitet werden."},
        "eyebrow": "Rechtliches", "updated": "Zuletzt aktualisiert", "home": "/",
    },
}

IMPRESSUM = {
    "en": f"""
        <h2>Website operator</h2>
        <p>Queen's Gambit Zürich (QGZ) and its educational programme for children, QGZ Kids<br>Zürich, Switzerland</p>

        <h2>Responsible person</h2>
        <p>Adela Ioana Popon, founder<br>
        Queen's Gambit Zürich and QGZ Kids are run by Adela Ioana Popon as a sole proprietorship. She is the provider of the paid services of QGZ Kids.</p>

        <h2>Contact</h2>
        <p>Adela Ioana Popon<br>Badenerstrasse 384<br>8004 Zürich<br>Switzerland</p>
        <p>Email: <span class="legal__email">{EMAIL}</span><br>
        QGZ Kids: <span class="legal__email">kids@queensgambitzurich.ch</span><br>
        Instagram: <a href="https://www.instagram.com/queensgambitzurich/" target="_blank" rel="noopener">@queensgambitzurich</a></p>

        <h2>Participation and fees</h2>
        <p>The regular meetings of our women's chess club are free of charge. QGZ Kids is a separate educational service with its own conditions and fees. Special events may have their own conditions of participation, which are announced with each event.</p>

        <h2>Liability for content</h2>
        <p>We prepare the information on this website with care. However, we cannot guarantee that it is always complete, accurate or up to date. Event details may change; if in doubt, please contact us.</p>

        <h2>External links</h2>
        <p>This website contains links to external websites, such as Instagram. We have no influence over their content, and their operators are responsible for it.</p>

        <h2>Copyright</h2>
        <p>The texts, photographs, logos and illustrations on this website belong to Queen's Gambit Zürich unless stated otherwise. Please ask us before reusing them. The fonts Archivo Black, Inter and League Spartan are used under the SIL Open Font License, Version 1.1.</p>

        <p class="legal__updated">Last updated: 17 December 2026</p>
""",
    "de": f"""
        <h2>Betreiberin der Website</h2>
        <p>Queen's Gambit Zürich (QGZ) und das Bildungsprogramm für Kinder QGZ Kids<br>Zürich, Schweiz</p>

        <h2>Verantwortliche Person</h2>
        <p>Adela Ioana Popon, Gründerin<br>
        Queen's Gambit Zürich und QGZ Kids werden von Adela Ioana Popon als Einzelunternehmen geführt. Sie ist die Anbieterin der kostenpflichtigen Angebote von QGZ Kids.</p>

        <h2>Kontakt</h2>
        <p>Adela Ioana Popon<br>Badenerstrasse 384<br>8004 Zürich<br>Schweiz</p>
        <p>E-Mail: <span class="legal__email">{EMAIL}</span><br>
        QGZ Kids: <span class="legal__email">kids@queensgambitzurich.ch</span><br>
        Instagram: <a href="https://www.instagram.com/queensgambitzurich/" target="_blank" rel="noopener">@queensgambitzurich</a></p>

        <h2>Teilnahme und Kosten</h2>
        <p>Die regelmässigen Treffen unseres Schachclubs für Frauen sind kostenlos. QGZ Kids ist ein separates Bildungsangebot mit eigenen Bedingungen und Kosten. Für Spezialanlässe können eigene Teilnahmebedingungen gelten; sie werden beim jeweiligen Anlass bekannt gegeben.</p>

        <h2>Haftung für Inhalte</h2>
        <p>Wir erstellen die Informationen auf dieser Website mit Sorgfalt. Wir können jedoch nicht garantieren, dass sie jederzeit vollständig, richtig und aktuell sind. Angaben zu Anlässen können sich ändern; im Zweifelsfall kontaktiere uns bitte.</p>

        <h2>Externe Links</h2>
        <p>Diese Website enthält Links zu externen Websites, zum Beispiel zu Instagram. Auf deren Inhalte haben wir keinen Einfluss; dafür sind die jeweiligen Betreiber verantwortlich.</p>

        <h2>Urheberrecht</h2>
        <p>Die Texte, Fotos, Logos und Illustrationen auf dieser Website gehören Queen's Gambit Zürich, sofern nicht anders angegeben. Bitte frag uns, bevor du sie weiterverwendest. Die Schriften Archivo Black, Inter und League Spartan werden unter der SIL Open Font License, Version 1.1, verwendet.</p>

        <p class="legal__updated">Zuletzt aktualisiert: 17. Dezember 2026</p>
""",
}

PRIVACY = {
    "en": f"""
        <p>This privacy policy explains how Queen's Gambit Zürich processes personal data when you visit this website, register for an event, register a child for a QGZ Kids course, subscribe to our newsletter, offer your help or contact us. It follows the Swiss Federal Act on Data Protection (FADP).</p>

        <h2>1. Who is responsible</h2>
        <p>Queen's Gambit Zürich (QGZ), Zürich, Switzerland, including its educational programme for children, QGZ Kids.<br>
        Responsible person: Adela Ioana Popon, founder<br>
        Email: <span class="legal__email">{EMAIL}</span>; for QGZ Kids: <span class="legal__email">kids@queensgambitzurich.ch</span></p>

        <h2>2. In short</h2>
        <p>This website uses no cookies. User accounts exist only for the chess puzzles and are optional (section 9). We only ask for personal data in forms that you use voluntarily: the registration for selected events (section 5), the registration for QGZ Kids courses (section 6), the newsletter form (section 7) and the “Get involved” form (section 8). To see how many people visit the website, we use GoatCounter, a privacy-friendly visitor statistics service that stores no personal data (section 3). The website does not embed content from social networks. Fonts, images and scripts are delivered from this website itself. On the QGZ Kids course registration page, what you type is kept in your browser tab until you close it, so that nothing is lost if the page reloads; it is sent to us only when you submit the form. We do not sell personal data and make no automated decisions about you.</p>

        <h2>3. Hosting, technical data and visitor statistics</h2>
        <p>This website is hosted on GitHub Pages, a service of GitHub, Inc., USA. When you visit the website, your browser connects to GitHub's servers, which necessarily process technical data such as your IP address, the date and time of the request and your browser type in order to deliver the pages. According to GitHub, visitors' IP addresses are logged and stored for security purposes. We do not receive or analyse this data ourselves.</p>
        <p>GitHub processes this data in the USA. GitHub participates in the Swiss-U.S. Data Privacy Framework, under which Switzerland recognises an adequate level of data protection for certified US companies. For details, see the <a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement" target="_blank" rel="noopener">GitHub General Privacy Statement</a>.</p>
        <p>To see how many people visit the website and which pages are read, we use GoatCounter, a visitor statistics service operated by Martin Tournoij, Ireland, with servers at Hetzner Online GmbH in Germany and Finland. When a page loads, your browser sends GoatCounter the address and title of the page, the page you came from or a campaign parameter in the link (for example from our newsletter), and your screen width; GoatCounter's server also receives your IP address and your browser identification. GoatCounter does not store your IP address or the full browser identification: it derives only your country, browser and operating system and keeps statistics that do not identify you. To recognise repeat page views, it keeps a random identifier in memory for up to 8 hours. GoatCounter sets no cookies and stores nothing in your browser. We only see the statistics; they do not allow us to identify you. Switzerland recognises the EU as having an adequate level of data protection. For details, see the <a href="https://www.goatcounter.com/help/privacy" target="_blank" rel="noopener">GoatCounter privacy policy</a>.</p>

        <h2>4. Contacting us by email</h2>
        <p>You can contact us at <span class="legal__email">{EMAIL}</span> and, for QGZ Kids, at <span class="legal__email">kids@queensgambitzurich.ch</span>. These mailboxes are provided by GoDaddy (GoDaddy Operating Company, LLC, USA) with Microsoft 365 (Microsoft Corporation, USA). The forms on this website and their automatic emails run on our Google account <span class="legal__email">queensgambitzurich@gmail.com</span>; we may also reply from this address.</p>
        <p>When you email us, we process your email address, your name if you give it, the content of your message and any attachments, and the technical information that comes with every email, such as the date and time. We use this information only to answer your message and to deal with your request, for example a question about one of our events or courses. We do not use it for advertising or newsletters, and we do not pass it on to anyone else.</p>
        <p>Your messages are stored on the servers of GoDaddy, Microsoft and Google, which may process them in the USA and other countries. GoDaddy, Microsoft and Google participate in the Swiss-U.S. Data Privacy Framework. We delete emails when they are no longer needed for the purpose for which you sent them.</p>

        <h2>5. Registering for an event</h2>
        <p>For selected events, you can register on this website. We then process your full name, your email address, your participation type and, if you take part in a blitz tournament, your Elo rating and your chess club (or that you have none), the language of the form and the date and time of your registration.</p>
        <p>We use this data only to manage your registration: to confirm it, to plan the event (for example the blitz tournament pairings) and to email you about this event. We do not use it for advertising or newsletters, and we do not pass it on to anyone else. Only the QGZ organisers have access.</p>
        <p>The form sends your details to a Google Apps Script service in our Google account. Your registration is stored in a private Google Sheets spreadsheet, and the confirmation emails are sent via Google. When you submit the form, your browser connects to Google's servers, which also process your IP address. Google LLC may process this data in the USA and participates in the Swiss-U.S. Data Privacy Framework. To protect the form against spam, we use a hidden check field, a timing check and a limit on the number of submissions; no cookies or tracking are involved. The other forms on this website (sections 6 and 8) work in the same way.</p>
        <p>You register by ticking the consent box. You can withdraw your consent and cancel your registration at any time by emailing <span class="legal__email">{EMAIL}</span>; we then delete your registration. Otherwise we delete registrations no later than three months after the event.</p>

        <h2>6. QGZ Kids: children and parents</h2>
        <p>For the weekly Kids Chess courses that QGZ Kids holds at schools, a parent or guardian registers the child on this website. We then process the parent’s or guardian’s first and last name, email address and phone number; the child’s first and last name and age; the school, the lessons booked (the next 5 lessons or until the end of the school year), the price, any sibling discount, a waiting-list status if applicable, the acceptance of the course conditions, whether the invoice and the reminder before the first lesson have been sent and the payment status; the language of the form and the date and time of the registration. We use this data to run the course: to confirm the registration, plan the lessons, keep an attendance list, send the invoice and a reminder before the first lesson, and contact you about the course, for example if a lesson is cancelled. We use the phone number only to reach you about the course.</p>
        <p>We only process the data about a child that a parent or guardian gives us, and only what we need for the course: we do not ask for the child’s date of birth or class. QGZ Kids does not take photos of children. Children do not register themselves.</p>
        <p>We send the invoice by email, and you pay it by TWINT or bank transfer. With the payment we receive the information that your bank or TWINT passes on, such as the payer’s name, the amount and the reference, and we use it only to record the payment. If a refund is due under the course conditions, we ask you for the account details needed and use them only for the refund. If you ask for a refund, you may send us a medical certificate or other documents supporting your request. We use them only to assess and process your refund request and keep them only as long as needed for that purpose; health information in a medical certificate is sensitive data under the FADP. If you cancel a registration, it is marked as cancelled.</p>
        <p>We also use your name and email address to let you know about Kids Chess events for children; you are told about this when you register and can unsubscribe at any time by replying to one of these emails or by writing to <span class="legal__email">kids@queensgambitzurich.ch</span>. We do not use the data for other advertising and do not pass it on to anyone else for their own purposes. Only the QGZ Kids team has access. The registration works as described in section 5 (Google Apps Script, a private Google Sheets spreadsheet, emails sent via Google). We delete the registrations of a course automatically three months after its last lesson; your name and email address for Kids Chess events are kept until you unsubscribe. Invoices and payment records are kept as long as the law requires for accounting (10 years).</p>

        <h2>7. Newsletter</h2>
        <p>You can subscribe to our newsletter on this website. We then process your email address, the topics you choose (Women's Chess Club &amp; Events, Kids Chess &amp; Events, General QGZ News &amp; Events), the language of the form, the date and time of your subscription, and the date, time and IP address of your confirmation, which serve as proof of your consent.</p>
        <p>We send the newsletter with Mailchimp, a service of The Rocket Science Group LLC d/b/a Mailchimp (Intuit), USA. Your data is stored in our Mailchimp account and may be processed in the USA. Mailchimp participates in the Swiss-U.S. Data Privacy Framework. When you submit the form, your details are sent to a Google Apps Script service in our Google account, which passes them on to Mailchimp and does not store them. Google LLC may process this data, including your IP address, in the USA and participates in the Swiss-U.S. Data Privacy Framework. No Mailchimp script is loaded with this website and no cookies are set on it.</p>
        <p>We use double opt-in: after subscribing, you receive an email with a confirmation link, and you are subscribed only once you click it. We use your data only to send you the newsletter on the topics you chose. Mailchimp shows us whether a newsletter was opened and which links were clicked, so that we can improve our emails. We do not pass your data on to anyone else for their own purposes.</p>
        <p>Subscribing is voluntary and based on your consent. You can unsubscribe at any time with the link at the bottom of every newsletter, change your topics there, or write to <span class="legal__email">{EMAIL}</span>. We then stop sending you newsletters. Registering for an event or a course does not subscribe you to the newsletter.</p>

        <h2>8. Offering help or support</h2>
        <p>With the “Get involved” form you can tell us that you would like to coach, help develop our youth center project, donate chess books or materials, support the project financially or help in another way. We then process your full name, your email address, the options you choose, what you would like to donate and your message if you give them, the language of the form and the date and time of your message.</p>
        <p>We use this data only to get in touch with you about your offer. We do not use it for advertising or newsletters, and we do not pass it on to anyone else. Only the QGZ organisers have access. The form works as described in section 5.</p>
        <p>You send the form by ticking the consent box. You can withdraw your consent at any time by emailing <span class="legal__email">{EMAIL}</span>; we then delete your details. Otherwise we delete them when they are no longer needed, at the latest 12 months after our last contact with you.</p>

        <h2>9. Chess puzzles: progress and optional account</h2>
        <p>On the chess puzzle pages your progress, your results and your settings are saved in your own browser (local storage) so that you can continue where you stopped. This data stays on your device; we do not receive it. You can delete it at any time by clearing the website data in your browser.</p>
        <p>If you want to continue on other devices, you can create an account. It is optional; the puzzles work without it. For the account we process your email address (to send you a sign-in link) and your learning data: progress, results used for review and skill indicators, and your settings. We do not ask for your name and do not use the data for advertising or anything else. The data is stored with Supabase (Supabase Inc., USA) on servers in the EU (Ireland); Supabase processes it on our behalf. Each person can access only their own data. You can delete your account and all its data at any time in the account menu on the puzzle page; we keep no copy except in our weekly backups, which we overwrite after 3 months. Children under 16 should create an account only with the consent of a parent.</p>
        <p>With "Report puzzle" you can tell us about a mistake in a puzzle, with or without an account. We receive the puzzle, its solution, the moves you played, your optional comment, the language and the date. To prevent misuse, a one-way coded (hashed) form of your network address is stored with the report; we cannot read the address from it. Reports are stored with Supabase like the accounts, are visible only to us and are deleted once the puzzle has been checked, at the latest after 12 months. Please do not write personal information in the comment. The analysis in "Explore" (Stockfish) runs entirely in your browser; nothing is sent to us.</p>

        <h2>10. Links to other websites</h2>
        <p>Our website links to our Instagram profile, our photo gallery on Pixieset, websites of our partners and other external websites. No data is sent to these services when you visit our website; it is only when you follow a link that you leave our website, and the privacy policy of that provider applies, for Instagram that of Meta Platforms.</p>

        <h2>11. Your rights</h2>
        <p>Under the FADP you can ask us for information about the personal data we process about you, request its correction or deletion, object to its processing and ask to receive the data you gave us in a common electronic format. Where we process data on the basis of your consent, you can withdraw it at any time with effect for the future. Please write to <span class="legal__email">{EMAIL}</span> or, for QGZ Kids, to <span class="legal__email">kids@queensgambitzurich.ch</span>. You can also contact the Swiss Federal Data Protection and Information Commissioner (FDPIC) at <a href="https://www.edoeb.admin.ch" target="_blank" rel="noopener">edoeb.admin.ch</a>.</p>

        <h2>12. Changes</h2>
        <p>We will update this privacy policy if the website or the way we process data changes. The current version is always published on this page.</p>

        <p class="legal__updated">Last updated: 21 December 2026</p>
""",
    "de": f"""
        <p>Diese Datenschutzerklärung erklärt, wie Queen's Gambit Zürich Personendaten bearbeitet, wenn du diese Website besuchst, dich für einen Anlass anmeldest, ein Kind für einen Kurs von QGZ Kids anmeldest, unseren Newsletter abonnierst, deine Hilfe anbietest oder uns kontaktierst. Sie richtet sich nach dem Schweizer Bundesgesetz über den Datenschutz (DSG).</p>

        <h2>1. Verantwortlich</h2>
        <p>Queen's Gambit Zürich (QGZ), Zürich, Schweiz, einschliesslich des Bildungsprogramms für Kinder QGZ Kids.<br>
        Verantwortliche Person: Adela Ioana Popon, Gründerin<br>
        E-Mail: <span class="legal__email">{EMAIL}</span>; für QGZ Kids: <span class="legal__email">kids@queensgambitzurich.ch</span></p>

        <h2>2. Kurz zusammengefasst</h2>
        <p>Diese Website verwendet keine Cookies. Benutzerkonten gibt es nur für die Schachaufgaben, und sie sind freiwillig (Abschnitt 9). Personendaten erfragen wir nur in Formularen, die du freiwillig nutzt: bei der Anmeldung für ausgewählte Anlässe (Abschnitt 5), bei der Anmeldung für Kurse von QGZ Kids (Abschnitt 6), im Newsletter-Formular (Abschnitt 7) und im Formular «Mithelfen» (Abschnitt 8). Um zu sehen, wie viele Personen die Website besuchen, verwenden wir GoatCounter, einen datenschutzfreundlichen Dienst für Besucherstatistiken, der keine Personendaten speichert (Abschnitt 3). Die Website bindet keine Inhalte sozialer Netzwerke ein. Schriften, Bilder und Skripte werden direkt von dieser Website geladen. Auf der Anmeldeseite für Kurse von QGZ Kids bleibt das Eingegebene in deinem Browser-Tab gespeichert, bis du ihn schliesst, damit beim Neuladen nichts verloren geht; an uns übermittelt wird es erst beim Absenden. Wir verkaufen keine Personendaten und treffen keine automatisierten Entscheidungen über dich.</p>

        <h2>3. Hosting, technische Daten und Besucherstatistik</h2>
        <p>Diese Website wird bei GitHub Pages gehostet, einem Dienst der GitHub, Inc., USA. Wenn du die Website besuchst, verbindet sich dein Browser mit den Servern von GitHub. Dabei werden zwangsläufig technische Daten wie deine IP-Adresse, Datum und Uhrzeit der Anfrage und dein Browsertyp bearbeitet, damit die Seiten ausgeliefert werden können. Gemäss GitHub werden die IP-Adressen der Besucherinnen und Besucher aus Sicherheitsgründen protokolliert und gespeichert. Wir selbst erhalten und analysieren diese Daten nicht.</p>
        <p>GitHub bearbeitet diese Daten in den USA. GitHub nimmt am Swiss-U.S. Data Privacy Framework teil, unter dem die Schweiz für zertifizierte US-Unternehmen ein angemessenes Datenschutzniveau anerkennt. Weitere Informationen findest du im <a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement" target="_blank" rel="noopener">GitHub General Privacy Statement</a>.</p>
        <p>Um zu sehen, wie viele Personen die Website besuchen und welche Seiten gelesen werden, verwenden wir GoatCounter, einen Dienst für Besucherstatistiken, der von Martin Tournoij, Irland, betrieben wird; die Server stehen bei der Hetzner Online GmbH in Deutschland und Finnland. Beim Laden einer Seite übermittelt dein Browser GoatCounter die Adresse und den Titel der Seite, die Seite, von der du kommst, oder einen Kampagnenparameter im Link (zum Beispiel aus unserem Newsletter) sowie deine Bildschirmbreite; der Server von GoatCounter erhält zudem deine IP-Adresse und die Kennung deines Browsers. GoatCounter speichert weder deine IP-Adresse noch die vollständige Browserkennung: Abgeleitet werden nur Land, Browser und Betriebssystem, und gespeichert werden Statistiken, die dich nicht identifizieren. Um wiederholte Seitenaufrufe zu erkennen, wird bis zu 8 Stunden lang eine zufällige Kennung im Arbeitsspeicher gehalten. GoatCounter setzt keine Cookies und speichert nichts in deinem Browser. Wir sehen nur die Statistiken; sie erlauben uns nicht, dich zu identifizieren. Die Schweiz anerkennt für die EU ein angemessenes Datenschutzniveau. Weitere Informationen findest du in der <a href="https://www.goatcounter.com/help/privacy" target="_blank" rel="noopener">Datenschutzerklärung von GoatCounter</a>.</p>

        <h2>4. Kontakt per E-Mail</h2>
        <p>Du erreichst uns unter <span class="legal__email">{EMAIL}</span> und für QGZ Kids unter <span class="legal__email">kids@queensgambitzurich.ch</span>. Diese Postfächer werden von GoDaddy (GoDaddy Operating Company, LLC, USA) mit Microsoft 365 (Microsoft Corporation, USA) bereitgestellt. Die Formulare dieser Website und ihre automatischen E-Mails laufen über unser Google-Konto <span class="legal__email">queensgambitzurich@gmail.com</span>; es kann sein, dass wir auch von dieser Adresse aus antworten.</p>
        <p>Wenn du uns schreibst, bearbeiten wir deine E-Mail-Adresse, deinen Namen, sofern du ihn angibst, den Inhalt deiner Nachricht und allfällige Anhänge sowie die technischen Angaben, die jede E-Mail enthält, etwa Datum und Uhrzeit. Wir verwenden diese Angaben nur, um deine Nachricht zu beantworten und dein Anliegen zu bearbeiten, zum Beispiel eine Frage zu einem unserer Anlässe oder Kurse. Wir verwenden sie weder für Werbung noch für Newsletter und geben sie nicht an Dritte weiter.</p>
        <p>Deine Nachrichten werden auf den Servern von GoDaddy, Microsoft und Google gespeichert, die sie in den USA und in anderen Ländern bearbeiten können. GoDaddy, Microsoft und Google nehmen am Swiss-U.S. Data Privacy Framework teil. Wir löschen E-Mails, sobald sie für den Zweck, zu dem du sie geschickt hast, nicht mehr benötigt werden.</p>

        <h2>5. Anmeldung für einen Anlass</h2>
        <p>Für ausgewählte Anlässe kannst du dich auf dieser Website anmelden. Dabei bearbeiten wir deinen Vor- und Nachnamen, deine E-Mail-Adresse, die Art deiner Teilnahme und, wenn du an einem Blitzturnier teilnimmst, deine Elo-Zahl und deinen Schachclub (oder dass du keine hast), die Sprache des Formulars sowie Datum und Uhrzeit deiner Anmeldung.</p>
        <p>Wir verwenden diese Daten nur, um deine Anmeldung zu verwalten: um sie zu bestätigen, den Anlass zu planen (zum Beispiel die Paarungen des Blitzturniers) und dich per E-Mail über diesen Anlass zu informieren. Wir verwenden sie weder für Werbung noch für Newsletter und geben sie nicht an Dritte weiter. Zugriff haben nur die Organisatorinnen und Organisatoren von QGZ.</p>
        <p>Das Formular übermittelt deine Angaben an einen Google-Apps-Script-Dienst in unserem Google-Konto. Deine Anmeldung wird in einer privaten Google-Sheets-Tabelle gespeichert, und die Bestätigungs-E-Mails werden über Google versendet. Beim Absenden verbindet sich dein Browser mit den Servern von Google, die dabei auch deine IP-Adresse bearbeiten. Google LLC kann diese Daten in den USA bearbeiten und nimmt am Swiss-U.S. Data Privacy Framework teil. Zum Schutz vor Spam verwenden wir ein verstecktes Prüffeld, eine Zeitprüfung und eine Begrenzung der Anzahl Anmeldungen; Cookies oder Tracking kommen dabei nicht zum Einsatz. Die übrigen Formulare dieser Website (Abschnitte 6 und 8) funktionieren gleich.</p>
        <p>Du meldest dich an, indem du das Einwilligungsfeld ankreuzt. Du kannst deine Einwilligung jederzeit widerrufen und deine Anmeldung stornieren, indem du an <span class="legal__email">{EMAIL}</span> schreibst; wir löschen deine Anmeldung dann. Andernfalls löschen wir Anmeldungen spätestens drei Monate nach dem Anlass.</p>

        <h2>6. QGZ Kids: Kinder und Eltern</h2>
        <p>Für die wöchentlichen Kids-Chess-Kurse, die QGZ Kids an Schulen durchführt, meldet ein Elternteil oder eine erziehungsberechtigte Person das Kind auf dieser Website an. Dabei bearbeiten wir Vor- und Nachname, E-Mail-Adresse und Telefonnummer des Elternteils oder der erziehungsberechtigten Person; Vor- und Nachname und Alter des Kindes; die Schule, die gebuchten Lektionen (die nächsten 5 Lektionen oder bis Ende Schuljahr), den Preis, einen allfälligen Geschwisterrabatt, gegebenenfalls einen Wartelistenstatus, die Annahme der Kursbedingungen, ob die Rechnung und die Erinnerung vor der ersten Lektion versendet wurden, und den Zahlungsstatus; die Sprache des Formulars sowie Datum und Uhrzeit der Anmeldung. Wir verwenden diese Daten, um den Kurs durchzuführen: um die Anmeldung zu bestätigen, die Lektionen zu planen, eine Präsenzliste zu führen, die Rechnung und vor der ersten Lektion eine Erinnerung zu schicken und dich wegen des Kurses zu kontaktieren, zum Beispiel wenn eine Lektion ausfällt. Die Telefonnummer verwenden wir nur, um dich wegen des Kurses zu erreichen.</p>
        <p>Wir bearbeiten nur die Angaben zum Kind, die uns ein Elternteil oder eine erziehungsberechtigte Person mitteilt, und nur, was wir für den Kurs benötigen: Wir fragen weder nach dem Geburtsdatum noch nach der Klasse des Kindes. QGZ Kids macht keine Fotos von Kindern. Kinder melden sich nicht selbst an.</p>
        <p>Die Rechnung schicken wir per E-Mail; du bezahlst sie per TWINT oder Banküberweisung. Mit der Zahlung erhalten wir die Angaben, die deine Bank oder TWINT übermittelt, etwa Name der zahlenden Person, Betrag und Referenz, und verwenden sie nur, um die Zahlung zu verbuchen. Ist gemäss den Kursbedingungen eine Rückerstattung geschuldet, fragen wir dich nach den nötigen Kontoangaben und verwenden diese nur für die Rückerstattung. Wenn du eine Rückerstattung beantragst, kannst du uns ein Arztzeugnis oder andere Unterlagen zur Begründung schicken. Wir verwenden sie nur, um deinen Antrag zu prüfen und abzuwickeln, und bewahren sie nur so lange auf, wie es dafür nötig ist; Gesundheitsangaben in einem Arztzeugnis sind nach DSG besonders schützenswerte Personendaten. Wenn du eine Anmeldung stornierst, wird sie als storniert gekennzeichnet.</p>
        <p>Deinen Namen und deine E-Mail-Adresse verwenden wir auch, um dich über Kids-Chess-Anlässe für Kinder zu informieren; darauf wirst du bei der Anmeldung hingewiesen, und du kannst dich jederzeit abmelden, indem du auf eine dieser E-Mails antwortest oder an <span class="legal__email">kids@queensgambitzurich.ch</span> schreibst. Wir verwenden die Daten nicht für andere Werbung und geben sie nicht an Dritte für deren eigene Zwecke weiter. Zugriff hat nur das Team von QGZ Kids. Die Anmeldung funktioniert wie in Abschnitt 5 beschrieben (Google Apps Script, eine private Google-Sheets-Tabelle, E-Mails über Google). Die Anmeldungen eines Kurses löschen wir automatisch drei Monate nach dessen letzter Lektion; deinen Namen und deine E-Mail-Adresse für Kids-Chess-Anlässe bewahren wir auf, bis du dich abmeldest. Rechnungen und Zahlungsbelege bewahren wir so lange auf, wie es das Gesetz für die Buchhaltung verlangt (10 Jahre).</p>

        <h2>7. Newsletter</h2>
        <p>Auf dieser Website kannst du unseren Newsletter abonnieren. Dabei bearbeiten wir deine E-Mail-Adresse, die von dir gewählten Themen (Schachclub für Frauen &amp; Anlässe, Kids Chess &amp; Anlässe, Allgemeine QGZ-News &amp; Anlässe), die Sprache des Formulars, Datum und Uhrzeit deiner Anmeldung sowie Datum, Uhrzeit und IP-Adresse deiner Bestätigung, die als Nachweis deiner Einwilligung dienen.</p>
        <p>Wir versenden den Newsletter mit Mailchimp, einem Dienst der The Rocket Science Group LLC d/b/a Mailchimp (Intuit), USA. Deine Daten werden in unserem Mailchimp-Konto gespeichert und können in den USA bearbeitet werden. Mailchimp nimmt am Swiss-U.S. Data Privacy Framework teil. Beim Absenden werden deine Angaben an einen Google-Apps-Script-Dienst in unserem Google-Konto übermittelt, der sie an Mailchimp weiterleitet und nicht speichert. Google LLC kann diese Daten, einschliesslich deiner IP-Adresse, in den USA bearbeiten und nimmt am Swiss-U.S. Data Privacy Framework teil. Mit dieser Website wird kein Mailchimp-Skript geladen und es werden keine Cookies gesetzt.</p>
        <p>Wir verwenden das Double-Opt-in-Verfahren: Nach der Anmeldung erhältst du eine E-Mail mit einem Bestätigungslink, und erst wenn du darauf klickst, ist dein Abo aktiv. Wir verwenden deine Daten nur, um dir den Newsletter zu den gewählten Themen zu schicken. Mailchimp zeigt uns, ob ein Newsletter geöffnet und welche Links angeklickt wurden, damit wir unsere E-Mails verbessern können. Wir geben deine Daten nicht an Dritte für deren eigene Zwecke weiter.</p>
        <p>Das Abo ist freiwillig und beruht auf deiner Einwilligung. Du kannst dich jederzeit über den Link am Ende jedes Newsletters abmelden, dort deine Themen ändern oder an <span class="legal__email">{EMAIL}</span> schreiben. Wir schicken dir dann keine Newsletter mehr. Eine Anmeldung für einen Anlass oder einen Kurs meldet dich nicht für den Newsletter an.</p>

        <h2>8. Hilfe oder Unterstützung anbieten</h2>
        <p>Mit dem Formular «Mithelfen» kannst du uns mitteilen, dass du als Coach mithelfen, unser Projekt mit dem Jugendzentrum mitentwickeln, Schachbücher oder Material spenden, das Projekt finanziell unterstützen oder auf andere Weise helfen möchtest. Dabei bearbeiten wir deinen Vor- und Nachnamen, deine E-Mail-Adresse, die gewählten Optionen, was du spenden möchtest und deine Nachricht, sofern du sie angibst, die Sprache des Formulars sowie Datum und Uhrzeit deiner Nachricht.</p>
        <p>Wir verwenden diese Daten nur, um wegen deines Angebots mit dir Kontakt aufzunehmen. Wir verwenden sie weder für Werbung noch für Newsletter und geben sie nicht an Dritte weiter. Zugriff haben nur die Organisatorinnen und Organisatoren von QGZ. Das Formular funktioniert wie in Abschnitt 5 beschrieben.</p>
        <p>Du sendest das Formular ab, indem du das Einwilligungsfeld ankreuzt. Du kannst deine Einwilligung jederzeit widerrufen, indem du an <span class="legal__email">{EMAIL}</span> schreibst; wir löschen deine Angaben dann. Andernfalls löschen wir sie, sobald sie nicht mehr benötigt werden, spätestens 12 Monate nach unserem letzten Kontakt mit dir.</p>

        <h2>9. Schachaufgaben: Fortschritt und freiwilliges Konto</h2>
        <p>Auf den Seiten mit den Schachaufgaben werden dein Fortschritt, deine Ergebnisse und deine Einstellungen in deinem eigenen Browser gespeichert (lokaler Speicher), damit du dort weitermachen kannst, wo du aufgehört hast. Diese Daten bleiben auf deinem Gerät; wir erhalten sie nicht. Du kannst sie jederzeit löschen, indem du die Websitedaten in deinem Browser löschst.</p>
        <p>Wenn du auf anderen Geräten weitermachen möchtest, kannst du ein Konto erstellen. Es ist freiwillig; die Aufgaben funktionieren auch ohne. Für das Konto bearbeiten wir deine E-Mail-Adresse (um dir einen Anmeldelink zu senden) und deine Lerndaten: Fortschritt, Ergebnisse für die Wiederholung und die Anzeige der Fähigkeiten sowie deine Einstellungen. Wir fragen nicht nach deinem Namen und verwenden die Daten weder für Werbung noch für andere Zwecke. Die Daten werden bei Supabase (Supabase Inc., USA) auf Servern in der EU (Irland) gespeichert; Supabase bearbeitet sie in unserem Auftrag. Jede Person hat nur Zugriff auf ihre eigenen Daten. Du kannst dein Konto und alle zugehörigen Daten jederzeit im Kontomenü auf der Aufgabenseite löschen; eine Kopie bleibt nur in unseren wöchentlichen Sicherungen, die wir nach 3 Monaten überschreiben. Kinder unter 16 Jahren sollten ein Konto nur mit Einverständnis eines Elternteils erstellen.</p>
        <p>Mit «Puzzle melden» kannst du uns einen Fehler in einem Puzzle mitteilen, mit oder ohne Konto. Wir erhalten das Puzzle, seine Lösung, die von dir gespielten Züge, deinen freiwilligen Kommentar, die Sprache und das Datum. Um Missbrauch zu verhindern, wird mit der Meldung eine nur in eine Richtung verschlüsselte (gehashte) Form deiner Netzwerkadresse gespeichert; die Adresse selbst können wir daraus nicht lesen. Meldungen werden wie die Konten bei Supabase gespeichert, sind nur für uns sichtbar und werden gelöscht, sobald das Puzzle geprüft ist, spätestens nach 12 Monaten. Bitte schreib keine persönlichen Angaben in den Kommentar. Die Analyse unter «Erkunden» (Stockfish) läuft vollständig in deinem Browser; dabei wird nichts an uns gesendet.</p>

        <h2>10. Links zu anderen Websites</h2>
        <p>Unsere Website verlinkt auf unser Instagram-Profil, unsere Fotogalerie bei Pixieset, auf Websites unserer Partner und auf weitere externe Websites. Beim Besuch unserer Website werden keine Daten an diese Dienste übermittelt. Erst wenn du einem Link folgst, verlässt du unsere Website; dann gilt die Datenschutzerklärung des jeweiligen Anbieters, bei Instagram diejenige von Meta Platforms.</p>

        <h2>11. Deine Rechte</h2>
        <p>Gemäss DSG kannst du Auskunft über die Personendaten verlangen, die wir über dich bearbeiten, deren Berichtigung oder Löschung verlangen, der Bearbeitung widersprechen und verlangen, die Daten, die du uns gegeben hast, in einem gängigen elektronischen Format zu erhalten. Bearbeiten wir Daten aufgrund deiner Einwilligung, kannst du diese jederzeit mit Wirkung für die Zukunft widerrufen. Schreib uns dazu an <span class="legal__email">{EMAIL}</span> oder, für QGZ Kids, an <span class="legal__email">kids@queensgambitzurich.ch</span>. Du kannst dich auch an den Eidgenössischen Datenschutz- und Öffentlichkeitsbeauftragten (EDÖB) wenden: <a href="https://www.edoeb.admin.ch" target="_blank" rel="noopener">edoeb.admin.ch</a>.</p>

        <h2>12. Änderungen</h2>
        <p>Wir passen diese Datenschutzerklärung an, wenn sich die Website oder die Bearbeitung von Daten ändert. Die aktuelle Version ist jeweils auf dieser Seite veröffentlicht.</p>

        <p class="legal__updated">Zuletzt aktualisiert: 21. Dezember 2026</p>
""",
}

PAGE = """<!doctype html>
<html lang="{lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{title} | Queen's Gambit Zürich</title>
<meta name="description" content="{description}">
<meta name="robots" content="index, follow">
<link rel="canonical" href="{site}/{slug}/">
<link rel="alternate" hreflang="en" href="{site}/{en_slug}/">
<link rel="alternate" hreflang="de" href="{site}/{de_slug}/">
<link rel="alternate" hreflang="x-default" href="{site}/{de_slug}/">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Queen's Gambit Zürich">
<meta property="og:title" content="{title} | Queen's Gambit Zürich">
<meta property="og:description" content="{description}">
<meta property="og:url" content="{site}/{slug}/">
<meta property="og:locale" content="{og_locale}">
<meta property="og:image" content="{site}/assets/brand/qgz-social-1200x630.jpg">
<meta name="theme-color" content="#EAF3FF">
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" type="image/png" sizes="96x96" href="/assets/brand/favicon-96.png">
<link rel="icon" type="image/png" sizes="192x192" href="/assets/brand/favicon-192.png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
{styles}
</head>
<body>

<!-- GENERATED by tools/build.py (legal page). Edit the text in tools/build.py, then run the build. -->
{header}

<main id="main">
  <section class="section legal" id="top-of-page" aria-labelledby="legal-title">
    <div class="container">
      <header class="section-head">
        <p class="eyebrow">{eyebrow}</p>
        <h1 id="legal-title" class="legal__title">{title}</h1>
        <p class="lead">{lead}</p>
      </header>
      <article class="legal__body">
{body}
      </article>
    </div>
  </section>
</main>

{footer}

<div class="toast" role="status" aria-live="polite" data-toast hidden></div>

{scripts}
</body>
</html>
"""


def shell(home_html, lang, extra_css=()):
    """Shared header, footer, styles and scripts for generated sub-pages."""
    head = re.search(r"<head>(.*?)</head>", home_html, re.S).group(1)
    v = re.search(r"\?v=([0-9-]+)", home_html).group(1)
    styles = "\n".join(re.findall(r'<link rel="(?:preload|stylesheet)"[^>]*>', head))
    styles = re.sub(r'href="(?!/|https?:)', 'href="/', styles)
    styles += "".join(f'\n<link rel="stylesheet" href="/css/{name}.css?v={v}">' for name in extra_css)
    scripts = "\n".join(s for s in re.findall(r'<script src="[^"]*"></script>', home_html))
    scripts = re.sub(r'src="(?!/)', 'src="/', scripts)

    header = re.search(r'(<a class="skip-link".*?</header>)', home_html, re.S).group(1)
    footer = re.search(r"(<!-- 9\. FOOTER.*?</footer>)", home_html, re.S).group(1)
    home = LEGAL[lang]["home"]

    def absolutise(block):
        block = re.sub(r'(href|data-fallback-href)="#(?!main")', r'\1="' + home + '#', block)
        block = block.replace(f'href="{home}#home" aria-label', f'href="{home}" aria-label')
        block = re.sub(r'src="(assets/)', r'src="/\1', block)
        return block

    header = absolutise(header)
    footer = absolutise(footer)
    footer = re.sub(r'href="' + re.escape(home) + r'#home">([^<]+)</a>', r'href="#top-of-page">\1</a>', footer)
    return styles, scripts, header, footer


def legal_pages(home_html, lang):
    styles, scripts, header, footer = shell(home_html, lang, ("legal",))
    for key in ("impressum", "privacy"):
        meta = LEGAL[lang][key]
        en_slug, de_slug = LEGAL["en"][key]["slug"], LEGAL["de"][key]["slug"]
        hdr = set_lang_switch(header, lang, f"/{en_slug}/", f"/{de_slug}/")
        page = PAGE.format(
            lang=lang, site=SITE, slug=meta["slug"], en_slug=en_slug, de_slug=de_slug,
            title=meta["title"], description=meta["description"], lead=meta["lead"],
            og_locale="de_CH" if lang == "de" else "en_GB", eyebrow=LEGAL[lang]["eyebrow"],
            body=(IMPRESSUM if key == "impressum" else PRIVACY)[lang].rstrip(),
            header=hdr, footer=footer, styles=styles, scripts=scripts)
        out = ROOT / meta["slug"] / "index.html"
        out.parent.mkdir(parents=True, exist_ok=True)
        out.write_text(page)


# --------------------------------------------------------------------------
# 3. Registration pages: shareable link that opens the form directly
#    /winz/ (EN) and /de/winz/ (DE). The form markup is taken from the
#    (translated) home page dialog, so both stay identical.
# --------------------------------------------------------------------------
# QGZ × WINZ (29 Nov 2026) has taken place: /winz/ and /en/winz/ are now an
# information page about the event (EVENT_PAGES below). For a future event with
# online registration, add an entry here like the former one:
#   "name": {"event_id": "...", "event_title": "...", "en": {"slug": ..., "title": ..., "description": ...}, "de": {...}}
REG_PAGES = {}

REG_PAGE = """<!doctype html>
<html lang="{lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{title} | Queen's Gambit Zürich</title>
<meta name="description" content="{description}">
<meta name="robots" content="index, follow">
<link rel="canonical" href="{site}/{slug}/">
<link rel="alternate" hreflang="en" href="{site}/{en_slug}/">
<link rel="alternate" hreflang="de" href="{site}/{de_slug}/">
<link rel="alternate" hreflang="x-default" href="{site}/{de_slug}/">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Queen's Gambit Zürich">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{description}">
<meta property="og:url" content="{site}/{slug}/">
<meta property="og:locale" content="{og_locale}">
<meta property="og:image" content="{site}/assets/brand/qgz-social-1200x630.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#EAF3FF">
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" type="image/png" sizes="96x96" href="/assets/brand/favicon-96.png">
<link rel="icon" type="image/png" sizes="192x192" href="/assets/brand/favicon-192.png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
{event_ld}
{styles}
</head>
<body>

<!-- GENERATED by tools/build.py (registration page). The form is copied from the home page dialog; the event comes from data/events.js. -->
{header}

<main id="main">
  <section class="section reg-page" id="top-of-page" data-reg-page data-event-id="{event_id}">
    <div class="container reg-page__inner">
{panel}
      <ol class="event-list reg-page__event" data-reg-event-card></ol>
    </div>
  </section>
</main>

{footer}

<div class="toast" role="status" aria-live="polite" data-toast hidden></div>

{scripts}
</body>
</html>
"""


def registration_pages(home_html, lang):
    styles, scripts, header, footer = shell(home_html, lang)
    dialog = re.search(r'<dialog class="reg-dialog"[^>]*>\n(.*?)\n</dialog>', home_html, re.S).group(1)
    # Same form, shown in the page instead of a pop-up
    dialog = re.sub(r'\s*<button class="reg-dialog__close".*?</button>', "", dialog, count=1, flags=re.S)
    dialog = re.sub(r'\s*<button[^>]*data-reg-close>[^<]*</button>', "", dialog)   # nothing to close
    for key, cfg in REG_PAGES.items():
        meta = cfg[lang]
        en_slug, de_slug = cfg["en"]["slug"], cfg["de"]["slug"]
        panel = dialog.replace('<p class="reg-dialog__title" id="reg-title" role="heading" aria-level="2" data-reg-event-title></p>',
                               f'<h1 class="reg-dialog__title" id="reg-title" data-reg-event-title>{cfg["event_title"]}</h1>')
        panel = f'      <div class="reg-inline" aria-labelledby="reg-title" data-reg-dialog data-reg-inline>\n{panel}\n      </div>'
        hdr = set_lang_switch(header, lang, f"/{en_slug}/", f"/{de_slug}/")
        page = REG_PAGE.format(
            lang=lang, site=SITE, slug=meta["slug"], en_slug=en_slug, de_slug=de_slug,
            title=meta["title"], description=meta["description"], event_id=cfg["event_id"],
            og_locale="de_CH" if lang == "de" else "en_GB",
            event_ld=ld_script(event_data(lang, cfg["event_id"], f"{SITE}/{meta['slug']}/")["schema"], "event"),
            panel=panel, header=hdr, footer=footer, styles=styles, scripts=scripts)
        out = ROOT / meta["slug"] / "index.html"
        out.parent.mkdir(parents=True, exist_ok=True)
        out.write_text(page)


# --------------------------------------------------------------------------
# 3a. Pages about events that have taken place (same layout as the legal pages)
# --------------------------------------------------------------------------
GALLERY_WINZ = "https://queensgambitzurich.pixieset.com/qgz-winz-2026/"
EVENT_PAGES = {
    "winz": {
        "event_id": "chess-club-2026-11-29",
        "en": {"slug": "en/winz", "eyebrow": "Collaboration", "title": "QGZ × WINZ | Beyond the Chessboard",
               "description": "QGZ × WINZ | Beyond the Chessboard: a panel discussion, social chess and a jazz and chess blitz tournament on 29 November 2026 at ROBIN’S, Zürich. Event details and photos.",
               "lead": "On Sunday, 29 November 2026, Queen's Gambit Zürich and WINZ hosted an afternoon of conversation and chess at ROBIN’S, Zähringerstrasse 33, Zürich. The event also marked the first anniversary of QGZ.",
               "body": f"""
        <h2>The afternoon</h2>
        <ul>
          <li>Welcome and panel discussion: “What makes us feel that a space is also for us?”, followed by questions from the audience</li>
          <li>Open chess and social hour</li>
          <li>Jazz &amp; Chess: a 7-round blitz tournament (5+0), with an awards ceremony</li>
        </ul>

        <h2>Photos</h2>
        <p><a href="{GALLERY_WINZ}" target="_blank" rel="noopener">View the photo gallery</a></p>

        <h2>About WINZ</h2>
        <p>WINZ is the Women in Informatics Network Zurich. <a href="https://www.ifi.uzh.ch/en/winz.html" target="_blank" rel="noopener">WINZ website</a></p>

        <p><a href="/en/#collaborations">Back to Collaborations</a></p>
"""},
        "de": {"slug": "winz", "eyebrow": "Kooperation", "title": "QGZ × WINZ | Beyond the Chessboard",
               "description": "QGZ × WINZ | Beyond the Chessboard: Podiumsdiskussion, geselliges Schach und ein Jazz-und-Schach-Blitzturnier am 29. November 2026 im ROBIN’S, Zürich. Infos und Fotos zum Anlass.",
               "lead": "Am Sonntag, 29. November 2026, luden Queen's Gambit Zürich und WINZ zu einem Nachmittag mit Gesprächen und Schach ins ROBIN’S an der Zähringerstrasse 33 in Zürich ein. Gleichzeitig feierte QGZ seinen ersten Geburtstag.",
               "body": f"""
        <h2>Der Nachmittag</h2>
        <ul>
          <li>Begrüssung und Podiumsdiskussion: «Was gibt uns das Gefühl, dass ein Ort auch für uns da ist?», anschliessend Fragen aus dem Publikum</li>
          <li>Offenes Schach und Austausch</li>
          <li>Jazz &amp; Schach: ein Blitzturnier über 7 Runden (5+0) mit Preisverleihung</li>
        </ul>

        <h2>Fotos</h2>
        <p><a href="{GALLERY_WINZ}" target="_blank" rel="noopener">Zur Fotogalerie</a></p>

        <h2>Über WINZ</h2>
        <p>WINZ ist das Women in Informatics Network Zurich. <a href="https://www.ifi.uzh.ch/en/winz.html" target="_blank" rel="noopener">Website von WINZ</a></p>

        <p><a href="/#collaborations">Zurück zu den Kooperationen</a></p>
"""},
    },
}


def event_pages(home_html, lang):
    styles, scripts, header, footer = shell(home_html, lang, ("legal",))
    for key, cfg in EVENT_PAGES.items():
        meta = cfg[lang]
        en_slug, de_slug = cfg["en"]["slug"], cfg["de"]["slug"]
        url = f"{SITE}/{meta['slug']}/"
        graph = event_data(lang, cfg["event_id"], url)["schema"]
        for ev in graph:
            ev.pop("offers", None)                 # the event has taken place: nothing to book
            ev["description"] = meta["lead"]
        hdr = set_lang_switch(header, lang, f"/{en_slug}/", f"/{de_slug}/")
        page = PAGE.format(
            lang=lang, site=SITE, slug=meta["slug"], en_slug=en_slug, de_slug=de_slug,
            title=meta["title"], description=meta["description"], lead=meta["lead"],
            og_locale="de_CH" if lang == "de" else "en_GB", eyebrow=meta["eyebrow"],
            body=meta["body"].rstrip(), header=hdr, footer=footer,
            styles=ld_script(graph, "event") + "\n" + styles, scripts=scripts)
        page = page.replace("<!-- GENERATED by tools/build.py (legal page).", "<!-- GENERATED by tools/build.py (event page).")
        out = ROOT / meta["slug"] / "index.html"
        out.parent.mkdir(parents=True, exist_ok=True)
        out.write_text(page)


# --------------------------------------------------------------------------
# 3b. Kids Chess workshop registration pages: /kids/<workshop>/ (DE) and
#     /en/kids/<workshop>/ (EN). The page content is tools/kids_registration.html
#     (English, translated with i18n/de.json); sessions come from
#     data/events.js and the form posts to the Kids Chess Apps Script
#     (data/config.js → kidsChess.endpoint), separate from WINZ.
# --------------------------------------------------------------------------
# Zollikon Kids Chess (Oct 2026) was cancelled: no workshop page at the moment.
# Its old addresses forward to the Kids section (see REDIRECTS). For a new
# workshop, add an entry like:
#   "name": {"event_id": "...", "en": {"slug": "en/kids/name", "title": "...",
#            "description": "..."}, "de": {"slug": "kids/name", ...}}
KIDS_PAGES = {}

KIDS_PAGE = REG_PAGE.split("<main id=\"main\">")[0].replace(
    "<!-- GENERATED by tools/build.py (registration page). The form is copied from the home page dialog; the event comes from data/events.js. -->",
    "<!-- GENERATED by tools/build.py (Kids Chess registration page) from tools/kids_registration.html. Do not edit this file directly. -->"
) + """<main id="main">
{content}
</main>

{footer}

<div class="toast" role="status" aria-live="polite" data-toast hidden></div>

{scripts}
</body>
</html>
"""


def kids_pages(home_html, lang):
    styles, scripts, header, footer = shell(home_html, lang, ("kids-registration",))
    v = re.search(r"\?v=([0-9-]+)", home_html).group(1)
    scripts += f'\n<script src="/js/kids-registration.js?v={v}"></script>'
    src = (ROOT / "tools" / "kids_registration.html").read_text()
    src = re.sub(r"^<!--.*?-->\n", "", src, count=1, flags=re.S)       # source note
    if lang == "de":
        data = json.loads((ROOT / "i18n" / "de.json").read_text())
        # Parents are addressed formally ("Sie") on these pages: kids_strings
        # overrides the shared (informal "du") translations.
        src, missing = translate_html(src, {**data["strings"], **data.get("kids_strings", {})}, set(data["_keep"]))
        if missing:
            sys.exit("Missing German translations in i18n/de.json (tools/kids_registration.html):\n  - " + "\n  - ".join(missing))
        src = src.replace('href="/en/privacy/"', 'href="/datenschutz/"')
    for key, cfg in KIDS_PAGES.items():
        meta = cfg[lang]
        en_slug, de_slug = cfg["en"]["slug"], cfg["de"]["slug"]
        hdr = set_lang_switch(header, lang, f"/{en_slug}/", f"/{de_slug}/")
        page = KIDS_PAGE.format(
            lang=lang, site=SITE, slug=meta["slug"], en_slug=en_slug, de_slug=de_slug,
            title=meta["title"], description=meta["description"],
            og_locale="de_CH" if lang == "de" else "en_GB",
            event_ld=ld_script(event_data(lang, cfg["event_id"], f"{SITE}/{meta['slug']}/")["schema"], "event"),
            header=hdr, footer=footer, styles=styles, scripts=scripts,
            content=src.rstrip().replace("{event_id}", cfg["event_id"]))
        out = ROOT / meta["slug"] / "index.html"
        out.parent.mkdir(parents=True, exist_ok=True)
        out.write_text(page)


# --------------------------------------------------------------------------
# 3c. QGZ Kids School Pricing Calculator: /kids/schulen/ (DE) and
#     /en/kids/schools/ (EN). Page content: tools/kids_schools.html (English,
#     translated with i18n/de.json, formal "Sie" via kids_strings).
#     Calculation in the browser: js/kids-schools.js (no external service).
#     Test: node tools/test_school_pricing.js
#     Shared by direct link only: noindex, nofollow, not in sitemap.xml and
#     not linked from any other page.
# --------------------------------------------------------------------------
SCHOOL_PAGES = {
    "schools": {
        "en": {"slug": "en/kids/schools", "title": "Kids Chess for schools: pricing calculator",
               "description": "Estimate the cost of Kids Chess lessons at your school: groups by playing level, price per teaching week and total programme cost."},
        "de": {"slug": "kids/schulen", "title": "Kids Chess für Schulen: Preisrechner",
               "description": "Schätzen Sie die Kosten für Kids Chess Schachlektionen an Ihrer Schule: Gruppen nach Spielstärke, Preis pro Unterrichtswoche und Gesamtkosten."},
    },
}


PARENT_PAGES = {
    "parents": {
        "en": {"slug": "en/kids/parents", "title": "Kids Chess for parents: price calculator",
               "description": "Calculate the cost of Kids Chess lessons at school for your child: price per lesson, sibling discount and annual payment."},
        "de": {"slug": "kids/eltern", "title": "Kids Chess für Eltern: Preisrechner",
               "description": "Berechnen Sie die Kosten für Kids Chess Schachlektionen an der Schule Ihres Kindes: Preis pro Lektion, Geschwisterrabatt und Jahreszahlung."},
    },
}


# QGZ Kids school courses: one page for all schools, /kids/kurs/ (DE) and
# /en/kids/course/ (EN). Shared by link and QR code: noindex, not in the
# sitemap. The open schools and their lesson dates come from the Courses tab
# of the Sheet (registration/school-courses), so adding a school needs no
# build. Source tools/school_course.html, script js/school-course.js (prices
# with js/kids-parents.js), styles css/school-course.css.
# SCHOOL_COURSE_LINKS: short links /kids/kurs/<id>/ that open the page with
# that school chosen (?schule=<id>), e.g. for the QR code of a school's flyer.
# SCHOOL_COURSE_ALIASES: extra short links /kids/kurs/<alias>/ for a course id
# whose id does not match the school's name (Trinity Montessori in Horgen keeps
# the id serendipity-horgen, already used in the Sheet).
SCHOOL_COURSE_PAGE = {
    "en": {"slug": "en/kids/course", "title": "Chess courses at school",
           "description": "Weekly Kids Chess lessons with QGZ Kids at your child's school, taught in English. Register your child for the next 5 lessons or until the end of the school year."},
    "de": {"slug": "kids/kurs", "title": "Schachkurse an der Schule",
           "description": "Wöchentliche Kids-Chess-Lektionen mit QGZ Kids an der Schule Ihres Kindes, auf Englisch. Melden Sie Ihr Kind für die nächsten 5 Lektionen oder bis Ende Schuljahr an."},
}
SCHOOL_COURSE_LINKS = ("rssz", "serendipity-zollikon", "serendipity-horgen")
SCHOOL_COURSE_ALIASES = {"trinity-horgen": "serendipity-horgen"}

SCHOOL_LINK_PAGE = """<!DOCTYPE html>
<!-- Generated by tools/build.py: short link to the school course page with {cid} chosen. -->
<html lang="{lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>{title} | Queen's Gambit Zürich</title>
<link rel="canonical" href="{site}/{slug}/">
<meta http-equiv="refresh" content="0; url=/{slug}/?{param}={cid}">
<script>location.replace("/{slug}/?{param}={cid}" + location.hash);</script>
</head>
<body><p><a href="/{slug}/?{param}={cid}">{title}</a></p></body>
</html>
"""


def school_course_pages(home_html, lang):
    styles, scripts, header, footer = shell(home_html, lang, ("kids-registration", "kids-schools", "school-course"))
    v = re.search(r"\?v=([0-9-]+)", home_html).group(1)
    scripts += f'\n<script src="/js/kids-parents.js?v={v}"></script>\n<script src="/js/school-course.js?v={v}"></script>'
    src = (ROOT / "tools" / "school_course.html").read_text()
    src = re.sub(r"^<!--.*?-->\n", "", src, count=1, flags=re.S)       # source note
    if lang == "de":
        data = json.loads((ROOT / "i18n" / "de.json").read_text())
        src, missing = translate_html(src, {**data["strings"], **data.get("kids_strings", {})}, set(data["_keep"]))
        if missing:
            sys.exit("Missing German translations in i18n/de.json (tools/school_course.html):\n  - " + "\n  - ".join(missing))
        src = src.replace('href="/en/privacy/"', 'href="/datenschutz/"')
    template = KIDS_PAGE.replace("(Kids Chess registration page) from tools/kids_registration.html",
                                 "(QGZ Kids school course registration) from tools/school_course.html"
                                 ).replace('<meta name="robots" content="index, follow">',
                                           '<meta name="robots" content="noindex, nofollow">')
    assert "noindex, nofollow" in template
    template = template.replace("/assets/brand/qgz-social-1200x630.jpg", "/assets/brand/qgz-kids-social-1200x630.jpg")
    meta = SCHOOL_COURSE_PAGE[lang]
    en_slug, de_slug = SCHOOL_COURSE_PAGE["en"]["slug"], SCHOOL_COURSE_PAGE["de"]["slug"]
    hdr = set_lang_switch(header, lang, f"/{en_slug}/", f"/{de_slug}/")
    hdr = hdr.replace('<header class="site-header" id="top">', '<header class="site-header is-kids" id="top">', 1)
    hdr = hdr.replace('<img class="brand__logo" src="/assets/brand/qgz-logo.png" alt=""',
                      '<img class="brand__logo" src="/assets/brand/qgz-logo.png" alt="" hidden', 1)
    hdr = hdr.replace('<span class="brand__kids" aria-hidden="true" hidden>', '<span class="brand__kids" aria-hidden="true">', 1)
    page = template.format(
        lang=lang, site=SITE, slug=meta["slug"], en_slug=en_slug, de_slug=de_slug,
        title=meta["title"], description=meta["description"],
        og_locale="de_CH" if lang == "de" else "en_GB", event_ld="",
        header=hdr, footer=footer, styles=styles, scripts=scripts, content=src.rstrip())
    # the course data comes from Apps Script: open the connections early
    page = page.replace("</head>", '<link rel="preconnect" href="https://script.google.com">\n'
                        '<link rel="preconnect" href="https://script.googleusercontent.com" crossorigin>\n</head>', 1)
    out = ROOT / meta["slug"] / "index.html"
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(page)
    for name, cid in [(c, c) for c in SCHOOL_COURSE_LINKS] + list(SCHOOL_COURSE_ALIASES.items()):
        link = ROOT / meta["slug"] / name / "index.html"
        link.parent.mkdir(parents=True, exist_ok=True)
        link.write_text(SCHOOL_LINK_PAGE.format(lang=lang, cid=cid, site=SITE, slug=meta["slug"], title=meta["title"],
                                                param="schule" if lang == "de" else "school"))


# QGZ Chess Puzzles: /aufgaben/ (DE) and /en/puzzles/ (EN). Public and in the
# sitemap. Source tools/puzzles.html, exercises data/puzzles.json (checked by
# tools/validate_puzzles.js on every build), editor tools/puzzle-editor.html.
PUZZLE_PAGES = {
    "puzzles": {
        "en": {"slug": "en/puzzles", "title": "Chess puzzles: training, learning path and class mode",
               "description": "Free chess puzzles by Queen's Gambit Zürich: 500 engine-checked puzzles for free training, a learning path through principles, openings, tactics and endgames with guiding questions and hints, and a class mode for group lessons. No account needed."},
        "de": {"slug": "aufgaben", "title": "Schachaufgaben: Training, Lernpfad und Klassenmodus",
               "description": "Kostenlose Schachaufgaben von Queen's Gambit Zürich: 500 mit Engine geprüfte Puzzles zum freien Training, ein Lernpfad durch Prinzipien, Eröffnungen, Taktik und Endspiele mit Leitfragen und Tipps, und ein Klassenmodus für den Gruppenunterricht. Ohne Konto."},
    },
}
# pieces.js and board.js come with the shared scripts of the home page
PUZZLE_SCRIPTS = ("vendor/chess.js", "puzzles/core.js", "puzzles/app.js", "puzzles/training.js",
                  "puzzles/path.js", "puzzles/steps.js", "puzzles/basics.js", "puzzles/placement.js", "puzzles/stats.js",
                  "puzzles/sync.js", "puzzles/install.js", "puzzles/platform.js")
# Theme before the first paint (Light / Dark / System, saved by js/puzzles/platform.js)
PUZZLE_THEME_HEAD = """<script>
(function () {{
  var t = "system";
  try {{ t = JSON.parse(localStorage.getItem("qgz-pz-theme")) || "system"; }} catch (e) {{}}
  var dark = t === "dark" || (t !== "light" && window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.setAttribute("data-pz-theme", dark ? "dark" : "light");
  try {{ var c = +(JSON.parse(localStorage.getItem("qgz-pz-settings")) || {{}}).contrast; if (c > 0) document.documentElement.style.setProperty("--x-c", c); }} catch (e) {{}}
}})();
</script>
"""


def puzzle_data():
    """data/puzzles-index.json: the light index the Learning Path map needs (path.js). Returns the
    addresses of the data files with a stamp of their content: new content, new address."""
    col = json.loads((ROOT / "data" / "puzzles.json").read_text())
    keep = ("id", "track", "topic", "level", "skill", "checkpoint", "final", "since", "was")
    light = []
    for p in col["puzzles"]:
        q = {k: p[k] for k in keep if k in p}
        if p.get("questions"):
            q["hasQ"] = 1
        if p.get("hints"):
            q["hasH"] = 1
        light.append(q)
    text = json.dumps({**col, "puzzles": light}, ensure_ascii=False, separators=(",", ":")) + "\n"
    (ROOT / "data" / "puzzles-index.json").write_text(text)
    # the explanations of the Puzzles mode, loaded only when one is opened (training.js)
    runpy.run_path(str(ROOT / "tools" / "training-puzzles" / "explanations.py"))["build"]()
    return {f"/data/{n}.json": f"/data/{n}.json?v=" + hashlib.md5((ROOT / "data" / f"{n}.json").read_bytes()).hexdigest()[:10]
            for n in ("puzzles-index", "puzzles", "training-puzzles", "training-explanations", "fundamentals", "assessment")}


def puzzle_pages(home_html, lang):
    data_urls = puzzle_data()
    styles, scripts, header, footer = shell(home_html, lang, ("puzzles", "platform", "start"))
    v = re.search(r"\?v=([0-9-]+)", home_html).group(1)
    scripts += "".join(f'\n<script src="/js/{name}?v={v}"></script>' for name in PUZZLE_SCRIPTS)
    src = (ROOT / "tools" / "puzzles.html").read_text()
    src = re.sub(r"^<!--.*?-->\n", "", src, count=1, flags=re.S)
    if lang == "de":
        data = json.loads((ROOT / "i18n" / "de.json").read_text())
        src, missing = translate_html(src, data["strings"], set(data["_keep"]))
        if missing:
            sys.exit("Missing German translations in i18n/de.json (tools/puzzles.html):\n  - " + "\n  - ".join(missing))
    # The credits (piece and rules licences) stand at the end of the footer
    credit = re.search(r'\n\s*(<p class="pzp__credit">.*?</p>)', src, re.S)
    src = src.replace(credit.group(0), "", 1)
    end = "    </div>\n  </div>\n</footer>"
    assert footer.count(end) == 1
    footer = footer.replace(end, f"    </div>\n    {credit.group(1)}\n  </div>\n</footer>")
    # Phones (css/platform.css): inside a mode the site header gives way to the board;
    # the platform's own bar leads back to the start screen, where the header returns.
    template = KIDS_PAGE.replace("(Kids Chess registration page) from tools/kids_registration.html",
                                 "(Chess puzzles) from tools/puzzles.html")
    assert '<meta name="robots" content="index, follow">' in template
    for cfg in PUZZLE_PAGES.values():
        meta = cfg[lang]
        en_slug, de_slug = cfg["en"]["slug"], cfg["de"]["slug"]
        hdr = set_lang_switch(header, lang, f"/{en_slug}/", f"/{de_slug}/")
        link = f'<a href="/{meta["slug"]}/">'
        assert link in hdr, link
        hdr = hdr.replace(link, f'<a href="/{meta["slug"]}/" aria-current="page">', 1)
        page = template.format(
            lang=lang, site=SITE, slug=meta["slug"], en_slug=en_slug, de_slug=de_slug,
            title=meta["title"], description=meta["description"],
            og_locale="de_CH" if lang == "de" else "en_GB", event_ld="",
            header=hdr, footer=footer, styles=styles, scripts=scripts, content=src.rstrip())
        for plain, stamped in data_urls.items():
            assert f'="{plain}"' in page, plain
            page = page.replace(f'="{plain}"', f'="{stamped}"')
        page = page.replace("</head>", f'<link rel="preload" href="{data_urls["/data/puzzles-index.json"]}" as="fetch" crossorigin>\n' + PUZZLE_PWA_HEAD.format(slug=meta["slug"]) + PUZZLE_THEME_HEAD.format() + "</head>", 1)
        page = page.replace('<link rel="apple-touch-icon" href="/apple-touch-icon.png">\n', "", 1)
        page = page.replace('<meta name="theme-color" content="#EAF3FF">', '<meta name="theme-color" content="#101D40">', 1)
        out = ROOT / meta["slug"] / "index.html"
        out.parent.mkdir(parents=True, exist_ok=True)
        out.write_text(page)
        puzzle_pwa(meta, lang, page, v, list(data_urls.values()))


# Installable web app (PWA) for the puzzle pages: one manifest and one small
# service worker per language, scoped to the page folder. The page itself comes
# from the network first (its copy only offline), so updates are never held back;
# files with a stamp in their address (?v=) come from the copy at once and are
# checked again in the background.
PUZZLE_PWA_HEAD = """<link rel="manifest" href="/{slug}/manifest.webmanifest">
<link rel="apple-touch-icon" href="/assets/brand/puzzles-apple-touch-180.png">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="QGZ Puzzles">
<meta name="apple-mobile-web-app-status-bar-style" content="default">
<script>
/* Home-screen app: always start on a clean puzzle page, even if the shortcut was saved
   from a link to one exercise or to class mode (?p=..., ?class=1). */
(function () {{
  var app = (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone;
  if (!app) return;
  var first = true;
  try {{ first = !sessionStorage.getItem("qgz-pz-launched"); sessionStorage.setItem("qgz-pz-launched", "1"); }} catch (e) {{}}
  if (first && location.search && !document.referrer) location.replace(location.pathname);
}})();
</script>
"""
PUZZLE_SW = """/* QGZ Chess Puzzles service worker (generated by tools/build.py). */
const CACHE = "qgz-puzzles-{key}-{v}";
const PRECACHE = {assets};
self.addEventListener("install", e => {{
  // a file whose stamped address did not change is taken from the copy already here
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(PRECACHE.map(u =>
    (u.includes("?v=") ? caches.match(u) : Promise.resolve()).then(r => r ? c.put(u, r) : c.add(u)))))
    .then(() => self.skipWaiting()));
}});
self.addEventListener("activate", e => {{
  e.waitUntil(caches.keys().then(keys => Promise.all(keys
    .filter(k => k.startsWith("qgz-puzzles-{key}-") && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
}});
self.addEventListener("fetch", e => {{
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  const net = () => fetch(req).then(res => {{
    if (res.ok) {{ const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }}
    return res;
  }});
  // stamped files (?v=): the copy at once, checked again in the background
  if (new URL(req.url).searchParams.has("v")) {{
    const hit = caches.match(req);
    const fresh = hit.then(() => net());
    e.waitUntil(fresh.catch(() => {{}}));
    e.respondWith(hit.then(r => r || fresh));
    return;
  }}
  e.respondWith(net().catch(() => caches.match(req, {{ ignoreSearch: req.mode === "navigate" }})
    .then(r => r || caches.match("/{slug}/"))));
}});
"""


def puzzle_pwa(meta, lang, page, v, data_files):
    slug = meta["slug"]
    name = "QGZ Schachaufgaben" if lang == "de" else "QGZ Chess Puzzles"
    manifest = {
        "name": name, "short_name": "QGZ Puzzles" if lang == "en" else "QGZ Aufgaben",
        "description": meta["description"], "lang": "de-CH" if lang == "de" else "en",
        "start_url": f"/{slug}/", "scope": f"/{slug}/", "id": f"/{slug}/",
        "display": "standalone", "background_color": "#FFFFFF", "theme_color": "#101D40",
        "icons": [
            {"src": "/assets/brand/puzzles-icon-192.png", "sizes": "192x192", "type": "image/png"},
            {"src": "/assets/brand/puzzles-icon-512.png", "sizes": "512x512", "type": "image/png"},
            {"src": "/assets/brand/puzzles-icon-maskable-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable"},
        ],
    }
    (ROOT / slug / "manifest.webmanifest").write_text(json.dumps(manifest, ensure_ascii=False, indent=1) + "\n")
    assets = [f"/{slug}/"] + data_files
    for m in re.finditer(r'(?:href|src)="(/(?:css|js)/[^"]+)"', page):
        if m.group(1) not in assets:
            assets.append(m.group(1))
    for css in re.findall(r'href="/(css/[^"?]+)', page):
        f = ROOT / css
        if f.exists():
            for font in re.findall(r'url\("\.\./(assets/fonts/[^"?]+)', f.read_text()):
                if "/" + font not in assets:
                    assets.append("/" + font)
    sw = PUZZLE_SW.format(key=slug.replace("/", "-"), v=v, slug=slug, assets=json.dumps(assets, indent=1))
    (ROOT / slug / "sw.js").write_text(sw)


def puzzle_editor():
    """tools/puzzle-editor.html: one self-contained file (works offline)."""
    src = (ROOT / "tools" / "puzzle_editor_src.html").read_text()
    def inline(m):
        text = (ROOT / m.group(1)).read_text()
        assert "</script" not in text.lower(), m.group(1)
        return text
    out = re.sub(r"/\*INLINE:([\w./-]+)\*/", inline, src)
    out = re.sub(r"/\*INLINE_JSON:([\w./-]+)\*/null",
                 lambda m: json.dumps(json.loads((ROOT / m.group(1)).read_text()), ensure_ascii=False), out)
    out = out.replace("<!-- SOURCE of tools/puzzle-editor.html.", "<!-- GENERATED by tools/build.py from tools/puzzle_editor_src.html. Do not edit this file directly.", 1)
    assert "/*INLINE" not in out
    (ROOT / "tools" / "puzzle-editor.html").write_text(out)


def validate_puzzles():
    r = subprocess.run(["node", str(ROOT / "tools" / "validate_puzzles.js")], capture_output=True, text=True)
    if r.returncode:
        sys.exit(r.stderr or r.stdout)
    print(r.stdout.strip())


def school_pages(home_html, lang):
    calc_pages(home_html, lang, SCHOOL_PAGES, "kids_schools.html", "kids-schools.js", "School pricing calculator")


# Parent price calculator: /kids/eltern/ (DE) and /en/kids/parents/ (EN), same
# page frame, styles and hiding as the school calculator.
# Source tools/kids_parents.html, script js/kids-parents.js, test
# node tools/test_parent_pricing.js
def parent_pages(home_html, lang):
    calc_pages(home_html, lang, PARENT_PAGES, "kids_parents.html", "kids-parents.js", "Parent price calculator")


def calc_pages(home_html, lang, pages, source, script, label):
    styles, scripts, header, footer = shell(home_html, lang, ("kids-registration", "kids-schools"))
    v = re.search(r"\?v=([0-9-]+)", home_html).group(1)
    scripts += f'\n<script src="/js/{script}?v={v}"></script>'
    src = (ROOT / "tools" / source).read_text()
    src = re.sub(r"^<!--.*?-->\n", "", src, count=1, flags=re.S)       # source note
    if lang == "de":
        data = json.loads((ROOT / "i18n" / "de.json").read_text())
        src, missing = translate_html(src, {**data["strings"], **data.get("kids_strings", {})}, set(data["_keep"]))
        if missing:
            sys.exit(f"Missing German translations in i18n/de.json (tools/{source}):\n  - " + "\n  - ".join(missing))
    template = KIDS_PAGE.replace("(Kids Chess registration page) from tools/kids_registration.html",
                                 f"({label}) from tools/{source}"
                                 ).replace('<meta name="robots" content="index, follow">',
                                           '<meta name="robots" content="noindex, nofollow">')
    assert "noindex, nofollow" in template
    # Link preview (WhatsApp, social media): QGZ Kids image on these pages only
    template = template.replace("/assets/brand/qgz-social-1200x630.jpg", "/assets/brand/qgz-kids-social-1200x630.jpg")
    assert "qgz-kids-social-1200x630.jpg" in template
    for cfg in pages.values():
        meta = cfg[lang]
        en_slug, de_slug = cfg["en"]["slug"], cfg["de"]["slug"]
        hdr = set_lang_switch(header, lang, f"/{en_slug}/", f"/{de_slug}/")
        # Kids Chess page: the header shows the Kids Chess logo (crown + thin
        # wordmark) instead of the QGZ logo, as in the home page Kids section.
        hdr = hdr.replace('<header class="site-header" id="top">', '<header class="site-header is-kids" id="top">', 1)
        hdr = hdr.replace('<img class="brand__logo" src="/assets/brand/qgz-logo.png" alt=""',
                          '<img class="brand__logo" src="/assets/brand/qgz-logo.png" alt="" hidden', 1)
        hdr = hdr.replace('<span class="brand__kids" aria-hidden="true" hidden>', '<span class="brand__kids" aria-hidden="true">', 1)
        assert 'brand__logo" src="/assets/brand/qgz-logo.png" alt="" hidden' in hdr and '<span class="brand__kids" aria-hidden="true">' in hdr
        page = template.format(
            lang=lang, site=SITE, slug=meta["slug"], en_slug=en_slug, de_slug=de_slug,
            title=meta["title"], description=meta["description"],
            og_locale="de_CH" if lang == "de" else "en_GB", event_ld="",
            header=hdr, footer=footer, styles=styles, scripts=scripts, content=src.rstrip())
        out = ROOT / meta["slug"] / "index.html"
        out.parent.mkdir(parents=True, exist_ok=True)
        out.write_text(page)


# --------------------------------------------------------------------------
# 4. Sitemap
# --------------------------------------------------------------------------
def sitemap(lastmod):
    pairs = [("en/", "", "weekly", "1.0"),
             ("en/impressum/", "impressum/", "yearly", "0.3"),
             ("en/privacy/", "datenschutz/", "yearly", "0.3"),
             ("en/winz/", "winz/", "yearly", "0.5")] + \
            [(c["en"]["slug"] + "/", c["de"]["slug"] + "/", "weekly", "0.8") for c in KIDS_PAGES.values()] + \
            [(c["en"]["slug"] + "/", c["de"]["slug"] + "/", "weekly", "0.7") for c in PUZZLE_PAGES.values()]
    rows = []
    for en, de, freq, prio in pairs:
        for loc in (de, en):
            rows.append(f"""  <url>
    <loc>{SITE}/{loc}</loc>
    <xhtml:link rel="alternate" hreflang="en" href="{SITE}/{en}"/>
    <xhtml:link rel="alternate" hreflang="de" href="{SITE}/{de}"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="{SITE}/{de}"/>
    <lastmod>{lastmod}</lastmod>
    <changefreq>{freq}</changefreq>
    <priority>{prio}</priority>
  </url>""")
    (ROOT / "sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?>\n'
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n'
        + "\n".join(rows) + "\n</urlset>\n")


# --------------------------------------------------------------------------
# 5. Redirects for addresses used before German became the default
#    (13 Oct 2026). GitHub Pages has no server redirects, so each old address
#    gets a tiny page that forwards to the new one.
# --------------------------------------------------------------------------
REDIRECTS = {
    "de": "/", "de/impressum": "/impressum/", "de/datenschutz": "/datenschutz/",
    "de/winz": "/winz/", "privacy": "/en/privacy/",
    # Cancelled Zollikon Kids Chess workshop (old links, QR codes, emails)
    "kids/zollikon": "/#kids", "en/kids/zollikon": "/en/#kids",
}
REDIRECT_PAGE = """<!doctype html>
<html lang="de">
<head>
<meta charset="utf-8">
<title>Queen's Gambit Zürich</title>
<meta name="robots" content="noindex">
<link rel="canonical" href="{site}{target}">
<meta http-equiv="refresh" content="0; url={target}">
<script>location.replace("{target}" + location.search + location.hash);</script>
</head>
<body>
<!-- GENERATED by tools/build.py: this address moved. -->
<p><a href="{target}">Queen's Gambit Zürich</a></p>
</body>
</html>
"""


def redirect_pages():
    for old, target in REDIRECTS.items():
        out = ROOT / old / "index.html"
        out.parent.mkdir(parents=True, exist_ok=True)
        out.write_text(REDIRECT_PAGE.format(site=SITE, target=target))


if __name__ == "__main__":
    en_path = ROOT / "en" / "index.html"
    en_html = fill_regions(en_path.read_text(), "en")
    en_path.write_text(en_html)
    de_html = build_home_de()
    legal_pages(en_html, "en")
    legal_pages(de_html, "de")
    registration_pages(en_html, "en")
    registration_pages(de_html, "de")
    event_pages(en_html, "en")
    event_pages(de_html, "de")
    kids_pages(en_html, "en")
    kids_pages(de_html, "de")
    school_pages(en_html, "en")
    school_pages(de_html, "de")
    parent_pages(en_html, "en")
    parent_pages(de_html, "de")
    school_course_pages(en_html, "en")
    school_course_pages(de_html, "de")
    validate_puzzles()
    puzzle_editor()
    puzzle_pages(en_html, "en")
    puzzle_pages(de_html, "de")
    redirect_pages()
    sitemap(TODAY)
    print("Built: index.html (DE), impressum/, datenschutz/, winz/, en/impressum/, en/privacy/, en/winz/, kids/schulen/, en/kids/schools/, redirects, sitemap.xml")
