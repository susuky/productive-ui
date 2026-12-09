# Kanso — sealed independent product review 395

**Decision: adopt for daily personal note work. Score: 88.75/100 (88.8 rounded). World-class threshold: not reached.**

Sealed 2026-12-09 after completing product work and cleanup, before reading the Productive UI Skill, application source, author reviews, author scores, or patches. The prior criteria and both first-impression records remain unchanged.

Reviewer task: `ddf0ca4771b74b8c9764748938ed7a31`. Candidate: the complete frozen Kanso under `.artifacts/actual-refinement-392/frozen/candidate`. Input: the complete `.artifacts/actual-refinement-392/final-native-output.zip`. All product operations used the running UI and installed Chrome; application implementation was not inspected.

## Why I would use it

The strongest result is continuity during real work. I imported the entire inherited collection, wrote a substantial field-study argument, revised and restored it, linked its evidence, opened original documents, left its pending draft unfinished, closed the actual browser and server, reopened the same browser profile with the origin unavailable before the first app navigation, and continued writing offline. The complete result then went through two genuinely empty independent recipients, with new writing and relationships added between transfers.

That chain retained the original content, history, relationships, aliases, settings and full media payloads. I can trust this workspace enough to leave an argument half finished and resume it elsewhere. The editor also gives the text an unusually calm, coherent visual setting.

The remaining distance to my world-class threshold is mostly orientation and enlarged-layout craft. The inherited workspace opens one note immediately while the note list is collapsed; the collection is less legible as a whole than its individual pages. Fixed-root text enlargement also turns the desktop new-note action into a vertical stack. These are visible, repeatable frictions in an otherwise usable product.

## Scores against the criteria sealed before UI

| Dimension | Weight | Score / 10 | Contribution | Evidence and judgment |
|---|---:|---:|---:|---|
| Continuity and complete ownership | 25% | 9.5 | 23.75 | Full supplied collection, original histories and pending capture survived cold offline return and two clean recipient transfers. Original attachments and draft file compared in full. Save status changed honestly from local pending sync to synchronized. |
| Writing and revision | 25% | 9.0 | 22.50 | Substantial prose, deliberate thesis revision, exact undo/redo, explicit history snapshot/comparison/restoration, and later continuation all worked. Desktop, native zoom and short-phone touch paths completed real text changes. |
| Retrieval and relationships | 20% | 8.5 | 17.00 | Search exposed meaningful titles and context. I created and followed relationships and used a local graph on desktop and phone. The initial collapsed collection view adds an orientation step after import. |
| Inclusive working geometry | 20% | 8.5 | 17.00 | Normal 1440, 390 and 320 layouts worked. Separate text-only, root and native zoom methods were measured. Short-phone touch undo/redo worked with 34px body text. Desktop text-only enlargement produces a conspicuous vertically wrapped primary action. Long enlarged titles consume much of a short viewport. |
| First-use clarity and craft | 10% | 8.5 | 8.50 | The empty page offers a clear writing action and a coherent visual identity. Import is found in settings rather than the empty page; the imported first view makes one document clearer than the entire collection. |
| **Total** | **100%** | | **88.75** | **Daily adoption passes.** |

My sealed daily threshold was 85, with continuity and writing each at least 8, no unexplained original payload loss, no deceptive saved state, and no routine task requiring source knowledge. This candidate passes.

My sealed world-class threshold was 94, every dimension at least 9, with exceptionally coherent large-collection work and no repeated interruption. This candidate does not reach that threshold. I would prioritize the concrete geometry and orientation issues below before assigning that verdict.

## First impressions, recorded before implementation access

The separate records are `first-impressions-empty-sealed.md` and `first-impressions-imported-sealed.md` in this review directory.

On the empty desktop and both phone widths, the green/cream palette, serif heading and restrained navigation feel intentional. “開始書寫” provides an obvious next action. The title's visual treatment initially looks more like a static heading than an editable field. Import requires opening settings.

