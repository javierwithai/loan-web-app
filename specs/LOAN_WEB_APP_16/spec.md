# LOAN_WEB_APP_16: Customer selector and new customer popup

Status: Done
Created: 2026-12-22

## Backend spec

Read from the swagger of the local backend (`/loan-app/v3/api-docs`) on 2026-12-22.

```
POST /v1/users
  Body: { id (number, optional once the backend change is done), firstName, lastName, age (text, whole number), email }
  Called by the login application; the description says it needs no user header.
  201 UserResponse { id, firstName, lastName, age, email, creditLimit (cents), createdAt }
  400 VALIDATION_FAILED with errors[] { field, code, params?, message }
  409 USER_ALREADY_REGISTERED | EMAIL_ALREADY_REGISTERED
```

The other customer endpoints (`GET /v1/users/{userId}`, loans, credit decisions) are those of LOAN_WEB_APP_12 and 13, now with the chosen user's id.

## Request

> in the customer panel, here in the space marked by the arrow (below the header, above the "Welcome" card)
> are going to place 2 things
> * a user selector
> * a button to create a new user
>
> the user selector shows the name and the surname of the user. when selected, all the info in the page changes to reflect that user's info.
> The button to create a user when clicked, shows a popup that allows you to input all the info for a user. You a button create at the end. Transitions have to be the same as in the rest of the app. Reuse them.
>
> These 2 new elements are integrated as a group in the layout.
> The list of users is kept as state by the webapp and it does not disappear when we move between sections.
> The first time we get into the customers section, there is no customer. There is a messages that appears below the new panel that tells you to create a new customer.
>
> When creating customers, use the user id for the requesting user id.

## Acceptance criteria

- [x] Below the header of the customer panel there is one group with a user selector and a "new customer" button.
- [x] The selector lists each user by first name and last name.
- [x] Choosing a user changes everything on the page to that user's data.
- [x] The button opens a popup with a field for each piece of user data (not the id, which the backend gives) and a "Create" button at the end.
- [x] The popup opens and closes with the same transitions as the other popups.
- [x] The list of users is kept by the app and survives moving between panels.
- [x] The first time, the list is empty and a message below the group asks the person to create a customer.
- [x] The frontend validates nothing; it shows the backend's messages as they are.

## Decisions

- 2026-12-22: the popup has no user id field. The backend is being changed so the id is optional and it gives one. The app never sends `id`.
- `Requesting-User-Id` is 1 (the operator) when creating a user, by the user's decision, although the backend says no header is needed.
- The list is in memory only. No endpoint lists users, so after a reload the customers must be created again, and a user the server already has (such as 1000) cannot be added: the backend answers `USER_ALREADY_REGISTERED`.
- A created customer is chosen at once. `VITE_CUSTOMER_USER_ID` is removed.

## Out of scope

## Changes
