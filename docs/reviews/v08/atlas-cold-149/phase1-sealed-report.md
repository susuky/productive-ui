# Training Atlas — cold Phase 1 review 149

## Decision

**Daily adoption: Yes. World-class UI/UX: No. First-sight world-class beauty: No. Ordinary-use intuitiveness: Yes. Weighted score: 8.08 / 10 (unrounded 8.075).**

I would use this daily for recording a strength week. Starting, logging sets, correcting an entry, reading previous work and recovering the whole history are understandable. The green visual identity is coherent, the primary actions are legible, and the native data continuity is unusually well resolved in this workload. The interface falls below the preregistered world-class threshold because selection, working-space allocation and enlarged small-screen reading remain uneven. A precisely observed save/reload interruption also reduces confidence in editing feedback.

This is the independent Phase 1 judgment, sealed after direct UI work. The rubric was saved at 2026-12-07T02:45:33Z before first view. First-look observations were saved at 02:49:35Z. No Productive UI skill/reference, competitor, earlier reviewer score or fixture was consulted. Only the WebCodex task skill and minimal runtime setup were used. The candidate was the fixed complete build at `/home/nvidia/ping/productive-ui/.artifacts/release-integration-142/dist-integrated-actual`, after the actual-checks gate reported passed=true.

All evidence filenames below resolve beneath `evidence/v08/atlas-cold-149/`. Original inputs, raw exports and every raw difference remain there. `preregistration.json`, `workload.md`, `first-look.json` and `phase1-scores.json` accompany this report.

## Preregistered decision rule

Scores use 0–10: 5 usable with substantial friction, 7 good, 8 excellent, 9 world-class, 10 exceptionally resolved. World-class requires a weighted total of at least 9.0, visual composition at least 9.0, every other dimension at least 8.5, accessible required controls, complete input/media retention, native full transfer and the cold offline cycle. Daily adoption requires at least 7.5 plus reliable ordinary planning, execution, correction, rereading and recovery with tolerable effort; core inability or repeated loss overrides that threshold.

The weights give first-sight composition, typography and working context 40% together. Successful data transfer therefore cannot compensate numerically for an unresolved visual experience.

## Scores and observed basis

| Dimension | Weight | Score | Evidence and judgment |
|---|---:|---:|---|
| Visual composition and first-sight character | 20% | 8.5 | `first-workspace-desktop.png`, `first-workspace-mobile.png`, `populated-record-desktop-normal.png`: dark green, pale green emphasis and restrained surfaces create a recognizable, calm identity. Mobile feels more deliberately composed. The desktop start view leaves most of the lower canvas empty; populated editing spreads work across very wide fields. Strong, but short of the 9.0 visual floor. |
| Typography and visual reading quality | 10% | 8.0 | `long-note-normal-mobile.png`, `note-390x480-200.png`, `week-selection-desktop-normal.png`: clear hierarchy and readable numbers; long English notes become very wide lines on desktop. The type treatment is competent rather than exceptional, and enlarged menu labels fragment into single characters. |
| Information structure, selection and working context | 10% | 7.0 | `week-selection-desktop-normal.png` and its layout/ARIA files: selected and unselected week buttons look identical. A full block note precedes the week controls and actual scheduled work. Main navigation selection is clear, but internal work selection and content priority are inconsistent. |
| Unassisted discoverability and intent clarity | 15% | 8.5 | `start-training-mobile.png`, `record-empty-mobile.png`, `custom-exercise-mobile.png`, `fresh-b-import-preview.png`: I found start, add exercise, custom exercise, notes, plan creation and native restore through visible controls. Plain labels and direct destinations support ordinary use. |
| Ordinary daily workflow efficiency and pleasure | 15% | 8.0 | `monday-complete-mobile.png`, `record-front-squat.png`, `plan-populated-mobile.png`: two completed sessions and three cross-day plans were practical to create and revisit. Set rows keep the relevant numbers together. Long plan commentary delays reaching the next scheduled action; running entry uses metres and seconds, requiring the 5.2 km / 36 min conversion to 5200 / 2160. |
| Editing precision, recovery and saved-state clarity | 10% | 7.5 | `keyboard-normal.json`, `keyboard-200.json`, `fresh-c-readback.json`, `restored-save-immediate-reload-observation.json`: actual middle editing and Undo/Redo worked; completed saves reread exactly. Immediate reload after a save click interrupted submission and recovered a local draft missing eight trailing characters while showing a local-save status. |
| Small-screen and true 200% text usability | 10% | 7.0 | `viewport-matrix.json`, `run-values-restabilized-320x568-200.png`, `calendar-320x568-200.png`, `more-menu-320x568-200.png`: full numeric values and note controls remain operable in the tested core workflow. The month/year field is visually clipped; menu labels become vertical character stacks. |
| Data continuity, native portability and cold offline work | 10% | 9.5 | `rawdiff-committed-a-c.json`, `rawdiff-cold-offline-d.json`, `cold-offline-start.json`, `full-native-readback-proof.json`: native transfer retained complete records, ordering, relationships and media bytes; a truly new offline browser could read, edit, save, reload and export, followed by fresh restore and continuation. |

