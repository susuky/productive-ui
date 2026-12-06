# Kanso refinement36 — builder handoff

The frozen candidate resolves the three assigned UI causes: Fit now frames the full original scene inside the space left by active native controls; moving a note opens its destination ancestry while retaining the note’s child disclosure; and the home index no longer gives its first row an unsupported selected-looking emphasis.

The candidate was built from the actual Kanso working tree copied at **2026-12-06T01:54:00.016157Z**, including the concurrent expense work. Five source files changed. The final source and build were frozen at **2026-12-06T02:35:15.549160Z**. This is a builder result with observed outcomes; the original daily35 review and scores remain sealed.

## Deliverables

| Item | Exact path |
|---|---|
| Complete frozen source | /home/nvidia/ping/productive-ui/.artifacts/kanso-refinement-36/source-frozen |
| Complete frozen frontend | /home/nvidia/ping/productive-ui/.artifacts/kanso-refinement-36/dist-candidate-02 |
| Untouched copied source baseline | /home/nvidia/ping/productive-ui/.artifacts/kanso-refinement-36/source-before |
| Built baseline frontend | /home/nvidia/ping/productive-ui/.artifacts/kanso-refinement-36/dist-baseline |
| Minimal five-file patch | [kanso-refinement36.patch](kanso-refinement36.patch) |
| Exact source inventory | [frozen-source.json](../../../../evidence/v08/kanso-refinement-36/frozen-source.json) |
| Public deliverable inventory | [PUBLIC-MANIFEST.json](PUBLIC-MANIFEST.json) |
| Neutral fresh-fixture instructions | [OPERATIONS.md](OPERATIONS.md) |
| Matched visual pairs | [matched-evidence-pairs.json](../../../../evidence/v08/kanso-refinement-36/matched-evidence-pairs.json) |

The source inventory compares 1,075 copied source/config/public/test files: **1,070 remain unchanged**. Source-before and source-after copies of the five changed files accompany the patch. The actual Kanso repository was read for the baseline and dependencies; no actual source, production service, database, stage, commit or deployment was changed by this task.

## 1. Fit respects occupied native tool space

### Demonstrated cause and narrow change

The previous framing reserved the bottom zoom actions but calculated the available scene against canvas space occupied by the open drawing and properties controls. On the original 18-element scene, the left properties panel covered the first source card and Entrance; the top toolbar overlapped the multiline text.

CanvasEditor now reads the visible native control rectangles and reserves their occupied edges before applying the existing camera update. It uses native getCommonBounds, the existing zoom limits and CaptureUpdateAction.NEVER. The change writes camera zoom and scroll only. It does not move authored objects, edit their content, change bindings, or add a history step.

Mobile properties retain the existing native panel and controls. Its maximum block size is 42% of the actual canvas height; the remaining properties scroll within that panel. The vertical mobile utility cluster reserves side space. This distinction matters: candidate01 mistakenly treated that cluster as top occupancy, and its true2× phone state failed. Candidate01 source, build, screenshots and measurements remain available.

### Matched original-scene outcomes

Each state uses the complete original scene and the same selected East-window rectangle, with drawing tools and properties open. The desktop/tablet numbers count elements whose projected bounds intersect active controls. The final candidate has zero intersections and zero elements outside the stage in all five states.

| Viewport and text | Baseline observation | Frozen candidate02 |
|---|---:|---:|
| 1440 × 900, native text | 7 elements overlap controls | 0 overlaps; all 18 in stage |
| 1024 × 768, native text | 9 elements overlap controls | 0 overlaps; all 18 in stage |
| 1024 × 768, actual 2× text | 14 elements overlap controls | 0 overlaps; all 18 in stage |
| 390 × 844, native text | Active properties panel covers the scene | 0 overlaps; all 18 in stage |
| 390 × 844, actual 2× text | Active properties panel covers the scene | 0 overlaps; all 18 in stage |

