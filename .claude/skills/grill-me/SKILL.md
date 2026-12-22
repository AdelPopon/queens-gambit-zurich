---
name: grill-me
description: "Discovery interview for an idea that is not clear yet. Asks one question at a time, each with a recommended answer, until the shape of the feature or change is settled, then hands over to ideal-state. Use when Adele says \"grill me\", \"I have an idea\", \"I'm not sure how this should work\", or when a request is too vague to write down what done means. Not for small fixes with an obvious answer."
---

# Grill me

Building from a vague idea is how the endless small issues start: each one is a decision nobody made up front. This skill makes those decisions before any code exists.

## How to run it

1. **Read first.** Anything the repository can answer (how a page works today, what the data looks like, what the tests cover) is read, never asked.
2. **Start a note** at `docs/work/YYYY-MM-DD-<name>.md` with three headings: `Decisions`, `Questions and answers`, `Open`.
3. **Ask one question at a time.** If the client has a question tool with choices, use it; otherwise ask in plain text. Each question:
   - names where you would land and why, as the first choice, marked "(recommended)";
   - offers one or two real alternatives;
   - is about what a visitor sees or what Adele has to do, never about code.
4. **Big decisions before small ones.** Who is this for, what do they do first, what happens when it goes wrong, come before colours and wording.
5. **Write each answer into the note at once.** A long session forgets; the file does not.
6. **Ask the awkward ones.** What happens on a phone? In German? For someone without an account? When the list is empty? When it is used by a child? What happens to data already saved in people's browsers?
7. **Pre-mortem before closing.** "Imagine this is live and Adele is unhappy with it next week: why?" Each answer becomes a draft claim in the note.
8. **Stop** when the shape is clear, after about ten questions, or after two answers in a row that add nothing. If the idea was already clear, say so and stop at once: never invent questions.

## Hand over

Offer, in this order: turn the note into claims with `ideal-state`; put anything still unknown under `Open` with who can answer it; or park the whole idea in `docs/work/backlog.md` for another day.

## Note shape

```
# <idea in one line>
## Decisions
- <what was settled>: <why>
- claim: <a statement a test or a picture could prove wrong>
## Questions and answers
### 1. <question>
Recommended: <...>  Answer: <...>
## Open
- [ ] <unknown>: needs <who or what>
```

_After Matt Pocock's `grill-me` skill (github.com/mattpocock/skills, MIT)._
