# Kanso cold 106 — Frozen Phase 1 evaluation

## Decision

**93 / 100. I would use this version for daily personal notes. It meets the world-class threshold registered before the first browser navigation.** Every dimension exceeds 80%, and this evaluation found no registered blocker.

The strongest result is the combination of a quiet writing surface and dependable native data movement. Long multilingual writing remained intact through editing, Undo/Redo, reload, native export/import, and a whole-browser offline restart. The remaining deductions concern a fast title-entry failure, navigation context, menu ordering, metadata layout, and a faint input prompt.

The score is my independent judgment of the frozen frontend. I did not read the shipping skill, frontend or backend implementation, builder narrative, other reviews or scores, patches, or competitors. The only applied skill was `c4/webcodex-tasks`. Automatic workspace information returned root AGENTS instructions and a file/status inventory; no other review content was opened.

### Fixed scoring

| Dimension | Awarded | Weight | Percentage | Judgment |
| --- | ---: | ---: | ---: | --- |
| Core authoring | 23 | 25 | 92% | Strong native editing and attachment behavior; immediate title fill can revert. |
| Navigation and information | 13 | 15 | 86.67% | Search and organization work; selected children can disappear from the tree, and mobile tags sit deep in the menu. |
| Data trust, portability, offline | 20 | 20 | 100% | Complete text, structure, IDs, ordering and attachment bytes survived the exercised workflows. |
| Accessibility and responsiveness | 18.5 | 20 | 92.5% | Eight representative viewport/scale cells completed; keyboard controls work. A faint placeholder and extra menu traversal reduce ease. |
| Visual craft | 13.5 | 15 | 90% | Clear hierarchy and restrained presentation; overview metadata has an unnecessarily narrow allocation. |
| First use | 5 | 5 | 100% | The blank workspace gives an obvious first action and makes the writing model understandable. |
| **Total** | **93** | **100** | **93%** | **Daily use: yes. Registered world-class threshold: met.** |

The registered world-class rule is at least 90/100, at least 80% in each dimension, and zero blockers. Daily use requires at least 80/100, core authoring at least 80%, and no reproducible loss of saved data. The [preregistration](preregistered-rubric.md) was written at **2026-12-06 19:12:44.804762 UTC**, before browsing.

## Scope and personally authored work

Frontend: `/home/nvidia/ping/productive-ui/.artifacts/kanso-evolution-105/dist-integrated-actual`.

I used a task-owned runtime on 24206/24207, with `seed:false` and a new data directory. Its launcher set `KANSO_DIST_DIR` before importing `startKanso`. A second blank runtime on 24208/24209 supplied an independent import destination. I reused installed Python Playwright and Chromium. I did not copy the repository or dependencies, touch shared 19544, perform git mutations, or read/write the actual Kanso DB/config/env.

The primary dataset was authored through the native UI:

| Note | Purpose and content |
| --- | --- |
| 港邊共學｜週五田野與交班 December 2026 | A 22-paragraph fieldwork and handover note in Traditional Chinese, English, Japanese, French and Arabic, including precise middle and tail details. |
| 交班清單｜週末開門・Opening checklist | A child note with an opening checklist, multilingual instructions, image, file attachment, captions and a parent link. |
| 書單與推薦語 / Trois lectures | A reading note in a second notebook, with two language/reading tags and a favorite state. |
| 週末採購｜兩項待確認 | A native quick-capture note with a time, place and procurement reminder. |

The source native export contains four notes, three notebooks including Inbox, four authored tags, two links, seven aliases, eight versions and two attachments. Two later diagnostic notes and two notebooks were created specifically to reproduce the title observation; they were created after the four-note portability/offline comparison.

The original attachment files are a 720×420 seating diagram, **8,040 bytes**, and a multilingual supplies CSV, **116 bytes**. The data is coherent working material rather than repeated filler. Complete source content is retained in [authored-final-source.json](../../../../evidence/v08/kanso-cold-106/authored-final-source.json), with the native attachment state in [child-authored-state.json](../../../../evidence/v08/kanso-cold-106/child-authored-state.json).

## First impression and everyday visual use

The empty workspace is immediately understandable. A dark green first-note action and a short heading establish a clear starting point. The navigation has a recognizable Inbox, notebooks and utility area without an onboarding wall. The first screen feels calm and deliberate. [First-launch screenshot](../../../../evidence/v08/kanso-cold-106/01-first-launch.png).

