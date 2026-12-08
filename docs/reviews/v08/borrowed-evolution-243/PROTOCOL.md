# 243 builder protocol — frozen before first candidate render

Date: 2026-12-08. Role: builder of a successor to the sealed 240 V4 product. The 240 score and adoption conclusions remain unchanged. A fresh reviewer will judge this candidate.

## Product and scope

Use the original community-tool brief and all eight original tool records, long names, multiline notes and unfinished inputs. Retain the warm paper/green ledger identity.

Implement four observed gaps:
1. Correct an existing loan's person, contact, location, due date and note directly. Preserve the tool ID, loan identity fields present in the native record, started date, queue and complete historical entries. The original fixture's loans do not contain a separate loan ID; do not invent one.
2. Correct an existing reservation's person, contact and note directly. Preserve its ID, created date and exact queue position.
3. On phone, replace the detail dialog with its form, then return to that same detail and invoking control. Preserve unfinished inputs across back, Escape, reload and adjacent tasks.
4. Put concise success feedback and Undo in existing work areas. Do not add a persistent full-width notification row above the ledger.

## Before / after comparison

Baseline: byte-for-byte archived 240 V4 source, under baseline/. Candidate first render: candidate-v1/. Freeze both source trees and each executed runner in this experiment's evidence directory before execution.

Use a fresh browser profile for each version. Operate native buttons, fields, download and file chooser. Native exports are the authority for record values. Do not inject localStorage or seed unfinished input through storage. Inspect desktop 1440×900 and phone 390×844 native screenshots with identical data and UI states. Preserve the first candidate images and every failed result.

## Acceptance observations

- Baseline direct correction availability is recorded as observed, without a fake return/re-lend workaround.
- Loan correction changes only the requested loan fields. Saving a contact correction while the original overdue date remains unchanged must work. Compare all tools, history, queue, IDs and started date by value.
- Reservation correction changes only the selected reservation fields; compare complete ordered queues and all neighboring records.
- Preserve at least two unrelated unfinished forms, including the original long reservation note and new-tool draft. Export complete native files before and after correction.
- On phone, detail→reserve/edit/correction has exactly one open modal. Back/close/Escape returns focus to the precise originating button; reload resumes the same text.
- Continuous native typing → Control+Z → Control+Shift+Z restores the complete editing group in the existing editor; do not infer this from text matching alone.
- Actual app Undo restores tools and drafts after correction; redo correction through ordinary form input and save again.
- Success feedback leaves ledger position unchanged at normal desktop and phone sizes and remains usable in an active detail view.
- At phone 390×480 with 200% text in root and fixed-root modes, scroll/click each necessary form control and save; inspect real hit reachability and native exported values.
- Verify native export → UI clear to zero records → file-chooser restore → next correction, with exact restored bytes and neighboring drafts preserved.
- Exercise a real offline reload and edit using the existing service worker.

No new backend, defensive storage layer or unobserved product features. Any implementation correction follows an observed failure and gets a new preserved candidate version. Parent mechanically executes author-reviewed commands only; design and conclusions remain the builder's responsibility.

## Handoff

Deliver source, input, runner, raw exports, screenshots, results and a reproducible command. Provide a concise current-Skill patch suggestion only after reading the relevant current sections and checking for duplicate guidance. Do not assign a new product score in this builder task.
