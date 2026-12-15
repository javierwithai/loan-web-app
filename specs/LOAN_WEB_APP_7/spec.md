# LOAN_WEB_APP_7: Compare a new plan with the active ones

Status: Blocked (needs a backend service that does the comparison)
Created: 2026-12-14

## Backend spec

None yet.

## What is wanted

While creating a plan, the operator sees how it compares with the active plans, as a step towards deciding whether it
is worth creating. The removed version showed:

- active plans with the same installments, frequency and APR;
- active plans whose amount range overlaps the new one;
- amounts that only the new plan would cover.

## Needed from the backend

An operation that takes the draft plan's values and returns the comparison, with its errors written for people. The
frontend only shows the answer (golden rule in `docs/AGENTS.md`).

## Acceptance criteria

To be written with the backend spec.

## Notes

The removed screen part can be seen in git history, in commit `6514277`
(`src/features/payment-plans/components/PlanComparison.tsx`). Its logic (`model/compare.ts`) must not come back.
