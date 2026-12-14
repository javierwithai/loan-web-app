# LOAN_WEB_APP_3: QA

Date: 2026-12-14
Environment: development, test
Data: mocked (the backend is not finished)

## Automated gate

| Check | Result |
| --- | --- |
| lint | Pass |
| test:coverage (100%) | Pass: 96 tests; lines, branches, functions, statements 100% |
| build | Pass |
| security (no findings) | Pass |
| sonar (nothing detected) | Pass: gate passed, 0 open issues, 0 hotspots |

## Manual checks

| Check | Result | Notes |
| --- | --- | --- |
| List, create, duplicate code, comparison, retire, show retired, amount filter | Pass | Headless Chrome, scripted |
| Desktop (1280px) and mobile (390px) widths | Pass | On mobile the table scrolls sideways |
| Console errors | Pass | Only the expected 409 request log |
| Tablet width | Not run | |
| Keyboard-only navigation | Not run | Focus on confirm and cancel is unit tested |
| Slow network in a browser | Not run | Double submit is unit tested |
| Safari and Firefox | Not run | |
| Real backend | Not run | Backend ticket in progress |

## Bugs

Low: after retiring a plan the list reloads and keyboard focus is not restored.

## Retest: header renamed to `Requesting-User-Id` (2026-12-14)

| Check | Result |
| --- | --- |
| verify (lint, coverage, build, security, sonar) | Pass: 105 tests, 100% coverage, 0 open issues |
| test:e2e | Pass: 281, 6 skipped by design, run with 2 workers |
| Real backend | Not run |
