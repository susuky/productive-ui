# Figma to code, with a portable design system

The handoff adds a reusable archive row to the working **回甘 Coffee Notes** application. Restore sits beside its record. The existing archiveNote(id), persistence and Undo paths own the behavior.

[Working implementation](app/) · [Independent Style Dictionary implementation](portable/) · [Actual Figma file](https://www.figma.com/design/jJAad3vKLOx6EpJ5dznh64)

[MASTER](design-system/MASTER.md) · [Typed tokens](design-system/master.tokens.json) · [Archive override](design-system/pages/archive.tokens.json) · [Before source](source-before/app/) · [After source](source-after/app/) · [Owned change](source.patch)

## Actual design handoff

The Figma file contains nine primitive colors, nine semantic aliases and three spacing/radius tokens. The archive page has a separate row-spacing override, from 20px to 24px. The reusable component 6:131 exposes bean, origin and taste properties and contains an imported Simple Design System button. Its fills, border and radius use shared variables.

The Product collection has one actual Journal mode. The Archive override lives in its own collection. The source export records the actual collection IDs, modes and alias bindings.

The existing long-record instance 12:77 and the browser component both measure **320 × 196px**. The browser renders that row inside a 360px viewport. The restore control is 44px high; row spacing is 24px and button radius is 5px. Figma uses Noto Sans TC / Noto Serif TC. The browser uses its installed Noto CJK families, recorded in the comparison.

| Figma component | Browser component |
|---|---|
| ![Actual Figma archive row](figma-component-320.png) | ![Actual browser archive row](code-component-320.png) |

## Operated behavior

The eight records are study-authored/sample coffee data. The long record was authored through the working application. The same actual exported records feed the before and after views.

| Operation | Observed result |
|---|---|
| Restore from the archive list | One actual click restores the selected record |
| Undo | All eight records equal the input data |
| Restore and export | Only the selected archive flag changes |
| Fresh browser, visible import and download | All eight records survive unchanged |
| Offline reload and archive navigation | Saved content and 24px page spacing render |
| Five viewport sizes, normal and two-times text | 20 before/after states; 2,570 raw font samples; zero final multiplier mismatches or horizontal overflows |
| Style Dictionary 5.8.0 | Both master and archive token builds exit 0 |
| Second working page | Emitted CSS supplies 20px journal spacing, 24px archive spacing and the forest action color |
| Second-page restore, Undo and download | All eight imported records remain exact |

Evidence: [original data flow](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/figma-handoff-20/journey-results.json), [independent consumer](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/figma-handoff-20/external-consumer-result.json), [equal-width geometry](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/figma-handoff-20/final/component-comparison.json), [full matrix](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/figma-handoff-20/final/matched-matrix.json).

## Reproduce the export

Run from the repository root:

    python3 skills/productive-ui/scripts/export-design-system.py docs/studies/figma-handoff/design-system/master.tokens.json --out /tmp/pui-master
    python3 skills/productive-ui/scripts/export-design-system.py docs/studies/figma-handoff/design-system/master.tokens.json --page docs/studies/figma-handoff/design-system/pages/archive.tokens.json --selector ':root[data-design-page="archive"]' --out /tmp/pui-archive

The exporter preserves typed DTCG values and semantic alias references. The archive source supplies its page-specific override.

Run the independent consumer from docs/studies/figma-handoff/design-system:

    npx --yes --package=style-dictionary@5.8.0 style-dictionary build --config style-dictionary-master.json
    npx --yes --package=style-dictionary@5.8.0 style-dictionary build --config style-dictionary-archive.json

The second page loads those generated CSS files. Its token-names.css maps existing application roles to emitted token names; color and spacing values come from the consumer output.

## Iteration record

The first candidate let long origin text expand the row excessively at two-times text. The final component and code constrain the list preview to two lines. The existing detail view retains the complete record.

The first operation probe matched the visible row action and hidden detail action, so no click was dispatched. The retry scoped the visible row and completed the actual data flow.

Figma screenshot URLs returned empty downloads in the execution environment. The tool's inline PNG response supplied the original pixels. A later proposed resize was rejected by automatic approval review over a possible private-content transfer. The final comparison reads the existing 320px instance and renders the browser at the same component width.

[Raw evidence](https://github.com/susuky/productive-ui/tree/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/figma-handoff-20) retains original failures, source exports, Figma operations and [replay code](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/figma-handoff-20/figma-replay.json).

## Specifications

- [DTCG Format 2025.10](https://www.designtokens.org/tr/2025.10/format/)
- [DTCG Color 2025.10](https://www.designtokens.org/tr/2025.10/color/)
- [Style Dictionary configuration](https://styledictionary.com/reference/config/)
- [Figma text maxLines](https://developers.figma.com/docs/plugins/api/properties/TextNode-maxlines/)
