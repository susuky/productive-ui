# Ordinary evolution 132 — four frozen findings resolved

The successors expose an existing Stillwork document in one click, keep pickup dates and reader names separate at doubled text, make the bookshop's counter and catalogue destinations explicit, and present saved photography references in their native save order.

The sealed ordinary-cold-129 scores remain **98 / 94 / 98**. The three successors are frozen for a fresh independent review.

## Frozen delivery

| Product | Predecessor | Successor / served route | Text source bytes |
|---|---|---|---:|
| Stillwork | refinement-46/demo | [refinement-47/demo](../../../studies/stillwork/refinement-47/demo/) | 115,476 |
| Bookshop | refinement-9 | [refinement-10](../../../studies/plain-brief-bookshop/refinement-10/) | 57,250 |
| Photography | refinement-12 | [refinement-13](../../../studies/plain-brief-photography/refinement-13/) | 64,356 |

[Source manifest](source-manifest.json) lists all 16 source files, exact predecessor paths, shared assets, routes and byte counts. Total successor source is 237,082 bytes. Existing fonts, imagery and dependencies are shared. [Source patch](source.patch) records the complete change against the frozen predecessor text. The evidence directory retains small source-before and source-after copies and the first bookshop CSS iteration.

All 16 predecessor files compare exactly with their initial text. Git status is empty for the inspected canonical source and frozen-129 paths. The mutation scope was the three successor directories and this review's D/E/W directories. The shared service on port 19544 was kept running. No stage or commit operation was performed.

## What changed

### SW-01 — open the existing document from the conversation

A linked conversation now shows **Open document** in the existing control row. Its accessible name and native tooltip include the complete document title. Clicking it uses the existing document-opening path. The existing conversation-actions menu retains the linked-document list and offers **Link another document**. A conversation without a link shows **Link document**.

Both fixture relationships were traversed directly, in both directions: conversation 2 ↔ note 1 and conversation 1 ↔ note 2. This was done at 1440×960 normal text and 390×480 exact 2× text. Every full conversation body, saved reply, reply draft, title and current document body matched the native fixture. The current 3,301-character document draft remained intact. The new document view and returned conversation were separately cleared and remeasured before applying exact 2× text.

The full workspace preserves saved notes and noteDrafts separately. The documents bundle emits the current working body at notes[].body. Both native formats were compared in their own original representation.

The unlink → visible Link document → native link dialog → linked document → conversation path was also exercised in a disposable imported profile. The link form opens the linked document on submission; its return action restores the visible Open document control.

Primary evidence:

- stillwork-A-control-row.json and stillwork-B-control-row.json
- stillwork-two-way-links.json and the four complete stillwork-link-*.json records
- stillwork-responsive-matrix.json
- stillwork-C-unlinked-relinked.json
- stillwork-C-documents-import-field-diff.json

### BK-01 — date width follows its text, with full-width reading content

At phone widths, the date column now uses its actual max-content width. The reader occupies the remaining width and wraps complete text. The existing book/notes row and action row span the full available row width. The desktop table rules are unchanged.

The frozen predecessor reproduces date/name glyph intersections at 320×568 and 390×480 with exact 2× text. The successor has zero intersections for both reservations in every final condition. At narrow 2× text, the first date spans x=18 through x=111.36 and the reader starts at x=127.36: a 16px separation.

The initial successor fixed the overlap but left a date-width gutter beside the long book title and notes. The parent inspected that frame and asked for the reading area to use the entire width. The final source spans those existing lower rows. At 390×480, the complete book title occupies three lines rather than the first successor's roughly six, with the same font size. Both iterations remain in the evidence.

Primary evidence:

- bookshop-A-responsive-matrix.json
- bookshop-B-final-responsive-matrix.json and its eight final-matrix metrics files
- bookshop-B-final-matrix-320x568-2x-paired.jpg
- bookshop-B-final-matrix-390x480-2x-paired.jpg
- source-iterations/bookshop-v1/
- bookshop-cold-layout.json

