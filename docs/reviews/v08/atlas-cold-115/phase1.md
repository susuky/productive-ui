# Training Atlas — independent Phase 1 cold evaluation

## Frozen conclusion

**95/100. Training Atlas meets this review's preregistered world-class threshold.** The threshold was fixed before the first UI view: at least 92/100, every dimension at least 80% of its available points, and all four hard gates passed. The lowest dimension is responsive workspace, at 17/20.

The result comes from two fully authored training sessions, a reusable native template, long multilingual notes, keyboard editing with undo/redo, native backup and fresh-profile restore, and a new offline browser after both browsers and both runtimes had been closed. The remaining deductions concern local discovery and constrained mobile workspace. All completed save, restore, and offline read operations retained the authored content.

This conclusion is frozen before reading product source, frontend bundles, earlier reviews, builder judgments, design skills, or competitors. Phase 2 has not started.

## Score and exact deductions

| Dimension | Score | Evidence and deduction |
|---|---:|---|
| Primary training workflows | **24/25** | Two dated sessions, all 10 sets, notes, completion, template creation/reuse, and previous-training retrieval succeeded. **−1:** after adding the first movement, the exercise picker defaulted to recent use and displayed only the already used squat; adding the row required switching discovery strategy to search. Search then succeeded. |
| Information hierarchy and novice comprehension | **14/15** | The create form, set fields, completion state, list, backup, and restore controls were understandable from their visible labels. **−1:** the session-level notes action shares the first exercise's visual band on mobile. Its session scope becomes explicit in the “當日筆記” dialog; the placement itself suggests an exercise-level action. This is an inference from the observed layout, not a measured user error. |
| Responsive text readability and workspace | **17/20** | Required views remained operable, including native RPE focus and the note's final paragraph/save action at true 2× text. **−2:** at 320×568 and 390×480 with 2× text, the heading/metadata/navigation leave very little initial working space; effort moves below weight/repetitions and requires additional scrolling. **−1:** expanded full session titles at 320×568 and 2× can occupy five lines and push the exercise work below the initial viewport. Collapse/expand and scrolling remain usable. |
| Keyboard, feedback, and recovery | **15/15** | Mid-note keyboard insertion, Undo, Redo, save/reopen, and page reload retained the full note. Pending saves/backups/restores exposed processing states; completion was established from later visible completion states. |
| Data portability and offline reliability | **25/25** | Fresh native restore/re-export preserved all 20 records, their IDs, order, relationships, and all 60 timestamp fields apart from the explicitly enumerated owner remap. A new browser launched offline before navigation read both full notes and all 10 set triples with both runtimes stopped. |

No deductions were assigned for incorrect automation locators, runtime startup timing, managed-process quota, or modal-opening animation captures. Those original observations remain in the evidence.

## Hard gates

| Preregistered gate | Result | Decisive evidence |
|---|---|---|
| Primary save/reload journeys retain full authored values | **Pass** | [Keyboard edit](../../../../evidence/v08/atlas-cold-115/notes-keyboard-edit.json), [reload equality](../../../../evidence/v08/atlas-cold-115/note-reload.json), completed-session captures 020 and 026, and full fresh-import UI readback |
| Native fresh-profile import/re-export preserves full records, IDs, order and relationships with exact metadata differences | **Pass** | [Full 20-record comparison](../../../../evidence/v08/atlas-cold-115/native-full-record-comparison.json), [native UI readback](../../../../evidence/v08/atlas-cold-115/native-import-ui-full-content.json), restore completion 035 |
| Whole browser/runtime closure, new browser offline before first navigation, complete notes/sets readable | **Pass** | [Restart sequence](../../../../evidence/v08/atlas-cold-115/offline-restart-sequence.json), [full offline content](../../../../evidence/v08/atlas-cold-115/offline-complete-authored-content.json), captures 040–042 |
| Representative primary tasks usable at all four viewports with true non-root 2× text, root 16, zoom 1 | **Pass** | [Layout summary](../../../../evidence/v08/atlas-cold-115/layout-summary.json), [native RPE interaction](../../../../evidence/v08/atlas-cold-115/small-2x-interaction.json), [short-screen note/save interaction](../../../../evidence/v08/atlas-cold-115/short-2x-note-interaction.json) |

