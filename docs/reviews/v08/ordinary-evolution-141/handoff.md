# Builder 141 handoff

## Frozen implementation

Root selected **Stillwork A and Bookshop A** after viewing their rendered desktop and aligned mobile alternatives. S1, B1, B2 and P1 are implemented in these thin successors:

- docs/studies/stillwork/refinement-48/demo/
- docs/studies/plain-brief-bookshop/refinement-11/
- docs/studies/plain-brief-photography/refinement-14/

The exact pack is evidence/v08/ordinary-evolution-141/manifest.json, source-16.patch, preimages/ and postimages/: **16 files, 10 changed and 6 identical**. The pack stayed unchanged after root began canonical 144 integration. This builder did not modify canonical apps or the original 47/10/13 versions.

**The final footer semantic grouping is included in the frozen photography index.html postimage.** Existing service names use inline footer-service spans, preserving the full 台南・人像／家庭／個人品牌 text and keeping 個人品牌 together at 320×568 with true 200% text. All destination entries remain intact.

## Final full native artifacts

All paths below are under /home/nvidia/ping/productive-ui/evidence/v08/ordinary-evolution-141/:

| App | Complete final data |
| --- | --- |
| Stillwork | cold-still-after-edit.json |
| Bookshop | cold-book-after-edit.json |
| Photography | cold-photo-after-images-and-credits.json |
| Bookshop original reservation receipts | cold-book-receipt-0001.txt; cold-book-receipt-0002.txt |
| Photography actual native text and email | cold-photo-after-edit.txt; cold-photo-after-edit.eml |
| Actual decoded cold email attachment/body | cold-photo-after-edit-part-2.json; cold-photo-after-edit-part-1.txt |
| Full actual email headers/recipient/subject/MIME content | cold-photo-after-edit-complete-eml-structure.json |

The Bookshop export contains all original books, both reservations and the unsent draft; the new full-length bilingual book and the native cold edit are retained. Both receipts are byte-exact throughout.

The original 136 fixtures, long titles, entire prose, drafts, IDs, relationships and timestamps remain available. Every full comparison and raw difference is indexed in comparison-index.json. No fields were silently removed or normalized.

## Key visual evidence

- S1: ab-still-original-1440.png → ab-still-a-settled-1440.png; clean final cold-still-desktop-normal.png.
- B1: ab-book-original-long-1440.png → ab-book-a-long-1440.png; ab-book-a-shelf-1440.png; aligned mobile ab-book-a-long-390-480-text200-aligned.png.
- B2: baseline-manager-390-480-text200.png → candidate-manager-390-480-text200.png; candidate-manager-real-keyboard-focus-after-reload-text200.png.
- P1: baseline-photo-320-568-text200.png → final-photo-320-568-text200.png; cold-photo-footer-text200.png.
- Cold actual images: cold-photo-cached-image-1.jpg through -8.jpg and -8-context.jpg.
- Cold credits: cold-photo-credits-top.jpg; cold-photo-credits-last-entry-corrected.jpg; complete cold-photo-credits-full.txt.

Each matrix image has its corresponding computed-font and geometry files. The A/B source alternatives, initial incomplete captures and all subsequent corrections remain preserved.

## Validation result

- Four affected-flow matrices at all four required viewports, normal and actual 200% text.
- 201 font reports, 26,027 element observations, 0 font/finite-line-height mismatches; root 16 px and zoom 1.
- Native middle edits with full-string Undo/Redo/Save/Reload verification in all apps, warm and cold.
- Fresh blank native import/export roundtrip for all apps; Photography imported the actual decoded EML attachment.
- 30 complete-field comparison records and 15 exact raw-byte comparisons, with all native format differences retained.
- Actual cold browser launched offline before initial about:blank navigation, from the fully closed warm profile; all full data, 8 cached JPEGs and credits available.
- All 9 JavaScript syntax checks passed; maintained check exit 0, with its 453 historical warnings retained and none matching 141 scopes.

See validation.md, implementation.md, evidence-index.md and the archived replay/README.md. completion.md records the final observed browser-tree shutdown, driver exit and cleanup.

## Review boundary

This is builder validation. No Phase 2 review or new scores were produced. The independent 136 scores, rubric, Pass/Fail gates, original findings and evidence remain frozen.
