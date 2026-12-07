# Phase 1 — independent first-contact review

Reviewer: ordinary-cold-151. Date: 2026-12-07. Products: Stillwork, 頁邊, 慢日 MANRI.

## Verdict

All three products earn daily adoption for the workloads below. None earns world-class UI/UX under the thresholds sealed before first contact.

| Product | Visual craft /20 | Hierarchy /15 | Useful space /12 | Transactions /23 | Continuity /20 | Inclusive operation /10 | Total /100 | Daily adoption | World-class |
|---|---:|---:|---:|---:|---:|---:|---:|---|---|
| Stillwork | 16 | 12 | 8 | 20 | 20 | 8 | **84** | **Yes** | **No** |
| 頁邊 | 18 | 14 | 9 | 21 | 20 | 8 | **90** | **Yes** | **No** |
| MANRI | 18 | 13 | 9 | 21 | 20 | 9 | **90** | **Yes** | **No** |

These are judgments of the actual working interfaces with my own content. Continuity is unusually strong across all three. The remaining distance to world-class is primarily economical hierarchy, resilience of the composition to long content and large text, and predictable editing.

## Preregistered decision rules

The untouched preregistration is in `preregistration.md`; its pre-UI event is retained as E01. The rubric gave meaningful weight to first-glance craft and real transactions, not only geometry.

Daily adoption requires at least 80/100, transactions at least 19/23, continuity at least 17/20, no lost content or unfinishable ordinary flow, and essential actions operable at 390 px. World-class requires at least 95/100, every category at least 90% of its weight, no material workflow/data/accessible-text failure, and distinctive visual craft.

I used a new personal oral-history project rather than an existing test corpus: River Voices, involving Lucía Ferrer, 陳雨禾, João Costa and 佐藤紬. The same realistic project creates a reason to write, reserve books and prepare photography. The original long text contains schedules, route alternatives, questions, translation decisions, task lines, budget details and references, alongside ordinary short records.

Before this verdict was sealed I read no product source, earlier reviews, scores, builder rationale, fixture corpus, competitors or design skills. I read only the required WebCodex environment instructions. All product changes were made through the working UI; no product source, backend, configuration or database files were edited.

## Stillwork — 84/100

The cream, dark green and warm accent palette, serif reading face and restrained controls make a calm, coherent workspace. The native conversation-to-document relationship is especially useful: the interview preparation and its substantial working document remain connected after migration. The interface feels finished enough to use each day.

Its opening hierarchy is conversation-led. A large blank conversation workflow is the initial emphasis even when my first need is writing and organizing. Documents are discoverable, but switching between the two modes requires learning that emphasis. This costs hierarchy points.

The mixed document list reveals the main spatial weakness. Three ordinary notes occupy roughly 158 px each; the long-title note occupies about 268 px. Four records consume most of the desktop list. At 200% text on a phone, the complete 91-character multilingual title can dominate several screens before the working body. Controls remain reachable, but reaching the next useful piece of content requires too much movement. E02 shows the real long document beside the ordinary entries; the title was never shortened to improve the screenshot.

### Completed Stillwork workload

I created four documents, two conversations and two saved replies, then left a real document draft and a separate reply draft unfinished. The long document began at 4,069 characters, reached 4,177 after online edits and 4,248 after a further offline middle edit. The ordinary notes concern tea/printing, the rain route and book pickup. The rain-route draft is 230 characters; the unfinished reply is 118.

Actual keyboard middle insertion, Undo, Redo, Save and Reload were exercised. Full editor strings were inspected, including the ending and multilingual diacritics. A saved conversation links to the long document through the UI. Both conversations, all four documents, replies, drafts, IDs, relationships, list order and selection fields survive native export, fresh blank-browser import and re-export. The only complete-JSON difference is the expected `exportedAt` field. The cold-offline original export and edited offline fresh import show the same result. E03 contains native outputs and raw differences.

The editing weakness is reproducible: Ctrl+Z removes the final typed character instead of the phrase just entered. Ctrl+Shift+Z restores that character. This is a small but repeated cost in a writing product, so transactions receive 20/23. Successful full persistence and migration earn continuity 20/20.

## 頁邊 — 90/100

