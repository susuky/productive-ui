# Ordinary-cold-136 — frozen Phase 1 review

**Decision:** all three applications pass the preregistered daily-use test. Stillwork and the bookshop fail the world-class gate because of recurring layout friction. The photography application passes that gate with one minor typographic deduction.

This is the first and frozen Phase 1 score. Criteria and thresholds remain exactly as preregistered before first navigation. The review used the supplied frozen URLs, the operational connector instructions, and the repository's applicable AGENTS.md. It did not inspect product source, other reviews, competitors, scores, reviewer drivers, or the Productive UI skill. No product files or git state were changed. All workload data is fictional and was authored through native visible controls.

## 1. Fixed rubric and result

| Category | Weight | Stillwork | Bookshop | Photography |
|---|---:|---:|---:|---:|
| Task completion and discoverability | 22 | 22 | 22 | 22 |
| Data fidelity and continuity | 20 | 20 | 20 | 20 |
| Responsive access and interaction | 18 | 18 | 15 | 18 |
| Hierarchy, density and comprehension | 15 | 10 | 11 | 15 |
| Aesthetics and art direction | 15 | 15 | 15 | 14.5 |
| Recovery and feedback | 10 | 10 | 10 | 10 |
| **Total** | **100** | **95** | **93** | **99.5** |
| **Daily use** | >=78 and no unrecovered loss or blocked primary workflow | **Pass** | **Pass** | **Pass** |
| **World-class** | >=93, every category >=80%, no material recurring friction, required scenarios exercised | **Fail** | **Fail** | **Pass** |

The gate is deliberately noncompensatory: Stillwork's density score is 10/15 and the bookshop's is 11/15, below the required 12/15 category floor. Their high data and workflow scores do not remove the visible recurring layout cost. No extra point deductions are hidden in the prose. Four findings account for every deduction.

[Original preregistration](preregistration.md) remains unchanged. Major deductions were preregistered at 4–8 points, moderate friction at 2–4, and small friction at 0.5–1.

## 2. Complete deduction ledger

### S1 — Stillwork reserves a large blank lower region beside the outline: -5 density

At 1440×960, the editor workspace is 895px tall. The actual editor panel is only 628px tall; its scrolling document-content region is 575px high despite a 1422px scroll height. The lower right 267px is blank while the left column's outline occupies that row. Long document content must scroll inside the upper region while usable writing space remains empty below it.

This recurred with the original long document and after a cold offline edit. It directly affects the ordinary daily task of reading and revising a long document. The document remains editable and all text survives; the lost working area earns a substantial density deduction. No second deduction is charged to responsive access or aesthetics for this same geometry.

Evidence: [settled desktop screenshot](../../../../evidence/v08/ordinary-cold-136/still-editor-density-settled.png), [measured geometry](../../../../evidence/v08/ordinary-cold-136/still-editor-geometry.json), and the valid Stillwork viewport matrix.

### B1 — The long book title creates a disproportionately tall result card: -4 density

A realistic bilingual title of a locally added book expands the cover to 637.23px high at desktop width. The complete card is 926.81px high and only 279px wide. The cover starts at y385.83; the details begin at y1023.06 and the card ends at y1312.64, placing price and reservation action below the initial 960px viewport. The search has one result and leaves most of the page's width unused.

The full title is preserved, but repeating it in the cover and details makes a narrow catalog result much taller than its operational purpose requires. The cost appears in an ordinary discover-and-reserve workflow, not an artificial one-character test.

Evidence: [settled long-title result](../../../../evidence/v08/ordinary-cold-136/book-long-title-cold-settled.png), [full card text and geometry](../../../../evidence/v08/ordinary-cold-136/book-long-title-geometry.json), and the original book in the native data file.

### B2 — The staff add-book action collapses into a vertical strip at 200% text: -3 responsive access

At 390×480 with real text enlargement, the management introduction and add-book button keep sharing a constrained row. The button displays 新／增／書／目 on separate lines and becomes about 214px tall. The introduction occupies several lines next to it; little of the actual book list remains visible.

The button is still operable, and the newly mounted editor accepts a full book and saves correctly. The deduction is for the repeated navigation and scanning cost at the required enlarged-text size. It is charged once to responsive interaction.

Evidence: [staff management after save at 200%](../../../../evidence/v08/ordinary-cold-136/book-staff-saved-text200.png), [new editor at 200%](../../../../evidence/v08/ordinary-cold-136/book-new-editor-text200.png), and font measurements for both newly mounted and rerendered controls.

### P1 — Photography footer links break awkwardly at the narrow enlarged-text size: -0.5 aesthetics

At 320×568 and true 200% text, the footer keeps three parallel links in narrow columns. 素材來源 breaks after 素材來, while the adjacent labels break at different places. The links remain readable, reachable, and distinct; the typographic rhythm is visibly rougher than the otherwise disciplined page.

