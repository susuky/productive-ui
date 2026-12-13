# Paperform

Arrange a reusable sheet of stickers on A4 paper. The example project, Open studio, has two pages, Front and Spare. Each page is 210 × 297 mm with a 5 mm inset on every edge.

## Open the editor

Serve this directory with any static HTTP server. For example, run `python3 -m http.server 8000` here and open [http://localhost:8000/](http://localhost:8000/). For a hosted copy, keep the files together in a directory at any depth. The editor reads `sample.json` on first use.

## Arrange a page

1. Choose **Front** or **Spare** above the paper. Click a sticker on the sheet or in the list. On phones tap **List** to reach a covered sticker. The numbers refer to drawing order on this page. The two Studio pass labels have different colours and dates.
2. Drag the sticker or enter **X** and **Y** in millimetres. These are the coordinates of the unrotated top-left corner, measured right and down from the top-left corner of the paper. Adjust **Width** and **Height** to resize the artwork.
3. Enter a rotation in degrees or use a curved arrow for a quarter turn. Positive angles turn clockwise around the sticker centre. Edit the text and optional printed date directly. On phones the five numeric fields stay beside the sheet. Tap **Text** for the wording and date, then **Done**.
4. The dashed line marks the safe area. A red outline and an exclamation mark identify stickers that cross this line or overlap. Select a flagged sticker to see which other stickers it touches. Edge-to-edge placement is allowed.
   The comparison shows the selected sticker and the nearest sticker. Tap the second sticker to switch. Diagonal stripes show actual overlap or a cut beyond the safe line. The gap is the shortest distance between rotated cut rectangles. An overlap value is the shortest translation that would separate that pair. The indicator above the sheet selects the next flagged sticker.
   
   Below 3 mm, a tight gap is an advisory. **Space 3 mm** moves only the selected sticker to a tested position with at least 3 mm between it and all others. **Move inside** corrects a safe-area error. **Separate** clears collisions when a 3 mm gap was unavailable. If the offered moves do not fit, change the size, angle or position manually.

5. **Undo** or Ctrl/⌘+Z reverses the last drag, field edit, rotation or import. You can undo up to 80 edits during the session. **Redo** or Ctrl/⌘+Shift+Z reapplies an undone change.

## Save and reuse

Choose **Save** or press Ctrl/⌘+S. Reopen the same address in the same browser to resume the saved project, page and selection. A dot on Save marks changes. Once saved, selecting a different page or sticker updates the stored selection while the content is unchanged.

Choose **Project → Export JSON** for a portable copy of both pages. In another browser, choose **Project → Import JSON** and open the file. Use **Save** to keep the imported project there.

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

A portable export also has a top-level `selection` object with the stable page ID in `page` and the sticker ID in `sticker`. Version 1 projects without this field open on their first sticker. See `sample.json` for a complete project. The editor uses local browser storage and has no build step or external dependencies.
