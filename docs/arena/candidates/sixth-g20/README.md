# Paperform

Arrange a reusable sheet of stickers on A4 paper. The example project, Open studio, has two pages, Front and Spare. Each page is 210 × 297 mm with a 5 mm inset on every edge.

## Open the editor

Serve this directory with any static HTTP server. For example, run `python3 -m http.server 8000` here and open [http://localhost:8000/](http://localhost:8000/). For a hosted copy, keep the files together in a directory at any depth. The editor reads `sample.json` on first use.

## Arrange a page

1. Choose **Front** or **Spare**. Tap a sticker, or choose its number in **Stickers**. On a phone, tap the name and chevron below the paper to see the list. The two Studio passes differ in their number, motif, colour and printed date.
2. Drag on the sheet or edit **X** and **Y** in millimetres. They measure the unrotated top-left corner from the top-left of the A4 page. Edit **Width**, **Height** and **Angle** to resize or rotate the artwork. Positive angles turn clockwise around the centre. The curved arrows rotate by 90°.
3. Use the four-way arrow on phones to nudge the sticker in 0.1, 1 or 5 mm steps. On desktop the same controls are below Rotation. With a sticker row focused, use the arrow keys to move the selection.
4. Edit **Text** and **Printed date** in the inspector. On phones tap **Aa** to open these fields. Tap the active blue control again to return to the geometry fields.

## Fix a collision

The dashed line marks the 5 mm safe area. A red dot on a page means at least one sticker is flagged. Choose the flagged count above the sheet to list those stickers. Red numbers refer to the list, stripes mark overlaps, and a blue outline follows the current selection. Edge contact is allowed.

Tap repeatedly on a stack to cycle through its stickers. To move a completely covered sticker, select its row and drag from inside the blue outline. **Find space** moves the selected sticker to the nearest free position on a 0.1 mm grid, keeping its dimensions and rotation. When no position fits, the sticker stays put.

**Undo** or Ctrl/⌘+Z reverses a drag, field edit, rotation, nudge, move to free space or import. History holds up to 80 edits per session.

## Save and reuse

Choose **Save** or press Ctrl/⌘+S to keep both pages and your current selection at this address in the same browser. A blue dot by the project name marks unsaved changes. When there are no unsaved edits, switching pages or stickers updates the saved selection automatically.

Open the project name at the top and choose **Export JSON** to share the project. In another browser, choose **Import JSON** from the same menu. The recipient opens the same page and sticker. Choose **Save** to keep the imported project in that browser.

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

Exported files include an optional `selection` object with `page` and `sticker` IDs. Files without this object open at the first sticker on the first page. See `sample.json` for a complete project. The editor uses local browser storage and has no build step or external dependencies.
