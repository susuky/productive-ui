# Kanso independent cold review — Phase 1

**Decision: I would adopt Kanso for this daily research and writing workflow. Weighted result: 8.89/10 (88.9/100). First impression: 8.3/10. World-class gate: not met.**

Kanso handled the work that would earn my trust: substantial multilingual notes, nested organization, ordinary middle-of-document edits, undo/redo, a clean native transfer, and a genuinely cold offline return. The result is a calm, capable working application. The remaining gap is in visual distinction and the finish of secondary flows, plus two concrete portability restrictions and one small enlarged-text layout defect.

Daily adoption assumes that I prepare the full-workspace offline download before disconnecting and make native ZIP backups while the runtime is reachable. The product explicitly declines native export when offline. I found no unresolved content-loss or unreachable-core-action blocker in the tested workflow.

This conclusion uses the rubric and gates written before the first product screen. The unrounded 8.89 result is below the registered 9.0 world-class threshold, and visual quality at 8.3 is below both the 9.0 visual gate and the 8.5 minimum dimension gate. Successful data transfer and offline restart do not change those scores.

## Scope and independence

The review ran on 2026-12-06 UTC through the assigned WebCodex ll1 task `1586cfac883d45b48238e1466bb08da0`, exact project `local/productive-ui`. It used the supplied integrated build at `.artifacts/kanso-evolution-113/dist-integrated-actual` with a neutral launcher, independent empty runtime data, and new browser profiles. Primary runtime/preview ports were 24236/24237; clean-import ports were 24238/24239.

Before opening the UI, I read the WebCodex task workflow skill, applicable workspace instructions, and the single authorized neutral launcher. I did not read the Productive UI Skill, application source or bundle, other reviews or build reports, galleries, competitors, task lists, or agent findings. Workspace metadata exposed unrelated file names, but their contents were not opened. Root messages supplied operational coordination only. The launcher selected the existing server and the supplied build with `seed:false`; it supplied no review guidance.

The original rubric and gates remain in [preregistration.md](preregistration.md). Full structured results, inputs, deductions, raw failures, evidence index and cleanup are sealed in [phase1-frozen.json](phase1-frozen.json). Native exports, full rendered text, screenshots, geometry, computed font records and operation logs are retained under `evidence/v08/kanso-cold-118`.

## Scores and every deduction

Scores are judgments of the observed experience against the registered “10 requires” descriptions. The deductions below account for every point below 10; they are not a count of software bugs.

| Dimension | Weight | Score | Deductions from 10 |
| --- | ---: | ---: | --- |
| Visual quality and first impression | 20% | **8.3** | −1.0: the quiet green system is coherent but has limited distinctive composition or character beyond the standard application shell. −0.7: secondary surfaces are less finished, especially the media form's browser-native English file picker, flat field stack and weak distinction between common and occasional inputs. |
| Navigation and comprehension | 15% | **8.8** | −0.7: default sidebar, list and tab widths repeatedly truncate long note and notebook names, so the full context often requires opening the note or changing the layout. −0.5: mobile bottom navigation changes visibility during editing; returning to workspace-level controls takes an extra reorientation step. The visible back/menu routes remain usable. |
| Writing and organization | 25% | **9.2** | −0.5: inserting an ordinary image interrupts writing with a large all-purpose media form containing URL, external search, upload, name, caption, width and alignment. −0.3: adding an explicit knowledge relation requires the note-actions menu and a separate relation panel; the result works, but the operation is less direct than creating and editing prose or child pages. |
| Data continuity and portability | 20% | **9.0** | −0.7: native workspace ZIP export is unavailable offline, including after a successful full-workspace cold offline return. −0.3: the customized display name does not transfer to a new profile through the workspace ZIP. |
| Responsive and inclusive usability | 15% | **9.0** | −1.0: at 390×480 with verified 2× text, “Markdown” in the settings tool grid extends outside its own button into the adjacent column. The settings panel scrolls and its core actions remain reachable. |
| Interaction finish | 5% | **9.2** | −0.8: image-import feedback reports a missing Tesseract/Traditional Chinese data dependency in server-installation terms, without an in-product completion path. This is a deduction for the presented recovery message; the image itself imports and renders. |
| **Weighted total** | **100%** | **8.89** | **88.9/100** |

