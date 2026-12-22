---
name: design-review
description: "Looks at the real rendered page, as pictures, at phone, tablet and desktop width, in both themes and both languages, and returns a ranked list of specific design fixes. Use for a new screen or component, a larger visual change, when Adela says something \"looks off\", \"is too crowded\", \"doesn't feel right\", and when asked for a design critique. Not for texts or small visual touches: those need only a look at the changed spot (skill verify)."
---

# Design review

Reading CSS tells you what was written, not what a visitor sees. Most "small issues" on this site are things one look at the page would have caught: an overlap at one width, a label that wraps in German, a glow that is too strong in the dark theme. So the rule is simple: **no new or changed layout is done until Claude has looked at it.**

## 0. Limits

- **Only the part being changed is reviewed and fixed.** The existing design is approved. What the list below finds in older parts is at most one line in the report, never a change nobody asked for.
- **The 44 px rule is for new components.** Existing smaller buttons (for example Account and Settings, 36 px) are approved as they are. The script lists them for information.
- **Pictures cost credits.** Take the widths, themes and languages the change can reach, not every combination. `--only phone,desktop --theme light` is often enough.

## 1. Get pictures

```sh
node .claude/skills/design-review/shots.js "/en/puzzles/?mode=path" "/aufgaben/?mode=path"
```

This serves the repository like the browser tests do and writes PNG files to `.claude/skills/design-review/out/` (ignored by git): each page at phone (375), tablet (768) and desktop (1440), light and dark (pages with one theme get one picture). It also prints console errors, sideways scrolling and, at phone width, buttons and links under 44 px. Options: `--only phone,desktop`, `--theme light`, `--full` (whole page, not just the first screen), `--click "<css selector>"` (open a menu or a panel first; repeat for several clicks), `--name settings` (a word for the file name, so the open-menu picture does not replace the plain one), `--out <folder>`, `--wait 1000`.

Then **open every picture and look at it**. If the client has its own browser tool, using that on the local preview (`python3 -m http.server 8000`) is just as good. If no browser can run at all, say "not looked at" in the report: never review from the code alone.

For a larger change to an existing screen, take the same pages **before the first edit** as well (`--out .claude/skills/design-review/out/before`), so that before and after can be compared and nothing else moved. Do not switch branches or stash work to get them.

What to cover for a new screen: English and German (German words are longer: that is where layouts break), both themes for the puzzle pages, and the states that matter: empty (new visitor, nothing solved), full (much progress), a menu or panel open, an error message, a very long name or title.

## 2. Look, in this order

1. **First glance (three seconds).** What does the eye land on first? Is that the most important thing on the screen? If everything is loud, nothing is.
2. **Hierarchy.** One main action per screen. Headings, text and labels clearly different in size and weight. At most one glowing or animated element.
3. **Alignment and spacing.** Edges line up. Gaps come from one scale (multiples of 4 or 8 px), and equal things have equal gaps. Look for the one element that is 3 px off.
4. **Overlap and clipping.** Nothing covers anything, nothing is cut off, no text runs out of its box, nothing scrolls sideways. Check the phone picture with the most content.
5. **Text.** No orphan words on their own line in headings, no label wrapped onto two lines inside a button, German fits.
6. **Colour and contrast.** Body text against its background at least 4.5:1, large text 3:1; glass surfaces make this easy to miss. A ratio cannot be read off a picture: take the two colours from the computed styles or the CSS variables and calculate, or call it an estimate. Colour is never the only signal (done, wrong, locked also have an icon or a word). The dark theme is checked on its own, not assumed.
7. **Touch.** On the phone every new button and link is at least 44 px high and wide (the script lists the ones that are not), with space between neighbours. The main action is reachable with a thumb.
8. **States.** Hover, keyboard focus (visible ring), pressed, disabled, loading, empty, error: each one exists and was looked at for new components.
9. **Consistency.** Does the new part look like it belongs to this site? Same corner radius, same shadows, same button shapes, same words for the same things as the screens around it.
10. **Calm.** This is a club that wants a nervous beginner to feel welcome. When in doubt, remove: fewer borders, fewer colours, fewer effects.

## 3. The look of this site (read the files, they are the truth)

- **Home, Kids, legal pages**: "Blue, Indigo & Ice" glass theme. Tokens in `css/glass.css` (`--g-*`, `--glass-*`) over `css/site.css`; background in `css/atmosphere.css`; headings in Archivo Black (`css/type.css`), text in Inter. One theme.
- **Chess Puzzles**: tokens in `css/platform.css` as `--x-*` variables, for `html[data-pz-theme="light"]` and `"dark"`. Light follows the home page glass; dark is a night blue. Turquoise means done, electric blue means current.
- **Board**: `css/board.css`, shared by the home page and the puzzles.
- **Rules**: use the existing variables, never a new hard-coded colour, radius or shadow. A new token is a decision: propose it, do not slip it in. Styles for one component live in one place: before adding a rule, search for an existing one that already styles it, and change that instead of overriding it further down the file.

## 4. Report

```
DESIGN REVIEW: <page or change>
LOOKED AT: <which pictures: pages, widths, themes, languages, states>
TOP ISSUES (worst first)
1. <what>: <where, which picture> → <specific fix> (why a visitor cares)
SMALLER POLISH
- ...
WORKS WELL
- <one or two things to keep>
NOT LOOKED AT: <anything skipped>
```

Each issue names the element, the problem (a width, an offset, a contrast ratio, the German word that wraps) and one concrete fix. Numbers come from the script or from computed styles; a value judged by eye is labelled as an estimate. "Make it cleaner" is not a finding.

## 5. When designing something new

Start from the visitor and the one thing they should do on this screen. If Adela gave a mockup or a clear description, follow it. Offer alternatives only when she asks for them. Show a first working version early: Adela refines by looking at it, in as many rounds as she needs.

## 6. After fixes

Take the affected pictures again and look once more. A fix at one width often breaks another. The review is done when the after pictures show the issues gone and nothing new, and the report says so.
