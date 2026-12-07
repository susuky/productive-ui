# Actual Training Atlas integration 157

The 17 frozen frontend changes from evolution153 are integrated into the actual Training Atlas repository and deployed through its existing service. The deployed entry files are `index-FXbymzyU.js` and `index-D-pXb_OW.css`. The public browser loaded both entries with HTTP 200 and no page errors at 2026-12-07T06:17:43Z.

## Source and configured units

The integration retains all actual-source preimages and complete postimages under `evidence/v08/release-checks/integration-157/`. Sixteen files match the frozen builder source exactly. SetLogger has one additional correction: its km/min defaults apply only when a distance/time exercise has no explicit stored unit. A local user selection still overrides the initial display. The actual domain stores `distanceUnit` and `timeUnit` directly on exercise data.

The focused native UI replay imported the complete original149 archive, edited the running exercise to explicit m/s, opened its existing session, and observed 5200 m / 2160 s. Switching to km/min displayed 5.2 / 36. Entering 5.3 / 37 and clicking the actual Save action, then reloading, displayed 5300 m / 2220 s. The native whole-backup export contains the same canonical values and explicit m/s settings.

The initial Enter press left an explicit unsaved edit. Its screenshot and observation remain in evidence; it was never counted as a successful Save.

The native archive has 33 domain records plus its header frame and both original images, 11,259 B and 20,448 B. Both complete image byte sequences match the original. Every raw record difference is retained: account owner bindings, the deliberately edited exercise settings and their native default fields, the one running set, and associated revision/update timestamps. The Monday session used in the recording comparisons is unchanged.

## Actual recording comparison

The normal and true 2× captures use the same complete Monday session from the original149 fixture. Root inspected all four baseline frames and the integrated desktop and enlarged phone frames. Root font remains 16px and zoom remains 1. All five integrated captures have zero horizontal overflow; all three doubled-text audits have zero missing rendered descendants and zero font or finite-line-height mismatches.

| Viewport and text | First editable field before | Integrated153 | Change |
| --- | ---: | ---: | ---: |
| 1440×960, normal | 312.15625px | 310.1875px | −1.96875px |
| 1440×960, 2× | 457.984375px | 481px | +23.015625px |
| 390×480, normal | 290.890625px | 291.265625px | +0.375px |
| 390×480, 2× | 314.609375px | 395.171875px | +80.5625px |

The enlarged short-phone header consumes additional working height. This observed regression is retained as an optimization item. The paper recording composition, visible programme-week selection, complete contextual rationale and native editing fixes are separately documented in the [frozen evolution153 handoff](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/atlas-evolution-153/README.md).

## Build and deployment

Actual TypeScript completed with exit 0 in 30.482 seconds; Vite completed with exit 0 in 11.683 seconds. The build is `.artifacts/release-integration-157/dist-integrated-actual`.

Static deployment copied 342 files and switched the index/service worker through the existing service. The service PID and start state, process environment and configuration bytes remained unchanged. The backend was not restarted. No actual application git operation or database write was performed by deployment.

The upstream root and both entry assets match the built files byte for byte. Production configuration reports devAuth false; an unauthenticated sync pull returns 401. The independent public browser loaded the current entry files with no page errors.

The native lifecycle evidence from the exact builder candidate includes the full 33-record online/fresh and whole-browser cold/fresh transfers, both complete images, real middle-of-text Undo/Redo, and the original 1 ms Save/reload failures and corrected retained-draft outcomes. Actual integration adds its source/build, configured-unit and rendered-UI checks; it does not relabel the builder evidence.

## Inspect and replay

- `integrate-build.py`: actual frontend integration and build.
- `configured-unit-correction.patch`: the additional explicit-unit correction.
- `actual-source.patch`: complete actual-source changes.
- `capture-integrated-atlas.py`: deterministic recording captures and text audits.
- `deploy.py`: the completed static deployment.
- `update-gallery.py`: four matched public recording pairs; all prior 459 view objects remain unchanged.
- Evidence: [integration157](https://github.com/susuky/productive-ui/tree/main/evidence/v08/release-checks/integration-157).
- Native focused result: [configured-units-native-verification.json](https://github.com/susuky/productive-ui/blob/main/evidence/v08/release-checks/integration-157/configured-units-native-verification.json).

The fresh independent reviewer161 received only the frozen integrated build and neutral runtime instructions after sealing its own workload and scoring rules. Its verdict is separate from this implementation report.
