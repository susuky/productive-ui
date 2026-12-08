# Independent daily-use review — ordinary-cold-315

**Frame and Bookshop meet the world-class threshold sealed before this review.** Stillwork, Borrowed, Morrow Press and MANRI complete the observed daily work, with the qualifications below. Morrow has the strongest original visual impression; its enlarged narrow layout misses the required reflow floor.

The verdicts are frozen in [VERDICTS-SEALED.json](VERDICTS-SEALED.json). The original first impressions and all 18 first screenshots remain unchanged. This review used the frozen candidates, complete supplied business inputs and actual application UI. Implementation reports, prior scores, galleries and application source explanations were not read.

| Product | First impression /25 | Daily work /25 | Keyboard, touch, reflow /20 | Continuity /30 | Total | World-class |
|---|---:|---:|---:|---:|---:|---|
| Stillwork | 17 | 23 | 17 | 28 | **85** | No |
| Borrowed | 22 | 24 | 14 | 30 | **90** | No: reflow floor |
| Morrow Press | 24 | 24 | 16 | 30 | **94** | No: reflow floor |
| MANRI | 22 | 23 | 15 | 30 | **90** | No: reflow floor |
| Frame | 23 | 24 | 19 | 30 | **96** | **Yes** |
| Bookshop | 23 | 24 | 20 | 30 | **97** | **Yes** |

The presealed standard requires at least 90 overall and component floors of 22, 22, 17 and 27. Daily-use recommendation requires at least 80 and an operable intended workflow. Borrowed and MANRI receive a qualified daily-use recommendation: their ordinary-size workflows are strong, while their transfer menus need repair for 320px users with combined 200% enlargement. [Rubric](RUBRIC-SEALED.md)

## Review conditions and original workload

Durable WebCodex task: `11b567b5889e4298a0eb031335ed91b8`. The sole entry artifact was `docs/reviews/v08/ordinary-refinement-309/REVIEWER-START.md`. The candidates were served read-only from its 276 and 277 source directories on owned localhost ports 26300 and 26301. A separate installed Google Chrome, controlled through Playwright and CDP, used owned persistent profiles and port 26302. The installed native browser plugin inventory was empty. All application traffic used localhost or local files.

Every supplied JSON was imported through the application's visible import action, a native file chooser and its confirmation dialog. The workload comprised 41 original primary records, including two Stillwork conversations and two documents, ten tools, six print jobs, two photography inquiries, eight framing cases, nine books and two book reservations. Current unfinished work, relationships and historical values were read in full. The six complete inputs and extracted original files are retained in the evidence directory.

| Product | Original work explicitly read | Original unfinished work |
|---|---|---|
| Stillwork | Daniel Wu and Mina Chen conversations; complete saved reply; both full documents; linked photo references | Daniel's unfinished reply |
| Borrowed | T01–T10, current loans, queues, complete expandable histories, T09 correction/return and T10 workshop loan | T10 reservation draft; original one-step Undo snapshot |
| Morrow | All six jobs, production specifications, complete notes and six original SVG artworks | MP-1044 production notes |
| MANRI | Both full inquiries, original photographs, tracking values and correction history | Shen Yi-he's tracking draft |
| Frame | All eight cases, dimensions, material/price state, notes and every original artwork | F-0108 customer-note draft |
| Bookshop | All nine complete descriptions, original uploaded cover, both reservations and packing notes | “手與土的日常” new-book draft |

The initial native export comparison preserved all original fields. Bookshop added a `bookDrafts[""]` entry matching the existing `bookDraft`; the original draft value remained intact. [Initial comparison](../../../../evidence/v08/ordinary-cold-315/initial-native-direct-comparison.json) · [Original media index](../../../../evidence/v08/ordinary-cold-315/original-media-index.json)

## Frozen first impressions

These observations were sealed before reading implementation material or existing results, at 1440×1000, 390×844 and 320×568.

