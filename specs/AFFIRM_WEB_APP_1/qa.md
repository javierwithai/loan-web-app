# AFFIRM_WEB_APP_1: QA

Date: 2026-12-14
Environment: development, test
Data: mocked (no backend)

## Automated gate

| Check | Result |
| --- | --- |
| lint | Pass |
| test:coverage (100%) | Pass: 15 tests; lines, branches, functions, statements 100% |
| build (production, QA, staging) | Pass |
| sonar (nothing detected) | Pass: gate passed, 0 open issues, 0 hotspots |

## Manual checks

| Check | Result | Notes |
| --- | --- | --- |
| App renders with mocking enabled | Pass | Headless Chrome, dev server |
| No console errors | Pass | Same run |
| Mock worker absent from staging and production builds | Pass | Checked `dist/` |
| Keyboard, responsive widths, Safari, Firefox | Not run | Placeholder screen only |

## Bugs

Fixed: Sonar `javascript:S4036` in `scripts/sonar.mjs` (scanner was launched by relative command; now run with the current Node binary).

`npm audit` reports 2 low-severity findings in `node-forge`, a dependency of the `@sonar/scan` dev tool; not shipped in the app.
