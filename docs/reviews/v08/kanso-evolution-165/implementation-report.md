# Kanso evolution 165 — implementation and frozen evidence

## Delivered state

The frozen candidate is `.artifacts/kanso-evolution-165/dist-final`. Product changes are limited to five frontend files. Quick capture drafts now travel through the existing native workspace ZIP export/import path, including their destination notebook. The Quick capture dialog keeps its input, destination and Save controls usable at 320 × 480 and 390 × 480 with normal and genuinely doubled text.

F1 received a bounded instrumented replay. The immediate `fill` sequence reproduced the old title while emitting no title input event and no title PATCH. Actual title click, keyboard selection and native insertion succeeded on the original build and the final candidate. The editor and title-save implementation are unchanged.

This document records implementation and observed results. The independent cold159 reports, evidence and standards remain intact; independent acceptance follows this handoff.

## Exact integration

| Deliverable | Purpose |
| --- | --- |
| [implementation.patch](implementation.patch) | Five product files for integration |
| [build-unblock.patch](build-unblock.patch) | Separate one-character JSX build correction |
| [complete.patch](complete.patch) | Product patch plus the independent build correction |
| [source-manifest.json](source-manifest.json) | Complete source inventory, dependency symlinks, full pre/postimage locations and current actual-source comparison |
| [build-manifest.json](build-manifest.json) | All 803 build files, 67,290,786 bytes, compiled local asset references and all 42 generated offline-shell assets |
| [runtime-setup-neutral.md](runtime-setup-neutral.md) | Runtime and fixture facts for a fresh reviewer |

The five product files are:

- `src/App.tsx`: existing native backup/import orchestration, flushing the current capture write queue, and the existing dialog header attachment action.
- `src/lib/captureDraft.ts`: read and restore the current persisted capture records; use the existing IndexedDB draft store.
- `src/lib/offlineWorkspace.ts`: append optional capture records to the native workspace manifest and restore them after successful native import.
- `src/components/NotebookSelect.tsx`: optional leaf-name presentation for Quick capture; the full path remains in its accessible name and title.
- `src/styles.css`: Quick capture width, footer allocation and compact existing header actions.

At final handoff, direct comparison of all 279 copied source/config inputs finds the five product differences plus four parallel actual changes: `AgentPanel.tsx`, `MarkdownEditor.tsx`, `NoteExportMenu.tsx`, and `lib/agentMarkdown.ts`. These four actual files were not modified by this task. Preserve them when applying the five-file product patch. The frozen candidate build predates those parallel edits. Full paths and sizes are recorded in `current-actual-differences.json`.

All complete originals and replacements are in `evidence/v08/kanso-evolution-165/source-preimages` and `source-postimages`.

### Independent CourseExportDialog build correction

The initial TypeScript run reported `CourseExportDialog.tsx(57,5): error TS1005: '}' expected`. The complete source read at that time showed the missing closing JSX brace in both actual source and the overlay. Actual source changed concurrently about 170 ms after that read; a later copied preimage therefore already contained the correction.

The original full 61-line read, the later observed complete file, the compiler failure and the one-character patch are all retained. `course-unblock-provenance.json` explains the sequence. The missing-brace original was reconstructed verbatim from that complete recorded source read; adding the single brace reproduces the complete candidate file exactly.

At freeze, actual `CourseExportDialog.tsx` already equals the candidate. Treat this separate patch as already applied when integrating against that current file. Compare the current file before integration so concurrent user changes remain intact.

The actual Kanso source, backend, database, environment and configuration were not written by this task. No git staging, commit, checkout, reset or push was performed.

## F1 — actual title input and native editor state

### Original observation

The exact cold159 original failure is retained as `original-failures/15-title-before-retry.json`. The original-build replay uses the complete original archive and keeps the full expected and actual title, body, HTML, native input/focus events and note requests.

In `baseline-f1-immediate.json`, the immediate title `fill` after selecting Working papers leaves the title as “Riverside evening reading room — pilot proposal.” The complete body replacement succeeds. The trace contains the move PATCH and body input, with zero title input events and zero title PATCH requests.

The subsequent actual-click replay includes a title focus event, an `insertText` input event, and the complete title PATCH. It preserves “Riverside evening reading room — six-week proposal” and the entire expected body through Save and Reload. The same native route succeeds in the final build.

| Evidence | Recorded result |
| --- | --- |
| `baseline-f1-immediate.json`, `baseline-f1-after-save.json` | Original immediate-fill failure, full input/network trace |
| `baseline-f1-actual-click.json`, `baseline-f1-actual-click-reloaded.json` | Original build, real title click/keyboard input, complete expected content |
| `f1-observation-summary.json` | Direct event and mutating-request extraction; full originals remain available |
| `final-f1-native-click.json`, `final-f1-reloaded.json` | More → Move → Working papers → actual title input → full body replacement → Save → Reload |

