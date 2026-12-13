# Paperform walkthrough

The original editor at 320 × 480 occupies 1,268 CSS px. In the original X-edit walkthrough the paper starts at −156px and the warning starts at 593.55px. See before.log, before.png and before-edit.png. Both side and belt compositions in output/ show the same second Studio pass at X 108 and X 94. The side list retains more of the sheet and multiple dated rows.

The delivered view keeps the sheet, its selection, the position, dimensions, angle, page buttons and Undo in one viewport. The 5 mm gap advisory is separate from an intersection or the inset. Exactly touching edges stay legal. Page and sticker IDs travel in the optional selection object in native v1 JSON. The original browser key and project/page/sticker snapshot remain in use.

## Evidence

- host.mjs serves the product beneath /work/paper/ on a temporary HTTP origin. It blocks other origins and closes its Playwright browser and server on completion. Test contexts use DPR 1, en-US, native desktop 1440 × 900, touch and mobile emulation at 390 × 640 and 320 × 480.
- before.mjs and before.log retain the initial walkthrough. initial-*.json and initial-*.png preserve the first rendered and axe findings. The list name differed from visible text, heading one was hidden on phones, and the enlarged phone layout allowed overlapping labels and horizontal overflow. Native list contents now supply accessible names. The heading stays available. Fields and identity reflow and the page can grow vertically with enlarged text.
- paint.mjs records the three sizes before and after changing the second Studio pass to X 94. See delivered-*.json and delivered-*.png. Axe found zero violations in six ordinary views. The rendered audit still flags small type within the unmodified printable artwork, 15 text nodes at default size and 7 for the two 200% enlargement variants. No non-artwork findings remain in those snapshots. At 200% enlarged controls use more vertical space. Scaling the SVG text alone in the artificial text-only audit can crowd the fixed-size artwork.
- first-320-edge.png retains the notification covering the page controls and clipping of a long decimal. replay-320-edge.png shows the same edit after compact feedback and numeric padding changes. first.log and replay.log show both functional runs. The PDF uses one page and its source drawing matches the native standalone SVG for the edited page.
- extra.mjs and extra.log cover both original and final SVG downloads, touch drag and undo, the last sticker, storage failure and retry, exact rotated contact and spacing, a covered sticker with the same text and no date, and responsive switching. bottom-item.png shows the last item revealed.
- walk.mjs covers both pages and all fields, keyboard shortcuts, native downloads and import, invalid-file retry, a real legacy storage snapshot shape, and fresh browser contexts resuming the chosen page and sticker from the downloaded JSON. Each exported project was compared with the expected full values of all stickers, including unchanged neighbours.

All tests use the supplied browser locally. No network assets or changes outside the run were needed.
