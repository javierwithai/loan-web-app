# AFFIRM_WEB_APP_2: plan

## Open questions

None.

## Approach

- Semgrep and Gitleaks from official Docker images, pinned by digest; no local install.
- Local Semgrep rules for unsafe HTML in typed TSX props and direct DOM writes, which the registry rulesets missed.
- Override `node-forge` (dependency of `@sonar/scan`) to `^1.4.4`, the first version that fixes CVE-2026-140099.

## Follow-up

- `node-forge` 1.4.5 (released 2026-12-14) adds further security fixes in certificate verification. npm's 3-day `min-release-age` allows it from 2026-12-17: run `npm update node-forge`. `@sonar/scan` only uses the library to read certificate stores.
- Remove the override once `@sonar/scan` depends on a fixed version.

## Mocks

None.

## Tests

No app code changes. Scanners are checked against planted problems in a throwaway copy.