Evidence: [settled footer at 200%](../../../../evidence/v08/ordinary-cold-136/photo-footer-settled-320-text200.png).

## 3. Original workloads and actual operations

### Stillwork — Estuary Listening Library

The team coordinates an oral-history exhibition, ferry recordings, translation, consent, and accessible reception. The native original contains two conversations, two saved replies, a retained reply draft, two documents, a conversation-to-document relationship, explicit note order, selected note, and activity history.

- Rowan Wen / 溫若棠 wrote the bilingual access-and-consent conversation. Its body is 939 characters and its retained reply draft is 218 characters.
- Mira Solano / 林明蘭 wrote a 658-character translation-review conversation. Each conversation received a substantive saved reply.
- The winter listening-room document includes English and Traditional Chinese paragraphs, headings, operational decisions, and links. A meaningful sentence was inserted into the middle; native Undo edit and Redo edit restored the exact before/after values.
- The bilingual names-and-tides glossary contains 576 characters and was linked to Mira's conversation through Conversation actions → Link document.
- Native archive followed by Undo restored a conversation. A no-result search returned an understandable empty state.
- Save, task switching, and reload retained the long document and the unsent reply draft.

The deep green navigation, warm paper surfaces, rust selection, and serif writing area form a coherent work environment. Primary actions remain compact. Long values can be read in the full editor, and the mobile view concentrates on the active document. S1 is the material weakness: the desktop grid does not allocate its full available height to the active writing task.

Original evidence: [workspace](../../../../evidence/v08/ordinary-cold-136/still-original-workspace.json), [long document](../../../../evidence/v08/ordinary-cold-136/still-doc-long-desktop.png), [conversation and draft](../../../../evidence/v08/ordinary-cold-136/still-conversation-long-draft.png).

### Bookshop — Lantern Steps / 河岸慢讀

The customer first inspected and reserved two existing books for a bilingual intergenerational reading circle. The reservation included a full fictional name, example.test contact, pickup date, long bilingual instructions, accessibility details, and a link.

An empty required submission focused the customer-name field. The customer performed a meaningful middle insertion in the notes, native keyboard Undo and Redo, and reload; the complete draft survived. The first receipt was downloaded before any staff correction and retained in full.

Staff work then added two original books:

1. 潮間帶的慢讀者：從渡船碼頭、舊市場到一間街角書店的十二封信 / Readers between the Tides — letters from a changing neighbourhood, by 林明蘭 Mira Solano and 溫若棠 Rowan Wen; 地方文學; NT$680.
2. 夜航者的餐桌 / A Table for the Night Ferry — 食物、離別與重逢的短篇集, by 江芷岑 / Zhi-Cen Jiang; 文學; NT$460.

Both have substantial original descriptions, availability, category, price, notes, and chosen cover treatment. The native model exposes available/paused/unlisted status; the review used those controls.

Staff marked YB-0001 as picked up, used the native recovery action, then revised pickup date and notes. A middle insertion had initially split a Chinese word because keyboard Home follows a visual line; that authoring error was corrected through the staff editor. Both the original and revised receipts remain.

A second reservation, YB-0002, reserves the new long-title book for Mira. A third substantial unsent cart draft is for 江庭安 / Tien-An Chiang, includes the second original book, and survives native transfer and cold restart. The final source export has ten books, two reservations, and that unsent customer draft.

Customer browsing, cart, receipt, staff pickup, and book management are easy to distinguish. The illustrated covers and restrained green/red/cream palette give the shop a recognizable identity. B1 and B2 identify where realistic long content and enlarged text exceed the layout's comfortable proportions.

Original evidence: [full data with retained draft](../../../../evidence/v08/ordinary-cold-136/book-full-original-with-draft.json), [original receipt](../../../../evidence/v08/ordinary-cold-136/book-original-receipt.txt), [revised receipt](../../../../evidence/v08/ordinary-cold-136/book-revised-receipt.txt), [second receipt](../../../../evidence/v08/ordinary-cold-136/book-second-receipt.txt), [required-field feedback](../../../../evidence/v08/ordinary-cold-136/book-required-errors.png).

### Photography — Quiet Tide Archive

The inquiry is a documentary craft commission in a riverside boat-repair workshop. Three people are involved. It specifies 17 January 2027, 15:00–17:00, a rain plan, workshop location, 25 retouched deliverables with aspect-ratio and subject allocation, NT$18,000 budget, editorial usage, natural skin tones, access requirements, bilingual communication, and reference links.

Three directions were saved in this order: 手與土之間, 你正在做的事, 巷口的日常. The inquiry keeps that order and source attribution. The long notes are 1153 characters before the cold edit. Native middle insertion, keyboard Undo/Redo, Save, and reload preserved exact content.

