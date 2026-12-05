# Phase 1 — independent cold review

**Reviewer:** ordinary-cold-26  
**Product revision supplied for this review:** `bda7cca7dc427d53319c88ffba1f9c26edbda663`  
**Runtime:** shared server `http://127.0.0.1:5840`  
**Observation window:** 2026-12-05, approximately 21:18–21:56 UTC  
**Decision:** Phase 1 sealed before implementation, design-skill or other-review inspection.

## Decision

I would adopt all four products for their tested ordinary local workflows. **回甘 and 土間 meet my preregistered world-class threshold. 借光 and Stillwork do not.** The strongest result across the four is data ownership: actual native downloads reopened through the products' own import interfaces in new, empty browser profiles, preserving long multilingual content and record relationships.

| Product | First impression /20 | Daily work /30 | Data /25 | Access /15 | Long-term quality /10 | Total /100 | Daily adoption | World class |
|---|---:|---:|---:|---:|---:|---:|---|---|
| 回甘 — coffee journal | 18 | 28 | 25 | 14 | 8 | **93** | **Yes** | **Yes** |
| 土間 — pottery register | 18 | 29 | 25 | 14 | 8 | **94** | **Yes** | **Yes** |
| 借光 — gear lending | 17 | 27 | 25 | 14 | 7 | **90** | **Yes** | **No** |
| Stillwork — homepage and Workspace | 17 | 26 | 25 | 13 | 7 | **88** | **Yes** | **No** |

The visual first impression clears my 18/20 world-class gate for 回甘 and 土間. Their daily workflows also support the overall result. Gear reaches 90 overall but misses the visual gate. Stillwork misses the overall, visual, daily-work and access gates. These decisions follow the same thresholds registered before opening the products.

[Preregistered rubric](preregistered-rubric.md) · [Machine-readable scores](scores.json) · [Exact public manifest](../../../../evidence/v08/ordinary-cold-26/public-manifest.json)

## Scope, independence and method

I created my own WebCodex task, original input corpus and eight isolated browser profiles. The execution skill `c4/webcodex-tasks` was used to operate the remote runtime. No product implementation, design skill, other reviewer result, old report or arena content was read. All app data was created through rendered controls. Storage reads were used only to compare saved results; storage was never seeded or modified.

The four assigned entry routes were:

| Product | Route |
|---|---|
| Coffee | `/studies/current-input/new-product/refinement-14/app/` |
| Pottery | `/studies/plain-brief-pottery/refinement-10/app/` |
| Gear | `/studies/plain-brief-gear/refinement-10/app/` |
| Stillwork | `/studies/stillwork/refinement-28/` |

All four routes loaded. I reached Stillwork's Workspace by clicking its homepage entry. It opened `/studies/stillwork/refinement-28/demo/?scene=inbox&mode=after`.

The parent initially described project, task and calendar entities for Stillwork. Its actual Workspace presents Inbox, Documents and Analytics. The parent corrected the scope to those surfaces. I preserved the initial corpus and rubric and added a [scope correction record](../../../../evidence/v08/ordinary-cold-26/scope-correction.json). The planned project/task/event text became a complete conversation body. The actual offered time operation tested was Analytics' seven-day range. There is no claim that calendar entities were created.

Daily adoption required at least 80/100, at least 24/30 for daily work, and no reproducible data loss or recurring principal-workflow blocker. World class required at least 90 overall, 18/20 visual, 27/30 daily, 24/25 data and 14/15 access, with no major core defect. Categories and gates were saved at 21:18 UTC before product inspection.

The [original inputs](../../../../evidence/v08/ordinary-cold-26/preregistered-inputs.json) contain complete Traditional Chinese, English, Japanese and French-accented text, multiple paragraphs, punctuation, dates and realistic instructions. Inputs were kept intact throughout failed attempts. The final [entered-input comparison](../../../../evidence/v08/ordinary-cold-26/entered-input-field-comparison.json) states exactly which planning values had dedicated controls, which were mapped to offered choices, and which were not entered.

## 回甘: 93/100 — daily Yes, world class Yes

### Why I would use it

The first desktop view makes a useful journal immediately legible: searchable tasting list on the left, selected cup on the right, and a single strong “記一杯” action. The warm paper surface, restrained dark green, readable Chinese serif hierarchy and small brewing illustration feel specific to tasting. On the phone, list and detail become separate views with a clear return path. The interface gives the coffee, tasting note and brewing recipe the strongest attention.

