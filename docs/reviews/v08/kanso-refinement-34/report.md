# Kanso refinement 34 — builder handoff

Date: 2026-12-06 UTC. Owner: daily_cold_24. Status: complete.

## Result

The six observed deductions in the sealed daily32 review have concrete source changes and operated evidence. The leading home row is shorter, small desktop labels are selectively larger, Move is available directly in both existing menus, inserted source cards leave selected content visible, the original short-delay Undo restores the preceding scene, and Fit All reserves room for the enlarged floating zoom control.

This handoff assigns no new product score. The original review, scores, failed operations, and frozen versions remain unchanged.

The final candidate is `/home/nvidia/ping/productive-ui/.artifacts/kanso-refinement-34/dist-candidate-02`, built from the six changed files in `/home/nvidia/ping/productive-ui/.artifacts/kanso-refinement-34/source`. The build exited 0. The source baseline is `.artifacts/kanso-native-30/source`; its frontend is `.artifacts/kanso-native-30/dist-candidate-04`.

All authoring, native file import/export, selection, movement, editing, Undo, Redo, and camera actions ran through the browser UI. React/native history inspection was read-only. Setup used synthetic fixtures in private directories. The actual Kanso working tree, production services, production database, old evidence, and skill were not modified by this agent.

## Six deductions and actual results

| Original deduction | Change | Operated result | Main evidence |
|---|---|---|---|
| Leading desktop row consumes disproportionate height | Retain the green edge, pale paper, serif title and one-index composition; reduce desktop padding and title size | Same 14 records: leading row 129 → 97 px at normal text; 216.609375 → 188.21875 px at true 2×. Regular normal rows remain 85 px. Phone leading row remains 114.59375 px normal and 329.46875 px at 2×. | Home pairs and metrics in paired-evidence.json |
| Subtle desktop secondary labels/icons weaken scanning | Increase the actual small filter, context, navigation, section and settings targets selectively | Filter/Organize text 12 → 14 px; record context 12 → 13 px; selected navigation text 13 → 14 px; section/settings 12 → 14 px, with corresponding small icon changes. Candidate01's clipped 2× notebook filter was retained and corrected with an em-based width. | source-after styles; candidate01 clipping record; candidate02 home screenshots |
| Move requires a nested path, with a competing tab menu | Move is first-level in the existing document menu and added to the existing tab menu; coherent document/tab tooltips | Both menus reach the picker in two activations. Keyboard move, reload, tab-menu return, Escape focus restoration and phone touch at normal/2× worked. The full note changed only notebook_id and two update timestamps; return preserved every other field. | candidate02-move-complete-native-comparison.json; move screenshots |
| Source insertion covers selected sticky | Place new native card bounds adjacent to selected native bounds, trying collision-free alternatives | Controlled same-content replay: overlap 56,980 → 0 scene-square units. All six original element records, IDs, bindings, text and geometry are exactly unchanged on insertion. New card opens the original long document. | matched-before/after-insertion-observation.json; full native exports |
| Initial short-delay Undo produces no scene change | Exclude standalone selection-only entries from native History.record; preserve appState on actual edits. Extend the existing rigid-history guard to the reproduced attached arrow-label layout delta | Two fresh actual authoring replays restore every meaningful field on Undo/Redo, including the fallback-font label geometry. Immediate and settled movement also pass. Native selected IDs/groups after Undo equal the pre-move selection. | original replay/history observations; candidate01/02-short-delay-complete-comparison.json |
| At 1024×768/2×, floating zoom controls cover the fitted excerpt | Measure the existing zoom control and reserve its occupied bottom area during Fit All | Exact controlled original long-title scene: third excerpt overlay 4,912.378988 → 0 px²; full card overlay 8,380.098073 → 0 px². Every full scene field remains unchanged. | matched-before/after-fit-1024-2x-geometry.json and screenshots |

The [paired evidence index](../../../../evidence/v08/kanso-refinement-34/paired-evidence.json) gives exact file pairs, content scope, viewport and typography records.

## Composition decisions

The Productive UI art-direction, layout, typography, refinement, interaction and frontend-engineering references guided this builder pass. No skill files were edited.

Two materially different arrangements were rendered with the same original 14-note content:

- **A: compact editorial row.** Title remains above the preview, with less leading-row padding.
- **B: split editorial row.** Title and preview occupy separate horizontal columns.

A was carried forward because the title-to-preview reading order remains continuous and recognizable while recovering 32 px of desktop vertical space. B introduced a second horizontal scan and visually separated the preview from its title. The green edge, serif emphasis, restrained colors, divider rhythm and single index remain. Secondary utilities stay within their existing controls.

