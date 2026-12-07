# Ordinary cold review 172 — sealed Phase 1

## Decision

All three frozen products pass the first-glance, daily-adoption and world-class thresholds that I wrote before seeing their interfaces. My scores are **Stillwork 97.5/100, Bookshop 97/100 and Photography 98.5/100**. The scores follow the fixed rubric; the deductions below are the complete deduction ledger.

The strongest result is continuity of work. Long original content, separate saved and pending values, native downloads, complete empty-profile restoration, and a cold offline chain all worked. The remaining weaknesses concern typography, alignment and the amount of working space at enlarged text sizes. The clearest clipping defect is Bookshop's closed category select at 320px with actual doubled text: the final character of 全部選書 is cut off.

| Frozen product | First glance | Daily adoption | World-class threshold | Visual /20 | Workflow /30 | Data trust /25 | Adaptive /20 | Native promise /5 | Total /100 |
|---|---|---|---|---:|---:|---:|---:|---:|---:|
| Stillwork refinement-50 | Pass | Pass | Pass | 19.5 | 29.5 | 25 | 18.5 | 5 | **97.5** |
| Bookshop refinement-13 | Pass | Pass | Pass | 19 | 30 | 25 | 18 | 5 | **97** |
| Photography refinement-16 | Pass | Pass | Pass | 18.5 | 30 | 25 | 20 | 5 | **98.5** |

Daily adoption here means using the native workflows exercised in this report: local conversations and documents; a book catalog and reservation desk; and an evolving photography inquiry with selected visual references. The three native workflows supported sustained writing, resumption, retrieval and transport of my work.

## Review identity and frozen scope

Reviewer: ordinary-cold-172. Durable WebCodex task: 7f468d1695e5492aa07a6b6f212936d8.

The exact entry points were:

- http://127.0.0.1:19544/studies/stillwork/refinement-50/demo/?scene=inbox&mode=after
- http://127.0.0.1:19544/studies/plain-brief-bookshop/refinement-13/
- http://127.0.0.1:19544/studies/plain-brief-photography/refinement-16/

I wrote [rubric-pre-ui.md](rubric-pre-ui.md) before opening any product screen. I used only rendered native interfaces, my own records and my own evidence for the product review. The WebCodex transport instructions and automatically returned root AGENTS.md supplied the execution workflow. Product Skill, implementation source, README, gallery material, other reviewers' reports and previous scores were not read.

All work ran against the remote repository at /home/nvidia/ping/productive-ui. Browser control used the installed Playwright package through my own durable driver. The shared HTTP service on 19544 stayed running throughout. My private driver used 24372 and the private thin static server used 24373. No product files were edited.

## Fixed definitions and score arithmetic

First-glance polish required a deliberate composition, an obvious primary task, consistent typography, visual score at least 16/20, and no clipped or colliding text in the initial desktop and phone views.

Daily adoption required at least 80/100 overall, at least 24/30 for workflow, at least 21/25 for data trust, and no observed data loss or failed complete restoration.

World-class UIUX required at least 92/100, at least 80% in each major category, and no blocking workflow, data-integrity or readability defect.

The rubric awarded the demonstrated fraction of each subcriterion, allowed half points, and required an observed failure, friction or visual weakness for every deduction. It was not changed after viewing the products.

| Subcriterion | Maximum | Stillwork | Bookshop | Photography |
|---|---:|---:|---:|---:|
| Typography | 6 | 5.5 | 6 | 5 |
| Hierarchy | 6 | 6 | 6 | 6 |
| Spacing and alignment | 4 | 4 | 3 | 3.5 |
| Coherence | 4 | 4 | 4 | 4 |
| Creation and editing | 10 | 10 | 10 | 10 |
| Navigation and search | 8 | 7.5 | 8 | 8 |
| Feedback | 6 | 6 | 6 | 6 |
| Keyboard and native Undo/Redo | 6 | 6 | 6 | 6 |
| Save and reload | 8 | 8 | 8 | 8 |
| Complete native export/import | 12 | 12 | 12 | 12 |
| Unfinished and pending state | 5 | 5 | 5 | 5 |
| Desktop | 4 | 4 | 4 | 4 |
| Phone | 4 | 4 | 4 | 4 |
| Short phone and 320px | 6 | 6 | 6 | 6 |
| Actual doubled text | 6 | 4.5 | 4 | 6 |
| Native offline promise | 5 | 5 | 5 | 5 |

The structured score record is [scores-phase1.json](scores-phase1.json).

## Original workload

