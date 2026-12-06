# Independent ordinary UI review 111 — frozen Phase 1

Frozen on 2026-12-06 UTC. Reviewer task: `7454d3ec51da4ba69b1af6022a4f327e`.

## Decision

All three products meet the preregistered **strong** threshold for the tested local workflows. Stillwork scores **96/100**, the bookshop **98/100**, and photography **96/100**. Native authoring, actual keyboard editing, save/reload, fresh-profile transfer, and a completely closed browser followed by offline first navigation all succeeded. No reproducible primary-task blocker or loss of user-authored content was observed.

The important data distinction is precise: Stillwork's complete workspace and the bookshop's complete data object are identical after native export/import/re-export. Photography preserves all authored fields and reference IDs in their original order, but assigns new `updatedAt` and `savedAt` values on import. That loss of the original save chronology receives a one-point portability deduction.

These scores were determined from the three exact running UIs and this reviewer's own task execution. The rubric was registered at **20:22:44.406 UTC**, before first navigation. Product source, product SKILL instructions, previous reviews, builder rationales, comparisons, and unrelated task metadata were not read. The workspace AGENTS instructions were read; status inventory was treated as workspace metadata. No score target was supplied.

## Targets and rubric

| Product | Exact entry URL | Neutral brief |
|---|---|---|
| Stillwork | http://127.0.0.1:19544/studies/stillwork/refinement-44/demo/ | Fictional collaboration workspace |
| Bookshop | http://127.0.0.1:19544/studies/plain-brief-bookshop/refinement-7/ | Tainan independent bookshop catalog, reservation, and pickup |
| Photography | http://127.0.0.1:19544/studies/plain-brief-photography/refinement-10/ | Tainan photography portfolio and inquiry |

The preregistered score bands are 90 strong, 80 usable with small repairs, 65 material rework, and below 65 not ready. A reproducible primary blocker or authored-data loss prevents strong acceptance regardless of arithmetic.

| Dimension | Maximum | Stillwork | Bookshop | Photography |
|---|---:|---:|---:|---:|
| First-look visual hierarchy | 15 | 13 | 14 | 14 |
| Novice orientation and discoverability | 15 | 14 | 15 | 14 |
| Primary task completion | 25 | 25 | 25 | 25 |
| Editing and native data preservation | 25 | 25 | 25 | 24 |
| Responsive and accessible operation | 15 | 14 | 14 | 14 |
| Offline continuity | 5 | 5 | 5 | 5 |
| **Total** | **100** | **96** | **98** | **96** |

### Exact deductions

**Stillwork: four points.** The first screen presents a quiet, well-organized conversation form, but the workspace's broader purpose must be inferred from the sidebar. The subject input resembles a display heading more than the other fields. These observations account for the two first-look points already recorded before further interaction. Linking an existing document requires opening the conversation ellipsis menu; there is no relationship cue until a link exists, a one-point novice discoverability cost. On mobile, the saved state becomes an isolated checkmark; the control has an accessible name and a 44-by-44 target, but the visible text no longer tells a new user what the check means, a one-point responsive clarity cost.

**Bookshop: two points.** The administrative catalog button has comparable header prominence to the shopper's reservation button, slightly weakening the first-look action hierarchy. In the reservation editor, the separate instruction “修改後按「儲存修改」” repeats the adjacent save action and consumes a strip of vertical space. Its cost is most apparent in the short and doubled-text views. Both are small visual/navigation frictions; the booking outcome remained clear.

**Photography: four points.** The large street-scene hero establishes Tainan faster than it demonstrates the advertised portrait and personal-brand work, a one-point first-look cost. The transfer control uses a bidirectional-arrow icon; its accessible label is useful, but the visible affordance takes interpretation, a one-point novice cost. Import resets both save timestamps, a one-point native-preservation cost. The mobile toolbar retains a text label for sending but makes saving icon-only, a one-point responsive clarity cost. The saving and transfer actions remained operable.

