# Ordinary cold review 103 — Phase 1

## Frozen decision

| Product | Beauty / hierarchy (20) | Core journey (25) | Content / portability (25) | Viewports / 2× text (20) | Cold offline (10) | Total | Preregistered world-class result |
|---|---:|---:|---:|---:|---:|---:|---|
| Stillwork refinement 43 | 20 | 25 | 25 | 18 | 10 | **98** | **Pass** |
| Bookshop refinement 6 | 18 | 20 | 25 | 18 | 10 | **91** | **Fail: below 92** |
| Photography refinement 9 | 20 | 16 | 25 | 20 | 10 | **91** | **Fail: score, core-category floor, studio handoff gate** |

Stillwork completed the most convincing end-to-end working session. Its conversation, linked document, second document, reply, import and cold offline continuation retained the full content and relationships. The remaining observed defect is clipped desktop navigation text at true 2×.

The bookshop supports the reservation and collection-management mechanics well. A new reader receives no pickup address or opening hours in either the storefront or the reservation document. Its narrow 2× reservation layout also spends a large fraction of the width on the cover column, turning a long title into a tall, narrow text strip.

The photography site gives a strong first impression and preserves a detailed inquiry, references, native photographs and credits. Its primary call to send an inquiry asks the visitor to supply the studio's recipient email. The product does not provide that address in the observed storefront or inquiry flow. I supplied a synthetic recipient solely to exercise the native EML export; the product did not route the inquiry to its own studio.

These scores are independent Phase 1 decisions. They were set before reading the shipping skill, competitor material, prior reviews or other reviewers' conclusions.

## Preregistered method and decision rule

The declaration was written at **2026-12-06T18:25:20.329Z**, before the first product navigation. See [preregistration.json](preregistration.json) and [preregistration.md](preregistration.md).

The five categories above total 100. World-class requires **at least 92**, **at least 80% in every category**, and all five gates:

1. Finish the core task through native, visible UI without changing the product.
2. Preserve the complete long text through middle editing, save/reload and applicable native export/import.
3. Preserve native payload IDs, relationships and ordering in a fresh profile.
4. Retain work and native images/credits after closing the entire browser and starting a new browser offline before its first navigation.
5. Keep essential actions reachable in the sampled normal and true-2× states. Non-finite numeric measurements remain explicitly unknown.

The declared deduction bands were 8–15 for critical lost data or a core task block, 3–7 for an impaired task or inaccessible action, and 1–2 for friction or a visual defect. One root issue is deducted in one category.

The only initial product inputs were:

- Stillwork: `http://127.0.0.1:19544/studies/stillwork/refinement-43/demo/`
- Bookshop: `http://127.0.0.1:19544/studies/plain-brief-bookshop/refinement-6/`
- Photography: `http://127.0.0.1:19544/studies/plain-brief-photography/refinement-9/`

The mandatory WebCodex workflow skill and applicable root workspace instructions were read. Product source, README, ProductiveUI guidance, patches, existing reviews, design rationales, competitors and other agents' results were not read. Native public product pages, DOM, form values, downloaded files and screenshots were the review surface.

The WebCodex plugin inventory offered no browser plugin. One persistent Node worker used the workspace's existing Playwright installation. No dependency or repository copy was created, and no product file was edited.

## Scenario and complete inputs

The common scenario was a winter Tainan photography and independent-publishing exhibition. A coordinator hands off a long bilingual/multilingual production plan to collaborators, reserves books for the event, and prepares a detailed studio inquiry.

The base message is 2,686 JavaScript string units, arranged as twelve meaningful sections. It contains Traditional Chinese, English, Japanese, Arabic, accented names, punctuation, emoji, a full URL, timing, reader-contact context, image rights, pickup instructions, ordered work and an explicit ending marker. The text was never shortened to make a layout or export pass.

The native interactions used:

- Coordinator: 林季安 / Anaïs Chen.
- Reply and documents with the entire plan; the first document was natively related to conversation ID 1.
- A long multilingual book title, long description, recommendation, author, category, price and the product's native cover.
- A reservation of three titles in native order, quantities 2 / 1 / 1, total NT$1,840, date 2026-12-19 and the full note.
- A collected first reservation plus a pending second reservation for 美月 / Mizuki.
- A personal-brand photography plan with people count, month, fixed date, workplace location, long intended usage, full notes, name and contact.
- Two photography references in the native chosen order: `brand-hands`, then `portrait-smile`.

The initial text appears in `evidence/v08/ordinary-cold-103/original-inputs.json`; all final full fields appear in `all-inputs-final.json`. The middle edit changed the first 14:20 to 14:40. A later real continuation of the Stillwork document changed that 14:40 to 14:45 and saved it at 390×480 true 2×. The latest pre-offline export includes that continuation.