I authored the complete source text before entering it. The material concerns a river oral-history exhibition in Tainan, a corresponding independently published book, and a pottery studio's photography inquiry. It includes realistic delivery dates, consent and translation decisions, access arrangements, item quantities, a print budget, open decisions and named handovers.

The original text was kept intact throughout the review. No failed long input was shortened to produce a passing result.

| Product | Original material | Record structure exercised |
|---|---|---|
| Stillwork | A 1,948-character conversation; a 2,737-character editorial/access document; a short second conversation and second document; a saved reply; a 110-character pending revision | Two conversations, two documents, a conversation-document relation, saved reply plus pending reply, note order [2,1], saved document plus pending document |
| Bookshop | A 440-character Chinese book description, title 潮聲留下的地址：台南河岸的七段口述記憶, author 林映河、Mira Lin, price NT$680, category 地方, cover 海岸; an 82-character original order note | Nine books including the custom book; confirmed reservation YB-0001 for two copies; pending cart containing pages then river; pending book edit; later a pending edit of the established reservation |
| Photography | A 549-character original six-paragraph pottery brand inquiry; original purpose, name, contact, month and scheduling/location fields | Personal-brand plan, one person, January 2027, weekday/workplace, references [brand-hands,brand-studio], savedAt and updatedAt, full pending inquiry |

Character counts use JavaScript string length and are included to identify the exact workload, not to assess visual quality. The complete text is in [original-corpus.json](../../../../evidence/v08/ordinary-cold-172/original-corpus.json).

## Stillwork findings

### First contact and everyday flow

The initial empty workspace puts the new-conversation form directly in front of the user. The save action is obvious, and the compact sidebar exposes Conversations, Documents and Analytics without introductory panels. The populated document view has a calm dark-green navigation rail, warm paper surface and clear distinction between the list and the writing area. Initial desktop and phone screenshots showed no collision or clipping.

I created the long document and a second volunteer handover document. I used the native editor Undo and Redo controls after a real keyboard insertion, restored the original body, saved, and reloaded. The text remained exact. I also inserted a native heading, entered Preview, returned to Edit and used native Undo to recover the previous complete pending document.

I created two conversations, linked the long document to the long conversation, saved a reply with Ctrl+Enter, and left a second reply unfinished. Archive followed by the native Undo action restored the conversation. Searching the subject returned the intended record; a no-result query and clearing it recovered the list. Later body searches for pronunciation and ferry landing, plus a contact search for an.wu@example.com, returned the corresponding conversation or document.

The one navigation friction was immediate context switching after linking a document. The link action opened the document editor. To continue replying, I used the explicit Conversation return button. The original attempt to address the reply field from the previous context is retained in the driver log.

Analytics displayed two conversations added, one reply saved, three document saves, and eight saved changes. Selecting seven days and downloading the native CSV produced a real file with the expected daily row: 2 conversations, 1 reply, 3 document saves, 2 other changes, total 8.

### Data and unfinished work

The full workspace round trip included every exported key: tickets, notes, noteDrafts, noteOrder, selectedNote and activity. It preserved ticket IDs, statuses, replies, pending reply text, document IDs, saved and pending bodies, the document-conversation relation and exact note ordering.

After the cold offline edit/save/reload sequence, the saved long document had 2,907 characters and the pending document had 2,962. The restored native editor showed the pending body exactly, with conversationId 1 and noteOrder [2,1]. The saved body remained distinct in the native export.

### Every deduction

| ID | Points | Observation and reproducible path | Evidence |
|---|---:|---|---|
| S-V1 | 0.5 typography | Documents → long editorial/access document at 1440×900. The broad prose measure makes repeated line returns less comfortable than the otherwise calm typography. | [Editor](../../../../evidence/v08/ordinary-cold-172/stillwork-offline-final-pending-ui.jpg) |
| S-W1 | 0.5 navigation | Conversation → actions → Link document → choose long document. The context moves to the editor; continuing the reply requires the Conversation return action. | [Link transition](../../../../evidence/v08/ordinary-cold-172/stillwork-after-link-navigation.jpg) |
| S-A1 | 0.5 doubled text | Open the long conversation at 320×568 and apply measured 2× text. The fixed navigation and action bars occupy about 198px of the height. Reply remains reachable. | [Top](../../../../evidence/v08/ordinary-cold-172/stillwork-conversation-narrow-text2x.jpg), [Reply](../../../../evidence/v08/ordinary-cold-172/stillwork-conversation-narrow-text2x-reply.jpg) |
| S-A2 | 1 doubled text | Analytics → Table at 320×568 and measured 2× text. The 938px table scrolls inside a 277px region. Reaching totals hides the date column and adds horizontal row tracking. | [Left](../../../../evidence/v08/ordinary-cold-172/stillwork-analytics-table-actual-text2x.jpg), [Right](../../../../evidence/v08/ordinary-cold-172/stillwork-analytics-table-actual-text2x-scrolled.jpg) |

