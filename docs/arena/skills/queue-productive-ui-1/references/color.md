# Color: meaning, contrast, and atmosphere

## Name colors by their job

Separate palette values from semantic roles. Begin with canvas, surface, raised surface, text, secondary text, border, accent, focus, success, warning, and danger. Reuse the same roles across screens.

Keep selection distinct from hover, keyboard focus, disabled, and error. A red number needs context: overdue, loss, or an invalid value. Pair a status color with text or a meaningful icon.

For brand character, choose a restrained accent and a deliberate neutral temperature. A reading product might use warm paper surfaces; an operations console may benefit from cooler neutrals. Choose from the actual content and brand rather than assigning a fixed palette to an industry.

## Build a palette in context

OKLCH exposes lightness, chroma, and hue, which makes controlled palette adjustments easier. Define a conventional fallback where the supported browser range needs it. Inspect actual rendered colors, including alpha compositing and gamut mapping.

```css
:root {
  color-scheme: light;
  --canvas: #f6f7f9;
  --surface: #ffffff;
  --text: #1d2735;
  --text-secondary: #536174;
  --accent: #2456d6;
}
@supports (color: oklch(50% 0.15 260)) {
  :root { --accent: oklch(48% 0.19 264); }
}
```

Treat this as a worked example; retain the product's existing palette when it works. [MDN: OKLCH](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/color_value/oklch).

## Measure rendered contrast

WCAG 2.2 AA uses 4.5:1 for ordinary text and 3:1 for large text. Large text is at least 18 pt regular or 14 pt bold, approximately 24 or 18.67 CSS px. Evaluate the actual foreground and background pair. Check metadata, placeholders, axis labels, table headings, selected rows, and hover states as carefully as body text.

Transparency, gradients, photographs, and overlays require checking the effective background. Decorative borders and disabled controls have different requirements; judge their role before classifying a failure. Important graphical objects and control boundaries need the applicable non-text contrast checks.

Sources: [text contrast](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html), [non-text contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html).

## Design dark mode as a palette

Map semantic roles to a dark set. Keep surface separation through controlled lightness and borders; inspect shadows against dark backgrounds. Reduce excessive saturation in large accent areas while keeping control labels and state meaning readable.

Use the platform preference as the default. If the product has a theme setting, respect the explicit choice across reloads. Set the relevant color-scheme so native form controls fit. Check focus, selected rows, charts, disabled controls, input autofill, and browser-provided widgets in both themes.

## Review with the content

View the screen in grayscale to see whether hierarchy still works. Follow one important state across navigation, a table, a detail pane, and a chart. Confirm that the same meaning uses the same visual treatment.

Fix semantic confusion before changing hue. Fix low contrast by adjusting the relevant token, then recheck every component that uses it. Keep the tested foreground, background, state, and measured ratio with the result.
