# AFFIRM_WEB_APP_1: Testing, environments and Sonar setup

Status: Done
Created: 2026-12-14

## Backend spec

None. This is a project setup ticket.

## Acceptance criteria

- [x] Unit testing with mocks (Vitest, React Testing Library, MSW)
- [x] Coverage enforced at 100% for lines and branches
- [x] Development, test, QA, staging and production environments
- [x] Mocks cannot be used in staging or production
- [x] Sonar analysis runs and detects nothing
- [x] Sonar rules reviewed; only applicable ones kept (built-in "Sonar way" profiles for TS, JS, CSS and HTML; no exclusions needed)

## Out of scope

Real backend URLs, API client, routing, Playwright, CI.

## Changes
