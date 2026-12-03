# Layout: give work the screen

## Find the space that matters

Identify the primary working region before changing CSS:

| Product | Working region | Supporting controls |
|---|---|---|
| Editor | Document or canvas | Formatting, navigation, properties |
| Support console | Conversation and reply composer | Assignment, status, customer details |
| Record browser | Result table and selected record | Search, filters, batch actions |
| Analytics | Plot and comparison context | Time range, grouping, series |
| Transcript tool | Readable transcript | Playback, language, search |

Compare the region's usable height with the viewport at the same zoom.
Exclude obscured content under sticky bars and overlays.
When multiple regions contribute to the task, measure them separately.

A useful comparison might say:
"At 1440 × 900, the document begins at y = 132 after removing two repeated headers."
Fill in the values from the rendered interface.

## Spend height deliberately

Use a compact app header and one task toolbar where the task permits.
Place the screen title, useful scope, and actions on the same row.
Let advanced filters expand on demand.
Keep persistent warnings only while they change the user's next action.

For every permanent horizontal band, ask what decision it enables.
Merge bands with the same purpose.
Remove standalone rows for duplicate buttons, repeated navigation, and decorative summaries.

Preserve the primary content's scrolling.
Use independent pane scrolling only when the panes support different simultaneous tasks.
Keep a visible relationship between a selected list item and its detail pane.

## Build hierarchy with fewer containers

Use alignment and spacing before adding a border or background.
Avoid placing every heading, metric, paragraph, and table inside its own card.
Reserve containers for separate interaction units or independently meaningful sections.

Use consistent widths for recurring columns.
Align numeric columns for comparison and keep units clear.
Use consistent line height and a predictable selected-row treatment.
Allow long content to wrap where reading it is part of the task.
Truncate only when the full value is reachable by focus, touch, or opening the item.

## Choose the composition from the task

- **List → detail:** keep a stable list and detail region on wide screens; navigate between them on narrow screens.
- **Editor:** keep the document central; place properties beside it or behind a contextual control.
- **Table:** retain columns needed for the primary decision; offer secondary details without hiding the row's identity.
- **Form:** group fields by the decision being made; keep labels visible; place errors with their field.
- **Dashboard:** put the question, relevant value, and comparison close together; demote unrelated totals.

Use the task's reading order as the DOM order.
Avoid CSS arrangements that make keyboard focus jump around the visual layout.

## Adapt to short screens and phones

Test a short desktop viewport as well as a wide one.
Remove ornamental height before reducing the working region.
Allow controls to wrap or move into a meaningful menu.
Keep the main action reachable when the software keyboard is open.

On phones, choose which pane is active.
Make returning to the list preserve filters and location.
Use touch targets and spacing appropriate to the expected input.
Keep all primary actions usable without hover.
Test text enlargement and long translated labels.

WCAG 2.2's target-size minimum uses 24 × 24 CSS pixels with defined exceptions.
For important touch controls, aim for the larger 44 × 44 target.
Use actual hit areas, not just icon dimensions.
Source: [W3C target size guidance](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html).

## Finish checks

- The first screen shows meaningful work and its entry point.
- Primary controls remain visible at the intended screen size.
- Secondary actions share an existing toolbar or menu.
- Text and focus remain readable with the chosen density.
- Long names and larger data sets preserve the layout.
- Resizing does not detach a dialog, tooltip, or selected item from its context.
- The mobile keyboard does not cover the field or action needed to finish.
