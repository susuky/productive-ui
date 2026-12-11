# Kanso refinement 40 — native canvas preservation and focus

## Result

The isolated final candidate preserves the original canvas on its first ordinary native export, imports a native file into the prepared empty canvas, and lets the existing Focus action frame selected native content.

Only **`src/components/CanvasEditor.tsx`** changes. The actual Kanso source still equals the preserved before source. The precise patch passes `git apply --check` against the actual repository. Integration and publication belong to the parent task.

- [Precise final patch](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/kanso-refinement-40/kanso-refinement40.patch)
- [Complete comparison results](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/kanso-refinement-40/comparisons/summary.json)
- [Source/build provenance](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/kanso-refinement-40/provenance.json)
- [Independent operation packet](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/kanso-refinement-40/OPERATIONS.md)

## Original evidence and scope

The input is the sealed daily-cold-38 review. Its original complete workspace ZIP, native canvas files, screenshots, inputs and operation log were copied unchanged into [original-review](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/kanso-refinement-40/original-review/REPORT.md). The copied records preserve the initial failure as well as the reviewer's later settled success.

The original authored scene has 10 native-exported elements. The workspace note retains 15 stored elements, including the earlier authoring history. The long annotation is:

~~~text
出發前核對：乾筆、溫度計、位置照片。
Before leaving: keep the original readings and record the wind.
次回は同じ潮位で測る。 CANVAS-END-38
~~~

The before and final runs used separate empty synthetic services, separate browser contexts, the complete original ZIP, native Settings import, reload, native search and native .excalidraw export. The next UI action after opening the original canvas was its ordinary export. The later export explicitly observed font readiness. Every downloaded file remains available.

## 1. First ordinary export preserves the scene

The reproduced baseline changed the annotation width exactly as the sealed review observed:

| Same original annotation | Original | Reproduced before, first export | Reproduced before, settled | Final, first export | Final, settled |
|---|---:|---:|---:|---:|---:|
| width | 608 | 505.37109375 | 608 | 608 | 608 |
| height | 75 | 75 | 75 | 75 | 75 |
| x | 178.9453125 | 178.9453125 | 178.9453125 | 178.9453125 | 178.9453125 |
| y | 45.75 | 45.75 | 45.75 | 45.75 | 45.75 |
| version | 5 | 6 | 7 | 5 | 5 |
| full text/originalText | complete | complete | complete | complete | complete |

The final first and settled files are completely equal to each other. Compared with the original reload export, their sole raw difference is the source origin, from port 20381 to 20404. Every element field, ID, dimension, complete string and binding is equal. The complete authored workspace note also has zero field differences, including its 15 stored elements and timestamps.

Evidence: [before first differences](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/kanso-refinement-40/before/first-diffs.json), [before settled differences](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/kanso-refinement-40/before/settled-diffs.json), [final first native file](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/kanso-refinement-40/final/first-immediate.excalidraw), [final settled native file](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/kanso-refinement-40/final/later-settled.excalidraw), [every native record field](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/kanso-refinement-40/comparisons/native-records-every-field.json).

The ordinary two-click native export completed about 1.092 seconds after the selected search result in the reproduced before run and 1.074 seconds in the final run. The elapsed time includes opening the editor and executing its controls; the test added zero delay before the first export. The reproduced before screenshot was captured after the fonts had settled. The sealed screenshot below retains the actual visible clipping.

### Sealed first failure, 1440 × 900

