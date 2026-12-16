# LOAN_WEB_APP_8: QA

Date: 2026-12-16 (automated gate on commit 3c6e1b9)
Environment: local, Node, Playwright setups of the QA guide (Firefox not tested)
Data: mocked

## Automated gate

| Check | Result |
| --- | --- |
| lint | pass |
| test:coverage (100%) | pass (210 tests) |
| build | pass |
| security (no findings) | pass, after replacing a non-literal `RegExp` in the tests that Semgrep flagged |
| sonar (nothing detected) | pass, 0 issues, 0 hotspots, quality gate passed (one issue on the tab list was fixed first) |
| test:e2e (when closing) | pass in the 7 setups: 442 passed, 6 skipped (two plans-table tests skipped on narrow screens; afterwards they were tagged `@wide` and the three narrow setups no longer run them, so no test is skipped now). Run 2026-12-16 on commit 3c6e1b9, after the user's go-ahead |

## Manual checks

| Check | Result | Notes |
| --- | --- | --- |
| Each acceptance criterion | covered by unit and e2e tests | the user tried the screen in a browser during the session and asked for the changes recorded in `spec.md` |
| Loading, empty, error, success states | covered by tests | |
| Invalid input, double submit, slow network | covered by tests | the Select buttons ignore clicks while a quote is calculated |
| Keyboard-only navigation and visible focus | tab keys covered by tests | focus look not checked by eye |
| Visual check at phone, tablet, desktop | done by the user | said "it's done" on 2026-12-16; widths not listed |
| Safari on a real iPhone or Mac | not run | |
| No console errors or warnings | not run | |
| Real backend | not run | only mocks; the mock does not calculate |

## Bugs

None found.