頁邊 has the clearest product identity and most direct navigation of the three: browse books, keep a selection, reserve it, then handle pickup. The paper-colored background, green actions, book artwork, typographic rhythm and ruled reservation desk work together. The desk communicates ordinary operational state without requiring an explanation.

I initially suspected the long note would create an excessively tall reservation row. Actual screenshots resolved that suspicion: the note is excerpted in the list and the full record is available through View. The long reservation row is around 260 px and the ordinary row around 173 px; both are visible on a normal desktop. This is effective information design, and it is not recorded as a failure.

The remaining space problem is the vertical stack on small screens at 200% text. Branding, navigation, page title and filters can consume nearly the full 390×480 or 320×568 viewport before the first record. Table labels and actions then feel crowded. The long title remains intact, so a cart with ordinary books beside it becomes a long reading sequence. E04 shows those actual mixed records.

### Completed bookshop workload

I created three catalogue books through the UI, retaining eight existing books for an 11-book working catalogue. One new book has a substantial bilingual title and a 625-character edited description; the ordinary new titles are 雨天的窗 and A Small Tea Table.

YB-0001 contains three books totaling NT$1,200, pickup/contact details and a 1,225-character collection note. YB-0002 contains two books totaling NT$830 and an ordinary short note. A third two-book cart remains an unfinished 1,309-character draft. That combination tests ordinary density and genuine lengthy content simultaneously.

Both completed reservations produced real downloaded TXT receipts. Their complete sizes were 2,484 and 594 bytes. After importing the actual native export into a fresh blank browser, both newly downloaded receipts were byte-for-byte identical to their originals. Full native comparison preserves catalogue fields, reservations, item relationships and order, status, IDs, unfinished cart, draft fields and next-ID state. Only `exportedAt` changes. E05 retains receipts and complete raw differences.

After the genuine offline restart, I read all saved data, edited the middle of the draft to 1,371 characters, edited the completed YB-0001 note to 1,294 characters, saved and reloaded both, and marked YB-0002 collected. These states survive a fresh offline import. The actual receipt downloaded for the offline-edited YB-0001 is also byte-for-byte identical after that import. The pickup action and its visible restore control work. The same character-by-character Undo behavior reduces editing quality; no reservation, receipt or catalogue data was lost.

## MANRI — 90/100

MANRI has an effective image-led first impression: the large photographic crop, quiet paper tone, restrained rust accent and generous serif title form a coherent visual voice. Selecting references and carrying them into a concrete inquiry connects browsing to a useful outcome. The inquiry form is the strongest responsive workflow here: its compact persistent Save, Send inquiry and Transfer actions stay accessible while substantial content is entered.

The desktop preview puts plan, cost, duration, people and selected references next to the form. On mobile, the hierarchy remains understandable. At 200% text, the homepage composition becomes much less economical: brand and headline grow above the image, supporting copy falls far below, and the narrowest layout gives the inquiry entry its own row. It is usable, but the large-text composition lacks the precision of its normal desktop form. E06 shows both.

### Completed photography workload

I selected three actual photographs: 巷口的日常, 手與土之間 and 午後，剛剛好. The inquiry specifies a family session, four people, January 2027, weekdays, a workplace setting, a substantial bilingual intended use, name/contact and a detailed narrative. Notes grew from 1,786 to 1,838 characters online and 1,907 after an offline middle edit. Save/Reload preserves the entire text and all selections.

I downloaded the actual native JSON, TXT and EML. Decoding the real MIME message produced a 4,006-byte text/plain part and a 3,291-byte application/json attachment named `manri-inquiry.json`. I imported that extracted native attachment into a genuinely blank browser state and exported again. Every JSON field is equal, the entire TXT is byte-identical, and the entire EML is byte-identical. The decoded text and attachment also match. E07 contains originals, decoded parts, re-exports and comparisons.

After the true offline restart, the original saved JSON matched exactly. The later offline edit survives Save/Reload and actual native EML-attachment import into a second fresh offline state. JSON fields, entire TXT bytes and entire EML bytes again match.

The visible credits explicitly identify a concept brand using reference photographs and name the original sources/photographers. I inspected the credits UI and saved the actual cached photo responses. All eight distinct rendered images are real JPEGs with positive dimensions, retained in E08; all 15 image elements on the offline page load from those resources after browser-process restart. This was verified from the actual displayed page and image bytes, not inferred from filenames.

