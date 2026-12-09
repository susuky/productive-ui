# Kanso refinement 424 — author report

## Result

The three observed layout gaps were refined and verified against the complete native workspace. The candidate is frozen independently on source/build 415. The sealed PRODUCT420 verdict is unchanged.

| Actual use case | Before | After | Consequence |
| --- | ---: | ---: | --- |
| History reading area at 390 × 400 | 125.8125 px | 239.8125 px | 114 px more reading height, a 90.6% increase |
| Longest result for 電梯 at 320 × 568 | 293.6875 px | 154.1875 px | 47.5% shorter; the full note opens normally |
| Desktop notebook metadata column at 1440 × 900 | 57.59375 px | 144 px | 十二月工作坊 occupies one line instead of two |
| Height of that notebook name | 39 px | 19.5 px | The existing metadata column reads as one aligned unit |

All 12 results for the matched search retain the same IDs, order and full DOM text. The selected historical view retains the same complete 1,047-character DOM text. Source content was not shortened to obtain these measurements.

## Working input and final workspace

The author run used the full frozen 415 source and production build, together with the final receiving archive from 420:

- Input: 41 notes, 156 versions, 25 attachments, one capture draft.
- Final native workspace: **42 notes, 160 versions, 25 attachments, one capture draft**.
- Added working note: 十二月修繕｜開場前核對與回訪接手, ID `1015e6d0-2bb4-49be-b5d9-8722590c7e7e`.
- Its completed six-paragraph body was 503 characters; the subsequent continuation produced 561 characters.
- Source and evidence from419 were not read or changed. Earlier candidates and sealed reviews were left intact.

## Source changes

Only these four files differ from frozen 415. The complete source archive contains all 571 baseline files.

| File | Change |
| --- | --- |
| `src/App.tsx` | Move the existing Restore action and its handler into the history header. Keep the full accessible name and use the existing short translated Restore label. Remove the separate footer button. |
| `src/components/VersionContent.tsx` | Offset automatic first-change positioning by the actual sticky mode-bar height plus 12 px. |
| `src/daily-reading.css` | Let notebook metadata fill the already reserved column. Restore the complete two-line mobile excerpt-clamp properties. |
| `src/writer-controls.css` | Make the history mode bar sticky; reclaim the mobile dock area while history is open; keep Restore in the existing header; remove obsolete footer spacing. |

The native version selector, older/newer controls, history data, restore request, note content, attachment processing and draft storage remain on their existing implementations.

## Matched evidence

Paths in this report are relative to `/home/nvidia/ping/productive-ui`.

The primary measurement receipt is `evidence/v08/actual-refinement-424/17-matched-full-result-and-history-values.json`. Initial and repeated captures are both retained.

| Case | Before image | After image |
| --- | --- | --- |
| History reading,390 × 400, same note and manual snapshot | `screens/before-history-read390x400.png` | `screens/after-history-read-start-matched390x400.png` |
| First changed passage,390 × 400 | `screens/before-history-compare390x400.png` | `screens/after-history-compare390x400.png` |
| Search320, same working result at the top | `screens/before-search320-matched-workrow.png` | `screens/after-search320-matched-workrow.png` |
| Desktop notebook metadata row1440 | `screens/before-notebook-row1440.png` | `screens/after-notebook-row1440.png` |
| Active reading390 × 400 | `screens/before-read390x400.png` | `screens/after-read390x400.png` |
| Active editing390 × 400 | `screens/before-edit390x400.png` | `screens/after-edit390x400.png` |

Image paths in that table are under `evidence/v08/actual-refinement-424/`.

Additional continuous reading and work images include `after-history-read-scrolled390x400.png`, `after-complete-work-note390x400.png`, `after-restore-review390x400.png`, and `after-continued-work390x400.png`.

## Focused behavior verification

**History.** The native chooser moved from manual snapshot `dcad2166-0630-4f31-8350-d943d08b489c` to `f0fe9ebf-ad17-411e-bf88-b642bd8f5e2c` with ArrowDown. Newer returned to the manual snapshot; Older returned to the earlier version. Comparison automatically placed the first changed passage 12.1875 px below the sticky mode bar. After scrolling 720 px, the mode bar remained at the reader's top. Closing history restored the global dock.

**Finding and revisiting.** At 320 px, ArrowDown from search focused the first result. Three more ArrowDown presses and Enter opened the same fourth result, the existing420 working note. Its complete 1,204-character body was available. The displayed excerpt is clamped through CSS; the complete result text and source note remain present.

**Writing and correction.** Native Ctrl+Z and Ctrl+Shift+Z restored and replayed both the new working note's title edit and its complete 503-character body edit exactly at390 × 400. The original 41 notes were kept unchanged.