I created **瓜地馬拉・雨後書房 — Antigua / café de otoño ☕**, entered the origin and roaster, selected 水洗 and V60 手沖, and saved date, rating, dose, water, temperature, duration, grind, recipe and the entire 331-character tasting note. I marked it worth drinking again, archived it, undid the archive, returned to the phone list, searched the exact full name, reopened it by touch and reached the save control by keyboard.

The score reflects a strong, finished ordinary journal. The 28/30 task score and 8/10 long-term score account for the reading cost of expansive titles and long tasting prose: detail works well, while reviewing a long entry requires appreciable vertical scrolling. The long title remains intact and the full note remains readable. No core product defect was reproduced.

[First desktop](../../../../evidence/v08/ordinary-cold-26/coffee-first-desktop.png) · [First phone](../../../../evidence/v08/ordinary-cold-26/coffee-first-phone.png) · [Own saved entry](../../../../evidence/v08/ordinary-cold-26/coffee-after-create.png) · [Exact phone search](../../../../evidence/v08/ordinary-cold-26/coffee-exact-search-phone.png) · [Short 2× editor end](../../../../evidence/v08/ordinary-cold-26/coffee-short2x-text-end.png)

### Data and access

The native backup contains seven notes: my original entry plus the six initial examples. My note retained ID `cup-1796505921239-vf8je`, favorite state, restored unarchived state and all values. All **163 complete-data comparison rows** matched after native import. Sixteen explicitly entered/action-derived fields matched across saved, cold, native-file, imported and imported-cold stages.

The initial planning corpus included variety and roast date; no dedicated controls were offered for those two values, so they were not entered. The selected native method and process labels are documented equivalents. Those distinctions are explicit in the input comparison.

At 390×420 with true 2× text, the caret reached all 331 characters. Two Tab presses reached save, whose center was hit-testable inside the viewport.

## 土間: 94/100 — daily Yes, world class Yes

### Why I would use it

This is the clearest operational product of the four. Course dates, class capacity, the enrolled list and the waitlist occupy stable places. The main action belongs to the selected class. On desktop, the compact class index and directly editable register support real front-desk work; the phone preserves the same mental model.

I created **土與潮汐｜手捏茶碗工作坊 / Tides in clay**, dated 19 December, 14:30–17:00, with capacity two and the complete class note. I registered 林若青 / Rowan and Léa Martin 陳 with their full original notes and contact numbers. I then added みどり 王 to the waitlist, cancelled Rowan's enrolment and manually promoted みどり into the available place. The resulting class correctly showed two enrolled people and one cancelled record. Cancellation offered undo, and the data retained both the cancelled state and its previous status.

Phone touch actions handled waitlisting, cancellation and promotion. Keyboard entry submitted the two original registrations. This is sufficient for the stated daily requirement: opening classes, handling enrolled and waiting students, registering, cancelling and working on a phone.

The 29/30 task score reflects particularly low friction. The remaining visual and long-term points concern the space taken by a long class title and lengthy notes at very large text sizes; normal desktop density is excellent. No core product defect was reproduced.

[First desktop](../../../../evidence/v08/ordinary-cold-26/pottery-first-desktop.png) · [First phone](../../../../evidence/v08/ordinary-cold-26/pottery-first-phone.png) · [Waitlist](../../../../evidence/v08/ordinary-cold-26/pottery-waitlist-added-phone.png) · [Promoted student](../../../../evidence/v08/ordinary-cold-26/pottery-promoted-phone.png) · [Long class editor, 2×](../../../../evidence/v08/ordinary-cold-26/pottery-long-editor-390x420-2x.png)

### Data and access

The backup contains seven classes and 25 people including the original examples. My class ID is `cmxax8oii0`. All three student IDs and their class relationship survived import and both cold starts.

Of **220 complete-data comparison rows**, 219 were identical; the only difference was the top-level `updatedAt`, which changed from `2026-12-05T21:28:23.461Z` to `2026-12-05T21:38:31.329Z` on import. That describes the import write. Every class/student content field, ID, enrolment status and relationship matched exactly, earning full data credit.

The original teacher and location planning values had no dedicated controls and were not entered. Each student's complete email was appended to that student's original note, with a newline; all three complete resulting notes survived. The short 2× keyboard probe reached the end of Léa's 79-character note and reached submit in two Tabs.