The fourth gate is a usability result supported by reachable controls, content reading, and native interaction. Five RPE selects report native `line-height: normal` and `appearance: auto`; their numeric line-height ratio remains **unknown**. The report makes no numeric doubling claim for those native metrics.

## Scope and independence

The rubric was registered at **2026-12-06T21:05:06.159433+00:00** in [preregistration.json](preregistration.json), before the first UI view.

The neutral task was to record real workouts with sets, weights, repetitions, effort, and personal notes; reuse templates; find previous training; and operate the interface on desktop and mobile without design knowledge. The review used the actual frozen frontend at:

`/home/nvidia/ping/productive-ui/.artifacts/atlas-evolution-112/dist-integrated-actual`

The parent-provided thin bootstrap shared that frontend, media, and backend runtime read-only while creating separate owned empty databases and authentication for ports 24224 and 24225. Only the permitted root AGENTS instructions and the neutral bootstrap were read before UI work. Native authentication credentials were used internally.

Authoring was performed through rendered native controls. The review did not seed records through APIs or read product implementation. The only data files decoded were the two native UI downloads created during this review.

## Authored workload and completed journeys

### Session A

**週末下肢與背部 — River session A**, dated **2026-12-05**, duration **64 minutes**.

| Exercise | Set | Weight | Repetitions | RPE |
|---|---:|---:|---:|---:|
| 槓鈴深蹲 | 1 | 60 kg | 8 | 6 |
| 槓鈴深蹲 | 2 | 70 kg | 6 | 7.5 |
| 槓鈴深蹲 | 3 | 72.5 kg | 5 | 8 |
| 坐姿滑輪划船 | 1 | 35 kg | 12 | 7 |
| 坐姿滑輪划船 | 2 | 40 kg | 10 | 8 |

The note contains coherent Traditional Chinese, English, and Japanese paragraphs about warm-up, effort, technique, reflections, and the next session. Its original length was 1,884 characters. A 39-character addition was inserted at character 738 using keyboard navigation into the middle of the textarea:

> 【補記：離心三秒，底部停一秒；tempo stays deliberate.】

Undo restored the exact original text; Redo restored the exact edited text. Saving and reopening preserved all **1,923 characters**. Reloading the page and reopening again produced exact equality. The session completed through the native completion action and later displayed “已記錄”.

Evidence: [notes-keyboard-edit.json](../../../../evidence/v08/atlas-cold-115/notes-keyboard-edit.json), [note-reload.json](../../../../evidence/v08/atlas-cold-115/note-reload.json), captures 016–020.

### Template and Session B

The native session menu created **River 基礎力量 — squat & row**. A fresh session selected that saved template through the native training-template control. It inherited the two exercises and five set structures; the effort fields started blank for the new session's actual effort.

**週一穩定練習 — River session B**, dated **2026-12-07**, duration **58 minutes**.

| Exercise | Set | Weight | Repetitions | RPE |
|---|---:|---:|---:|---:|
| 槓鈴深蹲 | 1 | 60 kg | 8 | 5.5 |
| 槓鈴深蹲 | 2 | 70 kg | 7 | 7 |
| 槓鈴深蹲 | 3 | 72.5 kg | 6 | 8 |
| 坐姿滑輪划船 | 1 | 35 kg | 12 | 6.5 |
| 坐姿滑輪划船 | 2 | 40 kg | 11 | 8 |

Its **1,152-character** multilingual note records the changed repetitions, effort, and comparison with Session A. The session completed with all five sets recorded. Previous-session disclosure showed the prior three squat sets; the native list/calendar also reopened both completed sessions.

Evidence: captures 021–026, [fresh-import UI full-content readback](../../../../evidence/v08/atlas-cold-115/native-import-ui-full-content.json).

## Native backup, fresh import, and complete record comparison

The original owner created a full backup using “建立備份”. The UI first showed “處理中” and later “可下載” with 20 records. Only the completed native download was used.

A second empty runtime and independent browser profile on port 24225 authenticated as a newly created owner. “從完整備份還原” accepted the downloaded file, previewed 20 records and zero attachments, and started through “確認還原或接續”. The intermediate 100% state still said “處理中” and “等待執行 · 1/1 已驗證區塊”. Completion was established only after the native UI displayed **“已還原 20 筆紀錄。”**

