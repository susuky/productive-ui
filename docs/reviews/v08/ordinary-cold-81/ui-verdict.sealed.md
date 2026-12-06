# Independent ordinary cold review 81 — sealed UI verdict

**Sealed: 2026-12-06 13:40:31 UTC.** Reviewer: ordinary-cold-81. Durable task: efcb35c0f1444bd5b23b7eb3a17566dc.

This record was completed after actual visible-UI use and before reading implementation source, earlier reviews, the shipped Productive UI skill, competitor documentation, or builders’ explanations. The rubric in `rubric.md` preceded first product navigation. These judgments remain fixed during the subsequent skill assessment.

## Verdict

| Product | Score | Would use for recurring relevant work | World-class actual experience in the stated task |
|---|---:|---|---|
| Stillwork | **94/100** | **Yes** | **Yes** — local client conversations and linked writing |
| 頁邊 Bookshop | **95/100** | **Yes** | **Yes** — local catalogue and reservation workstation |
| 慢日 Photography | **94/100** | **Yes** | **Yes** — photographic exploration and enquiry preparation/handoff |

These are strong, useful products. Their best quality is the continuity between a composed first view and dependable work with my own long data. I did not encounter a material core-task failure in the exercised workflows. Their remaining deductions concern specific visual finish, discovery and handoff details, rather than invented features outside their visible purpose.

“Daily use” means I would choose the product repeatedly for its relevant job. For the photography site that means using it when arranging shoots, rather than literally visiting a portfolio every day. World-class requires at least 90 points under the preregistered rubric and an exemplary, dependable actual task experience.

## Rubric and scores

| Category | Maximum | Stillwork | Bookshop | Photography |
|---|---:|---:|---:|---:|
| First-view visual craft | 15 | 13 | 15 | 13 |
| Hierarchy and coherence | 10 | 9 | 9 | 9 |
| Discoverability and task navigation | 10 | 9 | 9 | 9 |
| Complete realistic task | 20 | 19 | 20 | 20 |
| Editing and recovery | 15 | 15 | 15 | 15 |
| State continuity and portability | 15 | 15 | 15 | 15 |
| Responsive and accessible usability | 15 | 14 | 12 | 13 |
| **Total** | **100** | **94** | **95** | **94** |

## Stillwork: 94/100

I would use this for individual client notes, saved replies and linked working documents. Its quiet green/cream presentation makes long mixed-script writing comfortable. The narrow mobile document editor gives the text most of the screen while retaining back, preview, save status and document actions in a compact top bar. The product is much more convincing after entering actual work: client identity, conversation, reply and document form one useful working context.

I created 林若晴 / Rowan Lin, used `rowan.lin@example.com`, and authored the full Élan spring-reading event brief. The subject, message, Markdown document title and body, saved reply, identifiers and conversation/document relationship were retained. I used actual middle edits with native Undo and Redo, saved, previewed, navigated between sections, archived the conversation and used Undo. Empty search recovery and Analytics range changes worked.

The native workspace export was imported through the visible file input and final confirmation into a separate fresh context, then exported again. **Complete workspace equality passed**, including identities, links, replies, notes, draft/state fields and activity. After full browser closure, a new browser process started on about:blank, went offline before navigation, opened the product, and retained the exact exported workspace, full title and full body. No failed requests were recorded in that cold run.

The saved reply downloaded as an actual text file. Its complete body survived. Its recipient and subject are present in the workspace, while the plain-text handoff lacks that contextual header. The contact popup showed the full correct name and email.

### Deductions

- **−2, First-view visual craft:** The initial empty conversation form has an oversized dark contact slab and a largely empty message sheet. Its hierarchy is clear, but the visual balance is less finished than the later workspace. Reproduce: Open a genuinely fresh context at 1440×960. Evidence: `stillwork-first-1440.jpg`.
- **−1, Hierarchy and coherence:** The first Save changes the navigation composition from the initial top-level form to the denser workspace. The state change is understandable but produces a small orientation discontinuity. Reproduce: Create and save the first conversation, then compare the initial form and saved workspace. Evidence: `01_recon.py;02_start.py`.
- **−1, Discoverability and task navigation:** Creating a linked document requires discovering the conversation ellipsis menu; that useful connection is not apparent on first inspection. Reproduce: Open the saved conversation and its ellipsis menu, then create the linked document. Evidence: `04_deliver.py`.
- **−1, Complete realistic task:** The native downloaded reply text is complete, but contains the reply body without recipient or subject context. Reusing that file outside the workspace requires recognizing its context separately. Reproduce: Download the saved reply and read the actual text file. Evidence: `stillwork-reply-native.txt`.
- **−1, Responsive and accessible usability:** At 320px and 2× text the full contact name and short relative timestamp break onto uneven lines, weakening conversation-list scanning. Controls and content remain available. Reproduce: 320×780, genuine 2× original computed non-root text, conversation home. Evidence: `stillwork-matrix-home-320x780-2x.jpg`.

