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

## Bug: leftover mock worker (2026-12-14)

Steps: use the app with mocks, then turn them off. Expected: requests reach the backend directly. Actual: the old worker
stayed, and the console showed a failed `FetchEvent`. Environment: development. Severity: low. Fixed: with mocks off,
the app unregisters the mock worker.

## Real backend (2026-12-14, local)

| Check | Result |
| --- | --- |
| List, show retired, amount filter from the app | Pass, database empty |
| Error answers: 400 header and values, 403, 404 (direct requests that change nothing) | Pass |
| Create and retire a real plan | Not run: it would add permanent data |
| Duplicate code and already retired on the real backend | Not run |
| verify:close after the fix | Pass: 106 tests, 100% coverage, 281 end-to-end, 6 skipped by design |

## Backend error sentences (2026-12-15)

Wording taken from the backend's source (`ViolationMessages`, `ApiExceptionHandler`) because the backend was not
running. Not yet checked against the running backend.

| Check | Result |
| --- | --- |
| Unit tests: every kind of error where the UI shows one (`backendErrors.test.tsx`) | Pass |
| Gap found and fixed: the Frequency field did not show backend errors | Fixed |
| verify:close (133 unit tests, 100% coverage, Sonar and security clean, 281 end-to-end runs, 6 skipped by design) | Pass |

## No checks in the form (2026-12-15)

verify:close: 137 unit tests, 100% coverage, Sonar and security clean, 281 end-to-end runs (6 skipped by design). Pass.

## Manual QA by the user (2026-12-15)

The user did the manual QA and told us to close the ticket. Which checks it covered and what it found were not
given to us, so they are not recorded here, and the "Not run" rows above are unchanged.