### BK-02 — the existing navigation names the work

The header now uses **逛書 / 取書台 / 書目管理 / 待預留**. The counter page title and return label use 取書台. The original single header remains compact at 390px normal text. The parent inspected and accepted that normal-phone candidate and the final doubled-text layout.

The customer success screen's primary action is **繼續逛書**, returning to the shelf. A full native reservation was made in a disposable profile using the fixture's complete name, contact, date and notes. Its receipt was downloaded, and the new primary action returned to an active shelf with the dialog closed. The counter path still opens complete records and supports collection and Undo.

Primary evidence:

- bookshop-A-390-normal.jpg and bookshop-B-final-390-normal.jpg
- bookshop-B-final-1440-normal.jpg
- bookshop-C-shopper-success.json, bookshop-C-shopper-return.json and complete receipt
- bookshop-C-collected-state.json and bookshop-C-restored-state.json

### PH-01 — favorites follow native reference order

The saved subset is now mapped from draft.references. For the complete native fixture, Favorites displays **brand-hands, tainan-alley**, matching the inquiry and actual EML attachment. The all-gallery catalogue order remains unchanged. Previous/Next navigation within the saved subset follows that same saved order.

Native JSON, TXT and EML were downloaded from the successor. The real 13,534-byte EML was decoded with the standard MIME parser. Its 4,985-byte plain-text part exactly matches the TXT download; its 4,411-byte JSON attachment exactly matches the native JSON. The complete EML also matches the original 129 EML byte for byte.

That actual successor EML attachment was imported through the UI in a fresh blank profile D. The resulting JSON, TXT and EML were all byte-identical. All ten inquiry fields, complete strings, timestamps and reference IDs/order survived.

Primary evidence:

- photography-A-reference-order.json and photography-B-reference-order.json
- photography-responsive-matrix.json
- photography-B-native-byte-comparisons.json
- photography-B-eml-structure.json and the actual decoded parts
- photography-D-full-fields.json and photography-D-import-byte-comparison.json
- photography-cold-images-order.json

## Paired visual proof

All pairs use the same complete original native fixture and matching viewport/text condition.

| Finding | Before | Final after |
|---|---|---|
| SW-01, desktop | stillwork-A-1440-normal.jpg | stillwork-B-1440-normal.jpg |
| SW-01, 320×568 exact 2× | stillwork-A-320x568-2x.jpg | stillwork-B-320x568-2x.jpg |
| BK-01, 320×568 exact 2× | bookshop-A-matrix-320x568-2x-paired.jpg | bookshop-B-final-matrix-320x568-2x-paired.jpg |
| BK-01, 390×480 exact 2× | bookshop-A-matrix-390x480-2x-paired.jpg | bookshop-B-final-matrix-390x480-2x-paired.jpg |
| BK-02, 390×844 normal | bookshop-A-390-normal.jpg | bookshop-B-final-390-normal.jpg |
| PH-01, desktop favorites | photography-A-1440-normal-favorites.jpg | photography-B-1440-normal-favorites.jpg |

The evidence index links each file. The original images are retained separately; no comparison image is composited or retouched.

## Responsive method and results

The final affected-state matrix covers three relevant states: Stillwork's linked conversation control row, the bookshop's pickup list, and photography's saved gallery. Each was checked at 1440×960, 390×844, 320×568 and 390×480 with normal and exact 2× text: 24 final observations.

Every doubled-text pass removes the prior test stylesheet and attributes, resizes from clean styling, waits for fonts and layout, records each nonroot computed font size and finite line height, then applies exactly doubled numeric values. The original 129 exact-text-scaling.js is used. Root remains 16px and zoom remains 1. Normal/auto line heights remain recorded as such. Newly mounted controls are cleared and measured again.

All final scaling checks report zero mismatches. Root scroll width equals viewport width in the affected states. Both pickup dates and complete reader names have zero glyph intersections. The desktop table retains its original layout. Screenshot selection concentrates on the changed risks; the underlying metrics retain all final conditions.