No deduction is based on an automation timeout alone. The original failures and their resolutions are documented below.

## First-look assessment

### Stillwork

The dark green sidebar, warm paper surface, restrained red-brown action, and generous reading space make the workspace feel calm. Conversations and Documents are easy to locate, and the first form has an obvious Save action. The new-conversation starting state communicates a concrete next action before it explains the complete workspace. Its subject field is unusually prominent, making the form visually elegant but slightly less uniform to scan.

Once content exists, the list/detail arrangement is clear. The conversation list truncates the preview visually while retaining the full record. The document editor provides a separate list, selected state, outline, and a persistent save status. The full long conversation and document remained readable without sacrificing the primary controls.

### Bookshop

The cover-led shelf, distinctive illustration styles, serif titles, and subdued green/cream palette make the catalog feel like a specific neighborhood bookshop. Categories and search sit where a reader expects them, and the direct reserve actions remove an unnecessary intermediate step. The featured title has a clear editorial role without making the other books hard to scan.

The chosen task followed the visible hierarchy: inspect a book, reserve it, add a second title, review the pending list, then supply pickup details. The reservation confirmation provides a code and an explicit pending state. The catalog-management entry is the only first-look hierarchy distraction.

### Photography

The photography fills the page with a clear sense of place. The headline, service description, work selection, and inquiry entry establish a coherent path from browsing to planning a session. The opening street photograph supports the local identity, while the portrait and work-based references lower on the page do more of the work of demonstrating the advertised service.

Favorite selections flow into the inquiry draft, where the selected service, references, and written plan can be reviewed together. The sticky action bar makes a very long inquiry workable at a narrow width. The inquiry-draft language is understandable in context; transfer and save icons ask for more interpretation than the written actions.

Initial observations are retained in `first-look-notes.json`, the three `*-first.json` files, and the initial desktop screenshots.

## Native tasks and exact editing evidence

All fixtures form one coherent fictional project: a bilingual neighborhood reading afternoon in Tainan. They use Traditional Chinese, English, French accents and punctuation, Japanese names/greetings, paragraph breaks, and emoji. They include actual project decisions, responsibilities, materials, pickup arrangements, and a photography brief. Complete strings are in `fixtures.json` and the native exports; evidence comparisons use the entire values.

### Stillwork

Created conversation 1 with a full name, local test email, multilingual subject, and a long project message. Saved a related local reply, producing the waiting state. Created two documents: the main production notes and a volunteer/rain-plan handover. The main document contains headings, a list, several paragraphs, and the full long project text.

The main document's actual keyboard test placed the caret at character **607 of 1215**, inserted a 26-character note, used Control+Z and Control+Shift+Z, and verified the complete values at each stage. The final body contains **1241 JavaScript string code units**. Both undo and redo restored the exact expected whole strings. Native Save followed by reload preserved the title and full body.

The earlier conversation test inserted near the beginning. It is retained as an additional edit test; the central document edit supplies the preregistered middle-edit requirement.

The native conversation action menu then linked existing document 1 to conversation 1. The document gained an “Open linked conversation” control. The relationship survived reload, a second fresh-profile import, and an offline restart. Following it opened the expected conversation. Both documents, note ordering `[2, 1]`, replies, activity records, and the explicit `conversationId: 1` were compared in full.

Evidence: `stillwork-document-keyboard-edit.json`, `stillwork-document-reloaded.json`, `stillwork-native-linked-state.json`, and `stillwork-linked-native-import-comparison.json`.

### Bookshop

Inspected “沿著河，慢慢走” and reserved one copy. Added one copy of “把日子摺成一頁”, then completed name, contact, pickup date **2026-12-12**, and a long pickup note. Native reservation **r-1 / YB-0001** retained the two ordered item references, one copy each, prices 360 and 380, and total **NT$740**.

The final coherent middle edit inserted a 24-character instruction at position **471 of 939**. Actual keyboard undo restored all 939 code units; redo restored all **963** final code units. Save/reload retained the complete form. Native confirmation generated a saved reservation, and the text receipt contains the complete final note.

