# Borrowed refinement 256 — candidate handoff

## Result

The reservation-history loss is repaired in the candidate. A reservation now retains its original and corrected complete records after cancellation, an ordinary tool edit that replaces Undo, browser-and-server cold restart, offline navigation, native export/restore, and another edit.

The native reproduction confirmed that the integrated 253 baseline loses both contact values and the reservation ID after cancellation and the next edit. Its original and corrected note text remain as flat history text, without the complete reservation record. All first outcomes remain archived.

The package contains **two changed files: app.js and sw.js**. Existing history disclosure and styling are reused. The native `borrow-room/1` format and storage key remain in place.

## Previous-name rendering addendum

The final overlay includes a rendering-only correction requested during root source review. When a legacy record's first correction changes the person, the full previous snapshot already preserves the original name, but the previous-values disclosure originally omitted it. The existing “更正前” summary now appends the previous person only when it differs from the current snapshot. The same renderer serves reservations and loans; unchanged-name corrections retain the plain “更正前” label. No new row, field, data mutation or schema was introduced.

Native case: T02 reservation Q02, 戴雨彤 → 戴雨桐. Both snapshots retain contact A棟 8樓, note 更換燈泡, ID Q02 and created date 2026-12-06. The pre-addendum original capture confirms that the old name was absent from the history disclosure. The final capture shows “更正預約 · 戴雨桐” and “更正前 · 戴雨彤” together. Original 1440×960, 390×844, 320×568 and 390×844 at 200% text captures were personally inspected. Page, dialog, detail and summary horizontal overflow were 0px. Native keyboard expansion and the close button worked. The root-inclusive 200% observation was complete and settled with zero font, numeric line-height or appearance mismatches.

Native import of the already archived final256 export also confirmed that the unchanged-name T03 reservation correction and T07 loan correction still display plain “更正前”. This added four focused native runs and four native exports. The existing 69 data lifecycle checks remain in their original evidence and were not repeated. The final app.js passed node --check.

All addendum records are under `evidence/v08/borrowed-refinement-256/addendum/`. [rendering-addendum.json](rendering-addendum.json) links the precise native exports, original captures and observations. [rendering-addendum.patch](rendering-addendum.patch) isolates the summary-label change. The public [candidate.patch](candidate.patch) is the cumulative canonical253 → final256 patch.

The pre-addendum candidate, overlay and public documents remain at `.artifacts/borrowed-refinement-256/pre-addendum-candidate/`, `.artifacts/borrowed-refinement-256/pre-addendum-source-overlay/` and `docs/reviews/v08/borrowed-refinement-256/pre-addendum/`. The earlier `evidence/v08/borrowed-refinement-256/final-runtime/` remains intact. The actual final tested runtime is `.artifacts/borrowed-refinement-256/addendum/candidate/`, archived at `evidence/v08/borrowed-refinement-256/addendum/final-runtime/`.

The separate addendum worker used ports25210/25211 and control25219 with fresh persistent profiles; it exited0 after closing its browsers and servers. [cleanup.json](cleanup.json) includes both original256 and addendum cleanup observations.

## Exact overlay

Repository: `/home/nvidia/ping/productive-ui`  
Durable task: `7eb0b7f6225f43c1ac5b0caded846f8d`

| Canonical destination | Candidate overlay |
|---|---|
| `docs/studies/borrowed-workshop/candidate-v2/app.js` | `.artifacts/borrowed-refinement-256/source-overlay/docs/studies/borrowed-workshop/candidate-v2/app.js` |
| `docs/studies/borrowed-workshop/candidate-v2/sw.js` | `.artifacts/borrowed-refinement-256/source-overlay/docs/studies/borrowed-workshop/candidate-v2/sw.js` |

Exact preimages use the same repository-relative paths beneath `evidence/v08/borrowed-refinement-256/preimages/`. [source-map.json](source-map.json) provides the mapping. [candidate.patch](candidate.patch) is the public scoped unified patch.

The baseline was copied from canonical253 after root integration. The complete baseline runtime is `.artifacts/borrowed-refinement-256/before/`; the complete candidate runtime is `.artifacts/borrowed-refinement-256/candidate/`. Both contain `candidate-v2/`, `brand/design-system.css` and `fixture.json`. HTML, stylesheet, brand CSS and fixture are unchanged. The six source preimages and pre-addendum final runtime remain archived in the evidence directory; the rendering addendum has its own final-runtime archive.

## Confirmed failure and minimal repair

Baseline behavior:

- Creating a reservation stores only person and note in its history event.
- Correcting it overwrites the queue entry without retaining its prior full values.
- Cancelling removes the queue entry and records person and note.
- The single-step Undo is the last full corrected copy. A subsequent ordinary tool edit replaces it.

The native T03 run created reservations for 吳書婷 and 江至遠, corrected the first contact and complete note, cancelled the first, then changed the tool's storage location and care instructions. The complete export no longer contained the original contact, corrected contact or that reservation's ID. The loss remained after cold/offline restart, native restore and another edit.

The candidate:

- Stores a full cloned `reservation` on the existing create event.
- Retains the same reservation ID and created date on correction, and appends an event with the corrected `reservation` plus full `previousReservation`.
- Stores the final full `reservation` on cancellation.
- Displays created date, contact and full note inside the existing history entry; the existing “更正前” disclosure opens the prior values.
- Preserves the legacy flat-history fallback and existing loan facts/return inspection rendering.
- Changes the service-worker cache name to `borrow-room-refinement256-candidate-v2`.

The queue, commit/Undo machinery and loan snapshot mutation paths are unchanged.