## Native keyboard editing and complete transfers

The original fixtures stay unchanged. Disposable profiles C and D contain the deliberate edit experiments.

| Route | Native sequence | Result |
|---|---|---|
| Stillwork documents import | Exact full bundle → export | exportedAt only |
| Stillwork editor | Keyboard caret to offset 1451 of 3135 → insert → product Undo → Redo → Save → Reload → direct link reopen | Every full string exact |
| Bookshop record at 390×480 exact 2× | Keyboard caret to offset 1002 of 2186 → insert → native Undo/Redo → Tab to Save → Enter → Reload | Full edited notes and receipt exact |
| Bookshop counter | Collect → Undo | Original status restored; updatedAt advanced |
| Photography actual EML attachment | Fresh native import → JSON/TXT/EML download | All bytes identical |
| Photography inquiry | Keyboard caret to offset 1068 of 2329 → insert → native Undo/Redo → Save → Reload → native exports | Full edited text exact; actual EML attachment and text match exports |

Raw comparisons retain every key, primitive value and array position. No string, ID, relation, order or timestamp is normalized. Expected changes are retained in their complete raw diffs:

- Workspace/docs/bookshop transfer: exportedAt.
- Stillwork navigation before cold: workspace.selectedNote changed to the last opened document.
- Deliberate Stillwork edit: edited notes[0].body and exportedAt.
- Deliberate bookshop edit: reservation[1].notes, updatedAt and exportedAt.
- Collect/Undo: reservation[1].updatedAt and exportedAt.
- Deliberate photography edit: notes, updatedAt and savedAt.

The unchanged remainder of each complete native artifact is compared recursively. Complete TXT files, original EML bytes, actual decoded JSON attachments and raw diffs are retained.

## Cold offline result

All owned browser contexts were closed. The browser reported disconnected, the owned-profile process list was empty, and no other owned context remained. The same B profile was then launched in a new browser with offline=true already configured. Its initial page was about:blank with navigator.onLine=false. The first navigation was the Stillwork successor under that condition.

The cold run then verified:

- Both Stillwork conversations, replies, reply draft, complete saved/draft documents and both bidirectional links. Workspace and documents exports differ only by exportedAt. The reply TXT is identical.
- The complete authored book description and visible cover, both complete reservations, and both receipt downloads. Native backup differs only by exportedAt; receipt bytes match.
- All photography fields, native reference order, and JSON/TXT/EML bytes. Ten visible real image elements loaded with nonzero natural dimensions. Both selected photos opened, Next/Previous followed save order, and Escape closed the detail.
- Full credits text and the 6,240-byte attribution download. Both match their online observations exactly.

See cold-browser-closed.json, cold-browser-relaunch.json, cold-first-navigation.json and cold-offline-results.json.

## Failures and iteration history

[Failure chronology](failure-chronology.md) retains every first failure and its observed resolution. This includes the initial tool-schema rejection, an overbroad read exhausting its output buffer, an incorrect stylesheet path, a hidden photography header link, two misframed doubled-text screenshots, the first bookshop gutter design, a final-matrix aggregate filename collision, and the native link form's document destination being mistaken for a conversation destination.

The first and corrected artifacts remain available. Pending WebCodex work was observed using the same job/process; uncertain mutations were not restarted.

## Verification and handoff

[Replay instructions](replay.md) identify the original native inputs and the exact executed helpers. The replay runner creates fresh owned profiles and an isolated evidence directory. [Checks](checks.json) records the repository check and JavaScript syntax results.

All owned browser profiles were removed after closure. Root filesystem usage stayed at 76%, below the required 80% threshold. [Runtime cleanup](../../../../evidence/v08/ordinary-evolution-132/runtime-cleanup.json), [source preservation](../../../../evidence/v08/ordinary-evolution-132/final-source-preservation.json), the manifest and complete evidence inventory make the frozen handoff reviewable.
