# Paperform

Arrange a reusable sheet of stickers on A4 paper. The example project, Open studio, has two pages, Front and Spare. Each page is 210 × 297 mm with a 5 mm inset on every edge.

## Open the editor

Serve this directory with any static HTTP server. For example, run `python3 -m http.server 8000` here and open [http://localhost:8000/](http://localhost:8000/). For a hosted copy, keep the files together in a directory at any depth. The editor reads `sample.json` on first use.

## Arrange a page

1. Choose **Front** or **Spare** beside or above the paper. Click a sticker on the sheet or in the list. On a phone, tap the selected sticker’s name and chevron to open the list. The number, artwork and printed date distinguish the two Studio pass labels.
2. Drag the sticker or enter **X** and **Y** in millimetres. These are the coordinates of the unrotated top-left corner, measured right and down from the top-left corner of the paper. Adjust **Width** and **Height** to resize the artwork.
3. Enter a rotation in degrees or use a curved arrow for a quarter turn. Positive angles turn clockwise around the sticker centre. Edit the text and optional printed date directly. On phones, use **Text** for the wording and printed date, then **Layout** to return to the measurements. The curved arrows work in both views.
4. The dashed line marks the safe area. A red outline and an exclamation mark identify stickers that cross this line or overlap. Select a flagged sticker for details or press the flag count to step through the problems. Stripes mark the shared area. **Move clear** moves the selection without resizing or turning it. It tries a 1 mm gap first and allows edge-to-edge contact when needed. If a sticker will not fit, reduce the size or change the angle. A clear sticker shows the nearest neighbour’s number and distance.
5. **Undo** or Ctrl/⌘+Z reverses the last drag, field edit, rotation or import. The other arrow or Ctrl/⌘+Shift+Z redoes the edit. You can undo up to 80 edits during the session. While editing text, use normal text undo. With the selected list row focused, use the arrow keys to nudge 1 mm, Shift for 10 mm or Alt for 0.1 mm.
6. Use **+** and **−** to inspect detail. Drag blank paper to pan. The percentage button returns to **Fit**. Zoom changes only the editor view.

## Save and reuse

Choose **Save** or press Ctrl/⌘+S. Reopen the same address in the same browser to resume the saved project, page and selection. A blue Save button and a dot by the project name mark edits since the last save. Selecting a sticker on an unchanged project remembers your place. Save edits and imports explicitly.

Choose **Project → Export JSON** for a portable copy of both pages. In another browser, choose **Project → Import JSON** and open the file. Use **Save** to keep the imported project there.

## Print a sheet

On phones, open **Project** for SVG and Print. **SVG** downloads the current page as a standalone A4 vector drawing. **Print** opens the browser print dialog for that page. Use A4 portrait, actual size or 100% scale, no added margins, and turn off browser headers and footers. The artwork includes the sticker colours, graphics and text. Guides, selections and warnings stay in the editor.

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

Exports include an optional top-level `selection` object with `page` and `sticker` IDs. Original version 1 files without it start at the first sticker. The saved browser format and storage address are unchanged.

See `sample.json` for a complete project. The editor uses local browser storage and has no build step or external dependencies.