The editor's strongest visual choice is its reading column. At 1440×960 the body is 722px wide, with 17px text and 29.75px line height. The large title, modest toolbar and restrained color make prose the dominant content. Image, caption, parent link and CSV coexist without turning the note into a form. I personally inspected the real editor and attachment screenshots. [Editor](../../../../evidence/v08/kanso-cold-106/matrix-1440x960-normal-editor.png), [attachments](../../../../evidence/v08/kanso-cold-106/07-child-with-attachments.png).

The mobile layout retains clear writing space and a small primary dock. At true text 2x, body text is 34px with 59.5px line height. Long titles expand when edited, and the explicit collapse control reduces the title to one line for reading. On 390×480, the observed title height changed from 242.02px while expanded to 63.80px when collapsed. I regard that control as useful adaptation. [Expanded](../../../../evidence/v08/kanso-cold-106/matrix-390x480-text2x-v3-editor.png), [collapsed](../../../../evidence/v08/kanso-cold-106/390x480-text2x-collapsed-title.png).

The overview presents titles and previews cleanly, but the right-hand notebook metadata is constrained more than the surrounding space requires. This is the main visual-craft deduction.

## Reproducible deductions

### K106-01 — Immediate title fill after notebook creation reverts to “未命名” — P2

**Deduction: 2 core-authoring points.**

The original sequence was: create a new note, create and save a notebook, fill the complete title, write all 22 paragraphs through keyboard input, add tags, then inspect the saved note. The title was “未命名” while the body survived.

I repeated that sequence with the same complete title and original paragraphs, without adding a wait between notebook save and title fill. The title read “未命名” immediately after the fill, after body entry, after tags, and after reload. The complete body before and after reload was equal.

A separate native-keyboard counterpart used title click, Control+A and keyboard insertion of the same title, followed by the same paragraphs and tags. That title and complete body persisted through reload. Both results remain in the evidence. The demonstrated failing scope is the immediate UI-fill path. The native-keyboard counterpart did not show the same failure in this run.

I classify this as an input-acceptance problem, with a meaningful authoring deduction. The evidence does not show a title first confirmed saved and subsequently lost, so the registered saved-data-loss blocker is not triggered.

Evidence: [original observation](../../../../evidence/v08/kanso-cold-106/initial-title-observation.json), [repeat with all stage values](../../../../evidence/v08/kanso-cold-106/title-reproduction.json), [failed title after reload](../../../../evidence/v08/kanso-cold-106/title-reproduction-after-reload.png), [native-keyboard counterpart](../../../../evidence/v08/kanso-cold-106/title-keyboard-reproduction.json).

### K106-02 — Current child remains hidden in a collapsed tree — P3

**Deduction: 1 navigation point.**

Collapse the parent in the sidebar, return to the overview, then open the child from its native row. The editor opens the correct child, but the tree keeps the parent collapsed and displays no current-child entry. The header breadcrumb still provides the notebook and parent, so orientation is recoverable. The friction is the disconnect between the visible editor and the navigation selection.

Evidence: [reproduction and navigation snapshot](../../../../evidence/v08/kanso-cold-106/navigation-child-context.json), [actual screen](../../../../evidence/v08/kanso-cold-106/navigation-child-context.png).

### K106-03 — Mobile tag editing is ninth in the general menu — P2

**Deduction: 1 navigation point and 0.5 accessibility/responsiveness point.**

At 390×480, “編輯標籤” initially sits below the visible portion of the menu, after child creation, moving, copying a link, backlinks, outline, graph, parallel reading and favorite. The same ordering is more pronounced at text 2x. This makes a recurring organization action cost an extra scroll or keyboard traversal.

The control is reachable. Native Tab advanced through the menu, scrolled the tag item into view, Enter opened the dialog, and Escape dismissed it. This is repeated friction, not a blocked action.

Evidence: [initial menu](../../../../evidence/v08/kanso-cold-106/390x480-normal-menu-visible.png), [keyboard-focused tag item](../../../../evidence/v08/kanso-cold-106/390x480-normal-keyboard-menu-tag.png), [complete focus trace](../../../../evidence/v08/kanso-cold-106/keyboard-menu-mobile.json), [text 2x menu](../../../../evidence/v08/kanso-cold-106/matrix-390x480-text2x-v3-menu.png).

### K106-04 — Notebook metadata truncates despite spare row width — P3

**Deduction: 1.5 visual-craft points.**

At 1440×960, the overview truncates “読みもの・Reading desk” and “港町共學站 / Fieldwork” in its narrow right column while a large span between the note text and metadata remains empty. The effect becomes stronger at text 2x. The list is otherwise clean, so this feels like unfinished allocation of space rather than unavoidable density.

