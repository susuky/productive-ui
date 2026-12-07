# Ordinary evolution122 — frozen117 findings resolved in new successors

## Result and scope

The reviewable successors are **Stillwork46**, **Bookshop9**, and **Photography12**. They address the six concrete findings from [ordinary-cold-117](../ordinary-cold-117/phase1.md), including the additional narrow-header correction requested after comparing the two Stillwork compositions. The original117 scores remain **17/20, 18/20, and 19/20**, with the original hard-gate results unchanged. This report records implementation and preservation evidence; it assigns no replacement grade.

Only the new successor routes and the ordinary-evolution-122 D/E/W directories were written. All 16 predecessor files were compared directly with their staged preimages and remain unchanged. Current canonical HTML/head context is preserved under E122/canonical-context for root's later integration. The shared service on port19544 remained available throughout.

- D122: `docs/reviews/v08/ordinary-evolution-122`
- E122: `evidence/v08/ordinary-evolution-122`
- W122: `.artifacts/ordinary-evolution-122`
- WebCodex task: `e93a686855734f9cafaff745e72fd118`
- Source inventory: [source-manifest.json](source-manifest.json)
- Source patch: [source.patch](source.patch)
- Evidence map: [evidence-manifest.json](evidence-manifest.json)

## Design decisions and observed changes

### 1. Stillwork's first real task

Two compositions were rendered with the same empty native form and the same Name, Email, Subject, Message, New document, and Save controls. Neither composition introduced sample work or explanatory panels.

| Composition | Arrangement | Desktop message area |
| --- | --- | --- |
| A — selected | Existing rail position, lighter rail, a continuous writing sheet; Name and Email share a row, Subject and Message span the sheet | 912 × 585.625px |
| B | Horizontal workspace navigation above the same writing sheet | 976 × 513.625px |

Root inspected both desktop and 390×480 true2× images and selected A. The lighter rail makes the actual task the strongest surface, retains the existing navigation location, and leaves the taller writing area. At 1440×960 the final form occupies a 960×912px sheet at x335/y24. The native first-work proof then created the complete117 document, returned to Conversations, created the complete117 conversation, saved, reloaded, and compared the resulting native values.

The original short-screen compositions had an ellipsis on a second navigation row. Those images are retained. The final header keeps the complete **Conversations** dropdown and the existing 44px Transfer target on one row, removing the repeated wordmark at narrow widths. At 390×480 and 320×568, the header is 60px at normal text and **80px at true2×**. Conversations is 16px/32px and remains one complete text fragment. The intermediate 320px result that still wrapped to a 128px header is retained alongside its correction.

Evidence: `composition-comparison.json`, `composition-mobile-comparison.json`, `composition-selection.json`, `final-mobile-header-summary.json`, `stillwork-first-flow.json`, and `stillwork-first-document-preserved.json` in E122. The two choices are `stillwork-composition-A-1440.jpg`, `stillwork-composition-B-1440.jpg`, and their `390x480-2x` counterparts. Final short-screen images use `stillwork-selected-header-390x480-2x-final.jpg` and `stillwork-selected-header-320x568-2x-final.jpg`.

### 2. One Stillwork transfer entry, two explicit native scopes

The existing workspace menu is now **Transfer**. Its four actions are Export workspace, Import workspace, Export documents, and Import documents. The documents pair occupies the same menu, separated by a small rule; the duplicate transfer actions were removed from Document actions. No secondary feature received a separate toolbar row.

The original workspace and documents JSON formats remain intact. The documents format still carries its linked conversations. Both A and B imported the original two-document file into a fresh blank profile, exported it again, and preserved the complete records in order `[2,1]`. Both links were traversed through native controls in both directions: document2 ↔ conversation2 and document1 ↔ conversation1. Workspace transfer separately preserved the full workspace, activity, selection, order, draft fields, and linked records.

Evidence: `native-initial-summary.json`, `notes-A-unchanged-transfer-comparison.json`, `notes-B-unchanged-transfer-comparison.json`, `documents-transfer-summary.json`, and the full per-variant transfer records.

### 3. Complete long-token preview wrapping

The preview now allows long tokens to wrap inside its available width. The change applies to preview text and its code, preformatted, and link descendants; the existing renderer and authored text remain unchanged.

At 390×480 true2×, A reproduced the original **346px pane / 3385px scrollWidth**. B has **346px pane / 346px scrollWidth**. At 320px the final preview is 276px wide with 276px scrollWidth. Every full117 unbroken reference remains present. All eight normal/true2× viewport combinations passed the complete-token check.

A further native proof appended a literal code statement and a full URL using the original unbroken reference to the complete117 document, saved it, reloaded it, and exported it. At 390px and 320px true2×, the exact code and URL were present and wrapped into 55 and 69 text fragments respectively. No horizontal pan was required and no content was cut off.

