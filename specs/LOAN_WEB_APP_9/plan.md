# LOAN_WEB_APP_9: plan

## Open questions

None. Answered (#10): the role buttons are the navigation among panels. Active role is local state; no URLs.

## Approach

Replaces the tab shell in `src/app/App.tsx`. The active role is local state in the shell. Each role is a panel component; the quote screen and the plans page are placed as they are until tickets 10 and 11.

## Tasks

1. [x] Ticket branch `LOAN_WEB_APP_9-skeleton` from `main`.
2. [x] Shell header: "<role> panel" and the three role buttons, the active one with `aria-current`.
3. [x] Active-role state. (The way for a panel to ask the shell to switch is added in ticket 10, which needs it.)
4. [x] Panels: public (existing `QuotePage`), customer (empty placeholder), operator (existing `PaymentPlansPage`).
5. [x] Remove the `Tabs` usage; delete `Tabs` if nothing else uses it.
6. [x] Styles in a CSS Module and theme variables only.
7. [x] Unit tests for every task, 100% coverage; update the `App` tests.
8. [x] Update the e2e journeys that used the tabs (Chrome only) and record them in `qa.md`.
9. [x] Update `README.md` if it describes the screens.
10. [x] `npm run verify`, ask the user for the QA, deliver as a PR against `main`.

## Mocks

None new.

## Tests

Each role button shows its panel and marks itself active. Keyboard use.
