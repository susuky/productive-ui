# Paperform

Arrange a reusable sheet of stickers on A4 paper. The example project, Open studio, has two pages, Front and Spare. Each page is 210 × 297 mm with a 5 mm inset on every edge.

## Open the editor

Serve this directory with any static HTTP server. For example, run `python3 -m http.server 8000` here and open [http://localhost:8000/](http://localhost:8000/). For a hosted copy, keep the files together in a directory at any depth. The editor reads `sample.json` on first use.

## Arrange a page

1. Choose **Front** or **Spare** above the paper. Pick a sticker on the sheet or in **Stickers**. On phones, the list button beside the current sticker opens the same numbered list. Compare the number, colour, motif and date to tell similar labels apart. Tap a shared spot to cycle through overlapping stickers. Dragging that spot moves the selected sticker.
2. Drag or enter **X** and **Y** in millimetres. These are the unrotated top-left coordinates from the top-left of the page. Outside a text or number field, press an arrow key to move 1 mm or Shift+arrow to move 0.1 mm. **Width** and **Height** are also in millimetres.
3. Set the angle in degrees or use the curved arrows for quarter turns. Positive angles turn clockwise about the centre. On phones, **Text** switches to the two printed lines and **Done** returns to the geometry fields.
4. The dashed inset is the 5 mm safe area. Blue marks your selection. Red dashes flag problems and diagonal stripes show shared areas. On a clear sticker the footer shows its nearest neighbour and the gap in millimetres. Touching edges are allowed.
5. Choose the flagged count to step through problems. The overlap button selects the first listed neighbour. **Find space** tries clear positions along the edges of other stickers and the safe area, moving only your selection. If none fits, try a different position, size or angle. Use **+** to zoom toward the selection, scroll the paper to pan and press the centre zoom button to fit the full page.
6. **Undo** or Ctrl/⌘+Z reverses a drag, edit, rotation, nudge, placement or import. The session keeps the latest 80 edits.

## Save and reuse

Changes, page and selection are saved locally in this browser at the current address. **Save** or Ctrl/⌘+S writes immediately and clears the dot indicating changes since the last explicit save.

Open the project name menu and choose **Export JSON** to share both pages with the active page and selection. In another browser, choose **Import JSON** from that menu and open the file.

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

Portable exports include optional top-level `page` and `sticker` strings holding stable IDs. Projects without these fields open on their first sticker. See `sample.json` for a complete project. The editor uses local browser storage and has no build step or external dependencies.
