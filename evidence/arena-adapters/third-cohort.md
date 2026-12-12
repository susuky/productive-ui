# Third cohort browser adapters

The [frozen outcomes](../../arena/third-cohort/protocol.json) and first submissions are unchanged. Each patch below is cumulative against the original evaluator in Git revision `d024f80b1`. Each replay has a new ID and points to its first submission through `replayOf`. Keep first observations and subsequent replays separate from the number of submissions.

## [v2](third-v2.patch) · Seat selection and timetable navigation

The first supper observations stopped at overlapping names. Undo included a guest's name, the selected guest could have a shortcut to the same place as a table button, and one layout used a dialog with a separate Swap places action. The adapter follows the guest name and party, scopes the target to the open dialog or table and records disabled place labels or the empty-place choices. It distinguishes Open plan from Download plan. The same exported records, waiting list, aisle and undo outcomes are checked.

The rail adapter opens the Timetable and Plan trip views and follows Change first train or Change onward train from a saved itinerary. It records enabled onward services and checks the waits for each eligible train. It distinguishes a saved-trip restore action from a download.

| First ID | v1 passed / unassessed | v2 passed / unassessed |
| --- | --- | --- |
| seating-plan-candidate-2 | 2 / 10 | 12 / 0 |
| seating-plan-frontend-design-3 | 1 / 11 | 12 / 0 |
| night-rail-frontend-design-2 | 1 / 11 | 12 / 0 |

All three reports retain six views each, the original generation and timing fields, action records and each downloaded file. The frozen first submissions and these replays have no demonstrated failed outcome in these observations.

## [v3](third-v3.patch) · Settled seating plan views

The v2 mobile captures showed both automatic swap confirmations over the seating plan. At 320 × 480 in Chrome 152.0.7977.82, we performed the frozen swap and sampled visible fixed messages immediately and at one-second intervals. Both messages remained visible through the third second. The message in seating-plan-frontend-design-3 had disappeared by the fourth second and the one in seating-plan-candidate-2 by the fifth.

For the protocol’s incidental-notice rule, the seating adapter now leaves the application untouched for five seconds between the active workflow and its screenshot, on every viewport and for every design. The report records `method.activeSettleMs`. The original v2 captures remain available. The rail and calculator adapters retain their previous revisions.

Both v3 seating replays passed all 12 outcomes. The automatic confirmations were absent from all four narrow active captures.

## [Seating v4](third-v4-seat.patch) and [v5](third-v5-seat.patch) · Import confirmation

The original seating-plan-candidate-1 run on v3 recorded four passes and eight unassessed outcomes. The disabled G4 destination read “Not an aisle”. Recognizing that reason in v4 allowed the sequence to reach the import step. Eleven outcomes passed and the open check failed. The reopened file showed P03 at W3 instead of W4.

A browser inspection after choosing the file exposed an “Open this plan?” dialog. The v4 action record showed a reload before confirming. In v5 the adapter uses Open plan inside that dialog when present. The separate replay confirmed all eleven assignments, moved P11 from H2 to G4 and checked that every other field stayed intact. All twelve outcomes passed. The five-second active capture interval stayed unchanged.

## [Palette v2](third-v2-palette.patch) · Workspace navigation

The original contrast-palette-candidate-1 observation recorded four passes and eight unassessed outcomes. Both Palette and Download JSON for all nine saved palette results matched the attempted return to the workspace. The adapter prefers the exact tab name and distinguishes an edit control from an undo action. The v2 replay passed all twelve outcomes. The downloaded Muted on Page decision is false at 4.49979546274635, true after correcting Muted at 4.542224959605253, and false after editing Page at 4.10899554672178. The formula, threshold and file comparisons are unchanged.