The restored runtime then created and downloaded its own native backup. Both bundles are 28,271 bytes:

- [native-original.atlas](../../../../evidence/v08/atlas-cold-115/native-original.atlas)
- [native-reexport.atlas](../../../../evidence/v08/atlas-cold-115/native-reexport.atlas)

The comparison covers every field of every full record, including nested data, stream order, IDs, relationship references, revisions, and record timestamps. It does not compare selected note snippets.

| Record kind | Count |
|---|---:|
| exercises | 2 |
| sessions | 2 |
| blocks | 4 |
| sets | 10 |
| plans | 1 |
| plan_versions | 1 |
| **Total** | **20** |

**All IDs and their stream order are identical. All record fields except the top-level owner `userId` are identical.** Every nested content field, order field, and relationship is preserved. All 60 `createdAt`, `updatedAt`, and `deletedAt` record fields retain their exact values, including null deletion fields.

The two raw record arrays differ in exactly 20 places: `records[0].userId` through `records[19].userId`. Every one maps from owner `770be7a1-58e8-448f-8765-b44c52020c7a` to the newly authenticated owner `95478769-c183-4c6d-ab59-1aaecaa02c60`. The stream header's `stream_metadata[0].value.ownerId` makes the same change.

The envelope differs in exactly seven fields, enumerated below. Existing native digest fields are copied as exported metadata; this review computes no new hash or checksum.

| Envelope field | Original | Re-export |
|---|---|---|
| `id` | `8e8ee95e-2d41-4d9b-a82c-7aafe72fe448` | `82edcecd-a1f3-4c6e-8b96-b199c5d890e2` |
| `createdAt` | `2026-12-06T21:21:50.408Z` | `2026-12-06T21:26:03.507Z` |
| `ownerId` | `770be7a1-58e8-448f-8765-b44c52020c7a` | `95478769-c183-4c6d-ab59-1aaecaa02c60` |
| `snapshotRevision` | 29 | 20 |
| `checksum` | `f3a0db88b376debae0b347fd617ec037f055da25002ab5f49c82176b10512ed6` | `b1ef8e2b8ff7a7d386da2e78b9aaf75985cc8427b22e2fd8038739fd44005f53` |
| `entries[0].sha256` | `14b156e1f47e73b9570757fb9c52c493ca0ccdba0539d101646093cd43f2d7ad` | `50b74907415698b37ceb879842cfe1373e36850a9cefa6d31126b2ba69a74f28` |
| `entries[0].chunks[0].sha256` | `14b156e1f47e73b9570757fb9c52c493ca0ccdba0539d101646093cd43f2d7ad` | `50b74907415698b37ceb879842cfe1373e36850a9cefa6d31126b2ba69a74f28` |

All remaining envelope fields match. [native-full-record-comparison.json](../../../../evidence/v08/atlas-cold-115/native-full-record-comparison.json) retains both complete record arrays and every exact difference. The fresh imported UI separately read both full notes and every set's weight/repetitions/RPE in order.

## True cold offline reading

The restart sequence began at **2026-12-06T21:28:21.647408+00:00**:

1. Closed both persistent browser contexts, which closed the original main and import Chromium processes.
2. Terminated both owned backend children; each exited with code 0.
3. Observed that neither port 24224 nor port 24225 was listening.
4. Launched a new Chromium process using the existing main profile with offline mode configured at context creation.
5. Observed its initial page at `about:blank` before its first navigation.
6. Navigated to the authored session, which displayed “離線”, “已記錄”, and “已存本機”.
7. Used the native training navigation to read both sessions, all 10 set triples, and both entire note values. Keyboard navigation reached the final character of each note.

`navigator.onLine` was false during both complete reads. The actual 1,923- and 1,152-character strings and all 10 triples matched the authored expectations. Both runtime ports remained closed.

Evidence: [offline-restart-sequence.json](../../../../evidence/v08/atlas-cold-115/offline-restart-sequence.json), [offline-complete-authored-content.json](../../../../evidence/v08/atlas-cold-115/offline-complete-authored-content.json), screenshots 040, 041-A/B, and 042-A/B.

## Responsive and 2× text findings

The representative states were the expanded recorded training session and its long-note editor. Each was captured at 1440×960, 390×844, 320×568, and 390×480, both normally and with true text enlargement: 16 initial screenshots and matching measurement files.

