# Design decisions: isolated followup after cold review 22

## Goal and evidence used

A new user should see the product’s purpose and a useful next action immediately. Familiar tasks should retain their record, draft and recovery behavior. Readable type and full authored content take priority over a visually tidy crop.

The implementation uses the repository’s productive-ui skill and its quality-frontier, art-direction, typography, refinement, frontend-engineering, layout, interaction and measure references. The exact input skill is saved before editing. The original cold-review records and actual downloads supply every populated comparison. Local visual references are the existing P course ledger’s clear object relationships and A’s coffee-specific reading composition.

## G: two rendered structural directions

| Direction | Structure | Actual render and operation | Decision |
|---|---|---|---|
| Ledger | Borrowed-item, borrower and due-date headings remain above a compact empty row; the page action opens the normal lending form. | Desktop and phone renders; the form opens and accepts the original long borrower. | Retained as a working alternative. Its main object is still empty at first use. |
| Direct entry | The first screen starts the record with a real borrower input; selecting equipment continues in the existing lending form. | Desktop, phone and 2× renders; typed borrower survives reload, two authored items and notes survive draft reopening, offline creation and partial-return Undo complete. | Selected. The first view performs a task and establishes a handoff relationship. |

Both directions retain actual inventory and borrowing history. The selected design uses deep green column headings and plain paper rows for the populated ledger. Existing equipment symbols identify camera/lens types. The first-use illustration, repeated promise and duplicate first action were removed.

In the return dialog, the action title stays fixed. The borrower moves into a native disclosure inside the scrollable content. Opening it gives the complete name the full available width. Existing gear disclosures and the original three-paragraph handoff note remain available. The fixed footer has one confirmation action; the existing close control retains dismissal.

The first mobile card treatment narrowed the text and increased wrapping. The final mobile rows use their original usable width. A later alignment pass gives desktop headers and rows the same inline inset; the borrower column shares the exact x position in 1440 and 1024 px renders.

## P: names and decisions stay close to the roster

The existing per-course and per-person menu buttons now say 管理. The actions stay in their established rows. A waiting-only course starts with its waitlist; an empty regular roster appears only when there are no active registrations of either kind.

The collapsed long title remains a two-line heading. Opening it creates a native reading dialog with the original full title and its existing type size. Closing returns focus to the same title button and leaves the roster’s DOM, disclosures and scroll position intact. The original date/time, capacity, course notes, promotion and cancellation relationships remain in place.

## A: finish the existing interaction

The frozen deduction identified three footer actions in a small editor. The prior close icon and 先放著 footer button both kept the draft. The new header explicitly says 先放著, and the duplicate footer action is removed. Header padding is fitted to retain the existing height at 2× while keeping a 44 px target.

The coffee cover, filter illustration, warm paper, tasting text and recipe metrics remain. The frozen review found those relationships useful and distinctive. Reducing that established reading composition solely to change the appearance would have removed useful identity; there was no observed content failure requiring that change.

## Retained corrections

- A test expected 選擇器材 → after a two-item draft reload. The actual UI correctly changed to 繼續填寫. The raw timeout, observed screen and corrected continuation remain; the borrower, both items and all three note paragraphs were then verified.
- The first G mobile row inset and first A pause-button padding are retained in iteration-1 captures. Final renders preserve the original mobile row width and editor-header height.
- The first highlighted G header and its row had different inner widths. The raw geometry and original image remain; the final column positions align.
- The broad P phone audit counted five contrast findings in the offscreen selected course list while detail was active. Returning through 課程 showed the actual list and a zero-finding visible-list audit. No product change was made for the offscreen state.

No new reviewer score is assigned. The original cold verdict and original benchmark remain frozen.