## Editing finding shared by all three

Nine failed assertions in `checks.json` record the same Undo grouping behavior across online and offline fields. There are 56 explicit content/interaction checks: 47 pass and nine fail. The failures are not nine unrelated bugs. They cover Stillwork body, catalogue description, reservation note/draft and photography notes.

To distinguish the product behavior from the input method, I ran the same typing and Ctrl+Z sequence in a native blank textarea. Native Undo removes the whole just-typed phrase; the product fields remove its last character. The baseline, every full expected/actual failed string and subsequent successful Redo/Save/Reload are retained as E09. This matters most in sustained editing, but each ordinary transaction can still be completed and fully recovered.

## Visual and large-text method

I evaluated 1440×960, 390×844, 320×568 and 390×480 at normal text and actual 200% text. Browser zoom stayed 1 and the root font stayed 16 px. Each rendered element's own original computed font size and finite line height was doubled. A mutation observer applied the same treatment to newly mounted controls. I audited computed results and actually viewed the screenshots.

The final 48 verified primary captures cover six views: Stillwork conversation, Stillwork mixed documents/editor, bookshop cart, bookshop pickup desk, MANRI inquiry and MANRI homepage. Each has eight viewport/text combinations. Additional tests opened new bookshop record/edit dialogs, a Stillwork editor and the MANRI email-handoff dialog after scaling. Their computed-font audits report zero failures; finite line-height audits for the new controls also report zero failures. Keyboard Tab was exercised in the newly opened edit form.

Earlier screenshot attempts without forceful style precedence are retained, because some existing important declarations prevented complete doubling. The final files carry `-verified` and the final audits establish the intended scale. No long text was replaced, no ordinary neighboring record was removed, and no essential action was hidden to improve results.

No final capture has root horizontal overflow. The scores come from the viewed composition and completed tasks. Excessive vertical demand is still visible in Stillwork's title/list and in the bookshop/homepage headers under large text.

## True cold offline and complete continuity

All owned Chrome browser trees were closed, including the original and first fresh-import profiles. The retained process snapshot showed no Chrome children. I relaunched the same main profile to `about:blank`, enabled context offline before any product navigation, then visited each product.

An uncached request to the shared server failed with `net::ERR_INTERNET_DISCONNECTED`; `navigator.onLine` was false. The shared server remained running. A previously warmed app-shell-only profile was then launched at `about:blank` with offline enforced before navigation and no user records. Full edited native data were imported there.

For each product I read complete saved content, made a meaningful middle edit, exercised Undo/Redo, saved, reloaded, exported and imported the full original data into that fresh state. Complete recursive comparisons include fields, IDs, relationships, array order and all text. Stillwork and the bookshop differ only in the native export timestamp. MANRI has no JSON difference. E10 retains process proof, native outputs and every raw difference.

## Evidence interpretation and retained corrections

Two early MANRI header-comparison files report differences although their serialized text is the same. The cause was the comparison helper checking dynamic Python email-header object types. I retained those files and corrected the check to compare decoded header strings; both online/offline header differences are empty, and full EML byte equality independently passes. The explicit correction is in `manri-eml-byte-and-header-comparisons.json`.

Selector mistakes, delayed navigation assumptions and initial scaling attempts are retained in `driver-errors.txt` and the exact chronological driver source. They are not counted as product defects. Product Undo failures remain in the final result. No checksum, hash or invented integrity mechanism was introduced.

## Completion and cleanup

The review changed no product source and performed no git operation. All owned browser and Playwright processes are closed; no owned listening ports remain. The owned reproducible profiles/runtime directory was deleted after evidence and native files were retained. The shared server on port 19544 is still running. Root filesystem usage is 76% according to `df -P /`, below the 80% ceiling. E11 records cleanup.

The phase-1 rubric, verdict and evidence are sealed. No phase-2 contextual review was performed.


## Explicit score deductions

The category scores assess the observed experience. A single recurring issue can affect both appearance and use; the table explains the scope of each judgment.

