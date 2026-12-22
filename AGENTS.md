# AGENTS.md

Guidance for agents and developers working on `loan-web-app`, a React 19 + TypeScript + Vite frontend.

## How we work

The user provides a backend spec for a feature, and we implement the frontend for it. All work is done through tickets: one directory per ticket in `specs/`, named `LOAN_WEB_APP_<number>`.

## Golden rule: no business rules in the frontend

**We never, ever put a business rule in the frontend.** That includes validation that is business logic. The backend is the only place for it.

- **The frontend validates nothing.** Not even that a field is filled in. It converts what the user typed into the API's units where that is possible (dollars to cents, percent to basis points), sends anything else exactly as typed, leaves out what is empty, and shows the backend's sentences as they are.
- Ranges, limits, formats and lengths, required fields, comparisons between fields, uniqueness, permissions and calculations belong to the backend.
- Never reword or rebuild a backend sentence. Show its `message`, or `detail` for a whole error, and decide by `code` only for whole errors that need a reaction, never for a field error.
- **If the backend cannot provide the validation, the message or the data needed to do this properly, stop and tell the user.** Do not build a workaround in the frontend.

## Non-negotiable rules

1. No feature work without a ticket directory.
2. The backend spec is the source of truth for the API contract. Never invent endpoints, fields, status codes or error shapes. If something is missing or ambiguous, ask.
3. Every change ships with unit tests. Unit tests use mocks and never call a real backend.
4. Configuration that differs between environments comes from environment variables, never from hardcoded values.
5. Never commit secrets. Every `VITE_` variable is visible to anyone who opens the app.
6. Report results honestly: say what was run, what failed and what was skipped.
7. Keep `README.md` current. Whenever something new is added to the app (a feature, command, variable, requirement or setup step), update it in the same ticket.

## Check first, test later

When the user asks for something, build it, then stop so they can check it. **Run no tests until the user says to**: not unit tests, end-to-end tests, `verify` or `verify:close`. Do not ask to run them before the user has checked the work.

## A task is not completed until

1. All unit tests pass.
2. Coverage is 100% for lines and branches (functions and statements too).
3. Sonar detects nothing: zero open issues, zero hotspots to review, quality gate passed.
4. The security checks have no findings: `npm audit`, Semgrep and Gitleaks.

End-to-end tests run in two steps. When the user has checked the work and says to run tests, run them in Chrome only (`npm run test:e2e:chrome`). Run them in every setup (`npm run verify:close`) only when the user says everything is ready. Never mark a ticket `Done`, and never merge it into `main`, before they have passed in every setup. Work is delivered as a pull request against `main` from the ticket's branch; the user merges it, then `main` is checked out and pulled.

`npm run verify` checks all four, plus lint and build. If any part cannot be run, the task is not completed: say so and mark the ticket `Blocked`. The full Definition of Done is in the QA guide.

## Commits and pull requests

- Work is delivered from the ticket's branch as a pull request against `main`; the user merges it.
- Never put a `Claude-Session` line or any session link in a commit message or a pull request description.
- Never put a `Co-Authored-By` line in a commit message.
- Never add anything about Claude authorship to a pull request or a commit message, such as a "Generated with Claude Code" line.

## Messages to the developer

- When a message asks the developer to make a choice, the paragraph that explains the context and asks the question starts with ‼️, so that it stands out among the rest of the text.
- In messages to the developer, every other paragraph starts with a square, so that what is new stands out:
  - 🟩 new information: something the developer has not seen or decided yet.
  - ⬜ no new information: a summary, or something the developer already knows.

## Open questions

Unanswered questions live in [OPEN_QUESTIONS.md](OPEN_QUESTIONS.md). Check it before planning a ticket, add new ones there, and record answers in it.

## Guides

Read all of these, from the `docs/` folder; each one is part of these instructions. Claude Code loads them through the `@` imports; any other agent must open the files.

- Ticket workflow: `docs/tickets.md` (@docs/tickets.md)
- React best practices: `docs/react-best-practices.md` (@docs/react-best-practices.md)
- Styling: `docs/styling.md` (@docs/styling.md)
- Unit testing: `docs/testing.md` (@docs/testing.md)
- QA: `docs/qa.md` (@docs/qa.md)
- Environments: `docs/environments.md` (@docs/environments.md)
- Sonar: `docs/sonar.md` (@docs/sonar.md)
- Security: `docs/security.md` (@docs/security.md)

## Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run test` / `test:watch` | Run unit tests |
| `npm run test:coverage` | Run unit tests and enforce 100% coverage |
| `npm run lint` | Lint with Oxlint |
| `npm run typecheck` | Type-check |
| `npm run build` / `build:qa` / `build:staging` | Build for production, QA or staging |
| `npm run preview` | Serve the last build locally |
| `npm run security` | Run `npm audit`, Semgrep and Gitleaks (needs Docker) |
| `npm run test:e2e:chrome` | Run the Playwright journeys in Chrome only: when the user says to run tests |
| `npm run test:e2e` | Run the Playwright journeys against mocks in every setup |
| `npm run verify:close` | `verify` plus end-to-end tests in every setup: run only when the user says everything is ready |
| `npm run sonar` | Run the Sonar analysis (needs `SONAR_TOKEN`) |
| `npm run verify` | Lint, coverage, build, security and Sonar: run before closing any task, when the user says to |