Added a ninth catalog title through the native manager: “河岸聲音手帖 — Les voix du quartier”. All available authoring fields were supplied: author, category, price, availability, cover choice, description, reason, and visibility. Its native ID is `book-1`.

Evidence: `bookshop-note-coherent-keyboard-edit.json`, `bookshop-draft-reloaded.json`, `bookshop-confirmed.json`, `bookshop-reservation-native.txt`, and `bookshop-native-import-comparison.json`.

### Photography

Selected the references “手與土之間” and “自己的樣子” in that order, chose the personal-brand service, and completed the inquiry's people, month, timing, setting, intended use, name, contact, and long session brief. The selected references are `brand-hands` followed by `portrait-smile`.

At position **527 of 1200**, actual keyboard input inserted a 27-character note at a paragraph boundary. Undo and redo exactly restored the full prior and final values. The final brief contains **1227 code units**. Native Save and reload preserved all nine filled fields. The native inquiry text file contains the whole final brief.

The local draft and export actions were used. No email or external inquiry was sent.

Evidence: `photography-keyboard-edit.json`, `photography-reloaded.json`, `photography-inquiry-native.txt`, and `photography-native-import-comparison.json`.

## Native export and fresh-profile import

Each product exported through its visible native UI. A fresh persistent browser profile showed the empty/default state before import. Import used the product's own file chooser and confirmation flow. Re-export then supplied the complete post-import state for recursive comparison. Object fields, array lengths, array positions, IDs, relationship values, and full strings were compared directly.

| Product | Complete payload outcome | Exact metadata changes |
|---|---|---|
| Stillwork, original round | Entire `workspace` identical | Export envelope `exportedAt` changed |
| Stillwork, explicit-link round | Entire `workspace` identical, including document-to-conversation link | `exportedAt`: 20:48:06.352Z → 20:48:34.517Z |
| Bookshop | Entire `data` identical, including all nine books, reservation, drafts, counters, item snapshots, IDs and ordering | `exportedAt`: 20:30:44.249Z → 20:36:25.634Z |
| Photography | All authored values, schema/studio fields and reference ordering identical | Both `updatedAt` and `savedAt`: 20:33:54.002Z → 20:36:44.495Z |

All timestamps above are on 2026-12-06 UTC. The photography change is explicitly retained as a metadata difference. Stillwork and bookshop envelope timestamps describe the new export, while their payload histories remain exact.

The complete comparisons preserve both originals and imported values. `native-preservation-manifest.json` records the comparator and all differing paths. `native-text-output-preservation.json` retains both complete downloaded text outputs and their expected full notes.

## Offline continuity

For each product, the entire owned browser was closed. Its persistent profile was reopened with offline enabled **before the first target navigation**. The shared server was not stopped or restarted.

All first navigations returned 200 through the installed offline behavior. Stillwork restored the conversation and reply. Bookshop restored the saved reservation and full pickup note. Photography restored every populated inquiry field exactly. A later repeat on the imported Stillwork profile verified the full document title and body, then followed the preserved document-to-conversation relationship while offline.

Evidence is in the three `*-offline-first-navigation.json` files and screenshots, plus `stillwork-linked-offline-first-navigation.json`. These records include the navigation target, offline setup order, observed state, and complete values where compared.

## Representative responsive and text-size matrix

The core matrix contains **24 states**: three products, four representative viewports, and normal plus doubled text. Each product uses its long-content editing state: Stillwork document, bookshop reservation modification, photography inquiry. Separate first-look, confirmation, detail, import, and offline captures supply other workflow states.

| Viewport | Stillwork | Bookshop | Photography |
|---|---|---|---|
| 1440 × 960 | Normal and 2× | Normal and 2× | Normal and 2× |
| 390 × 844 | Normal and 2× | Normal and 2× | Normal and 2× |
| 320 × 568 | Normal and 2× | Normal and 2× | Normal and 2× |
| 390 × 480 | Normal and 2× | Normal and 2× | Normal and 2× |

