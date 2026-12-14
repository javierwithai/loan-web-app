# Security checks

Sonar Community Edition has no taint analysis, so these run alongside it. A task is not completed while any of them reports a finding.

| Script | Tool | Checks |
| --- | --- | --- |
| `npm run security:audit` | `npm audit` | Known vulnerabilities in all dependencies, any severity |
| `npm run security:sast` | Semgrep Community Edition | Unsafe code, using registry rulesets and `security/semgrep-rules.yml` |
| `npm run security:secrets` | Gitleaks | Secrets in git history and in current files |

`npm run security` runs all three and stops at the first failure.

## Requirements

Docker must be running. The images are pinned by version and digest in `package.json`; update both together, in a ticket. Semgrep downloads its registry rules, so it needs network access. Metrics are off. Gitleaks runs without network.

## Handling findings

- Fix the cause. For a leaked secret, revoke and rotate it first: deleting it from the code does not remove it from git history.
- Do not add ignores (`nosemgrep`, `gitleaks:allow`, allowlists, audit exceptions) without the user's approval and a written reason.
- Do not bypass npm's `min-release-age` to install a fix early. Mark the ticket `Blocked` and say when the release becomes installable.

## Limits

These tools do not prove the app is secure. Semgrep Community Edition has limited cross-file analysis and skips test directories by default. Nothing here tests a running app; consider OWASP ZAP and a Content Security Policy once there is a deployed environment.
