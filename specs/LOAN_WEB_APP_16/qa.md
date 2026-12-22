# LOAN_WEB_APP_16: QA

Date: 2026-12-22
Environment: local. Unit tests in jsdom; end to end in Chrome, Edge, Safari on Mac, Android phone, iPhone, iPad portrait and landscape (Playwright; Safari, iPhone and iPad run on WebKit with device settings, not real devices)
Data: mocked

## Automated gate (`npm run verify:close`, last run 2026-12-22)

| Check | Result |
| --- | --- |
| lint | pass |
| test:coverage (100%) | pass: 41 files, 337 tests, 100% lines, branches, functions and statements |
| build | pass |
| security (no findings) | pass: `npm audit` 0 vulnerabilities, Semgrep 0 findings, Gitleaks no leaks |
| sonar (nothing detected) | pass: quality gate passed, 0 open issues, 0 hotspots |
| test:e2e in every setup | pass: 732 tests |

## Manual checks

| Check | Result | Notes |
| --- | --- | --- |
| Selector, popup, switching customers, no jump when scrolled | checked by the user | Also looked at in screenshots with mocks |
| Safari on a real iPhone or Mac | not run | |

## Bugs

Found while running the gate, all fixed:

- Sonar: two promises in `useCustomerData` were not marked as ignored. Fixed with `void`.
- End to end, in the WebKit setups: a test of mine reopened a popup that was still fading out, so Safari had no focus to give back. The test now waits for the first popup to be gone. The app did not change.
- In one run, 28 tests failed on Safari on Mac (timeouts on a click, in specs not touched by this ticket). They passed when run again, alone and in the full run. Cause not found; it looked like a one-off stall of the WebKit browser.
- One unit test ("says so when there are no loans") failed once under load and passed in every other run. Cause not found.