![Sealed first export frame with the English ending clipped](https://raw.githubusercontent.com/susuky/productive-ui/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/kanso-refinement-40/original-review/kanso-34-fresh-original-canvas.jpg)

### Final first export, 1440 × 900

![Final first export with the complete original annotation](https://raw.githubusercontent.com/susuky/productive-ui/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/kanso-refinement-40/final/03-first-immediate.jpg)

### The boundary between imported and edited text

The previous host effect remeasured every standalone auto-resizing text element on mount and on each document font event. It called `newElementWith`, which changed element versions and persisted fallback-font dimensions.

The final implementation uses the native editor's `editingTextElement` to record text IDs actually edited during this component session. Imported and restored elements enter through `restoreElements` and `updateScene`; those paths do not add their IDs to the edited-text set. Font completion measures only the recorded edited IDs. Native exports of those edited texts await font readiness before finalizing their dimensions. An untouched imported scene is serialized immediately. Excalidraw's existing font callback redraws restored text using its own rendering cache.

### First candidate and the corrected regression

Candidate01 removed the host remeasurement entirely. It passed the original import/export cases, but a concrete cold-authoring check exposed persistent clipping: immediately authoring the same full annotation in a fresh browser produced width 505.37109375, and the settled export remained at that width. The full text remained in the native file while the visible English ending was clipped.

The final candidate completes measurements for actual text edits. The same cold authoring sequence now produces **608 × 75 on its first export**. First and settled exports are completely equal. Reload preserves its full text and geometry; its sole difference is the native `boundElements: null` to `[]` normalization.

- [First candidate source patch](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/kanso-refinement-40/candidate01.patch)
- [First candidate native output](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/kanso-refinement-40/candidate01/cold-authoring-first.excalidraw)
- [First candidate visible failure](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/kanso-refinement-40/candidate01/19-cold-authored-long-text.jpg)
- [Final cold-authoring native output](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/kanso-refinement-40/final/cold-authoring-first.excalidraw)
- [Final cold-authoring frame](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/kanso-refinement-40/final/19-cold-authored-long-text.jpg)
- [First/settled/reload complete comparison](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/kanso-refinement-40/final/cold-authoring-diffs.json)

## 2. Native import uses the prepared empty canvas

The original sequence was repeated with the exact preparation title, “匯入驗收｜Round-trip｜再読込 38,” and the exact original native file.

| Operation | Before | Final |
|---|---|---|
| Create preparation canvas | One new empty note | One new empty note |
| Import from that canvas's file menu | Creates another note; preparation remains empty | Populates the prepared note |
| Active note ID after import | Changes | Preserved |
| Preparation title after import | Left on empty note | Preserved on imported content |
| Total notes from the original 17 | 19 | 18 |
| Original 17 note objects | Retained | Every field equal |

The empty-canvas path applies the restored native elements and files through the current drawing and its existing collaborative document. The tested preparation canvas has no stored elements. An existing nonempty canvas continues through the original new-note importer. That second case increased 18 notes to 19 and preserved every field of all 18 existing notes.

The direct native file case preserves all 10 IDs, all geometry, complete multilingual strings, actual arrow bindings, text containers, card links and custom data. The complete raw differences are the seven original `boundElements: null` entries normalized to `[]` and the changed source origin. Immediate, settled, reload and another fresh-context exports all retain these results.

Evidence: [before empty import](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/kanso-refinement-40/before/empty-import-summary.json), [final empty import](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/kanso-refinement-40/final/empty-import-summary.json), [nonempty preservation](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/kanso-refinement-40/final/nonempty-import-summary.json), [fresh-context verification](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/kanso-refinement-40/final/fresh-context-summary.json).

## 3. Selected content uses the existing Focus control

The sealed review's phone workflow required native pinch and pan to read ordinary shapes or free text. In the reproduced before interface, selecting Station B disabled the card-only Focus action.

The final action frames selected native elements and their bound text. It retains the existing source-card behavior when a card is selected or a single source card is available. Its current toolbar position is unchanged.

At 390 × 420 with the supplied true-2× text helper:

- Selecting Station B and pressing Focus produced a readable 100% canvas view.
- Selecting the long annotation and pressing Enter on Focus produced 70% zoom, giving its authored 20 px text a 14 px rendered size.
- Long text starts at its leading edge. The original two-finger gesture sequence, translated horizontally by 80 px, revealed the English ending.
- The native card Focus path remained usable.
- Fit, focus, keyboard activation, two-finger pan and viewport changes left every native data field unchanged.
- `visualViewport.scale` remained 1.

The original helper snapshots all HTMLElement font sizes together and applies exactly twice each original font size and numeric line height. Each final measured state reports complete coverage, zero font mismatches, zero numeric-line-height mismatches and zero native-appearance mismatches. Full measurements are retained, including the initial final captures with a temporary workspace-export toast. Separate clean matched captures retain the same viewport and canvas after that toast expired.

| Matched view | Before | Final |
|---|---|---|
| Phone, 390 × 844, all content | [before](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/kanso-refinement-40/before/05-phone-fit.jpg) | [final](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/kanso-refinement-40/final/26-phone-fit-clean.jpg) |
| Short phone, 390 × 420, all content | [before](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/kanso-refinement-40/before/06-short-fit.jpg) | [final](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/kanso-refinement-40/final/27-short-fit-clean.jpg) |
| Short phone, true 2×, all content | [before](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/kanso-refinement-40/before/07-short-2x-fit.jpg) | [final](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/kanso-refinement-40/final/28-short-2x-fit-clean.jpg) |
| Selected Station B | [disabled focus](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/kanso-refinement-40/before/08-station-selected-short-2x.jpg) | [focused result](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/kanso-refinement-40/final/29-station-focus-short-2x-clean.jpg) |
| Long annotation | Original full string retained | [focus](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/kanso-refinement-40/final/16-annotation-focus-short-2x.jpg), [native pan to ending](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/kanso-refinement-40/final/17-annotation-pan-to-ending-short-2x.jpg) |

Evidence: [typography measurements](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/kanso-refinement-40/comparisons/typography-observations.json), [clean matched state](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/kanso-refinement-40/final/clean-matched-state.json), [native touch observation](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/kanso-refinement-40/final/native-touch-observation.json), [all native record comparisons](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/kanso-refinement-40/comparisons/native-records-every-field.json).

## Complete workspace comparison and explicit normalizations

The comparison operates on every original field before classifying differences. It also compares all common ZIP members byte for byte.

| Original content | Final workspace import/export result |
|---|---|
| 17 note IDs | All preserved |
| Three authored note objects: long document, child, canvas | Zero field differences |
| Other notes | 13 exactly equal; the fixture's first document has the normalization below |
| 1 workspace, 6 notebooks, 12 links, 20 aliases | Complete equality |
| 9 original version objects and existing version binaries | Complete equality; no viewing-created canvas version |
| Settings and remaining original top-level fields | Equal except the two export metadata values below |
| Original authored document, child and canvas document binaries | Byte equality |
| Common Markdown/CSV and other original ZIP members | Byte equality |
| Removed ZIP members | 0 |

There are **424 raw workspace differences**, all retained:

1. **422** belong to the existing fixture's first document, whose 94 string-content blocks become native inline-content structures with default properties and children when opened. Every original block ID, type and complete string remains equal.
2. `exported_at` changes from the original export time to the final export time.
3. `sourceOrigins[0]` changes from port 20381 to 20404.

Only `workspace.json` changes among common ZIP members. The importer/editor adds `documents/v12-attention.bin` and `documents/v12-db.bin`. The direct .excalidraw transfer's seven null-to-empty-list changes and its source-origin change remain separately enumerated. The cold newly authored text reload has one null-to-empty-list change.

A second fresh browser context opened the original long document, child and both canvases. All 15 original nonempty document lines, the complete correction and the complete child string were present in the native UI. All original 17 note objects remained unchanged relative to the completed initial import after the subsequent import/reading operations.

- [Every workspace field and record](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/kanso-refinement-40/comparisons/workspace-records-every-field.json)
- [Explicit normalizations](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/kanso-refinement-40/comparisons/explicit-normalizations.json)
- [Every normalized fixture block](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/kanso-refinement-40/comparisons/fixture-block-normalization.json)
- [Common ZIP byte comparison](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/kanso-refinement-40/comparisons/native-package-byte-comparison.json)
- [Complete original-string comparison](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/kanso-refinement-40/comparisons/complete-original-string-comparison.json)
- [Authored records and actual relations](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/kanso-refinement-40/comparisons/authored-records-and-relations.json)
- [Original records after subsequent operations](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/kanso-refinement-40/final/original-records-after-all-operations.json)

## Failures retained

The sealed failure files, reproduced before failures, candidate01 regression and final successes remain separate. The operation log includes every attempted action and exception.

| Failure | Observed result and correction |
|---|---|
| Baseline first export | Width 505.37109375; later 608; final preserves 608 and original metadata on both exports. |
| Baseline empty import | A second note was created; final reuses the preparation note. |
| Baseline selected station focus | Button was disabled; the attempted native click timed out. Final enables selected-content focus. |
| Candidate01 cold authoring | New text retained fallback width and visible clipping. Final completes only actual text edits with loaded font metrics. |
| Initial ll1 read | Absolute cwd was rejected before execution. Subsequent commands use task-relative cwd. |
| Source inspection | A print range exceeded file length; an rg glob referred to an absent folder. Both were read-only inspection errors, then corrected. |
| Build-log capture | A 132 KB argv value exceeded the tool schema. The complete log was saved through write_file. |
| Fresh-context search probe | The home view lacked the editor-specific command-panel button. Native Ctrl+K opened search successfully. |
| Premature follow-up probe | A queued canvas step ran while that failed search remained on home and timed out on Return to canvas. It was rerun after observing the actual canvas state. |
| Repository documentation gate | The shared check exited 1 on the parallel Atlas snapshot's missing rubric/sealed links. The parent task owns the final repository-wide rerun. |

Full details: [failure index](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/kanso-refinement-40/failures.json), [actions.ndjson](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/kanso-refinement-40/actions.ndjson).

## Verification and handoff

Both candidate builds passed TypeScript and Vite. The final patch passes the actual-source apply check. Original inputs and comparison outputs remain unchanged by the viewing checks. The launcher/helper and Python syntax checks passed. The repository-wide documentation check exited 1 on two links in the parallel Atlas snapshot: `docs/reviews/v08/atlas-refinement-40/original-REPORT.md` references missing `rubric.md` and `sealed.json`. That first result and its complete log are preserved; the parent task will rerun the repository gate after integration. It reported no Kanso-scope broken links.

- Before source: `/home/nvidia/ping/productive-ui/.artifacts/kanso-refinement-40/source-before`
- First candidate source/build: `source-candidate-01` and `dist-candidate-01` under that same artifact directory
- Final source: `/home/nvidia/ping/productive-ui/.artifacts/kanso-refinement-40/source-final`
- Final build: `/home/nvidia/ping/productive-ui/.artifacts/kanso-refinement-40/dist-final`
- Target file: `/home/nvidia/ping/kanso/src/components/CanvasEditor.tsx`
- Patch: `/home/nvidia/ping/productive-ui/docs/reviews/v08/kanso-refinement-40/kanso-refinement40.patch`

Six browser contexts, Chromium and Playwright closed normally. The before, candidate01 and final services were stopped by their owned process IDs and their final output was drained. **Browser and all three services exited 0.** No other runtime was stopped.

[Final build log](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/kanso-refinement-40/final-build.log) · [Validation](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/kanso-refinement-40/validation.json) · [Runtime cleanup](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/kanso-refinement-40/runtime-cleanup.json)