After importing the full collection, the first view opened “河岸修繕工作坊｜十二月計畫”. The writing surface immediately looked comfortable, and the mobile format menu preserved space for prose. At 320px the header is busy but usable. The inherited collection's breadth was harder to infer: “所有筆記” was selected while the note list itself was collapsed.

Evidence: `screens/empty-1440.png`, `empty-390.png`, `empty-320.png`, `imported-first-1440.png`, `imported-first-390.png`, `imported-first-320.png` under the evidence directory.

## Actual authoring and retrieval work

The main new note was **黃昏共用空間｜觀察計畫與決策紀錄（395）**, ID `54e3e4f5-ded5-4deb-a550-fd89f07b8c82`. Its initial argument was roughly 1,077 Chinese characters across 14 paragraphs: an entry/welcome hypothesis, competing lighting explanation, observation methods, constraints, decision and handoff. The final note contains further enlarged-view, offline and recipient-specific continuation.

I changed the initial decision from adding light to first observing entry behavior. Undo returned the complete text to the earlier state; redo restored the revision exactly. I created a version snapshot, made an alternate revision, compared history and restored the selected snapshot. That restored text also matched exactly. These are complete text comparisons, rather than presence checks for a short marker.

I added the original file `observation-schedule.csv` through the editor's file dialog and linked the main note to **入口觀察｜十二月七日** with a meaningful relationship. Search located that inherited note; its original `original-workshop-notes.txt` opened in a real new browser tab. Its full text was 991 characters, backed by a 2,767-byte native attachment. The original image loaded at 1000 × 700. The full image and all other attachment bytes remain in the native outputs.

The graph's local one-hop view made the relationship between my new hypothesis and its source understandable on desktop and a 390px phone. Clicking a node returned to the note. This was useful navigation rather than merely a graph screenshot.

The inherited quick-capture draft remained unfinished. I read its full text, opened/read its original 86-byte attachment, closed the draft without saving it as a new note, and verified it again after the final recipient restore. Its original key, text, data fields, file metadata and full file bytes were retained.

Relevant evidence: `writing-observations.json`, `history-operation.json`, `inherited-draft-ui.json`, `C-original-media-and-draft.json`, `screens/history-comparison.png`, `screens/graph-local-1440.png`, `screens/graph-local-390.png`.

## Genuine cold browser and server restart

I used the product's offline-download UI to download the complete workspace. The UI reported 33 notes, approximately 49.2 MB and 1,078 resources.

The first browser process, PID **263376**, exited with code **0**, signal null. The first runtime server, PID **251055**, also exited with code **0**, signal null. Both PIDs were absent afterward; neither 27420 nor 27421 was reachable.

The replacement browser, PID **543622**, started with only `about:blank` in the retained complete profile. Offline mode was enabled before its first app navigation, while the server remained stopped. The first app navigation returned a cached 200 response, `navigator.onLine` was false, and the note's full text equaled the pre-close text.

I then added a new paragraph about the next reversible observation change. The UI reported **已存本機・待同步**. The inherited draft still matched, the original image loaded and the original text file opened offline with the same full text. I exported a complete native archive while still offline.

After restarting the server and restoring connectivity, the UI reached **已同步**. A further complete native export retained the offline work. The replacement browser and restarted server then both exited normally with code 0.

Evidence: `cold-close-outcomes.json`, `cold-offline-first-navigation.json`, `cold-offline-work-and-media.json`, `A-final-close.json`, and the complete pre-cold, offline and synchronized archives.

## Two actual empty independent recipients

Each recipient had its own fresh persistent browser profile, fresh runtime data directory and origin. No storage was pre-seeded. Each exported its empty native state before import; notes, versions, attachments, links, aliases and capture drafts were all zero.

