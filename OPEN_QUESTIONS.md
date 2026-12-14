# Open questions

Unanswered questions that affect the app. When one is answered, move it to "Answered" with the date and the answer.

## Open

| # | Question | For | Meanwhile | Ticket | Raised |
| --- | --- | --- | --- | --- | --- |
| 1 | Sign-in uses a cookie, so who protects against CSRF: a SameSite cookie or a CSRF token? A token needs an app change. | Backend / gateway | Nothing in the app | LOAN_WEB_APP_3 | 2026-12-14 |
| 2 | What does the gateway return when the sign-in cookie is missing or expired? | Backend / gateway | Generic failure message | LOAN_WEB_APP_3 | 2026-12-14 |
| 3 | Will the API be on a different domain from the app? If so it must allow cross-origin requests with cookies. | Backend / infrastructure | Sends the cookie; dev uses a proxy | LOAN_WEB_APP_3 | 2026-12-14 |
| 4 | What are the QA, staging and production URLs? | Infrastructure | `*.invalid` placeholders | LOAN_WEB_APP_1 | 2026-12-14 |
| 5 | Does the local backend run on port 8080? | Backend | Assumed yes | LOAN_WEB_APP_3 | 2026-12-14 |
| 6 | What makes a new plan "worth it": coverage of purchase amounts, customer cost or expected profit? | Product | Compares terms and amount ranges only | LOAN_WEB_APP_3 | 2026-12-14 |
| 7 | The app now expects the context path `/loan-app`. Will the backend use it? Until it does, the app cannot reach the backend. | Backend | Renamed in the frontend only; the user will tell the backend | LOAN_WEB_APP_6 | 2026-12-14 |

## Answered
