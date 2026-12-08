# Candidate 262 handoff

**The Atlas and Kanso candidates are frozen and ready for independent operation.** They contain 20 scoped source changes, complete source/distribution archives, native import fixtures, exact preimages and patches, and 18 matched before/after image pairs. No canonical source or Git operation was performed.

## Entry points

- [Neutral reviewer entry and fixture setup](REVIEWER-START.md)
- [Native gallery](README.md) and [image source map](gallery-map.json)
- [Exact source map](source-map.json)
- [Atlas patch](atlas.patch), [Kanso patch](kanso.patch), and [combined patch](candidate.patch)
- [Source / build linkage](SOURCE-BUILD-LINKAGE.md)
- Complete overlays: `.artifacts/actual-refinement-262/overlay/`
- First preimages: `evidence/v08/actual-refinement-262/preimages/`
- Complete packages: `.artifacts/actual-refinement-262/atlas-candidate-source-dist.tar.gz` and `kanso-candidate-source-dist.tar.gz`

The frozen baselines are Atlas 257 and Kanso 255. Sealed 258 findings and scores are unchanged.

## Atlas decisions

**Originals are discoverable from the ordinary journal and workout entries.** The existing journal action area shows the number of actual originals. The existing workout media entry aggregates session, exercise, and set attachments with their owning context. Each file retains its original target, annotation, native preview, and download behavior. The aggregate viewer uses one workout upload area; direct exercise and set entries remain available.

The native journey searched the journal for Mixed C, Upper B, and Cold205, opened the ordinary originals entry, previewed each image, and downloaded it. It reached the Farmers Walk set map, Bench Press exercise image, and workout image without using a private media map. All three native downloads matched the baseline downloads byte for byte; all three previews displayed their original 1200 × 800 dimensions.

**The English period selector now says Day.** Weekday names remain on the existing weekday translation path.

**Wide workouts use paired working cards.** Two complete arrangements were rendered with the same four exercises and 12 mixed sets. The focused single-column version was 768 pixels wide. The selected paired version brings all four exercise headings into the first 1440-pixel frame while retaining usable weight/repetition/effort inputs, full notes, history, and existing controls. The empty history column is no longer reserved when history is absent.

The paired arrangement begins at a 66rem training container and excludes workouts containing the existing `.superset-member` elements. Supersets retain their existing grouped vertical arrangement. Phone order remains the document order. The existing drag strategy now uses both pointer coordinates only when the actual container has multiple grid columns; its vertical path remains in use otherwise.

A native pointer drag moved Trap Bar Deadlift from the left card to the visible right-card target. The marker matched that target at x=562.5 and width=538.5. The resulting order and a 74→75 kg correction survived a complete browser/server close and reopen. Keyboard reorder and correction then restored the original fixture order and 74 kg. No substitute workout was used.

**Actual doubled text exposed and resolved internal panning.** At 320 × 740, the originals entry initially made the card pan horizontally when focused. The existing action container now shrinks, and its totals wrap. Final card scroll/client widths were both 286, with scrollLeft 0. At 200% text, the originals control measured 121.1 × 49.6 and the edit control remained 44 × 44. Normal phone actions stay in the existing action area.

## Kanso decisions

**Repeated long titles now expose useful context.** The original titles are unchanged. When the query matches a title, the existing preview uses its content or attachment excerpt instead of repeating the same matched title. The existing preview also carries the notebook context on phones. Body matches continue to show their matching excerpt.

At 320 pixels, the first two repeated-title rows decreased from about 195.9 to 110.1 pixels. The third result ends around y=495 instead of y=709. The three records can be distinguished by material-budget.csv, capture-doorway.txt, and the existing field-note text. This uses actual fixture content.

**Native workspace import reports committed quantities.** The existing completion toast now uses the completed server attachment count and completed local draft restore count. The ordinary import reported:

> 已匯入 12 篇筆記，10 個附件，1 份草稿（1 個檔案）

The original completion toast and the candidate toast were captured with the same native fixture at all three viewports. Pending and committed frames remain separate. At 200% text in a 320-pixel viewport, the complete message fits inside a 292 × 170 toast with no horizontal overflow.

