# Label Sheet: cut-sheet checks

[Input CSV](field-kit.csv) · [Two-page A4 output](field-kit.pdf) · [Desktop](preview.jpg) · [320 × 568](short.jpg) · [Browser replay](../../../scripts/work-products/label-sheet-test.mjs)

Six inventory rows expand to 26 labels. On A4, the first page holds 24, including one PS-01 spare fuse; the other two PS-01 labels occupy the second page. Chromium's actual PDF layout produced two A4 pages. The downloaded HTML was opened in a separate offline browser context with JavaScript disabled. Printing it produced the same page count, paper size and extracted item text.

| Reproduction | Observed result |
| --- | --- |
| Start the same list at A4 slot 23 | The first page uses slots 23 and 24. The print file retains all 26 labels without marking used slots. |
| Choose US Letter, start at slot 10 | The first page contains one label. PDF output has four Letter pages. Reloading on sheet two restores that sheet and start position. |
| Import a Chinese TSV with the quantity before the code | Three labels from two rows, both codes kept. Exported CSV and the print file preserve the names and punctuation. Undo import restores the prior list. |
| Set a quantity to zero; reload; select the error | Printing stays disabled, the draft survives, and the editor selects the problem line. |
| Separate mobile replay, 320 × 568 | A 3 + 1 + 8 inventory entered with Chinese CSV headers starts at Letter slot 9. The first sheet holds two labels; the second holds ten. The offline HTML and its two 612 × 792 pt PDF pages contain all 12 names/codes as entered. |

## Responsive choices

On a 320 × 568 viewport, stacking the entire form above the paper put the first sheet 970 CSS pixels below the top of the page. Switching to a dedicated preview brings it to 251 pixels. The comparison used the same form, sample, font and paper. Desktop keeps the editing pane next to the page so changing a count immediately shows the result. [Carbon's grid guide](https://www.carbondesignsystem.com/building-blocks/foundations/2x-grid/overview) distinguishes making items larger from showing more items. Here the physical label grid must stay fixed; the workspace changes around it. [Atlassian's spacing guide](https://atlassian.design/foundations/spacing) informed the tighter field groups and larger space between list and paper controls. [Ant's layout guide](https://ant.design/docs/spec/layout/) informed the bounded editor next to the flexible preview.

The first 320-pixel text-enlargement check caught the import button extending 19 pixels beyond the viewport. The inventory heading and button now wrap. Replays covered 1440 × 900, 768 × 900, 390 × 844, 390 × 610 and 320 × 568, including both 200% text modes. A fresh Chrome context checked offline editing and reload. The PDF check uses Poppler's `pdfinfo` and `pdftotext`; no physical printer was used.

Run `node scripts/work-products/label-sheet-test.mjs` from the Productive UI root.

[Paperform in Arena](../../../arena/transfer-sixth/inputs/label-sheet/TASK.md) is the earlier manual sticker-positioning exercise. This tool takes a different input and produces a different handoff: counted inventory rows flow automatically into a partial first sheet and as many new sheets as needed.