The exact pairs and observation JSON are in [matched-evidence-pairs.json](../../../../evidence/v08/kanso-refinement-36/matched-evidence-pairs.json). Each of the five candidate native exports compares with its full before-Fit export at **zero raw field differences**, including element order, IDs, content, geometry, custom data and relationships. See [candidate02-full-native-summary.json](../../../../evidence/v08/kanso-refinement-36/candidate02-full-native-summary.json).

The phone overlap observer was corrected during this work. Its first version measured the transparent App-bottom-bar wrapper; the final version measures its visible Island child. The original baseline normal-phone DOM capture records an actual properties Island from y=120 to y=772, covering the full scene. Both baseline phone screenshots preserve the visible obstruction. The original count of 18 wrapper intersections remains in its original JSON; the report does not silently replace it with a new measurement. See [baseline-phone-actual-panel-dom.json](../../../../evidence/v08/kanso-refinement-36/baseline-phone-actual-panel-dom.json) and [observation-corrections.json](../../../../evidence/v08/kanso-refinement-36/observation-corrections.json).

### Manual camera intent

A real native zoom to 1.1 and Space-plus-pointer pan established a manual camera:

- scrollX = -165.06818181818187
- scrollY = -105.59090909090907
- zoom = 1.1

Closing and reopening drawing tools preserved those values exactly. An explicit Fit returned to automatic framing. With automatic Fit active, closing the tools reclaimed their space and reopening them reframed into the reduced workspace. The observer defers during an active pointer gesture. Complete native exports before and after the camera journey have zero raw field differences. See [candidate02-camera-journey-summary.json](../../../../evidence/v08/kanso-refinement-36/candidate02-camera-journey-summary.json).

### Real touch and source reading

A fresh mobile context used trusted touch pointer events. Its normal and true2× Fits retained all 18 elements without overlap. Swiping the existing properties panel changed scrollTop from 0 to 215, with clientHeight 286 and scrollHeight 864.

At true2×, the user could tap the original source card, use the existing Focus action to read the card, and open the original note. The original note ID was reached and all 12 complete original paragraphs were present. This is the usable reading path after fitting a large scene on a phone. The complete event stream, screenshots and native export are retained in [candidate02-touch-source-journey.json](../../../../evidence/v08/kanso-refinement-36/candidate02-touch-source-journey.json).

## 2. Move retains visible tree context

The baseline move completed its data operation, then left the destination branch collapsed. The active long note and its child disappeared from the visible tree. This was reproduced by moving the original long note to Inbox, expanding its child branch, then moving it into the original Walks notebook.

After the existing successful move, the candidate expands the destination notebook and each ancestor in the existing treeDisclosure state. It preserves unrelated branches and the active note’s existing child disclosure.

| Observation after the same move | Baseline | Candidate02 |
|---|---|---|
| Destination branch | Collapsed | Expanded |
| Original long note visible | No | Yes |
| Original child visible | No | Yes |
| ArrowRight from parent reaches child | Required reopening destination first | Reaches original child directly |
| Child remains visible after reload | Destination initially closed | Yes |

The actual keyboard journey focused the original parent, pressed ArrowRight, then Enter, and opened child ID 291ce2da-829c-4960-9df2-a05334ae131a. After reload the child and ancestry remained visible. On phone, the existing parent-back control returned from the child to the original long note, retaining all 12 complete paragraphs. See [candidate02-move-keyboard-reload.json](../../../../evidence/v08/kanso-refinement-36/candidate02-move-keyboard-reload.json) and [candidate02-phone-parent-content.json](../../../../evidence/v08/kanso-refinement-36/candidate02-phone-parent-content.json).

### Complete workspace differences, including the existing wiki record regeneration

The full workspace ZIPs contain 17 notes, 6 notebooks and 12 links. All three authored note titles and contents, the parent-child relationship, and notebook records remain exact. The before/after Move comparison contains **10 raw differences**:

- The archive export timestamp.
- notebook_id, updated_at and list_updated_at for the original parent and child: six fields.
- Three structural differences from removing/recreating the derived wiki reference record: its order entry, removed old record and added new record.

