# Equipment loans · refinement 4

Source frozen at **2026-12-05T11:33:54.369749+00:00**.

## Changes

- Long equipment names have two-line previews and an expand/collapse control in the existing selection row.
- Tab and Shift+Tab advance between date/form controls; native arrow-key date editing remains available.
- Existing equipment illustrations gained framed backgrounds, and focused date fields gained clearer visual treatment.

## Recorded work and results

- At 390x640 the selection row moved 93.5 to 67px; at true 2x it moved 341 to 112px. Expanding it displayed the exact full name.
- Old Tab stayed within borrowed-at for three events. New Tab moved borrowed-at to due-at to loan-note. Arrow keys changed 2026-12-12 to 2026-12-13 and restored it.
- The original long name, borrower and 3,608-character body were entered through the UI. Draft close/reload/continue, edit/continue, cancelled return and completed return passed.
- Actual JSON download and fresh UI import retained full edited note, borrower, long gear name, due date 2026-12-12 and returned state. Offline reload passed.
- All five normal viewport widths matched. The 2x form captured 83 rendered elements including HTML, with no ratio mismatches.

## Evidence

Evidence root: evidence/v08/plain-brief-gear-refinement-4/

- raw/G-fresh-ui-values.json
- raw/original-edit-command-failure.json
- raw/session.jsonl
- screenshots/before-G-*
- screenshots/after-G-*
- downloads/

The evidence retains actual downloads, paired screenshots, original input and timestamped operations. Each candidate has source-before, source-after, a unified source.patch and source-freeze.json. No new rating was assigned.
