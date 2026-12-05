# Ordinary Cold 32 — sealed Phase 1 UI review

## Decision

Coffee and Pottery qualify as world-class small products for the jobs exercised in this review. Gear is useful enough to adopt, with a recurring keyboard interruption and excessive introductory space on the shortest enlarged-text screen. Stillwork is a strong local reading/editor implementation whose product identity and read/write transitions feel unfinished.

| Product | First encounter / 15 | Daily tasks / 25 | Data / 20 | Responsive / 20 | Accessible interaction / 15 | Craft / 5 | Total / 100 | Would I adopt? | World-class? |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- | --- |
| Coffee / 回甘 | 15 | 25 | 20 | 20 | 13 | 5 | **98** | Yes, for a personal brewing journal | **Yes** |
| Pottery / 土間 | 15 | 25 | 20 | 20 | 15 | 5 | **100** | Yes, for a small studio's local class roster | **Yes** |
| Gear / 借光 | 15 | 25 | 20 | 18 | 11 | 5 | **94** | Yes, for occasional personal lending | **No** |
| Stillwork workspace | 13 | 24 | 20 | 20 | 11 | 4 | **92** | Documents: yes for local drafting. Combined workspace: no for my daily work | **No** |

Scores follow the [protocol recorded before opening the products](protocol.md). The world-class decision requires at least 90, no unresolved common-task blocker or silent data loss, and a daily experience competitive with excellent finished tools. Gear and Stillwork do not meet the final experience criterion. Pottery incurred no deduction in the declared journeys.

Phase 1 is sealed before reading implementation, design skills, prior reviews, rankings, or another evaluator's evidence. The only skill read was the required operational WebCodex task skill. All observations came from rendered pages, DOM/accessibility information, and native exports. No application code was changed.

## Exact deductions

Each incident is charged once, to the category shown.

| ID | Product and deduction | Observed incident | Practical consequence and evidence |
| --- | --- | --- | --- |
| C1 | Coffee, accessible interaction **−2** | Saving an existing cup returns focus to the global `#newNote` button, “記一杯”. All ten viewport/scale save observations record this. Escape from the editor returns to “編輯” correctly. | A keyboard user editing the current cup is moved to the creation action instead of continuing with that cup. Focus remains on a visible control. [Matrix with save focus](../../../../evidence/v08/ordinary-cold-32/coffee-matrix.json), [dialog keyboard trace](../../../../evidence/v08/ordinary-cold-32/keyboard-modal-results.json). |
| G1 | Gear, accessible interaction **−4** | Keyboard Enter on “儲存修改” closes the editor and leaves `document.activeElement` at BODY. Eight subsequent Tab presses are required to reach the edited item. | Every keyboard edit breaks continuity with the loan being managed. This occurred in the explicit keyboard trace and all ten matrix saves. [Complete trace](../../../../evidence/v08/ordinary-cold-32/keyboard-save-focus.json), [post-save screen](../../../../evidence/v08/ordinary-cold-32/gear-keyboard-save-focus.png). |
| G2 | Gear, responsive reading/touch **−2** | At 390×420 with real 2× text and one outstanding loan, the initial viewport contains the brand, navigation, the large two-line question “器材在誰手上？”, and the creation action. The actual borrower/item row is below the fold. | The initial screen asks the question but requires scrolling to reveal its one available answer. The heading consumes useful short-screen space. [Actual screen](../../../../evidence/v08/ordinary-cold-32/gear-attempt2-short-2x-main.png). |
| S1 | Stillwork, first encounter/orientation **−2** | The browser title identifies “Stillwork — Local Conversations and Documents”, while the visible workspace brand is “productiveui”. | The workspace presents two product identities, weakening recognition and the feeling of a finished standalone tool. This deduction uses the workspace itself; the incorrectly supplied entry-page label is recorded separately below. [First screen](../../../../evidence/v08/ordinary-cold-32/stillwork-first-desktop.png), [title and initial DOM observations](../../../../evidence/v08/ordinary-cold-32/journey-observations.json). |
| S2 | Stillwork, daily task quality **−1** | Preview and Write are both inside Document actions. In the exercised read/edit loop, each change requires opening the menu and selecting the mode command. | Reading and editing the same note involves repeated menu trips, while less frequent formatting controls remain visible. [Document screen](../../../../evidence/v08/ordinary-cold-32/stillwork-attempt2-desktop-normal-main.png), [actual mode-command trace](../../../../evidence/v08/ordinary-cold-32/keyboard-save-focus.json). |
| S3 | Stillwork, accessible interaction **−4** | Keyboard Preview and Write leave focus on `#preview-note` inside the now-closed menu. The next Tab lands on `#notes-search` in both directions. | The user has to navigate back to the document after asking to read or write it. This is a distinct focus-continuity problem from the extra menu step in S2. [Complete trace](../../../../evidence/v08/ordinary-cold-32/keyboard-save-focus.json), [post-preview screen](../../../../evidence/v08/ordinary-cold-32/stillwork-keyboard-preview-focus.png). |
| S4 | Stillwork, visual craft/identity **−1** | A single saved note is labeled “1 notes”; the inbox likewise uses “1 conversations”. | Small, prominent count labels retain unfinished grammar in an otherwise carefully arranged interface. [Document count](../../../../evidence/v08/ordinary-cold-32/stillwork-attempt2-desktop-normal-main.png), [inbox state](../../../../evidence/v08/ordinary-cold-32/stillwork-inbox-desktop-normal-main.png). |

