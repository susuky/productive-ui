# Product and design decisions

## Working brief

Person and goal: one camera owner needs to see which friend holds each camera or lens.
Useful first action: record a loan, creating the gear in the same form when needed.
Completed result: the active list names every outstanding item, borrower, loan date and expected return; an individual item can come back while the rest stay borrowed.
Device: desktop and 320–430 CSS pixel phones, including short viewports.
Must survive: actual saved loans, item identity, partial returns, complete notes, search/navigation, unfinished loan draft, reload, backup and restore.

## Chosen direction

The borrowed equipment dominates a warm paper ledger. Dark green aligned names and calm date columns express a personal equipment log; a yellow aperture mark ties the identity to photography. The first action is “新增借出”.

Two original compositions used the same three loans at 1280 × 820 and 390 × 740. Route A aligns equipment, borrower, date and return action. Route B groups each borrower in a separate white card. Both first actions opened the lending form in the browser. Route A was selected after viewing the actual screenshots: equipment names can be compared down one edge and the phone shows more of the next loan. The large borrower cards introduce more repeated framing for this small personal inventory.

The production version replaces prototype glyphs with original SVG camera/lens drawings, preserves all deciding facts on phones, and adds a complete editing/return flow.

## Reference actually inspected

Source page: https://culturedcode.com/things/
Official product screenshot: https://culturedcode.com/things/2024-01-20/images/whatsnew-collage-io60.png
Official detail image: https://culturedcode.com/things/2024-01-20/images/meettheallnewthings2-io75.jpg
Saved under evidence/reference-things-* and inspected at normal preview size.

Observed craft: the Today list places the task identity and its completion affordance together; its project view uses quiet metadata and common alignment rather than framing every item. The phone retains actual tasks in the first frame.
Task advantage pursued here: a real equipment loan has item identity, borrower and return state; the app keeps these together and supports a body plus lens returning separately.

Reference images are evidence only. No reference image, external font or third-party visual asset is included in the app.

## Implementation

Plain HTML/CSS/JavaScript and browser storage. Shared tokens and primitives live in app/styles.css. Saved inventory/loans and the unfinished loan form have separate state. Native dialog owns form focus and scrolling; its actions remain in its own footer. Data utilities share the existing header menu. The default app starts with no invented personal records; the optional example has separate storage.

## Evaluation record

No numerical scores or simulated reviewer verdicts. Actual browser results, captured views, found defects and repairs are recorded in run-log and evidence.

## Finish observations

The final desktop and phone list, editor, enlarged-text editor, failed-write sheet and long-content detail were inspected as rendered images. Both composition thumbnails were also retained and viewed. The ledger still gives equipment names a stable leading edge; its phone form now retains the title, visible field labels and its own completion action at full viewport width. No reference image is used inside the app.