| Stage | Origin / profile | Full imported source | Result before new work |
|---|---|---|---|
| A, primary work | 27420 / profile-A | Complete supplied 392 native | 32 notes, 124 versions, 24 attachments, 61 aliases, 3 relationships, 1 pending capture draft |
| B, first recipient | 27424 / profile-B | A-final-native.zip | 33 notes, 133 versions, 25 attachments, 63 aliases, 4 relationships, 1 pending capture draft |
| C, second recipient | 27428 / profile-C | B-final-native.zip | 34 notes, 135 versions, 25 attachments, 65 aliases, 5 relationships, 1 pending capture draft |
| C, final continued output | Same C | New work continued after restore | **35 notes, 136 versions, 25 attachments, 67 aliases, 6 relationships, 1 pending capture draft** |

In B I found and continued the main note, then wrote **交接一｜週四觀察執行順序（395）**, a 302-character operational handoff with observer rotation, timing, rain conditions and decisions. I linked it to the main hypothesis note and exported the whole workspace.

In C I read that handoff, wrote **交接二｜雨後觀察與下一班決策（395）**, a 324-character rain-condition plan, and added a further real continuation sentence during the enlarged touch revision test. I linked C's plan back to B's handoff. I also reopened the inherited original text and pending draft in C.

### Complete data comparisons

The direct comparison reports retain all raw differences. No owner remap was needed or applied.

For both A → B and B → C, every note field, history field, alias, relationship, notebook/workspace field and capture-draft field matched. All 25 attachment payloads compared equal in full; the pending draft's full file payload also matched.

Imports generate new physical attachment storage paths. Those path fields are explicitly recorded as changed. The same explicit native attachment IDs pair the complete source and recipient payloads; every byte was compared. Export origin and export timestamp also changed. Markdown representations referring to those generated storage paths changed accordingly; the raw archive comparison retains those differences.

Comparing the supplied original archive to final C:

- All **32 original note contents** survived.
- All **124 original versions**, **61 original aliases**, **3 original relationships**, **6 notebooks**, workspace/settings and other original structured fields survived.
- All **24 original attachment payloads** and the original pending-draft file were equal in full.
- No original record or field was missing.
- The raw report has **5,143 equal original leaves and 28 changed leaves**: 24 attachment storage paths, export origin, export time, and two timestamps on the original “入口觀察” note.
- Those two note timestamps changed when I toggled the image preview and undid that operation. Its complete semantic content returned to the original. Its document representation records that real edit/undo sequence.
- C's continued work changed none of the 34 note records it had just restored; it added the new C note, relationship, aliases and version.

Full reports: `compare-A-to-B-restored.json`, `compare-B-to-C-restored.json`, `compare-original-to-C-final.json`, `compare-C-restored-to-C-final.json`, and `final-comparison-summary.json`.

## Three separate enlargement methods

| Method | Actual measurement | Work and outcome |
|---|---|---|
| Fixed-root text enlargement | Root remained 16px; body paragraphs reached 34px. Measured at 1440×900, 390×844, 320×640 and 390×400. | Text remained readable without horizontal document overflow. The desktop new-note button wrapped one Chinese character per line. |
| Root enlargement | Root became 32px; body paragraphs reached 34px. Same viewport matrix. | Text and controls remained reachable. A 390×400 touch test opened format controls and actually undid/redid new prose; full text matched in both directions. |
| Native Chrome browser zoom | Actual X11 Ctrl-plus reached the browser's 200% setting. DPR changed 1 → 2, viewport 1440×900 → 720×450. A separate 780×800 setup produced exactly **390×400**, DPR 2, visual scale 1. | Writing and keyboard undo/redo completed at native 200%. At the measured short-phone size the note and loaded history panel remained readable and actionable. |

The root-enlarged short-phone test recorded actual pointer events with `pointerType: touch`. The undo and redo controls measured 44 × 44 CSS pixels. Its complete before/after/undone/redone texts are in `C-root200-touch-work.json`.

The first attempted fixed-root test used inline styles that the editor replaced, leaving body text at 17px. That attempt is retained and is **not counted** as successful body enlargement. The corrected external stylesheet reached the measured 34px. The earlier touch attempt had an attachment selected and did not change the text; the later plain-paragraph touch test resolved that ambiguity with exact before/after comparisons.