Evidence: the Stillwork rows in `affected-summary.json`; `stillwork-A-affected-390x480-2x.json`, `stillwork-B-affected-390x480-2x.json`; and `preview-code-url-summary.json` with the complete native export and detailed range geometry.

### 4. A quiet Bookshop staff entry within existing navigation

The footer administration button was replaced by **管理**, a muted text control in the existing header navigation beside 逛書 and 已預留. Its accessible name and title are 書目與資料. It has no filled CTA treatment and no separate row. The primary shopper navigation remains first.

All eight viewport/text combinations retained a visible, hittable staff target of at least44px. Native clicks reached 書目與資料 → 管理書目 → 新增書目. The existing author-created ninth book was also opened in the native editor and every form field was checked against the full native book record, including its original `night` cover and numeric price.

Evidence: `bookshop-B-navigation-*.json`, the desktop and short2× navigation screenshots, and `functional-controls.json`.

### 5. Book detail uses the short viewport for reading

The full native book title now belongs to the scrolling content. The generic fixed dialog heading was removed from this book-detail state, and its native Close control shares the existing compact footer with the list and Reserve controls. The actual cover, author, category, price, and complete description remain in the content area.

At 390×480 true2×, the readable body increased from **247px to393px**. The final body spans the390px viewport width. At320×568 true2× it is481px high. The title keeps the prior small-screen font size, doubled exactly during the text-resize proof. The title, cover, description, and long reference were inspected at both ends of the native scroll area. Every footer button was at least44px and received a native hit. Reserve and removal were exercised; the full native data returned to its original values afterward, apart from the export envelope time.

Evidence: the Bookshop rows in `affected-summary.json`; `bookshop-B-affected-390x480-2x-top.jpg`, `-bottom.jpg`; `functional-controls.json`; and `bookshop-controls-after-native.json`.

### 6. Photography gives the image more of the short screen

The gallery dialog uses narrow gutters and fills a short viewport. Its close row has less padding and a controlled symbol line height, while the original font sizes remain. The image retains its full aspect ratio with `object-fit:contain`. The existing inquiry and previous/next rows keep their complete labels on one line.

At390×480 true2×, the header decreased from **106.046875px to62.203125px**. The existing licensed brand-studio photo increased from **288.09375px to390px wide**, with its height following the original aspect ratio. The inquiry phrase and previous/next labels remain complete. Native Previous, Next, and Use this direction actions passed, and the resulting inquiry JSON remained entirely equal to the original file, including both reference IDs in order and its authored timestamps.

Photography's `app.js`, `offline.js`, owner configuration, and credits HTML are byte-identical copies of refinement11. The chronology behavior established before this task remains unchanged. All licensed media continue to use the shared existing asset paths.

Evidence: Photography rows in `affected-summary.json`; `photography-B-affected-390x480-2x-top.jpg`, `-bottom.jpg`; `functional-controls.json`; and `photography-controls-after-native.json`.

## Preservation proof

### Complete original fixtures

All inputs came from `evidence/v08/ordinary-cold-117`, including `authored-data.json`, `stillwork-workspace-before.json`, **`stillwork-notes-linked-before.json`**, `bookshop-before.json`, `photography-before.json`, the original TXT/EML files, and the original EML attachment. The earlier one-note export was inspected during provenance discovery; the final proof uses the later two-linked-note export. Both provenance observations are retained.

The complete multilingual paragraphs and unbroken references were used. The preserved structure includes two conversations, two linked notes, all native IDs and ordering, the author-created ninth book, two reservations, native drafts/settings/counters, and the ordered photo references `brand-studio`, `brand-hands`.

The initial A/B fresh-profile imports and exports compared every raw field. Workspace and Bookshop differed only in the new export envelope time. Photography's whole JSON was equal. The original TXT files matched in full. EML recipient, subject, complete body, ordered references, and full JSON attachment matched; the unchanged-transfer EML itself was byte-for-byte equal to the original117 EML for both variants.

### Real keyboard editing and chronology

Six native editor runs — three products × A/B — positioned the caret in the middle of the full original text using Control+Home and repeated ArrowRight, inserted the original117 marker, used native keyboard Undo and Redo, saved, reloaded, and compared the entire value. The insertion offsets were35 for Stillwork and20 for Bookshop and Photography. The full before, inserted, undone, redone, and reloaded strings are retained in each `*-keyboard-edit.json`.

Post-edit comparison records every changed raw field without normalization:

| Product | Actual change after the required edits |
| --- | --- |
| Stillwork | `selectedNote`2→1; two additional native Save activity records; new export time. Both notes and both conversations remain entirely equal to the original records. |
| Documents transfer | New export time only. |
| Bookshop | The edited first reservation's `updatedAt`; new export time. All book records and the entire second reservation are unchanged. |
| Photography | Real `updatedAt` and `savedAt` from the edit/save. Every other field is unchanged. Repeated downloads preserve these times. |

