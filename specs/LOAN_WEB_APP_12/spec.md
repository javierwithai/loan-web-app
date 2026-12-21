# LOAN_WEB_APP_12: Customer screen, without the popup

Status: Done
Created: 2026-12-21

## Backend spec

Taken from the backend's OpenAPI (`http://localhost:8080/loan-app/v3/api-docs`, Swagger UI at `/loan-app/swagger-ui/index.html`) on 2026-12-21. Base path `/loan-app`. Errors are `application/problem+json` (`type`, `title`, `status`, `detail`, `instance`, `properties`); field errors are in `errors`, each with a `message`.

```
GET /v1/users/{userId}                       header Requesting-User-Id (set by the gateway)
  200 UserResponse: id, firstName, lastName, age, email, creditLimit (cents), createdAt (UTC)
  400, 403, 404. Only the user can read their own data, an operator included.

GET /v1/users/{userId}/loans                 header Requesting-User-Id
  200 LoanResponse[]: all the loans of the user, newest first, each with its installments. Empty list when none.
  400, 403 (FORBIDDEN: only that user can)
  LoanResponse: id, userId, merchantId, amount (cents), startDate, plan (code), frequency (BIWEEKLY | MONTHLY),
    aprBasisPoints, status (ACTIVE), installments[], totalInterest (cents), totalToPay (cents), createdAt (UTC)
  LoanInstallmentResponse: number (from 1), dueDate, principal, interest, total (cents),
    state: PAID | NOT_PAID | null (null = not paid yet and not due)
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

## Notes

Customer user id 1000 (created on the server), from a config value. Decided 2026-12-21.

## Acceptance criteria

- [x] A welcome message with the customer's name.
- [x] The rest of the customer's info is shown.
- [x] The list of the customer's loans, info only, newest first.
- [x] The "Show" button of a loan shows its installments with their state (see Changes).
- [x] Loading, empty, error and success states for the customer and for the loans; the backend's messages shown as sent.
- [x] Same theme as the quote screen.

## Out of scope

The "Take a new loan" button and its popup (ticket 13). Any calculation: every figure comes from the backend.

## Changes

- 2026-12-21 (user, during QA): installments are opened with a "Show" button in a "Details" column at the end of the loans table, not by clicking the loan's name. The button reads "Hide" while they are open.