The table's native horizontal scroll worked, and its container was keyboard focusable. The recorded native wheel movement reached scrollLeft 646. These are efficiency deductions; all tested work remained completable.

## Bookshop findings

### First contact and everyday flow

The catalog has a clear editorial identity: warm paper, green navigation, restrained red accents and a coherent set of illustrated covers. On a phone the featured book becomes a compact horizontal card, followed by a readable two-column catalog. Category filtering, search, the reservation tray and the pickup desk are direct, understandable entry points.

I created the custom book with the entire original description, author, category, price, availability, cover and selection note. Searching the title located it. The detail view displayed the full description. I reserved two copies, completed the customer's contact, date and original note, reloaded the pending order and confirmed YB-0001. The native reservation receipt was actually downloaded.

At the pickup desk I searched for the reservation, exercised no-result recovery, marked the reservation as collected and used the native Undo to restore the pending status. The record retained its item snapshot, quantity two and NT$1,360 total.

I then assembled a second pending cart with pages followed by river. Customer An Wu, contact, pickup date and the complete pending note survived reload. At 320px with doubled text, I completed that cart through the actual Confirm reservation action, creating YB-0002 for NT$740. I later reopened that original profile, exported both reservations, restored them to another genuinely empty profile and compared the entire native container. Both records, their order, item snapshots and quantities matched; only exportedAt changed.

The book editor retained a long unfinished description after closing its modal, reloading and reopening. Native Ctrl+Z and Ctrl+Shift+Z restored and reapplied the keyboard-entered pending text.

### Three simultaneous draft types

I explicitly exercised the three native draft containers together.

1. The unsent reservation cart retained its two items and their order.
2. bookDraft retained the custom book's unfinished 599-character description, while the saved description remained 584 characters after the offline save.
3. recordDrafts.r-1 retained an unfinished edit of an already established reservation, while the saved reservation note retained the previously committed text.

The third case was performed in the still-offline cold-start browser. I saved a real update to the reservation note, reloaded, appended a second unfinished change with the keyboard, used native Undo and Redo, closed the editor, reloaded and reopened it. Both saved and pending strings were exact. I exported all three draft types together, restored the actual file into a new empty profile, re-exported it and opened the native reservation editor. The UI showed the exact pending note.

The comparison covers books, reservations, draft, recordDrafts, bookDraft, nextReservation, nextBook, version and shop configuration. It includes item snapshots, cover identifiers, notes, status, dates, IDs, quantities, ordering and saved/pending separation.

### Every deduction

| ID | Points | Observation and reproducible path | Evidence |
|---|---:|---|---|
| B-V1 | 1 spacing/alignment | 書目管理 → 編輯 the custom book at 1440×900. The cover-style select is unusually tall and sits substantially below its label beside the note textarea. | [Desktop editor](../../../../evidence/v08/ordinary-cold-172/bookshop-cold-offline-edited-reloaded.jpg) |
| B-A1 | 1 doubled text | Catalog at 320×568 with measured 2× text. The closed category select clips the final character of 全部選書. | [Catalog](../../../../evidence/v08/ordinary-cold-172/bookshop-catalog-narrow-text2x.jpg) |
| B-A2 | 1 doubled text | 書目管理 → 編輯 → measured 2× text at 320×568 → scroll to Save. Fixed heading and footer consume about 258px, and 儲存書目 wraps to two lines. The actual save action succeeds. | [Editor footer](../../../../evidence/v08/ordinary-cold-172/bookshop-editor-narrow-text2x-save.jpg), [Native action](../../../../evidence/v08/ordinary-cold-172/secondary-native-text2x-actions.json) |

## Photography findings

### First contact and everyday flow

The desktop homepage is immediately composed: a large pottery-studio photograph, serif Chinese headline, warm background and a restrained inquiry entry. The phone layout keeps the photograph and action clear. The original images, image descriptions, pricing and chosen plan form a coherent path from visual preference to a concrete inquiry.

I chose the personal-brand plan, entered the full original six-paragraph inquiry and all logistical/contact fields, saved and reloaded. I returned to the gallery, selected 手與土之間 and 你正在做的事 in that order, then reopened the inquiry. The complete text and references remained present.

I used actual keyboard insertion followed by Ctrl+Z and Ctrl+Shift+Z, retained the pending text, reloaded and downloaded the native JSON. The generated inquiry TXT was a real download and matched the complete inquiry text shown by the native interface.

