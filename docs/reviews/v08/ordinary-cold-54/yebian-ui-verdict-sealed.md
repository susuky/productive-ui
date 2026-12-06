# Sealed independent UI verdict — Yebian / 頁邊

Sealed: 2026-12-06 UTC, before reading Productive UI, the builder's brief, implementation reports, process archives, or any other review. Reviewed frozen first handoff: http://127.0.0.1:19544/studies/plain-brief-bookshop/initial/index.html . Reviewer: ordinary-cold-54.

## Decision

**Score: 8.8 / 10 (88 / 100). Daily adoption: Conditional. World-class actual product: No.**

I would use this for a small bookshop's reservation work on one shared browser. Browsing, searching, creating a reservation, changing the pickup date, cancelling and restoring, downloading a receipt, and moving the complete data to a fresh browser all worked. The appearance is calm, memorable, and unusually coherent for a local utility.

My adoption condition is the operating model: the data dialog says records live in the current browser; my empty-profile test also had zero reservations until I imported the backup. A customer using a separate device therefore needs an explicit delivery step or an equally explicit in-store-only journey. The first browsing screen and successful reservation flow feel like a customer-facing reservation website. The local-data explanation currently sits inside the ellipsis menu. For a shared shop counter device I would adopt it; for customers booking remotely I would require a visible route that reaches the shop.

The main visual weakness I personally saw is the featured book at 320px with actual doubled text and line height: it keeps a narrow side-by-side arrangement, breaking its title into a slender column and clipping the text embedded in the cover. The regular mobile shelf is substantially better. The book-cover typography also needs more care than the surrounding interface. These are concrete gaps in an otherwise competent product.

## Scores from ordinary use

Each category is equally weighted. The unrounded mean is 8.8.

| Category | Score / 10 | Observed basis |
|---|---:|---|
| First-glance appeal | 8.5 | Cream paper background, dark green text, a red bookmark accent, and illustrated covers form a convincing small-bookshop identity. The leading book has emphasis without hiding the rest of the shelf. |
| Information hierarchy | 9 | Browse, shop reservations, cart count, categories, search, price, and reserve actions are easy to distinguish. The internal reservation list gives date, reader, book, total, and next actions in a readable order. |
| First use | 9 | I clicked the featured book, read its detail, added it, and followed the changed button to my list. The next step was discoverable. A separate local-browser operating explanation would improve the customer-facing interpretation. |
| Reading and editing | 8.5 | My full multi-paragraph Chinese/English/French note, punctuation, accent, and emoji survived. Middle-selection editing and native keyboard Undo worked. The short-screen detail requires scrolling before the reserve action; enlarged cover text and the featured title are less comfortable. |
| Daily speed | 9 | Author search, reservation-code search, direct edit, cancellation Undo, and receipt download are useful short paths. The local data menu keeps backup operations out of the daily shelf. |
| Mobile and enlargement | 8 | The 320px shelf and 390×480 normal-text shelf are usable and have no horizontal page overflow. Actual 200% font and line height preserve navigation and editing, but the featured cover/title stay too narrow at 320px. |
| Content fidelity | 10 | Full authored note preserved exactly through edits, native export, full browser restart, offline edit, empty-profile native import, full restart, and export. Every nested data field and relation compared exactly in the import round trip. |
| Error recovery | 9 | Actual cancellation Undo restored pending status. An unrelated JSON was rejected with a visible error next to the import area, and consecutive full native exports proved all data fields unchanged. |
| Brand recognition | 8.5 | The bookmark mark, editorial typography, warm paper, and coordinated book covers belong together. Cover typography at compact sizes is the weakest part of the identity. |
| Finish | 8.5 | Receipts, full-data import preview/confirmation, clear local-data explanation in settings, pending/completed/cancelled states, and offline reopening feel considered. The enlarged featured card and operating-model communication need refinement. |

## Authored material and first contact

The complete original note was written before opening any product and is retained in `.artifacts/ordinary-cold-54/authored-originals.json`. It asks to collect a gift book for Léa, includes several full Chinese paragraphs, an English collection/delay paragraph, French thanks, an emoji, and contact hours. I did not shorten, normalize, flatten, or replace it with a fixture.

The first impression and first action were sealed separately in `docs/reviews/v08/ordinary-cold-54/yebian-first-impression-sealed.md`. The first action was opening the featured book “沿著河，慢慢走.” Fresh persistent browser profiles were `profile-yebian` and `profile-yebian-import` under my owned artifact directory.

## Actual successful operations

