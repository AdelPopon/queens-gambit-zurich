# Queen's Gambit Zürich · Website backups

This branch stores backups only. It is kept separate from the published website, which is the `main` branch served by GitHub Pages. Nothing on this branch is published.

## Procedure

Before every change to the website:

1. A complete ZIP of the current live version (`main`) is created, named `QGZ_Website_Backup_YYYY-MM-DD_HHMM.zip` (Zürich time).
2. The ZIP is checked: the archive must be readable, and when unpacked it must be identical to the live commit.
3. The ZIP is added to `backups/` on this branch and listed in `backups/manifest.tsv` and the table below. Existing backups are never overwritten or deleted.
4. The **Backup tags** GitHub Action then creates a Git tag (`backup-YYYY-MM-DD_HHMM`) on the backed-up commit, plus a GitHub Release with the ZIP attached.
5. Only after the backup exists does work on the website change begin.

## Restoring a previous version

- **Files:** download the ZIP from this branch (`backups/`) or from the matching Release, then unpack it.
- **Git:** check out the tag, e.g. `git checkout backup-2026-10-08`. To roll back the live site, open a pull request that restores `main` to that tag's contents.

## Backups

| Backup | Tag | Live commit | Created (Zürich) | Notes |
|---|---|---|---|---|
| `QGZ_Website_Backup_2026-10-08.zip` | `backup-2026-10-08` | `a0277d9` | 2026-10-08 16:22 | Version 1 as published (PR #1) plus custom domain `CNAME` |
| `QGZ_Website_Backup_2026-10-08_1628.zip` | `backup-2026-10-08_1628` | `a0277d9` | 2026-10-08 16:28 | Live site before the logo, photo-privacy and Kids image update. |
| `QGZ_Website_Backup_PreGlass_2026-10-08.zip` | `backup-PreGlass-2026-10-08` | `b1ec49a` | 2026-10-08 17:21 | Live site before the Glassmorphism visual update (Blue, Indigo & Ice). |
| `QGZ_Website_Backup_2026-10-13_1221.zip` | `backup-2026-10-13_1221` | `9d8659e` | 2026-10-13 12:21 | Live site before the WINZ partner link and Special Event badge update. |
| `QGZ_Website_Backup_2026-10-13_1711.zip` | `backup-2026-10-13_1711` | `50259dc` | 2026-10-13 17:11 | Live site before German language, WINZ programme and registration system. |
| `QGZ_Website_Backup_2026-10-13_1810.zip` | `backup-2026-10-13_1810` | `74108c2` | 2026-10-13 18:10 | Before activating event registration (PR #17) |
| `QGZ_Website_Backup_2026-10-13_1830.zip` | `backup-2026-10-13_1830` | `578f4b1` | 2026-10-13 18:30 | Before the shareable registration page /winz/ (PR #18) |
| `QGZ_Website_Backup_2026-10-13_1838.zip` | `backup-2026-10-13_1838` | `0eb3826` | 2026-10-13 18:38 | Before the navigation, Kids Chess philosophy and Youth Programme update (PR #19) |
| `QGZ_Website_Backup_2026-10-13_1854.zip` | `backup-2026-10-13_1854` | `f1804f7` | 2026-10-13 18:54 | Before the Kids Chess heading and closing statement update (PR #20) |
| `QGZ_Website_Backup_2026-10-13_1932.zip` | `backup-2026-10-13_1932` | `9158dea` | 2026-10-13 19:32 | Before the Chess Club / Community terminology review (PR #22) |
| `QGZ_Website_Backup_2026-10-13_2106.zip` | `backup-2026-10-13_2106` | `bbc054a` | 2026-10-13 21:06 | Before collapsing the Zollikon dates in the Upcoming list on phones (PR #24) |
| `QGZ_Website_Backup_2026-10-14_1302.zip` | `backup-2026-10-14_1302` | `697473c` | 2026-10-14 13:02 | Before the SEO fixes (PR #25) |
| `QGZ_Website_Backup_2026-10-14_1422.zip` | `backup-2026-10-14_1422` | `dc10805` | 2026-10-14 14:22 | Before the Mailchimp newsletter signup form (privacy-first) |
| `QGZ_Website_Backup_2026-10-14_1554.zip` | `backup-2026-10-14_1554` | `de7997e` | 2026-10-14 15:54 | Before hiding the newsletter form (Mailchimp JSONP endpoint removed) |
| `QGZ_Website_Backup_2026-10-14_1615.zip` | `backup-2026-10-14_1615` | `de7997e` | 2026-10-14 16:15 | Before the Kids Chess Zollikon registration page and backend |
| `QGZ_Website_Backup_2026-10-14_1640.zip` | `backup-2026-10-14_1640` | `45d060d` | 2026-10-14 16:40 | Before connecting the newsletter form to the Apps Script backend (PR #28) |
| `QGZ_Website_Backup_2026-10-14_1656.zip` | `backup-2026-10-14_1656` | `9a0e175` | 2026-10-14 16:56 | Before removing stray Python wheel files from the site root |
| `QGZ_Website_Backup_2026-10-15_1254.zip` | `backup-2026-10-15_1254` | `c294d07` | 2026-10-15 12:54 | Before adding GoatCounter visitor statistics |
| `QGZ_Website_Backup_2026-10-15_1506.zip` | `backup-2026-10-15_1506` | `48321a3` | 2026-10-15 15:06 | Before fixing the WINZ Summary formulas (Italian locale) |
| `QGZ_Website_Backup_2026-10-16_1551.zip` | `backup-2026-10-16_1551` | `48321a3` | 2026-10-16 15:51 | Before the minimum-participants payment note on the Zollikon Kids Chess page and confirmation email |
| `QGZ_Website_Backup_2026-10-26_1313.zip` | `backup-2026-10-26_1313` | `050e872` | 2026-10-26 13:13 | before hiding started events (main 050e872) |
| `QGZ_Website_Backup_2026-11-08_1445.zip` | `backup-2026-11-08_1445` | `a5e84de` | 2026-11-08 14:45 | Before removing the Zollikon workshop and the language-switch position fix |
| `QGZ_Website_Backup_2026-11-16_1314.zip` | `backup-2026-11-16_1314` | `451183c` | 2026-11-16 13:14 | Before adding the apéro note to the WINZ programme |
| `QGZ_Website_Backup_2026-11-20_2027.zip` | `backup-2026-11-20_2027` | `5733faa` | 2026-11-20 20:27 | Before publishing QGZ Chess Puzzles with 122 exercises (PR #51) |
| `QGZ_Website_Backup_2026-11-20_2059.zip` | `backup-2026-11-20_2059` | `1724304` | 2026-11-20 20:59 | Before moving the puzzle buttons under the board on phones |
| `QGZ_Website_Backup_2026-12-02_1532.zip` | `backup-2026-12-02_1532` | `46300a6` | 2026-12-02 15:32 | Before CHF 27 per lesson in the parent price calculator |
| `QGZ_Website_Backup_2026-12-02_1843.zip` | `backup-2026-12-02_1843` | `d0839ce` | 2026-12-02 18:43 | Before the Get involved card and form in the Impact section |
| `QGZ_Website_Backup_2026-12-03_0832.zip` | `backup-2026-12-03_0832` | `10b7b7c` | 2026-12-03 08:32 | Before moving the Get involved form to its own Sheet and script |
| `QGZ_Website_Backup_2026-12-03_0857.zip` | `backup-2026-12-03_0857` | `6764f91` | 2026-12-03 08:57 | Before activating the Get involved form |
| `QGZ_Website_Backup_2026-12-03_0915.zip` | `backup-2026-12-03_0915` | `b43bdd0` | 2026-12-03 09:15 | Before the interactive Queen's Gambit board on the home page (hero photo version) |
| `QGZ_Website_Backup_2026-12-04_1050.zip` | `backup-2026-12-04_1050` | `b864372` | 2026-12-04 10:50 | Before larger Play/Rewind icons and autoplay 2 s after the page opens |
| `QGZ_Website_Backup_2026-12-04_1131.zip` | `backup-2026-12-04_1131` | `5a385f3` | 2026-12-04 11:31 | Before smoother board animation, 1 s autoplay and fixed space for Black's choice |
| `QGZ_Website_Backup_2026-12-04_1139.zip` | `backup-2026-12-04_1139` | `beb8a0e` | 2026-12-04 11:39 | Before letting pieces glide also with Reduce motion |
| `QGZ_Website_Backup_2026-12-07_1503.zip` | `backup-2026-12-07_1503` | `beb8a0e` | 2026-12-07 15:03 | Before the editorial and UX revision (EN/DE) |
| `QGZ_Website_Backup_2026-12-07_1530.zip` | `backup-2026-12-07_1530` | `8145fa4` | 2026-12-07 15:30 | Before making Black's three choices under the board more visible |
| `QGZ_Website_Backup_2026-12-07_1551.zip` | `backup-2026-12-07_1551` | `a441339` | 2026-12-07 15:51 | Before the visual refresh (Deep Navy + Electric Lime interactions) |
| `QGZ_Website_Backup_2026-12-07_1605.zip` | `backup-2026-12-07_1605` | `6084f33` | 2026-12-07 16:05 | Before the Our Community card layout change |
| `QGZ_Website_Backup_2026-12-07_1616.zip` | `backup-2026-12-07_1616` | `de71783` | 2026-12-07 16:16 | Before correcting the founder name to Adela Ioana Popon |
| `QGZ_Website_Backup_2026-12-16_1031.zip` | `backup-2026-12-16_1031` | `949f839` | 2026-12-16 10:31 | Before the QGZ Kids school course registration (RSSZ) |
| `QGZ_Website_Backup_2026-12-16_1622.zip` | `backup-2026-12-16_1622` | `e575050` | 2026-12-16 16:22 | Before the full Privacy Policy review (EN/DE) |
| `QGZ_Website_Backup_2026-12-17_0936.zip` | `backup-2026-12-17_0936` | `2d5390d` | 2026-12-17 09:36 | Before removing Zollikon from the Privacy Policy |
| `QGZ_Website_Backup_2026-12-17_1018.zip` | `backup-2026-12-17_1018` | `016036e` | 2026-12-17 10:18 | Before the Impressum update (operator, address, kids@) |
| `QGZ_Website_Backup_2026-12-17_1847.zip` | `backup-2026-12-17_1847` | `5c0adda` | 2026-12-17 18:47 | Before marking 27 Dec 2026 as holiday break |
| `QGZ_Website_Backup_2026-12-17_1853.zip` | `backup-2026-12-17_1853` | `b9d59a0` | 2026-12-17 18:53 | Before replacing Youth Chess with the youth center project in Chess for life |
