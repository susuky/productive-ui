# Ordinary evolution 116 — frozen successor implementation

Builder task: **63f103c0e8844b9f8933d281c5841c33** · Project: **local/productive-ui** · 2026-12-06 UTC

## Result

Three new successors address the concrete deductions in the frozen ordinary111 review:

| Product | Frozen baseline | Validated successor | Baseline score retained |
|---|---|---|---:|
| Stillwork | refinement-44/demo | **refinement-45/demo** | 96 |
| 頁邊 bookshop | refinement-7 | **refinement-8** | 98 |
| 慢日 MANRI photography | refinement-10 | **refinement-11** | 96 |

The implementation adds **16 thin source files, 229,282 bytes**, with 12 files differing from their baseline. Existing fonts, styles, catalog data, photographs and credits remain shared. The source replay reproduces all 16 files exactly from retained preimages and the patch. All nine JavaScript files pass syntax checks. The original 16 sources still equal their captured preimages byte for byte.

Builder observations establish the specific improvements below. Ordinary111's rubric, scores and independent findings remain frozen; this report does not assign successor scores. Canonical integration belongs to the parent task. Current canonical HTML and complete head context are retained under E116/canonical-context, including the Stillwork application, bookshop case wrapper and native baseline, and photography application. Successor titles, metadata, canonical/alternate links and structured data match their frozen baselines exactly. Full head differences retain explicit script/stylesheet version changes.

D116 = docs/reviews/v08/ordinary-evolution-116. E116 = evidence/v08/ordinary-evolution-116. W116 = .artifacts/ordinary-evolution-116.

## Findings implemented

| Frozen ordinary111 deduction | Concrete successor change | Observed result |
|---|---|---|
| Stillwork: initial scope and heading-like Subject, 2 points | Adds **New document** beside the initial form actions; Subject uses the same bordered 16px Manrope field treatment as Name and Email. | The initial action opens the native editor and saves the full111 document through reload. Final entry measurements show matching 16px fonts, 27.2px line height and borders. |
| Stillwork: existing-document linking hidden under ellipsis, 1 point | Moves the existing **Link document** action into the existing conversation toolbar, retaining the native handler. | A requires the menu; B exposes the action directly. Native unlink/relink preserves the complete workspace, IDs, order and relationship. Final label bounds pass four viewports at normal/2×. |
| Stillwork: mobile Saved is only a checkmark, 1 point | Shows **Saved** in the existing compact document action. | All six narrow B editor states retain visible text, an in-viewport center and successful hit test. |
| Bookshop: administration competes with shoppers in the header, 1 point | Moves **書目管理** into the existing footer. | Native footer administration still opens import/export and catalog management. All nine books, reservations, drafts and receipt content survive the native flows. |
| Bookshop: redundant save instruction, 1 point | Hides the pristine instruction element; shows actual dirty/save/error feedback when relevant. | The pristine editor has no instruction strip. The full note and Save action remain usable in every B editor state. |
| Photography: street hero emphasizes place before service, 1 point | Uses the existing licensed **brand-studio** image and personal-brand caption as the main hero. | The large image shows a creator at work. Smaller street view, gallery, viewer targets, original photographs and credits remain available. |
| Photography: transfer icon requires interpretation, 1 point | Shows **移轉** in the same native details control. | Import/download actions remain functional; accessible name and minimum 44px target remain. |
| Photography: mobile Save is icon-only, 1 point | Shows **儲存** in the existing action bar and removes its redundant small-screen icon. | Save, Send and Transfer remain reachable, including 320×568 and 390×480 at doubled text. |
| Photography: import replaces original updatedAt/savedAt, 1 point | Separates actual edits, explicit saves and unchanged transfer in the existing save function and callers. | Entire native JSON survives unchanged transfer, handoff attachment, fresh import and cold offline restoration. Real edits advance updatedAt; successful explicit saves advance savedAt. |

Controls reuse existing rows. No explanatory strip or secondary feature section was added.

## Complete native fixtures and meaningful A/B

Both A and B use all original111 native content:

- Stillwork: two documents ordered [2, 1], conversation 1, complete reply and explicit document 1 → conversation 1 relationship.
- Bookshop: nine books, added catalog record, reservation r-1 / YB-0001, ordered river/pages items, quantities, total 740, pickup date, full notes and draft objects.
- Photography: all fields, studio recipient, full notes, ordered brand-hands/portrait-smile references and original chronology.

Original fixture paths are recorded in manifest.json. Comparisons operate recursively on complete values, array positions/lengths, IDs and relationships. Every raw difference remains visible; timestamps are not normalized away.

For unchanged transfer, A/B Stillwork workspace and bookshop data objects are exact. New export-envelope exportedAt values are explicitly retained as differences. Photography A replaces both timestamps; B has **zero differences in the complete native record**.

### Actual keyboard edits

Each product was edited in A and B with its native field, Control+Home, actual repeated ArrowRight navigation, insertion, Control+Z, Control+Shift+Z, native Save and reload. Original111 coherent insertions and full strings were reused.

| Product | Original length | Actual caret | Inserted length | Final length | A/B |
|---|---:|---:|---:|---:|---|
| Stillwork document | 1,215 | 607 | 26 | 1,241 | Insertion, Undo, Redo, Save/Reload exact |
| Bookshop note | 939 | 471 | 24 | 963 | Insertion, Undo, Redo, Save/Reload exact |
| Photography notes | 1,200 | 527 | 27 | 1,227 | Insertion, Undo, Redo, Save/Reload exact |

Lengths are JavaScript string units, matching native selection offsets. Six complete keyboard records retain every before/inserted/undone/redone/reloaded string. The imported fixture already contained the final111 edit, so the corrected replay first restored and natively saved the original before string, reloaded it, and then performed the edit. This preserves the initial disabled-Saved observation and supplies a meaningful save transition.

Post-edit raw native differences are expected real activity: two Stillwork document-save activity records; the edited bookshop reservation timestamp; photography edit/save chronology. Other authored data and relationships remain exact. See keyboard-summary.json and native-outputs-A/B.json.

### Native TXT/EML

All downloads came from product controls:

| Output | Complete verification |
|---|---|
| Stillwork reply TXT | Recipient name/address, subject, conversation ID and every reply character |
| Bookshop receipt TXT | Entire file equal to frozen111, including item order, quantities, prices, pickup and full notes |
| Photography TXT | Entire file equal to frozen111 |
| Photography EML | Decoded body equal to TXT; exact studio recipient and subject; ordered references; complete JSON attachment |

Photography A changes both timestamps on opening handoff. B's attachment equals the preceding native JSON in full. This A/B distinction remains in native-output-summary.json.

## Photography chronology

Input/change handlers skip unchanged values. Service selection and use-photo compare the actual change. Reference add/remove remains an edit. Studio settings compare authored studio fields. Download, import, immediate Undo import and handoff preserve the existing chronology.

| B action | Full raw difference |
|---|---|
| Edit purpose | Purpose and updatedAt |
| Successful explicit Save | savedAt only |
| Repeated download | None |
| Same value | None |
| Import original111 | None relative to that file |
| Immediately undo import | None relative to the preceding whole draft |
| Export fresh blank draft | Null updatedAt and savedAt remain null |
| Fresh import/re-export | None |
| Handoff EML attachment | None relative to current native draft |
| Cold offline restoration/export | None |

The tested edit advances updatedAt from 21:11:10.549Z to 21:15:11.978Z on 2026-12-06 while retaining savedAt. The next Save advances savedAt from 21:11:10.582Z to 21:15:12.138Z while retaining updatedAt. Full objects and exact values are retained in photography-B-chronology.json. Edited content remains in memory on persistence failure; savedAt is committed after successful persistence. Existing failure feedback remains.

## Responsive and accessibility evidence

The core matrix contains **48 states**: three products × A/B × four viewports × normal/2×. Viewports are **1440×960, 390×844, 320×568 and 390×480**.

Nonroot computed font sizes and numeric line heights are doubled from their measured baselines. Root stays **16px**, zoom **1**. Native normal/auto line heights remain untouched, with null ratios and unknown status: Stillwork 0, bookshop 2, photography 6 records in each corresponding measurement set.