Evidence: [normal overview](../../../../evidence/v08/kanso-cold-106/matrix-1440x960-normal-overview.png), [text 2x overview](../../../../evidence/v08/kanso-cold-106/matrix-1440x960-text2x-v3-overview.png).

### K106-05 — The quick-capture prompt is faint at normal size — P3

**Deduction: 1 accessibility/responsiveness point.**

After the dialog finished opening, the 16px placeholder used RGB(105,114,125) at opacity 0.8 over RGB(247,248,250). Its effective RGB is approximately (133.4,140.8,150), producing **3.1658:1** contrast by luminance calculation. In the actual normal-size screenshot, the prompt is visibly weaker than the rest of the form. The field remains identifiable and typed text is dark.

Evidence: [settled computed values](../../../../evidence/v08/kanso-cold-106/placeholder-settled.json), [settled screenshot](../../../../evidence/v08/kanso-cold-106/390x480-normal-quick-settled.png).

## Native editing, search and bounded state matrix

The long-note middle edit added “【12/05 更新】” through keyboard input. Undo restored the entire original body; Redo restored the entire edited body; save/reload retained the complete edited body. This compared full strings. The final paragraphs retained the key B-17, the 09:30 appointment, extension 208 rather than 280, and the final multilingual quotation. [Middle edit evidence](../../../../evidence/v08/kanso-cold-106/middle-native-edit.json).

Native command search found “B-17” in the tail with its surrounding context, returned a sensible empty state for the absent query, and opened the expected note from a title query. [Search evidence](../../../../evidence/v08/kanso-cold-106/search-flow.json), [actual tail search](../../../../evidence/v08/kanso-cold-106/08-search-body-tail.png).

| Viewport | Normal | True text 2x | Editor width | Normal → 2x body metrics |
| --- | --- | --- | ---: | --- |
| 1440×960 | Completed | Completed | 722px | 17/29.75px → 34/59.5px |
| 390×844 | Completed | Completed | 344px | 17/29.75px → 34/59.5px |
| 320×568 | Completed | Completed | 279px | 17/29.75px → 34/59.5px |
| 390×480 | Completed | Completed | 344px | 17/29.75px → 34/59.5px |

Each cell opened the note from the native overview, edited the middle with keyboard input, verified exact Undo/Redo/Undo, reached the tail with Control+End, opened the native note menu and tag dialog, and dismissed it with Escape. All final bodies matched their complete baseline. Overview horizontal scroll width equaled viewport width in all eight cells.

A separate 390×480 text-2x keyboard traversal reached the back button, open-note switcher, sync control, note menu, title, title-collapse control and editor through native Tab. The header controls had visible focus outlines. Native quick capture accepted and undid text, and Escape closed it. The notebook filter was changed with native arrow/Enter keys; the resulting list contained the two expected fieldwork notes.

Evidence: [full matrix including original attempts](../../../../evidence/v08/kanso-cold-106/matrix-results.json), [valid matrix](../../../../evidence/v08/kanso-cold-106/matrix-valid-summary.json), [keyboard trace](../../../../evidence/v08/kanso-cold-106/keyboard-focus-mobile-text2x.json), [quick capture at text 2x](../../../../evidence/v08/kanso-cold-106/390x480-text2x-quick-visible.png).

### True text-2x measurement

The valid instrument uses a stylesheet for every nonroot HTML/SVG element. It measures normal computed font size and numeric line height, applies exactly twice each value, and refreshes for dynamic DOM changes. Root font size remains 16px and zoom remains 1. Native appearance is preserved.

Actual page font-size transitions affected baseline sampling. The final instrument temporarily suppresses transitions only during synchronous normal-style measurement, then restores them before painting. It preserves scroll positions during that measurement. It does not modify authored text or editor block attributes.

| Text-2x state | Nonroot elements measured | SVG elements | Numeric line heights | Ratio failures |
| --- | ---: | ---: | ---: | ---: |
| Desktop overview | 720 | 383 | 524 | 0 |
| Desktop editor/menu/tag dialog | 1307 | 676 | 1017 | 0 |
| Mobile overview | 744 | 398 | 553 | 0 |
| 390×844 and 320×568 editor/menu/dialog | 1331 | 691 | 1046 | 0 |
| 390×480 editor | 1343 | 697 | 1055 | 0 |
| 390×480 dynamic menu/dialog | 1331 | 691 | 1046 | 0 |
| Visible quick-capture dialog | 764 | 409 | 570 | 0 |

