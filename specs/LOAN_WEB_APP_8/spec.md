# LOAN_WEB_APP_8: Loan quote screen

Status: In QA (manual checks pending)
Created: 2026-12-15

## Backend spec

Received as `LOAN_APP-6: Design` (backend ticket). Pasted as received.

### ENDPOINT
```
GET /loan-app/v1/quotes?amount=<cents>&plan=<plan code>&startDate=<yyyy-mm-dd>
```

```
object QuoteQuery                         // the query parameters, read as text
  - amount: String                        // integer, in cents. Required
  - plan: String                          // the code of the plan. Required
  - startDate: String?                    // yyyy-mm-dd; today (UTC, from the injected Clock) when it is not given
```
They are read as text so that all the unreadable ones are reported together, and not only the first one Spring finds.
The lookup of the plan by `plan` is case-insensitive, because the code column is (`pay_in_4` finds `PAY_IN_4`): the
answer has the real code.

* **Body:** none.
* **Headers:** none. The endpoint is public (rule 13 of the spec): no `Requesting-User-Id` is needed, and one that comes
  is ignored (it is only written in the log line of the call).
* **Content type of the answer:** `application/json`, or `application/problem+json` for an error.

### OUT

| Status | Name | When | Body |
|--------|------|------|------|
| 200 | Success | The schedule could be calculated. | `QuoteResponse`, below. |
| 400 | Validation failed (`VALIDATION_FAILED`) | `amount` or `plan` is missing, `amount` is not a number, `startDate` is not a date, `amount` is not greater than 0, or `startDate` is in the past. | Problem Details with `errors`, as in `docs/ARCHITECTURE.md` (ERRORS): table below. |
| 404 | Not found (`PLAN_NOT_FOUND`) | No plan has that code. | Problem Details. `detail`: "We could not find that payment plan." |
| 422 | Plan retired (`PLAN_RETIRED`) | The plan is retired. | Problem Details. `detail`: "This plan is not offered any more." |
| 422 | Amount not allowed (`AMOUNT_NOT_ALLOWED_FOR_PLAN`) | The amount is below the plan's minimum or above its maximum. | Problem Details. `detail`: "This plan accepts purchases from $50.00 to $1,000.00." (the plan's limits), and `params`: `{ "minAmount": 5000, "maxAmount": 100000 }`. |
| 422 | Too small (`AMOUNT_TOO_SMALL_FOR_PLAN`) | An installment would pay 0 or less of the purchase. | Problem Details. `detail`: "The purchase is too small to split with this plan." |

The new `ProblemCode` values are `PLAN_RETIRED`, `AMOUNT_NOT_ALLOWED_FOR_PLAN` and `AMOUNT_TOO_SMALL_FOR_PLAN`, all 422. Only
`AMOUNT_NOT_ALLOWED_FOR_PLAN` has `params`: a Problem Details extension, next to `code`, with the limits in cents, so the
webapp can word the error itself.

The `errors` of the 400 (`field`, `code`, `params` and `message`, as already defined):

| `field` | `code` | When |
|---------|--------|------|
| `amount` | `REQUIRED` / `NOT_A_NUMBER` / `NOT_GREATER_THAN` (`params`: `{ "limit": 0 }`) | missing / not a number / 0 or less |
| `plan` | `REQUIRED` | missing |
| `startDate` | `INVALID` / `NOT_IN_THE_PAST` | not a date / before today |

New labels for `ViolationMessages`: `plan` is "payment plan" and `startDate` is "start date". `NOT_IN_THE_PAST` reads "The start
date cannot be in the past." The `amount` field keeps "purchase amount".

### The answer (200)
```
object QuoteResponse
  - amount: Long                          // cents
  - plan: String                          // the plan's code
  - frequency: String                     // BIWEEKLY or MONTHLY
  - aprBasisPoints: Int
  - startDate: String                     // yyyy-mm-dd
  - installments: List of QuoteInstallmentResponse
  - totalInterest: Long
  - totalToPay: Long
  - notices: List of NoticeResponse       // always there; empty when there is nothing to say

object QuoteInstallmentResponse
  - number: Int
  - dueDate: String                       // yyyy-mm-dd
  - principal: Long
  - interest: Long
  - total: Long

object NoticeResponse                     // like an entry of errors
  - code: String                          // FIRST_INSTALLMENT_POSTPONED
  - params: Map of String to String       // dueDate and postponedFrom, yyyy-mm-dd
  - message: String                       // a sentence to show as it is
```

