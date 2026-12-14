# AFFIRM_WEB_APP_3: plan

## Goal
- In the end, the panel should help an operator decide whether a new plan is worth creating.

## Scope of this ticket
- List plans, show retired ones, filter by purchase amount, create a plan, retire a plan (with confirmation).
- Compare a draft plan with the active ones while creating it (proposed first step toward the goal):
  - warn if an active plan already has the same installments, frequency and APR;
  - show which active plans overlap its amount range, and which amounts only the new plan would cover.
- Not included: editing, deleting, quotes, payment schedules, usage or revenue figures, login screen.

## Steps
1. Create `specs/AFFIRM_WEB_APP_3/` with your spec unchanged, acceptance criteria and this plan.
2. Add a shared API client that sends the sign-in cookie and reads Problem Details errors.
3. Add `features/payment-plans/`: types, API calls, hooks, list, filter, create form, comparison, retire dialog.
4. Enter amounts in dollars and APR in percent; convert exactly to cents and basis points.
5. Check the spec's value rules in the form, and show the backend's field errors next to each field.
6. Handle loading, empty, 400, 403, 404, 409 and network failure.
7. Build MSW mocks that reproduce the spec's examples.
8. Test to 100% coverage, run `npm run verify`, check in a browser and record the QA results.

## Decisions so far
- A gateway reads the cookie token and sets `Requesting-Operator-Id`; the app never reads the token.
- Locally the app sends operator 1 from a development-only variable.
- USD, English, no new dependencies, built against mocks while the backend is in progress.
- Local backend assumed at `http://localhost:8080/affirm-app`, reached through a Vite dev proxy.

## Later, needs backend work
- Cost to the customer per plan (schedules and quotes, the next backend feature).
- How often each plan is chosen, loan volume, revenue and defaults (needs loans to exist).

## Open
- What makes a plan "worth it": coverage of purchase amounts, customer cost or expected profit? Unanswered; the
  comparison was built as proposed.
- Cookie sign-in needs CSRF protection (SameSite cookie or CSRF token). Who provides it? A token would need app changes.
- Will the API be on another origin when deployed? If so it must allow credentialed cross-origin requests.
- What does the gateway answer when the cookie is missing or expired? The app shows a generic failure message.
