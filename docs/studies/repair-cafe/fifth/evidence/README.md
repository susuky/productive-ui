# Browser evidence

All captures come from the assigned app in headless installed Google Chrome, operated through Playwright against isolated local HTTP fixture servers. No supplied server was stopped.

## Result
- 35 main workflow assertions passed; 10 additional return/print/local-export checks passed.
- 6 rendered auditInterface states returned no findings or manual paint cases.
- 0 application page errors.
- At 390 × 660, 3 session records are fully within clipping bounds and pass the 5 × 5 pointer-reachability sample. In the comparison sheet, both records pass the same checks. Geometry is recorded in verification.json.
- The initial six records and their undo history match entered-work.json. Resolution changes only the released volunteer ID. Existing note text, time changes, filters, undo, CSV and shareable HTML were exercised.

## Matched views
- before-phone.png → after-phone.png (390 × 660, original entered fixture).
- before-edit.png → after-overlap.png (same Priya conflict and viewport, respective task surfaces).
- before-desktop.png → after-desktop.png (1440 × 900, original entered fixture).
- option-paired-tickets.png and option-timeline.png are the two actual exploration renders.

## Active states
after-saved.png, after-short-overlap.png, after-save-failure.png, after-cover-warning.png, after-narrow-overlap.png, after-landscape-overlap.png, after-long-title.png, after-clear-overlaps.png, after-handover.png, after-export.png, after-print.png.

## Reproduce
Run /home/nvidia/miniforge3/bin/python evidence/verify.py from this directory. It creates its own bounded fixture server and isolated browser context. verification.json contains the final results; additional-verification.json contains the extra checks. Actual downloaded files are mend-saturday-rota.html and mend-saturday-rota.csv.

## Corrections made during verification
The first verifier installation returned the quota-failure function to Playwright, which invoked it during setup. The corrected block installs the failure without invoking it; subsequent Save clicks exercise the app's real failed-write path and successful retry. verification-attempt-1.json preserves the first result. The initial 22 px radio audit finding was corrected to 24 px; the whole ticket remains the tap target. failed-probes.json also records the initial rejected absolute working-directory syntax and its successful project-relative correction.
