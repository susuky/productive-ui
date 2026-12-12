# Contrast Ratio · Kestrel

Completed. Candidate frozen after testing. The static entry is candidate/upstream/index.html with candidate/upstream served as the root.

## Delivered files

- candidate/upstream/index.html integrates the palette, calculator, credits, and edit dialog.
- candidate/upstream/style.css lays out a single specimen matrix with row and column controls, compact phone views, and a reflowed 200% text layout.
- candidate/upstream/palette.js reads the provided colors, evaluates all nine combinations with the original Color class, saves explicit edits locally, offers one undo, and downloads numeric results from the saved palette.
- candidate/upstream/contrast-ratio.js retains the original contrast calculation, transparent range, WCAG interpretation, and numeric arrow helper. It coordinates pair URLs, pickers, fields and Swap with the view changes.

The provided color.js, palette.json, Incrementable module, logo, credits, licenses and original source material remain in the submission. All self-check materials are siblings of candidate.

## Observations

The first palette has 6 passes and 3 failures. All three failures use Muted. Changing it to #555555 passes on all three original surfaces. Trial colors remain in the calculator and URL. Downloading from a trial exports the entire saved palette. The matrix follows the calculator’s two-decimal downward display convention. The exported ratios use JavaScript numeric precision and pass uses the unrounded ratio.

The upstream 320 × 480 capture showed the footer covering part of Swap. The final control is above the preview and received nine taps at that size. The first enlarged-text check exposed horizontal overflow and the first axe pass found control-name mismatches. The final replay has zero reported findings in both automated audits and no page width overflow in either text enlargement mode.

## Verification

Node, installed Playwright and headless Chrome 152.0.7977.82 via the chrome channel, each run using a temporary static HTTP server bound to 127.0.0.1. The scripts close Chrome and the server on exit. Desktop used mouse and keyboard. Phones used touch and keyboard.

- study.cjs, direction.md, upstream*.png, two-studies.png and study-short.png capture the starting workflow and composition studies with illustrative numbers.
- render.cjs and first*.png / final*.png capture the matrix, edit dialog and calculator at 1440 × 900, 390 × 640, and 320 × 480. session.cjs supplies the local test environment.
- journey.cjs and journey.log exercise all nine pairs and Swap in each viewport, numeric arrow input, translucent background, precise output, URL reload, both color inputs, invalid drafts, cancellation, correction, surface edit, undo and reload. The saved native JSON downloads for initial, trial, corrected, reopened, and finalpair states were parsed independently against the expected identity, colors, and all nine recalculated ratios and decisions in each size.
- edge.cjs and edge.log cover rejected storage writes, retention after reload, all six individual palette edits, near-edge touch, Back and Forward. On white, #767775 passes at 4.500728255864489 and #767776 fails at 4.496170043611544.
- audit.cjs, firstaudit.json, secondaudit.json, finalaudit.json and the enlarged captures record the bundled interface audit, axe and 200% text checks with the root enlarged and fixed. The final checks cover all three views and sizes.

## Scope

No known blocking defects in the requested workflows. Palette persistence is per browser origin. Undo tracks the latest saved change in the open session. The Playwright color checks set the native input values, without operating a desktop color chooser. This was an independent build and self-review. No external reviewer participated.

## Timing

2026-12-12T11:00:11.212Z to 2026-12-12T11:09:35.884Z · 564.672 seconds of the 600-second soft budget. Wall time from the first remote UTC reading before opening task or guide through implementation, design studies, tool waits, browser checks, freeze and report preparation. Coordinator staged inputs, assigned guide and metadata before timing. No implementation help. Interruptions – none. Host generation time, tokens and cost were unavailable and remain null.