For each doubled-text state, the baseline computed font size and line height were captured before mutation. Nonroot elements received exactly twice their measured font size. Numeric line heights received exactly twice their measured values. The root remained **16px** and zoom remained **1**. Computed ratios were 2 in every doubled state and 1 in every normal state.

Native `normal` line heights were left native and recorded with a null ratio and “native unknown” status. The raw measurement sets contain zero such records for Stillwork, two for bookshop, and six for photography. No numerical ratio was invented for them.

All 24 long text values stayed exactly equal to their expected fixtures. Actual focus, Control+Home and PageDown operated on the native fields. All page widths matched the viewport widths. Corrected visible-control inspection found no horizontal control overflow. Save actions or the saved-state control remained reachable, and center hit tests reached the intended controls.

Stillwork allocates nearly the entire narrow viewport to the document beneath a compact fixed action bar. Its saved-state target remains 44 by 44 pixels. Bookshop keeps the note editable and the save footer reachable; at 320 pixels and doubled text the save label wraps, increasing its height, without hiding the action. Photography expands the long textarea with its content: its 320-pixel doubled-text document reaches 9990 pixels, while the action bar remains available. The long scroll is the consequence of showing the complete enlarged text and does not truncate it.

The 24 screenshot/measurement pairs use `<product>-<width>x<height>-<normal|2x>`. Every screenshot was visually reviewed. `matrix-results.json` retains the initial matrix summaries, and `stillwork-mobile-metrics-addendum.json` supplies the corrected mobile visibility/action measurements.

## Preserved failures and corrections

1. **Photography transition assumption.** An immediate snapshot after service selection preceded the hash-navigation render. A subsequent automation lookup assumed a dialog, but the inquiry is a standalone page section. The original timeout and screenshot are preserved. Waiting for the destination textbox exposed the expected native form, after which the workflow completed. This receives no product deduction.

2. **Stillwork closed-details geometry.** The original mobile metric counted descendants of closed native details elements because they had rectangles, producing false horizontal-overflow candidates. It also targeted Preview while that secondary action was inside the mobile Document actions menu. Native visibility checks exclude those hidden descendants. Opening the menu and choosing Preview worked. The raw matrix evidence remains intact, with an explicit addendum for all six mobile states.

3. **Stillwork persisted Preview state.** A follow-up helper expected a textarea after an earlier native preview test. The app retained Preview, so the lookup timed out. Returning through the native Edit control restored the exact body. This state-assumption error is preserved in `stillwork-addendum-initial-timeout.json`.

4. **Bookshop first insertion placement.** The first automation placement landed inside the word “occasion”. That full edit/undo/redo record is retained. The fixture was then restored natively and edited at the adjacent paragraph boundary, producing a coherent final note. Both complete edit records remain available.

5. **Evidence tooling.** The initial Node harness required the CommonJS extension, one command used an unsupported absolute workspace cwd, and one PNG exceeded the image-viewer's 1 MiB limit. These were corrected within the owned harness/evidence workflow; the original screenshot remains alongside a smaller JPEG. None is a product observation.

The report distinguishes these cases so that a later reviewer can inspect the original evidence and the exact resolution.

## Evidence and handoff

The frozen companion is `phase1-frozen.json`; the unchanged preregistration is `preregistered-rubric.json`. Evidence lives in `evidence/v08/ordinary-cold-111/`, with complete native exports, fixtures, comparison objects, screenshots, and UI snapshots. The owned action stream and harness are in `.artifacts/ordinary-cold-111/`.

Phase 1 changed only native local browser data and owned review artifacts. The shared product files, backend, database, configuration, environment, git state, and server lifecycle were left untouched. Disk use remained **76%**, below the 80% limit. Completed owned browser profiles are removed after evidence capture; the native exports retain the review data for reproduction.

Phase 2 remains unopened until the parent explicitly authorizes it. These scores and deductions are frozen before any source or prior-judgment access.
