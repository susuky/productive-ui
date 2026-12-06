# Phase 1 frozen cold UI review — ordinary-cold-117

## Decision

**Daily adoption: yes for all three products within their presented local workflows. World-class acceptance: bookshop and photography pass; Stillwork does not pass.** These are independent decisions against the rubric registered before opening any target. No competitor, earlier review, implementation source or builder explanation informed them.

| Product | Visual craft V | Novice use N | Completion T | Continuity D | Access A | Total | Daily adoption | World-class |
|---|---:|---:|---:|---:|---:|---:|---|---|
| Stillwork 45 | 3 | 3 | 4 | 4 | 3 | 17/20 | Yes | No |
| Bookshop 8 | 4 | 3 | 4 | 4 | 3 | 18/20 | Yes | Yes |
| Photography 11 | 4 | 4 | 4 | 4 | 3 | 19/20 | Yes | Yes |

The strongest common result is complete native data continuity. Every authored record, ID, order, relationship and stored timestamp survived the tested round trips. The clearest product defect is Stillwork's long-token document preview: its editor wraps the same text, but the preview requires a large horizontal pan.

## Preregistered standard and exact inputs

The unchanged [preregistration](preregistration.md) uses five 0–4 dimensions: 4 exemplary, 3 dependable with minor friction, 2 recurring friction, 1 task-threatening, 0 unavailable/lost. World-class requires at least 18/20, every dimension at least 3 and all hard gates. Daily adoption requires at least 15/20, T/D/A at least 3 and all gates. No numeric target was supplied.

Hard gates cover complete authored data continuity; real keyboard Undo/Redo; honest primary completion; reachable controls/full text at four sizes and true 2x text; and a full closed-browser offline relaunch. All five gates pass for each product, with the access qualifications below retained.

Targets were exactly:

- http://127.0.0.1:19544/studies/stillwork/refinement-45/demo/
- http://127.0.0.1:19544/studies/plain-brief-bookshop/refinement-8/
- http://127.0.0.1:19544/studies/plain-brief-photography/refinement-11/

Evidence is in `evidence/v08/ordinary-cold-117`. [Authored data](../../../../evidence/v08/ordinary-cold-117/authored-data.json) contains every complete expected string. The frozen JSON also embeds these inputs. Preregistration was written at epoch 1796593280.7645407; first UI command started at 1796593291.7007604.

## Native workflows and complete authored text

I authored realistic Chinese, English, Japanese, Korean and French content, including long paragraphs, intentional line breaks, names with accents, middle insertions and long unbroken references. Whole strings were compared, including every prefix, insertion and ending; successful length checks alone were not used as equality evidence.

**Stillwork:** created two conversations and two documents, wrote a 105-character reply, changed status, archived and restored the second conversation, linked each document to its existing conversation, used the link in both directions, searched to a genuine empty result, and used the analytics table/CSV. The first conversation body is 1,398 characters; its document is 1,282. Native Ctrl+Home, arrow movement, insertion, Ctrl+Z and Ctrl+Shift+Z preserved the complete expected strings. The document insertion occurs after character 35; the conversation insertion after character 20. Save completion and reload were observed. The long document and second 188-character document both returned with their exact titles and bodies. Native reply TXT includes the intended recipient, subject, conversation number and full reply. The workspace snapshot includes two conversations, two notes, seven activity entries, order and selection state. [Original commands and outcomes](../../../../evidence/v08/ordinary-cold-117/driver-results.jsonl) preserve the attempts.

**Bookshop:** reserved the existing river and typography books as YB-0001, two books totaling NT$880; authored a ninth catalog book at NT$480; reserved two copies of it as YB-0002, totaling NT$960; marked a pickup and restored it with the UI's undo. The first reservation's 1,052-character note received a middle insertion at character 20 and real keyboard Undo/Redo. All draft fields survived reload before confirmation. The authored book has a 37-character title and 673-character complete description. Native reservation TXT retained the full note, customer/contact, date, item quantities, prices and pickup details. Both reservations and the authored book were read again after offline restart and after native import.

**Photography:** opened the gallery with native pointer/arrow navigation, collected two directions in order (brand-studio, then brand-hands), chose the brand package, and authored an inquiry for February 2027. Its 1,166-character note received a native middle insertion at character 20 plus Undo/Redo. All six directly authored form values survived save/reload. The service, weekday/workplace choices and reference order were also retained. The handoff presents the actual destination and produces an unsent email draft. Its TXT, EML plain-text content and JSON attachment include the full inquiry and both references with source information. The actual EML attachment was imported through the public JSON import control in a blank profile. No external message was sent.

