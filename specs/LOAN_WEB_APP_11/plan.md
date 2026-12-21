# LOAN_WEB_APP_11: plan

## Open questions

None. The operator is user id 1, from the existing config value `VITE_DEV_OPERATOR_ID` (already in `.env.development`). The server has it (#11).

## Approach

The operator panel shows the plans table. The current create form moves into a popup. A new shared `Modal` (`src/shared/components/Modal/`) is the popup, and ticket 13 reuses it. Depends on ticket 9.

## Tasks

1. [ ] Ticket branch `LOAN_WEB_APP_11-operator-screen` from `main`, after ticket 9 is merged.
2. [ ] Shared `Modal`: accessible dialog (focus moves in and returns, Escape and a close button close it), its own CSS Module.
3. [ ] Split `PaymentPlansPage`: the table (with its filter and retire action) stays; the form leaves the page.
4. [ ] "New plan" button at the top right of the table.
5. [ ] The button opens the `Modal` with the current `CreatePlanForm`.
6. [ ] On success the popup closes and the table refreshes. On error it stays open with the backend's messages as sent.
7. [ ] Styles with theme variables only; the button's place is layout, in the feature's CSS Module.
8. [ ] Unit tests for every task, 100% coverage: Modal (open, close by button, Escape, focus return), create success, every error response.
9. [ ] Update the e2e journeys for plans to go through the popup (Chrome only). Record in `qa.md`.
10. [ ] Update `README.md`, `npm run verify`, ask the user for the QA, deliver as a PR.

## Mocks

Existing plan handlers.

## Tests

Each acceptance criterion and every error response of the create endpoint.