Every full long value stays exact. Native focus, Control+Home and PageDown work. Page width matches viewport width; visible control rectangles remain within it. Save/Saved centers remain in the viewport and hit the intended native control.

**Eight final Stillwork conversation states** additionally cover all four viewports and both text modes after direct linking was added. They measure text-range bounds as well as control rectangles. At 320px/2×, Link document wraps naturally inside a 138px control, keeping back/menu available in the same toolbar. All eight final bounds checks pass. Native doubled-text linking then restores the complete workspace exactly.

Evidence: matrix-summary.json and 48 screenshot/measurement pairs; stillwork-final-link-summary.json and eight final pairs; final initial-entry screenshots and field measurements. Representative affected states were visually inspected, with full measurement records retained.

## Fresh transfer and cold offline

A separate fresh persistent profile showed each empty/default product before native B import. Re-export preserved complete Stillwork workspace and bookshop data; export-envelope timestamp differences remain explicit. Photography preserved the whole record.

The original A and fresh B browsers were fully closed, then relaunched with networking disabled **before first target navigation**. All six targets returned 200 from service workers with navigator.onLine false. Stillwork restored exact document title/body and followed its linked conversation. Bookshop restored complete reservation fields. Photography loaded all 10 home image instances, eight credit-page images and exact attribution JSON, then exported preserved content.

The final Stillwork toolbar build received a further cold first-navigation check: evolution.css?v=116c and stillwork-refinement-45-v3 were served from the final cache, with exact complete workspace and relationship navigation. See fresh-transfer-summary.json, offline-summary.json, all six offline-complete records, and stillwork-B-final-offline.json.

## Preserved observations and corrections

Original111 failures remain in their frozen original paths. Implementation116 also retains its own attempts:

1. **Subject selector:** initial styling lost specificity and left 36px Georgia. The first screenshot/CSS remain; the final specific selector gives 16px Manrope.
2. **Keyboard baseline:** imported final text made Saved correctly disabled. Native restoration/save/reload of the before value corrected the replay.
3. **Bookshop focus:** deferred dialog focus moved into Name before the first caret operation. The failed actual offset is retained; waiting two animation frames before native navigation produced offset 471.
4. **Import Undo order:** download feedback replaces import feedback and its Undo button. The first import→download→Undo timeout remains; immediate native Undo followed by export restores the entire preceding object.
5. **Link internal text overflow:** the first 106.90625px button passed outer geometry but its 136px word overflowed. Original screenshot/range measurements remain. Final min-content width plus existing-toolbar spacing contain all text; eight final states pass.
6. **Harness/tooling:** absolute cwd rejection, helper process-cap interruption/missing helper, head-extraction syntax error and oversized stdin attempt remain in the action stream/intermediate notes. Corrected work used the existing runner and owned files.

Earlier screenshots, raw differences and failures are retained alongside successful corrections.

## Replay, freeze and handoff

- [manifest.json](manifest.json): task, targets, deductions, baseline scores and validation.
- [source-manifest.json](source-manifest.json): 16 baseline/preimage/successor/after mappings.
- [evidence-manifest.json](evidence-manifest.json): evidence and harness paths.
- [successors.patch](successors.patch): exact changes against copied baselines.
- [replay.py](replay.py): copy retained preimages into a new directory, apply the patch, compare all 16 full source files.
- [frozen.json](frozen.json): freeze time and source/report permissions.

~~~sh
python3 docs/reviews/v08/ordinary-evolution-116/replay.py .artifacts/ordinary-evolution-116/replay-review
~~~

The supplied replay passed and its temporary output was removed. Preimage and after-source trees reside under E116, outside public docs. Maintained repository structure/local-link checking passed during implementation; its log retains 453 existing broken-link observations in frozen historical submissions. Final targeted syntax checks cover all nine successor JS files. No additional broad browser run follows the final affected-state validation.

All six owned browser profiles are removed. Root filesystem usage remains **76%**, below 80%; evidence occupied about 12.8 MB at source finalization. Only new successors and owned D/E/W116 artifacts were written. Original frozen routes, canonical UI, shipping skill, Git, backend/database/configuration/environment and server lifecycle are preserved. Shared port19544 remains running.
