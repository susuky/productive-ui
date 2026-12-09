# Atlas 369 — comparison materials

The unique candidate is `after`. The complete baseline is `before`; `alternative-b` is the retained rendered alternative.

## Actual first screens

All filenames below are relative to the iteration369 evidence directory. Desktop is 1440×900; mobile viewports are 390×844 and 320×844.

| State | Composition A2 | Composition B3 | Final A |
| --- | --- | --- | --- |
| Empty | `after-browser/composition/empty-A2-{1440,390,320}.png` | `variant-b-empty-browser/composition/empty-B3-{1440,390,320}.png` | `restore1-browser/composition/empty-final-v3-{1440,390,320}.png` |
| Complete inherited workspace | `after-browser/composition/populated-A2-{1440,390,320}.png` | `variant-b-browser/composition/populated-B3-{1440,390,320}.png` | `after-browser/composition/populated-final-v3-{1440,390,320}.png` |
| Final workspace after both transfers | — | — | `restore2-browser/screens/final-233-today-{1440,390,320}.png` |

The baseline first-screen and current-flow captures are in `before-browser/screens/`. The A2 source snapshot is in `docs/composition-A2/`. Full A/B source and build directories are retained.

## Functional evidence

- Finish route and Notes: `after-browser/finish-flow.json` and `screens/finished-workout-*.png`; the set count correction is `cold-browser/logged-set-settled-correction.json`.
- Analysis: the `after-browser/actions.jsonl` analysis entries and `screens/analysis-*.png`.
- Health: `after-browser/health/`.
- RPE: `before-browser/body200-before.json`, `after-browser/rpe-desktop-body200-after.json`, and `cold-browser/text200/`.
- Native/whole cold: `whole-shutdown.json`, `cold-browser/initial-about-blank-offline.json`, `cold-browser/first-sw-navigation.json`, `native-save/`, and `exports/`.
- Full comparisons: `comparison-index.json` and `full-comparisons/`; decoded complete frames and media are retained.
- Two empty transfers: `restore1-final-browser/`, `restore2-browser/` and the empty/full native exports.
- Every original draft: `restore2-browser/readback/`.
- Final exact shutdown: `final-shutdown.json`.

The author record is `DELIVERY.md`. Original observations and first failures are kept under their original filenames.
