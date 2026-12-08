# Native results — actual refinement 294

## Completed sequence

The frozen candidate completed original-input import, original pending-work edits, whole-browser/server cold loading, offline edits and original downloads, a first complete native export and fresh restore, new complete records, another whole-browser/server restart, final complete native exports, and a second empty-environment restore. All downloads were read from the path supplied by the browser's completed event.

| Native archive | Bytes | Native restore result |
| --- | ---: | --- |
| `downloads/atlas-complete-after-cold.atlas` | 209721 | 108 records, 3 attachments |
| `downloads/kanso-complete-after-cold.zip` | 276165 | 14 notes, 10 attachments, 1 draft with 1 file |
| `downloads/atlas-final-complete.atlas` | 226640 | 125 records, 4 attachments |
| `downloads/kanso-final-complete.zip` | 303796 | 15 notes, 12 attachments, 1 draft with 1 file |

Paths in this document are relative to `evidence/v08/actual-refinement-294` unless stated otherwise. Actual archive paths and browser events are in `complete-after-cold-native-exports.json` and `final-complete-native-exports.json`. Empty-environment entry and restore results are in `fresh-environment-entry.json`, `fresh-native-restore-results.json`, `final-restore-empty-environment.json` and `final-native-restore-results.json`. The four complete downloaded archive copies have read-only permissions; see `frozen-native-inputs.json`.

## Original pending work and controls

The supplied Lower A session contains six actual sets. The active Today card reads that set inventory. Native original-state Save kept progress at 0/6, and native Log changed it to 1/6. In the candidate, changing set 2 to 62.5 and saving retained 1/6 across reload; a CDP touch on its Log button changed progress to 2/6. Returning that set to planned and its weight to 60 restored 1/6. Native keyboard undo returned set 3 from 64 to 60. The original session remains active, with one recorded and five planned sets, in the final archive.

Receipts: `before-save-log-semantics.json`, `after-save-log-touch-undo.json`, `native-undo-and-original-plan-return.json` and operation 023 in `operations.jsonl`. Operation 023 waits for Save completion before reload and retains the complete original note.

The original full Atlas plan-form draft survives native owner remapping. Every plan field, unit, entry, note and source ID is retained. The raw initial owner-sensitive comparison is preserved in `main-after-cold-business-retention.json`; the business-field comparison is in `main-after-cold-content-retention.json`. The final comparison is in `final-complete-business-retention.json`. `atlas-full-metadata-retention.json` lists native owner/key remapping and the added trainingDrafts state.

Kanso's original quick-capture draft text, file metadata and 86-byte `original-unsaved-draft-attachment.txt` survive both restore cycles. It remains an unfinished draft. The final UI read confirms the original text and visible filename. Archive inspection confirms the original file bytes.

Keyboard search for 西側門 shows the actual filenames, notebooks and dates for the three colliding titles. Enter on the CSV result opens its corresponding note. Local filtering runs in the existing list header; clearing and Escape restore the normal header. The existing More menu retains save and property controls.

## Original media and complete data

Three complete rounds of native original-file retrieval each downloaded all 13 existing note/workout attachments: before the cold flow, after the first fresh restore, and after the final restore. Every completed file was byte-equal to the supplied original. Two more original files were downloaded during the stopped-server offline round. The final new-record read also retrieved the new workout's original PNG and the new note's CSV.

Receipts:

- `main-native-original-downloads.json`
- `fresh-restored-native-original-downloads.json`
- `final-restored-native-original-downloads.json`
- `cold-offline-originals.json`
- `final-native-proof.json`

Across this run, `operations.jsonl` contains 48 native completed file reads: four full archives and 44 attachment reads. Each uses `Browser.downloadProgress` state `completed`, `completed.filePath`, then an actual disk read. Native previews remain available. The new Kanso image renders at its actual 1000 × 700 dimensions.

`final-complete-business-retention.json` reads the actual final archive contents. All 108 original Atlas record IDs, original names and original media are retained. The only changed original business fields are the intentionally appended Lower A note and the first set's saved weight/status. All 14 original Kanso notes retain their full titles and original text; the main working note includes the offline addition. The ten original attachment payloads, all 26 original version files and the pending draft file remain byte-equal.

`kanso-full-workspace-retention.json` also compares the complete workspace metadata. The original workspace, six notebooks, three links, 24 aliases, 26 version entries, settings, agent data, courses and personal tasks remain unchanged or retained as original entries. The final archive adds the new note, two attachment records, two aliases and two versions. Native import changes attachment storage paths; native export records the current runtime origin and export time.