No points are deducted for the original automation failures, the reviewer's initial interpretation of Pottery as an object journal, normal scrolling, export timestamps changing, or the deliberately neutralized native-control appearance during 2× testing.

## First impression, daily use, and adoption

### Coffee / 回甘

The first screen gives me a recognizable coffee notebook immediately. Warm paper, dark green selection, restrained rust accents, and Chinese serif headings support the subject. The sample cups are visibly marked as demonstrations. The list answers what I drank, when, how, and whether I liked it; the selected cup shows the actual recipe without requiring a separate recipe page.

I created “陳家週末手沖 · Río Azul 2026” with a multilingual origin/roaster, 18 g coffee, 288 g water, 93°C, 2:45, grinder setting, brewing steps, an original flavor, a four-star rating, a favorite flag, and a multiline tasting note. The displayed 1:16 ratio matched those values. I then appended a cold-drink observation, saved, closed the tab, reopened the app, and found the edit intact. Removing the demonstrations left my own cup intact. Search found Anaïs, a missing search showed an empty result, and clearing the search restored the cup. Archive and Undo worked.

On a 390px phone the selected cup remains easy to read: title and provenance first, then taste and preference, then the recipe. Large text wraps naturally; the actual recipe ending remains reachable even in the short phone viewport. Dates and numeric fields remain usable at 320px with doubled text.

I would adopt this for my own brewing journal. Its domain choices save me work: recipe quantities, calculated ratio, taste notes, and the “worth drinking again” decision coexist naturally. C1 is a small but real interruption for keyboard editing. The product still meets my world-class criterion for this focused job.

Evidence: [desktop cup](../../../../evidence/v08/ordinary-cold-32/coffee-desktop-normal-main.png), [phone cup](../../../../evidence/v08/ordinary-cold-32/coffee-phone-normal-main.png), [matrix](../../../../evidence/v08/ordinary-cold-32/coffee-matrix.json), [daily recovery](../../../../evidence/v08/ordinary-cold-32/daily-recovery-results.json).

### Pottery / 土間

The interface immediately establishes that this is a class scheduler: month navigation and class list on the left, selected course and registration roster on the right. Capacity, time, and waiting status appear together. The quiet clay palette and bowl mark fit the studio context without making administrative information decorative.

My inputs were prepared before seeing the product. I initially prepared an object-journal scenario about a 350 ml tea vessel, then adapted the same scenario to the visible class workflow. The original and adapted inputs are both retained. I created “雨後茶海・Shizuku 手捏課” for December 12, 14:00–16:30, capacity two; added 林書禾 / Anaïs, Zoë 陳, and 白露 / Luca; and added a deposit note to the first registration. The third student was placed on the waiting list with a clear separate visual block.