Native exports offered and exercised were workspace JSON, linked-notes JSON, reply TXT and analytics CSV for Stillwork; all-data JSON and reservation TXT for the bookshop; and draft JSON, inquiry TXT, EML plus its JSON attachment for photography. No TXT/EML import, binary attachment upload or additional native format was exposed in the tested menus. Those capabilities are recorded absent rather than invented.

[Post-import native UI checks](../../../../evidence/v08/ordinary-cold-117/imported-native-ui-continuity.json) show complete text equality and both document/conversation links still opening their intended record.

## Blank-profile transfer: every difference

The main browser was closed and its owned profile deleted. A never-existing profile path was created by Chromium; its initial URL was `about:blank`. Before import, Stillwork showed an empty new-conversation form, the bookshop showed its eight seed books with zero reservations, and photography had empty authored fields with zero references. Native file choosers and public confirmation controls performed the imports. A second never-existing profile was used separately for Notes import, with `0 notes` visibly established first. No storage copying or injection was used. See [profile provenance](../../../../evidence/v08/ordinary-cold-117/blank-profile-provenance.json) and [Notes provenance](../../../../evidence/v08/ordinary-cold-117/notes-blank-profile-provenance.json).

Recursive comparisons traversed every dictionary key and every array position, with explicit type, missing/added key, length and value comparisons. No timestamp or authored metadata was filtered. Native before/after files remain intact.

| Native format | Scalar values before/after | Every difference |
|---|---:|---|
| Stillwork workspace | 65 / 65 | `$.exportedAt`: `2026-12-06T21:48:52.993Z` → `2026-12-06T22:17:25.538Z` |
| Stillwork linked notes | 34 / 34 | `$.exportedAt`: `2026-12-06T22:11:04.162Z` → `2026-12-06T22:21:57.860Z` |
| Bookshop all data | 149 / 149 | `$.exportedAt`: `2026-12-06T21:53:17.717Z` → `2026-12-06T22:18:22.953Z` |
| Photography draft / EML attachment | 18 / 18 | None |

The three changed values describe the new export event. All stored record timestamps, authored values and relationships stayed exact, so H1 passes. Stillwork retained ticket/note IDs, array order, noteOrder, selectedNote, drafts and activity; the bookshop retained shop fields, all nine books, both reservation snapshots/items, createdAt/updatedAt, draft structures and next-ID counters. Photography retained schema, studio, service, all form values, both reference IDs in order, updatedAt and savedAt. Empty structures and array lengths were compared as well as the scalar counts shown above.

The entire post-import photography EML string equals the original, including all headers and its multipart content. Its attachment equals the original draft JSON. Native TXT files for the reply, reservation and photography inquiry also match their originals completely. [All differences](../../../../evidence/v08/ordinary-cold-117/all-roundtrip-differences.json) and [native UI continuity](../../../../evidence/v08/ordinary-cold-117/imported-native-ui-continuity.json) retain these results.

## Entire-browser offline restart

All owned pages were closed together. Chromium then relaunched the same populated profile with offline mode enabled in the context creation call, before its first navigation. The initial URL was `about:blank`; the four product/credits URLs were navigated only afterward. Both conversations, both documents, the reply, both reservation notes, the authored book description and every inquiry value were read again. Reply/reservation TXT remained equal. Seven gallery photographs were visited with native arrows and observed loaded with nonzero natural widths; the credits page retained its complete text and eight loaded images. [Restart record](../../../../evidence/v08/ordinary-cold-117/cold-offline-results.json), [whole authored values](../../../../evidence/v08/ordinary-cold-117/offline-authored-exact.json), [extra catalog/reservation reads](../../../../evidence/v08/ordinary-cold-117/offline-extra-authored-read.json), and [gallery record](../../../../evidence/v08/ordinary-cold-117/photography-offline-gallery-results.json) support H5.

## Responsive access and actual 2x text

| Product state | 1440×960 | 390×844 | 320×568 | 390×480 |
|---|---|---|---|---|
| Stillwork document editor | Normal + 2x | Normal + 2x | Normal + 2x | Normal + 2x |
| Bookshop reservation detail/edit | Normal + 2x | Normal + 2x | Normal + 2x | Normal + 2x |
| Photography populated inquiry | Normal + 2x | Normal + 2x | Normal + 2x | Normal + 2x |

