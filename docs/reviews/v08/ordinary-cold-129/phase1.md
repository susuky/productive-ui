# Phase 1 — independent ordinary product review 129

**Verdict: Stillwork 98/100; bookshop 94/100; photography 98/100.** I would adopt all three for their demonstrated local workflows. Stillwork and photography meet the preregistered world-class gate. Bookshop fails that gate because enlarged mobile text causes pickup dates to overlap reader names.

The rubric was written before opening any product. No requested score was supplied. These findings were sealed from direct UI use, native downloads, fresh-context imports and cold offline operation; no Productive UI skill, product source, competitor material, previous review, builder report or git history was read.

## Fixed scores

| Product | First view /15 | Workflow /25 | Editing and data /25 | Responsive access /20 | Daily efficiency /15 | Total | Daily adoption | World-class |
|---|---:|---:|---:|---:|---:|---:|---|---|
| Stillwork | 15 | 25 | 25 | 20 | 13 | **98** | Yes | **Yes** |
| Bookshop | 15 | 23 | 25 | 16 | 15 | **94** | Yes | **No** |
| Photography | 15 | 23 | 25 | 20 | 15 | **98** | Yes | **Yes** |

Daily adoption requires at least 80 and completion of the primary job without a major data-loss, navigation or accessibility blocker. World-class requires at least 92, at least 85% in every dimension, no unresolved major defect, and all required demanding workflows evidenced. Bookshop's responsive dimension is 16/20, below the fixed 17/20 floor; its date/name collision is also a major readability defect. The complete detail dialog remains usable, so ordinary counter work remains adoptable.

Scores start from each dimension's maximum. Every deducted point is listed below; no duplicated deductions or credit for later source explanations. [Rubric](preregistration.md), [machine-readable scores](scores.json).

## Inputs and observation conditions

The actual addresses use the shared server's /studies/ root: Stillwork refinement-46/demo, bookshop refinement-9, and photography refinement-12. The parent corrected the initial /docs/studies/ paths before navigation. That input correction receives no product deduction. See [inputs](inputs.json).

The first views were captured at **1440x960** and **390x844** before long-data workflows. Later views included **320x568** and **390x480**, plus exact doubled text at all four sizes. Original screenshots and full DOM-visible text/field snapshots are in the evidence directory; the index records every filename and actual URL.

Only fictional data was entered through native controls. Source products and shared port 19544 were unchanged. Browser automation used the installed Python/Playwright runtime and one persistent JSONL driver, with fresh owned browser contexts for each native import. All JSONL input packets were below 3,950 UTF-8 bytes.

## Stillwork

**First view: strong, 15/15. Daily adoption: yes. World-class: yes, 98/100.**

The empty workspace immediately exposes the real first task: name, email, subject and a generously sized message field. The desktop navigation uses a stable left edge, while the phone presents one pane and a compact section selector. Existing conversations and documents remain readable with long multilingual names and titles. The editor's explicit Save status, native Undo/Redo, outline and preview controls give it a working-tool character. Evidence: stillwork-initial-1440.png, stillwork-initial-390.png, stillwork-two-documents-desktop.png, stillwork-editor-exact-*.

I created two full conversations, two linked Markdown documents and two saved replies. Conversation bodies contain 2,205 and 3,023 characters; saved document bodies contain 3,135 and 3,133 characters. Their code block, long URL, Chinese, Japanese, French accents, punctuation and whitespace were retained. Each document was edited in the middle through keyboard caret movement and text insertion, then tested with the product's Undo and Redo buttons, Save and Reload. Both directions of both links were traversed. Each comparison was exact. Evidence: authored-inputs.json, authored-lengths.json, stillwork-doc1-native-edit.json, stillwork-doc2-native-edit.json, chronology.jsonl.

A 299-character reply draft and a 3,301-character document draft survived navigation away and reload. Full workspace transfer and document transfer each restored these drafts, both conversations, both replies, full documents and their relations into newly blank contexts. The document transfer also carried the linked conversations and reply draft. Archive/Undo, empty search, Analytics 7-day table and CSV export were exercised.

