# AFFIRM_WEB_APP_2: Security checks

Status: Done
Created: 2026-12-14

## Backend spec

None. This is a project setup ticket.

## Acceptance criteria

- [x] `npm audit`, Semgrep and Gitleaks run through `npm run security`, included in `npm run verify`
- [x] Semgrep and Gitleaks shown to detect planted problems
- [x] "No security findings" added to the completion rules
- [x] All security checks pass

## Out of scope

OWASP ZAP, Content Security Policy, CI, dependency update bots.

## Changes