No new digest or file-fingerprint mechanism was introduced. The Atlas reader uses existing archive framing and media IDs to assemble the recorded payload; comparisons use business JSON and direct bytes.

## Cold and offline sequence

The existing main Chrome process and both servers were fully closed with exit 0. Both owned origins refused connections. A new separately spawned Chrome used the same profile, default context and offline configuration on about:blank before its first product navigation.

`whole-cold-offline-first-navigation.json` preserves an observed Chrome state transition: both about:blank pages reported `navigator.onLine=false` before navigation, then the product pages reported `true` after navigation. The servers stayed stopped, and both complete apps loaded their retained content. The evidence records those values directly.

Operation 027 reapplied offline to the product pages. Both then reported `onLine=false`, and an uncached fetch failed for each app while no servers were running. The native edits appended to the entire original Atlas note and Kanso working note. The original quick-capture draft remained unchanged; offline global search included the actual attachment context. Operation 028 downloaded the original workout PNG and original note TXT through native completed events while the servers remained stopped.

After closing that whole Chrome process and restarting both servers plus a new Chrome process, the Atlas note was the exact 1606-character original-plus-addition value, and Kanso retained its entire original content plus the offline addition. Receipts: `cold-offline-native-edits.json`, `cold-offline-originals.json` and `post-offline-whole-restart.json`.

## New complete work after fresh restore

The new Atlas record is **Lower C — deliberate tempo at the east rack**, dated 8 December 2026, with a 57-minute duration, four exercises and ten individually logged sets. Native Finish completed it. Its complete 1469-character training note is in `new-complete-atlas-notes.txt`. The record includes the original 35551-byte squat PNG. The final archive reports status `completed`, all ten sets completed, the exact full note, and an original-equal attachment.

The new Kanso record is **修繕工作坊｜十二月八日入口試走與分工**. It contains 1021 characters of working-note body, followed by native attachment links to the original 25034-byte layout PNG and 309-byte material CSV. The complete authored input is `new-complete-kanso-record.txt`. The saved Markdown is 1212 characters. Native preview renders the full note and original image. The existing pending capture draft is preserved.

Both records survived a complete Chrome-and-server restart before the final exports. Both actual final downloaded archives were then imported into another empty backend/profile. The final UI read recovered the exact full Atlas note, full Kanso body, native original media and original pending capture draft, followed by another native round of all 13 original attachments.

Receipts: `fresh-new-complete-records.json`, `new-kanso-preview-native.json`, `new-records-whole-cold-restart.json`, `new-complete-business-proof.json` and `final-native-proof.json`.

## Enlargement and matched views

`MATCHED-CAPTURES.md` maps 18 original/candidate pairs: two apps × three widths × normal, actual text-only 200% and native Chrome 200% zoom. All original titles and full content remain loaded. Text-only measurements confirm every sampled text element doubled its computed size while DPR stays 1 and CSS width stays 1440, 390 or 320. Candidate pages have no horizontal document overflow in those measured cases. Additional scrolled field captures show the Atlas kg/Reps/RPE labels and inputs at 390 and 320.

Native zoom is recorded separately: at zoom 2, effective CSS widths are 720, 195 and 160, with DPR 2. Raw CDP captures preserve those dimensions. Search captures include the actual full filenames, notebook and date at text-only 200%.

## Retained failures and their continuations

`preserved-harness-failures.json` contains all four failed harness operations with their original errors:

| Operation | Observed failure | Continuation |
| --- | --- | --- |
| 005 | Unnamed combobox locator matched paragraph style and search | Used the native accessible name 搜尋與指令 |
| 006 | Playwright screenshot timed out after native zoom | Used browser CDP Page.captureScreenshot; the failure remains retained |
| 031 | Fresh import entry was queried as a button | Continued from the same state using its actual link role |
| 038 | Completed workout was queried for an active-session progress element | Read its actual Logged state, full notes, sets and archive status |

No unknown mutation was repeated. Original 287 failures and its sealed verdict remain in 287. The separate 293 Chrome launch comparison belongs to its own evidence scope. This implementation does not change the backup/export core.

## Browser and process record

Installed Chrome `152.0.7977.82` was spawned separately with the requested headless flags, an owned profile and debugging port, then connected through `/json/version` and Playwright `connectOverCDP`. All downloads use the default browser context and browser-level allow/downloadPath/eventsEnabled behavior. Launch arguments and version are in `browser-method.json`; stderr files, process starts, exits and native events are retained in `logs/`, `chrome-lifecycle.json` and `operations.jsonl`.

`CLEANUP.md` records the completed owned-process shutdown and port release.
