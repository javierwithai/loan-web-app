# AFFIRM_WEB_APP_1: plan

## Open questions

- QA, staging and production backend URLs (placeholders for now).
- Sonar token: resolved, `SONAR_TOKEN` in the user shell profile.

## Approach

- Vite modes for environments; typed validation in `src/config/env.ts`.
- Replace the Vite demo screen with a minimal app shell in `src/app/`.
- `scripts/sonar.mjs` runs the scanner and fails on any open issue or hotspot.
- `npm run verify` as the single completion check.

## Mocks

MSW: `src/mocks/server.ts` for tests, `src/mocks/browser.ts` for the dev server. No handlers until a backend spec exists.

## Tests

Environment parsing, mock startup, mock server behavior, app shell and entry point.