**Remaining defect SW-01: -2 daily efficiency.** In a conversation that already has a linked document, the prominent header action says “Link document”; opening the existing document requires opening Conversation actions and choosing its title. That is a recurring extra step in the tested cross-record workflow. The menu does work, including on a short phone. Evidence: stillwork-reply-draft-returned.png, stillwork-conversation2-actions.json, stillwork-complete-workspace-relation-return.json.

A suspected mobile label problem was tested and rejected: the document's “Reply” control correctly returns to and focuses the reply composer. The field was inside the 390x844 viewport at y=466.8125 with height=286.953125. No deduction. See stillwork-mobile-reply-destination.png and its metrics.

Cold offline navigation restored both full bodies, titles, original conversation fields, saved replies and the document draft. Both linked round trips worked. Native workspace/document exports differed only in exportedAt; the reply download was byte-identical. Evidence: stillwork-cold-fulltext-relations.json, stillwork-cold-comparison.json, stillwork-cold-documents-comparison.json, stillwork-reply2-cold.txt.

## Bookshop

**First view: strong, 15/15. Daily adoption: yes for the local book-counter workflow. World-class: no, 94/100.**

The normal desktop and phone views make the next action obvious: browse covers, search, choose a category or reserve a title. The featured book and smaller neighbouring covers have a coherent visual hierarchy. A long custom title remains complete on its generated cover, and its full description is available in the detail dialog. Evidence: bookshop-initial-1440.png, bookshop-initial-390.png, bookshop-authored-book-detail.png.

I authored a complete book with title, author, category, price, availability, a river cover, selection note and a 2,135-character multilingual description. I reopened it, inserted a middle correction, saved, reloaded, searched for it and read the entire description. Two reservations contain 1,615 and 2,186 characters of notes, separate names, contact details and dates. The second reservation preserves item order: existing river book, then authored book. The first reservation's draft survived closing and reloading. A native edit of the second reservation was saved with keyboard focus at 390x480 and exact doubled text. The dialog scrolled the focused Save button into view.

I downloaded both original receipts, the edited second receipt, imported the full native backup into a blank context and downloaded the receipt again. Every data field, ID, list order, item snapshot and timestamp survived the import. Only exportedAt changed. The second receipt was byte-identical. Marking a reservation collected and using Undo restored its original state; that deliberate operation advanced its updatedAt timestamp. This change is retained in a separate raw diff and is not hidden in the import comparison. Empty search was also exercised.

**Remaining defect BK-01: -4 responsive access, major.** With exact 2x text, the pickup date overlaps the reader name at both 320px and 390px widths. A clean reload and clean-stylesheet resize reproduced it. At 320px, the first date's glyph bounds extend from x=18 to x=112; the name starts at x=95. This is a 17px collision across two key scheduling fields. The date column remains 65px wide while its text grows. Evidence: bookshop-clean-320-overlap-2x.png, bookshop-clean-390-overlap-2x.png, bookshop-overlap-text-bounds-320.json, and the matching font-baselines/metrics files. The detail dialog provides the full information, but this list view fails the frozen world-class access gate.

**Remaining defect BK-02: -2 workflow, minor.** Role ownership is weakly signposted. The customer-facing main label “已預留” opens a reservation book with staff collection actions; “管理” opens catalogue/data tools. The interface makes both functions operable, but a newcomer must infer which area belongs to the shop counter. Evidence: bookshop-initial-390.png, bookshop-two-reservations-reloaded.png, bookshop-management-open.json.

Cold offline use retained the full authored description, visible cover, both complete reservations and both receipts. Receipt bytes matched their originals; the full data export changed only exportedAt. Evidence: bookshop-cold-fulltext-and-downloads.json and bookshop-cold-comparison.json.

## Photography

**First view: strong, 15/15. Daily adoption: yes for preparing and handing off photography inquiries. World-class: yes, 98/100.**

