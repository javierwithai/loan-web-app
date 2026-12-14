# AFFIRM_WEB_APP_5: plan

## Open questions

None.

## Approach

- `playwright.config.ts`: seven projects, against a development build served on port 5180.
- The in-browser mock worker is off; each test serves the API with `page.route`, using the same MSW handlers as the unit
  tests (now a factory, `createPaymentPlanHandlers`).
- Errors are forced per test with `page.route`.
- The build's proxy points at a closed port, so no test can reach a local backend.

## Mocks

Shared with the unit tests.

## Tests

`e2e/list.spec.ts`, `e2e/create.spec.ts`, `e2e/retire.spec.ts`.