1. Opened the featured book detail, added one copy, opened the reservation list, and entered my complete name, email, collection date, and original multi-paragraph note.
2. Changed 15:30 to 16:00 using selection and keyboard insertion, invoked native Ctrl+Z, checked the entire note, then reapplied the intended change.
3. Created reservation YB-0001 for one copy of “沿著河，慢慢走,” NT$360. Downloaded the native text receipt with the complete note.
4. Searched the shelf for author 林予安 and found “把日子摺成一頁.” Tested an absent query and its recovery state. Searched the shop ledger by YB-0001.
5. Opened the reservation editor and selected the actual middle-of-note phrase “please email me before Friday evening.” Replaced it with Thursday evening, used native Undo, compared the entire original edit value exactly, and saved the intended Thursday revision.
6. Cancelled the reservation and clicked its actual Undo. The reservation returned to pending; the note stayed intact.
7. Downloaded the product's native full backup using 匯出全部資料. Closed the entire persistent browser, reopened it, and exported again. Every field under `data` was equal; only the wrapper's `exportedAt` differed.
8. Closed the entire browser again, reopened the same persistent profile with network access disabled before navigation, opened the application, changed the collection date from December 12 to December 19, saved, and downloaded a new native backup. `navigator.onLine` was false.
9. Opened a fresh persistent profile. It contained zero reservations. Selected the native backup through the visible import file input, reviewed the import confirmation, clicked 匯入並取代, closed the full browser, reopened it, and downloaded a fresh native export.
10. Compared every nested field in the exported data. Books, reservations, notes, IDs, item snapshots, bookId relations, quantity, prices, created/updated timestamps, draft state, record drafts, book draft, and sequence counters were all exactly equal. Only the wrapper's new `exportedAt` changed.
11. At 390×480 with actual doubled fonts and line heights, selected the middle English phrase again, typed a different phrase, used native Ctrl+Z, checked the entire note exactly, and saved. The textarea's computed font was 32px, line height 56px, and CSS zoom 1.
12. Submitted an unrelated JSON file to the native importer. It produced a clear visible error adjacent to that control. Consecutive native exports immediately before and after a repeat of that rejected import matched on every data field.

The record retained ID `r-1`, code `YB-0001`, book relation `river`, quantity 1, price 360, and pending status. No direct storage injection was used.

## Responsive and visual evidence

I personally inspected screenshots at 1440 desktop, 320 narrow, 390×480 short phone, and actual 200% text/line-height. The enlargement procedure captured the computed font size and line height of each existing element, then doubled both values. It did not apply CSS zoom or a screenshot transform. Each desktop/narrow baseline was freshly reloaded at its target viewport before enlargement.

The desktop heading changed from 46.08px / 62.208px line height to 92.16px / 124.416px, with zoom 1. Both the narrow and desktop enlarged page widths equalled their viewport widths.

- `yebian-01-first.jpg`: first desktop screen.
- `yebian-26-narrow-shelf.jpg`: regular 320px shelf. Actions remain legible; the leading cover is compact.
- `yebian-27-short-shelf.jpg`: 390×480 shelf. Featured cover, title, price, and reserve action remain together.
- `yebian-28-short-book-detail.jpg`: 390×480 detail. The descriptive copy occupies the first viewport and the reserve action needs scrolling.
- `yebian-32-short-edit-text2x.jpg`: 390×480, full-note editor with real enlarged text. Header stays available and the long note remains editable.
- `yebian-34-narrow-text2x.jpg`: the principal visual defect. The featured card retains two narrow columns; title reading and cover typography suffer.
- `yebian-35-desktop-text2x.jpg`: enlarged desktop navigation and shelf remain within the viewport; the oversized cover typography is visibly less controlled.
- `yebian-36-invalid-import.jpg`: rejected import error visible directly below the file input, inside the same dialog.

All these images and accompanying JSON snapshots are under `evidence/v08/ordinary-cold-54/`.

## Concrete next changes

1. At narrow widths with large user text, stack the featured book's readable title and metadata into a full-width section. Preserve an attractive cover image without allowing its decorative typography to become clipped enlarged text.
2. Make the intended reservation destination clear at the moment a reservation is created. For a one-device shop ledger, identify the in-store context in the existing workflow. For remote customer booking, add a delivery mechanism with a visible completion state.
3. Bring the short-phone book detail's reserve action closer to the reader's current context, especially after a long description. A compact sticky action would reduce backtracking without consuming a second explanatory row.
4. Refine the compact book-cover typography and author/title placement. The surrounding layout is more polished than the smallest covers.

## Complete evidence and comparison files

- `yebian-middle-edit-full.json`
- `yebian-text2x-edit-full.json`
- `yebian-cancel-undo-actions.json`
- `yebian-native-source.json`
- `yebian-native-reopened.json`
- `yebian-browser-reopen-all-fields.json`
- `yebian-offline-navigation.json`
- `yebian-offline-edit-result.json`
- `yebian-native-offline-source.json`
- `yebian-native-import-reopened.json`
- `yebian-native-all-field-differences.json`
- `yebian-narrow-text2x-computed.json`
- `yebian-desktop-text2x-computed.json`
- `yebian-native-before-invalid-controlled.json`
- `yebian-native-after-invalid-controlled.json`
- `yebian-invalid-import-preservation.json`
- Complete command and result logs: `commands.jsonl`, `results.jsonl`.

A first invalid-import comparison used a baseline from before my legitimate enlarged-text Save and therefore recorded that Save's changed `updatedAt`. I repeated the comparison using consecutive native exports to isolate the rejected import; all data fields were then identical. Both the original command result and corrected controlled comparison are retained.

This verdict is sealed. Subsequent source inspection, builder explanations, or later product fixes will be discussed separately and will not change these scores.