The first-impression score was recorded as 8.3 before data creation and was not revised. The populated product retained the same visual score. My reaction was “professionally consistent and comfortable to work in,” with enough restraint to support long writing. The empty state has one clear invitation, navigation groups are understandable, and utility actions share a compact footer. The secondary forms do not carry the same level of visual finish as the main editor.

Evidence: [first impression](../../../../evidence/v08/kanso-cold-118/first-impression.json), [first screen](../../../../evidence/v08/kanso-cold-118/001-first-look.png), [populated desktop](../../../../evidence/v08/kanso-cold-118/023-1440-normal-top.png), [media form](../../../../evidence/v08/kanso-cold-118/013-image-action-state.png), [short-screen settings at 2×](../../../../evidence/v08/kanso-cold-118/052-short-settings-2x-bottom.png).

## A complete daily workload

I created a coherent research-and-writing scenario rather than testing isolated empty controls. The first notebook, **Fieldwork 2027 · 田野與旅行**, contains a Kyoto fieldwork plan and a child page for interview synthesis. The second, **Writing desk · 稿件與出版**, contains a long essay outline and an image note. The default Inbox remains present.

| Note | Original body characters | Final rendered text characters | Native structure |
| --- | ---: | ---: | --- |
| Kyoto field week 2027 — 京都田野調查、訪談與寫作安排 | 6,548 | 6,601 | Parent of the interview note; native child link added to its body |
| Interview synthesis — 段取り、repair knowledge、反例與下一輪問題 | 6,372 | 6,372 | Child page; tags research, 訪談, 京都2027 |
| Writing lab — essay outline, multilingual fragments, and publication checklist | 6,096 | 6,126 | Separate notebook; explicit relation to interview note; inline image |
| fieldwork-light-test | 0 | 0 | Native image note |

The prose mixes English, Traditional Chinese and Japanese, with additional Arabic/Hebrew fragments in the workload. Each long note contains meaningful beginning, middle and ending content. The fixture includes exact currency/date values, long names, punctuation and end markers. All source text is preserved in `.artifacts/kanso-cold-118/fixture-data.json`; the complete rendered baseline is in [ui-baseline-complete.json](../../../../evidence/v08/kanso-cold-118/ui-baseline-complete.json).

I created notebooks, notes, a child page, comma-separated tags, the explicit native relation, and attachments through the visible UI. The parent-child link and the explicit knowledge relation produced two native links. The workspace contains two logical attachment records pointing to the same independently created 640×320 PNG fixture; each original file is 5,661 bytes.

The standalone image note originated from my selection of the workspace-import input while intending to choose the media input. I retained that valid native note as part of the workload, then inserted the inline image through the observed image-specific input and media form. The mistake and its causal sequence are preserved in [attachment-input-causality.json](../../../../evidence/v08/kanso-cold-118/attachment-input-causality.json).

### Real editing and retrieval

In the middle of the third note, I clicked the paragraph headed “## 6. Midpoint edit target,” used an ordinary keyboard position, inserted “ — live revision / 實際鍵盤中段修訂,” performed Ctrl+Z, performed Ctrl+Shift+Z, saved with Ctrl+S and reloaded. Entire-string comparisons confirmed the original, edited, undone, redone and reloaded states; no comparison was limited to a marker or excerpt. [Middle-edit evidence](../../../../evidence/v08/kanso-cold-118/middle-edit-undo-redo.json)

At all four verified 2× text viewports, I again inserted a short middle revision with the real keyboard, undid it, saved and checked the entire text. Normal mobile cases also received live middle edits. The main editor remained usable with a 34px computed body font in the final 2× cases. [Verified 2× action results](../../../../evidence/v08/kanso-cold-118/verified-2x-results.json)

