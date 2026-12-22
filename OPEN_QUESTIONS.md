# Open questions

Unanswered questions that affect the app. When one is answered, move it to "Answered" with the date and the answer.

## Open

| # | Question | For | Meanwhile | Ticket | Raised |
| --- | --- | --- | --- | --- | --- |
| 1 | Sign-in uses a cookie, so who protects against CSRF: a SameSite cookie or a CSRF token? A token needs an app change. | Backend / gateway | Nothing in the app | LOAN_WEB_APP_3 | 2026-12-14 |
| 2 | What does the gateway return when the sign-in cookie is missing or expired? | Backend / gateway | Generic failure message | LOAN_WEB_APP_3 | 2026-12-14 |
| 3 | Will the API be on a different domain from the app? If so it must allow cross-origin requests with cookies. | Backend / infrastructure | Sends the cookie; dev uses a proxy | LOAN_WEB_APP_3 | 2026-12-14 |
| 4 | What are the QA, staging and production URLs? | Infrastructure | `*.invalid` placeholders | LOAN_WEB_APP_1 | 2026-12-14 |
| 6 | What makes a new plan "worth it": coverage of purchase amounts, customer cost or expected profit? | Product | Compares terms and amount ranges only | LOAN_WEB_APP_3 | 2026-12-14 |
| 14 | Wording of the welcome and "how it works" text of the public screen. | Product | Placeholder copy | LOAN_WEB_APP_10 | 2026-12-21 |
| 16 | When deployed, where does the app get the signed-in customer's id for the path `/v1/users/{userId}`? | Backend / gateway | The customer chosen in the selector (LOAN_WEB_APP_16) | LOAN_WEB_APP_12 | 2026-12-21 |

## Answered

| # | Question | Answer | Answered |
| --- | --- | --- | --- |
| 5 | Does the local backend run on port 8080? | Yes. | 2026-12-14 |
| 7 | Will the backend use the context path `/loan-app`? | Yes, checked on the running backend. | 2026-12-14 |
| 9 | The plan comparison is business logic in the frontend: provide it in the backend or remove it? | Removed from the frontend. It waits for a backend service, in LOAN_WEB_APP_7. | 2026-12-14 |
| 8 | Can validation messages be written for people? | Yes, the backend now sends a sentence for every error (`message`, and `detail` for whole errors). The app shows them as they are. | 2026-12-15 |


| 10 | Are the role buttons real navigation or a demo switch? | The buttons are the navigation among panels. State in the shell, no URLs asked for. | 2026-12-21 |
| 12 | Is the installment `state` shown as its code? | No: the app writes a friendly text for each code (`PAID`, `NOT_PAID`) and nothing for `null`. Decided by the user. | 2026-12-21 |
| 13 | Where does `merchantId` come from when taking a loan? | Merchant id 1 for the time being, read from a variable (`VITE_DEFAULT_MERCHANT_ID`), not hardcoded. | 2026-12-21 |
| 15 | Check the amount with the credit decision in step 1? | Yes. When the amount is entered, the credit decision is asked; a decline is shown in that step and does not let the user continue. | 2026-12-21 |

| 11 | Who is "the customer", given there is no endpoint that lists users? | Config values read at startup: customer user id 1000 (created on the server), operator user id 1, merchant id 1. All exist on the server. | 2026-12-21 |
| 17 | Where does the summary of step 3 of the new loan popup come from? | The quote of the chosen plan (`GET /v1/quotes`). | 2026-12-21 |
| 18 | Is the start date of a new loan left out? | Yes, the backend uses today. | 2026-12-21 |
| 19 | How does the loans table show the plan's name, when a loan only has its code? | With the active plans list; a retired plan shows its code. Decided by the user. | 2026-12-21 |
| 20 | What is the endpoint to create a user? | `POST /v1/users` with `id`, `firstName`, `lastName`, `age` and `email` (swagger of the local backend). The person types all five; the backend sets the credit limit and the date. | 2026-12-22 |
| 21 | Which id goes in `Requesting-User-Id` when creating a user? | Operator 1 (the same as the operator's requests). The backend's description says this call needs no user header. | 2026-12-22 |
| 22 | Is the list of users kept only in memory? Does customer 1000 join it? | Yes, in memory (the customer panel stays mounted when moving between panels). `VITE_CUSTOMER_USER_ID` is no longer needed and was removed. | 2026-12-22 |
| 23 | After creating a user, is it selected at once? | Yes. | 2026-12-22 |