The strongest part is the state model as experienced in the UI. Canceling an enrolled student freed a place, kept the waiting student waiting, and exposed an explicit promotion action. That makes sense for a teacher who needs to contact the next person before confirming the place. Undo restored the original two enrolled/one waiting state. Searching Luca located the class. Class and student edits persisted after closing and reopening.

On mobile, the roster becomes readable student blocks with names, phone numbers, notes, and actions. On desktop, the same information remains a compact table. The long multilingual class title, student names, course notes, and registration notes survived every size and text-scale case. The enlarged native date/time fields were fully readable.

I would adopt this for a small studio's local class roster. The core questions—when is the class, how many places remain, who is enrolled, who is waiting, and what do I need to remember—are answered in the working layout. This run produced no chargeable fault, and the daily experience meets my world-class criterion.

Evidence: [desktop roster](../../../../evidence/v08/ordinary-cold-32/pottery-desktop-normal-main.png), [phone roster](../../../../evidence/v08/ordinary-cold-32/pottery-phone-normal-main.png), [matrix](../../../../evidence/v08/ordinary-cold-32/pottery-matrix.json), [2× native time](../../../../evidence/v08/ordinary-cold-32/pottery-narrow-2x-native-time.png).

### Gear / 借光

The initial lending form makes the first useful action obvious: identify the borrower and the item. After creating a loan, the main list answers who has the gear and when it should return. The camera/aperture identity is specific and restrained.

I recorded “X‑T5 / 北海岸夜攝套組” for 林書禾 / Anaïs, with a December 12 due date and handover details. I edited the note to confirm the quick-release condition and second battery level. The updated note survived closing and reopening. A native return confirmation correctly changed the outstanding-loan view to its empty state; Undo restored the loan. Search by Anaïs worked.

The loan detail and editor remain usable with 2× text. Both the 320px and short-phone reading endpoints were reached with actual wheel input inside the dialog body. The apparent first-pass failures were wheel placement errors over the fixed footer.

I would adopt Gear for occasional personal lending. I would hold off on frequent keyboard-based use until G1 is repaired. Eight tabs to reconnect with the just-edited loan is enough repeated friction to keep this version below my world-class daily-experience standard. G2 also makes the shortest enlarged-text screen less useful than it could be.

Evidence: [matrix](../../../../evidence/v08/ordinary-cold-32/gear-attempt2-matrix.json), [keyboard trace](../../../../evidence/v08/ordinary-cold-32/keyboard-save-focus.json), [320px actual reading end](../../../../evidence/v08/ordinary-cold-32/gear-narrow-2x-reading-body-scroll.png), [short-phone actual reading end](../../../../evidence/v08/ordinary-cold-32/gear-short-2x-reading-body-scroll.png).

### Stillwork workspace

The workspace is calm and legible. The desktop split view supports finding a record and reading it without losing context. On a phone it switches to a focused detail view. The document reading view handles long mixed Chinese/English paragraphs particularly well; the note outline remains useful on desktop.

I created a conversation titled “沿海慢走：A field note for a rainy Saturday” with a bilingual coastal-walk body and an explicit end marker, saved a reply with Control+Enter, then created a document from the same material. I added an original heading and a final edited observation, saved, closed, reopened, and read the stored content again. Archive/Undo and search worked. The supplied inbox workflow was also exercised at all ten viewport/scale combinations, including Reply focus and editing/saving the conversation.

At 390×420 with doubled text, the actual original-message ending was readable under the compact conversation header. The conversation editor brought the end of the long textarea and its Cancel/Save controls into view. The rendering and persistence are strong.

I would use Documents for local drafting. I would not adopt the combined workspace for my daily work today: manually maintaining conversation records and saved replies adds a workflow I do not currently need, while the product's identity and read/write transitions still feel like a demonstration environment. The scores recognize the strong implementation of the exercised operations. S1–S4 keep the overall daily experience below the world-class criterion.

