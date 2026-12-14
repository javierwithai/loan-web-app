# AFFIRM_WEB_APP_5: QA

Date: 2026-12-14
Environment: development, test
Data: mocked

## Automated gate

| Check | Result |
| --- | --- |
| lint | Pass |
| test:coverage (100%) | Pass: 105 tests, 100% |
| build | Pass |
| security (no findings) | Pass |
| sonar (nothing detected) | Pass: gate passed, 0 open issues, 0 hotspots |
| test:e2e | Pass: 273 (39 tests in 7 setups), 2.8 minutes |

## Manual checks

| Check | Result | Notes |
| --- | --- | --- |
| Real iPhone, iPad or Mac Safari | Not run | No app UI changed |

## Bugs

None in the app. During the first run, one test reached an unrelated local server on port 8080 with a read-only plan list request;
the end-to-end proxy now points at a closed port. Playwright's WebKit hides cookies on intercepted requests, so the
cookie test lets its request reach the network.
