# 頁邊 — refinement 1

Delivered: **2026-12-06T09:42:22.127883+00:00**

## Result

The featured book now wraps according to the actual text size. At 320 CSS pixels with every non-root HTML element's original font size and numeric line height doubled, the book cover and metadata use a vertical composition. The original HTML root font remains 16px. Cover text stays inside the cover, and the full title, author, price and reservation action remain available.

The book details panel keeps its existing bottom actions in view while the introduction scrolls inside a keyboard-focusable reading region. The introduction now uses the panel's full content width below the book identity. The compact secondary action remains beside the primary reservation action. The existing receipt heading states that the reservation is saved at the shop workstation.

## Open

- Preview: https://susuky.github.io/productive-ui/studies/plain-brief-bookshop/refinement-1/index.html
- ZIP: https://susuky.github.io/productive-ui/studies/plain-brief-bookshop/refinement-1/yebian-refinement-1.zip
- Frozen refinement: .artifacts/bookshop-refinement-59/handoff/index.html
- Complete source: .artifacts/bookshop-refinement-59/source/
- Change patch: .artifacts/bookshop-refinement-59/changes.patch

Extract the ZIP and open index.html. The complete static source, artwork, font and bilingual instructions are included.

## Matched observations

The before version is the original initial delivery. Both versions receive the exact native export from ordinary_cold_54 through the real import interface. Each comparison starts in a fresh browser context, at the same viewport, with the same catalogue and reservation. No product data is seeded through storage writes.

At 320×480 and true 2× text, the featured metadata width changes from **142.75px** to **252.00px**. Out-of-cover text line rectangles change from **6** to **0**. The measured title font is **36.80px**. Original, requested and actual font/line-height values are retained for every measured element.

At 390×480 and ordinary text, the original book-detail action ends at **655.41px**, below the viewport. The refinement's action ends at **450.00px**, fully visible. Reading to the end of the introduction does not move the action out of the panel.

| Viewport | Text size | Before action bottom, px | After action bottom, px | Reachable sampled points after |
| --- | --- | ---: | ---: | --- |
| 320x480 | 1× | 747.38 | 450 | 25/25 |
| 320x480 | 2× | 2246.42 | 450 | 25/25 |
| 390x480 | 1× | 655.41 | 450 | 25/25 |
| 390x480 | 2× | 1553 | 450 | 25/25 |

The ordinary 390px shelf still presents its first reserve action within the initial short frame. Desktop typography, cover artwork and unequal shelf composition were inspected in matched screenshots.

## Evidence images

All image paths below are inside evidence/v08/bookshop-refinement-59/.

| Observation | Before | After |
| --- | --- | --- |
| 320px true 2× featured card | attempt3-before-320x480-2x-featured.png | attempt3-after-320x480-2x-featured.png |
| 390×480 ordinary book details | attempt3-before-390x480-1x-detail-first.png | attempt3-after-390x480-1x-detail-first.png |
| 390×480 true 2× book details | attempt3-before-390x480-2x-detail-first.png | attempt3-after-390x480-2x-detail-first.png |
| Ordinary short shelf | attempt3-before-390x480-1x-shelf-first.png | attempt3-after-390x480-1x-shelf-first.png |
| Desktop shelf | attempt3-before-desktop-shelf.png | attempt3-after-desktop-shelf.png |

The reviewer screenshots are retained as reported-failure-narrow-text2x.jpg and reported-failure-short-book-detail.jpg. Additional paired 320/390 ordinary and enlarged first frames, reading-end states, full text computations and raw measurements are retained with the attempt3 prefix.

## Actual workflow and data preservation

The original authored bookshop note is retained in inputs/authored-originals.json. The reviewer native file is retained in inputs/native-offline-source.json. Its saved note differs from the authored original by the observed 15:30→16:00 and Friday→Thursday edits; the complete relation is checked before making any new edit.

Verification uses the real import, edit, save, export, collection and Undo controls:

1. Import the native file and export it again. The entire native data object matches.
2. Open the saved reservation and inspect its complete note.
3. At true 2× text on a 390×480 screen, replace the note with the complete original multilingual author text and save.
4. Export through the interface. The full note matches the external original; ID, code, created timestamp, name, contact, pickup date and every item field remain unchanged.
5. Mark the reservation collected and use the visible Undo. The record, item snapshots, r-1 ID and river bookId are unchanged; updatedAt records the actual transition.
6. Close the full Chromium process, clear its ordinary HTTP cache, reopen with networking disabled before entry, and export again. The complete data object matches the post-Undo workspace.
7. Open the delivered source through file:// with networking disabled from the start and add the featured book through the visible detail action.

Native exports and full records are retained as separate files; the verification compares their actual fields and complete strings.

## Focus and accessibility

The book's reading region is focusable. The keyboard End action scrolls its content while the reservation action remains visible. The actual add action restores focus to its current successor, and the adjacent list action opens the real reservation form.

The targeted 390×480 true-2× dialog audit has no rendered-audit findings and no axe violations. Raw incomplete results remain in the audit JSON. All four short-screen action measurements report the whole control visible and all 25 sampled points reachable.

## Bounded verification and retained failures

Attempt 1 stopped because the bundled workspace meter throws when an original control is completely outside the visible clip. The harness now records that observed state together with raw element bounds.

Attempt 2 reproduced both original issues and found that the new scrollable reading region needed keyboard access. Inspection also caught inherited column direction affecting the ordinary featured card. Both were corrected before the final attempt; the failed report, screenshots and script remain preserved.

Attempt 3 completes the matched 320/390 ordinary/true-2× comparisons, one desktop comparison, the full note/identity/Undo sequence and a fresh offline browser reopen. There are zero recorded page errors. The final file-opening smoke confirms the shipped local path.

## Reproduce

Run from the repository root with the installed Python environment:

    /home/nvidia/ping/markword/.venv/bin/python docs/reviews/v08/bookshop-refinement-59/prepare.py
    /home/nvidia/ping/markword/.venv/bin/python docs/reviews/v08/bookshop-refinement-59/verify.py

The existing server at 127.0.0.1:19544 serves docs. The verification creates numbered attempts and separate browser profiles. The text helper is true-text2x.js; it snapshots actual values before scaling, excludes the HTML root, doubles both numeric font sizes and line heights, and records actual results. It restores the prior overrides before measuring newly rendered elements.

Only the refinement's source, served copy, reports and evidence are written. The original first-working, initial preview and frozen first-handoff remain unchanged.