**Original image download is visible in the reading surface.** A 44 × 44 control reuses the existing original-file download action. It wraps the existing native image implementation and exact native parser, preserving the image representation and native block actions. The existing image block menu was opened natively. Keyboard Enter and a native touch event both downloaded the complete original image. The original 1000 × 700 image remains uncropped.

## Native continuity and original data

The fixture was imported through the native UI. No application-state or browser-storage injection was used.

| Journey | Native evidence |
| --- | --- |
| Atlas all three original previews/downloads and byte comparisons | `evidence/v08/actual-refinement-262/atlas-all-originals.json`; runs 038 |
| Atlas visible-target drag, numeric correction, cold reopen, keyboard reorder | runs 039, 040, 043, 046 |
| Atlas unfinished plan, full original notes, offline save/reload/reconnect | run 048 |
| Atlas native export and fresh restore of 91 records / 3 originals | `atlas-native-export-recovery.json`; run 078 |
| Atlas restored unfinished plan, next edit, second cold reopen, original six planned set values | run 084 |
| Kanso all 10 original opens/downloads and direct byte comparisons | `kanso-all-originals.json`; run 042 |
| Kanso original unfinished capture and file across full browser/server reopen | runs 044, 047 |
| Kanso native edit, offline save/reload/reconnect | run 049 |
| Kanso candidate export → fresh native restore, original unfinished capture/file | runs 057, 060 |
| Kanso original capture save, 86-byte original file open/download, next edit and second cold reopen | runs 062, 065 |
| Kanso exported note IDs, original titles, original metadata, all files and draft | `kanso-native-export-preservation-by-id.json`; runs 079, 085 |

Kanso's main continuity export retains 12 notes, 10 originals, and the original unfinished capture/file. The capture was saved and edited only in the separate restored workspace. All note IDs and original titles remain. Eleven original notes are unchanged; the working June note differs only in content and its two update timestamps after the native additions. All attachment metadata except newly assigned physical storage paths remains equal. All 10 original files and the draft file match the input archive bytes; capture-draft metadata is equal.

The native continuity exports are under `evidence/v08/actual-refinement-262/native/`. The unchanged original fixture files remain under `inputs/`. Browser state, databases, credentials, and runtime data are excluded from the source packages.

## Validation and retained failures

Final Atlas and Kanso TypeScript checks and production builds passed. The four affected existing Atlas suites passed 38/38. Both application patches passed a dry run against their original preimages. No native page exceptions were recorded. The latest disk receipt was 70% used.

Every native command and result is retained under `runners/` and `runs/`; screenshots and accessible/geometry state are under `captures/`. The gallery copies the PNGs unchanged. The two working layout alternatives, ordinary pointer and keyboard use, native touch downloads, and actual text enlargement are preserved.

`evidence/v08/actual-refinement-262/first-failures-index.json` indexes the first failures. These include early layout specificity/history-column mistakes, the image parser typecheck attempts, an existing session-media assertion that needed its new prop path, selector ambiguity/navigation assumptions, the enlarged-card panning, and two evidence assumptions:

- Atlas Create backup downloads immediately. The first wait incorrectly expected a new server backup card. The completed native download was retained and used for the successful fresh restore; the operation was not repeated.
- A first archive comparison used physical storage filenames. The final comparison follows the existing attachment IDs and each archive's stored path; all original bytes and metadata pass.

Earlier failed results, screenshots, and logs remain intact.

## Cleanup and scope

All owned application browsers and servers are closed. `evidence/v08/actual-refinement-262/runtime-cleanup.json` records the closures and confirms ports 25340–25359 are closed. Final worker cleanup is recorded in `cleanup.json` and the durable task's process status.

The durable task is `8463b33f71e54da6a28f8c0d61a91312`; its worker is `3f4066397ac445c1ae2718d3b2a6e810`. The final task/process status accompanies this handoff.

Work is confined to the three owned 262 directories. The formal Training Atlas and Kanso trees, shared services, predecessor candidates, sealed reviews, canonical Productive UI sources, and Git remain unchanged. Root owns integration and the new independent review.
