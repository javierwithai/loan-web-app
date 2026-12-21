# LOAN_WEB_APP_13: plan

## Open questions

- The customer id (1000) comes from ticket 12.
Decided: the step 3 summary comes from the quote of the chosen plan (#17); no start date is sent, so the backend uses today (#18).

Decided: `merchantId` is 1, from the config value `VITE_DEFAULT_MERCHANT_ID` read at startup (#13); the server has it. In step 1 the credit decision is asked for the amount; a decline is shown in that step, with the reasons' `message` as sent, and the user cannot continue (#15).

## Approach

Inside `src/features/customer/`. Uses the `Modal` from ticket 11 and the plan options and quote components of the quotes feature through its `index.ts`. The step follows from the decision and the chosen quote, in `TakeLoan`. The amount is converted to cents and otherwise sent as typed. The `Idempotency-Key` is a random value made once for each loan asked for (amount and plan) and reused on retry; it is not a secret and not a business rule. Plans for the amount come from `GET /v1/payment-plans?amount=`, so nothing is filtered in the frontend.

## Tasks

1. [x] Ticket branch `LOAN_WEB_APP_13-take-loan-popup` from `main`, after tickets 11 and 12 are merged.
2. [x] Answer the open questions; update `spec.md` if the backend changes.
3. [x] `VITE_DEFAULT_MERCHANT_ID=1` in `src/config/env.ts`, `.env`, `.env.example` and `docs/environments.md`.
4. [x] API types and request functions: credit decision, plans for an amount, loan creation with `Idempotency-Key`.
5. [x] MSW handlers and fixtures, including each error response of the create endpoint.
6. [x] "Take a new loan" button in the customer panel, opening the `Modal`.
7. [x] Three-step indicator (done, current, pending) with a hook that holds the step and what was chosen.
8. [x] Step 1: amount field, dollars to cents, nothing validated in the frontend. Continuing asks the credit decision; if `DECLINED` (or an error) the reasons are shown here and the user stays; if `APPROVED` it goes to step 2.
9. [x] Step 2: the plans for the amount and the installments view shared with the quote screen. Choosing a plan shows its quote with the schedule, and "Continue" goes to step 3. Loading, empty and error states.
10. [x] Step 3: the summary and "I want it", disabled while sending. Success closes the popup and refreshes the loan list.
11. [x] Errors shown as sent, in the step where they happen, including `CREDIT_DECLINED` reasons and `OPERATION_ALREADY_PERFORMED`.
12. [x] Unit tests for every task and every response in the spec, 100% coverage.
13. [x] e2e journeys (Chrome only): the whole flow, going back, each error. Record in `qa.md`.
14. [x] Update `README.md`, `npm run verify`, ask the user for the QA, deliver as a PR.

## Mocks

Plans for an amount, credit decision, loan creation, and the errors 400, 403, 404, 409 and 422, from the spec.

## Tests

Each acceptance criterion. Step order, keyboard use, focus return on close, double submit, retry with the same key, every backend error shown as sent.
