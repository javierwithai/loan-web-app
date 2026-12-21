# LOAN_WEB_APP_12: plan

## Open questions

- Customer id 1000 is a config value, but the gateway sets `Requesting-User-Id` in QA, staging and production. Meanwhile the config value is for development and test only, like `VITE_DEV_OPERATOR_ID`, and in the other environments it is a placeholder to be settled when the real customer id source is known.
- "The rest of the info": every field of `UserResponse` except `id`, with the values formatted (cents to dollars, dates). Meanwhile: yes.

Decided: the customer is user id 1000, from the config value `VITE_CUSTOMER_USER_ID`, read at startup in `src/config/env.ts`; the server creates that user (#11). Installment state texts are written by the app: `PAID` as "Paid", `NOT_PAID` as "Not paid", `null` as nothing (#12).

## Approach

New feature `src/features/customer/` with `api/`, `components/`, `hooks/`, `index.ts`. Reuses `Card`, `DataTable`, `StatusBadge`, `Message` and `useLatestRequest`. Types mirror the OpenAPI exactly. Depends on ticket 9.

## Tasks

1. [ ] Ticket branch `LOAN_WEB_APP_12-customer-screen` from `main`, after ticket 9 is merged.
2. [ ] Add `VITE_CUSTOMER_USER_ID=1000` to `src/config/env.ts` (fails fast if missing), `.env`, `.env.example` and `docs/environments.md`. Customer requests use it in the path and send it as `Requesting-User-Id` (development and test, as the operator id does today).
3. [ ] API types and request functions: user and loans.
4. [ ] MSW handlers and fixtures from the spec, typed with the app types.
5. [ ] Welcome with the customer's name and the rest of the info.
6. [ ] Loan list: table with data labels for narrow screens, info only.
7. [ ] Installments of a loan on click (keyboard accessible, `aria-expanded`), each with its state text: "Paid", "Not paid", nothing for `null`. The texts live in one module.
8. [ ] Loading, empty (no loans), error and success states for each request; stale requests ignored.
9. [ ] Unit tests for every task and every error response (400, 403, 404), 100% coverage.
10. [ ] e2e journeys (Chrome only), errors forced with `page.route`. Record in `qa.md`.
11. [ ] Update `README.md`, `npm run verify`, ask the user for the QA, deliver as a PR.

## Mocks

`GET /v1/users/{userId}` and `GET /v1/users/{userId}/loans`: with loans, with none, with each installment state, and the errors.

## Tests

Each acceptance criterion. Expand and collapse installments. Every backend error shown as sent.
