# Paperform

Arrange a reusable sheet of stickers on A4 paper. The example project, Open studio, has two pages, Front and Spare. Each page is 210 × 297 mm with a 5 mm inset on every edge.

## Open the editor

Serve this directory with any static HTTP server. For example, run `python3 -m http.server 8000` here and open [http://localhost:8000/](http://localhost:8000/). For a hosted copy, keep the files together in a directory at any depth. The editor reads `sample.json` on first use.

## Arrange a page

1. Choose **Front** or **Spare** above the paper. Click a sticker on the sheet or in the list. The blue Studio pass has a flower and the date 2027-03-20. The pink one has a star and the date 2027-03-21. Swipe the sticker list sideways on a phone or use the arrow keys while a sticker in the list has focus.
2. Use **2×** for a closer view of the selection and **Fit** to see the page. Drag a sticker, tap a straight arrow to nudge it 1 mm, or enter **X** and **Y** in millimetres. These are the coordinates of the unrotated top-left corner, measured right and down from the top-left corner of the paper. Adjust **Width** and **Height** to resize the artwork.
3. Enter a rotation in degrees or use a curved arrow for a quarter turn. Positive angles turn clockwise around the sticker centre. Edit the text and optional printed date directly. On phones, these controls sit below the sticker list.
4. The dashed line marks the safe area. A red outline and an exclamation mark identify stickers that cross this line or overlap. Select a flagged sticker to see which other stickers it touches. Edge-to-edge placement is allowed.
5. After leaving a field, **Undo** or Ctrl/⌘+Z reverses the last move, edit, rotation or import. Use **Redo** or Ctrl/⌘+Shift+Z to replay it. You can undo up to 80 edits during the session.

## Save and reuse

Choose **Save** or press Ctrl/⌘+S. Reopen the same address in the same browser to resume the saved project, page and selection. A dot by the project name marks edits since the last save.

Open the project name menu at top left and choose **Export JSON** for a portable copy of both pages. In another browser, open the project name menu and choose **Import JSON** and open the file. Use **Save** to keep the imported project there.

## Print a sheet

**SVG** (in the project menu on a phone) downloads the current page as a standalone A4 vector drawing. **Print** opens the browser print dialog for that page. Use A4 portrait, actual size or 100% scale, no added margins, and turn off browser headers and footers. The artwork includes the sticker colours, graphics and text. Guides, selections and warnings stay in the editor.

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

See `sample.json` for a complete project. The editor uses local browser storage and has no build step or external dependencies.