The final native replay records `same_editor: true` and `same_title: true`. Complete body equality is checked against 8,676 characters after the sentence replacement. No editor remount, input disabling, save delay or title-save change was introduced.

### Native Undo, Redo and IME

The first insertion after explicit Save adds the complete sentence “The week-three review will also compare lamp placement with the room sketch. ” through the active native editor. Actual Undo and Redo toolbar clicks return the entire document to the exact before/after strings. The active editor and original editor node are retained.

The native IME replay uses Chrome composition followed by native text commit for “燈具調整應在第三週前完成。” The full 8,766-character result survives Save and Reload. Evidence includes the pre-composition, live composition, committed, expected and reloaded complete content.

Files: `final-native-first-insertion-undo-redo.json`, `final-native-undo-redo-reloaded.json`, `final-native-ime.json`, `final-native-ime-reloaded.json`.

## F2 — full unfinished capture in native workspace archives

### Original native omission

The same original archive was imported through the original UI before candidate changes. The complete 204-character pending draft and Personal inbox destination were entered through Quick capture, retained locally, and exported through native “Export workspace.” In a new empty runtime and profile, UI import restored the four saved notes but Quick capture was empty and pointed at Inbox.

The original raw ZIP, fresh re-export, local full draft and fresh missing-draft view are retained:

- `baseline-online-with-retained-draft.zip`
- `baseline-fresh-reexport.zip`
- `baseline-retained-draft.json`
- `baseline-fresh-draft-missing.json` and its native screenshot

All four original cold159 native archives are also retained in `original-native`.

### Existing-model implementation

The optional `workspace.json.captureDrafts` array carries each persisted record's key, prefix, timestamp and full data object. Draft attachment metadata points to bytes within the same native ZIP. The original workspace format/version and existing notes, notebooks, links, aliases, versions, documents, attachments and other sections remain in their existing format.

Online export obtains the existing server-prepared native ZIP and appends these optional records in the browser before the existing native download. Offline export extends the existing cached native ZIP path. The current capture write queue is flushed before collecting records.

Native UI import first completes its existing backend import, then restores capture records into the existing IndexedDB `drafts` object store. Imported notebook destinations are mapped to the imported notebook records. Existing owner bookkeeping is established by the normal draft recovery path. The application uses its existing capture persistence and recovery behavior after import.

### Final online transfer

The clean source branch starts from the untouched original archive:

- 4 saved notes.
- 4 notebook records.
- 9 version records.
- 13 complete document/version binary payloads.
- 2 media files.
- The full 204-character unfinished draft in Personal inbox.

`final-online-draft.zip` was imported through native UI into a new empty runtime and new Chrome profile, then re-exported as `final-online-fresh-reexport.zip`.

The full `captureDrafts` payload is exactly equal before/after. All 13 document/version payloads compare equal by direct bytes. Both media files compare equal by direct bytes to each other and to their original fixtures. Full workspace comparison reports only the existing export timestamp, origin and two attachment storage-path changes.

### Final whole-Chrome cold/offline transfer

`final-cold-sequence.json` records the complete order:

1. Native full-workspace offline download reaches “已下載.”
2. The full source draft and destination are observed.
3. The entire owned Chrome is closed, with zero remaining profile-root Chrome processes.
4. The owned runtime is stopped; all ports 24348–24351 are closed.
5. A new whole Chrome starts at `about:blank`.
6. Offline mode is set before the first app navigation; `navigator.onLine` is false.
7. The workspace opens from its existing offline cache.

All four complete saved-note texts and both loaded media responses are checked while offline. Quick capture retains the 204-character draft and Personal inbox destination. A meaningful sentence is appended natively, the destination is changed to Working papers, the draft is closed through its visible native Close button, and an offline Reload preserves all 289 characters and the destination.

The native offline export is `final-cold-offline-draft.zip`. A different fresh empty runtime/profile imports it through UI and re-exports `final-cold-fresh-reexport.zip`. The complete capture payload is exactly equal across that transfer. The original four notes, four notebooks, nine versions, 13 document/version binaries and two media files remain complete.

Native success text is preserved verbatim in each `*.zip.download.json`:

- Online: “已匯出完整工作區”
- Cold offline: “已匯出完整工作區 · 4 篇，含目前離線編輯”

### Full comparison coverage

`native-comparisons/` retains the unfiltered workspace JSON for every inspected archive, all native ZIP entry metadata, raw before/after values for every differing JSON field, every document/version byte comparison, every media byte comparison, complete other native text-entry changes and entry order.

