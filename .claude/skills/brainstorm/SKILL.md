---
name: brainstorm
description: "Produces real alternatives before a choice is made, for a feature, a layout, a name, a text or a way out of a problem. Use when Adele asks for ideas or options, says \"brainstorm\", \"be creative\", \"what else could this be\", or when the same thing has been adjusted several times and still feels wrong. Not for executing a decision already made."
---

# Brainstorm

Asked for "an idea", a model gives the most likely one, which is the one every similar site already has. Tweaking that idea ten times does not make it a different idea. This skill forces a spread first, then a choice.

## How to run it

1. **State the job in one sentence**: who it is for and what they should feel or be able to do. For this site that is usually a woman who is new to chess and a little unsure, a parent choosing a course for a child, a school, or a teacher at a projector.
2. **List the constraints that are real**: plain HTML on GitHub Pages, English and German, phone first, the existing look (see `design-review`), no cost, Adele maintains it. Mark anything that is only a habit, not a constraint.
3. **Generate five options that differ in kind**, not in detail. Before writing them down, discard the first idea that came to mind as option zero ("the expected one") and make sure at least two of the five would surprise Adele. Ways to get distance:
   - turn it around (what if the visitor does nothing and it still works?);
   - remove it (what if this element did not exist?);
   - borrow (how does a chess club, a language course, a climbing gym, a game solve this?);
   - change the scale (one tiny version, one ambitious version);
   - change who it is for (a child, a grandmother, a club player).
4. **Show each option the same way**: a name, two lines on what the visitor sees, what it costs to build and to maintain, the risk.
5. **Recommend one**, and say plainly why not the others. Keep the expected one in the list if it truly is best: surprising is not the goal, choosing with open eyes is.
6. **For anything visual, show it, do not describe it.** Build two or three rough variants as a throwaway page (for example `sketch-<name>.html` in the repository root, so the site's styles load), take pictures with `design-review`, and let Adele choose from pictures. Never commit a sketch: every committed file is live on the site. Delete it after the choice.

## Rules

- Options before opinions: never present one idea as "the" solution when a choice was asked for.
- No option that breaks a real constraint, unless it is marked as "if this constraint could move".
- After the choice, hand over to `ideal-state` to write what done means. A brainstorm that goes straight to code skips the step that prevents rework.
