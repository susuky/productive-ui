# First verdict — mature-photo-cold-20

**Frozen blind-review decision, 2026-12-05 UTC.** This decision follows the prewritten 100-point rubric and the actual user workflows recorded in the accompanying ledger. No product source or historical review contents informed it. These first scores will not be revised after a source phase.

| Product | Score | Adopt? | World-class for a user with no design background? |
| --- | ---: | --- | --- |
| S — Squoosh | **100 / 100** | **Yes** | **Yes** |
| D — Editable architecture diagram | **100 / 100** | **Yes** | **Yes** |
| F — Photography cases and delivery | **100 / 100** | **Yes** | **Yes** |

No evidence-backed product deduction remained after completing the workflows and resolving the recorded test-selector mistakes. The scores follow the frozen criterion weights; a lower score would require an observed shortfall that this review did not establish.

## S: the exported image matched the controls

The opaque photographic workload began with an actual 3872 × 2592 red panda photograph. Changing quality and enabling resize produced a downloaded 1200 × 803 RGB JPEG. A separate 960 × 640 RGBA version, including fully transparent and partially transparent regions, produced a 480 × 320 RGBA WebP with alpha values spanning 0–255. The files were decoded, not judged only from the output badges.

Manual 100% zoom visibly enlarged the image. Fit returned it to the available work area. At narrow and short sizes the preview changed with the controls' layout. At 390 × 420 with genuinely doubled text, the quality field and download action remained usable; an actual quality-57 WebP decoded to 480 × 320 RGBA.

Offline reload retained the working image/settings, and an offline quality change re-encoded and downloaded successfully. A new S context reopened the actual WebP export. Keyboard ArrowRight moved the focused comparison divider from 50 to 51.

**Key evidence:** `S-real-03-zoom100.jpg`, `S-real-04-fit.jpg`, `S-real-05-resized.jpg`, `S-alpha-04-fresh-output-reopen.jpg`, `S-short-2x-quality-completed.jpg`, `S-32-keyboard-divider.jpg`, `S-decode-results.json`, `offline-artifact-decode.json`.

## D: editing survived a native roundtrip

The three routes were actually opened. The layout presented the full architecture on larger screens and readable sequential route content on narrow screens, with a full-diagram link. Native and SVG downloads were opened. Real 2× typography included the SVG text: the title changed from 34 to 68 px, section headings from 26 to 52 px, and relationship labels from 22 to 44 px.

The official editor at https://excalidraw.com/ imported the downloaded native file. Through the actual canvas/text interface, Web app was renamed Client portal and the Google node group moved 70 units right and 30 down. Its connection moved with the node. The edited native download was imported in a fresh official-editor context, visually checked and saved again.

Independent enumeration of those actual files found:

| Native data | Original | Edited | Reopened |
| --- | ---: | ---: | ---: |
| Total elements | 79 | 79 | 79 |
| Text elements | 45 | 45 | 45 |
| Rectangles | 17 | 17 | 17 |
| Arrows | 14 | 14 | 14 |
| Arrow endpoint bindings | 28 | 28 | 28 |
| Bound-element references | 42 | 42 | 42 |
| Groups | 14 | 14 | 14 |
| Dangling references | 0 | 0 | 0 |

All original IDs remained. The edited and reopened documents matched in meaningful geometry, text, group membership and bindings. These counts were measured from the downloads; no supplied count determined the result.

The native File System Access picker did not emit a supported chooser in the initial headless context. A fresh official-editor context then used the application's existing file-input/download fallback. That environment path and the actual local filenames are recorded in provenance. The document was never injected into app state.

**Key evidence:** `D-route-Overview.jpg`, `D-route-Upload-PDF.jpg`, `D-route-Ask-a-question.jpg`, `D-svg-reopened.jpg`, `D-native-03-label-edit.jpg`, `D-native-04-edited.jpg`, `D-native-06-fresh-reopened.jpg`, `D-roundtrip-result.json`.

## F: the working data survived export, reload and a failed write

The cases contained newly entered fictional clients, a long CJK/English title, a long mixed-language brief, a real JPEG photograph and a real PNG detail. The reviewer attached a long feedback entry to the JPEG, reopened that photograph and confirmed the association. The second photograph did not inherit that feedback.

A delivery containing both photographs exported to a standalone HTML file. A new context, already offline, opened that file and displayed its content and images. Its actual original-file links downloaded the JPEG at 1195 × 800 and PNG at 600 × 800. A separate fresh app context imported the exported JSON and retained the case, photographs, feedback and delivery. Feedback completion and delivery completion survived reload.

Drafts survived both cancel/reopen and a full reload. A controlled storage-write failure left the complete case form intact, displayed the failure and changed the save action to Retry. Restoring the browser write methods and clicking Retry saved the new case; reload confirmed it. Archive/Undo also restored the case through the visible control.

At 390 × 420 with true 2× typography, the photo modal scrolled to feedback and original-download controls. The final short-screen download was performed after a clean baseline reload and fresh scaling pass and decoded to the original JPEG dimensions. Keyboard opening focused the case title, and Escape returned focus to New case.

**Key evidence:** `F-03-draft-reopened.jpg`, `F-08-fresh-new-upload.jpg`, `F-13-photo-feedback-reopen.jpg`, `F-18-delivery-saved.jpg`, `F-23-offline-html-photos.jpg`, `F-21-imported-photo-feedback.jpg`, `F-24-write-failure.jpg`, `F-25-write-recovery-reload.jpg`, `F-26-draft-reload.jpg`, `F-37-final-short-photo-2x.jpg`, `F-39-resolved-observation.jpg`.

## Viewport and typography coverage

The baseline and 2× matrices used 1440 × 900, 1024 × 768, 390 × 844, 320 × 640, 390 × 420 and 390 × 480 for every product. The 18 baseline observations reported document widths equal to viewport widths. Screenshots, including the dynamic previews and short-screen controls, were visually reviewed.

Twenty-one exact typography snapshots recorded 2,065 element values. Every captured font size and numeric line height was doubled once from its initial computed value; the readback reported zero multiplication mismatches. HTML root and SVG text were included. Evidence is in `typography-summary.json`, the individual `*-typography.json` files, and corresponding screenshots.

## Frozen materials

- `rubric.md`: criterion weights and decision rules written before product UI use.
- `criterion-ledger.md`: each award and the evidence supporting zero deductions.
- `provenance.md`: read boundary, actual fixture and export paths, official-editor fallback, typography method and failed-attempt corrections.
- Raw evidence: `evidence/v08/mature-photo-cold-20/`, including the complete `events.jsonl`.

No product fix is requested by this first verdict. Source inspection is unnecessary to explain these outcomes. Cleanup is recorded after the freeze without changing the scores.
