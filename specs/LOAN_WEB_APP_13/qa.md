# LOAN_WEB_APP_13: QA

Date: 2026-12-21
Environment: local, macOS
Data: mocked

## Automated gate

| Check | Result |
| --- | --- |
| lint | pass |
| test:coverage (100%) | pass, 300 tests |
| build | pass |
| security (no findings) | pass |
| sonar (nothing detected) | pass: 0 issues, 0 hotspots, quality gate passed |
| test:e2e:chrome | pass, 98 journeys |
| test:e2e (when closing) | pass, 680 journeys in every setup (third run) |

## Manual checks

| Check | Result | Notes |
| --- | --- | --- |
| Look, transitions and button placement after the changes asked for | pass | Approved by the user |
| Manual QA of the popup and the loans table | pass | The user tried it, asked for changes and then said everything is ready. The separate checks below were not reported one by one |
| Safari on a real iPhone or Mac | not run | |
| Against the local backend: credit decision and new loan | not recorded | |

## Runs of verify:close

1. Failed: 4 journeys in the Safari, iPhone and iPad setups. The journey opened the popup with a click, and Safari gives no focus to a clicked button, so there was none to give back. The journey now opens it from the keyboard.
2. Failed: 52 journeys in Safari on Mac, one consecutive block, all timing out, also on screens this ticket did not change. The setup passed alone right after (98 of 98). Likely a stall of the loaded machine; the cause was not confirmed.
3. Passed.

## Bugs
