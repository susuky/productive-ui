# Atlas 495 — native comparison entry

## Source association

- Baseline 492: `.artifacts/atlas-density-492/source`.
- Candidate 495 destination: `.artifacts/atlas-navigation-495/source`.
- Prepared changes: [PREPARED.json](PREPARED.json).
- Preparation receipt: [PREPARED-CHECK.json](../../../../evidence/v08/atlas-navigation-495/PREPARED-CHECK.json).
- Original complete input: `evidence/v08/release-checks/current-refinements-456/natives/atlas463/441-original-active.atlas`.

Use the same original native input and ordinary UI in isolated recipients for the before/after comparison. The prepared patch changes six UI owner files. Root's existing controller supplies the build, runtime, and screenshots.

## 1. Program management at 320 px

**Entry:** Plans → Plan library → December Base — three calm mornings → Week 1. Use 320 × 568, page scrolled to its initial position.

Expected candidate structure:

- The existing page-toolbar overflow, `.plan-page-tools`, contains Program notes, Edit program, and Delete program while this program is selected.
- Program notes appears under the same existing condition: the program has a note or a progression/readiness/missed-session rule.
- The program heading has its existing title and metadata. It has no separate management button group.
- The metadata paragraph uses the program heading's available width. The week count, session count, and date range can wrap naturally without a neighboring Notes/Edit/Delete column.
- Week tabs and Add day template/Add session retain their existing behavior.

Open Program notes and read its content. Open Edit program and return. Open Delete program and cancel through the existing confirmation. These actions should close the toolbar menu and open the same native dialogs as before.

**Capture:** the initial 320 px program viewport and the opened existing toolbar menu. Compare the first visible session position and metadata width at the same viewport and state. Check desktop once for the same operation placement.

## 2. Calendar secondary actions at 390 px and 320 px

**Entry:** Plans → Calendar → December 2026 → the original Saturday session. Its name is Saturday — Mixed C before the unfinished draft is saved, and Saturday — west room equipment plan after that existing draft is saved.

Expected candidate structure:

- A planned card has two direct buttons: Use workout and Reschedule.
- Its third direct control is the existing `ActionMenu` component, with the accessible name `Schedule actions: <current plan name>`.
- Replace and Skip are children of that menu. Skip has no standalone row in the card.
- At a narrow container, the action area uses two flexible columns and one 44 px overflow column. Existing disabled conditions, reschedule logic, and status writes are retained.

Open Replace from the menu and return through the existing dialog. Check Escape closes the menu and restores focus to its trigger. If exercising Skip, use the existing All status view and Restore to return the same session to Scheduled.

**Capture:** the closed action row and the opened menu at 390 × 844 and 320 × 568. The closed row should fit the card's available width, and the menu should remain inside the visible viewport.

## 3. Plan identity during long-note work

**Entry:** Program Week 1 → Resume draft on the Saturday session → Plan notes. Resume the actual imported draft; keep its existing name.

Expected candidate behavior:

1. With the name field visible, the original modal title remains.
2. Scroll through the long note until `.plan-identity` leaves the visible scrolling area.
3. The existing modal `header > h2` displays the current name, including the restored draft name. No additional header or row is inserted.
4. Scroll back to the name field: the original modal title returns.
5. The heading stays one visual line. Its DOM text retains the full name; CSS handles the visual ellipsis.
6. Save stays in the existing fixed completion area.

The observer watches the real name block. Check the transition at the scrolling body's top edge, including the point at which the last part of the name is clipped below the fixed header. The dialog's accessible name changes with the existing h2; a driver should address the current dialog rather than assume it is always named Edit plan.

Use the native textarea to read its complete value, append a short continuation, save, reload, and return through the program. Compare the entire saved value with the complete original value plus the continuation. The note ref callback, native textarea element, form extraction, persistence, and save handler are unchanged by this patch.

**Capture:** before scrolling, the lower part of the long note with the current name in the fixed header, and the reopened saved note. Use 320 × 568 as the primary constrained view and confirm 390 px and desktop behavior.

## Runtime result

The preparation uses FILE/API only. Build and native comparison outcomes belong in REPORT.md after root provides the observed results. The independent 487 first responses, scores, reports, and manifest remain fixed.
