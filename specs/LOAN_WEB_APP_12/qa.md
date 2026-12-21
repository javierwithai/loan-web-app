# LOAN_WEB_APP_12: QA

Date: 2026-12-21
Environment: local, Chrome (Playwright)
Data: mocked. The real backend was only read: the OpenAPI, user 1000 (no loans) and the error answers.

## Automated gate

| Check | Result |
| --- | --- |
| lint | pass |
| test:coverage (100%) | pass: 249 tests |
| build | pass |
| security (no findings) | pass |
| sonar (nothing detected) | pass: gate passed, 0 issues, 0 hotspots |
| test:e2e Chrome only (`test:e2e:chrome`) | pass: 78 tests |
| test:e2e in every setup (`verify:close`) | pass: 540 tests, 2026-12-21 |

## Manual checks

| Check | Result | Notes |
| --- | --- | --- |
| Welcome, information, loans and installments at 1366 and 390 wide | pass (screenshots, mocks) | |
| User QA | pass | the user asked for the "Details" column, then said everything is ready |
| Keyboard: open and close installments | pass (e2e) | |
| The screen against the real backend in a browser | not run | |
| Safari on a real iPhone or Mac | not run | for the user |

## Bugs

Fixed during the work: on narrow screens each closed loan showed an empty card for its hidden installments row (low). The row now exists only while open.
