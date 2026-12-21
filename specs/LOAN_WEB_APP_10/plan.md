# LOAN_WEB_APP_10: plan

## Open questions

- The wording of the welcome and the "how it works" explanation. Meanwhile: placeholder copy, for the user to review. (OPEN_QUESTIONS.md #14)

## Approach

New feature `src/features/public/` with a `PublicPanel` that puts a welcome, the explanation, the unchanged `QuotePage` (through the quotes feature's `index.ts`) and a final button. The button calls a callback from the shell (LOAN_WEB_APP_9). Depends on ticket 9.

## Tasks

1. [ ] Ticket branch `LOAN_WEB_APP_10-public-screen` from `main`, after ticket 9 is merged.
2. [ ] Welcome section (semantic tags, theme only).
3. [ ] "How it works" section with the explanation, in simple steps.
4. [ ] "Try it" section: the existing quote screen, unchanged.
5. [ ] "Go to customer section" button at the end, switching the panel.
6. [ ] Layout for narrow, medium and wide screens.
7. [ ] Unit tests for every task, 100% coverage.
8. [ ] e2e journey (Chrome only): read the page, get a quote, go to the customer section. Record in `qa.md`.
9. [ ] Update `README.md`, `npm run verify`, ask the user for the QA, deliver as a PR.

## Mocks

Existing quote handlers.

## Tests

Each acceptance criterion. The quote screen still works inside the panel.
