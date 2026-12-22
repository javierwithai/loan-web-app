# LOAN_WEB_APP_16: plan

## Open questions

All answered; see `OPEN_QUESTIONS.md` #20 to #23.

## Approach

- `customer/api`: `registerUser` (`POST /v1/users`, as the operator); the other requests take the user id. `asCustomer` in the shared client now carries the id (sent as `Requesting-User-Id` in development and test only, `env.local`).
- `customer/hooks/useCustomers`: the list and the chosen user, kept in `CustomerPage`, which stays mounted when moving between panels.
- `CustomerPicker`: the selector (first and last name) and the "New customer" button, one group.
- `NewCustomerForm` in a `Modal` with `full narrow`, like the new loan popup but narrower. The popup has no id: the backend gives it. Empty fields are left out; the rest goes as typed. Backend sentences go next to their field, and `EMAIL_ALREADY_REGISTERED` at the email field.
- Changing customer fades the last one out and the next one in (`Transition`, as the steps of the new loan popup). The selector is a `Card` like the others, with the button as its action. The list of a native `select` is drawn by the operating system (grey on macOS) and cannot be styled, so the selector uses a new shared `Select` (a select-only combobox: button plus listbox, keyboard as a native one) drawn with the theme.
- No scrolling when the customer changes. The data of each customer (`useCustomerData`) is loaded one level up, and the last customer stays on the screen until the next one has arrived; then one fades out and the other in. Nothing shows "Loading…" in between, so the page does not get shorter and the browser does not jump. Only the first customer shows "Loading the customer…".
- The popup is the same as the one of the new loan: `full`, fixed size, fields at full width and 40% of its width (`narrow`). Each field and the sentence of the whole form keep room for their error (`reserveError`), so nothing moves when errors appear.
- `CustomerView`: everything about one customer, so nothing of the last one stays.
- No customers: a message below the group asks to create one.
- `VITE_CUSTOMER_USER_ID` removed from `env.ts`, the `.env*` files, Playwright and the docs.

## Mocks

`POST /v1/users` in `mocks/handlers/customer.ts`: refuses what cannot be read and answers the two 409s; without an id it gives the next one (1000, 1001, …). The registered users are kept until `resetCustomers()`; loans and credit decisions work for any registered user, and customer 1000 has the example loans.

## Tests

Unit: `NewCustomer.test.tsx` (group, popup, errors, switching), `customer.test.ts`, `CustomerPage.test.tsx` (updated), `App.test.tsx` (list kept between panels), `Modal.test.tsx`, `env.test.ts`. End to end: `e2e/customers.spec.ts`; the other customer specs create the customer first. Not run yet: waiting for the user's check.
