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

## [Rail v3](third-v3-rail.patch) · Full timetable and Trip planner

The first night-rail-frontend-design-3 observation passed keyboard and responsive journeys, then stopped before checking the timetable records. Its Full timetable button opens the list; Trip planner returns to the route choices. The adapter recognizes those visible navigation names and uses the visible Full timetable heading to return. The original rail-v2 observation remains available. Timetable, favorite, transfer and downloaded-record expectations are unchanged.

The separate rail-v3 replay passed all twelve outcomes and retained the initial and active views at all three sizes.

## [Seat v6](third-v6-seat.patch) · Stable navigation Undo

The first seating-plan-candidate-3 observation passed ten outcomes. Keyboard and responsive workflows encountered both a persistent Undo in Plan tools and a transient Undo beside the latest status. The adapter selects the visible navigation button when it is unique, then checks the same restored assignments in the actual download. Other layouts retain the original visible-control lookup. The first seat-v5 observation remains available.

## [Seat v7](third-v7-seat.patch) · Cancel and compact Open

The first seating-plan-frontend-design-2 observation stopped where a dialog offered both Close and Cancel. The adapter uses the explicit Cancel action before a general close action. Its phone toolbar names the file action Open, so that exact visible label is now accepted alongside Open plan. The first seat-v6 record remains available. Expected assignments, transfer content and five-second settled captures are unchanged.

## [Rail v4](third-v4-rail.patch) · Return from Timetable

The first night-rail-candidate-2 observation passed the preserved timetable and favorites, keyboard and responsive journeys. Its navigation buttons do not use aria-pressed; after exporting the timetable, the adapter remained in that view. The existing heading-based return now recognizes both Timetable and Full timetable before choosing a train. The original rail-v3 observation is retained. Transfer waits, eligible services, saved-trip behavior and exact downloads are unchanged.

## [Seat v8](third-v8-seat.patch) · Waiting guests need an empty place

The seat-v7 replay of seating-plan-frontend-design-2 reached the refusal to place a waiting guest in occupied H4. Its dialog omits occupied seats and states that waiting guests need an empty place. The adapter recognizes that explicit refusal, then checks the unchanged full assignments and continues. The original seat-v7 replay is retained. No submitted source, action outcome or expected record changed.

## [Rail v5](third-v5-rail.patch) · Train buttons and service notes

The first night-rail-candidate-1 observation reached all three active layouts but did not open its Service note for S08 dialog. The keyboard lookup also selected the text within Onward train S04 instead of its named button. The adapter recognizes First train, Onward train and Second train prefixes, including when checking the complete eligible set. It opens a visible note control when the required note is not already displayed, reads the original multiline content, and closes the dialog. The first rail-v4 report remains available. Train eligibility, transfer minutes, favorites and full original-record comparisons are unchanged.

## [Palette v3](third-v3-palette.patch) · Shared colors and calculator trials

The first contrast-palette-frontend-design-1 observation passed ten outcomes. When changing Page, the adapter selected the original calculator's Background Page field instead of the visible Edit Page control. Its subsequent download correctly retained the shared white Page, producing the recorded mismatch. The shared-color editor now excludes the two known original calculator trial fields; calculator tests continue to exercise those fields directly. Both invalid Muted inputs also go through the shared-color editor. The first palette-v2 report is retained. The expected shared colors, nine raw ratios, persistence and isolation checks are unchanged.
