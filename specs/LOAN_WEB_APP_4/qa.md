# LOAN_WEB_APP_4: QA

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
| sonar (nothing detected) | Pass |

## Manual checks

| Check | Result | Notes |
| --- | --- | --- |
| Main flows after restyling | Pass | Headless Chrome, scripted |
| Widths 320, 390, 768, 960, 961, 1024, 1280px | Pass | Rows stack into cards up to 960px; no sideways scrolling; Retire always visible |
| Color contrast (WCAG AA) | Pass | Calculated for the theme's color pairs |
| Style rules reject planted violations | Pass | Inline style and raw color |
| Keyboard, Safari, Firefox | Not run | |

## Bugs

Reported by the user: column headers and values did not line up. Fixed by centering them; retested with `verify:close`
(lint, unit tests, build, security, Sonar and end-to-end tests all pass).

## Manual QA by the user (2026-12-15)

The user reviewed the styling, approved it and told us to close the ticket. The "Not run" rows above are unchanged.