Evidence: [desktop document](../../../../evidence/v08/ordinary-cold-32/stillwork-attempt2-desktop-normal-main.png), [document matrix](../../../../evidence/v08/ordinary-cold-32/stillwork-attempt2-matrix.json), [inbox matrix](../../../../evidence/v08/ordinary-cold-32/stillwork-inbox-matrix.json), [short-phone actual ending](../../../../evidence/v08/ordinary-cold-32/stillwork-inbox-short-2x-reading-end-corrected.png), [short-phone editor ending](../../../../evidence/v08/ordinary-cold-32/stillwork-inbox-short-2x-editor-end.png).

## Persistence and native roundtrip

Each product used fresh browser data. I completed actual create/edit/save, closed the working tab, reopened it in the same isolated profile, and checked the saved result. I exported through the product's native UI, created a separate empty profile, removed demonstrations through the UI where necessary, exported that empty state as proof, imported the original native file, and exported again.

| Product | Records in source and restored export | Compared native leaf values | ID/reference fields compared | Result |
| --- | --- | ---: | ---: | --- |
| Coffee | 1 cup | 22 | 1 | Every application value and ID retained |
| Pottery | 1 class, 3 registrations | 28 | 4 | Class, roster, status, notes, IDs, and joined times retained |
| Gear | 1 gear record, 1 loan | 16 | 3 | Gear ID, loan ID, item-to-gear reference, dates, and note retained |
| Stillwork | 1 conversation, 1 note, 0 drafts, 1 note-order entry, 4 activities | 37 | 6 | Conversation, reply, note, order, activity values, and IDs retained |

There were **103 leaf comparisons**. The only four changed values were export/import-envelope timestamps: Coffee `$.exportedAt`, Pottery `$.updatedAt`, Gear `$.exportedAt`, and Stillwork `$.exportedAt`. All application record values and all 14 ID/reference occurrences matched. Comparisons include the original values, restored values, presence, and equality at each native path.

Native before/empty/after files are preserved in [the native evidence directory](../../../../evidence/v08/ordinary-cold-32/native/). Complete comparisons: [Coffee](../../../../evidence/v08/ordinary-cold-32/coffee-native-field-comparison.json), [Pottery](../../../../evidence/v08/ordinary-cold-32/pottery-native-field-comparison.json), [Gear](../../../../evidence/v08/ordinary-cold-32/gear-native-field-comparison.json), [Stillwork](../../../../evidence/v08/ordinary-cold-32/stillwork-native-field-comparison.json), and [summary](../../../../evidence/v08/ordinary-cold-32/native-roundtrip-summary.json).

## Responsive, reading, keyboard, and touch coverage

The main matrix contains **40 completed cases**: four products × five viewports × normal/2× text. Sizes were 1440×900, 834×1112, 390×844, 320×740, and 390×420. Stillwork's supplied Inbox received ten additional cases, and the supplied entry site received ten cases. No main or editor case had document-level horizontal overflow.

Each primary case includes a main screen, actual reading-end traversal, an editor, focus at the end of the actual text field, and Save. Phone actions used Playwright touch taps; keyboard traces used actual Tab, Enter, Escape, Control+End, and the reply shortcut. The short 390×420 viewport was exercised directly.

The text helper doubles each connected HTMLElement's computed font size. It separately doubles every numeric computed line height and neutralizes native form appearance so the requested text scaling applies to controls. It collects the baseline before mutation, preventing inherited size compounding; observes new elements; and refreshes after modal creation and viewport changes. All measured coverage records report zero failures.

| Surface at 2× | Main connected elements | Editor connected elements | Main numeric line heights | Editor numeric line heights | Main / editor native controls |
| --- | ---: | ---: | ---: | ---: | --- |
| Coffee | 241 | 260 | 84–85 | 84–85 | 42 / 56 |
| Pottery | 161 | 194 | 147 | 180 | 21 / 33 |
| Gear | 72 | 108 | 61 | 97 | 11 / 19 |
| Stillwork Documents | 180 | 180 | 180 | 180 | 40 / 40 |