## Native task and portability results

### Stillwork

I created a conversation, reopened its edit dialog through its visible menu, edited the middle of the full message and exercised native keyboard Undo and Redo. Undo restored the complete original and Redo restored the complete edited version. Save and reload preserved the full message.

I saved a full reply, created the conversation's document through the native action and created a second document. The document's visible Undo and Redo controls restored the entire respective values. Save and reload preserved both title and body. The document toolbar's mobile Reply action was also operated: it correctly opened the conversation and focused the reply textarea within the 390×480 viewport.

The available native formats exercised were **reply TXT**, **notes JSON** and **workspace JSON**. The reply is not EML: its native suggested filename was `stillwork-reply-1-1.txt`. A test artifact initially used the wrong extension and was subsequently renamed without changing its bytes.

Fresh-profile notes import followed the native file input and confirmation. Re-exported notes and conversations had **zero recursive differences**. A separate fresh profile imported the workspace through Backup and its confirmation; the re-exported workspace also had **zero differences**, including notes, conversation/reply state, IDs, links, activity and array order. The note order was [2, 1]; note 1 retained conversationId 1.

The mobile 2× document edit and Save produced the later offline baseline. Its cold offline re-export had **zero workspace differences**.

Evidence:

- `stillwork-reply.txt`
- `stillwork-notes.json`, `stillwork-notes-reexport.json`, `stillwork-notes-import-diff.json`
- `stillwork-workspace.json`, `stillwork-workspace-reexport.json`, `stillwork-workspace-import-diff.json`
- `stillwork-before-offline.json`, `stillwork-cold-offline.json`, `stillwork-cold-offline-diff.json`
- `stillwork-short2x-save.jpg`, `stillwork-mobile-reply-route.jpg`

### Bookshop

I added the custom book through the native book editor, using all relevant native fields. The long description's middle edit, keyboard Undo and Redo, Save, reload and reopened detail all retained the exact full text.

I reserved the custom book, a second title and a third title in that order. The custom title's quantity was increased to two. The full reservation note survived middle editing, native keyboard Undo/Redo, closing, reload and reopening the reservation drawer. Native submit was completed at 390×480 true 2×.

The native TXT contained the complete long title and complete note. The collection-management flow marked the first reservation collected, visibly undid that action, and marked it collected again. A second pending reservation was then created with its own name, date, title and complete note.

The native JSON held nine books and two reservations with different collection states. A fresh profile imported through the native file input and “匯入並取代” confirmation. The complete `.data` object had **zero recursive differences** after re-export: custom book, descriptions, reservation IDs, states, item order, quantities, draft and next counters all matched. The cold offline re-export also had **zero differences**.

Evidence:

- `bookshop-reservation.txt`
- `bookshop-backup.json`, `bookshop-reexport.json`, `bookshop-import-diff.json`
- `bookshop-cold-offline.json`, `bookshop-cold-offline-diff.json`
- `bookshop-short2x-submit.jpg`, `bookshop-long-reservation-list.jpg`

The long reservation did not bury the pending reservation's View action in the desktop management list. Its recorded position was y=429.08 with a 44×44 box in the 1440×960 viewport. The suspected list-height issue was therefore not scored as a failure.

### Photography

I chose two reference photographs through the native favorite controls, opened a work detail and used its inquiry action. I filled the complete personal-brand inquiry, including date, people count, usage and notes. The long note's middle edit, native keyboard Undo/Redo, Save draft and reload all retained the exact field content.

All available inquiry formats were exercised: native TXT, draft JSON and EML. The EML contains a MIME text part and a JSON attachment. Decoding its native base64 parts confirmed the full notes and full intended usage; the attached JSON differed from the immediately preceding draft only in save timestamps.

The fresh profile imported the native JSON directly through the native import control. All user fields, reference IDs and reference order matched. **Two metadata values changed on re-export: `/updatedAt` and `/savedAt`.** The original and imported files plus exact diff are retained. The same timestamp-only behavior occurred on the later offline export. This is an explicitly observed metadata rewrite; I did not label the entire serialized payload identical. The preregistered content/identity/order gates pass because the complete user data and relationships are preserved.

At 390×480 true 2×, I opened the handoff dialog, restored a normal baseline for the newly inserted elements, reapplied doubling, supplied a synthetic recipient and downloaded the EML through the visible native control. No message was sent.

I followed the native credits page and the “完整素材清單 JSON ↓” link. That link navigated to raw attribution JSON instead of producing a browser download event. Its actual native response was retained in `photography-assets.json`.

Evidence:

