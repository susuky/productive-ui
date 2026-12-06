# Evidence map

All paths below are relative to:

`/home/nvidia/ping/productive-ui/evidence/v08/atlas-refinement-44`

## Matched visual evidence

| Interaction | Before | Candidate |
|---|---|---|
| Local login | before-01-login.png | release01-neutral-login.png |
| Recovery scope and session settings | before-03-workout.png | release02-neutral-workout.png |
| Last set completion | before-04-last-set-collapse.png | first-candidate-03-last-set-retained.png |
| Final-build mobile correction | — | release03-phone-last-set-recorded.png; release04-phone-last-set-correction.png |
| Meal fields, desktop | before-19-meal-desktop.png | after-32-meal-desktop.png |
| Custom food macros | before-18-food-macros-hidden.png | after-22-food-macros-direct.png |
| 320×640 meal, normal | before-meal-320x640.png | after-meal-320x640.png |
| 320×640 meal, 2× quantity | before-meal-320x640-2x-quantity.png | after-meal-320x640-2x-quantity.png |
| 320×640 meal, 2× note | before-meal-320x640-2x-note.png | after-meal-320x640-2x-note.png |
| 390×480 meal, normal | before-meal-390x480.png | after-meal-390x480.png |
| 390×480 meal, 2× quantity | before-meal-390x480-2x-quantity.png | after-meal-390x480-2x-quantity.png |
| 390×480 meal, 2× note | before-meal-390x480-2x-note.png | after-meal-390x480-2x-note.png |
| 320×640 workout, stable 2× editing | before-workout-320x640-2x-stable-edit-v2.png | after-workout-320x640-2x-stable-edit-v2.png |
| 390×480 workout, stable 2× editing | before-workout-390x480-2x-stable-edit-v2.png | after-workout-390x480-2x-stable-edit-v2.png |
| Automatic backup readiness | before-final-native-queued.png; before-final-native-ready.png | after-final-native-queued.png; after-final-native-ready.png |

Every screenshot has a same-stem text capture and JSON capture containing URL, viewport, controls, values, and geometry. Text enlargement files contain every captured element's original, requested, and actual typography.

## Workflow sequences

- Complete nine sets, save progress, reopen, and restore original state: `after-15` through `after-19`.
- Offline persistence and complete draft recovery: `after-25` through `after-29`, plus `draft-recovery-result.json`.
- Fresh authored food and meal values: `after-23`, `after-30`, `after-31`, and `native/authoring-result.json`.
- New sign-in and native restore: `after33` through `after40`.
- Production OAuth, read-only: `production-01-oauth-login.png`, `production-02-oauth-ready.png`, and `production-config-observation.json`.

## Complete native archives

The `native` directory contains original, baseline-after-workflow, candidate-after-workflow, new-sign-in, restored, fresh-authoring, and final-build archives. Each archive has its complete decoded NDJSON records, existing header, and export observation.

Use `native/comparison-summary.json` for the result, `native/record-by-record-full-comparison.json` for every complete data payload and field difference, and the `*-full-differences.json` / `*-all-native-rows-differences.json` files for unfiltered differences.

## Attempts and validation

- `actions.jsonl`: all persistent actor commands, browser messages, and outcomes.
- `failed-actions.json`: full traces for the four failed actor operations.
- `external-tool-attempts.json`: connector/orchestration attempts outside that actor.
- `validation`: first and final test/build logs, polling regression failure and pass, patch check, and results.
- `source-preconditions.json`: byte comparisons against the actual repository's baseline paths.
- `owned-runtime-cleanup.json`: normal exit of the four owned local servers.

The report identifies the early meal-detail captures, initial incomplete post-edit typography observations, the short-screen first candidate, and the transitional food capture. Those attempts remain preserved.

The adjacent `evidence-inventory.json` records the 397 evidence files present at package creation, including all 99 screenshots. Cleanup and final connector-attempt notes were written afterward.
