# Paperform

Arrange a reusable sheet of stickers on A4 paper. The example project, Open studio, has two pages, Front and Spare. Each page is 210 × 297 mm with a 5 mm inset on every edge.

## Open the editor

Serve this directory with any static HTTP server. For example, run `python3 -m http.server 8000` here and open [http://localhost:8000/](http://localhost:8000/). For a hosted copy, keep the files together in a directory at any depth. The editor reads `sample.json` on first use.

## Arrange a page

1. Choose **Front** or **Spare** above the paper. Click a sticker on the sheet or in the list. The two Studio pass labels have different colours and dates. The number by each sticker is its place in the drawing order. On a phone, **Stickers** lets you pick a covered sticker without moving the one on top.
2. Drag the sticker or enter **X** and **Y** in millimetres. These are the coordinates of the unrotated top-left corner, measured right and down from the top-left corner of the paper. Adjust **Width** and **Height** to resize the artwork.
3. Enter a rotation in degrees or use a curved arrow for a quarter turn. Positive angles turn clockwise around the sticker centre. Edit the text and optional printed date directly. On phones, use **Edit text** for both lines and **Arrange** to return to the geometry controls. Tap the magnifier to zoom to a selection. Drag the blank paper to pan, then tap the fit icon to see the full page.
4. The dashed line marks the safe area. A red outline and an exclamation mark identify stickers that cross this line or overlap. Choose the flagged count to cycle through problems. The warning beside the selection links to the overlapping stickers by number. **Move clear** tries to place just the selected sticker within the safe area with 2 mm of clearance, then tries a tighter fit if needed. If space is tight, adjust the size or angle. Edge-to-edge placement is allowed. A positive gap under 2 mm is highlighted separately. **Space out** can widen it.
5. **Undo** or Ctrl/⌘+Z reverses the last drag, field edit, rotation or import. You can undo up to 80 edits during the session.

## Save and reuse

Choose **Save** or press Ctrl/⌘+S. Reopen the same address in the same browser to resume the saved project, page and selection. The page and selection also follow navigation between saves. A dot by the project name marks edits since the last save.

Open the project menu by selecting the project name in the top bar. Choose **Export JSON** for a portable copy of both pages and your current selection. In another browser, choose **Import JSON** and open the file. Use **Save** to keep the imported project there.

## Print a sheet

**SVG** downloads the current page as a standalone A4 vector drawing. **Print** opens the browser print dialog for that page. Use A4 portrait, actual size or 100% scale, no added margins, and turn off browser headers and footers. The artwork includes the sticker colours, graphics and text. Guides, selections and warnings stay in the editor.

## Project format

The top-level JSON object has `version` (1), `name` and a nonempty `pages` array. The optional top-level field `selection` contains `page` and `sticker` IDs. With no selection, the first sticker on the first page is selected. Each page has a unique string `id`, a `name` and a nonempty `stickers` array in drawing order.

| Sticker field | Meaning |
| --- | --- |
| `id` | Stable string, unique within the page |
| `text`, `date` | Printed strings. An empty string leaves that line blank. |
| `color` | Six-digit hex background colour, such as `#2747cc` |
| `motif` | One of `bloom`, `spark`, `arc` or `prism` |
| `x`, `y` | Unrotated top-left coordinates in millimetres |
| `width`, `height` | Dimensions in millimetres, at least 0.1 each |
| `rotation` | Clockwise degrees about the centre |

See `sample.json` for a complete project. The editor uses local browser storage and has no build step or external dependencies.
