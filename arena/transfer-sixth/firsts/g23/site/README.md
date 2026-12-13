# Paperform

Arrange a reusable sheet of stickers on A4 paper. The example project, Open studio, has two pages, Front and Spare. Each page is 210 × 297 mm with a 5 mm inset on every edge.

## Open the editor

Serve this directory with any static HTTP server. For example, run `python3 -m http.server 8000` here and open [http://localhost:8000/](http://localhost:8000/). For a hosted copy, keep the files together in a directory at any depth. The editor reads `sample.json` on first use.

## Arrange a page

1. Choose **Front** or **Spare**. Select a sticker on the sheet or in **Stickers**. On phones, tap the current sticker name and chevron below the sheet to open that list. It includes covered and off-page stickers. Match the sticker number, colour, motif and date to tell identical wording apart.
2. Drag the sticker or enter **X** and **Y** in millimetres. They locate the unrotated top-left corner relative to the paper’s top-left. The four direction buttons move 1 mm at a time. Outside inputs, use the arrow keys for 1 mm or Shift and an arrow for 10 mm.
3. Set **Width** and **Height** in millimetres. Enter clockwise degrees in **Rotation** or **Angle**, or tap a curved arrow for a quarter turn about the sticker centre. On phones, **Text & date** opens the printed content and **Position** returns to geometry.
4. Use **+** and **−** to zoom around the selected sticker. Scroll from blank paper to pan. The four-corner button fits the page.
5. **Undo** or Ctrl/⌘+Z reverses one drag, field edit, nudge, rotation, automatic move or import. The editor remembers up to 80 edits during the session.

## Check spacing

The blue outline follows the selection. The spacing readout measures the closest distance to another sticker, including at an angle. Touching edges are allowed.

The dotted line marks the 5 mm safe area. Red outlines identify every sticker with an overlap or margin violation. Stripes show the affected area on the paper. Choose the flagged count to move through affected stickers, or follow an underlined sticker name to inspect its neighbour.

**Find space** moves just the selected sticker to the closest clear position inside the margin. It preserves the size, angle and artwork. When no such position exists, try a different angle or size. Use the 1 mm arrows to add a gap when edges touch.

## Save and reuse

Edits and selection changes save automatically in this browser at the current address. A dot next to the project name marks pending changes. Choose **Save** or press Ctrl/⌘+S to write immediately. Existing browser saves keep their project, page and selection.

Open the project name at the top and choose **Export JSON**. In another browser choose **Import JSON** from that same menu. The copy includes both pages and opens at the same sticker. Undo an import to return to the previous project.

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

Exports also carry an optional top-level `view` object with the active `page` and `sticker` IDs. Older files open at the first sticker of the first page. See `sample.json` for a complete project. The editor uses local browser storage and has no build step or external dependencies.