For example, `GET /loan-app/v1/quotes?amount=30000&plan=MONTHS_3&startDate=2026-03-20`:
```json
{
  "amount": 30000, "plan": "MONTHS_3", "frequency": "MONTHLY", "aprBasisPoints": 0, "startDate": "2026-03-20",
  "installments": [
    { "number": 1, "dueDate": "2026-04-30", "principal": 10000, "interest": 0, "total": 10000 },
    { "number": 2, "dueDate": "2026-05-31", "principal": 10000, "interest": 0, "total": 10000 },
    { "number": 3, "dueDate": "2026-06-30", "principal": 10000, "interest": 0, "total": 10000 }
  ],
  "totalInterest": 0,
  "totalToPay": 30000,
  "notices": [
    { "code": "FIRST_INSTALLMENT_POSTPONED",
      "params": { "dueDate": "2026-04-30", "postponedFrom": "2026-03-31" },
      "message": "Your first payment is due on April 30, 2026 and not on March 31, 2026, because fewer than 15 days are left in March." }
  ]
}
```
The sentence is written in the controller (it is presentation, like the messages of `errors`); the month is the one of the
start date.

### Order of the checks
1. The controller reports what is missing, what is not a number and what is not a date.
2. The service: `QuoteValidator` (`amount > 0`, `startDate` not in the past).
3. The plan by code: not found; retired; amount outside its limits.
4. The calculation: too small.

The rest of the backend design (models, calculator, ports, layers, tests) is backend-only and not relevant to the app.
The calculation (rates, rounding, due dates, the 15-day rule) is done by the backend; the app only shows its result.

## Acceptance criteria

- [x] A "Quote" screen, shown as a tab next to the existing plans panel
- [x] The first panel asks only for the purchase amount and an optional start date, with a "See options" button
- [x] The options come from the backend, and each one is a card in a grid below the first panel
- [x] A notice says that only valid payment plans for the purchase amount are shown
- [x] Each card shows the plan's name apart from the rest, its installments and frequency, its interest rate, "from <min> up to <max>" and a "Select" button
- [x] Selecting an option asks the backend for the quote, and the page moves so the quote panel is at the top
- [x] The quote panel shows the schedule (each installment's number, due date, principal, interest and total), the totals, the plan, the frequency, the APR and every notice as the backend wrote it
- [x] The backend's sentences are shown as they are: at the amount field for the options, in the quote panel for the quote
- [x] The app checks nothing and calculates nothing: no business rule in the frontend
- [x] Loading, error and success states; keyboard and screen reader friendly; works from phone to desktop
- [x] Unit tests at 100%, end-to-end tests, README updated

## Out of scope

- The flow among screens (tabs only for now)
- Saving, sharing or printing a quote

## Changes

### 2026-12-15: the screen changed

Not a change of the backend spec. The first design had the plan in a drop-down inside the first form. The user did not
like it, and asked for: a first panel with only the purchase amount and the start date and a "See options" button;
the options as cards in a grid, each with a "Select" button; and the quote asked for when one is selected. The notice
"Only valid payment plans for the purchase amount are shown" went above the cards. `plan.md` is updated.

### 2026-12-15: fade, scroll to the panels, spacing

- Typing a new amount fades the options away (they can no longer be reached) until "See options" is used again.
- "See options" and "Select" move the page so the options panel or the quote panel is at the top. Each panel sits in a
  slot that is the last thing on the page and as tall as the screen, so the page can always scroll until the panel is at
  the top. The first try scrolled when the quote panel was still short, so the page could not move far enough.
- The option cards have one width and are spaced apart horizontally.

### 2026-12-15: slower movements, refused quotes, quote fades too

- Every movement is slower and softer: the fades, the folding away, and the scroll. The scroll no longer uses the
  browser's own smooth scroll (too quick); it eases in and out over about a second, stops if the user scrolls, and
  jumps at once if the system asks for less motion.
- The quote panel appears, and the page moves to it, only when the quote arrives. While it is calculated, "Calculating
  your quote…" shows above the button that was pressed.
- A refused quote (an empty purchase, a retired plan, a network failure...) shows no quote panel and does not move the
  page. The backend's sentence shows above the button that was pressed. This applies to every error of the quote, not only
  the empty purchase, so the app does not have to decide which purchases are empty.
- Typing a new amount also fades the quote panel away. Asking for another quote fades the old one while the new one is
  calculated.

### 2026-12-15: start date read when selecting; quote looks

- Bug: a quote used the start date that was in the form when "See options" was pressed. It now uses the date as it is when
  an option is selected. Only the amount is fixed by "See options", because the options depend on it.
- "Your quote" is bigger and bolder (`Card` has a `prominent` variant and the theme a `--font-size-title-large`).
- The schedule is a shared `DataTable`: a header row in the theme's primary color, bold row headers, alternate rows tinted
  with the theme's hover surface on wide screens, and bold totals (also in the summary). The plans table is not changed.
  The user's example image was not available to the assistant, so the colors come from the theme.

### 2026-12-15: Select button, totals, price range

- Pressing "Select" no longer makes the button dim, lose focus or move. It was `disabled` (dimmed and out of the focus
  order) and the "Calculating…" line pushed it down. It is now `aria-disabled` and each card keeps room for one line of
  message above the button.
- The totals (the last column and the summary) are bolder (`--font-weight-bolder`, 700).
- The "from … up to …" sentence on a card is bold.

