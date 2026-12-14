# AFFIRM_WEB_APP_4: plan

## Open questions

None.

## Approach

- `src/shared/styles/`: `theme.css` (variables) and `base.css` (semantic tags).
- Shared components: `Button` (primary, destructive), `Card` (panel, insight), `Field`, `Message`, `StatusBadge`.
- Class names describe role or state: `active`, `retired`, `warning`, `environment`.
- Semgrep rules reject inline styles and raw colors outside the theme.

Built on top of AFFIRM_WEB_APP_3 before it was committed. The state of ticket 3 alone is saved in the git ref
`refs/snapshots/AFFIRM_WEB_APP_3`.

## Mocks

No change.

## Tests

One test per shared component; the panel's behavior tests are unchanged.