Every listed element/control was covered. Inbox and entry-page coverage, including embedded frame coverage on the entry page, is retained in the [coverage summary](../../../../evidence/v08/ordinary-cold-32/coverage-summary.json). Date and time controls were also visually inspected at 320px: [native-control measurements](../../../../evidence/v08/ordinary-cold-32/native-controls-2x.json).

Coffee, Pottery, and Gear kept the recorded 22-step Tab sequences inside the open dialog; Escape closed them and restored a useful visible control. Save-related focus incidents are charged above. Actual reading endpoints are now demonstrated in all primary cases and all Inbox cases, including the corrected scroll operations described below.

## Supplied entry-page finding

The URL supplied as the Stillwork entry site renders **Productive UI — UI/UX Design Engineer Skill**, with a skill-installation call to action and a product showcase. Its header offers Workspace and installation/navigation controls. This is a delivery-entry mismatch for someone expecting a Stillwork product introduction.

The task owner acknowledged that the frozen showcase page was mislabeled as the Stillwork brand entry. The screenshot and original observation remain part of this review; this routing-label error contributes **zero points** to the workspace deductions.

The actual Open workspace link reaches the supplied Stillwork Inbox URL. Copy installation command puts `npx skills add "susuky/productive-ui#skill" --skill productive-ui` on the clipboard, including at short-phone 2× text. All ten entry viewport/scale cases had no horizontal document overflow and reached the footer through actual scrolling.

Evidence: [original entry](../../../../evidence/v08/ordinary-cold-32/entry-first-desktop.png), [short 2× entry](../../../../evidence/v08/ordinary-cold-32/entry-short-2x-main.png), [navigation and clipboard](../../../../evidence/v08/ordinary-cold-32/entry-operations.json), [entry matrix](../../../../evidence/v08/ordinary-cold-32/entry-matrix.json).

## Preserved failed attempts and classification

The original error files contain three isolated automation failures and sixteen failed first-pass matrix attempts. They remain in `.artifacts/ordinary-cold-32/failed-attempts.jsonl` and `matrix-failed-attempts.jsonl`; the failed screenshots and original matrix JSON files remain public.

| Attempt | What happened | Resolution and classification |
| --- | --- | --- |
| Stillwork initial Preview | The helper attempted a hidden menu command before opening Document actions. | Opened the menu first. Setup error; no product deduction. |
| Pottery remove demonstrations | The helper requested a button role for a menuitem. | Used the rendered menuitem. Setup error; no product deduction. |
| Gear initial keyboard opener | The helper focused the item's nested text rather than its semantic button, so Enter did not open the dialog. | Used the actual accessible item button. Setup error; the subsequent Save focus failure is genuine and separately charged. |
| Gear first ten matrix cases | Exact full-note text did not match the paragraph because it includes a child label. | Used the visible note paragraph containing the note. All ten corrected cases completed. Original [matrix](../../../../evidence/v08/ordinary-cold-32/gear-matrix.json) retained. |
| Stillwork first six phone matrix cases | Reload opened the mobile document list; the helper requested detail actions before selecting the note. | Tapped the note first. All ten corrected cases completed. Original [matrix](../../../../evidence/v08/ordinary-cold-32/stillwork-matrix.json) retained. |
| Gear two 2× reading endpoints | The fixed wheel position landed on the dialog footer rather than its scrolling body. | Actual wheel input in the body reached the final note line. Both original failures and corrected images/measurements retained. |
| Stillwork Inbox two 2× reading endpoints | Fixed 1200px wheel increments overshot the original-message end into the saved reply/composer. | Smaller actual wheel movements exposed the final line, unobstructed. [Full corrections](../../../../evidence/v08/ordinary-cold-32/reading-end-corrections.json). |
| Pottery early editor screenshot appearance | A short capture delay caught the dialog transition and made underlying text faintly visible. | Stable focused-field and native-control screenshots show the settled opaque dialog. Timing artifact; no product deduction. |

The runner scripts, original inputs, adapted Pottery scenario, exact command history, browser state snapshots, and raw native files are retained under the private review directory. Only this review's browser contexts and driver process are closed at completion. The frozen product servers remain running. Phase 2 has not started.