For enlargement, computed font sizes of all non-root body elements were doubled individually. Numeric pixel line heights were doubled individually. Root font size remained **16px**, page zoom remained **1**, and native select appearance was preserved. Every measured enlarged state recorded zero font-size mismatches and zero numeric-line-height mismatches. The five RPE selects retained `normal` line height and `auto` appearance; their numeric line height remains unknown.

Control bounds showed no horizontal overflow beyond the viewport. Visual inspection confirmed that desktop training retains a useful multi-column working area and mobile inputs reflow. The narrow/short 2× training views require more scrolling, which accounts for the responsive deduction.

The note editor uses most of the available height and retains a visible save footer. At 390×480 with 2× text, the actual 32px textarea reached the final paragraph; the 28px save button was enabled, within the viewport, and its center hit the button. At 320×568 with 2× text, the native RPE control gained keyboard focus, remained unchanged in value, and its center was reachable.

One original 390×844 normal note screenshot caught the opening animation and is visibly dim. It is preserved. [note-stable-390x844-normal.png](../../../../evidence/v08/atlas-cold-115/note-stable-390x844-normal.png) supplements it after the browser's finite animations completed. Every textarea ancestor then had opacity 1. [The observation record](../../../../evidence/v08/atlas-cold-115/note-stable-animation-observation.json) records this distinction.

The early 320×568 note-end interaction opened a new dialog after text enlargement had been applied to the existing page. It confirms content reachability but is not used to claim exact scaling of those newly created dialog nodes. The later true 2× short-screen note interaction applied enlargement after the dialog opened and is the decisive scaling evidence.

## Preserved initial failures and pending states

| Original observation | Interpretation and retained resolution |
|---|---|
| Absolute remote execution cwd rejected | Harness invocation error; corrected to the task-relative cwd. |
| Managed-process quota rejected another process | Infrastructure capacity. An unused owned Chrome process was closed; later the main runtime moved to a child of the existing driver at the parent's request. |
| “新增動作” awaited while the new-session form was still open | Test assumed the session was created before clicking its observed “建立” action. `failure-form-ready` is preserved. |
| Row exercise button awaited in recent-only picker | The picker showed only the recently used squat. Searching the visible search box found the row. Original `failure-row-sets` is preserved; the discovery friction is scored above. |
| Machine-weight field sought using the barbell's label | Locator error: native labels distinguish total barbell weight from machine displayed weight. Corrected label/scope; `failure-row-search-sets` remains. |
| Exact template label included the visual required asterisk | Accessible label omits the asterisk and is linked correctly through `aria-labelledby`. Corrected locator; `failure-template-save-reuse` remains. |
| Large driver input exceeded tool input length | No UI action occurred. The same owned measurement helper was written to a file and executed. |
| Fresh import navigation before backend startup produced connection refusal | Startup ordering; the same runtime/profile was used after observing its listening socket. `failure-decode-backup-and-new-runtime` remains. |
| Original note screenshot dim during modal animation | Preserved and supplemented with animation-complete capture; no persistent readability defect assigned. |

Captures 001, 004, 007, 012, 019, 027, 029, and 034 include loading, creating, saving, old-route, or pending states. Completion claims use subsequent observed states: 008, 020, 026, 028, 030/031, and 035/036. In particular, restore “100%” was never treated as completed while the UI still said it was waiting.

## Evidence and resource closure

All original failed attempts, pending captures, both native bundles, decoded full exported records, authored notes, measurement files, and completed-state screenshots are retained under:

`evidence/v08/atlas-cold-115`

The machine-readable frozen result is [phase1-frozen.json](phase1-frozen.json). The authored workload and small retained process metadata remain under `.artifacts/atlas-cold-115`.

After the offline test, the remaining owned browser was closed. Both owned backends had exited with code 0 and both ports were closed. Completed owned `runtime-main`, `runtime-import`, `profile-main`, and `profile-import` directories were removed. Disk usage was **76% before and after cleanup**, below the required 80% limit. [cleanup.json](../../../../evidence/v08/atlas-cold-115/cleanup.json) records the exact paths and observed process/port states.

The actual product source, database, configuration, environment, services, frontend build, and git state were not modified. Phase 2 remains awaiting the parent reviewer's permission.