Line heights whose computed value is `normal` remain `normal`; they are recorded separately. All numeric computed values were compared.

For native selects, the page's SELECT and OPTION font sizes measured **14→28px**, while line height remained `normal`. SELECT appearance remained `auto` and OPTION appearance remained `none`. No select was reset to normal size. I also opened and personally inspected the native popup screenshot. Its internal popup pixels are outside page computed-style measurement, so no invented internal-popup font measurement is reported. [Select measurement](../../../../evidence/v08/kanso-cold-106/text2x-native-select.json), [native popup screenshot](../../../../evidence/v08/kanso-cold-106/390x480-text2x-native-select-open.png).

## Native export/import and complete comparison

The first fresh profile connected to the source runtime and therefore saw the source server's notes. I retained that observation and created a genuinely blank destination runtime with a new profile. The native settings import loaded the source ZIP there, and a native settings export produced the destination ZIP.

The comparison recursively inspected complete exported manifests and parsed version content, retaining array order. It compared every source paragraph and complete final UI body, IDs, block IDs, notebook and note positions, both parent fields, notebook membership, tags, favorites, links and aliases. Attachment comparison used actual complete byte arrays mapped by attachment ID. Native CSV downloads were also compared byte for byte.

All four note IDs, all authored text, all relationships and ordering were preserved. There were no semantic version changes beyond the same internal-link normalization described below. Opaque document/version binaries and Markdown were also compared as raw bytes: the child document and one version differ where that URL is rewritten. I do not label those files byte-identical.

### Actual owner, path and timestamp differences

The exported ownership references are note `workspace_id` and attachment `note_id`. All notes retain `workspace_id=personal`; the workspace record remains `{id:personal,name:我的筆記}`. Both attachments retain their owner note `f28c7388-5358-4a01-a13e-b8d129f0d224`. No separate user-owner field exists in these exported note/attachment records.

| Field | Source | Imported |
| --- | --- | --- |
| PNG attachment ID | 0298f6e1-ef1c-4027-951e-c216ba573a34 | Same |
| PNG storage path | 0298f6e1-ef1c-4027-951e-c216ba573a34.png | b99a6419-8a3f-48f4-bf47-91f95393877c.png |
| PNG created_at | 2026-12-06T19:19:52.793Z | Same |
| CSV attachment ID | 8f320334-9c12-4705-a05a-e54bdd304361 | Same |
| CSV storage path | 8f320334-9c12-4705-a05a-e54bdd304361.csv | 23a7ef65-9b45-47ee-8466-8683f17aa0f0.csv |
| CSV created_at | 2026-12-06T19:20:59.387Z | Same |
| Export timestamp | 2026-12-06T19:24:50.912Z | 2026-12-06T19:27:47.984Z |
| Source origin | http://127.0.0.1:24206 | http://127.0.0.1:24208 |

The child note's parent hyperlink changes from the absolute source URL `http://127.0.0.1:24206/?note=db807497-0f72-4d47-b0ea-d0084f7587c7` to `/?note=db807497-0f72-4d47-b0ea-d0084f7587c7`. The same rewrite occurs in version `b0ea1c34-a5b1-48d1-8523-d8108edb3330`. The target note ID remains the same.

| Note ID | created_at, unchanged | updated_at, unchanged |
| --- | --- | --- |
| db807497-0f72-4d47-b0ea-d0084f7587c7 | 2026-12-06T19:14:20.218Z | 2026-12-06T19:18:55.832Z |
| f28c7388-5358-4a01-a13e-b8d129f0d224 | 2026-12-06T19:18:16.383Z | 2026-12-06T19:20:59.935Z |
| 234be041-5555-422f-921b-195a10d9a0cd | 2026-12-06T19:22:28.368Z | 2026-12-06T19:23:30.099Z |
| 81ad9ebc-8fdb-4022-a8b3-3d538253d72c | 2026-12-06T19:23:29.985Z | 2026-12-06T19:23:29.986Z |

The two storage-path changes and the origin-relative link are compatible with relocation. The attachment IDs, owner note, visible content and bytes remain intact, so these differences produce no data-trust deduction.

Evidence: [source export](../../../../evidence/v08/kanso-cold-106/native-export-source.zip), [imported export](../../../../evidence/v08/kanso-cold-106/native-export-imported.zip), [complete recursive comparison](../../../../evidence/v08/kanso-cold-106/roundtrip-comparison.json), [semantic and byte results](../../../../evidence/v08/kanso-cold-106/roundtrip-semantic-and-bytes.json), [blank destination](../../../../evidence/v08/kanso-cold-106/10-clean-runtime-before-import.png), [imported attachment screen](../../../../evidence/v08/kanso-cold-106/13-imported-child.png).