| Product/category | Deduction | Observed reason |
|---|---:|---|
| Stillwork / craft | -4 | Calm materials and typography, but the long-title/list proportions and broad empty conversation surface weaken visual rhythm. |
| Stillwork / hierarchy | -3 | Conversation creation leads first contact; writing and organizing require discovering the separate Documents mode. |
| Stillwork / space | -4 | Four mixed notes use most of the desktop list; the complete long title consumes multiple narrow-screen views at doubled text. |
| Stillwork / transactions | -3 | Character-level Undo repeatedly interrupts the product's central sustained-editing task. Redo, Save and Reload work. |
| Stillwork / continuity | 0 | All fields, text, IDs, relationships, order and drafts survive complete native roundtrips and cold offline use. |
| Stillwork / inclusive operation | -2 | Large text stays operable but the oversized title creates excessive navigation distance before body editing. |
| Bookshop / craft | -2 | Strong normal-size identity; doubled text makes the table-label/action composition crowded and less balanced. |
| Bookshop / hierarchy | -1 | The mobile header/filter stack delays the first operational record. |
| Bookshop / space | -3 | That stack consumes most of the short viewport; intact long titles make the mixed cart require considerable scrolling. |
| Bookshop / transactions | -2 | Undo uses one-character steps in catalogue and reservation editing. Completed reservations and pickup actions work. |
| Bookshop / continuity | 0 | Entire native records, unfinished cart and actual receipt bytes survive import and cold offline edits. |
| Bookshop / inclusive operation | -2 | 200% text remains operable but record labels/actions crowd together and require longer vertical traversal. |
| MANRI / craft | -2 | The desktop photographic composition is coherent; doubled typography loses the balance between brand, title and image. |
| MANRI / hierarchy | -2 | The enlarged homepage headline and image push explanatory content and the next useful step far down the narrow screen. |
| MANRI / space | -3 | Long hero/title expansion and an additional inquiry-navigation row at the narrowest size use substantial vertical space. |
| MANRI / transactions | -2 | Inquiry Undo advances by character; saving, reference selection and actual MIME/native handoff are complete. |
| MANRI / continuity | 0 | All native fields and the complete TXT/EML bytes survive fresh import and offline editing. |
| MANRI / inclusive operation | -1 | Enlarged homepage and handoff typography need more traversal; persistent inquiry actions remain effective. |


## Exact nine keyboard observations

The expected Undo unit in each check was the just-typed phrase. Actual Ctrl+Z reduced the edited string by one character; Ctrl+Shift+Z restored that character and the entire edited state. Both commands execute. The finding is transaction granularity, and the review scores the resulting editing friction.

| Check | Before insertion | After one Undo | After Redo | Text still inserted after Undo |
|---|---:|---:|---:|---|
| `stillwork-middle undo` | 4069 | 4137 | 4138 | `Revised: use the community kitchen doorway for the second rest stop.` |
| `stillwork-middle-no-newline undo` | 4138 | 4176 | 4177 | `[Check chair height before recording.]` |
| `book-description undo` | 570 | 624 | 625 | `Editorial revision: preserve the original place names.` |
| `reservation-middle undo` | 1182 | 1224 | 1225 | `Updated collection window: 16:30 to 17:00.` |
| `manri-middle undo` | 1786 | 1837 | 1838 | `Revision: keep the tea break after the first scene.` |
| `stillwork-cold-middle undo` | 4177 | 4247 | 4248 | `Offline revision: move the opening interview to the sheltered doorway.` |
| `bookshop-cold-draft-middle undo` | 1309 | 1370 | 1371 | `Offline update: one reader now needs the large-print handout.` |
| `bookshop-cold-record-middle undo` | 1225 | 1293 | 1294 | `Offline correction: pickup will be at 16:45, with a folding trolley.` |
| `manri-cold-middle undo` | 1838 | 1906 | 1907 | `Offline revision: use the west window if the eastern light is harsh.` |

Every Redo comparison passes. All later Save/Reload comparisons preserve the full expected edited content. The complete before/after strings are in `checks.json`; `undo-observations.json` records exact changed spans and offsets.

### Native textarea comparison

In the same browser engine, a blank native textarea contained `The river runs through the city.`. A middle insertion produced `Thesmall thoughtful  river runs through the city.`. Ctrl+Z returned `The river runs through the city.`; Ctrl+Shift+Z returned `Thesmall thoughtful  river runs through the city.`. This native transaction removes/restores the whole insertion in one step. The exact driver cell and baseline JSON are retained.