## Native data evidence

The frozen ordinary records are in `evidence/v08/borrowed-refinement-256/ordinary-inputs.json`. The legacy supplement is `legacy-inputs.json`.

| Case | Observed result |
|---|---|
| Full new reservation | Original and corrected person, contact, complete note, ID and created date survive cancellation and all subsequent persistence boundaries. |
| Second reservation and order | Correcting the first entry preserves the full ordered queue. Cancelling it leaves the complete second entry unchanged. |
| Correction Undo | Every complete tool equals the pre-correction native export. The submitted correction draft is restored and can be resumed or discarded. |
| Queue handoff | The loan includes the selected full reservation. Handoff advances the queue; Undo restores every complete tool and the complete handoff draft. |
| Legacy Q01 | Original ID Q01 and created date 2026-12-07 remain; the first correction captures the existing complete reservation. Cancellation, next edit, cold/offline restart, export/restore and another edit retain both versions. |
| Existing active loan | T01's existing full loan is unchanged throughout the legacy reservation lifecycle. |
| 253 loan regression | T07 original, corrected and returned loan snapshots retain the same ID/start date, full contact, location, due date and note. Return inspection and location remain separate. They survive cold/offline restart, restore and another tool edit. |
| Other records | Complete untouched tool records and original history tails remain equal to their native baseline records. |

The actual native exports are checked by `evidence/v08/borrowed-refinement-256/validate-native.py`: **69/69 business-data checks passed**. [native-comparison.json](native-comparison.json) contains decisive original/corrected records and baseline loss observations. The complete checks and source paths are in `evidence/v08/borrowed-refinement-256/native-validation.json`.

Key exports, relative to `evidence/v08/borrowed-refinement-256/`:

- First confirmed loss: `before/downloads/002-cancel-cold-restore-first-loss-05-next-edit-first-loss.json`.
- Same baseline after cold/offline and restore/next edit: suffixes `06-cold-offline.json` and `07-restored-next-edit.json`.
- Fixed equivalent: `candidate/downloads/004-cancel-cold-restore-retention-05-next-edit-retained.json`, then suffixes `06-cold-offline.json` and `07-restored-next-edit.json`.
- Queue correction and handoff Undo: native exports 08–14 under `candidate/downloads/005-queue-correction-undo-handoff-*`.
- Loan regression: exports 15–16 under run006 and 17–19 under run007.
- Legacy reservation final: `candidate/downloads/008-legacy-reservation-full-lifecycle-24-legacy-restored-next-edit.json`.

All product data entry, cancellation, export and restore used native controls. Cold restart closes the actual persistent browser context and owned HTTP server, creates both again on the same private origin/profile, sets the new context offline and navigates through the stored service worker.

## UI, keyboard and text enlargement

Original before/candidate history captures use 1440×960, 390×844 and 320×568. They are in runs002/004 capture directories with `history-1440.jpg`, `history-390.jpg` and `history-320.jpg` suffixes. The reviewer personally inspected all six original captures.

The new full cancelled reservation is open in the existing history list. Older records remain collapsible. Native keyboard expansion of the correction and “更正前” exposes both complete contact/note versions. Run011 shows the full original note at normal phone size and 200% text.

Both baseline and candidate were also operated at 390×844 with two 200% text modes:

- Root-inclusive: HTML 16px → 32px.
- Fixed root: HTML stays 16px while descendant font sizes and numeric line heights double.

Native keyboard toggling occurred before observation. In both modes, font, numeric line-height and appearance mismatch counts were zero; observations were complete and settled. Page and dialog horizontal overflow were 0px. The close button remained visible and passed its center-point hit test. The existing large title leaves a 401.19px scrolling detail body in these captures, the same geometry in baseline and candidate. The complete original contact/note was read by native scrolling, and the native close button returned to the ledger.

Baseline and candidate normal 390px history dialogs each returned **zero axe-core 4.14.1 violations**. Raw audits/measurements are in runs009/010; full-history reading is run011. Both changed JavaScript files passed `node --check`.

This task assigns no new score. The sealed250 reports and source archives remain unchanged.

## Retained failures

The confirmed baseline product failure is recorded in run002 and its original native exports.

Run006 reached the existing return form after successfully lending and correcting T07, then its exact label selector omitted the visible helper text included in the field's accessible name. The first timeout and screenshot remain. Run007 resumes that same return form with the observed label prefix, completing return and the remaining lifecycle. The completed lend/correction writes were not repeated.

Setup discovery failures are classified separately in `evidence/v08/borrowed-refinement-256/failures.json`.

## Reproduction and integration

`evidence/v08/borrowed-refinement-256/worker.mjs` records the actual server/browser/control worker. Native scripts and outputs remain under each variant's `runners/` and `runs/`; every download is retained. The worker exposes bounded script requests at private control port25219 and serves baseline/candidate on25200/25201 with separate persistent profiles. No dependency installation was needed.

Run the archived business-data comparison from the repository root:

```bash
/home/nvidia/ping/markword/.venv/bin/python evidence/v08/borrowed-refinement-256/validate-native.py
```

For a new interactive replay, use copies of the archived baseline/candidate and new profile/evidence directories so the first outcomes remain intact. The scripts contain the exact native sequence; run007 intentionally continues the state left by run006 and reads its already-created native exports.

Root can integrate the two mapped files, review the public patch, and run the repository-wide publication gate. Candidate-only syntax/native evidence is in [validation.json](validation.json). Owned worker/server/browser cleanup is recorded in [cleanup.json](cleanup.json); final process output and private port observations are archived with it.