The weighted result is 8.075. The observed week meets the daily-adoption rule. The visual and several interaction dimensions miss their declared world-class floors.

## Workload actually completed

The fictional account was Lin Yue 149, created in an empty isolated SQLite runtime. I wrote distinct, practical notes before entering them; none came from an earlier seed or review. `inputs.json` retains every original long name and note plus later corrections.

- Monday 2026-12-07: a 68-minute strength session, front squat 3 x 42.5 kg x 6, supported single-leg hinge 2 x 10 kg x 8, one-arm row 2 x 12 kg x 10, and side plank 2 x 25 seconds. The original session note has 2,154 characters. The first squat set was explicitly corrected to RPE 7.5 with a complete 218-character observation.
- Saturday 2026-12-05: a completed 44-minute easy endurance session, 5,200 metres / 2,160 seconds, RPE 4, with a separate 1,884-character account of route, effort and conditions.
- Three planned sessions across a two-week block: Wednesday 12/09 technique work, Saturday 12/12 easy running, and Monday 12/14 continuation. The Wednesday note is 1,777 characters; the block and other sessions have independently written full notes.
- One custom exercise with a long Chinese name and original technique diagram; a second original chart attached to the first squat set. Their original files are 11,259 and 20,448 bytes.

The final native account contains 33 records: 6 exercises, 2 sessions, 5 blocks, 10 sets, 3 plans, 3 plan versions, 1 training block, 2 media assets and 1 media link. IDs, timestamps, revisions, nulls, arrays and relations were compared in their native representation.

## What prevents a world-class judgment

### 1. Selection should be visible where the decision is made

`week-selection-desktop-normal.png` shows the selected first week and unselected second week with the same fill, text and border treatment. The DOM reported aria-pressed=true/false correctly, but both computed backgrounds were rgb(38,46,34), text rgb(240,242,233), and borders rgb(52,61,45). The heading below eventually tells me which week I am viewing. A strong selected state on the week control would make the working context immediate. The sidebar already demonstrates clearer selection within the same product.

### 2. A useful long note displaces the work

The two-week block note is displayed in full before week selection and the scheduled sessions. In `week-selection-desktop-normal.png` the explanatory paragraphs dominate the card, while the two actionable sessions occupy narrow rows near its bottom. `plan-populated-mobile.png` shows the same cost on a phone. Daily planning should give dates and next actions priority, with the complete rationale reachable on demand. Keeping the full original note matters; shortening user content would hide the layout problem.

### 3. Enlarged small-screen reading is inconsistent

At 320 x 568 with true doubled text, `calendar-320x568-200.png` visually shows a clipped month name and no readable year in the native month field. `more-menu-320x568-200.png` keeps two narrow columns, turning labels such as the journal and plan destinations into one-character-per-line stacks. The menu remains scrollable, but a simple destination becomes slow to scan. The enlarged bottom navigation also packs adjacent labels closely.

The core recording view handles this condition better: `run-values-restabilized-320x568-200.png` displays all of 5200, 2160 and RPE 4 at the actual doubled size. Long training titles expand and wrap instead of being deleted. The note dialog keeps Save reachable even at 390 x 480. These successes make the remaining inconsistencies more conspicuous.

### 4. Save interruption exposes a misleading recovery state

