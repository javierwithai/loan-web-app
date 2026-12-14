# Ticket workflow

## Layout

```
specs/
  AFFIRM_WEB_APP_1/
    spec.md   # the backend spec, as received, plus acceptance criteria
    plan.md   # frontend implementation plan and open questions
    qa.md     # QA checklist and results
```

Templates are in `docs/templates/`.

## Numbering

Use the next free integer after the highest existing `AFFIRM_WEB_APP_<number>`, starting at 1. Never reuse or renumber tickets.

## Steps

1. **Create the ticket.** Make the directory and save the backend spec in `spec.md` without rewriting it. Put our own notes and acceptance criteria in their own sections.
2. **Clarify.** List gaps and ambiguities in `plan.md` and ask the user. Do not guess the contract.
3. **Plan.** Describe components, types, state, API calls, mocks and tests in `plan.md`. Agree on the plan before large changes.
4. **Implement.** Build the feature with its mocks and unit tests together.
5. **QA.** Follow the [QA guide](qa.md) and record results in the ticket's `qa.md`.
6. **Close.** Set `Status: Done` in `spec.md`.

## Status values

`Draft`, `In progress`, `In QA`, `Done`, `Blocked` (state why).

## Changes to a spec

If the backend spec changes, add a dated "Changes" entry to `spec.md`, then update types, mocks and tests to match.
