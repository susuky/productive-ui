# Atlas 384 — matched benchmark

## Fixed material

Baseline: `.artifacts/actual-refinement-369/after`, including its original Skill. The benchmark used an owned complete copy of that directory.

After: `.artifacts/actual-refinement-384/after`, carrying the complete 60-file Skill frozen from `docs/reviews/v08/skill-refinement-374/after`.

Both imported `inputs/complete-input-381.atlas`: 284 records, five attachments and nine drafts. The same full 2,371-character Notes content was used for the native typing comparison. No shortened fixture or deleted record was used.

Browser: Chrome for Testing 159.0.8154.6 at `/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome`. Xvfb display :384. All runtime ports were within 27300–27319.

## Direct comparisons

| Comparison | Before evidence | After evidence |
|---|---|---|
| True-open exercise menu, keyboard Enter at 320/root200 | before-exercise-menu-320-root200.json | 15-after-v2-exercise-menu-320-root200.json |
| Continuous sentence Undo/Redo and complete values | before-notes-native-typing.json; before-native-textarea-control.json | after-notes-native-typing.json; after-native-textarea-control.json |
| Full Workout and Notes sizing | before-sizing-suite-summary.json and individual raw states | after-sizing-suite-summary.json and individual raw states |
| Actual native Chrome 200% | before-v2-native200.json | after-v2-native200.json |
| Analysis 320 normal | before-analysis-320.json; screens/09-before-analysis-320.png | screens/23-after-final-analysis-320.png |
| Empty Traditional Chinese Plans entry | before-sidebar-zh.json | after-empty-sidebar-zh.json; empty-sidebar-both-text200.json |
| Japanese Health and grip | before-health-locale-replay.json | health-three-locales-save-reload.json and actual page/form screenshots |
| Analysis date/value navigation | Full preserved source series | analysis-date-volume-keyboard.json |

All paths in the evidence columns are relative to `evidence/v08/actual-refinement-384`.

### Text enlargement

Each version has eighteen Workout/Notes states: two surfaces × three widths × normal/root200/body200-fixed-root. The text helper records the original, requested and actual font size and line height for all relevant elements. Root200 doubles the root to 32 px; body200-fixed-root leaves the root at 16 px and doubles the relevant rendered text. CSS zoom remains 1.

The exercise menu has nine final open states. Health, Japanese grip and Analysis have additional full sizing captures. The initial final-analysis run retained an 8-pixel document overflow at 320/root200; the back/control reflow correction removed it. A later 390/root200 sample included an active toast outside the page area. The final settled observation is `after-stable-analysis390.json`: 517 elements, zero mismatch, zero element overflow and zero document overflow.

### Native browser zoom

The first native-zoom setup retained the wrong effective viewport size; those files are kept as `before-native200.json` and `after-native200.json`. The v2 setup explicitly recorded the actual CSS viewport at each requested width. The valid v2 observations are 1440, 390 and 320 CSS pixels, DPR 2 and CSS zoom 1. Both versions operated the complete Notes content, native Undo/Redo and save/reload.

### Real input

The evidence includes actual keyboard Enter for More, sequential keyboard text input, Ctrl+Z/Ctrl+Shift+Z, cursor movement, native metric/date controls, and Chrome touch events. Touch receipts record the hit target, bounding box and pointerType. The menu action replay opens the actual interfaces instead of inferring operability from rectangles.

## Useful-work coverage

Existing workouts, complete Notes, Finish, existing Plans, new scheduled Plans, Analysis date/volume, three Health locales, grip forms, native save, whole cold/offline work and two fresh recipients were exercised. Every original record/header/draft/media value is covered by the native reports. The completed 344-record native workspace preserves all resulting work for the reviewer.