- `photography-inquiry.txt`, `photography-inquiry.eml`, `photography-short2x.eml`
- `photography-eml-part-0.txt`, `photography-eml-part-1.json`
- `photography-draft.json`, `photography-reexport.json`, `photography-import-diff.json`
- `photography-cold-offline.json`, `photography-cold-offline-diff.json`
- `photography-assets.json`, `photography-assets-native-navigation.jpg`
- `photography-credits-online.txt`, `photography-credits-offline.txt`

## Four sizes and true text doubling

The representative states were the Stillwork long document, the bookshop full reservation drawer and the photography full inquiry. Each was observed at 1440×960, 390×844, 320×568 and 390×480, at normal and true 2×. This yields 24 accepted state/size/mode records. The eight original Stillwork records from the first meter implementation are also retained.

For each size, the harness first removed its own stylesheet and attributes, waited for the normal layout, then captured computed font size, line height and native appearance for **every nonroot Element**, including SVG elements. It used a constructed stylesheet in `adoptedStyleSheets` to apply twice each original finite font size and twice each original numeric line height. The root remained 16px with zoom 1. It waited 800ms after applying the sheet before measurements. Product CSS and files were not changed.

| Accepted representative state | Elements | SVG elements | Finite font mismatches at 2× | Finite line-height mismatches at 2× | Original nonnumeric line heights | Native appearance changes | Horizontal page overflow |
|---|---:|---:|---:|---:|---:|---:|---:|
| Stillwork document v2 | 240 | 34 | 0 | 0 | 1, hidden | 0 | 0 |
| Bookshop reservation | 353 | 98 | 0 | 0 | 12, hidden | 0 | 0 |
| Photography inquiry | 439 | 4 | 0 | 0 | 36; 6 visible | 0 | 0 |

Counts were stable across the four sizes for each state. The photography visible unknowns were three spans and the native service, timing and location selects. Their computed line height was `normal` before and after. Their numeric line-height doubling result is **unknown**, not a pass. Their finite font sizes were correctly doubled, native appearance was unchanged, and the visible controls remained operable.

The first Stillwork meter had insufficient selector specificity for three hidden elements. Its original failure is kept. A revised high-specificity constructed stylesheet was then measured against every element and produced zero finite mismatches. This corrected the measurement method, not the product.

The screenshots show two scored responsive defects: clipped Stillwork desktop navigation labels at 2×, and the bookshop's very narrow long-title column at 320px 2×. The latter's submit box was measured at y=2619.66 in the unscrolled document; the task remained reachable through native scrolling.

Accepted per-element data and screenshots use these filename patterns:

- `stillwork-document-v2-{width}x{height}-{normal|true2x}.{json|jpg}`
- `bookshop-reservation-{width}x{height}-{normal|true2x}.{json|jpg}`
- `photography-inquiry-{width}x{height}-{normal|true2x}.{json|jpg}`

The compact aggregate is `viewport-summary.json`. The full finite and unknown measurements are in each JSON, rather than inferred from screenshots.

## Fully closed browser and cold offline continuation

After native imports and ordinary online use, I closed the entire browser. I launched a new persistent browser using the imported profile with `offline:true` and also set its context offline **before the first navigation**. The evidence records this boundary, `navigator.onLine=false`, subsequent native exports and image observations.

Stillwork and bookshop's cold offline exports matched their latest baselines exactly. Photography retained every user field and ordered reference; its export regenerated the two save timestamps as already described.

All fourteen native photography image elements ultimately reported complete=true with positive natural dimensions. One offscreen image initially reported complete=false despite having natural dimensions. That original result was retained; after ordinary native scrolling into view, it completed offline. No failed network request was recorded in the offline session. Native credits text was exactly equal online and offline, including photographer names and licensing/attribution material.

The evidence is in the `*-cold-offline*` files, `photography-credits-*` files and timestamped `actions.json`.

## Exact deductions and reproduction

