# LOAN_WEB_APP_14: plan

## Open questions

- None. On 2026-12-21 the user chose the recommended ideas: 2, 3 and 5.

## Ideas

1. Indent the installments, with an accent line down their left side.
2. One card per loan: the open loan gets a highlighted title, and its installments sit inside it on a tinted background.
3. Compact installments: a numbered timeline with date and total, principal and interest in small text below.
4. The loan's title stays at the top of the screen while its installments scroll.
5. A full-width "Show installments" / "Hide installments" button in place of the "Details" row.

Recommended: 2, 3 and 5.

## Approach

Narrow screens only (up to 60rem); wide screens stay as they are. CSS in `LoanRow.module.css` and a new `Installments.module.css`; the tables and their semantics stay. Two size variables are added to `theme.css`. The retired status badge gets a white background so it can be read on the dark title.

## Mocks

No change expected.

## Tests

Update the button text in the unit and end-to-end tests, and add an end-to-end test of the indentation at phone width. jsdom does not apply media queries, so the look is checked with end-to-end tests and by eye.
