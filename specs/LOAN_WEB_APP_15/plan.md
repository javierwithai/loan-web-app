# LOAN_WEB_APP_15: plan

## Open questions

None.

## Approach

- `Modal` (shared) gets a `confirmation` variant: narrow, centred text, no "Close" button.
- `RetireDialog` replaces `RetireButton`. The page holds it, outside the table, so a reload does not cut its fade-out.
- The Actions column no longer needs the fixed width that held the inline question.

## Mocks

No change.

## Tests

- Unit: popup content, cancel, disabled while sending, no "Close" button.
- E2E: focus, Escape, centred and not the whole screen (replaces the column width check).

Tests are run only after the user approves.