**Restore and continuation.** A native manual snapshot was created for the new note. A later temporary paragraph was written, the earlier snapshot selected and compared, and the header Restore button clicked. The restore request returned 200 and restored the entire 503-character body exactly. Writing then continued to 561 characters. The Restore button measured 54 × 44 px in the short mobile view.

**Attachment and draft use.** The original workshop image rendered at 1,000 × 700 pixels. The original 265-character capture draft and its `original-unsaved-draft-attachment.txt` file remained available in the capture surface.

Relevant receipts are steps15–18 and21–23 in the evidence directory.

## Full native preservation

`evidence/v08/actual-refinement-424/complete-native-preservation.json` contains the full value and byte comparison. No new hashes, checksums or fingerprints were used.

- All 41 original note records are exactly equal, including every original body and metadata field.
- All 156 original version records are exactly equal.
- All 197 original document/version binary payloads are exactly equal by direct byte comparison.
- All 25 attachment payloads are exactly equal by direct byte comparison; all associated metadata values match when each regenerated storage path is paired with the original through its existing attachment ID.
- The complete original capture-draft record is exactly equal, including its timestamp, text, notebook, file metadata and attachment bytes.
- All 80 original aliases are retained. Two aliases were added through work on the new note.
- Workspace, notebooks, links, settings, agent data, courses, personal tasks, graph dismissals, HTML assets and Notion-import values match the input.
- All 41 portable Markdown bodies match after the same existing attachment-path mapping.

The raw comparison preserves the transport differences: all 25 stored attachment filenames were regenerated,21 portable Markdown files consequently reference those new filenames, the export timestamp changed, and the runtime source origin changed from port 28402 to 28702. The corresponding attachment IDs, data and bytes are preserved.

## Build and frozen deliverables

The clean production command completed with exit0:

```sh
npm run build -- --outDir ../dist --emptyOutDir
```

TypeScript checking and Vite production bundling succeeded. The build emitted its existing large-chunk and React compiler directive warnings; there was no build error.

| Artifact | Size |
| --- | ---: |
| `candidate-source.zip` | 19,081,987 bytes |
| `candidate-build.zip` | 31,308,267 bytes |
| `input-native-workspace.zip` | 941,144 bytes |
| `final-native-workspace.zip` | 951,174 bytes |
| `targeted-refinement.patch` | 8,717 bytes |

These files are under `evidence/v08/actual-refinement-424/`. The build archive contains 822 files. The source and build ZIPs retain files at their archive roots, matching the neutral extraction layout.

The neutral entry is `docs/reviews/v08/actual-refinement-424/REVIEWER-START.md`; its launcher uses explicit `KANSO_REVIEW_ROOT`, `DATA_DIR`, literal route `.`, the assigned application port and the next preview port.

## Retained failed attempts and observations

All original step files, failure receipts and raw outcomes remain available.

1. Step04 passed a literal glob to `rg` without a shell; the path did not resolve. Step08 searched the locale adapter instead of the catalog and returned the ordinary no-match status. The subsequent reads used the actual files.
2. The initial patch-script construction failed before remote execution because of a nested template literal. A receipt records the failure; no source write occurred in that attempt.
3. The first successful build kept existing files in an output directory outside the source root. A second clean build used `--emptyOutDir` inside the owned candidate.
4. A single `keyboard.insertText` call containing multiple paragraphs produced only the first 81-character paragraph. That observation is retained in steps19–20. Enter-separated native paragraph writing then produced the full intended 503-character value exactly, followed by successful full-body Undo/Redo. 
5. The native export file initially existed at zero bytes while the UI reported that download was in progress. The next observation recorded the completed 951,174-byte archive before parsing or comparison.
6. Three project-connection read timeouts interrupted observation. The same durable controller and cursor were resumed; no execution was repeated.
7. The first source-freeze attempt assumed a `source/` ZIP prefix. The actual baseline archive has root files. The failed attempt and its empty archive are retained, and step 30 froze the complete original relative layout.

## Lifecycle and integration handoff

Task: `96e81c342dee446e898236877aa29008`. Managed controller: `f247740fe23a40658bedf9e024a38dd7`. Owned runtime ports:28700/28701 and28702/28703; display:X424.

Runtime closure and cleanup receipts are `cleanup-controller.json` and `cleanup-rebuildables.json` in the evidence directory. Cleanup is limited to closed candidate copies and the closed browser profile; frozen archives, reports, raw attempts and runtime data are retained.

The portable unified diff is based on 415. `PORTING.md` explains the coupled history hunks and the two catalog constraints for integration into another layout.

Artifact verification in step32 directly compared all571 source files and822 build files with the tested working copies. Every full value matched. The portable patch also passed a dry-run against the private415 source, checking all four changed files. The exported561-character continuation exactly matched the native editor value.
