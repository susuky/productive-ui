# Margin — editorial refinement, v07

## Working brief

A curious reader wants a book worth spending time with. The first action is to explore a cover or search the shelves; the completed result is a personal selection that can be reviewed and resumed on another visit. Desktop discovery and a short phone must both feel considered. Preserve all six fictional books, descriptions, bookseller notes, category and author search, URL/history navigation, save/remove/undo, storage retry, keyboard return, and offline operation.

Work began on 2026-12-04 at 04:39 UTC. Final verification timestamps are recorded in [verification.json](verification.json).

## Direction and comparison

The existing cream paper, forest ink, terracotta mark, original books, and bookseller voice were useful identity assets. The uniform tinted product stages and two-book promotional collage were the weaker part: they gave similar visual emphasis to every object, while the personal note was only visible after opening a detail.

Two compositions were rendered with the same real content at 1440 × 1000 and 390 × 844. Each prototype's first book action was exercised.

- [Direction A](direction-a.html): an editorial folio, with expressive display type, one featured cover, and the actual bookseller note in its margin.
- [Direction B](direction-b.html): a saturated cover wall, centered headline and four-book lineup. Its hero duplicated the catalogue and moved browsing further down the page.

A was selected. The chosen grammar carries through the catalogue, saved list, native detail dialog and empty states. The homepage now uses one featured book as an editorial recommendation; catalogue covers sit directly on the paper canvas, with original descriptions visible on desktop. Saved books become rows with summaries on both desktop and phone so a reader can compare their choices.

### References that changed decisions