Choosing three participants for the one-person personal-brand package changes the visible quote to an inquiry price. The summary ties service, date, selected directions, and usage to the long form. Native JSON, TXT, and actual EML were all downloaded.

At the narrow enlarged-text size, contact remains reachable and keyboard Tab moves to the copy-inquiry action within the visible viewport. An empty-name experiment opens the native send-draft dialog; fields are intentionally optional in that form. The original full name was restored through the UI, saved, and re-exported. The final restoration differs only in the two save/update timestamps.

The portfolio, selection dialog, inquiry form, and session summary share a consistent editorial visual language. The warm neutral palette and rust actions support the photography without competing with it. Images were assessed after actual decode, including in the cold offline browser.

Original evidence: [complete form](../../../../evidence/v08/ordinary-cold-136/photo-complete-inquiry.png), [native JSON](../../../../evidence/v08/ordinary-cold-136/photo-original-draft.json), [native TXT](../../../../evidence/v08/ordinary-cold-136/photo-original-inquiry.txt), [actual EML](../../../../evidence/v08/ordinary-cold-136/photo-original-inquiry.eml).

## 4. Entire-object native transfer results

Every object comparison recursively includes every dictionary key, every list element in order, complete strings, scalar types, IDs, timestamps, drafts, and relationships. No field-exclusion or normalization list was used. The full before/after raw values for every difference remain in the linked files.

| Application and comparison | Entire raw result | Evidence |
|---|---|---|
| Stillwork original → fresh-context native import → native export | Only $.exportedAt differs | still-full-import-differences.json |
| Bookshop final original with draft → fresh-context native import → native export | Only $.exportedAt differs | book-full-import-differences.json |
| Photography original JSON → decoded actual EML attachment | No differences | photo-json-vs-eml-attachment-full-differences.json |
| Actual EML attachment → fresh-context native import → native export | No differences | photo-full-eml-import-differences.json |
| Photography native TXT → actual decoded EML text part | Exact text equality; empty full diff | photo-txt-vs-eml-body-full.diff |

Each receiving context started at about:blank and then loaded the app before its native import control was used. Imports used the app's own file chooser and confirmation behavior. The photography receiving app imported the attachment decoded from the downloaded EML itself.

Stillwork wraps its workspace in app/version/exportedAt; the bookshop wraps data in app/version/exportedAt. A new export supplies a new exportedAt value. These differences were retained and reported, not stripped. All inner data matched.

The photography format is a flat draft object with schema, studio, service, people, month, date, timing, location, purpose, notes, name, contact, references, updatedAt, and savedAt. Export does not replace those saved timestamps, so its native round trip was exactly equal.

The actual EML contains a text/plain part and an application/json attachment named manri-inquiry.json. The decoded text part is 3311 bytes and 2017 Unicode characters; the attachment is 2522 bytes. The part inventory, original EML, actual decoded bytes, whole-object differences, and text diff are all retained. No synthetic replacement attachment was constructed.

## 5. True cold offline continuity

The warm browser's owned process tree was recorded, closed, and checked: all nine recorded browser processes were gone. The warm driver completed with exit code 0. A fresh persistent browser was then started from the owned profile with offline=true before first navigation and initial URL about:blank. Each app reported navigator.onLine=false.

| Cold test | Original comparison before edit | Native offline edit and reload |
|---|---|---|
| Stillwork | Only exportedAt changed | Appended a bilingual handover paragraph to the original long document; exact saved text survived reload |
| Bookshop | Only exportedAt changed | Added a substantial bilingual desk note to YB-0001; saved, reloaded, and downloaded the full receipt |
| Photography | Exactly equal | Added workshop-order and tide-chart planning prose; saved, reloaded, and exported JSON and TXT |

Full cold-edit differences are preserved. Stillwork changes the intended document body, exportedAt, and a new activity record; the bookshop changes the intended reservation notes, updatedAt, and exportedAt; photography changes notes, savedAt, and updatedAt. None of these full differences was filtered. A later photography restoration test preserved every substantive field and changed only savedAt/updatedAt.

Actual cold rendering was also checked. The bookshop covers are native inline SVG artwork. Photography's pottery image decoded at 1200×1800 while offline. The cold credits page rendered all eight credited image files with nonzero intrinsic dimensions: tainan-shennong, tainan-alley, portrait-sun, family-breakfast, family-kitchen, brand-studio, brand-hands, and portrait-smile. Full image URLs, dimensions, completion states, credit text, and screenshots remain.

The shared HTTP server was left running throughout. Offline mode was established on the new browser context rather than toggled on a live product page.

## 6. Viewports, real text enlargement, and focus