Additional representative views were Stillwork preview at desktop and short mobile, the authored book detail at short mobile, and the photography gallery at short mobile. Textareas were reached with actual pointer and Ctrl+End; Stillwork selectionEnd equaled 1,282 at all four sizes, bookshop notes 1,052 and photography notes 1,166. The complete field values remained equal. Public-app downloads and save controls were activated in the size cases. Mobile back/close controls were also operated.

Root font remained **16px**, CSS zoom **1**, visual viewport scale **1**. Before scaling, the harness captured each non-root HTMLElement's computed font size and line height, then assigned twice those absolute values. This prevents inherited fonts from being multiplied twice. All 20 recorded scale audits report every measured font exactly doubled and every finite numeric line height exactly doubled. For example, Stillwork's document field changed 16→32px and 28.8→57.6px line height; photography's note field changed 16→32px and 27.2→54.4px.

There are 155 repeated element observations with computed line-height `normal`: one per Stillwork state, two or four per bookshop reservation state, and 25 per photography state. These are **normal/native uncertainties**, not numeric doubling claims. No `auto` result was returned. Native date/month controls' internal line boxes and SVG icon glyph geometry were not assigned an exact line-height claim. Font sizes, rendered results and reachability were still inspected. [Full per-element measurements](../../../../evidence/v08/ordinary-cold-117/text-scaling-summary.json) retain the uncertainty list and point to each unabridged audit.

The range harness records complete text-node ranges and ancestor clipping, each visible control's geometry/value, and native hit testing through elementFromPoint. It deliberately yields candidates: offscreen panels, screen-reader-only labels, list previews and content below a scroll position are not automatically defects. The bookshop's apparent horizontal candidate was its background masthead behind a modal; the full authored book description wrapped and its final paragraph was reached. Actual screenshots, native scrolling and task outcomes determined the verdict.

### Confirmed Stillwork preview friction

At 390×480 and 2x text, the preview pane is 346px wide with 3,385px scrollable width. A native horizontal wheel gesture reaches scrollLeft **3,039px**, exposing the final part of the unbroken reference. Ordinary paragraphs move off the opposite side during this pan. The full token remains reachable, so H4 passes; the A score loses one point for making ordinary long-reference reading a two-axis task. The editor wraps the identical token without horizontal panning. Desktop preview also showed a roughly 3,446px text range.

[Reachability measurements](../../../../evidence/v08/ordinary-cold-117/stillwork-preview-reachability.json) and the inspected [short mobile preview](../../../../evidence/v08/ordinary-cold-117/stillwork-preview-390x480-2x-horizontal.jpg) preserve this defect. The original attempt and the later settled-scroll evidence both remain; neither was replaced.

## Visual judgment and every deduction

### Stillwork — 17/20; daily yes, world-class no

The dark green rail, cream workspace and restrained serif headings establish calm hierarchy. Conversation list, reading pane and reply field are understandable without introductory copy. After records exist, the layout is efficient and the linked-document path works coherently. The first-use screen is less resolved: a sparse form occupies a broad, mostly unused canvas while the navigation rail has strong visual weight. **V loses one point.**

Backup is available at the rail's foot; document-only export/import sits inside Document actions. Both work, but the novice has to discover and understand two transfer scopes. **N loses one point.** This is an information-architecture judgment, not one of the harness's wrong-role locator errors. **A loses one point** for the confirmed long-token preview pan. T and D earn four from completed conversations, reply, linked documents, analytics, exact undo/reload and both independent native transfers. All deductions remain after confirming that the token can be read.

[First screen](../../../../evidence/v08/ordinary-cold-117/stillwork-first.jpg), [populated imported workspace](../../../../evidence/v08/ordinary-cold-117/stillwork-after-blank-import.jpg), and [preview reachability](../../../../evidence/v08/ordinary-cold-117/stillwork-preview-reachability.json).

### Bookshop — 18/20; daily yes, world-class yes

The distinctive illustrated covers, asymmetrical featured book, restrained category row and aligned prices make browsing feel like a curated independent shop. The layout carries the explanation: the featured choice, category navigation and reserve actions can be found immediately. The populated reservation list remains compact while full notes are available in detail. V earns four; complete reservation/catalog/pickup tasks and exact continuity earn T/D four.

**N loses one point** because catalog/data management is a footer destination. That is discoverable during browsing, but it creates a longer first path for a staff member adding a title or moving data. **A loses one point** because the 390×480, 2x book modal spends roughly half its height on the header and fixed actions. The long title, cover and description require substantial scrolling through the remaining reading window. The final paragraph and actions are reachable; this is density friction, not a lost-content claim.