- **Stillwork, 17/25:** clear utilitarian form with weak distinction and considerable empty desktop area. At 320px, “New conversation” runs beneath the save button. This is its first visible failure.
- **Borrowed, 22/25:** coherent green and paper tool workspace, useful drawings, clear status and selected-row treatment. The list/detail relationship is immediately understandable. At 320px the filter wrap consumes space, while the primary actions remain apparent.
- **Morrow, 24/25:** the strongest composition: original artwork, restrained plum navigation, serif job title and practical production controls form one coherent product. Both phone views keep the visual identity and a usable production surface.
- **MANRI, 22/25:** calm photographic/editorial identity and an obvious new-inquiry action. At 320px a reference caption leaves its final character alone on a line.
- **Frame, 23/25:** warm green/ivory workbench with clear artwork, customer, production state and price. Narrow lists stay readable; wrapped filters cost some height.
- **Bookshop, 23/25:** distinctive covers and typography with quiet, understandable reserve actions. The 320px featured cover occupies most of the first view, placing price and reserve below the fold.

[Original sealed text](FIRST-IMPRESSIONS-SEALED.md) · [First screenshot index](EVIDENCE-INDEX.md#first-impressions)

## Completed daily work after the first empty restore

### Stillwork

I created Lena Lin's reading-room portrait inquiry with its complete three-paragraph request, saved a complete reply using Ctrl+Enter, and downloaded that reply through the native action. The reply confirms 23 December at 14:45, six volunteers and two children, the required photographs, privacy details and delivery of 18 edited JPEGs by 30 December.

“New document” from the conversation created a linked production brief. I entered the complete brief, attached the original 1200×1800 kitchen photograph through the visible file chooser, saved it, and followed the “Reply in linked conversation” action back. The final native data contains conversation 3, document 3 and `conversationId: 3`. Daniel's original unfinished reply and both original documents remain unchanged.

The new rich-text document changed paragraph separator formatting: each pair of LF characters in the submitted text became four LF characters in the native exported body. All words and their order remain present. The actual final body, including that spacing, restores exactly into the second empty profile. This costs continuity points.

The input was Playwright `locator.fill(text)` on the visible contenteditable “Document text” editor. It did not use per-line Enter keys or the system clipboard. The exact input, actual body, durable command and retrospective operation transcript are preserved. [Input-method evidence](../../../../evidence/v08/ordinary-cold-315/stillwork-new-document-input-method.json)

### Borrowed

I added T11, “陶藝工作桌 · 120公分,” with a complete accessory/handling note, storage position D-02 and the original 1400×933 studio photograph. I loaned it to 張庭安, corrected the location and due date, queued 陳柏青, recorded an early return with a complete condition/accessory note, and used “交給 陳柏青” to hand the tool to the next borrower.

The handoff form carried the queued person's name, contact and purpose. The final loan is at the reading-room display corner, due 16 December, with the complete handoff note. Five history entries preserve the first loan, the correction and previous values, reservation, return and subsequent loan. The new original-image download is byte-identical to the supplied 98,248-byte file. This is an intuitive daily lending workflow.

The current one-step Undo buffer advances as new actions are performed. Its earlier T09 snapshot and undo-only return draft are replaced by the new action's snapshot. The original pre-work native exports preserve those earlier values; current original tool records, current drafts and their recorded histories remain unchanged. [Original-to-final differences](../../../../evidence/v08/ordinary-cold-315/original-to-final-subset-comparison.json)

### Morrow Press

I completed MP-1045, “Winter reading room open day,” for Willow Street Reading Room: 180 copies, A5, Chalk 120 gsm, Forest and Black inks, two sides, trimming, due 22 December, Ready. The source artwork was uploaded through “Add SVG,” and complete production notes specify the event, corrected opening time, margins, packing and collection.

The actual downloaded HTML quote shows 90 A4 press sheets, setup $48.00, impressions $12.60, paper $16.20 and trimming $8.00, for **USD 84.80**. I opened that actual file, read its complete notes and downloaded/opened its embedded original artwork. The resulting 1,483-byte SVG matches the original byte for byte. MP-1044's unfinished notes remain intact.

### MANRI

I created 王怡君's five-person family inquiry for December, with complete purpose and shooting requirements and the original kitchen photograph. Both the native HTML inquiry and plain-text file were downloaded and opened. The HTML includes the complete original reference image and its download link; that downloaded image is byte-identical to the supplied 200,776-byte JPEG.

I added the inquiry to tracking, saved an initial contacted state, then completed a booked arrangement for 19 December, 10:30–12:00, correcting the earlier 10:00 time and setting the next follow-up to 17 December. Both history entries retain their full before/after notes. The original two inquiries and Shen Yi-he's unfinished tracking text survive.

### Frame

I created F-0109, “冬日廚房的光,” for 王怡君, with contact details, the original kitchen photograph, 40×60 cm dimensions, wood frame, low-reflection glass, 24 December due date and the full packaging/preservation note.

The actual HTML quote contains **NT$1,674**: 2 m of wood frame at 420, 0.24 m² of glass at 1,600 and labor 450. Its original-image link downloads the original JPEG unchanged. I advanced the case through production, ready and collected, used the application's Undo to return to ready, then completed collection again. The final native record is collected. The original F-0108 unfinished notes remain intact. [Business Undo sequence](../../../../evidence/v08/ordinary-cold-315/frame-business-undo-redo-action.json)

### Bookshop

I reserved two copies of “台南巷口筆記” and one of “巷子裡的植物課” for 李映潔, retaining complete contact and packing notes. I corrected pickup from 19 to 20 December through “修改預留,” then completed collection.

The final YB-0003 HTML and text receipts both say **已取**, show the corrected date, all three books and **NT$1,380**. The HTML includes the original book cover; its actual downloaded file is byte-identical to the supplied 459,237-byte JPEG. The two original reservations, all nine book records and the unfinished new-book draft remain intact.

[Complete new values](../../../../evidence/v08/ordinary-cold-315/new-business-values-readable.json) · [Native customer files and full rendered text](../../../../evidence/v08/ordinary-cold-315/native-client-handoffs.json) · [Customer-file original downloads](../../../../evidence/v08/ordinary-cold-315/native-client-originals.json)

## Keyboard, touch, active menus and reflow

Editors received native CDP touch events at 320×568, then Tab/Shift+Tab focus traversal and keyboard editing. The exact recorded sequence appended “ Please confirm the final pickup time.”, used Ctrl+Z, Ctrl+Shift+Z, and Ctrl+Z again.

Stillwork, Borrowed, Morrow and Bookshop restored the entire appended suffix in one native Undo group, with exact Redo and final restoration. MANRI and Frame's textareas removed only the final period on the first Ctrl+Z; Redo added the period and the next Ctrl+Z removed it again. Their original complete text was restored through the visible editor after recording the actual strings. These are observed grouping differences, with the complete before/changed/undone/redone/final values retained in each product's `touch-keyboard-native-undo.json`.

Stillwork's explicit document Undo/Redo buttons also restored and reapplied the complete separate edit. Frame's business-state Undo is recorded separately above. Visible focus is captured in the touch and editor screenshots.

| Mode | Actual viewport/DPR observations | Font observations and method |
|---|---|---|
| Baseline | 1440×1000, 390×844, 320×568; DPR 1 | Root and body 16px |
| Fixed-root text 200% | Active editors at 1440 and 320; active menus at 320; DPR 1 | Root 16px, body 32px; each element's computed text size doubled while root stayed fixed |
| Root + text/spacing 200% | Same editor/menu observations; DPR 1 | Root 32px, body 32px; computed text, numeric line-height, letter-spacing and word-spacing doubled |
| Chrome native zoom 200% | 1440×1000 physical capture becomes 720×500 CSS viewport; DPR 2; visualViewport scale 1 | Chrome Settings “Page zoom” set to 200%; root/body remain 16px in CSS |

Each screenshot's adjacent JSON retains actual dimensions, DPR, computed fonts, focus, scroll width and control rectangles. Temporary text styles were restored after observation.

The material reflow failures are:

1. **Borrowed:** combined 200% at 320 turns the restored-draft status into a single-character column, consuming most of the lower modal and reducing editor space. Its transfer menu also extends beyond the left edge and clips action labels. [Editor](../../../../evidence/v08/ordinary-cold-315/captures/borrowed-root-text-spacing200-320.jpg) · [Menu](../../../../evidence/v08/ordinary-cold-315/captures/borrowed-menu-root-text-spacing200-320.jpg)
2. **Morrow:** combined 200% at 320 has a visible horizontal scrollbar. The measured scroll width is 316px with a 320px inner viewport and an approximately 305px content area after the vertical scrollbar. Its enlarged brand overlaps the more-button area. [Editor](../../../../evidence/v08/ordinary-cold-315/captures/morrow-root-text-spacing200-320.jpg) · [Menu](../../../../evidence/v08/ordinary-cold-315/captures/morrow-menu-root-text-spacing200-320.jpg)
3. **MANRI:** the combined-200% transfer menu is largely positioned off the left edge, leaving only the ends of action labels visible. [Menu](../../../../evidence/v08/ordinary-cold-315/captures/manri-menu-root-text-spacing200-320.jpg)

Frame and Bookshop's observed enlarged editors and transfer/settings surfaces remain readable and operable. Stillwork's enlarged document text and transfer menu remain usable; its initial 320px new-conversation heading collision remains a separate frozen failure.

## Whole-process offline and two empty environments

The initial Chrome and both HTTP servers were fully closed. Ports 26300, 26301 and 26302 rejected connections. Chrome then reopened the same profile with offline applied while still on about:blank, before the first product navigation. The servers remained stopped.

All six cached products opened. For every product, a unique request used `cache: 'no-store'`, CDP cache disabling and Service Worker bypass; every request failed with **net::ERR_INTERNET_DISCONNECTED**. The actual `navigator.onLine` value was false before navigation and true after the cached application loaded. That value was never overwritten. Both the operational network failure and the flag discrepancy are preserved in [whole-cold-offline.json](../../../../evidence/v08/ordinary-cold-315/whole-cold-offline.json).

Each workspace was exported using its native UI while offline. Those actual completed download paths were imported into a previously nonexistent `profile-fresh1`. Native re-export comparisons were equal for all six products. After the new work above, six final native exports were imported into a previously nonexistent `profile-fresh2`. Its own native exports were again equal for all six products, excluding only the root export timestamp field.

The proof chain retains the original files, native Browser download events including completed file paths, both profile-absence observations, pre-import application state, import UI snapshots and all native files from each stage. No application state was populated through a custom serializer.

| Comparison | Result |
|---|---|
| Used main profile → cold offline native exports | Six equal |
| Cold native exports → first empty-profile native re-exports | Six equal |
| Final new-work native exports → second empty-profile native re-exports | Six equal |
| Original media locations → final native files | 20/20 byte comparisons equal |
| Every final media location → second restored native files | 27/27 byte comparisons equal |
| Typed new-business expectations → actual native values | 74/75 exact; only Stillwork paragraph LF expansion differs |

The original-to-final comparison preserves original current business objects, draft values, relationships and history order. Expected state changes are selections, Borrowed's revision/current Undo slot and Bookshop's next-reservation counter. The exact changed paths and before/after values are retained. New records are compared by their own fields, and both empty restores compare the complete native payloads.

[First empty comparison](../../../../evidence/v08/ordinary-cold-315/fresh1-native-direct-comparison.json) · [Second empty comparison](../../../../evidence/v08/ordinary-cold-315/fresh2-native-direct-comparison.json) · [75 new-value comparisons](../../../../evidence/v08/ordinary-cold-315/new-business-expected-vs-native.json) · [27 restored-media comparisons](../../../../evidence/v08/ordinary-cold-315/all-final-media-second-restore-byte-comparison.json)

## Resource closure and evidence

Four owned Chrome starts have matching process exits: 3490187 (initial), 3577242 (cold offline), 3586136 (first empty profile) and 3707844 (second empty profile). The initial HTTP servers, 3490166/3490169, and restarted servers, 3586111/3586112, all exited. The controller process completed with exit code 0, no unread output and final cursor 333441.

A final independent process/port observation found no live Chrome with an owned profile path and all ports 26300–26319 closed. Formal training-atlas and kanso, shared port 19544, PID 3307356 and tasks 176/177 were untouched. Candidate implementation files were not repaired. No broad root build or check was run.

The evidence contains **151 original screenshots**, full original inputs, native exports from every stage, actual customer documents, original-file downloads, UI reading transcripts, computed-font/viewport measurements and raw lifecycle/download events. [Resource lifecycle](../../../../evidence/v08/ordinary-cold-315/resource-lifecycle-and-final-check.json) · [Controller drain](../../../../evidence/v08/ordinary-cold-315/controller-drained.json)

Harness selector/transport errors and their recovery are retained in [HARNESS-OBSERVATIONS.md](HARNESS-OBSERVATIONS.md); the product failures above remain unchanged. [EVIDENCE-INDEX.md](EVIDENCE-INDEX.md) provides the review entry points, every original file, every native workspace stage and all screenshots.
