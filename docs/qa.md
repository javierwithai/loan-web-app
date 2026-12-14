# QA

## Automated gate

All must pass before a ticket is `Done`:

1. `npm run lint`
2. `npm run build` (includes the type check)
3. `npm run test` (once set up, see the testing guide)

## Manual checks

Run the app and verify, using mocks or the QA environment:

- [ ] Each acceptance criterion
- [ ] Loading, empty, error and success states
- [ ] Invalid input, double submit and slow network
- [ ] Keyboard-only navigation and visible focus
- [ ] Mobile, tablet and desktop widths
- [ ] Latest Chrome, Safari and Firefox
- [ ] No console errors or warnings
- [ ] No regression in related features

## End-to-end tests

For critical user journeys, propose Playwright tests in the ticket plan. It is not installed yet.

## Recording results

In the ticket's `qa.md`, record the date, environment, whether data was mocked or real, and pass, fail or not run for each check. Never mark an unexecuted check as passed.

## Bugs

Record steps to reproduce, expected result, actual result, environment and severity.

## Definition of Done

- [ ] Acceptance criteria met
- [ ] Unit tests with mocks written and passing
- [ ] Automated gate passes
- [ ] QA results recorded
- [ ] Docs and `.env.example` updated if affected