[First screen](../../../../evidence/v08/ordinary-cold-117/bookshop-first.jpg), [short 2x detail](../../../../evidence/v08/ordinary-cold-117/bookshop-own-book-390x480-2x.jpg), and [reachable ending](../../../../evidence/v08/ordinary-cold-117/bookshop-own-book-390x480-2x-bottom.jpg).

### Photography — 19/20; daily yes, world-class yes

The dominant portrait, large Chinese headline, small street photograph and modest navigation produce a clear editorial hierarchy. The gallery's direction labels connect a visual preference to a concrete inquiry. Favorites become a visible, ordered part of the inquiry, and the package summary keeps the selected service legible. V and N earn four. T/D earn four because the workflow produces an honest unsent draft, preserves the complete inquiry, and restores the actual EML attachment with exact metadata and references.

**A loses one point** in the short 2x gallery. Generous side gutters and the tall header reduce the reading width/height; the inquiry label wraps, and the previous-photo control splits its Chinese label over lines. This slows scanning while leaving all controls usable. [First screen](../../../../evidence/v08/ordinary-cold-117/photography-first.jpg), [short gallery](../../../../evidence/v08/ordinary-cold-117/photography-gallery-390x480-2x.jpg), and [gallery action area](../../../../evidence/v08/ordinary-cold-117/photography-gallery-390x480-2x-bottom.jpg).

## Harness errors, evidence limits and freeze boundary

The original command/result streams and screenshots remain intact. [Harness exceptions](../../../../evidence/v08/ordinary-cold-117/harness-original-errors.json) retain the full bounded errors; none is counted as a product defect.

- Setup initially included an erroneous `task` prefix in the task ID and an unsupported tool-search argument. The exact active ll1 task was then used. No target UI had been opened at that stage.
- Commands 003/004 used a link role for a button and an ambiguous navigation selector. Commands 011/014/016 assumed the wrong pane, initial-form placeholder or accessible save name. Corrections used rendered controls.
- Native date/month entry attempts over-advanced segmented controls or omitted the year; corrected real-keyboard entries became 2026-12-08 and 2027-02. Command 037's save wait belongs to that input attempt. Originals remain alongside successful entries.
- Command 047 used a button role for the Document actions summary. Command 049 addressed an editor after Back had returned to the list. The editor was reopened through the UI.
- Early range captures could precede completion of native wheel scrolling. Later captures wait for unchanged scroll geometry for three animation frames. Original measurements/screenshots remain; the horizontal preview issue has settled measurements and native scrolling evidence.
- One command assigned a global `tag` used by the driver, altering its emitted result label. The command log retains the original ID; later calls restore the request ID before emission.
- Command 062 waited for the modal-specific Save conversation name on the initial Save form. Command 071 expected a photography import dialog: the product had already imported and displayed undo. That completed import was inspected/exported without repeating it. Command 074 matched two sender-name elements; the continuation scoped to the Conversation region.
- One screenshot lookup used the wrong credits filename; photography-credits.jpg was subsequently inspected. A report-writing request exceeded the tool's input-length limit and was split before execution. Queued jobs were observed through the original job/process, without repeating mutating UI actions.

The matrix covers representative populated task states rather than every possible modal/state permutation. All 98 captured JPEGs are retained; key first screens, narrow/short normal and doubled forms, native end positions, preview pans, gallery actions, credits and import outcomes were opened for visual review. The image links identify central inspected examples. Automated clipping candidates remain in full even when adjudicated as offscreen or scrollable content. Numeric scaling and normal/native line-height uncertainty remain separate.

The exported drafts were the completed saved scenarios described above. Empty draft structures were compared exactly. Unexecuted capability paths receive no positive credit. External source/license links were read as rendered credits and preserved in native output; no competitor or outside benchmark was consulted. H3 evaluates each actual fictional local outcome: saved conversation/reply/document, reservation/pickup, and unsent inquiry handoff.

Only the three owned review/evidence/artifact directories were written. All browser contexts were closed and main, workspace-import and notes-import profiles deleted. Disk use at cleanup was **71.77%**, below the strict 80% ceiling. The shared server on 19544 remained running. No product/source/skill/git changes, dependency installation, repository copy, copied media, hash, checksum or fingerprint was introduced.

Phase 1 is frozen by `phase1-frozen.json`. Later instruction or comparative material belongs in a separate Phase 2 artifact and must not revise these scores, deductions, original attempts or decisions.
