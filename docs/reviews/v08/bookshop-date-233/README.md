# Bookshop pickup dates — candidate 233

## Observed problem

The shipping source accepted a native reservation for Monday, 21 December 2026, while its receipt said the shop closes on Monday. The original observation is the `bookshop.receipt` field in `evidence/v08/ordinary-cold-224/strict-offline/continued-work.json`. That evidence is unchanged.

## Candidate

Only these shipping files have candidate changes:

- `app.js`: one pickup schedule drives public hours, new reservations and explicit rescheduling. Dates use the shop's time zone. Closed days, past dates and same-day pickup at or after closing are rejected. The entered date stays visible and saved in its draft. The existing feedback area explains the rejection and the submit control is disabled.
- `owner-config.js`: the existing Monday closure and 13:00–20:00 hours become a small structured default schedule.
- `evolution.css`: compact weekday checkboxes and native start/end time inputs occupy the existing pickup-hours field.
- `index.html` and `sw.js`: asset/cache versions identify the changed source.

The owner can still edit hours in the existing settings dialog. No new settings page is introduced. Blank reservation dates remain blank until the reader chooses a date.

Existing stored reservations and their original pickup snapshots are read unchanged. A historical date may remain unchanged while the reader's name, contact or notes are edited. An explicit date change uses today's shop schedule and refreshes that reservation's pickup snapshot. Legacy exports without a structured schedule use the published shop's default schedule for new work; their stored fields and historical snapshots remain intact.

## Exact source locations

- Thin working tree: `.artifacts/bookshop-date-233/candidate/refinement-18/`
- Before source: `evidence/v08/bookshop-date-233/source-before/`
- Candidate source: `evidence/v08/bookshop-date-233/source/`
- Patch: `evidence/v08/bookshop-date-233/source.patch`

Shared catalogue, font and base styles come directly from the existing `refinement-3` directory. Dependencies are shared from the repository. The canonical shipping tree has not been edited.

## Native replay

From the repository root:

```sh
node docs/reviews/v08/bookshop-date-233/replay.mjs native
```

Use a different final argument to retain another run in its own evidence directory.

The runner serves only the selected before/after sources and their existing shared assets on a fresh loopback port. It launches one headless Chromium instance, uses isolated contexts, and closes all contexts, the browser and the server in `finally`. Business changes use native inputs, checkboxes, keyboard actions, buttons and file import/export. DOM and IndexedDB evaluation only read observations. Browser time is fixed for the boundary cases.

The runner covers:

1. The original Monday defect through a real baseline reservation and receipt.
2. An upgrade with the complete native workspace retained.
3. A blocked Monday draft that survives reloading, then accepted Sunday 20 December and Tuesday 22 December.
4. Rejected new Monday rescheduling, plus an unchanged historical Monday whose notes can still be edited.
5. A real Tuesday reservation at 19:59 and rejection at 20:00 in an already-open form.
6. The Taiwan midnight boundary with a UTC browser and Traditional Chinese locale.
7. Native owner changes to Monday-open/Tuesday-closed, 14:00–18:30; reload, visible hours, new reservations, explicit rescheduling and the new cutoff all use that schedule.
8. Native full export/import and same-browser offline reload with all reservations, catalogue entries, schedule and chosen draft retained.
9. A separate fresh context imports the complete ordinary224 native bookshop input through the UI and exports it again. Every value is equal except the export timestamp, including original image data URLs and metadata.

Desktop, phone and narrow screenshots use 1280×900, 390×844 and 320×844. No review scores are read or targeted.

## Status

The final native-2 run passed all nine groups, and layout-3 passed all 12 matched states at 320, 390 and 1440 pixels with normal and 200% text. JavaScript syntax checks passed. First runs, their source, failures and visual iterations remain available. See HANDOFF.md for the final five-file integration handoff.

## Layout follow-up

The featured cover now follows its SVG view box or uploaded image ratio. The existing detail footer uses four columns for its four controls. Narrow horizontal spacing preserves readable controls with 200% text. Run node docs/reviews/v08/bookshop-date-233/replay-layout.mjs with a new run name to reproduce the matched before/after views and original native actions. Final evidence is in evidence/v08/bookshop-date-233/layout-3/.
