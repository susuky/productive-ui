# Atlas evolution 196 — source and visual evidence ledger

## Scope

This ledger belongs to builder196. The sealed189 review, rubric, corpus and score files remain unchanged. Source exploration here began after the separate builder assignment. The baseline is actual KTQI captured at13:29 UTC; current candidate is CIt. The fixed source inventory and four-file pre/post manifest identify the delivered source bytes without a new digest mechanism.

## Source material used

The preserved operational source reads are under `.artifacts/atlas-evolution-196/source-read/`:

- `apps/web/src/App.tsx`; `components/ActionMenu.tsx`, `BackupBundles.tsx`, `WorkoutForm.tsx`, `WorkoutForm.css`, `ui.tsx`.
- `lib/api.ts`, `context.ts`, `google-drive-bundle.ts`, `media.ts`, `offline-backup.ts`.
- `pages/Training.tsx`, `Training.css`, `Plans.tsx`, `Plans.css`, `PlanEditor.css`, `PlanLibrary.tsx`, `PlanLibrary.css`; `styles/foundation.css`.
- `packages/storage/repository.ts`, `packages/domain/backup-manifest.ts`, `packages/domain/types.ts`.
- `scripts/build-paths.ts`, `scripts/offline-worker.ts`, `scripts/package-third-party-notices.ts`, `tsconfig.json`.

These files were used for their relevant form, action, storage, serialization, worker and build paths. The final fixed-source inventory additionally lists all build inputs; inventory does not claim a line-by-line review of every copied file. The four-file unified patch was read in full. The existing repository serialization explicitly removes its IndexedDB storage `key` field from native RecordRow output; complete domain values were compared separately, and the initial false comparison remains.

The neutral runtime launcher from185 was used solely to create private auth/database/media state and serve the assigned frontend with read-only backend source. No actual Atlas Git, source, database, environment or configuration was written, and no actual service was restarted. All execution occurred as bounded children of root's existing managed driver.

The frozen test inputs include the small `appearance.ts` dependency captured after the original TS2307. Its provenance is in `11-fixed-test-inputs.json`; it is outside the four-file UI patch.

## Original complete inputs

- Read-only185 reconnected86-record native file: `evidence/v08/atlas-evolution-185/exports/final-019-reconnected-full-training-atlas-ea9bb5dc-ab0a-4eb3-86c5-2acff226e3aa.atlas`.
- Original83-control draft: `evidence/v08/atlas-evolution-185/raw/final-020-reconnected-full-draft-all-draft-fields.json`.
- Original6779-character note: `evidence/v08/atlas-cold-189/corpus-original.json`, `longBody`6748 plus `revisionSuffix`31.
- Both185 original PNGs and189 original route PNG were viewed and compared as full bytes. The original media files were not rewritten.

## Screenshots personally inspected

Paths below are relative to `evidence/v08/atlas-evolution-196/screenshots/`. Captures are original; none was cropped, redrawn or synthesized.

| Original image | Observed evidence |
|---|---|
| `before-003-note-1440.png` | Baseline112px native note area, complete form/actions surrounding it. |
| `before-003-note-390.png` | Same short baseline note viewport at phone width. |
| `before-003-note-390-text2x.png` | Enlarged descendant text, small original editing area. |
| `before-003-menu-390-closed.png`, `before-003-menu-390-open.png` | Completed action named Reuse despite attachment action inside its panel. |
| `after-002-note-390.png`, `after-002-note-390-text2x.png` | v1 increases readable native note area. |
| `after-002-note-browser200.png` | v1 wide/short native200 failure retained. |
| `final-002-note-1440.png` | Same complete note has a substantially larger desktop reading/editing area; footer remains visible. |
| `final-002-menu-390-closed.png` | Existing action footprint now shows More. |
| `final-002-menu-320-open.png` | Existing attachment option is reachable; this capture contains a menu-entry animation/translucent text, so it is not used as a settled typography reference. |
| `final-002-phone-short-close.png` |320×568 Close reachable after the form scrolls. |
| `final-002-browser200-save-focused.png` | Original Playwright screenshot artifact retained; native-window captures below provide the final visual check. |
| `after-011-touch-note-320x568.png` |272.625px native note region; the screenshot precedes the subsequent Close scroll/Space interaction. The separate hit/inside receipt proves that final control position. |
| `resume-008-fresh-offline-restore.png` | Native UI confirms90 records and3 attachments restored in the independent account. |
| `after-012-phone-first-save-ready.png` | Actual first Save plan button is fully visible at390×844. |
| `after-007-offline-attachment.png` | Pending image filename/status are visible. This view shows a pending placeholder; it is not evidence of a rendered image thumbnail. |
| `final-020-native200-window.png` | Whole owned Xvfb display: Chrome app window, readable original note, all three footer actions fully visible. |
| `final-023-native200-window.png` | Final CIt native200 view: Close, Discard draft and Save new version fully visible; native translation bubble is outside the dialog. No control is obscured. Keyboard Close then succeeds. |

The original media were also inspected directly:185 bench-setup image1200×800,185 hotel-carry image1200×800,189 route image800×400.

## Metric and action records checked

- `raw/before-003-result.json`, `raw/final-002-result.json`: matched6779-character measurements.
- `raw/final-002-native-undo-redo.json`: complete native editing values.
- `raw/final-002-browser200-keyboard.json`: actual Tab sequence, full button rectangles/hits, Enter firstSave.
- `raw/after-010-draft-field-comparison.json`:83 actual/83 expected, exact.
- `raw/after-011-touch-phone-proof.json`: full input/Undo/Redo values at390×844,320×740,320×568.
- `raw/after-011-touch-close.json`, `raw/after-012-phone-save-hit.json`: real Close/Save rectangles and hits.
- `raw/final-019-native200-capture.json`, `raw/final-020-native200-window.json`: preserved earlier false gate included hidden0×0 picker controls.
- `raw/final-022-pre-navigation.json`: about:blank and navigator offline before first app navigation; no196 server.
- `raw/final-022-native200-capture.json`, `raw/final-023-native200-window.json`, `raw/final-023-visible-actions.json`: final direct CDP/native-window and offered-action checks.
- `raw/final-023-keyboard-close.json`, `raw/final-023-result.json`: complete note/domain records/outbox preserved, actual Space Close, native100 reset.
- `10-complete-native-proof.json` and full `raw/native/*-comparison.json`: complete native records/order/metadata,18 full-media-byte comparisons, queue and expected difference ledger.
- `raw/after-013-interrupted-native-full-differences.json` and `raw/after-014-exact-domain-equality.json`: all original interrupted payload differences retained; only the storage key is omitted by native serialization.
- `raw/control-017-resume-result.json`, `raw/control-021-chrome152-result.json`, `raw/cft-018-completed-exports.json`: both clean browser controls and actual original-profile completed exports.

## Closure

`12-closure-and-freeze.json` is the authoritative final PID/port/disk/disposable-state receipt. `operations.ndjson` retains stage starts, errors, browser/server/Xvfb exits and original download events. Original `.crdownload` files are available at the [historical release revision](https://github.com/susuky/productive-ui/tree/af86070e68417c0d305a4a725a20a40cea198f64/evidence/v08/atlas-evolution-196/exports) with their original names.