## 借光: 90/100 — daily Yes, world class No

### Why I would use it

The empty state leads directly into lending, and the three main sections — borrowed, gear and history — are understandable. I created **Sony α7 IV ＋ 35 mm｜訪談 A 組**, lent it to **沈以安 / I-an Shen**, and entered a complete 367-character loan note covering purpose, accessories, equipment condition, return arrangements and a final multilingual checklist.

I recorded the return, opened the returned history detail and verified the final paragraph. I then lent the same item again with the same complete note and a due date of 8 December. The first loan remained returned and the second remained active. The two loan records referenced the same single gear ID.

The product is usable and reliable for this job. Its visual score is 17: the large empty desktop composition gives one small form a disproportionately large canvas, and the later history summary is less precise than the record model beneath it. These details keep the experience below the visual and long-term standard I set for world class.

[First desktop](../../../../evidence/v08/ordinary-cold-26/gear-first-desktop.png) · [Returned full note](../../../../evidence/v08/ordinary-cold-26/gear-returned-full-note.png) · [Second loan](../../../../evidence/v08/ordinary-cold-26/gear-second-loan-saved.png) · [History summary](../../../../evidence/v08/ordinary-cold-26/gear-backup-menu.png)

### Reproducible issue G-01 — ambiguous equipment count, minor

1. Create one gear item.
2. Lend it, record its return, then lend the same item again.
3. Open history.
4. Observe **“2 件器材 · 2 筆借用”**.

The native backup contains one gear record and two loan records. The native import preview correctly reports one gear item and two loans. The history label therefore counts equipment appearances across loans while presenting them as an unqualified equipment count. “2 件次” or an explicit unique-item count would make the summary precise. This affects quick operational interpretation; borrowing, return and stored relationships remained correct.

[History text](../../../../evidence/v08/ordinary-cold-26/gear-backup-menu.json) · [Import preview](../../../../evidence/v08/ordinary-cold-26/gear-native-import-result.png) · [Native backup](../../../../evidence/v08/ordinary-cold-26/gear-native-jieguang-backup-2026-12-06.json)

### Data and access

All **26 complete-data comparison rows** matched after import. Both loan notes remained complete. The gear ID `gear-mxax5k9f-gkc9r` is shared by returned loan `loan-mxax8oje-fal8p` and active loan `loan-mxaxesjl-smr2s`. The first borrowed date was explicitly entered as 5 December; the return and second-loan dates used the native 6 December default, recorded in the evidence.

At short 2× text, the caret reached character 367 and save was reachable in two Tabs. The modal preserves a usable scrolling content region between its header and footer.

## Stillwork: 88/100 — daily Yes, world class No

### Why I would use it

The homepage provides an accessible route into Workspace. Inbox, Documents and Analytics are easy to distinguish once inside. I created a conversation with the complete original project/task/event narrative, added the entire original reply with Control+Enter, created a titled 508-character document, saved it and used Preview. Analytics correctly showed one conversation, one reply, one document and three saved changes. I switched its period from 14 days to seven days.

The document editor performs well at small widths: opening a document from its list reveals the actual editor, the full text remains present, and the top save action stays reachable. Touch navigation back to the list and reopening the same document succeeded.

The visual hierarchy of the working surface is competent, but the empty Inbox devotes its large reader column to “No conversation selected,” while the short-screen conversation view allocates too much height to persistent chrome and the reply composer. Together with stale relative timestamps, this makes the workspace less polished for sustained use than its strong data behavior suggests.

[Workspace first view](../../../../evidence/v08/ordinary-cold-26/stillwork-workspace-first.png) · [Saved conversation](../../../../evidence/v08/ordinary-cold-26/stillwork-conversation-saved.png) · [Saved document](../../../../evidence/v08/ordinary-cold-26/stillwork-document-saved.png) · [Analytics](../../../../evidence/v08/ordinary-cold-26/stillwork-analytics.png)

### Reproducible issue S-01 — stale relative time, minor

1. Create and save a conversation and a document.
2. Allow 25 minutes to pass during normal work.
3. Close the browser, reopen, and inspect the list labels.

At **21:54:45 UTC**, the conversation still said **“Now”**, 26.95 minutes after its activity timestamp. The document still said **“Edited just now”**, 25.15 minutes after its document activity timestamp. The labels survived native import and cold reopen in this state. Accurate activity timestamps are present in the saved data, so the concern is the visible age cue that a user relies on when scanning recent work.

