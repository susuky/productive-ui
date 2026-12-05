# Color: establish atmosphere and make states legible

## Choose the color relationship before the palette

Inspect the actual content on the screen. Photograph-heavy work benefits from surfaces that let images lead. An operations view needs unmistakable exceptions and selection. A cultural publication can use a large saturated field when its text and navigation retain a clear hierarchy.

Begin with the existing brand when it works. For new work, choose a neutral temperature and an accent relationship from the content:

| Visual intention | Starting relationship | Where the character appears |
|---|---|---|
| Warm, collected, tactile | Ivory canvas, dark warm text, botanical or mineral accent | Reading surface, image frames, selected collection |
| Precise, technical, quiet | Near-neutral canvas, strong text, one clear action accent | Numeric alignment, selection, active controls |
| Expressive, cultural, energetic | A saturated dominant field with a restrained complementary accent | One major section or image treatment |
| Immersive, image-first | Dark low-chroma surfaces and controlled bright text | Content stage and unobtrusive surrounding controls |

Use these as direction choices. Compare the palette on a real screen with its images and states. A set of attractive swatches has no hierarchy until applied to content.

## Give tokens semantic jobs

Separate palette values from roles. Start with canvas, surface, text, secondary text, border, accent/on-accent, selection/on-selection, focus, success, warning, and danger. Add tokens when the product has another meaningful role.

Keep hover, selection, focus, and error distinguishable. Selection persists; hover follows a pointer; focus marks keyboard position. They can occur together. Reserve state colors for their actual meanings and accompany them with text, shape, or a meaningful icon.

This warm reading palette demonstrates paired roles:

```css
:root {
  color-scheme: light;
  --canvas: #f7f5ef;
  --surface: #ffffff;
  --text: #242822;
  --text-secondary: #596153;
  --border: #d8ddd3;
  --accent: #365f47;
  --on-accent: #ffffff;
  --selection: #dcebdc;
  --on-selection: #193d25;
  --focus: #365f47;
}
[data-theme="dark"] {
  color-scheme: dark;
  --canvas: #171c19;
  --surface: #202823;
  --text: #e8eee9;
  --text-secondary: #b0bdb3;
  --border: #49564c;
  --accent: #a5d5b1;
  --on-accent: #11301c;
  --selection: #2f4b39;
  --on-selection: #e5f7e8;
  --focus: #a5d5b1;
}
.primary { background: var(--accent); color: var(--on-accent); }
.row[aria-selected="true"] {
  background: var(--selection);
  color: var(--on-selection);
  box-shadow: inset 3px 0 var(--accent);
}
:focus-visible { outline: 2px solid var(--focus); outline-offset: 3px; }
```

Assign selected secondary labels an appropriate selected-state foreground too. A quiet separator token can organize content; use a stronger token where a boundary is necessary to identify a control.

## Adjust the dimension that causes the problem

OKLCH separates lightness, chroma, and hue. Use it to change one quality deliberately. For a nearly neutral tinted surface, try high lightness and very low chroma, such as `oklch(97% 0.01 90)`. For an accent that feels too loud, reduce chroma before moving to an unrelated hue. For faint text, change the foreground/background lightness relationship and measure the rendered pair.

Inspect colors after gamut mapping and alpha compositing. Choose fallbacks according to the project's supported browsers. See [MDN: OKLCH](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/color_value/oklch).

| Observed problem | Concrete correction | Recheck |
|---|---|---|
| Everything feels equally important | Give the main text a stronger value; reserve accent fill for the decisive action | Primary content leads at thumbnail size |
| Screen feels washed out | Strengthen the darkest anchor and clarify surface separation | Metadata remains readable without becoming the focal point |
| Status chips dominate every row | Use quieter fills and smaller status markers; retain readable labels | Exceptions remain immediately discoverable |
| Hover looks like selection | Reduce hover emphasis; give selection a persistent edge or marker | Hover a selected item and move keyboard focus elsewhere |
| Dark mode glows or looks muddy | Reduce large bright fields; separate surface lightness and strengthen relevant borders | Text, inputs, charts, and overlays remain distinct |

## Measure meaning-bearing contrast

WCAG 2.2 AA requires 4.5:1 for ordinary text and 3:1 for large text. Large text means at least 18 pt regular or 14 pt bold, approximately 24 or 18.67 CSS px. Check actual foreground/background pairs in default, hovered, selected, and invalid states, including placeholders and chart labels. Required control boundaries and meaningful graphical objects use the applicable 3:1 non-text contrast criterion.

For photographs or gradients, inspect the least favorable background under the text; a controlled backing surface or crop often gives a cleaner result than excessive shadow. Adjust transparency at the specific role rather than fading an entire component.

Sources: [WCAG text contrast](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html), [WCAG non-text contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html).

For editable diagrams and canvases, measure text against its actual object fill; a shape stroke token may be unsuitable as text ink. Give newly created labels a readable text role. When repairing stored defaults, match the specific default style and preserve authored colors, backgrounds, fonts, object geometry and bindings. Reopen the saved native scene and compare those authored properties after the change.

## Refine a mature palette

A polished product already has a recognizable blue action color, but selected rows, hover, and focus share the same pale blue fill. Keep the brand. Give hover a low-emphasis surface, selection a stronger fill plus edge marker, and focus a visible outline that survives selection. Change the shared state tokens and inspect every affected component.

For dark mode, remap the roles deliberately, including on-accent text. Respect an existing explicit theme choice and set the matching color-scheme for native controls. Inspect autofill, menus, charts, and selected text.

Review the screen in grayscale for hierarchy, then in color for semantic consistency. Reject a palette that makes a common state ambiguous or forces essential text into low contrast. Record the actual tested foreground, background, state, and measured ratio when reporting a contrast result.
