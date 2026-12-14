# Paperform

Arrange a reusable sheet of stickers on A4 paper. The example project, Open studio, has two pages, Front and Spare. Each page is 210 × 297 mm with a 5 mm inset on every edge.

## Open the editor

Serve this directory with any static HTTP server. For example, run `python3 -m http.server 8000` here and open [http://localhost:8000/](http://localhost:8000/). For a hosted copy, keep the files together in a directory at any depth. The editor reads `sample.json` on first use.

## Arrange a page

1. Choose **Front** or **Spare** above the paper. Choose a sticker on the sheet or in the list. On a phone, tap the selected name below the sheet to open the list, or use the up and down arrows to step through stickers in drawing order. The number, colour, motif and date help distinguish the two Studio pass labels. A covered sticker is always available in the list.
2. Drag the sticker or enter **X** and **Y** in millimetres. These are the coordinates of the unrotated top-left corner, measured right and down from the top-left corner of the paper. Adjust **Width** and **Height** to resize the artwork.
3. Enter a rotation in degrees or use a curved arrow for a quarter turn. Positive angles turn clockwise around the sticker centre. Edit the text and optional printed date directly. On phones, **Edit text** switches the bottom fields to the two printed lines. Choose **Done** to return to layout.
4. The dashed line marks the safe area. The selected sticker has a blue outline. Overlaps have red stripes. The list flags each affected sticker, including those that extend beyond the safe area. Choose the flagged count above the page to step through the affected stickers. Edge-to-edge placement is allowed.
5. The gap to the nearest sticker appears when the selection is clear. Gaps under 2 mm get an amber hint. For an overlap, narrow gap or unsafe position, **Move clear** searches for a new position on this page, keeping size, angle and other stickers fixed. It samples 1 mm shifts and the safe boundaries, first seeking 2 mm of space, then allowing edge contact. A tight space between those samples may require precise X and Y entries.
6. **Undo** or Ctrl/⌘+Z reverses the last drag, field edit, rotation or import. You can undo up to 80 edits during the session.

## Save and reuse

Choose **Save** or press Ctrl/⌘+S. Reopen the same address in the same browser to resume the saved project, page and selection. A blue dot in the header marks a changed project or selection. Use **Save** after changing the page or sticker to resume there later. On small screens, open **Project** for the full project name.

Choose **Project → Export JSON** for a portable copy of both pages and the current selection. In another browser, choose **Project → Import JSON** and open the file. Use **Save** to keep the imported project there.

## Print a sheet

**SVG** downloads the current page as a standalone A4 vector drawing. **Print** opens the browser print dialog for that page. Use A4 portrait, actual size or 100% scale, no added margins, and turn off browser headers and footers. The artwork includes the sticker colours, graphics and text. Guides, selections and warnings stay in the editor.

## Project format

The top-level JSON object has `version` (1), `name` and a nonempty `pages` array. Each page has a unique string `id`, a `name` and a nonempty `stickers` array in drawing order.

| Sticker field | Meaning |
| --- | --- |
| `id` | Stable string, unique within the page |
| `text`, `date` | Printed strings. An empty string leaves that line blank. |
| `color` | Six-digit hex background colour, such as `#2747cc` |
| `motif` | One of `bloom`, `spark`, `arc` or `prism` |
| `x`, `y` | Unrotated top-left coordinates in millimetres |
| `width`, `height` | Dimensions in millimetres, at least 0.1 each |
| `rotation` | Clockwise degrees about the centre |

Exports add an optional top-level `selection` object. Its `page` and `sticker` values are the IDs to select on import. Version 1 files without a selection open at the first sticker on the first page.

See `sample.json` for a complete project. The editor uses local browser storage and has no build step or external dependencies.