The first native-phone resize attempt still measured 720×450 because of the Playwright viewport setting. Its filename is not used as proof of 390px coverage. `native-200-phone-measurement.json` and `C-native200-phone-history.json` contain the successful 390×400 native-browser measurements.

## Concrete issues and recommended priority

### 1. Fixed-root text enlargement breaks the desktop primary action's shape

At 1440×900, root 16px and text doubled, **新增筆記** wraps each Chinese character onto a separate line in a tall button. This disrupts a normally compact sidebar and weakens scanning. The click target remains usable; the layout cost is unnecessary.

Evidence: `screens/fixed-root16-text200-1440x900.png`.

I would fix the action's available inline space or wrapping behavior while preserving enlarged text, then inspect it alongside the draft action. This should be the first geometry refinement.

### 2. A complete imported collection initially feels like one open document

After importing 32 notes, the app opens a specific note with the note list collapsed. The broad collection is available through navigation and search, but its scope and organization are not immediate. I needed an extra orientation action before treating the workspace as an inherited collection.

Evidence: the sealed imported-first screenshots at 1440, 390 and 320 widths.

I would make the existing list/overview affordance easier to recognize in this state. The content-first page is valuable; adding another explanatory row would consume space without solving the navigation issue as directly.

### 3. Large long titles dominate short enlarged phone views

At 320px and at 390×400 with text/root enlargement, a long title consumes a large fraction of the initial reading area. Scrolling works, and the touch editing path succeeds, but the initial viewport can reveal little prose.

Evidence: `screens/fixed-root16-text200-320x640.png`, `screens/fixed-root16-text200-390x400.png`, and the corresponding root200 matrix views.

I would refine title wrapping and the spacing around the title at large effective text sizes, retaining a readable heading and keeping content closer to the first viewport.

## Retained failures and operator corrections

All original execution errors remain in `events.jsonl` and `product-seal-inventory.json`; later success did not replace them.

The neutral startup instructions pointed at port + 1, while the adapter served the app at the requested port. The first readiness timeout came from that mismatch. I used the actual emitted app port after observing it.

Other failed attempts were operator assumptions: waiting for a file chooser before the product's custom insert dialog, trying to click a relationship control while that dialog was still open, addressing graph navigation before opening its tools menu, matching Chrome's X11 class incorrectly, interpreting `ps`'s “no children” exit as an error, and using a textbox role for the relationship-type input. Each was resolved from the visible UI or process state without reading implementation source. They are not charged as product reliability failures.

The typography and first touch attempts described above remain in the evidence as incomplete attempts. The final conclusions use measured methods and complete observed outcomes.

## Full outputs and cleanup

The final deliverable is:

`/home/nvidia/ping/productive-ui/.artifacts/kanso-cold-395/final-native-output.zip`

It is **846,048 bytes**, contains **233 archive members**, and retains the complete original collection plus the three new notes and subsequent work.

Every full native output remains under `evidence/v08/kanso-cold-395/natives`, except the final output at the explicit artifact path:

| Output | Bytes |
|---|---:|
| A-empty-native.zip | 688 |
| A-pre-cold-native.zip | 828,808 |
| A-cold-offline-native.zip | 829,320 |
| A-final-native.zip | 833,851 |
| B-empty-native.zip | 689 |
| B-restored-native.zip | 833,885 |
| B-final-native.zip | 842,354 |
| C-empty-native.zip | 690 |
| C-restored-native.zip | 842,356 |
| final-native-output.zip | 846,048 |

All four Chrome instances and all four runtime server instances exited with actual **code 0 / signal null**. Xvfb PID 249860 also exited with code 0 / signal null. The A, B and C runtime data/profile/cache directories were removed after their complete outputs and evidence were saved. The owned artifact directory contains only the final native output. Root filesystem usage was **75%**.

The one managed controller remains available only for the subsequent, separately scoped Skill exercise. No product score changes will be made after reading that Skill.

## Seal

**Daily adoption: yes. World-class: no. Score: 88.75/100.**

This is my product-only conclusion, fixed before any Productive UI Skill or author verdict is opened.