[Timestamp evidence with observed time and activity values](../../../../evidence/v08/ordinary-cold-26/stillwork-relative-time-evidence.json) · [Document screenshot](../../../../evidence/v08/ordinary-cold-26/stillwork-relative-time-document.png) · [Conversation screenshot](../../../../evidence/v08/ordinary-cold-26/stillwork-relative-time-conversation.png)

### Reproducible issue S-02 — short large-text reader, minor usability issue

1. Open the saved long conversation.
2. Use viewport 390×420.
3. Apply the recorded exact 2× text method to every HTMLElement.
4. Inspect and scroll the conversation.

The rendered conversation reader is **84.5 px high** with **3,312 px** of scroll content. The page bar uses 66.5 px, the thread header 93 px and the reply form 174 px. The reader remains scrollable, but only a small slice of long content is available at a time. This is the main reason for 13/15 access and 26/30 daily work.

[Measured rectangles](../../../../evidence/v08/ordinary-cold-26/stillwork-short2x-reader-measured.json) · [Screenshot](../../../../evidence/v08/ordinary-cold-26/stillwork-short2x-reader-measured.png)

### Data and access

All **39 complete-data comparison rows** matched after native import. Conversation ID 1 retained its full reply; document ID 1 retained its title and complete text; note order, selected note and the three activity references remained intact.

The genuine open document editor was tested at all five viewports and both text sizes. At 390×420 with 2× text, the caret reached character 508, and five Tabs reached the visible save button. Its center was hit-testable. The initial phone document probe had remained on the list; that attempt is retained and explicitly corrected in the evidence.

[Corrected open editor matrix example](../../../../evidence/v08/ordinary-cold-26/stillwork-import-open-document-390x420-2x.png) · [Corrected keyboard result](../../../../evidence/v08/ordinary-cold-26/stillwork-short2x-document-open-keyboard.json) · [Touch navigation](../../../../evidence/v08/ordinary-cold-26/stillwork-touch-navigation.json)

## Full save, cold reopen and native round trip

I closed each original persistent browser context and relaunched it from its own disk profile. I then downloaded the native backup through each product's UI, created a genuinely new profile, verified empty cookies/origins before first navigation, and imported the actual downloaded file through the native file chooser and confirmation. Finally, I closed and relaunched all four imported profiles.

| Product | Complete comparison rows | Original cold reopen | Native import | Imported cold reopen |
|---|---:|---|---|---|
| Coffee | 163 | 163 exact | 163 exact | 163 exact |
| Pottery | 220 | 220 exact | 219 exact; global updatedAt refreshed | 220 exact |
| Gear | 26 | 26 exact | 26 exact | 26 exact |
| Stillwork | 39 | 39 exact | 39 exact | 39 exact |
| **Total** | **448** | **448 exact** | **447 exact + 1 import timestamp** | **448 exact** |

The complete comparisons include all stored leaf fields, array membership/order and records from the initial examples as well as my own entries. ID-bearing arrays were compared by ID, with order checked separately. The additional input mapping contains **52 explicit input/action-derived fields × five stages = 260 exact comparisons**. The ID/relationship comparison is exact at every stage for all four products.

- [Empty-profile proof](../../../../evidence/v08/ordinary-cold-26/fresh-import-context-proof.json)
- [Original cold comparison](../../../../evidence/v08/ordinary-cold-26/complete-cold-field-comparison.json)
- [Full native comparison, including all values](../../../../evidence/v08/ordinary-cold-26/complete-native-field-comparison.json)
- [Input-to-actual full values](../../../../evidence/v08/ordinary-cold-26/entered-input-field-comparison.json)
- [Complete IDs and relationships](../../../../evidence/v08/ordinary-cold-26/complete-id-relationship-comparison.json)
- [Imported cold reopen](../../../../evidence/v08/ordinary-cold-26/import-cold-reopen-result.json)
- [Actual download event log](../../../../evidence/v08/ordinary-cold-26/native-downloads.jsonl)

Actual unmodified native files are included:

| Product | Native download |
|---|---|
| Coffee | [aftertaste backup](../../../../evidence/v08/ordinary-cold-26/coffee-native-aftertaste-2026-12-06.json) |
| Pottery | [土間 course backup](../../../../evidence/v08/ordinary-cold-26/pottery-native-土間-課程資料-2026-12-06.json) |
| Gear | [jieguang backup](../../../../evidence/v08/ordinary-cold-26/gear-native-jieguang-backup-2026-12-06.json) |
| Stillwork | [workspace backup](../../../../evidence/v08/ordinary-cold-26/stillwork-native-stillwork-workspace-2026-12-05.json) |