After the offline export had been restored into fresh account D, I added a 176-character paragraph by actual keyboard input. Before Save, the complete textbox equalled the intended 2,785-character note. I clicked Save and immediately reloaded. The reopened local note had 2,777 characters, ending at "commute ru" instead of "commute runs late." The UI showed the local-save status. The native export was still identical to the previous committed record: the new paragraph had not been submitted.

Exact evidence: `restored-save-immediate-reload-observation.json`, `restored-continuation-keyboard-observation.json`, `restored-save-immediate-reload-truncation.png`, `native-d-immediate-reload.atlas`, and `rawdiff-d-immediate-reload.json`. The operation is reproducible from the full command in `driver-inputs.jsonl`: type, assert exact value, click Save, immediate reload, reopen note. The keyboard delay was 1 ms per character. This condition is specifically an interruption immediately after Save, before observing its completion.

I then restored the missing eight characters using a 90 ms keyboard delay and observed the save transition. At 14 ms the dialog remained open with the local-save status; at 134 ms the main status was pending sync; by 363 ms the dialog had closed; at 1.88 seconds it was synced. Reload preserved all 2,785 characters, and the native export changed only that session's note, revision and updatedAt. The exact timeline is `restored-continuation-save-status-timeline.json`; the full result is `fresh-d-continued-readback.txt` and `rawdiff-d-continued.json`. The ordinary completed-save path is reliable in this workload. The interrupted path deserves clearer pending feedback and complete draft recovery.

## Viewport and text-resize evidence

| Viewport | Normal text | True 200% text |
|---|---|---|
| 1440 x 960 | Populated record and complete note inspected; no page-width overflow | Record, expanded title, note start/end inspected; full note retained |
| 390 x 844 | Record, expanded full title and long note inspected | Record, full title and note start/end inspected; scrolling remains usable |
| 320 x 568 | Record, full-title expansion and note inspected | Set edit, newly mounted inputs, media controls, full run values and long note inspected; calendar month/year clipping and fragmented More menu found |
| 390 x 480 | Record, title and note inspected | Note middle edit, Undo/Redo, Save and Reload completed; note controls remain reachable |

`viewport-matrix.json` records 27 primary view captures with no document-level horizontal overflow. Each capture retains the screenshot, ARIA tree and geometry. This did not erase local clipping: the month input visibly fails to show its complete month/year at 320 px / 200%.

`double-text.js` preserves original computed values, leaves the root at 16 px with zoom 1, and doubles every descendant's actual font and each finite line height. The measurements include newly mounted note, set and attachment controls. `font-measurement-index.json` indexes 28 measurement files containing 27,998 element observations, including 23,420 finite line-height observations: no recorded font or finite line-height mismatch remains in those snapshots. Original and actual values are retained per element, together with dimensions, values, display and overflow.

The first running-view attempt was taken before its asynchronous value inputs mounted. Visual inspection caught the normal-size fields. That original capture remains as `run-values-320x568-200.png`; the valid subsequent measurement and screenshot are `run-record-restabilized-320x568-200-fonts.json` and `run-values-restabilized-320x568-200.png`. The helper was then applied over three passes after mounted content settled. The report relies on the restabilized result.

Actual keyboard editing was used, not programmatic state replacement. Normal-text insertion occurred inside the Monday note. A single native Undo removed the final character of that typing group and Redo restored it, as recorded in `keyboard-normal.json`. At 200%, the real keyboard selected the middle-word "un" in "unstable", deleted it, then Undo restored the entire original and Redo restored the intended edit exactly. `keyboard-200.json` records those exact comparisons; `enlarged-note-readback.txt` holds the complete saved 2,257-character result.

Representative screenshots were opened with the connector's native view_image tool and inspected manually. `manual-observations.json` records the visual findings; geometry alone was not used to infer quality.

## Complete native data transfer and cold offline result

All exports and imports were initiated through the product's native UI. Comparisons started with the complete file bytes, original header fields and unmodified JSONL records, then recursively compared every key and every array position. Nothing was normalized or excluded before comparison. Original media bytes were compared directly. Existing native format metadata was preserved as supplied by the product.

