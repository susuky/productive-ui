# Evidence index — Kanso cold review 339

Project root: `/home/nvidia/ping/productive-ui`

Review: `docs/reviews/v08/kanso-cold-339/REVIEW.md`

Sealed verdict: `docs/reviews/v08/kanso-cold-339/verdict-sealed.json`

Exact reproduction and full required inputs: `docs/reviews/v08/kanso-cold-339/REPRO.md`

Unless noted, names below are relative to `evidence/v08/kanso-cold-339/`.

## Judgment and first exposure

- `docs/reviews/v08/kanso-cold-339/criteria-sealed.json`: criteria before entry.
- `docs/reviews/v08/kanso-cold-339/first-view-sealed.json`: original 7/10, wow=false.
- `01-first-empty-1440.png`: first native product view.
- `docs/reviews/v08/kanso-cold-339/setup.json`: exact candidate archive, complete native input, runtime versions and owned boundaries.

## Native full outputs — private

| File | Purpose |
|---|---|
| private/empty-main-native.zip | Initial main installation: genuinely empty |
| private/prewrite-native.zip | Full workspace after original reading, before new work |
| private/export1.zip | First full native export; pending-sync offline paragraph omitted |
| private/empty-import1-native.zip | First new installation: 0 notes/history/media/drafts |
| private/import1-received.zip | Exact received native output before further work |
| private/export2.zip | After meaningful new handoff and original-note correction |
| private/empty-import2-native.zip | Second new installation: all 0 |
| private/import2-received.zip | Second received native output before final reading |
| private/final-native.zip | Final native output after all final UI reading/downloads |
| private/main-reopened-synced-native.zip | Original-profile online reopening control; offline paragraph included |

Each ZIP is the actual browser download. Extracted complete values beside it enable direct inspection. No truncated workspace or placeholder media was substituted.

## Full UI reading and actual downloads

- `private/initial-full/` and `private/initial-full-waited/`: original full note values, first history pass and corrected awaited history pass.
- `private/final-ui/`: full visible text, HTML and all version-panel pages for all 16 final notes; complete draft values in `draft-full.json`.
- `private/final-downloads/`: actual browser downloads of all 11 note attachments and the original draft file.
- `75-final-<note-id>-top.png` / `-end.png`: native per-note captures.
- `76-final-native-reading-summary.json`: per-note title, complete text length, version counts/pages and media equality.
- `79-final-read-aggregate.json`: 16 notes, 39 versions, 64 version pages; 10 original note attachments plus original draft attachment directly equal.
- `87-authored-work-preservation.json`: all 20 long-form and all 8 handoff input paragraphs present in final UI.
- `80-new-work-continuity-check.json`: separate missing offline paragraph across the first export and final migration.

## Complete comparisons

- `private/migration1-complete-comparison.json`, `private/migration2-complete-comparison.json`: every business field and native file, explicit attachment physical-path mapping, direct byte comparisons.
- `74-migration1-summary.json`, `74-migration2-summary.json`: 0 unexplained differences in each native migration.
- `private/original-final-full-value-differences.json`: all original-to-final value changes.
- `81-original-final-preservation.json`: original notes, all original version values/bin, original bytes, top-level sections.
- `88-genuine-alias-changes.json`: all original aliases retained; exactly 5 new aliases belong to authored notes.
- `private/final-ui-reading-export-differences.json`: final reading caused only a later exported_at.

## Cold offline and export omission

- `51b-cold-all-closed-proof.json`, `55b-cold2-all-closed-proof.json`: whole-browser/controller/server cold shutdowns; 20 ports closed.
- `52-*`, `53-*`, `54-*`: preserved first attempt, including navigator changing from false to true.
- `56-cold2-before-first-navigation.json`, `56b-cold2-native-state.json`, `57-cold2-network-proof.json`: valid second cold launch; actual navigator=false; separate bypass-SW/cache-disabled/no-store failed request.
- `59-cold2-all-original-media.json`: actual cold-offline downloads of all 10 originals.
- `private/cold2-history-long-original.json`, `private/61-cold2-draft.json`: offline full history and draft.
- `62-*`, `63-*`, `80-*`, `83-*`, `84-*`: native writing, pending resume, export omission, original-profile recovery, synced export control.
- `.artifacts/kanso-cold-339/private-preserved-main-export-omission/`: closed first-failure profile/runtime copy, private.
- `82-main-failure-preservation.json`: preservation time and source state.

## Viewports, fonts and real Chrome zoom

- `21-normal-desktop1440-no-touch.png`, `22–30` captures: desktop, 390 and 320 native operation.
- `45–50` captures, `*-fonts.json`, `*-geometry.json`: valid 200% text tests; root32 and root16; computed baseline captured first; every descendant receives its own doubled px size.
- `31–40`: earlier inline-style collector attempts, retained as first failures. These are not the complete 200% text-pass basis.
- `41-native-browser-zoom200.json`, `41–43` captures: actual Chrome zoom200; CSS viewport720×480, DPR2; native search/history.
- `85-desktop1440-coarse-geometry.json`, `85-desktop1440-coarse-collision.png`: observed coarse-input list collision.
- `86-desktop1440-fine-geometry.json`, `86-desktop1440-fine-control.png`: same-size fine-input control.
- `26-phone390-history.png`, `49–50`: mobile version-list/content hierarchy.

## Actions, methods and first failures

- `actions.jsonl`: actual native action sequence with original input references.
- `collector-first-failures.jsonl`: first failures and corrections; capacity/input rejections also remain in the task's durable tool record.
- `.artifacts/kanso-cold-339/controller.mjs`: owned browser controller, exact executable/profile/runtime setup.
- `.artifacts/kanso-cold-339/css-text-scale-setup.mjs`: valid text200 method.
- `.artifacts/kanso-cold-339/final-native-reader.mjs`: full native note/version/download reader.
- `.artifacts/kanso-cold-339/compare-migrations.py`: complete recursive business values and direct byte comparison.
- `.artifacts/kanso-cold-339/original-final-comparison.py`: original preservation and post-reading check.
- `.artifacts/kanso-cold-339/new-longform.json`, `import1-new-handoff.json`, `offline-append.txt`: complete authored inputs.
- `cleanup-before.json`, `cleanup.json`: owned process closure and all 20 allocated ports closed.

Private originals, browser access/session values and full native workspace files remain in private locations. Public evidence records observations and paths; no extra archive of browser traces was generated.
