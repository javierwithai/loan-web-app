# LOAN_WEB_APP_8: plan

## Open questions

Answered by the user on 2026-12-15:

1. Plan: a drop-down filled from the existing plans list (active plans).
2. When the user types an amount, the plans are requested again with that amount, and the backend returns only the valid ones.
3. `AMOUNT_NOT_ALLOWED_FOR_PLAN`: show `detail`, ignore `params`.
4. Start date: optional, picked with a date input.
5. Tabs in local state, no router.

## Approach

First design (a plan drop-down in the form) was replaced on 2026-12-15, see "Changes" in `spec.md`.

- `src/features/quotes/`: `api/` (types mirror the spec, `getQuote`), `hooks/` (`useQuote`, `usePlanOptions`),
  `components/` (`QuotePage`, `OptionsForm`, `PlanOptions`, `QuotePanel`, `QuoteResult`), `index.ts`.
- `OptionsForm`: purchase amount and optional start date side by side, and "See options". The amount goes in cents, or as
  typed if it cannot be converted; empty fields are left out. Nothing else is checked.
- `usePlanOptions` asks the existing `GET /v1/payment-plans?amount=` (active plans, no new endpoint) through the
  `payment-plans` feature's `index.ts`. The backend returns the valid plans for the amount, or all of them when there is
  no amount. The backend's sentences about the amount go next to that field; any other sentence is shown for the form.
- `PlanOptions`: a notice and a grid of `OptionCard`s: name (a heading, apart), "<n> installments · <frequency>",
  "Interest rate: <apr>", "from <min> up to <max>", and a "Select" button (accessible name "Select <name>").
- Selecting asks `GET /v1/quotes` with what the options were asked for (not what the form says now), as a public call.
- `QuotePanel` shows calculating, the error (the backend's `explanation`) or `QuoteResult`. It is made again for every
  selection and scrolls itself to the top of the page when it appears. New options hide the old quote.
- New shared pieces: `OptionCard`, `Message` tone `info`, `Tabs`, a `ref` for `Card`, `useLatestRequest` (a request that
  replaces the one still running) and `format.ts` (moved from `payment-plans`).
- Formatting only (cents to currency, `yyyy-mm-dd` to a readable date, basis points to percent); no calculation.

## Mocks

- `src/mocks/handlers/quotes.ts` and fixtures typed with the app types: the spec's example (with notice), a quote without
  notice, 400 with all three fields, 404, and the three 422.

## Tests

- Unit: API function, form (conversion, empty fields left out), every state, every error response, notices, table,
  tabs (click and keyboard), plan drop-down states.
- E2E: the quote journey with every error case, in every setup.
