# Styling

One shared theme for the whole app. Uses CSS Modules and CSS variables, with no styling library.

**The look approved in LOAN_WEB_APP_4 is the theme of the whole app.** Every new screen and feature uses it. A change to the look is a change to the theme, made in its own ticket with the user's approval, never a local exception in a feature.

## Rules

1. **No inline styles.** No `style` attribute and no styles built in JavaScript.
2. **Use logical (semantic) tags** that say what the content is: `header`, `nav`, `main`, `section`, `article`, `h1`–`h6`, `table`, `form`, `fieldset`, `label`, `button`. A `div` or `span` is only for layout or grouping when no tag fits.
3. **Tags carry the style.** Each tag is styled once, in the global base stylesheet, so it looks the same everywhere without extra classes.
4. **Style is shared.** Colors, type, spacing, radii and shadows are CSS variables defined in one theme file. Never write a raw color or font elsewhere.
5. A variant or composite element (primary button, card, field with error) is a shared component in `src/shared/components/` with its own CSS Module. Features do not restyle shared elements.
6. A feature's CSS Module only handles layout specific to that feature.
7. **Name classes by role or state, never by appearance.** `active`, `retired`, `warning`, `environment`: yes. `red`, `bold`, `big`: no. Text with a different role gets its own class, even if it looks the same today.
8. Every text and control color pair meets WCAG AA contrast. Focus stays visible.

## Tables

Column headers and values are centered. On narrow screens every table stacks each row into a card (`base.css`). Give each data cell a `data-label` with its column name; the row header is the card's title.

## Checks

`npm run security:sast` also rejects inline styles and raw colors in CSS outside `theme.css` (rules in `security/semgrep-rules.yml`). Naming by role is checked in review.

## Layout of styles

```
src/shared/styles/
  theme.css   # variables only
  base.css    # styles for semantic tags
src/shared/components/
  <Name>/<Name>.tsx + <Name>.module.css
```