The original alternative CSS, screenshots, measurements and overview remain in `composition-A-compact-editorial.*`, `composition-B-split-editorial.*`, and `composition-alternative-measurements.json`.

The first candidate exposed a real 2× clipping issue in the notebook select: increasing its text without changing the old fixed width clipped the value. Candidate02 uses a 12em maximum width for that control. The failed candidate01 screenshot and clipping observation are preserved.

## Native history diagnosis

The original sequence was reproduced by creating the complete original two long multilingual sticky notes and labeled arrow through visible controls. The replay keeps the original short waits, move, export, blank-canvas click, Undo and Redo. It includes the original label transition from a fallback measurement to the loaded font.

On the frozen baseline, the move produced an element-history entry. The following blank click produced a separate appState-only selection entry. Undo consumed that entry, changed history availability, and left the visible scene unchanged. Continuing through the old selection entries exposed a second concrete difference: attached arrow-label geometry was recomputed after applying the historical delta.

The source correction stays in the existing Excalidraw 0.18.1 integration:

1. A history entry is skipped only when there are zero element changes and all changed appState keys are selection keys: selectedElementIds, selectedGroupIds or selectedLinearElementId.
2. The native store still advances its snapshot. Entries with actual element changes keep their appState selection data.
3. The existing rigid-history guard recognizes the demonstrated attached arrow-label layout change when the complete local historical values and arrow relationship match. It restores the historical label width/height/wrapped text for that recorded delta.
4. Normal new text layout, the existing bound-text and resize paths, and the native Undo/Redo stack remain in use.

The integration transforms both the readable and production native bundle patterns. The exact before/after helper is included in the patch. No replacement Undo engine, scene rollback, arbitrary delay or rewritten golden scene was introduced.

Two fresh original authoring replays passed. Each Undo/Redo comparison has zero meaningful differences and 12 native version/versionNonce/updated differences. Their history counts are 8 before move, 9 after move, 8 after Undo and 9 after Redo. [Native selection restoration](../../../../evidence/v08/kanso-refinement-34/native-selection-restoration.json) also compares the complete observed selection/camera state before movement and after Undo.

The baseline no-op sequence, subsequent failed geometry restoration, full native history observations, font readiness observations, original screenshots and later passing replays all remain public.

## Focused native regressions

Every comparison retains all fields. Version, versionNonce and updated differences are listed separately, with their full values retained in the same JSON. The [complete comparison index](../../../../evidence/v08/kanso-refinement-34/complete-native-comparison-index.json) points to each comparison section.

| Actual operation | Scene | Undo meaningful differences | Redo meaningful differences |
|---|---|---:|---:|
| Original short-delay authoring replay, candidate01 | Newly authored original Host/Rain/arrow inputs | 0 | 0 |
| Original short-delay authoring replay, candidate02 | A second fresh authoring session | 0 | 0 |
| Immediate Rain movement | Original long multilingual replay | 0 | 0 |
| Settled Host movement | Original long multilingual replay | 0 | 0 |
| Plain ArrowRight, visible Undo | Original 030, 19 elements | 0 | 0 |
| Shift + held ArrowLeft, Ctrl+Z / Ctrl+Shift+Z | Original 030, 19 elements | 0 | 0 |
| Whole-group pointer drag | Original 030, 19 elements | 0 | 0 |
| Held ArrowLeft | Existing second native scene, eight elements | 0 | 0 |
| Complete original bound-text replacement | Existing second native scene | 0 | 0 |
| Touch translation | Original 030 ellipse and connected content | 0 | 0 |
| Touch resize at the original top-edge gesture point | Original 030 ellipse, bound text and arrow | 0 | 0 |
| Insert source card | Original six-element Host/Rain scene | 0 | 0 |

The 19-element scene was imported from the original correct checkpoint, not the already-corrupted 033 checkpoint. Its original workspace was also imported through the actual native chooser so the source note exists. The eight-element second scene uses its full original native file. Element IDs and relationships were not regenerated for these checks.

After the operations, reloading both the 19-element and eight-element scenes produced zero meaningful differences; their native version bookkeeping advanced. The inserted card's full original title and source-note relationship remained. Native insertion Undo is exact; Redo changes only 15 bookkeeping fields.

Touch camera checks changed zoom from 0.4022471910 to 0.76427. A two-finger pan and collapsing the drawing tools retained the manual zoom. The complete exported scene before and after camera gestures is exactly equal, including metadata. Screenshots and measured camera values are retained in `candidate02-touch-camera-complete-observation.json`.

## Native files and retained normalizations

