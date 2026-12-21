# LOAN_WEB_APP_9: Skeleton: role panels shell

Status: In QA
Created: 2026-12-21

## Backend spec

None. No endpoint is called by the shell.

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

- [x] The header shows "<role> panel" and three buttons: public, customer, operator. Each shows its panel; the active one is marked.
- [x] The Plans/Quote tabs are gone. The current quote screen sits in the public panel and the current plans page in the operator panel, unchanged, so nothing is lost until tickets 10 and 11 rework them.
- [x] The customer panel is an empty placeholder.
- [x] Keyboard use and visible focus. Same theme, no inline styles.

## Out of scope

The content of each panel (tickets 10 to 13). Permissions: the frontend decides nothing about who sees a panel.

## Changes
