# LOAN_WEB_APP_13: Popup to take a new loan

Status: Done
Created: 2026-12-21

## Backend spec

Same source and notes as LOAN_WEB_APP_12 (loans response types).

```
GET /v1/users/{userId}/credit-decisions?amount=<cents>     header Requesting-User-Id
  200 CreditDecisionResponse: userId, amount, result (APPROVED | DECLINED), reasons[]
    reasons[]: code (AMOUNT_EXCEEDS_AVAILABLE_CREDIT | HAS_OVERDUE_INSTALLMENT | TOO_MANY_ACTIVE_LOANS ...),
               params (availableCredit in cents, maxActiveLoans), message (a sentence to show as it is)
  A decline is an answer, not an error. Stores nothing, creates no loan. 400, 403, 404.

GET /v1/payment-plans?amount=<cents>&status=ACTIVE|ALL    header Requesting-User-Id only with status=ALL (operator)
  200 PaymentPlanResponse[]: id, code, name, installments, frequency, aprBasisPoints, minAmount, maxAmount, status, createdAt
  Active plans ordered by code; with `amount`, only the plans that accept that purchase.

GET /v1/quotes?amount=<cents>&plan=<code>&startDate=<yyyy-mm-dd>     public (see LOAN_WEB_APP_8)

POST /v1/users/{userId}/loans                headers Requesting-User-Id, Idempotency-Key (made up by the caller, up to 64 characters)
  Body CreateLoanRequest: merchantId (integer), amount (cents, whole number, as text), plan (code), startDate (yyyy-mm-dd, optional)
  Creates the loan with the schedule the quote gives. Nothing is charged. Only the user can do it for themself.
  201 LoanResponse, `Location` points to it.
  400 a field or header missing or wrong, amount not greater than 0, start date in the past, blank or too long Idempotency-Key
  403 FORBIDDEN: the requesting user is not the user of the path
  404 USER_NOT_FOUND, MERCHANT_NOT_FOUND, PLAN_NOT_FOUND
  409 OPERATION_ALREADY_PERFORMED (the Idempotency-Key was used)
  422 PLAN_RETIRED, AMOUNT_NOT_ALLOWED_FOR_PLAN (limits in params), AMOUNT_TOO_SMALL_FOR_PLAN, CREDIT_DECLINED (with reasons)
```

## Description, as received

One description, split into five tickets: 9 skeleton, 10 public screen, 11 operator screen, 12 customer screen without popup, 13 popup for the customer screen. The look stays the theme approved in LOAN_WEB_APP_4.

Skeleton (1): a window titled "(1) <role> panel" with three buttons in its header: public, customer, operator.

Skeleton (4): "(4) customer panel" with the popup on top, showing three circles joined by arrows (three steps).

> The quote screen should stay as it is right now. We are just going to move it to a different place.
> Everything should keep the same theme styling we have had so far.
> In the public panel we can put the quote screen.
> with some kind of commercial welcomming.
> * Welcome to the loan app
> * Here it is how it works, simple! <explanation>
> * Then the quote screen with a try it.
> * There is a button at the end with "Go to customer section" that when clicked changes to the customer section.
>
> In the operator panel you have the plans section, but let's change it. We are going only to show the table. On the top right corner of that table, we are going to have a button that reads "New plan". Then a popup comes up with the form to create a new plan that works like the one that we currently have.
>
> In the customer panel
> * Welcome message for the customer with its name.
> * Rest of the info about the user
> * Button take a new loan
> * List of loans that person has taken. Just info
> * when clicked, installments show up with their state.
>
> * when clicked in the button take a new loan, a new pop shows up (screen 4). Everything should have the same look and feel as the quotes section.
>   ** first state. What quantity you want to finance? When selected we go to the next screen.
>   ** second state. We show the plans available for the quantity. We allow to show the installments like in the quote screen.
>   ** third state we provide a summary and have a button that says "I want it". When clicked, we create the loan for the user.

## Acceptance criteria

- [x] A "Take a new loan" button in the customer panel opens a popup with a three-step indicator.
- [x] Step 1: what quantity to finance. The credit decision is asked for it: if declined, the reasons are shown in this step and the user cannot continue; if approved, the popup goes to step 2.
- [x] Step 2: the plans available for that quantity, and the installments of a plan shown as in the quote screen.
- [x] Step 3: a summary and an "I want it" button that creates the loan.
- [x] After creation the popup closes and the loan appears in the customer's list.
- [x] Backend errors (including declines and `CREDIT_DECLINED` reasons) shown as sent, in the step where they happen. No double submit; a retry reuses the same `Idempotency-Key`.
- [x] Same theme as the quote screen.

## Out of scope

Any rule on the amount, the plans offered or the figures: all come from the backend.

## Changes

- 2026-12-21, asked by the user after trying the popup: it takes the whole screen; the amount field spans its width; the plan cards are centered; what appears fades in, and moving between steps fades the old one out and the new one in. The popup also fades out when it closes, and the installments of a loan unfold and fold away. The user approved the result. The loans table shows the plan's name, taken from the active plans; a retired plan shows its code.

- 2026-12-21: checked against the local backend's API description and source. A `CREDIT_DECLINED` refusal has `reasons[]` (code, params, message), and its `detail` already says every reason, so the app shows `detail`.
