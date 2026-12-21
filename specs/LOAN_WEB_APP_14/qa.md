# LOAN_WEB_APP_14: QA

Date: 2026-12-21
Environment: local
Data: mocked

## Automated gate

| Check | Result |
| --- | --- |
| lint | Pass |
| test:coverage (100%) | Pass (300 tests) |
| build | Pass |
| security (no findings) | Pass |
| sonar (nothing detected) | Pass |
| test:e2e:chrome | Pass (99 tests) |
| test:e2e (when closing) | Pass (687 tests, every setup, `verify:close`) |

## Manual checks

| Check | Result | Notes |
| --- | --- | --- |
| Look at 360, 768 and 1366px | Pass | Chrome screenshots. 1366 taken before the last change, which only affects narrow screens |
| Keyboard-only navigation and visible focus | Not run | Opening and closing by keyboard is covered end to end |
| Opening and closing animation | Not run | Left to the user, who reported everything ready |
| Safari on a real iPhone or Mac | Not run | Left to the user, who reported everything ready |

## Bugs
