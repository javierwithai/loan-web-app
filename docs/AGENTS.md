# AGENTS.md

Guidance for agents and developers working on `affirm-web-app`, a React 19 + TypeScript + Vite frontend.

## How we work

The user provides a backend spec for a feature, and we implement the frontend for it. All work is done through tickets: one directory per ticket in `specs/`, named `AFFIRM_WEB_APP_<number>`.

## Non-negotiable rules

1. No feature work without a ticket directory.
2. The backend spec is the source of truth for the API contract. Never invent endpoints, fields, status codes or error shapes. If something is missing or ambiguous, ask.
3. Every change ships with unit tests. Unit tests use mocks and never call a real backend.
4. Configuration that differs between environments comes from environment variables, never from hardcoded values.
5. Never commit secrets. Every `VITE_` variable is visible to anyone who opens the app.
6. A ticket is done only when it meets the Definition of Done in the QA guide.
7. Report results honestly: say what was run, what failed and what was skipped.

## Guides

Read all of these; each one is part of these instructions.

- Ticket workflow: @tickets.md
- React best practices: @react-best-practices.md
- Unit testing: @testing.md
- QA: @qa.md
- Environments: @environments.md

## Commands

Available now:

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Type-check and build for production |
| `npm run lint` | Lint with Oxlint |
| `npm run preview` | Serve the production build locally |

The testing and environment guides describe more scripts that are **not set up yet**. Update this table when they are added.