Every application was operated and screenshot-inspected at 1440×960, 390×844, 320×568, and 390×480, at native size and real 200% text. The valid Stillwork set is named still-verified-*. Bookshop and photography use book-* and photo-* matrix names.

The measurement procedure first removes earlier inline font overrides, reads each currently mounted element's native computed font size, applies exactly twice that size, and records native/actual/ratio. It does not enlarge the viewport or merely change device-pixel ratio. The final implementation uses an important inline font declaration so existing app-important title rules cannot defeat enlargement. All final matrix measurements and the dynamic-control checks have zero mismatched ratios.

Newly opened Stillwork menus, the newly mounted book editor, the saved book-management rerender, photography's transfer menu, and photography Save/send rerenders were measured again from a clean native baseline. They were not multiplied on top of an already doubled parent.

The first Stillwork desktop text-enlargement attempt had three title elements that resisted the initial override. That invalid run remains as evidence; it earned no product deduction. The corrected procedure generated the separate valid Stillwork matrix.

Keyboard navigation, visible focus, native editing, Undo/Redo, Save, reload, full-value access, dialogs, and recovery were exercised. Focus-related screenshots include the settled 320px photography contact view and the next keyboard destination. Single-line controls horizontally scroll their full values when edited; full values also appear in native exports and the relevant summaries/receipts.

## 7. Incomplete attempts and harness faults

The original action transcript and exception log are preserved. Locator mistakes were corrected from the actual visible DOM rather than treated as product failures.

- Some native controls have fuller accessible names than their visible short labels: Stillwork Save conversation; book reservation and pickup controls; the modification action; photography links and download labels with arrows. Exact guessed labels caused timeouts.
- Linking a Stillwork conversation navigated to its document. An attempted Conversation actions lookup in that document view timed out; returning to Conversations resolved it.
- Photography inquiry is a page, not a dialog. An initial dialog assumption timed out.
- One transfer-menu click closed a menu that was already open. Inspecting its actual open state resolved the attempt.
- A Python local-variable mistake interrupted one book step before its intended mutation. The same intended action was then performed with corrected scope.
- The first text scaler did not override three important title rules. It was fixed and all required matrices were remeasured.
- The first pottery screenshot was taken before image decode and displayed a previous image during transition. Waiting for the actual image to decode showed the correct pottery photograph. The initial screenshot and correction both remain; there is no image/content-mismatch deduction.
- The later footer/link and download locator failures were the same arrow-label issue. Final settled captures and native export succeeded.
- The driver expects a JSON packet whose code is EXIT. A plain EXIT line produced a JSON parsing error; the proper packet closed the already stopped-browser driver normally with exit code 0.
- External orchestration faults include an unavailable TextEncoder, a queued-result cursor assignment, two oversized process-read requests, an oversized transcript-write argument, and an optional-key assumption in a statistics-only command. These affected the harness, not authored product data. Details are retained separately.
- One early stdin packet exceeded the 3950-byte transport guard once its id and newline were included. Its full echoed packet, received code, completion result, and original data are preserved. Later packets used explicit UTF-8 byte checks; the oversized attempt is recorded as a harness-protocol deviation.

An early book-note insertion split a word because the keyboard followed a visual line. It was a reviewer authoring error, corrected natively; the original receipt remains. All unsuccessful attempts are distinguishable from the four scored findings.

## 8. Reproduction and retained evidence

The evidence directory contains the complete native originals, all imported re-exports, raw whole-object differences, original/revised/cold receipts, actual EML and decoded parts, screenshots, computed font logs, browser process proofs, and original operation transcript.

The two owned JSONL drivers and operation notes are preserved with this review. Start the warm driver with the installed Python and Chromium paths recorded there. Send one JSON object per stdin line with id and code; keep packets below 3950 UTF-8 bytes. Product mutations must remain visible native interactions. The transcript contains the exact fictional prose and operation order, including all corrections. Do not replay the whole transcript blindly into an already populated profile.

For transfer reproduction, start a blank separate context, load the relevant app, use its native import control on the retained original, then export through the native control and run the supplied whole-object comparison function. For photography, decode the actual retained EML attachment and use that file.

For cold reproduction, close the entire owned browser tree, verify those process IDs are gone, launch the same owned profile from about:blank with offline=true, then navigate. Read original content, make a meaningful native edit, save, reload, and export. The operation transcript records the exact cold edits.

The owned browser process trees were fully closed. Both driver processes were drained and completed with exit code 0. Only owned disposable profiles/runtime were cleaned; native evidence and original scripts remain. Filesystem use was 76% at the checked resource points, below the strict 80% guard. No repository/dependency/media copy, hash, checksum, or product modification was introduced.

**Phase 1 is frozen. No Phase 2 source inspection or coaching was performed.**