The regenerated record retains source, target, type, source_block, target_block, label, origin and evidence. Its **ID and created_at change**. This same regeneration occurs in the untouched baseline. The full original, baseline-after-Move, candidate-before-Move, candidate-after-Move and final records are preserved in [existing-wiki-reference-full-records.json](../../../../evidence/v08/kanso-refinement-36/existing-wiki-reference-full-records.json). The complete raw comparison is [candidate02-move-workspace-full-differences.json](../../../../evidence/v08/kanso-refinement-36/candidate02-move-workspace-full-differences.json).

This UI change leaves that existing native metadata operation intact. The ID/time differences are retained as observed data behavior.

## 3. Home first-row emphasis has a real visual meaning

The previous first row received continuation styling from recentNotes[0], with a fallback to resultRows[0]. In a fresh context this emphasized the first row despite no current selection. The resulting larger/stronger row implied a distinction that the current state did not provide.

Two real focused alternatives were rendered with the same complete 17-note dataset:

- **A — uniform existing row styling:** retain the current type, spacing, order, excerpts and metadata, remove unsupported first-row emphasis.
- **B — uniform serif titles:** give every row a stronger editorial title treatment.

Alternative A was carried into the candidate. It restores a single understandable index while retaining the existing identity and actual hover/focus/selection states. The complete row arrays match the baseline exactly. Desktop and phone paired screenshots are provided, along with a real ArrowDown focus observation. No explanatory label or secondary action row was added. See [composition-decision.md](composition-decision.md) and [candidate02-home-comparison.json](../../../../evidence/v08/kanso-refinement-36/candidate02-home-comparison.json).

## 4. Native operation and history regression evidence

All interactions used the existing native controls and input paths. The original 18-element scene was imported through the native workspace chooser into a fresh empty synthetic fixture. No scene data was rewritten through an API or database operation.

Each exported file is complete. The comparison maps elements by ID and also compares their order, then recursively compares every field. All raw differences remain. The bookkeeping column groups only element version, versionNonce and updated; these values are not removed from the underlying comparison.

| Actual operation | Changed-state raw differences | Undo raw differences | Undo differences outside native bookkeeping |
|---|---:|---:|---:|
| Select all → Shift+ArrowRight, actual +5 world units for all 18 | 72: 18 positions + 54 bookkeeping | 54 | 0 |
| Redo then visible Undo | Redo repeats the same 72 differences | 54 | 0 |
| Pointer rigid translation of all 18, +40x / -20y | 90: 36 positions + 54 bookkeeping | 54 | 0 |
| Move only East window with bound text/arrow | 17: 8 geometry + 9 bookkeeping | 9 | 0 |
| Resize East window using native handle | 18: 9 geometry + 9 bookkeeping | 9 | 0 |
| Edit bound text through native textarea | 9: 6 text/geometry + 3 bookkeeping | 3 | 0 |

The first pointer attempt still had the all-element selection after Escape, so it actually tested rigid translation. Its original files remain. A real blank-canvas click then established the intended single-object selection for the separate single-move test.

The resize changed the East-window width from 269.9999999999999 to 309.9999999999999 and height from 119.99999999999999 to 103.99999999999999. Undo restored the original floating-point geometry exactly, including bound text and arrow geometry.

The native text edit appended the complete line “雨後的光線 · Window light at 18:06” to “東窗 East window”. Native text layout wrapped it, changed its bounds, and Undo restored original text and geometry. Full values and screenshots accompany the exports.

After all operations, reload, a fresh touch context, source reading and final reload, the scene still has all original 18 elements and exact authored content, geometry, bindings and source-card data. Relative to the candidate’s before-Fit export, the final raw comparison has **54 bookkeeping differences and zero other differences**. See [native-difference-counts.json](../../../../evidence/v08/kanso-refinement-36/native-difference-counts.json), each complete comparison listed there, and [candidate02-final-reloaded-scene.excalidraw](../../../../evidence/v08/kanso-refinement-36/candidate02-final-reloaded-scene.excalidraw).

### Original import differences remain visible

Relative to the independent reviewer’s original native file, the final export has **70 raw differences**:

- 54 native version/versionNonce/updated differences after editing and Undo.
- 14 originally null boundElements fields restored as empty arrays.
- The freedraw lastCommittedPoint changed from [120, 0] to null.
- The native file’s source origin changed with the isolated fixture URL.

The latter 16 were already present on the untouched baseline import/export path. The first baseline comparison had those 16 plus six bookkeeping differences. The final report keeps both original and final complete comparisons, including [candidate02-final-vs-original35-full-differences.json](../../../../evidence/v08/kanso-refinement-36/candidate02-final-vs-original35-full-differences.json).

## 5. Actual 2× text observations

Every measurement uses the existing text-enlargement helper. It snapshots HTML and every HTMLElement together before applying exactly twice the original computed font size and twice each originally numeric line height. It records original/requested/actual values and checks native appearance. For an original nonnumeric line height such as normal, the numeric requested value remains null and the actual value is recorded.

There are **18 saved observations covering 12,698 element observations**. Sixteen are complete. The two incomplete observations are the actual DOM replacements during source-card reading and opening the original note; both remain in the evidence.

| Final complete state | HTMLElement count | Original nonnumeric line heights | Font / numeric line-height / appearance mismatches |
|---|---:|---:|---:|
| Phone properties, initial and after Fit | 678 each | 403 each | 0 / 0 / 0 |
| 1024×768 properties, initial and after Fit | 691 each | 421 each | 0 / 0 / 0 |
| Fresh touch context, initial and after Fit | 678 each | 403 each | 0 / 0 / 0 |
| Source-card reading after fresh full snapshot | 691 | 400 | 0 / 0 / 0 |
| Original note after fresh full snapshot | 528 | 262 | 0 / 0 / 0 |

The first reading rerender observation had 24 disconnected elements, 37 added elements, seven font mismatches and three numeric line-height mismatches. The original-note rerender had 296 disconnected elements and 133 new elements. Those observations correctly show that a prior snapshot no longer covers the current DOM. The next observations restore native text, capture every current HTMLElement anew, and apply/measure 2× again; both are complete with zero mismatches.

The HTML text measurements do not change native canvas scene coordinates or stored text font sizes. The full scene is framed as authored; actual reading was verified with the existing Focus and Open original controls. Every original/requested/actual measurement is available through [typography-observations-summary.json](../../../../evidence/v08/kanso-refinement-36/typography-observations-summary.json).

## 6. Preserved attempts and corrections

[FAILURES-AND-CORRECTIONS.md](FAILURES-AND-CORRECTIONS.md) records the original setup/locator mistakes, two observation-helper stalls, candidate01 phone failure, pointer-selection preparation and rerender measurements. Original screenshots, native downloads and JSON are retained under their original filenames. Corrections use new filenames.

The two stalled baseline browser processes were explicitly closed with cancellation/-9 after their observation-helper waits hung. All subsequent browsers, all fixture services and all builds finished with exit 0. The final candidate02 browser drained 30 download events before closing. [process-exits.json](../../../../evidence/v08/kanso-refinement-36/process-exits.json) records exact process IDs and exits.

## 7. Integration and independent operation

The patch changes exactly:

1. src/App.tsx — expand moved-to ancestry after the successful existing move.
2. src/components/CanvasEditor.tsx — occupied-control Fit bounds and automatic/manual camera observation.
3. src/components/KnowledgeDesk.tsx — uniform row class.
4. src/components/canvas-focus.css — scrollable native mobile properties size.
5. src/components/knowledge-desk.css — remove unsupported continuation row styling.

The native history/keyboard integration files and dependency version 0.18.1 remain unchanged. All expense sources and unrelated navigation/data code match the copied baseline. The build completed successfully; its full output is [build-candidate-02.log](../../../../evidence/v08/kanso-refinement-36/build-candidate-02.log).

Root owns review, integration and deployment. The neutral operations packet starts the frozen source/build with a new synthetic database and new browser profile. Its bootstrap was actually started on ports 20010/20011, returned HTTP 200, rendered 14 seed notes, and closed cleanly. It contains operating instructions and ordinary initial content without prior scores, deductions or expected conclusions.