The desktop hero combines the photographer's voice with a large working portrait; the phone gives the image priority and keeps the inquiry entry visible. Gallery, service choices and personal inquiry fields form a coherent journey. The inquiry preserves a compact Save/Send/Transfer toolbar while long notes grow naturally. Reference images and a live plan summary help retain context. Evidence: photography-initial-1440.png, photography-initial-390.png, photography-long-inquiry-reloaded.png.

I opened two actual portfolio directions and saved them in this deliberate order: **手與土之間 / brand-hands**, then **巷口的日常 / tainan-alley**. I authored all inquiry fields, including plan, people, month, fixed date, timing, location, a 115-character purpose, a 2,329-character multilingual brief, name and contact. The month field is hidden when fixed date is selected; I entered the month through its visible flexible-date state before selecting the fixed date. All ten values survived save/reload exactly. A keyboard middle edit, browser-native Undo/Redo and another save/reload preserved the entire note.

The real downloaded EML is 13,534 bytes. Its decoded plain-text part is 4,985 bytes and exactly equals the native TXT download. Its actual JSON attachment is 4,411 bytes and exactly equals the separately downloaded native JSON. I extracted that attachment without rewriting its content, imported it through the product's importer in a fresh blank context, then downloaded JSON, TXT and EML again. **All three were byte-identical**, including references in their original order and updatedAt/savedAt timestamps. Evidence: photography-inquiry-original.eml, photography-eml-part-1.txt, photography-eml-part-2.json, photography-eml-structure.json, photography-transfer-comparison.json and photography-download-byte-comparison.json.

**Remaining defect PH-01: -2 workflow, minor.** The same saved set appears in opposite orders across views. The Favorites gallery displays 巷口的日常 before 手與土之間, following the gallery's original order; the inquiry displays 手與土之間 before 巷口的日常, following save order. The exported inquiry explicitly uses save order. This is a small but concrete consistency cost when communicating a reference sequence. Evidence: photography-favorite-visible-order.png, photography-inquiry-reference-order.png, photography-reference-order-views.json. The stored order itself is correct.

The enlarged 390x480 handoff dialog supports keyboard traversal from Close to Download EML to Open mail application. Focused controls remain reachable. Next/previous portfolio navigation and Escape were tested.

Cold offline operation retained all inquiry fields and byte-identical JSON/TXT/EML downloads. Ten visible image elements loaded with complete=true and nonzero natural dimensions. Both selected references opened. The credits page's full text matched the online observation, and its 6,240-byte attribution download was identical. Evidence: photography-cold-images.json, photography-cold-comparison.json, photography-cold-credits.png, photography-credits-cold-comparison.json.

## Exact data comparison and expected changes

All comparisons use complete native raw files. Recursive comparisons visit every object key, array position and primitive value; complete raw unified diffs are retained. No hashes, fingerprints or checksum mechanisms were introduced. No strings, IDs, record order, relations or timestamps were normalized before comparison.

| Native route | Result | Expected difference retained in the raw diff |
|---|---|---|
| Stillwork initial workspace import/export | Exact data | exportedAt only |
| Stillwork initial documents import/export | Exact data | exportedAt only |
| Stillwork complete workspace with replies/drafts | Exact data | exportedAt only |
| Stillwork complete documents with linked conversations/drafts | Exact data | exportedAt only |
| Stillwork cold workspace and documents | Exact data | exportedAt only |
| Bookshop full transfer | Exact data | exportedAt only |
| Bookshop status change then Undo | Original status/data restored | exportedAt and intentionally advanced reservation[0].updatedAt |
| Bookshop cold export | Exact data against before-cold baseline | exportedAt only |
| Bookshop imported/cold receipts | Exact bytes | None |
| Photography native JSON versus actual EML attachment | Exact bytes | None |
| Photography attachment import/export | Exact JSON, TXT and EML bytes | None |
| Photography cold exports | Exact JSON, TXT and EML bytes | None |
| Photography cold credits download | Exact bytes | None |

The Stillwork conversations retain IDs 1 and 2. Saved notes retain ID 2 -> conversation 1 and ID 1 -> conversation 2, with noteOrder [2,1]. The book retains ID book-1; reservations retain r-1/YB-0001 and r-2/YB-0002. The second reservation's item order remains [river, book-1]. Photography references remain [brand-hands, tainan-alley]. Authored fields were additionally compared directly with the cold native artifacts; every comparison was true. See authored-native-exact-comparisons.json.