## Offline whole-browser restart

I used the native full-workspace offline download and waited for its settled four-note downloaded state. I then closed the entire browser, relaunched its persistent profile, set offline **before the first navigation**, and retrieved the notes through the app.

The image loaded at its real 720×420 size from the offline response and its complete response bytes matched the original PNG. The CSV downloaded natively while offline and its complete bytes matched the original file. A second whole-browser restart compared all four final titles and complete bodies against their final online baseline; every comparison was equal.

The first long-note comparison returned false because its baseline predated creation of the child link. The retained complete diff shows the additional authored child-link block. I preserved that false result, verified all 22 original paragraphs, then established and checked the complete final four-note baseline. This is recorded explicitly rather than replacing the original outcome.

Evidence: [settled offline download](../../../../evidence/v08/kanso-cold-106/offline-preparation-settled.txt), [initial raw result](../../../../evidence/v08/kanso-cold-106/offline-result.json), [complete baseline difference](../../../../evidence/v08/kanso-cold-106/offline-long-original-comparison.json), [final four-note comparison](../../../../evidence/v08/kanso-cold-106/offline-full-final-state.json), [actual offline attachments](../../../../evidence/v08/kanso-cold-106/12-offline-attachments.png).

## Preserved test failures and evidence discipline

The original title failure, all failed scale attempts and initial comparison failures remain in the evidence directory. The v1 inline-style scaling approach interfered with the editable DOM; the v2 stylesheet approach sampled an active font-size transition and produced invalid ratios. Those results are excluded from product-layout conclusions and remain in the full matrix. A native export after the inline-style attempt showed all four note titles and complete block content unchanged.

The final v3 instrument used the same dataset, viewports, exact 2x rule and native workflows. Its actual computed ratios are reported above. Some early menu/dialog captures preceded the end of opening animations; the report's deduction screenshots use settled visible captures. A native filter changed the accessible list name, causing an old-name locator timeout; inspection confirmed the expected two-note result.

No hash, checksum or fingerprint was added. Equality comparisons used actual complete strings, structured values or bytes.

## Cleanup and seal

All owned browsers were closed at **2026-12-06 20:01:32.526708 UTC**. Both owned runtimes were stopped. Browser profiles and both test data directories were deleted; the evidence, source exports and small review scripts remain.

The first strict bind check on 24206 returned EADDRINUSE after shutdown. A subsequent socket inspection showed no listening socket, connection attempts returned 111 (refused), and a reuse-address bind succeeded. The original check is retained in the cleanup record.

Root `df -P /` reports **76%**, below the 80% constraint. Retained evidence at cleanup was approximately **9.77 MB**. [Cleanup record](../../../../evidence/v08/kanso-cold-106/cleanup.json).

[Frozen machine-readable result](phase1-frozen.json) contains the complete score, thresholds, findings, measurement counts, import metadata and the Phase 1 freeze timestamp. No Phase 2 material was consulted.

## Final continuation review and freeze

Phase 1 was frozen at **2026-12-06T20:20:20.812285+00:00**. The same durable task resumed from its existing evidence. I re-read the original preregistration, the full evaluation, both title reproductions, and personally re-inspected 16 existing actual screenshots covering first use, desktop/mobile normal and true text 2x, attachments, navigation, menu and quick capture.

The final score remains **93/100** with the original five findings and all original failed observations retained. The actual-keyboard title counterpart is the closer match to ordinary human title entry and retained the complete title and body after reload. The immediate fill result remains recorded and retains its original 2-point authoring deduction. No saved-data-loss blocker is supported by these two observations.

The preregistered weights, thresholds, blocker definitions, viewports and scaling rule are unchanged. No new broad test run, source inspection, shipping-skill read, prior-review read or builder explanation entered this decision. The earlier report/result files remain as the pre-freeze draft record. The final canonical files are this document and [phase1-frozen.json](phase1-frozen.json). Reproduction instructions are in [reproduce.md](reproduce.md).

Both owned runtimes and browser profiles had already been removed in the recorded earlier cleanup. The remaining task-owned Python worker will be closed after this freeze; its final process and port state is recorded in [cleanup-final.json](../../../../evidence/v08/kanso-cold-106/cleanup-final.json). Phase 2 awaits a separate authorization.