| ID | Product / category | Deduction | Reproduction and observed consequence |
|---|---|---:|---|
| SW-01 | Stillwork / responsive | −2 | Open Documents at 1440×960 with the recorded true-2× method. The fixed 190px sidebar clips the Stillwork wordmark and “Conversations” label while its button remains reachable. Screenshot: `stillwork-document-v2-1440x960-true2x.jpg`; the navigation button is 162px wide. This is a visible text-clipping defect, not lost data. |
| BK-01 | Bookshop / beauty and hierarchy | −2 | Inspect the initial desktop catalog. The covers share the same repeated “頁邊選書” label, type treatment and title/author composition, so separate books read as a single house series. This is my visual judgment: book-level distinction is weaker than the otherwise coherent shop identity. Screenshot: `bookshop-first.jpg`. |
| BK-02 | Bookshop / core journey | −5 | Complete a reservation and open the native TXT. It includes reservation number, date, reader, contact, titles, quantities and total, but no pickup street address or opening hours. The observed complete storefront also supplies neither. A first-time reader needs another source to plan collection. Evidence: `bookshop-reservation.txt` and “book pickup handoff information” in `actions.json`. |
| BK-03 | Bookshop / responsive | −2 | Open the full reservation drawer at 320×568 true 2× with the supplied long title. The left cover column and right remove control leave a narrow central title strip, producing a tall stack of short Chinese lines and pushing quantity/form controls far down. Scrolling and submit still work. Screenshot: `bookshop-reservation-320x568-true2x.jpg`. |
| PH-01 | Photography / core journey | −8 | Fill an inquiry, then activate “寄送詢問”. The handoff dialog presents an empty “收件者 Email” and asks for the photographer or collaborator's address. No studio email was available in the observed storefront or inquiry. A visitor cannot route the inquiry to this studio from the product's supplied information. I supplied `studio+ordinary103@example.org` only for the export test. Evidence: “photo recipient discovery” and “photo recipient routing” in `actions.json` plus the native EML. |
| PH-02 | Photography / core journey | −1 | Follow credits → “完整素材清單 JSON ↓”. It opens raw JSON in the current tab instead of the implied download interaction. The JSON is complete and was retained. Evidence: `photography-assets-native-navigation.jpg`, `photography-assets.json`. This is a small handoff/presentation mismatch. |

No other deduction is implied. The first-impression scores for Stillwork and photography are full marks in this rubric: hierarchy, restrained color, reading rhythm and primary action emphasis were clear in the actual screenshots. The visual scores express this reviewer's judgment; the mechanical preservation results come from full comparisons.

## Gate accounting

| Preregistered gate | Stillwork | Bookshop | Photography |
|---|---|---|---|
| Native core task finished | Pass | Pass: reservation and collection-state workflow completed | **Fail: intended studio recipient is not supplied** |
| Complete long text through edit/save/reload/native transfer | Pass | Pass | Pass |
| Native IDs, relationships and order through fresh import | Pass | Pass | Pass; only two save timestamps regenerate |
| New browser offline before first navigation | Pass | Pass | Pass, including all native images and credits |
| Essential sampled actions reachable; nonnumeric measurements explicit | Pass with label-clipping deduction | Pass with narrow-title efficiency deduction | Pass; six visible numeric line heights remain unknown |

The bookshop's digital reservation and collection-management gate passes; missing physical pickup context is the separately scored impaired journey. Photography's core gate fails at its own studio handoff. Both are below the 92 total threshold. Stillwork clears the predefined threshold and category floors.

## Retained failures and operator corrections

Original unsuccessful observations are retained in `actions.json`, the per-element v1 measurements and `worker-transcript-phase1.log`.

- An initial absolute workspace cwd was rejected by the tool. Using the supported relative cwd resolved it.
- An attempt to activate Stillwork's hidden edit control before opening its menu timed out. The visible menu route worked.
- The first text-doubling selector missed three hidden Stillwork elements. The original records remain alongside the corrected meter's records.
- The photography attribution link produced native navigation, so a download-event wait timed out. Its real navigation and JSON were subsequently captured and classified as PH-02.
- Bookshop import left its dialog open. Attempting a background control was correctly intercepted; closing/using the dialog resolved the test action.
- A Stillwork text locator matched both a document row and table-of-contents entry. The strict locator failure fired no product action; the native row target then worked.
- One offline offscreen photograph was not complete at the first instant. Native scrolling resolved it, with the original observation preserved.
- Searching raw EML for the full note returned false because its MIME parts were base64 encoded. Decoding those native parts verified the complete note and JSON attachment.
- The Stillwork TXT was initially assigned an EML evidence extension by the test. It was renamed to TXT, and the native suggested filename and correction are recorded.

These errors do not reduce product scores beyond the explicitly identified real link behavior in PH-02.

## Scope, cleanup and evidence

All deliverables are under `docs/reviews/v08/ordinary-cold-103/` and `evidence/v08/ordinary-cold-103/`; review-only scripts were under `.artifacts/ordinary-cold-103/`.

The root filesystem was 77% during testing and 76% after cleanup, below the strict 80% ceiling. The three private browser profiles were closed and deleted. The shared server on 19544 was left running. No product, repository dependency, git state, training-atlas/kanso material, database/backend configuration or other agent artifact was changed.

The machine-readable frozen decision is [phase1-frozen.json](phase1-frozen.json). The native files, complete input, screenshots, per-element measurements, timestamped actions and worker transcript form the Phase 1 evidence. No file in this frozen Phase 1 will be revised in response to later competitor or shipping-skill material.
