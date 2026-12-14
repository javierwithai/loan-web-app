# AFFIRM_WEB_APP_2: QA

Date: 2026-12-14
Environment: development
Data: mocked (no backend)

## Automated gate

| Check | Result |
| --- | --- |
| lint | Pass |
| test:coverage (100%) | Pass: 15 tests, 100% |
| build | Pass |
| security: audit | Pass: 0 vulnerabilities (`node-forge` overridden to 1.4.4) |
| security: Semgrep | Pass: 0 findings |
| security: Gitleaks | Pass: no leaks in history or files |
| sonar (nothing detected) | Pass: gate passed, 0 open issues, 0 hotspots |

## Manual checks

| Check | Result | Notes |
| --- | --- | --- |
| Semgrep detects unsafe HTML, DOM writes and `eval` | Pass | Planted in a throwaway copy; sanitized HTML not flagged |
| Gitleaks detects a fake token in a current file | Pass | Planted in a throwaway copy |
| Gitleaks detects a secret in git history | Not run | |
| App UI checks | Not run | No app code changed |

## Bugs

Registry rulesets missed unsafe HTML in typed TSX props and `innerHTML` writes. Covered by `security/semgrep-rules.yml`.
