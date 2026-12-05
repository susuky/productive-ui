# Pottery registrations · refinement 5

Source frozen at **2026-12-05T11:33:54.369749+00:00**.

## Changes

- Added a scoped service worker for offline reload.
- Full notes expand and collapse in the existing roster cell.
- Date/time and place status share a disclosure at the registration opening; the long course title remains available.
- The original new-course button becomes 繼續課程 when a real draft exists. Unchanged defaults do not create a draft.

## Recorded work and results

- The original candidate reproduced ERR_INTERNET_DISCONNECTED. P5 reloaded offline with the authored course present.
- The 3,608-character note was expanded, read exactly and collapsed with Enter.
- At 390x640 and true 2x, the name input moved from y497.17 to y280.91px; course context height moved 241.78 to 103.81px.
- The full course and registration drafts continued after reload. Actual work included a waiting student, phone edit to 0912 882 602, cancellation, promotion, Undo and restoration. JSON and CSV were downloaded. Fresh UI readback matched course note, name, phone, full student note and waiting student. CSV parsing found the complete note as one field.
- The earlier promoted:false result checked an assumed feedback substring. Its result remains. A subsequent actual roster/action observation showed one promotion action before, none after promotion and one after Undo.
- All five normal viewport widths matched. The 2x form captured 93 rendered elements including HTML, with no ratio mismatches.

## Evidence

Evidence root: evidence/v08/plain-brief-pottery-refinement-5/

- raw/P-fresh-ui-values.json
- raw/csv-readback.json
- raw/P-promotion-ui.txt
- raw/session.jsonl
- screenshots/before-P-*
- screenshots/after-P-*
- downloads/

The evidence retains actual downloads, paired screenshots, original input and timestamped operations. Each candidate has source-before, source-after, a unified source.patch and source-freeze.json. No new rating was assigned.
