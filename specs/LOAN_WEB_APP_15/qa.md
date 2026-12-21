# LOAN_WEB_APP_15: QA

Date: 2026-12-21
Environment: local, every setup
Data: mocked

## Automated gate

| Check | Result |
| --- | --- |
| lint | pass |
| typecheck | pass |
| test:coverage (100%) | pass |
| test:e2e:chrome | pass, 99 of 99 |
| build | pass |
| security (no findings) | pass |
| sonar (nothing detected) | pass |
| test:e2e (when closing) | pass, 690 of 690 |

## Manual checks

| Check | Result | Notes |
| --- | --- | --- |
| Look and movement of the popup | not recorded | The user checks it |

## Bugs

None open. The first run found a test helper that mistook the fading popup for the "New plan" form, a centring test that measured during the fade-in, and two uncovered branches in turn. The first `verify:close` found that Safari, iPhone and iPad did not return the focus to "Retire" (8 failures). All fixed.
