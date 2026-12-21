# LOAN_WEB_APP_10: QA

Date: 2026-12-21
Environment: local, Chrome 1366×768 (Playwright)
Data: mocked

## Automated gate

| Check | Result |
| --- | --- |
| lint | pass |
| test:coverage (100%) | pass: 215 tests, 100% lines, branches, functions, statements |
| build | pass |
| security (no findings) | pass |
| sonar (nothing detected) | pass: gate passed, 0 issues, 0 hotspots |
| test:e2e Chrome only (`test:e2e:chrome`) | pass: 65 tests |
| test:e2e in every setup | not run: waits for the user's go-ahead |

## Manual checks

| Check | Result | Notes |
| --- | --- | --- |
| "Try it" band restyled and approved by the user | pass | |
| Welcome, how it works, try it, button, in that order | pass (unit and e2e) | placeholder copy |
| "Go to customer section" switches panel | pass (unit and e2e) | |
| Quote screen works inside the panel | pass (e2e) | |
| Visual check at phone, tablet and desktop widths | not run | for the user |
| Safari on a real iPhone or Mac | not run | for the user |

## Bugs
