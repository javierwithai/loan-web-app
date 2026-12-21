# Ticket workflow

## Layout

```
specs/
  LOAN_WEB_APP_1/
    spec.md   # the backend spec, as received, plus acceptance criteria
    plan.md   # frontend implementation plan and open questions
    qa.md     # QA checklist and results
```

Templates are in `docs/templates/`.

## Numbering

Use the next free integer after the highest existing `LOAN_WEB_APP_<number>`, starting at 1. Never reuse or renumber tickets.

## Steps

0. **Start a new session.** One session per ticket keeps token use down. If the current session has already worked on another ticket, remind the user to start a new one and wait for their answer before doing anything on the new ticket. Before ending a session, make sure anything worth keeping is in the ticket, the docs or `OPEN_QUESTIONS.md`, because a new session does not see this conversation.
1. **Create the ticket.** Make the directory and save the backend spec in `spec.md` without rewriting it. Put our own notes and acceptance criteria in their own sections.
2. **Clarify.** List gaps and ambiguities in `plan.md` and ask the user. Do not guess the contract.
3. **Plan.** Describe components, types, state, API calls, mocks and tests in `plan.md`. Agree on the plan before large changes.
4. **Implement.** Build the feature with its mocks and unit tests together.
5. **QA.** Ask the user to check the work, and run no tests yet. When they say to run tests, run the unit tests and the end-to-end tests in Chrome only (`npm run test:e2e:chrome`) and record the result in the ticket's `qa.md`. Follow the [QA guide](qa.md).
6. **Close.** Only when the user says everything is ready: run `npm run verify:close` (every setup). When it passes, set `Status: Done` in `spec.md`. Never set `Done`, and never merge into `main`, before that.
7. **Deliver.** Push the ticket's branch to GitHub and open a pull request against `main`. The user merges it. Then check out `main` and pull. Never merge into `main` locally or push to it.

## Status values

`Draft`, `In progress`, `In QA`, `Done`, `Blocked` (state why).

## Changes to a spec

If the backend spec changes, add a dated "Changes" entry to `spec.md`, then update types, mocks and tests to match.
