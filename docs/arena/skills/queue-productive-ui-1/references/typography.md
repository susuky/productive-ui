# Typography: hierarchy without wasted space

## Choose a working scale

Start from the current font and its actual rendered glyphs. For a new web work interface, try 16 px body text, 14 px dense records, 12–13 px secondary metadata, and 20–28 px page headings. These are starting choices; inspect the target device and content. Keep essential values comfortably readable without zoom.

Make hierarchy through size, weight, placement, and spacing. Avoid using faint text as the only distinction between primary and secondary information. Use one body family; add a display family only when it contributes recognizable character. Verify font loading and the fallback layout.

| Content | Initial choice | Check |
|---|---|---|
| Reading | 16–18 px, relaxed leading, bounded measure | Read several paragraphs without losing the next line |
| Dense records | 14–16 px, aligned columns, concise labels | Compare two similar records accurately |
| Editor | Comfortable text with visible selection and caret | Edit long content and resume after navigation |
| Metrics | Large value, adjacent unit, quieter label | Tell value, scale, and period apart |
| Controls | Match the surrounding text rhythm | Long translations fit without shrinking |

Use spacing to show what belongs together. A section heading should sit closer to its section than to the preceding one. Keep heading levels semantic and visual order consistent.

## Reading measure and wrapping

For Latin prose, begin around 60–75 characters per line and adjust to the font and task. In CJK text, inspect actual line length rather than copying Latin character counts. On large displays, bound long-form text while allowing tables and canvases to use wider space.

Use natural wrapping for titles and important descriptions. Truncate repeated summaries only when the complete value is reachable by keyboard and touch. Keep distinguishing information visible: two files named “Quarterly results…” need enough suffix or context to tell them apart.

A long identifier should wrap in a details view. Code can keep deliberate horizontal scrolling inside its own region. Avoid forcing the entire page to scroll sideways.

## Chinese, Japanese, Korean, and mixed text

Set the correct document or element language so fonts and line breaking can respond. Use a font stack with the intended script coverage. Inspect Chinese punctuation, Latin baselines, numbers, and bold weights together. Preserve the user's script and terminology.

Do not add manual spaces between every CJK character or use blanket negative tracking. Check line-start and line-end punctuation with the browser's language-aware layout. Test a full-width punctuation sentence, mixed English identifiers, and a long translated label.

W3C's [Chinese layout requirements](https://www.w3.org/TR/clreq/) explain punctuation placement, spacing, and line composition.

## Make numbers comparable

Right-align magnitudes in tables and keep units in column headings or consistently beside values. Use tabular numerals for timers, changing counters, and comparable numeric columns when the font supports them:

```css
.numeric { font-variant-numeric: tabular-nums; text-align: end; }
.prose { max-inline-size: 68ch; line-height: 1.65; }
.record-title { overflow-wrap: anywhere; }
```

Format separators, decimals, currency, and dates consistently with the audience's locale. Distinguish zero, missing, and unavailable values. Preserve enough precision for the decision without filling every row with insignificant decimals.

[MDN: numeric font variants](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/font-variant-numeric).

## Inspect the result

Check the actual typeface after fonts load, the fallback font, 200% enlargement, long labels, selected text, and the smallest supported viewport. Read a representative paragraph and compare a real table. Fix clipping and hierarchy before adding another font weight.