Primary functional evidence: `stillwork-import-comparison.json`, `stillwork-import-ui-values.json`, `stillwork-cold-offline-comparison.json`, the native workspace files and `stillwork-reply-native.txt`. Full original and edited text, Undo/Redo values, action snapshots and screenshots remain in the evidence directory.

## 頁邊 Bookshop: 95/100

This has the strongest first-view art direction of the three. The serif typography, cream surface, editorial grid and restrained illustrated covers make browsing feel like a small bookshop rather than a generic product catalogue. The featured title has real hierarchy, the secondary titles remain easy to scan, and the reservation entry is obvious without explanatory scaffolding.

I reserved **沿著河，慢慢走 ×2** and **巷子裡的植物課 ×1**, three copies for **NT$1,140**. I entered the same full bilingual identity and realistic long collection notes. Reservation **YB-0001** saved. I reopened the record, changed the pickup date to **2027-01-17**, inserted a middle edit in the note, exercised native Undo/Redo, saved, downloaded the receipt, marked pickup and used the visible Undo. The actual receipt contained the full note, exact identity, reservation number, date, quantities and total.

I also authored a new long bilingual catalogue title, **河口的慢時光：臺南與里昂的十二封信 / Letters from the Estuary — Élan**, author **林若晴・Étienne Laurent**, price **NT$680**, and a full original description. The product retained nine books and one reservation. Native import into a separate fresh context and re-export preserved **the entire data object**, including books, reservations, draft fields and next-identity counters. Full cold offline startup preserved exactly the same exported data.

The product actually delivered a local workstation record and downloadable receipt. Its confirmation names that workstation; its data menu explains browser-local storage. That is the scope I used and judged.

### Deductions

- **−1, Hierarchy and coherence:** The confirmation names the in-store workstation, while the browser-local storage model becomes explicit through the data menu. A first-time reader must connect those two pieces of information. Reproduce: Complete a reservation and then inspect the data menu. Evidence: `03_progress.py;04_deliver.py`.
- **−1, Discoverability and task navigation:** Catalogue maintenance and native backup/import are in the overflow entry; the primary reservation workflow is immediately visible, but these recurring staff tasks need exploration. Reproduce: From the shop first view, find catalogue maintenance and data export/import. Evidence: `04_deliver.py;08_complete.py`.
- **−3, Responsive and accessible usability:** The authored long bilingual book title extends across its decorative landscape cover and weakens title/author contrast; 2× cover text further competes with illustration. At narrow 2× widths the category filters wrap with less orderly spacing. The full catalogue title below the cover, reservation form and native date control remain usable. Reproduce: Create the authored Estuary book with the full supplied title, choose the river cover, search Estuary; also inspect home at 1440×960 and 320×780 with genuine 2× text. Evidence: `bookshop-authored-long-title.jpg;bookshop-matrix-home-1440x960-2x.jpg;bookshop-matrix-home-320x780-2x.jpg`.

The long-title cover defect is visible, but the complete title and author remain readable in the catalogue text beneath the artwork. It did not prevent searching or reserving the book. The date control retained its full date and calendar affordance at 320×780 and 390×480 under true 2× text.

Primary evidence: `bookshop-import-comparison.json`, `bookshop-cold-offline-comparison.json`, `bookshop-receipt-content.json`, `bookshop-native-receipt.txt`, workspace originals/imported/cold files, `bookshop-authored-long-title.jpg`, and the responsive matrix.

## 慢日 Photography: 94/100

I would use this to choose a photographic direction and prepare a thoughtful enquiry. The editorial composition, large Chinese type, warm neutral palette and image selection are coherent. Selecting reference images is meaningfully connected to the later enquiry; the form keeps the intent and the practical details together.

I filtered family work, opened a photograph, moved next and previous, closed with Escape, observed focus return to the original gallery button, and opened the native FAQ. I created a family enquiry for **five people**, fixed date **2027-02-13**, at home, with the full bilingual A4 family-album purpose and detailed requests. I selected **family-breakfast** then **family-kitchen**, and preserved that order. Native middle-edit Undo/Redo and saving retained every character.

The native JSON draft was downloaded, imported into a separate fresh context and re-exported. All semantic fields, full enquiry text and ordered reference identities matched. Import refreshed `updatedAt` and `savedAt`; that timestamp change was explicitly excluded from semantic equality rather than hidden. The saved UI fields and full generated enquiry also matched independently.

