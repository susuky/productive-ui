# Atlas v08 — iteration 6

The Sleep heading remains on one line at 320 px, with the existing period, add, coach and health-menu controls on the same row. The actual preview and main web builds include the change.

## Evidence and decision

The cold review found the Chinese title wrapping into two separate lines. Before, the 28 px heading received a 49 px-wide slot and occupied 67.19 px vertically. At widths up to 350 px, the final heading uses 22 px, the period target is 40 × 44 px, and the remaining tools retain 44 × 44 px targets. The rendered Chinese title now occupies 26.39 px vertically. At 390 px and desktop, the existing title sizes remain in effect.

Three actual browser prototypes were compared. A 24 px title with a 40 px period control fit Chinese but overlapped a temporary English “Sleep” capacity probe by 2.91 px. The 24/36 alternative fit both; the chosen 22/40 alternative keeps a wider period target. The English probe replaced the DOM label temporarily to measure capacity; it was not a full translated application session. All measurements and the first failed assertion remain in [prototype-header.json](prototype-header.json) and [prototype-first-failure.txt](prototype-first-failure.txt).

| Original observed 7-day screen | Updated 7-day screen |
|---|---|
| ![Original narrow sleep heading](before-sleep-320.png) | ![Updated narrow sleep heading](after-sleep-320-7day.png) |

The same synthetic account, 320 × 568 viewport and fixed time are used. The original observation captured synchronization in progress; the later capture shows the synchronized state. [before-header.json](before-header.json) and [matched-after.json](matched-after.json) retain the geometry and route.

## Verification

[verify.py](verify.py) ran against the normal preview build: **18/18 checks passed**, with no runtime page error.

- One-line title, no title/control overlap, no horizontal overflow, and usable target sizes at 320 × 568, 390 × 640 and 1440 × 960.
- Actual period and add-sleep dialogs open and cancel at 320 px.
- Existing health menu opens and closes using the keyboard.
- Sleep-stage selection responds to ArrowRight.
- Existing main 3001 and preview 3015 services return HTML with HTTP 200.

[results.json](results.json) contains every check. Both normal Vite builds exited 0: [preview](build-preview.txt), [main](build-main.txt). Existing chunk-size warnings remain in the logs.

## Source

Only apps/web/src/components/HealthNavigation.css changed in this iteration. [source.patch](source.patch) is relative to the exact existing dirty file, retained in source-before/. The final file is in source-after/. No training data, saved layout choice or application Git history was changed.
