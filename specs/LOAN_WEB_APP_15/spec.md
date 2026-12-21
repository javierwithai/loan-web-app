# LOAN_WEB_APP_15: Confirm retiring a plan in a popup

Status: Done
Created: 2026-12-21

## Backend spec

None: a visual change only. The API contract does not change.

## Request

> Let's create another ticket to change how the retire plan confirmation looks like in the operator panel. I don't like it now. It should be a popup asking for confirmation. Centered. It must not take the whole screen.
> Before running tests I want to give my approval

## Acceptance criteria

- [x] "Retire" opens a popup that asks for confirmation and says it cannot be undone.
- [x] The popup is centred and does not take the whole screen, at every width.
- [x] "Cancel" or Escape closes it, changes nothing and returns the focus to "Retire".
- [x] It opens with the focus on "Cancel".
- [x] While the plan is being retired, neither button can be used again.
- [x] The popup fades in slowly and fades out as smoothly, unless the device asks for reduced motion.

## Out of scope

## Changes

- 2026-12-21: after checking it, the user asked: "The popup shows too fast. Make it slower."
- 2026-12-21: and then: "closing the popup must be as smooth"
