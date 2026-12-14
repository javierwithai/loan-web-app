# QA

## Automated gate

All must pass before a ticket is `Done`. `npm run verify` runs them in order:

1. `npm run lint`
2. `npm run test:coverage` (100%)
3. `npm run build` (includes the type check)
4. `npm run security` (no findings)
5. `npm run sonar` (nothing detected)

## Manual checks

Run the app and verify, using mocks or the QA environment:

- [ ] Each acceptance criterion
- [ ] Loading, empty, error and success states
- [ ] Invalid input, double submit and slow network
- [ ] Keyboard-only navigation and visible focus
- [ ] Visual check at phone, tablet and desktop widths
- [ ] Safari on a real iPhone or Mac, when the change is visual or touches input
- [ ] No console errors or warnings
- [ ] No regression in related features

## End-to-end tests

Playwright tests in `e2e/` run **when closing a ticket**: `npm run verify:close` (`verify`, then `test:e2e`).

- Every user journey of a feature, with every error case. A ticket that adds or changes a journey updates these tests.
- Against mocks only: each test serves the API from `src/mocks/handlers/` and forces errors with `page.route`. Nothing reaches a real backend.
- Setups: Chrome (1366×768), Edge (1920×1080), Safari on Mac (1440×900), Android phone (360×800), iPhone (390×844), iPad portrait (768×1024) and landscape (1024×768). Firefox is not tested.
- Safari, iPhone and iPad run on Playwright's WebKit with device settings. They are not real devices.
- First time on a machine: `npx playwright install chromium webkit`; Microsoft Edge must be installed.

## What stays manual

Visual judgment, keyboard-only navigation, and an occasional check on a real iPhone and Mac.

## Recording results

In the ticket's `qa.md`, record the date, environment, whether data was mocked or real, and pass, fail or not run for each check. Never mark an unexecuted check as passed.

## Bugs

Record steps to reproduce, expected result, actual result, environment and severity.

## Definition of Done

- [ ] Acceptance criteria met
- [ ] Unit tests with mocks written and passing
- [ ] 100% line and branch coverage
- [ ] Sonar detects nothing
- [ ] Security checks have no findings
- [ ] End-to-end tests pass in every setup
- [ ] Automated gate passes
- [ ] QA results recorded
- [ ] `README.md` updated if something new was added
- [ ] Docs and `.env.example` updated if affected