No fields are removed before comparison. ZIP metadata changes caused by native export/recompression are reported separately. Existing ZIP CRC fields are preserved as native metadata; no checksum or fingerprint mechanism was added.

The source-to-online comparison has only `captureDrafts` and export timestamp additions/changes. The online-to-cold comparison has exactly the intended draft text, notebook and timestamp changes plus export time. All original saved payloads remain byte-equal.

The separate native editing branch ends with eight notes and fourteen versions after the four actual Quick capture Save operations and editor work. Its full ZIP and full differences are also retained as `final-journeys-after-native-work.zip` and `original-to-final-journeys-after-work-complete-comparison.json`.

## F3 — compact, native short-screen controls

The original 390 × 480, 2× destination control is reproduced at 20.96875 px wide. The final dialog uses its existing header for the attachment action; its existing footer allocates space to the destination and Save. Quick capture displays the leaf notebook name, while its accessible name/title retains the complete path.

| Viewport / text | Destination width | Destination height | Input height | Save height |
| --- | ---: | ---: | ---: | ---: |
| Original 390 × 480 / 2× | 20.96875 | See raw audit | See raw audit | See raw audit |
| Final 320 × 480 / 1× | 181 | 44 | 132 | 32.890625 |
| Final 320 × 480 / 2× | 152.984375 | 91.59375 | 132 | 51.796875 |
| Final 390 × 480 / 1× | 251 | 44 | 132 | 32.890625 |
| Final 390 × 480 / 2× | 222.984375 | 91.59375 | 132 | 51.796875 |

All four short-screen cases perform actual notebook selection, full-draft editing, close/reopen, native Save and Reload. Each case preserves the entire expected title/body and recorded destination. The complete inputs and outputs are in `final-native-capture-cycles.json`; each case has picker, reopened-draft and saved/reloaded screenshots.

The populated document and full capture dialog are recorded at 1440 × 960, 390 × 844, 320 × 568, 390 × 480 and 320 × 480, each at 1× and 2×.

The text-doubling harness changes only a HEAD stylesheet. Root font remains 16 px and zoom remains 1. It records every rendered descendant's baseline and computed font/line height, without MutationObserver or React-owned attribute mutation. Across 28 native audits and 6,252 rendered descendants:

- Missing baseline: 0.
- Font multiplier mismatch: 0.
- Finite numerical line-height multiplier mismatch: 0.
- Root16/zoom1: all audits.

The original and final first-contact 1440 × 960 screenshots are byte-identical at 31,702 bytes. See [before-after.html](before-after.html) and `benchmark.json`.

## Replay, build and retained failures

The final build completed successfully. The complete TypeScript result is exit 0; the original missing-brace compiler failure remains available. Build logs retain the existing Vite module-directive and chunk-size warnings.

The raw native driver completed with exit 0. `driver-requests.jsonl` and `driver-output.txt` retain the complete action stream and output, including unsuccessful harness attempts. The original cold159 failure files and all original native archives remain intact in the owned evidence copy.

Harness observations include the initial pipe EOF, a menu-role/open-state locator correction, a hidden capture read after dismissal, an archive-reader path correction, and an immediate Escape/reload while the notebook picker was still completing its asynchronous selection. The latter dismissed the picker rather than the outer Quick capture dialog; the recorded native Close-click replay waits for the visible control to become actionable and preserves the destination through Reload. No fixed sleep or product input disabling was added to make final replay succeed.

`harness-failure-ledger.json`, the complete raw traces and retained earlier candidate screenshots preserve these attempts. `before-padding/` retains the complete earlier final-candidate evidence before the last 6 px text-width refinement.

## Runnable final replay

The standalone native action replay is `.artifacts/kanso-evolution-165/replay-native-final.py`. It requires a new output directory and accepts a base port. It was assembled from the retained successful action scripts and Python syntax was checked; the recorded executions are the complete native driver trace and component scripts.

```bash
/home/nvidia/ping/markword/.venv/bin/python .artifacts/kanso-evolution-165/replay-native-final.py --output /absolute/path/to/new-owned-replay --port PORT
```

It runs the final editor/matrix cases, four short-screen native capture cycles, online fresh import, full-workspace offline download and whole-Chrome cold/offline fresh import. It closes its own browser contexts and runtimes in `finally`. The raw original-build observations remain in the original driver request/output stream.

## Cleanup

All owned browser contexts and runtimes were closed. Managed native driver exit is 0. The task removed only 18 completed owned profile/runtime directories, totaling 196,489,632 bytes. Complete native archives, failure traces, source pre/postimages, builds, scripts, screenshots and runtime logs remain.

Final `df -P /` usage is 76%. Ports 24348–24351 are closed. Root service 19544 remains open. See `driver-final-cleanup.json` and `cleanup.json`.
