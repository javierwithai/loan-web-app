# LOAN_WEB_APP_11: QA

Date: 2026-12-21
Environment: local, Chrome 1366×768 (Playwright)
Data: mocked

## Automated gate

| Check | Result |
| --- | --- |
| lint | pass |
| test:coverage (100%) | pass: 223 tests, 100% lines, branches, functions, statements |
| build | pass |
| security (no findings) | pass |
| sonar (nothing detected) | pass: gate passed, 0 issues, 0 hotspots |
| test:e2e Chrome only (`test:e2e:chrome`) | pass: 68 tests |
| test:e2e in every setup | pass: 470 tests, 2026-12-21 |

## Manual checks

| Check | Result | Notes |
| --- | --- | --- |
| Only the table, with "New plan" in the "Plans" row, at the right corner (moved after user review) | pass (e2e, screenshot) | |
| Popup: create, every error, double submit, network failure | pass (unit and e2e) | |
| Escape, Close, focus return, values kept on reopen | pass (e2e) | |
| Layout at 1366 and 390 wide | pass (screenshots) | |
| Visual check at phone, tablet and desktop widths | not run | not reported on its own; the user said everything is ready |
| Safari on a real iPhone or Mac | not run | for the user |

## Bugs

None found.
