# Training Atlas evolution153: frozen frontend handoff

Status: ready for root integration and a fresh independent review. Builder evidence only; no score assigned. Layout B was selected and the compact recording header explicitly approved by root after viewing the rendered frames.

## Exact deliverables

- Frozen frontend: `.artifacts/atlas-evolution-153/dist-frozen` (successful build12).
- Full modified source: `source-after/`; original actual-source preimages: `source-before/`.
- Apply/review patch: `atlas-evolution-153.patch`.
- File manifest: `source-manifest.json`, 17 changed files, all actual-source preimages equal at freeze.
- Built file inventory: `frozen-build-files.json`, 345 entries; 6,180,431 regular-file bytes. Existing exercise-media remains a symlink to the actual unchanged catalogue.
- Full evidence: `evidence/v08/atlas-evolution-153/`, including all native files, full inputs, raw differences, screenshots, accessibility snapshots and exact driver requests.
- Thin source overlay: `.artifacts/atlas-evolution-153/source`, using existing dependencies.
- Actual application source, backend, DB, environment, configuration, git and services were not changed. Shared port19544 stayed available.

Two new source files are TrainingComposition.css and TrainingDate.tsx. The other 15 files are the manifested existing frontend files. FirstDaySetup.tsx was experimentally changed and restored byte-for-byte; it is excluded from the patch. There were no concurrent actual-source differences at freeze.

## Composition decision and observed deductions

The complete immutable cold149 report, preregistration, scores, replay, original native file, input notes and relevant screenshots were read/viewed. Their contents and scores remain unchanged.

A and B were live alternatives using identical real data. A keeps the compact dark-green training workspace. B uses a paper work surface, green accents and an actual date/session anchor. Root viewed eight first-use/recording desktop/phone frames and selected B. See `a-first-*`, `a-record-*`, `b-first-*`, `b-record-*`; both composition CSS drafts are retained here. No invented metrics or decorative filler were added.

Approved refinements:
- Today keeps the prominent real date and clear start-training action with shorter empty-state spacing.
- Recording uses a compact date/control header plus the full manuscript title. Notes and reuse share that header. At1440x960, first editable set begins at y 310.1875; the second exercise is visible. See `frozen-record-desktop.png`.
- Editable fields have a bright surface, green focus and tabular numeric rhythm. Reading width is bounded rather than stretched across the desktop canvas.
- Add set joins the existing rest/estimate tools; notes/reuse stay in the existing phone header. The phone bottom navigation has a clean boundary.
- Selected week has a visible dark-green state. Previously both backgrounds were rgb(38,46,34); final selected is rgb(49,95,64), unselected rgb(228,233,220). Week actions moved from document y731.59375 to y358.28125.
- The full 1857-character programme rationale remains reachable through its existing contextual notes area; dates and sessions now lead. Long titles retain an expand entry.
- Month/year controls wrap legibly at 320px and true200% text. More uses intrinsic columns and normal word wrapping.
- Running entry defaults to 5.2 km and 36 min. Switching units yields5200m/2160s, switching back and keyboard entry preserve canonical values.

Approved layout is frozen; no further cosmetic cycle was performed after approval.

## Save race: reproduced failure and final correction

Cold149's original 2785-to2777 loss remains sealed. This builder also retained a baseline immediate-save failure and the real candidate 2785-to2774 failure, with exact failed source/build:
- `final-fast-save-reload.json`, `final-fast-save-recovered.png`.
- `save-race-uncommitted.atlas`: committed native note remained2609 characters.
- `source-stage-save-race/` and `.artifacts/atlas-evolution-153/dist-save-race`.

The final implementation reads the full current textarea DOM value synchronously at submit. It retains the existing SessionNoteDraft shape (userId/generation/baseNote/note), original draft key and durable metadata lifecycle. SetLogger's existing session intent read/write/clear helpers are extracted and shared; no separate backup or sync framework was introduced. Latest input is retained synchronously, written through the existing durable metadata path and reconciled on mount. Draft state clears after confirmed commit, guarded against earlier acknowledgements clearing a newer value.

Three exact original 1 ms typing runs, with no inserted wait between Save and reload, recovered2785/2785 characters. Each displayed the explicit retained-draft/unsaved message. The interrupted native export still held2609; completed Save then exported all 2785. Evidence:
- `fixed-fast-save-reload-{1,2,3}.json/png`, full entered/expected/actual strings.
- `fixed-interrupted-draft.atlas`, `normal-completed-save.atlas`.
- The three passes and original failure are retained; no extra fast replays were run after root's stop instruction.

## Native Undo: root cause and final correction

A native plain textarea undid a continuous 53-character insertion in one step; the product initially undid one character. Changing controlled value to changing defaultValue still caused React's textarea update code to write the DOM. The installed React source excerpt and failed candidate are retained:
- `native-undo-grouping.json`, `react-textarea-update-excerpt.txt`.
- `source-stage-native-undo/`, `.artifacts/atlas-evolution-153/dist-save-fixed-undo-race`.

The final textarea has neither value nor defaultValue props. A stable ref sets initial native value on mount; explicit draft hydration completes before editing is enabled. Input updates feedback and persistence without rewriting the active DOM value or remounting the editor. Existing conflict resolution still explicitly hydrates the chosen value.

Final meaningful keyboard proof inserted 69 characters in the middle at position 1411: typed2854, single Undo2785, Redo2854, completed Save and reload2854. The complete strings are recorded in `final-middle-keyboard-undo-redo-save-reload.json`; the native node probe recorded zero value/defaultValue setter writes during continuous input. Earlier grouping diagnostics are retained separately, including the run begun before hydration completed. Final build12 uses the ready gate.

