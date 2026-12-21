# LOAN_WEB_APP_9: QA

Date: 2026-12-21
Environment: local, Chrome 1366×768 (Playwright)
Data: mocked

## Automated gate

| Check | Result |
| --- | --- |
| lint | pass |
| test:coverage (100%) | pass: 211 tests, 100% |
| build | pass |
| security (no findings) | pass |
| sonar (nothing detected) | pass: gate passed, 0 issues, 0 hotspots |
| test:e2e Chrome only (`test:e2e:chrome`) | pass: 64 tests |
| test:e2e in every setup | pass: 442 tests, 2026-12-21 |

## Manual checks

| Check | Result | Notes |
| --- | --- | --- |
| Role buttons switch panels, active one marked | pass (unit and e2e) | |
| Keyboard switching and typed text kept | pass (e2e) | |
| Visual check at phone, tablet and desktop widths | not run | the user does the device QA at the end of the panels work |
| Safari on a real iPhone or Mac | not run | for the user |
| Console errors or warnings | not run by hand | e2e fails on uncaught page errors |

## Bugs
