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

Playwright tests in `e2e/` run in two steps:

1. **In Chrome only:** `npm run test:e2e:chrome`. When the work is ready, **ask the user to check it** and run no tests. Run this only when they say to run tests, and record the result. Do not run the other setups yet.
2. **When the user says everything is ready, in every setup:** `npm run verify:close` (`verify`, then `test:e2e`). Only the user starts this step.

A ticket is never `Done`, and never merged into `main`, until `verify:close` has passed in every setup. Chrome alone is not enough.

- Every user journey of a feature, with every error case. A ticket that adds or changes a journey updates these tests.
- Against mocks only: each test serves the API from `src/mocks/handlers/` and forces errors with `page.route`. Nothing reaches a real backend.
- Setups: Chrome (1366×768), Edge (1920×1080), Safari on Mac (1440×900), Android phone (360×800), iPhone (390×844), iPad portrait (768×1024) and landscape (1024×768). Firefox is not tested.
- A test that only makes sense on wide screens (the table layout; narrow screens show cards) is tagged `{ tag: '@wide' }`. `playwright.config.ts` does not run it in the three setups of 960px or less. Do not use `test.skip` for this: skipped tests only add noise.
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
- [ ] End-to-end tests pass in every setup (after the user's go-ahead)
- [ ] Automated gate passes
- [ ] QA results recorded
- [ ] `README.md` updated if something new was added
- [ ] Docs and `.env.example` updated if affected