The 18-note original daily32 workspace was imported through the visible file chooser into a genuinely empty candidate fixture, then exported through the visible workspace action.

- All 18 note IDs are exact.
- The complete workspace comparison records 424 raw field differences: 422 fields in the auto-opened synthetic tide note's editor hydration, one source origin and the export time.
- The tide note retains all 94 block IDs and every complete text value. Strings become native rich-text arrays; empty children and default properties are added. Full before/after block values are in `fresh18-normalized-block-full-values.json`.
- All 32 previously present native, Markdown, database export and version members are byte-for-byte equal. Two native hydration documents are newly present.
- The full raw 424 differences remain in `candidate02-fresh18-complete-native-comparison.json`.

New source-card reload retains the existing four `boundElements: null → []` normalizations on card text. The complete values are in `candidate02-review-insertion-undo-reload-comparison.json`. Importing that reloaded native card scene into a new canvas through the actual file chooser has zero differences across all element fields, appState and files.

The final operated archive contains 41 synthetic notes from the original workspace, the original regression workspace and new native imports. It is provided as `candidate02-final-operated-workspace.zip`. The separate empty-fixture 18-note round trip remains available as `candidate02-workspace-fresh-import-roundtrip.zip`. Neither archive contains production user data.

## Typography and responsive evidence

The existing `text-enlargement.mjs` helper captured HTML and every HTMLElement together before changing styles, then applied exactly 2× each original computed font size and each originally numeric line height. Native appearance stayed unchanged. Original nonnumeric line heights remain explicitly nonnumeric in the records.

There are 22 typography observations containing 12,321 element measurements. Nineteen observations are complete, with zero font, numeric line-height and appearance mismatches. The controlled 1024×768 pair has 615 elements on each side, including HTML, and another complete measurement after Fit All. Each has 340 originally nonnumeric line heights.

Three intentionally retained post-rerender observations are incomplete:

- Home filtering disconnects 132 original nodes and adds two; the old measurement has one font/line mismatch.
- Opening the phone Move picker adds 26 nodes and produces two font/line mismatches against the earlier menu snapshot.
- Completing the phone Move action disconnects 39 nodes, adds seven and produces five font/line mismatches against the picker snapshot.

For the displayed filtered home and phone picker screenshots, native styles were restored, the current DOM was resnapshotted, and exact 2× was applied and measured again. The phone picker has 567 elements and zero mismatches. The after-action observation remains explicitly incomplete; it is not presented as a complete 2× capture.

The focused coverage is the affected desktop home at 1440×900, the original enlarged canvas at 1024×768, and the changed phone menu/picker at 390×844, with normal and measured 2× states. Existing unrelated viewport matrices were not rerun.

## Preserved failed attempts

Five browser exceptions retain their original request, stack and screenshot: insertion search role (#021), collapsed native drawing controls (#040), the Original Note accessible-name lookup (#042), export-helper menu state (#044), and a desktop-only zoom-widget measurement selector on phone (#057). Corrected attempts have new filenames.

Other retained evidence includes the candidate01 filter clipping, the first nonmatching canvas checkpoint and imported-title fit capture, source edit/read setup errors, process-cap transport errors, the original no-op history replay, and the initial neutral-launcher row-count selector mistake. [The failure ledger](failure-ledger.md) separates product findings from locator, state, measurement and launch mistakes.

## Merge and runtime handoff

The exact six changed paths are:

- src/App.tsx
- src/components/NoteTabs.tsx
- src/components/CanvasEditor.tsx
- src/components/knowledge-desk.css
- src/styles.css
- scripts/excalidraw-history.mjs

[The frozen descriptor](../../../../evidence/v08/kanso-refinement-34/frozen-source.json), exact source-before/source-after copies and [unified patch](../../../../evidence/v08/kanso-refinement-34/kanso-refinement-34.patch) are the merge inputs. The patch contains 274 lines. Candidate02's complete build log is included.

The parent owns integration into the concurrent real working tree and deployment. The builder evidence evaluates the private frozen candidate02 build.

All 11 owned fixture processes, the browser driver and both builds exited 0. The browser drained 97 actual download events and closed its contexts. No other agent's process was closed. The [process record](../../../../evidence/v08/kanso-refinement-34/process-exits.json) has the exact owned process IDs, outcomes and final output cursor.

The [neutral UI-only operations packet](OPERATIONS.md) starts a new synthetic fixture with a new data directory and ports. Its launcher was actually smoke-tested on a new directory and displayed the 14 initial synthetic records. It contains no deduction list, repair hints or expected verdict.

The public manifest lists only this handoff's report/evidence files. Private databases, profiles, data directories, generated Python caches and bytecode are excluded.