| Sequence | Raw record differences | Result |
|---|---:|---|
| Initial A export -> blank B -> B export | 34 | Header ownerId plus all 33 record userId values changed to B; every other native record field and array position matched |
| Explicitly committed A export -> blank C -> C export | 34 | Same owner-only transformation; corrected RPE 7.5 and complete first-set note present in UI and native data |
| Committed A -> cold offline edit/export | 3 | Only Monday note, revision 4 to 5 and updatedAt changed |
| Cold offline export -> blank D -> D export | 34 | Owner-only transformation again; complete offline note and all other records matched |
| D -> immediate-reload interrupted continuation export | 0 | Original committed records unchanged; partial local draft observed separately |
| D -> completed continuation export | 3 | Only Monday note, revision 5 to 6 and updatedAt changed; 2,785-character result exact |

For each transfer, both media entries retained their metadata and exact bytes. The originals are `original-hinge-reminder.png` (11,259 bytes) and `original-front-squat-log.png` (20,448 bytes). The final proof also locates the full Monday, Saturday, Wednesday, block and set notes and the complete custom exercise name among native values. See `full-native-readback-proof.json` and `transfer-summary.json`.

The full raw comparisons are `rawdiff-a-b.json`, `rawdiff-committed-a-c.json`, `rawdiff-online-cold-offline.json`, `rawdiff-cold-offline-d.json`, `rawdiff-d-immediate-reload.json`, and `rawdiff-d-continued.json`. Each original .atlas file, decoded header, full records JSONL and original media payload remains alongside its comparison.

One testing correction matters: my first set edit was a persisted local draft but I had not clicked the explicit set/global Save control. Initial A and B therefore correctly retained the previously committed RPE 7 and empty set note. `a-pending-set-save-normal.png` shows the pending Save control. I then explicitly saved the set, reloaded and verified 7.5 plus the full note before exporting `native-a-committed.atlas` and importing it into fresh C. `fresh-c-readback.json` and `rawdiff-committed-a-c.json` prove the corrected result. The initial draft omission was mine and is not counted as import loss.

### Native envelope transformations, retained and explained

The native files themselves are byte-different because the product creates new export envelopes. `id` and `createdAt` identify each export. `ownerId`, the records header ownerId and each record userId adopt the importing account. `snapshotRevision` reflects that account's snapshot: for committed A to fresh C it changes from 45 to 33. `mode` and `parent` describe the export lineage; A's incremental envelope becomes a new full envelope on C. `newBytes` and `totalBytes` are native export accounting fields and change with fresh/full versus incremental export and the longer note. The records entry's `byteLength` and chunk byteLength change when note text length changes. The existing native checksum, records-entry sha256 and records-chunk sha256 values also differ when the native record payload/envelope changes. These fields remain in every raw diff; no derived substitute was added. Media metadata, including its existing format fields, remained equal, and direct media-byte comparison passed.

### Truly cold offline operation

Before the offline opening, every own browser and runtime was stopped and awaited: the previous Chrome process 1994162 exited 0; ports 24288 and 24289 were closed. A new Chrome process 2041620 opened only about:blank, then its context was offline before the first application navigation. `cold-offline-start.json` records the different PIDs, initial URLs and navigatorOnlineBeforeNavigation=false; `offline-preclose.json` and `process-closures.json` preserve process/port evidence.

The application opened from its persisted browser profile while the server remained stopped. I read the full 2,257-character note and the corrected set, appended the useful offline review, saved, reloaded and read the full 2,609-character result. The native complete export included all 33 records and both original media files. Fresh account D imported that exact file, reread it, exported it for the owner-only raw comparison, and then continued editing successfully. Screens: `cold-offline-open.png`, `cold-offline-save-reload-note.png`, `cold-offline-export.png`.

## Closure and replay

All nine own runtime/browser processes exited 0. Ports 24288 and 24289 and the final Chrome debugging ports closed; the shared documentation server on 19544 stayed open. Own profiles, isolated databases, media copies and thin runtime were removed after preserving original native files and complete evidence. Disk use after cleanup was 71.44%, below the 80% limit. `cleanup.json` contains the exact process, port, removed-directory and disk observations. `driver-closure.json` records the final Python driver exit and drained output; `driver-output.log` preserves the complete process transcript.

`replay.md` gives the isolated setup, ordinary UI sequence and exact interruption reproduction. `native_compare.py` replays the native raw comparison without normalization; `double-text.js` replays measurement-only text enlargement. The actual product source, original service, configuration and database were not modified. Phase 1 ends here; no competitor or Productive UI skill evaluation has begun.

Sealed score timestamp: 2026-12-07T03:46:09Z.
