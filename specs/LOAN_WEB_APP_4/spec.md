# LOAN_WEB_APP_4: Shared theme and styling

Status: In QA
Created: 2026-12-14

## Backend spec

None. Frontend only.

## Theme

Inspired by a public payments website, as seen on 2026-12-14. We take the colors and shapes, not the logo, images or fonts.

| Token | Value | Use | Source |
| --- | --- | --- | --- |
| ink | `#101820` | Text | Read from the page |
| navy | `#14131f` | Header band | Estimated from a screenshot |
| deep blue | `#000061` | Primary buttons, links | Read from the page |
| indigo | `#4a4af4` | Accent, focus ring | Estimated from a screenshot |
| lavender | `#a8a9fc` | Decoration and text on navy only (too light on white) | Read from the page |
| pale lavender | `#e2e2ff` | Highlighted surfaces | Read from the page |
| surface | `#ffffff` | Page and cards | Read from the page |

- Shapes: pill buttons, 24px card corners, 12px inputs.
- Type: light, large headings. The site uses Calibre and Axiforma, which are licensed; we use the system font.
- Error, success and warning colors are ours, checked for contrast.
- Light theme only for now.

## Acceptance criteria

- [x] Theme variables and base styles for semantic tags in `src/shared/styles/`
- [x] Shared components for button variants, card and form field
- [x] The payment plans panel uses them
- [x] An automated check rejects inline styles
- [x] Contrast checked (WCAG AA)
- [x] On phones and tablets the plan list stacks into cards, with no sideways scrolling

## Out of scope

Logo, custom fonts, dark mode, new features.

## Changes

- 2026-12-14: from QA, the user asked for aligned columns. All table headers and values are centered; cards are unchanged.
- 2026-12-14: the retire confirmation is narrower and the Actions column has a set width, so no column moves.