Gallery category filtering and the favorites filter returned the intended photos. The photo detail supported next/previous navigation. The FAQ concerning an undecided date expanded to describe the native month/flexible-time draft workflow. From the doubled-text narrow photo detail, the actual 用這個方向詢問 action opened the inquiry while preserving the existing long notes, purpose and name exactly.

Native import Undo also worked. I first changed the name through the keyboard, imported the earlier actual download, immediately chose 復原匯入 and recovered the changed name. Reimporting restored the canonical exported inquiry.

### Data and unfinished work

The exported container preserved schema, studio configuration, every field, references, updatedAt and savedAt. Its initial round trip and cold offline round trip both had zero recursive differences, including the native timestamps.

After offline save/reload and a further unfinished edit, the restored notes contained 711 characters. References remained [brand-hands,brand-studio]. savedAt was 2026-12-07T08:35:35.062Z and updatedAt was 2026-12-07T08:35:35.301Z. The native UI showed the complete current draft.

### Every deduction

| ID | Points | Observation and reproducible path | Evidence |
|---|---:|---|---|
| P-V1 | 1 typography | Initial homepage at 390×844. The selected-moments heading splits 開始 as 開 / 始, orphaning its final character. | [Initial phone](../../../../evidence/v08/ordinary-cold-172/photography-initial-phone.jpg) |
| P-V2 | 0.5 spacing/alignment | Same view. An eyebrow, large heading, supporting copy and generous gaps precede the gallery. First gallery thumbnails begin near the bottom of the 844px view. The hero CTA provides the direct jump. | [Initial phone](../../../../evidence/v08/ordinary-cold-172/photography-initial-phone.jpg) |

The narrow inquiry and photo detail handled actual doubled text cleanly. Their primary actions stayed readable and reachable, and the large-text photo-to-inquiry transition preserved the original content.

## Complete native round trips and raw media

All import tests began with a separately launched persistent profile whose user data was empty. Stillwork initially created only its native empty view preference; Bookshop and Photography had empty localStorage. No app-state injection was used to populate these profiles. Imports used the native file input/chooser and native confirmation controls.

The recursive comparison examined all object keys, primitive values, arrays and array order. It retained the native container metadata.

| Comparison | Stillwork | Bookshop | Photography |
|---|---|---|---|
| Initial complete native export → empty profile → native re-export | Only $.exportedAt differs | Only $.exportedAt differs | No differences |
| Cold offline native export → empty profile → native re-export | Only $.exportedAt differs | Only $.exportedAt differs | No differences |
| Offline Bookshop with all three draft types → another empty profile | — | Only $.exportedAt differs; pending editor UI exact | — |
| Bookshop post-320px confirmation with YB-0001 and YB-0002 → another empty profile | — | Only $.exportedAt differs | — |

Original export files and restored export files are retained separately. Container timestamps were not normalized away. The initial and offline comparison files preserve exact before/after values.

Photography's eight unique JPEG assets were saved as their original response bytes and compared directly with Buffer.equals across original online, cold offline and restored environments:

| Asset | Bytes | Cold offline exact | Final restored exact |
|---|---:|---|---|
| tainan-shennong.jpg | 351,641 | Yes | Yes |
| brand-studio.jpg | 98,248 | Yes | Yes |
| tainan-alley.jpg | 459,237 | Yes | Yes |
| family-breakfast.jpg | 129,792 | Yes | Yes |
| brand-hands.jpg | 119,169 | Yes | Yes |
| family-kitchen.jpg | 200,776 | Yes | Yes |
| portrait-smile.jpg | 160,233 | Yes | Yes |
| portrait-sun.jpg | 217,746 | Yes | Yes |

The fourteen rendered image references, their order, alt text and native dimensions were also recorded. Raw origin-port and lazy-image dimension differences remain in the comparison metadata.

Bookshop's nine rendered cover SVGs remained exact. The original media capture also contained the modal's close icon; the later closed-modal homepage did not. That single container difference is preserved and identified, alongside the unchanged covers. Stillwork exposed no image uploads or rendered media assets in this workload.

Key evidence: [initial comparison](../../../../evidence/v08/ordinary-cold-172/native-roundtrip-comparison.json), [offline comparison](../../../../evidence/v08/ordinary-cold-172/offline-final-roundtrip-comparison.json), [three draft types](../../../../evidence/v08/ordinary-cold-172/bookshop-all-drafts-complete-restore.json), [second reservation](../../../../evidence/v08/ordinary-cold-172/bookshop-post-narrow-complete-comparison.json), [raw media](../../../../evidence/v08/ordinary-cold-172/offline-media-complete-comparison.json).

## Cold offline chain

