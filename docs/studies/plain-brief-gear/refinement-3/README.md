# Jieguang — refinement 3

Ready: http://127.0.0.1:5840/studies/plain-brief-gear/refinement-3/app/

Unchanged loan inspection now leaves **新增借出** available. Draft persistence compares editable values with the saved loan or the empty new-loan form. Reverting a real edit clears that draft. A pending new draft survives inspection of an unchanged existing loan. Legacy unchanged G2 drafts are retired; genuine G2 edits remain available exactly.

The existing gear-name entry now has a persistent green underline, distinguishing it from the adjacent borrower label. It keeps the same location, accessible name and keyboard/touch behavior.

## Observed before and after

The actual cold19 loan backup was imported through the application. G2 created a draft on unchanged edit close and changed the primary action to 繼續填寫. G3 returns to 新增借出 in the same sequence, in the change-then-revert sequence and after each enlarged editor close.

Matched viewports: 1440 × 900, 390 × 640, 320 × 568 and 390 × 480. The frozen cold19 body-and-descendants method snapshots all fonts and resolved line heights before assigning their doubled absolute px values. Before: 112/112 exact fonts and line heights. After: 113/113 exact fonts and line heights. No page-width overflow occurred. The gear title's computed decoration changes from none to underline; the borrower remains ordinary text. Actual touch opens the record and keyboard Enter activates the entry.

## Operated continuity and files

Blank close, unchanged edit close, revert, genuine edit draft, new draft, reload/resume, new save/Undo, edit save/Undo and return/Undo all completed. Original gear, loan, IDs, dates, substantial bilingual notes and item relationships remain exactly equal after recovery. Actual old-version navigation separately verifies legacy draft compatibility.

Real JSON downloads were imported into fresh contexts and compared exactly. The original file format and data fields are retained. The documented workspace audit reports zero findings, and explicit-selector portable measurements preserve the same visible record count and workspace geometry at matched 1440 × 900, data and zero scroll.

## Preserved failures and concrete follow-up

The first rapid new-loan attempt exposed scheduled dialog autofocus moving a later equipment-name input into the borrower field. Its screenshot, field values and failure are preserved. A run waiting for the application's actual requested focus completed. G3 now captures the intended focus node and applies scheduled focus only while the user has not moved focus elsewhere; delayed close focus also respects a newly opened dialog. The original no-pause continuity script was then rerun unchanged against this source. Its final result and downloaded-file roundtrip are recorded in focus-repair-verification.json.

A separate return probe initially searched for the visible word 歸還 as the complete accessible name. The actual button includes borrower context; the observed row action completed return/Undo. The failed locator and corrected operation remain in the log.

Changed JavaScript syntax and repository checks passed. Source changes: app/app.js and app/styles.css. source.patch, verification.json and provenance.json are frozen alongside this report. Raw evidence: evidence/v08/plain-brief-gear-refinement-3/. G2 and its frozen verdict remain unchanged; no new score, commit or push was made.