## Whole-native continuity and real cold restart

Every native file contains the full 33 records plus its native header frame, full notes/relations and two full media files (11259 and20448 bytes). The original 149 native file and inputs are retained unchanged. Comparison uses the unchanged original native-format helper. All raw differences are saved; owner-bound comparisons normalize only ownerId/userId bindings needed for a new account.

| Transfer | Notes and outcome |
| --- | --- |
| Original149 to online source |Only the intentional Monday note, revision and updatedAt changed. The exact3 differences are retained. Other records and media remain equal. |
| Online source to fresh blank account |33/33 ordered IDs equal; all record fields equal after owner binding; zero residual differences;2/2 full media byte sequences equal. Monday 2854 characters. |
| Whole-browser offline cold restart |All owned browsers and serving runtimes closed. New Chrome opened about:blank using the existing candidate profile; offline was set before navigation, and port24305 remained closed. Initial2854-character note was available. |
| Cold edit/save/reload |Real keyboard append 182 characters:3036-character full note survived Save/reload while navigator.onLine was false and server remained stopped. |
| Cold native to fresh blank account |33/33 ordered IDs and all fields equal after owner binding; zero residual differences;2/2 full media byte sequences equal. Restored UI note 3036 characters exactly. |

Evidence: `online-source.atlas`, `online-restored.atlas`, `cold-source.atlas`, `cold-restored.atlas`, their full decoded records/headers, and `online-native-roundtrip.json` / `cold-native-roundtrip.json` plus every raw-differences JSON. Intentional edits are separately recorded in `original149-to-online-intentional-edits*` and `online-to-cold-intentional-edit*`.

`cold-process-sequence.json` records old PIDs/exits, closed ports, new-browser time, initial about:blank tabs, offline setting and first navigation order. `cold-keyboard-save-reload.json` and `cold-export-assertions.json` preserve full values. Shared 19544 remained open.

The existing139 offline/source-frame path remains unchanged. Its four tests all pass, including 134 fields, full notes/relations, source/import frames, binary media, deletion tombstones and normal push/pull echoes.

## Measured layout and text

Before/after captures use the same whole149 workload, selections and four viewports:1440x960,390x844,320x568,390x480. Today, recording, planning, calendar and note are captured at normal text and true200%; More is captured on the three phone viewports.

23 final true200% audits have zero uncovered rendered elements and zero font/finite-line-height mismatches. Root remains16px, zoom1. Document widths are1425/375/305/375 respectively (viewport minus scrollbar), with no horizontal overflow. `final-text200-summary.json` indexes the audits.

The helper inserts head stylesheets using selectors and checkVisibility; it never mutates editor DOM styles. Newly mounted controls are remeasured and the post-screenshot audit validates coverage. Early `b-month-320-200` instrumentation measured before calendar controls mounted and is retained as invalid instrumentation. Final calendar/More frames use the corrected method.

The layout matrix is from the approved layout revision; later build10-12 changes are save/intent/native textarea behavior, with approved layout CSS unchanged. Final native keyboard/cold tests use build12. Relevant screenshots were actually viewed, including320px calendar/More, short-height notes, full recording, planning and final cold/restore frames.

## Build and meaningful gates

| Gate | Result | Evidence |
| --- | --- | --- |
| Actual frontend TypeScript | Exit 0 | typecheck-12.log |
| Actual Vite frontend build | Exit 0, build12 frozen | build-12.log |
| Existing training and race tests after intent fix | 43 / 43 pass | existing-gates-save-fix.log |
| Existing original five-file selection | Initial 58 passed; two files could not load a missing copied test helper. After copying the unchanged helper, those files passed 19 / 19. | existing-gates.log; existing-gates-retry.log |
| Existing139 full offline/source gate | 4 / 4 pass | existing-139-offline-gate.log |
| Natural units | 5.2 km / 36 min, canonical 5200 m / 2160 s | natural-units-interaction.json; online-source-records.json |
| Full middle keyboard Undo/Redo/Save/reload | 2854 / 2785 / 2854 / 2854 exact | final-middle-keyboard-undo-redo-save-reload.json |
| Immediate 1 ms Save/reload | 3 full 2785-character recoveries; truthful unsaved draft | fixed-fast-save-reload-1/2/3.json |
| Full native online and cold transfers | Both 33 records, 2 media, zero residual record differences | online-native-roundtrip.json; cold-native-roundtrip.json |

The initial harness/helper failures and intermediate build logs remain in evidence. They are not product failures or successful checks. The real persistence and native Undo failures remain separately identified with their exact source/build stages.

## Integration and review

Read source-manifest.json, inspect the complete before/after files and plain unified patch, then integrate exactly the 17 manifested frontend files. All actual preimages were equal at freeze. Use dist-frozen as the exact tested built frontend. No actual application changes have been staged or committed.

The independent review should use the original whole149 native file and complete inputs, not a shortened fixture. Root owns integration/deployment and the fresh review. Full raw evidence supports inspection without accepting builder conclusions.

See replay.md for runtime setup, native paths and playback sequence. evidence-index.json lists retained evidence paths and sizes only; it does not replace the complete originals.

## Cleanup completed

All owned browsers and runtime processes exited normally. Ports 24304-24307 are closed; shared 19544 remains open. No Chrome process retains an owned profile. Only owned reproducible profiles, runtime data and intermediate builds were removed. Original native files/media, all evidence, source snapshots, failed race/Undo stages, composition A and dist-frozen are retained. Root filesystem is 76%. See cleanup.json.