Search gave a clear empty result for a deliberately absent query. Searching “段取り” found the interview title and related parent-note content with context. At 390×480 and 2× text, Enter opened the intended result. Version history was reachable on the short phone viewport; I created a manual snapshot and later read it offline. The original transfer baseline held five versions; the later manual snapshot intentionally increased that count to six. [Search at 2×](../../../../evidence/v08/kanso-cold-118/042-short-search-2x.png), [manual version](../../../../evidence/v08/kanso-cold-118/038-short-version-created.png)

## Native transfer: the entire workspace comparison

I exported through **Settings → 匯出工作空間**, launched a separate empty runtime and profile, imported the native ZIP through the UI, reopened all four notes, read all their text, and exported again. The clean profile's empty state is recorded before import. No storage injection was used.

The native manifest contains one workspace, three notebooks, four notes, two links, seven aliases, five versions and two attachments. I recursively compared every manifest field and list position, including timestamps, IDs, titles, content strings, native relationships, settings and auxiliary exported structures. No field was excluded in advance.

The comparison found exactly four manifest differences:

| Field | Before | After |
| --- | --- | --- |
| `sourceOrigins[0]` | `http://127.0.0.1:24236` | `http://127.0.0.1:24238` |
| `exported_at` | `2026-12-06T22:51:23.826Z` | `2026-12-06T22:53:25.583Z` |
| First attachment's physical path | `98fdb454-a25a-408f-a2d6-7e36b028af88.png` | `20df9739-e62d-4038-8934-8842c70027a3.png` |
| Second attachment's physical path | `454fa9a4-e4ff-4820-ab7e-4b98fd76ee63.png` | `e89120bd-4be0-4d86-a7ee-5e533fe29648.png` |

All remaining manifest values and collection order were equal. Native note IDs, parent relationships, notebook IDs, link records, aliases, version metadata and stored timestamps survived. Attachment logical IDs, note IDs, names, MIME types, sizes, creation timestamps and extraction metadata were equal; only the two physical filenames changed.

The ZIP entry-name sequence differed because those physical filenames changed. I recorded that difference before mapping attachments by their preserved logical IDs. Both mapped attachment files were exactly equal byte-for-byte to both their original exported files and the independently created PNG. No checksum or fingerprint mechanism was introduced.

Four native document binary files and all five version binary files were exactly equal. Two image-free Markdown files were exactly equal. The other two Markdown files differed only in the rewritten image paths, with their block IDs retained. The manifest file differed by the four fields above.

All four restored UI titles and full body strings were exact matches. Three rendered HTML strings had transient empty-style or focus-decoration differences; those differences are recorded separately. Their full text and native document binaries were unchanged. This distinguishes actual document data from rendered editor state without discarding either observation.

The personalized display name, **Lin — Field Notes / 田野手記**, returned as **使用者** in the new profile. The native manifest's settings object was empty. This is the observed preference-transfer gap used in scoring.

Evidence: [baseline native ZIP](../../../../evidence/v08/kanso-cold-118/baseline-kanso-workspace.zip), [restored native ZIP](../../../../evidence/v08/kanso-cold-118/restored-kanso-workspace.zip), [all raw comparisons](../../../../evidence/v08/kanso-cold-118/native-transfer-comparison.json), [attachment and rendered differences](../../../../evidence/v08/kanso-cold-118/native-transfer-detail.json), [complete restored UI text](../../../../evidence/v08/kanso-cold-118/ui-restored-complete.json), [display-name comparison](../../../../evidence/v08/kanso-cold-118/profile-preference-transfer.json).

## Offline return after whole-process shutdown

I selected **完整工作區** in the native offline-download panel and downloaded the workspace. After creating the deliberate manual version and completing the responsive checks, I exported a final online ZIP and updated the full offline download.

The final online export differed from the original only in its export timestamp and the deliberate additional manual version. Existing note data, documents, relationships and attachment records remained unchanged after the editing and text-scaling tests. [Post-interaction differences](../../../../evidence/v08/kanso-cold-118/post-interaction-native-differences.json), [pre-cold native ZIP](../../../../evidence/v08/kanso-cold-118/pre-cold-workspace.zip)

