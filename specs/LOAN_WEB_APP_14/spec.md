# LOAN_WEB_APP_14: Tell installments apart from loans on narrow screens

Status: Done
Created: 2026-12-21

## Backend spec

None: a visual change only. The API contract does not change.

## Request

> I don't like how loan installments show up in mobile. It is not obvious when we are seeing installments and when loans. Installments should be indented. Give me more ideas to make it more outstanding.

## Acceptance criteria

- [x] On narrow screens, installments are indented under their loan.
- [x] On narrow screens, it is obvious whether a card or row is a loan or an installment.
- [x] An open loan and its installments are one card: a highlighted title with the status, and the installments on a tinted background.
- [x] Installments are a numbered timeline: date and total, with principal, interest and state below.
- [x] A full-width "Show installments" / "Hide installments" button replaces the "Details" row.
- [x] Wide screens look as before.

## Out of scope

- Anything that needs new data or a calculation, such as "1 of 3 paid" or the next payment: that belongs to the backend.

## Changes
