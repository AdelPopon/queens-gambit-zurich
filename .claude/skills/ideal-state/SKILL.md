---
name: ideal-state
description: "Writes what \"done\" means for a piece of work as short, checkable claims before anything is built, and keeps the record of what was proven. Use for structural work (see the lanes in CLAUDE.md): a feature, teaching content, chess logic, accounts, database, saved progress, forms, prices; and when Adela asks \"what exactly will you do\", \"write the plan\", \"what does done look like\". Skip it for texts and small visual touches."
---

# Ideal state

Work that starts without a written, testable definition of done drifts. The goal at the end is not the goal at the start, "done" means "I stopped", and the gaps come back the next day as small issues. This skill fixes done in writing first, in a form that can be proven wrong.

**Keep it short.** Three to seven claims are enough for most work, and they can live in the chat or the task list. Only work that runs over several sessions gets a file, at `.claude/work/YYYY-MM-DD-<name>.md` (ignored by git, never committed). The file is then the plan, the test list and the record in one.

## The file, when there is one

```
---
status: planning | building | checking | done
progress: 2/7
---

## Goal
Adela's own words, quoted. Then one or two sentences on what that means.

## Not included
What this work will not do, so nobody expects it.

## Claims
- [ ] C1: On /en/puzzles/?mode=path the level menu sits above the map at 375 px width. (picture)
- [ ] C2: The German page shows the same layout with German labels. (picture)
- [ ] C3: `npm run test:e2e` passes. (command)
- [ ] C4: Looks calm: one accent colour on the screen, nothing glows but the current unit. (picture, Adela decides)
- [ ] A1: Not: no saved progress in the browser is lost or reset by this change. (test)
- [ ] A2: Not: no horizontal scrolling at 375 px on any puzzle screen. (test)

## Decisions
- 2026-12-22: chose the menu above the map over a side drawer, because ...

## Proof
- C1: picture en-puzzles-mode-path--phone-light.png, looked at: menu above map.
- C3: `npm run test:e2e`: 1311 passed.
```

## Rules for claims

- **One claim, one check.** Each claim names how it is proven: a command, a test, a picture Claude looks at, or "Adela decides". If no check can be named, the claim is still a wish: split it or ask.
- **Visible things are claimed where the visitor meets them**: a page address, a width, a language, a theme. Never "the CSS is updated".
- **Write the nots.** At least one claim starting with "Not:" says what must not happen: lost progress, a broken other language, a changed price, a layout shift on phones. These catch the side effects that become tomorrow's small issues.
- **Taste is a claim too.** For anything that has to feel right, write what produces the feeling in concrete terms (C4 above) and mark it "Adela decides".
- **Numbers stay.** C3 is always C3. A dropped claim stays in the list as `C3: dropped, see Decisions`. New ones get new numbers.
- **The other language, the other theme, the phone** are claims where the change can reach them.

## How to work with it

1. **Before building**: write Goal, Not included and Claims. Run the checks that can already run: a check that passes before the work exists proves nothing and needs rewriting. Tell Adela the plan in a few plain lines and start: her request is the approval. Wait only if the claims show something she did not ask for or that cannot be undone.
2. **While building**: when something new turns up (a found constraint, a correction from Adela, a failed check), change the claims first, then the code. Record why under Decisions.
3. **Ticking a claim**: only with proof from this session, written under Proof: the command and its result, or the picture and what was seen in it. Reading the code is not proof. "Should work" is not proof. A check that could not run leaves the claim open, marked `not checked: <why>`.
4. **Before saying done**: run `verify`. Then compare the full change with the claims: anything changed that no claim asked for is either removed or written down as a decision.
5. **At the end**: open claims are reported as open. Nothing is rounded up. If there is a file, set `status` and `progress`.

## Picking up later

A new session reads the file in `.claude/work/` if it is there, and otherwise Adela's request, the last pull requests and `00_Stato/Stato_Website.md`. It continues from the open claims and does not redo ticked ones.