I then closed the whole original browser context, terminated its runtime, and verified that its port was closed. I reopened the same browser profile with **offline=true at context creation**. Its initial page was `about:blank`; the first product navigation occurred while offline and while the runtime remained stopped. Kanso loaded successfully.

I reopened every note and compared every title and full body string again. All four matched the baseline. Both native images rendered at their original 640×320 dimensions. I fetched their observed native attachment URLs through the offline browser and compared all 5,661 bytes for each image with the original file; both matched. The note's version panel also showed the manual snapshot and earlier automatic versions.

A native workspace export attempted in this offline state produced no download. The UI explicitly displayed **目前離線** and **連線恢復後可重新匯出。**, with a retry action. This is an actual product restriction, retained as a continuity deduction and a daily-use condition.

Evidence: [cold-start prerequisites](../../../../evidence/v08/kanso-cold-118/cold-start-pre-navigation.json), [first offline navigation](../../../../evidence/v08/kanso-cold-118/056-cold-offline-first-navigation.png), [complete offline readback and bytes](../../../../evidence/v08/kanso-cold-118/cold-offline-full-readback.json), [offline image](../../../../evidence/v08/kanso-cold-118/057-cold-offline-image.png), [offline versions](../../../../evidence/v08/kanso-cold-118/cold-offline-version-history.json), [raw offline export outcome](../../../../evidence/v08/kanso-cold-118/cold-offline-native-export.json).

## Responsive and genuine enlarged-text operation

I tested 1440×960, 390×844, 320×568 and 390×480 at normal text and genuine 2× text. I inspected actual screenshots at the beginning, middle, numeric/date section and end of the long note, then performed real keyboard actions. Full title values and complete text were also compared.

For the final method, the root stayed at 16px and zoom stayed at 1. Before changes, I recorded every non-root element's own computed font size and line height. A stylesheet then assigned each element twice its own font size and twice its own finite line height. Native normal/auto/unknown line heights were recorded separately. All baselines were collected before applying changes, avoiding inherited multiplication. The final method did not mutate editor element style attributes.

| Viewport | Elements matched after scaling | Font errors | Finite line-height errors | Normal/other non-finite line heights | Actual middle edit and exact undo |
| --- | ---: | ---: | ---: | ---: | --- |
| 1440×960 | 1,217 / 1,217 | 0 | 0 | 279 | Pass |
| 390×844 | 1,241 / 1,241 | 0 | 0 | 274 | Pass |
| 320×568 | 1,241 / 1,241 | 0 | 0 | 274 | Pass |
| 390×480 | 1,241 / 1,241 | 0 | 0 | 274 | Pass |

The long 320px title was initially collapsed. I clicked **展開完整標題** and scrolled through the complete title into the beginning of the note. All title text remained reachable. Currency values including ¥18,400 + ¥7,600 = ¥26,000 and the full 2027-04-12 to 2027-04-16 date range were readable through deliberate scrolling. No document-level horizontal overflow blocked the tested core flow. The short settings dialog scrolled to its tool actions, and its offline-download action was successfully reached and clicked at 2×.

The retained layout defect is local: the unbroken “Markdown” label extends past the left tool button into the next column at 390×480 and 2×. It reduces separation between actions. The adjacent controls and dialog scroll still work.

### Preserved method correction

An early inline sizing attempt produced overlapping desktop list-card text in screenshot 027. It also encountered transient font readings, detached editor nodes and one parsing error. I retained those records and switched to the independently measured stylesheet method.

I reopened the same desktop list with the final method. Its cards grew vertically and did not overlap in screenshot 061. The first candidate is therefore **not a final product defect and receives no deduction**. The source-blind review does not assign an internal implementation cause to the difference between methods.

The final settings overflow came from the verified stylesheet method and remains in the findings. The normal settings screenshot 050 caught an opening transition; it is not used as evidence of a persistent transparency defect.