I downloaded an actual **.eml** addressed to **studio.review@example.com**. Its subject contained the full purpose and its decoded body matched the complete generated enquiry after normalizing CRLF line endings. I then clicked the actual native mail-draft action and observed the encoded `mailto:` entry with complete recipient, subject and body. No message was sent. This browser exposed `navigator.share` as undefined and showed no OS-share entry.

After closing the whole browser, I started from about:blank, set offline before the first product navigation, and recovered the complete enquiry. Scrolling the offline gallery loaded all nine visible images. Importing intentionally malformed JSON displayed an error and preserved the complete current enquiry.

### Deductions

- **−2, First-view visual craft:** The typography, whitespace and image composition are refined. The photographs provide less visual specificity for the strongly stated Tainan/street-arcade identity than the copy does, leaving the local art direction less distinctive. Reproduce: Inspect the initial hero and portfolio imagery beside the Tainan/street/home positioning. Evidence: `photography-first-1440.jpg`.
- **−1, Hierarchy and coherence:** Repeated concept/source-style captions add a layer of meta-information to a portfolio whose primary reading path is otherwise exceptionally clear. Reproduce: Read the hero caption, introductory divider and portfolio captions in sequence. Evidence: `photography-first-1440.jpg`.
- **−1, Discoverability and task navigation:** Draft JSON export/import is available through the enquiry overflow menu and requires discovery during a device-transfer task. Reproduce: Enter the enquiry form, find its ellipsis, download and import the native draft. Evidence: `04_deliver.py;05_edit_transfer.py`.
- **−2, Responsive and accessible usability:** At genuine 2× text the large hero headline splits the place name 台南 across lines and dominates the first screen; adjacent navigation labels become tightly separated. All destinations, content and native controls remain operable. Reproduce: Corrected about:blank-reset matrix, home at 1440×960 and 320×780, 2× original computed non-root fonts and numeric line-heights. Evidence: `corrected-photo/photography-matrix-home-1440x960-2x.jpg;corrected-photo/photography-matrix-home-320x780-2x.jpg`.

Primary evidence: `photography-import-ui-comparison.json`, original/re-export draft files, `photography-email-comparison.json`, `photography-handoff-original.eml`, `photography-mailto-full-comparison.json`, `photography-cold-offline.json`, `photography-offline-visible-images.json`, `photography-invalid-import-preservation.json`, and `corrected-photo/`.

## Responsive and text enlargement method

I inspected **1440×960, 390×844, 390×480 and 320×780**, with normal text and genuine **2×** non-root text, in home and active-task states. The browser page zoom, original root font size, page scale and native control appearance were preserved. Before enlargement the script captured each non-root element’s original computed font size and numeric line-height; it applied exactly twice those original values. Dynamic routes were reset before subsequent runs. The originals and computed results are retained.

I read the screenshots visually, including short-height forms and locally constrained native date controls. All valid matrix states retained page width equal to the viewport. Long single-line text inputs can scroll their editable value internally; I assessed that behavior together with native controls and full-content comparison, rather than treating every `scrollWidth` difference as a visual defect. Long textarea content remained accessible through native scrolling.

The tests include strong positive findings: Stillwork’s compact mobile editor, the bookshop’s full date/calendar control and bottom form actions, and photography’s short-height composition and complete date field. Text enlargement reveals the specific typography deductions listed above; it does not reveal a blocked primary action in the tested states.

## Preserved failures and corrected evidence

1. An initial Stillwork mobile navigation script used a desktop-only locator. The failed attempt remains. I inspected the mobile UI and used its actual summary dropdown.
2. An initial Stillwork import attempt selected the native file but stopped before the final **Import workspace** confirmation. I retained that attempt and then completed the import, followed by full re-export equality.
3. The first photography responsive script navigated between hash routes without clearing prior inline enlargement. Some task states were accidentally 4×. **Those measurements are invalid and did not affect any score.**
4. Correction script 12 failed with a Python syntax error before any UI operation. Its output remains.
5. Correction script 13 starts from **about:blank for every route**. For every normal/2× pair, original baseline values match exactly, the fonts and numeric line-heights double exactly, and root/zoom/appearance remain unchanged. All eight corrected photography viewport/state pairs have no page overflow. The corrected screenshots provide the photography responsive evidence used here.

Scripts, original data, native files, failed attempts and decisive screenshots remain under `.artifacts/ordinary-cold-81` and `evidence/v08/ordinary-cold-81`. No product source, real daily service or git state was changed.

## Seal boundary

Phase 1 ends with this Markdown and its companion JSON. The score, deductions, recurring-use choice and world-class verdict for all three products are now sealed. Phase 2 will assess the skill and current official comparator sources separately; it will not retrospectively change these product judgments.