The private thin server served the unchanged docs tree on 24373. I warmed each product through its native UI in my own imported profile. Service-worker registrations and cache names were recorded.

I then closed all six of my then-running Chrome contexts. Process evidence recorded six own Chrome user-data-directory command lines before closure and zero afterward. I stopped the private 24373 server through its owned task process. A subsequent request failed with ECONNREFUSED.

Each new Chrome process opened at about:blank using its warmed profile. Offline mode was set while still on about:blank, before its first product navigation. navigator.onLine was false before and after navigation. All three products loaded successfully from the stopped origin.

I edited original long text through actual click/keyboard input, used the native save action, reloaded, confirmed exact values, added further pending work and downloaded real native exports while still offline. The full offline exports were then restored to genuinely empty profiles at the shared frozen origin and compared as described above.

The private server remained stopped. The shared service on 19544 was never stopped or restarted.

Evidence: [whole Chrome closure](../../../../evidence/v08/ordinary-cold-172/cold-close-all-chrome.json), [server stop](../../../../evidence/v08/ordinary-cold-172/private-server-stop.json), [first offline navigation](../../../../evidence/v08/ordinary-cold-172/cold-offline-first-navigation.json), [offline native work](../../../../evidence/v08/ordinary-cold-172/cold-offline-native-save-reload-export.json), [restored UI values](../../../../evidence/v08/ordinary-cold-172/offline-final-ui-values.json).

## Viewports, text measurement and native input

The main working screen of each product was captured and visually inspected at 1440×900, 390×844, 390×568 and 320×568, both normally and with actual doubled text: 24 core screenshots. The untouched initial desktop and phone views were inspected separately.

The text helper recorded baseline computed font and line-height values before modifying the test DOM. It doubled each element's own computed text size and relevant generated text, kept the root font at 16px and zoom at 1, and measured all rendered text-bearing nodes and controls. All twelve core enlarged states reported every measured text ratio as 2 and every visible text ratio as 2. Complete per-element measurements are retained.

Additional measured narrow views cover the Stillwork long conversation and Analytics, the Bookshop catalog and book editor, and the Photography homepage and photo detail. Every resulting measurement report confirms root 16px, zoom 1 and actual 2× text. Screenshots, rather than DOM text counts, supplied the visual judgments.

One important input-method difference was preserved. Switching the native Stillwork Analytics view recreated part of the DOM, so some per-element test styles disappeared in the immediate post-click frame. That frame remains in the evidence. I reloaded the baseline, selected the native Table view, then applied and measured actual 2× text for the resulting state. The scored table screenshots are the files explicitly named actual-text2x. The difference is documented in [post-action-text-input-difference.json](../../../../evidence/v08/ordinary-cold-172/post-action-text-input-difference.json).

Initial long inputs used field filling. Native keyboard append, Undo and Redo were separately exercised on the original complete values. Click actions, Ctrl+Enter reply save, native application Undo, file chooser/input imports and actual download events were recorded. Photography's first rapid focus trace captured an intermediate scrolling state; repeating the native clicks and Tabs with a 450ms settlement interval kept the focused controls visible. Both traces remain.

## Failures and preserved evidence

Every unsuccessful driver command is retained in driver-commands.jsonl and driver-results.jsonl. The failure ledger distinguishes incorrect selectors, changed UI contexts, delayed transient controls and helper-shape mistakes from product outcomes. In particular, the delayed attempt to activate Photography's import-Undo toast happened after it had disappeared; an immediate native import/Undo sequence succeeded and preserved the expected previous name.

The long corpus was never replaced with a shorter passing sample. Existing downloads were reused after comparison-helper errors, rather than repeating unknown mutations. Queued tool jobs were followed to completion on the same job or process.

The report's deduction ledger lists all product deductions. No observed data loss, failed complete restoration or blocking workflow remained.

## Evidence layout and environment closure

The human-readable report, frozen rubric, score JSON, failure ledger and evidence index are under docs/reviews/v08/ordinary-cold-172. Raw screenshots, original content, native downloads, recursive comparisons, media bytes, text measurements, input traces and driver logs are under evidence/v08/ordinary-cold-172. The durable driver and one-use text-size helper are under .artifacts/ordinary-cold-172.

Disk usage was checked before each browser-profile launch and stayed at 76%, below the required 80% ceiling. Dependencies and original app assets were shared; neither repository nor node_modules was duplicated. Only this reviewer's temporary Chrome profiles and processes are cleaned up at closure. The training-atlas and kanso paths were untouched.

Phase 1 ends with this report and its score record sealed. Public version comparisons and product Skill analysis belong to the next, separately supplied phase.