- [Daunt Books](https://dauntbooks.co.uk/), observed in [reference-daunt.jpg](reference-daunt.jpg): a recognizable literary masthead, a distinctive illustrated lead, and category-led discovery. Margin retains an immediate book action and a reachable shelf search within its own smaller catalogue.
- [Apartamento Books](https://www.apartamentomagazine.com/category/shop/books/), observed in [reference-apartamento-books.jpg](reference-apartamento-books.jpg): the covers themselves carry most of the visual character, with minimal repeated framing. Margin follows that useful mechanism while adding its bookseller voice and personal-list continuity.
- [Newsreader source](https://github.com/google/fonts/tree/main/ofl/newsreader): self-hosted normal and italic WOFF2 files, with the SIL Open Font License retained in `assets/fonts/OFL.txt`. The live site makes no external font request.

These references informed hierarchy and product presentation; no reference artwork is used by the live shop.

## What changed

### Visual craft

- Newsreader gives the main headline, book names, descriptions and notes a consistent editorial voice. Quiet sans-serif labels keep navigation and status recognizable.
- The six original SVG covers retain their subject and palette relationships, with fuller original still-life, architecture, map, lighthouse, botanical and night-window illustrations. All cover art remains local, editable SVG.
- A restrained outlined page behind the featured book replaces the promotional arch and sticker. Red is reserved for the shop's mark, editorial labels, selected categories and focus.
- Catalogue cover stages lose their tinted boxes. Shared baselines, numbered folios and fine rules organize the shelf.
- Hover lifts belong to the book object, and the detail entrance is brief. Reduced-motion preference disables these transitions.

### Working journeys

- The saved list includes each original description. Its review action opens the last saved book inspected, including after reload.
- Saved-list categories reflect the books present. A one-category list hides the category row when it provides no further choice.
- Previous/Next review also works within the current filtered shelves. The native dialog keeps navigation in a sticky header and Save in a sticky footer.
- On a phone, cover and title share the first detail region. The description and bookseller note retain a comfortable full-width reading measure.
- Toast dismissal and completed Undo restore a useful visible focus target. A focused toast does not auto-hide underneath keyboard use.
- The existing real localStorage failure/retry path is retained: failure does not change the saved state, and retry confirms the write before displaying success.

## Evidence

Before/after comparison captures use fresh isolated Chrome contexts and the same six books. Saved-list pairs contain the same three saved books; detail pairs open The Shape of a Quiet Day from that list. Desktop is 1440 × 1000; phone is 390 × 844. The new short-phone and narrow-phone captures use 360 × 640 and 320 × 576.

| State | Before | Current |
| --- | --- | --- |
| Desktop discovery | [Before](before-desktop-home.jpg) | [Current](after-desktop-home.jpg) |
| Phone discovery | [Before](before-phone-home.jpg) | [Current](after-phone-home.jpg) |
| Desktop saved list, 3 books | [Before](before-desktop-list.jpg) | [Current](after-desktop-list.jpg) |
| Phone saved list, 3 books | [Before](before-phone-list.jpg) | [Current](after-phone-list.jpg) |
| Desktop book detail | [Before](before-desktop-detail.jpg) | [Current](after-desktop-detail.jpg) |
| Phone book detail | [Before](before-phone-detail.jpg) | [Current](after-phone-detail.jpg) |

Additional observed states:

- [360 × 640 discovery](after-phone-short-home.jpg)
- [360 × 640 detail](after-phone-short-detail.jpg)
- [320 × 576 detail](after-phone-narrow-detail.jpg)
- [One saved book](after-phone-one-book.jpg)
- [Reading-list review](after-phone-review.jpg)
- [Actual failed storage write](after-phone-storage-failure.jpg)
- [Homepage feature crop](home-feature.jpg): a direct crop of the actual desktop hero, suitable for the showcase's phone presentation.

The before screenshots were captured before the current implementation changes. Existing `initial/` and historical `evidence/` files were not changed.

## Verification

Run from the repository root:

```sh
node scripts/verify-margin-design.mjs
```

The verifier creates an isolated local server and isolated Chrome contexts, uses visible controls for the user journey, writes the current screenshots and [verification.json](verification.json), then closes its browser and server.

Observed result: **10 journey groups passed; 9 rendered audits passed; 0 browser errors.** The audits use a 12 px live-text target and 24 px control-target minimum. No audit findings or manual paint cases were returned in the tested states.

The completed checks cover:

1. Four home viewports, no horizontal overflow, all six books, and the short-phone first-frame search.
2. Phone detail navigation and Save reachability; save, one-book list, reload and review at three phone sizes.
3. Desktop title/author search, categories, independent shelves/list query context and reload.
4. Review navigation, endpoint focus, remove/Undo, contained Tab traversal, Escape return and browser Forward.
5. Continue review at the previously inspected saved book after reload.
6. Last-book removal, Undo, empty-list recovery and no-results recovery.
7. A real failed `Storage.prototype.setItem` call for the reading list, unchanged saved state, successful retry, dismissal focus and reload.
8. Offline file launch with local fonts/covers, author search, book detail, save and reload; no HTTP(S) request.

The first focus assertion sampled the native dialog's closed flag before its close event completed. An isolated replay confirmed the return target; the regression check now waits for both the closed state and the expected visible focus target. The completed suite passes.

At 360 × 640, the catalogue begins at y = 508.73 and the search ends at y = 629.42, measured from DOM rectangles at the initial scroll position. At 320 × 576, the catalogue heading is in the first frame and search follows with a short scroll. In all three phone sizes, Back, Previous/Next and Save are within the viewport when the detail first opens. The narrowest detail scrolls its longer prose while retaining these controls.

JavaScript syntax and repository link checks pass. Integration replay caught Chrome's CORS rejection of file-URL web fonts during a cold offline opening. Both licensed font resources now load from CSS data URLs, preserving the same typography in HTTP and direct-file use. The complete original 17-check study suite passes after this repair.

## Judgment

The visual result has a clear editorial sequence, richer original artwork and consistent typography through the working states. The saved list now supports comparison and returning to a particular book, and short-phone detail controls are reachable. Desktop discovery intentionally gives more space to the featured recommendation; the shelf link remains visible in the first frame.

This implementation record does not assign its own visual score. The release records independent review separately.