Evidence: [final computed/action results](../../../../evidence/v08/kanso-cold-118/verified-2x-results.json), [320px expanded title start](../../../../evidence/v08/kanso-cold-118/054-320-expanded-title-start.png), [title ending and note beginning](../../../../evidence/v08/kanso-cold-118/055-320-expanded-title-end.png), [full values](../../../../evidence/v08/kanso-cold-118/verified-320-2x-values.png), [settings overflow](../../../../evidence/v08/kanso-cold-118/052-short-settings-2x-bottom.png), [final desktop list](../../../../evidence/v08/kanso-cold-118/061-desktop-list-verified2x.png), [method correction](../../../../evidence/v08/kanso-cold-118/text-method-correction.json). Complete per-element records are the `*-computed-text.json` files.

## Raw failures and causal classification

Original failures remain in `actions.jsonl`, `raw-failures.jsonl` and the specific result files. The following classifications determine scoring:

| Observation | Actual cause established in this session | Scoring treatment |
| --- | --- | --- |
| First driver launch rejected | Global managed-process slot limit; no process started. Root later freed a slot. | Operational, no product deduction |
| Multiline keyboard insertion initially produced only the first 21-character paragraph | The chosen automated insertion method; native clipboard paste retained the complete 6,548-character note | Reviewer input method, no product deduction |
| Standalone image note created while aiming for inline insertion | I selected the workspace-import input rather than the observed image-specific input | Reviewer selection, no product deduction; valid note retained |
| Waiting for a file chooser timed out | Image toolbar opened a media form; its visible upload input was then used successfully | Reviewer event assumption, no product deduction |
| Two dialog locator waits timed out | Relations and version history were complementary panels | Reviewer locator assumption, no product deduction |
| Restored child note initially unreachable to the chosen exact locator | Parent tree was collapsed; expanding its visible control exposed the note | Reviewer navigation assumption, no product deduction |
| Close-result action timed out | Result toast had already dismissed | Reviewer timing, no product deduction |
| Mobile footer “筆記總覽” locator timed out while editing | Footer was hidden in that editing state; visible menu/back navigation gave a working route | No task-failure deduction; small orientation cost reflected in navigation |
| Early inline 2× parsing error and list overlap | Detached/transitioning measurements and method-dependent layout; final stylesheet measurements and list reproduction succeeded | Superseded test method, no final overlap deduction |
| First export download was not captured by a listener | Listener timing; a subsequent native export was captured | Reviewer capture timing, no product deduction |
| One dependent execution followed an initially queued file write | The queued write completed before the script executed; script ran successfully | Operational sequencing record, no product deduction |
| One image-view request used an incorrect evidence filename | Correct file was `057-cold-offline-image.png` and was subsequently viewed | Reviewer evidence-path error, no product deduction |
| First freeze assembly could not open a referenced JSON file | The recording helper used the supplied name literally; the cleanup and method-correction files were renamed to their intended .json paths | Reviewer artifact assembly, no product deduction |
| Offline workspace export produced no download | UI explicitly requires restored connectivity | Retained product restriction |
| OCR extraction unavailable | UI reported missing runtime dependency; image import itself succeeded | Feedback-copy deduction, capability outcome recorded |

No first failure was overwritten by a later passing result. The report distinguishes the actual workload outcome, the method correction and the scored shortcomings.

## Cleanup and handoff

The primary and clean-import runtimes and all owned browser contexts were closed. Ports 24236–24239 were confirmed closed. Only the four review-owned disposable directories were removed: `profile-primary`, `profile-restore`, `runtime-primary` and `runtime-restore`, together approximately 99.8 MB of logical file bytes.

Disk usage remained **76%**, below the required 80% ceiling; final `df -h /` reported approximately 846 GiB available. Test scripts, the original fixture, native ZIP exports, complete comparisons, raw failures, screenshots and reports remain. No Git operation, product source modification, existing database access, dependency installation, or new checksum/fingerprint mechanism was performed. Other services were not stopped.

[Cleanup record](../../../../evidence/v08/kanso-cold-118/cleanup.json) and [managed-process closure](../../../../evidence/v08/kanso-cold-118/managed-process-closed.json) document the final state. Phase 1 is sealed before any Phase 2 material is read.