The resulting files were then imported through native file choosers into another set of fresh blank profiles. Every raw field was retained, including the real new timestamps. Both post-edit EML attachments were decoded, imported through the native JSON import UI into fresh blank profiles, and exported with zero field differences.

Evidence: `keyboard-summary.json`, `post-edit-preservation-summary.json`, each full `post-edit-preservation-*.json`, `native-output-initial-summary.json`, `native-outputs-*-post-edit.json`, `fresh-transfer-summary.json`, and `attachment-fresh-transfer-*.json`.

### Four viewports and genuine text doubling

The required viewports were1440×960,390×844,320×568,390×480. The proof covers48 A/B affected reading states and48 A/B native editor states, with normal and true2× text at each viewport. Additional first-work and header checks cover eight states each.

Each resize audit captures every non-root computed font size and every finite computed line height before applying exact2× values. The root stays16px, browser zoom1, and visualViewport scale1. Native `normal`/`auto` line heights remain recorded as unknown. All full editor values, native caret-to-end actions, and textarea horizontal widths passed. The detailed JSON retains geometry, visible control targets, full text ranges, and per-element resize audits.

### Whole-browser close, then offline before first navigation

Both persistent Chromium browsers were closed completely. Each profile was relaunched with offline mode already enabled. Its initial state was `about:blank` with `navigator.onLine=false`, before visiting any product route. Stillwork, Bookshop, and Photography each returned200 from their Service Worker on their first navigation in that offline browser.

The native UI and exports then verified both complete conversations, both complete documents and bidirectional links, all nine books, both reservations, every inquiry field, and both ordered photo references. The raw export differences were only workspace/Bookshop export envelope times; Photography had zero differences. Seven gallery photos and all eight credits images loaded offline, with their full titles, descriptions, attribution text, and links retained in evidence.

Evidence: `offline-summary.json`, `offline-A.json`, `offline-B.json`, all `*-offline-native.json`, the full offline UI records, and `photography-*-offline-gallery-credits.json`.

## Retained observations and corrections

All original117 review files and evidence remain in place. The A-side measurements reproduce the long-token overflow, book dialog reading loss, and gallery spacing findings. Both Stillwork alternatives and their original short-screen header layout remain available.

The intermediate122 observations are retained in `retained-failure-index.json` and `actions.ndjson`: the first broad book-title replacement assertion stopped before an ambiguous replacement; the initial320px header still wrapped; native automation encountered closed navigation/action menus and an already-active Preview or inquiry state; the first post-edit reservation equality assertion exposed the real updated timestamp; and fixture-to-form cover/price mapping plus an async wrapper were corrected. Complete raw files and relevant screenshots precede the corrected proof. Successful work was continued from the observed state.

## Source, integration, and replay

The successor package contains16 source files totaling236,084 bytes:11 changed files and five unchanged thin copies. Preimages and final snapshots live under E122. Dependencies and media remain shared. All predecessor files and the captured canonical context were directly compared and remained unchanged.

Root integration paths are:

| Successor | Later integration target |
| --- | --- |
| Stillwork46 `demo/evolution.css`, `demo.js`, `index.html`, `sw.js` | `docs/demo/`, merge the changed body/source while retaining current canonical head and placeholder contrast |
| Bookshop9 package | Keep this complete native route; update the current canonical Bookshop wrapper's selected route with its existing SEO context |
| Photography12 `evolution.css`, `index.html`, `sw.js` | Current `docs/studies/plain-brief-photography/`; retain its canonical head, actual gallery, licensed asset mapping, and current metadata |

The current canonical head/body snapshots are recorded in `canonical-context.json`. The source patch targets only the new successor paths. It was replayed into an isolated thin directory seeded from the exact preimages, then all16 resulting files were directly compared with the final successors and source snapshots. Every comparison passed; the replay directory was removed.

From repository root, replay the source patch with:

```sh
python3 .artifacts/ordinary-evolution-122/replay-source.py
```

The complete native proof helpers are preserved in W122. The standalone orchestrator writes to a new output directory and shares installed Playwright and media:

```sh
node .artifacts/ordinary-evolution-122/replay-proof.cjs .artifacts/ordinary-evolution-122/proof-replay
```

The constituent helpers were executed for the evidence above. The assembled orchestrator received a syntax check; no additional broad browser run was added after the requested proof completed.

All nine successor JavaScript files and the replay orchestrator passed `node --check`. The required `python3 scripts/check.py` exited0: maintained local links passed, and its existing453 frozen-submission/captured-response link observations remain recorded. The final resource observation was76% root-disk use with846GiB available; E122 was30MiB and the live runtime profiles list was empty. All owned browsers are closed. The final freeze and driver shutdown are recorded in `frozen.json` and E122's cleanup record.
