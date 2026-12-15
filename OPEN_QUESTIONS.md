# Open questions

Unanswered questions that affect the app. When one is answered, move it to "Answered" with the date and the answer.

## Open

| # | Question | For | Meanwhile | Ticket | Raised |
| --- | --- | --- | --- | --- | --- |
| 1 | Sign-in uses a cookie, so who protects against CSRF: a SameSite cookie or a CSRF token? A token needs an app change. | Backend / gateway | Nothing in the app | LOAN_WEB_APP_3 | 2026-12-14 |
| 2 | What does the gateway return when the sign-in cookie is missing or expired? | Backend / gateway | Generic failure message | LOAN_WEB_APP_3 | 2026-12-14 |
| 3 | Will the API be on a different domain from the app? If so it must allow cross-origin requests with cookies. | Backend / infrastructure | Sends the cookie; dev uses a proxy | LOAN_WEB_APP_3 | 2026-12-14 |
| 4 | What are the QA, staging and production URLs? | Infrastructure | `*.invalid` placeholders | LOAN_WEB_APP_1 | 2026-12-14 |
| 8 | Can validation messages be written for people, or can error codes name the rule? Today the app shows them as they are: for APR, typed as a percentage, it says "between 0 and 3600", and it names API fields such as `minAmount` and `amount`. | Backend | Shown unchanged; the app does not reword them | LOAN_WEB_APP_3 | 2026-12-14 |
| 6 | What makes a new plan "worth it": coverage of purchase amounts, customer cost or expected profit? | Product | Compares terms and amount ranges only | LOAN_WEB_APP_3 | 2026-12-14 |

## Answered

| # | Question | Answer | Answered |
| --- | --- | --- | --- |
| 5 | Does the local backend run on port 8080? | Yes. | 2026-12-14 |
| 7 | Will the backend use the context path `/loan-app`? | Yes, checked on the running backend. | 2026-12-14 |
| 9 | The plan comparison is business logic in the frontend: provide it in the backend or remove it? | Removed from the frontend. It waits for a backend service, in LOAN_WEB_APP_7. | 2026-12-14 |