## Text scaling, navigation and focus method

Each exact scaling pass first removes the review stylesheet, resizes from a clean state and records every nonroot element's computed font-size and line-height. A dedicated stylesheet assigns exactly twice each numeric font and each finite numeric line-height. Root font-size stays 16px and browser zoom stays 1. Normal/auto line-height is recorded unknown rather than assigned an invented value. No inline heights are changed.

The first preliminary stylesheet lost to three author-specific rules. Those frames and the failure are retained; they are excluded from final doubled-text scoring. The replacement stylesheet was verified against computed styles and reported zero mismatches for all final exact passes. The bookshop collision was independently repeated after a clean reload and resize.

Keyboard evidence includes Stillwork's scrollable short conversation dialog, native edit Undo/Redo and mobile Reply focus, Bookshop's enlarged edit/Save flow, and Photography's enlarged handoff traversal. Metrics retain control bounds and focus outlines. Normal phone targets are generally spacious; the bookshop logo is 27.27px high and Stillwork's linked-conversation button is 40px high. Their tested activation remains reliable; these isolated dimensions received no additional point deduction.

## Cold offline protocol

At 2026-12-07T00:10:59Z, every owned persistent browser was closed; each browser reported disconnected. The main profile was then relaunched with offline=True already configured. Its only initial page was about:blank. The first navigation occurred under that transport condition. navigator.onLine was false during the observations. The shared HTTP service on port 19544 was left unchanged; this is not a server-shutdown experiment.

The first cold navigation opened Stillwork, followed by Bookshop and Photography in the same offline browser. Full native exports, full UI text, saved/draft content, two-way links, receipts, EML/attachment, reference images, credits and attribution download were exercised. Original evidence remains under evidence/v08/ordinary-cold-129. See cold-offline-protocol.json and the per-product cold comparison files.

## Failure chronology and treatment

All failed read/write/interaction attempts remain in chronology.jsonl, with the original command and full exception. The readable chronology distinguishes product deductions from harness assumptions. Locator failures included a Unicode ellipsis mismatch, different first-entry versus subsequent-dialog labels, hidden month fields after choosing a fixed date, an accessible Save name mismatch, premature interaction before an import confirmation appeared, a hidden editor after mobile navigation switched to the list, a closed action menu, and one detached reference element during a rerender. These were resolved from observed UI state. No uncertain mutating command was blindly repeated.

Task-level failures outside the browser stream are also recorded: an initial command used an unsupported absolute cwd; workspace inspection could not run its automatic Git-status process due to the shared process limit; and one local orchestration byte-count attempt used unavailable TextEncoder before any remote call. They receive no product deduction.

The first /docs/ addresses were corrected by the parent before opening products. This is an input correction. The discarded mobile Reply hypothesis and the preliminary text-scaling discrepancy are retained as resolved review-method observations.

## Deliverable and evidence map

- preregistration.md: frozen weights, anchors and adoption/world-class gates.
- inputs.json and inputs.md: task, frozen product addresses and initial URL correction.
- scores.json and phase1-frozen.json: exact scores, deductions, evidence and Phase 1 seal.
- evidence-index.md / evidence-index.json: complete original evidence inventory with sizes and recorded URLs.
- failure-chronology.md: every failed read/write attempt and its treatment.
- authored-inputs.json: every full fictional input, including code, long URL, saved bodies and drafts.
- chronology.jsonl: full operation/result/failure chronology.
- Native JSON, TXT, CSV, EML, decoded attachment files, screenshots, computed-font baselines, metrics and complete raw diffs.

All report and evidence files belong to the assigned review directories. No product or shared-service file was modified. Root filesystem usage was checked before browser writes and throughout the work and remained 76%, below the strict 80% limit. Owned browser profiles and runtime downloads are cleaned after closing the browser; original evidence is retained. Phase 2 remains unstarted until the parent explicitly authorizes it.