## Viewports, true 2× text, keyboard and touch

The five fixed viewports were **1440×900, 1024×768, 390×844, 320×568 and 390×420**, each at normal text and true 2× text. The evidence contains **140 matrix captures**, comprising 70 normal and 70 double-text states, with matching raw screenshot and JSON measurements.

For each double-text state I snapshotted every existing HTMLElement, including HTML, from its original computed font size and numeric line height before applying any change. A temporary stylesheet set each element to exactly twice those values. Native appearance and contenteditable attributes were preserved. Fonts and finite native transitions/animations were allowed to settle. The results retain every original/expected/actual value plus added, disconnected and mismatch lists.

Across the 70 double-text matrix states, there are **13,890 element snapshots**. Font-size error is **0 px**. The largest numeric line-height serialization difference is **0.0002 px**. There are **zero disconnected elements, zero reported mismatches and zero native-appearance changes**. Added elements are the review's temporary STYLE element.

No matrix state produced horizontal document overflow. The only flagged off-edge element is the homepage's empty one-pixel `copy-status` paragraph at x = −1; it does not expand document width. Six early Stillwork mobile “long-document” captures show the document list and are explicitly excluded as open-editor evidence. The separate `stillwork-import-open-document-*` set supplies all ten genuine open-editor cases.

| Product | Short 2× caret reaches full input | Tabs from text end to save | Save center hit-test |
|---|---:|---:|---|
| Coffee | 331/331 | 2 | Yes |
| Pottery student note | 79/79 | 2 | Yes |
| Gear loan note | 367/367 | 2 | Yes |
| Stillwork document, corrected open state | 508/508 | 5 | Yes |

Touch work covered reopening/editing the coffee entry, pottery waitlisting/cancellation/promotion, gear return and detail review, and Stillwork document list/detail navigation. These were actual pointer/touch actions in my own browser contexts.

[Matrix summary and every measured state](../../../../evidence/v08/ordinary-cold-26/viewport-text-scale-summary.json) · [Touch log](../../../../evidence/v08/ordinary-cold-26/touch-actions.jsonl)

## Retained failed attempts and corrections

The raw [command log](../../../../evidence/v08/ordinary-cold-26/command-events.jsonl) preserves the unsuccessful attempts. Inputs were never shortened to obtain a pass.

| Attempt | Observed result | Resolution and classification |
|---|---|---|
| Remote command with absolute cwd | Execution service rejected the path | Omitted cwd and used its actual workspace. Runtime setup issue. |
| Oversized stdin command | Service validation rejected command length | Wrote my helper file, then invoked it. Runtime setup issue. |
| Coffee search from mobile detail | Search control was hidden and automation timed out | Used native “筆記” back action, then the same full-name query. Navigation-state error in the probe. |
| First native-export helper | Unhandled download-wait timeout terminated my Node driver | Actual coffee download had already succeeded. The next pottery action targeted button role, while the rendered item has menuitem role. Relaunched my driver, preserved the existing profiles and used the observed native menu item. |
| Second pottery export selector | Button-role lookup timed out | Exact visible menu text succeeded. All actual native files were retained. |
| First short-text Stillwork document probe | It measured the document list; save was not reached | Preserved the failed result, opened the saved document through its native list row, repeated with identical full input, and captured the genuine editor at all five sizes. |

The export attribution correction is explicit in [failure](../../../../evidence/v08/ordinary-cold-26/download-attempt-1-failure.json), [correction](../../../../evidence/v08/ordinary-cold-26/download-attempt-1-attribution-correction.json) and [resolved cause](../../../../evidence/v08/ordinary-cold-26/download-attempt-1-resolved.json). The Stillwork probe correction is recorded [separately](../../../../evidence/v08/ordinary-cold-26/stillwork-probe-state-correction.json). These are harness/navigation failures, and they were not scored as product defects.

## Handoff

All owned browser contexts were closed and the driver exited successfully at 21:56 UTC. No product files were modified, no shared server was managed, and no commit was made. Phase 1 findings and scores are frozen in [seal.json](seal.json). Phase 2 begins only after the parent supplies the fixed shipping revision.
