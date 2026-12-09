# Typography: give content a recognizable voice

## Start with a real specimen

Before choosing a family or scale, render the longest common title, a paragraph, a navigation item, a button, a numeric column, and the scripts the product uses. Compare fonts at equal apparent size. Inspect lowercase height, punctuation, ambiguous characters such as I/l/1, and numeral width.

Keep the existing family when its rendered working state suits the product. For new work, choose appropriately licensed font files and supported weights with a specimen of the actual content. Make the decision instead of asking the user to name a typeface. Keep the license and source beside bundled assets. An official family such as IBM Plex provides distinct Sans, Condensed and Mono roles; choose the roles the task needs.

| Desired reading behavior | Type treatment to try | Inspect |
|---|---|---|
| Frequent scanning and editing | One highly legible UI family, distinct medium weight, tabular figures where needed | Dense labels and similar numbers remain easy to distinguish |
| Reading and interpretation | A text face with comfortable paragraph rhythm; a contrasting display face if useful | Several paragraphs, emphasis, links, footnotes, and quotations |
| Editorial discovery | Expressive display type paired with quiet captions and controls | The headline retains its character at narrow widths |
| Technical creation | UI family for navigation; monospace for code or aligned tokens | Delimiters, indentation, selected text, and mixed prose |
| Multilingual work | Families with compatible script coverage and apparent size | CJK punctuation, Latin baselines, fallback glyphs, and bold weight |

Use contrast between roles deliberately. A condensed title can give a catalogue character while its controls stay familiar. Reserve monospace for content whose character positions matter.

## Build the scale around the task

Choose a small set of roles, then render them together. For a new work interface, try 15–16 px body and controls, 14–16 px records, 12–13 px secondary metadata, and 22–28 px page titles. For long reading, start at 17–19 px with more leading. These are initial choices, not an obligation to use every size.

Give the main content a clear advantage over navigation. Use weight, spacing, and placement before adding another size. If every label is semibold, return routine labels to regular weight and reserve emphasis for the active object and decisive value.

A reading-oriented web specimen:

```css
:root {
  --font-ui: system-ui, sans-serif;
  --text-ui: 0.9375rem;
  --text-reading: 1.125rem;
}
body { font-family: var(--font-ui); font-size: var(--text-ui); }
.display {
  font-size: clamp(2.25rem, 1.3rem + 3.6vw, 5rem);
  line-height: 1.04;
  letter-spacing: -0.035em;
  max-inline-size: 14ch;
  text-wrap: balance;
}
.prose { font-size: var(--text-reading); line-height: 1.65; max-inline-size: 68ch; }
.numeric { font-variant-numeric: tabular-nums; text-align: end; }
.display:lang(zh), .display:lang(ja), .display:lang(ko) {
  letter-spacing: normal;
  line-height: 1.2;
  max-inline-size: 16em;
}
```

Use rem-based sizes to respect browser preferences. Balance short headings when supported; keep editable paragraphs stable while people type. [MDN documents text wrapping behavior](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/text-wrap).

## Make the typography feel finished

Set paragraph measure from actual reading. Start around 60–75 Latin characters per line; inspect CJK prose in full-width characters and adjust to the content. Let tables and canvases use their own wider region.

Place a heading closer to the content it introduces than to the previous section. Align captions, labels, and values to shared edges. Optically center an icon beside text after checking the icon's visible shape; its bounding box may contain unequal empty space.

For a variable font with an optical-size axis, retain `font-optical-sizing: auto` so glyph design can adapt to size. Declare the actual supported weights. Wait for font loading to settle, then inspect the browser’s rendered-font report for the title, prose, numeric values and active input. Include mixed-script fallback glyphs. For a native textarea, inspect its rendered text or user-agent shadow content when the outer element reports no glyphs. Record the actual painted family and file request before finalizing wraps. A local alias should retain its real family name. Keep bundled fonts available during the product’s intended offline return. See [MDN: optical sizing](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/font-optical-sizing).

Use natural line breaks for important titles. Compare the same heading with a realistic long name and enlarged text. Give its content the required measure before allocating space to a supporting illustration; adapt the display scale and illustration together while retaining readable body type. A deliberate display break belongs to a specific composition; re-evaluate it on small screens and in translation. Keep short record IDs and their prefixes together; let genuinely long identifiers wrap or scroll inside a dedicated detail region. Truncate repeated summaries only when the full value is reachable by keyboard and touch; preserve distinguishing names or suffixes.

## Set numbers and mixed scripts carefully

Right-align comparable magnitudes and use consistent decimal precision. Keep the unit in a column heading or consistently beside the value. Use tabular figures for changing counters and aligned numeric columns; retain proportional figures in prose when they read better. Distinguish zero, missing, and unavailable values. Let numeric groups keep their value and unit together. Give their columns an intrinsic or text-relative minimum so 200% text can reflow into fewer columns; inspect the narrowest phone with real multi-digit values instead of shrinking the numbers to preserve a fixed column count.

Set the correct language, such as `lang="zh-Hant"`. Check the intended regional glyphs, opening and closing punctuation, Latin names, and full-width marks. Preserve the user's terminology. Avoid manually inserting spaces between CJK characters or applying Latin display tracking to whole CJK paragraphs. [W3C Chinese Layout Requirements](https://www.w3.org/TR/clreq/) provides the underlying composition guidance.

Use language-aware segmentation for a word count that includes scripts without spaces. [Intl.Segmenter](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Segmenter) provides word boundaries and meaningful word segments. Exercise the displayed count with complete original CJK and mixed-script paragraphs.

## Worked transformation and acceptance

A research screen has a 36 px “Library” heading, 18 px card titles, faint 12 px authors, and a 16 px reading pane. The visual priority sits on navigation.

For a reading-desk direction, reduce the library heading to 22 px, set the selected article title to 28–32 px, give its prose 18 px with a bounded measure, and use 14 px readable index entries with aligned metadata. Keep the current family. Inspect whether the selected article now leads, the index remains scannable, and the long title wraps cleanly.

Read several paragraphs and compare a real table at normal size. Then inspect loaded and fallback fonts, long translations, 200% enlargement, and the narrowest supported viewport. Reject clipping, ambiguous numerals, or hierarchy achieved by making necessary text too faint.

Design influence: [Jakub Krehel's Skills](https://github.com/jakubkrehel/skills), particularly the focused typography and interface treatments.
