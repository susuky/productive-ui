# Post-freeze addendum: HOME demonstration destination

Recorded 2026-12-05, after the Phase 1 freeze at **05:51:02 UTC**. This is a bounded correction to the HOME destination finding. The frozen `first-verdict.md`, `criterion-ledger.json` and `provenance.json` remain unchanged.

## Correction

**The HOME hero opens a working bookshop. I withdraw the original deduction for leading to a study/documentation detour.** In Phase 1, I stopped after observing `/studies/margin/` and a metadata title containing “Design Study,” because the review restricted access to historical reports. I then inferred a document destination. That inference exceeded the evidence. The path and metadata did not establish the page's actual function.

The parent subsequently identified the destination as the live Margin bookshop and requested a bounded replay. I used a new private browser context, entered through HOME's actual `#stage-link`, and operated the bookshop without reading its implementation. The source inventory that followed did not include the Margin implementation.

## Observed route and result

| UTC interval / event | Actual operation | Observed result |
|---|---|---|
| 05:55:24.825–05:55:25.212 | Open HOME and activate its displayed hero link | Destination `/studies/margin/`; live shelves, six books, search, category filters and Reading list. The settled runtime title is “Margin — A little room for a good book.” |
| 05:56:28.507–05:56:28.668 | Activate “The Shape of a Quiet Day” | Book detail with cover, author, description, previous/next controls, close route and “Save to reading list.” |
| 05:59:23.084–05:59:23.407 | Save the book, close detail, open Reading list, reload | The list has one book, “The Shape of a Quiet Day” by Mara Ellis. The same record remains after reload at `?view=list`. |
| 06:00:01.405–06:00:02.019 | Reopen the saved book and allow its entrance animation to settle | The actual dialog is painted coherently; its action reads “Saved to reading list.” |

The book cover, large readable title, short description and quiet save control make the destination immediately understandable. The saved-list route preserves a useful result on reload. This supplies a concrete strength for **5/5 discovery/completion** in the corrected HOME assessment.

## Effect on the verdict

| Item | Frozen Phase 1 | Corrected post-freeze assessment |
|---|---:|---:|
| HOME discovery/completion | 4/5 | **5/5** |
| HOME total | 96/100 | **98/100** |
| Adopt for the requested first-visit/install/demo task | Yes | **Yes** |
| World-class in the operated first-visitor scope | No | **No** |

All other criterion marks remain as frozen. The mobile first-impression deduction remains: at the fresh 390 px first view, the direct product sentence “Design, build, and keep improving your product” was absent while the slogan and “ONE DESIGN ENGINEER SKILL” remained. The first visit's core question is what this product helps the visitor do. The remaining deduction concerns that immediate phone explanation, not the destination. The working demonstration materially improves the original assessment; it does not change what the original mobile first view displayed.

The frozen scores for A, B, C and P remain **98, 100, 100 and 96**. This replay does not re-open their judgments.

## Evidence and retained capture correction

All paths below are within `evidence/v08/ordinary-and-pottery-cold-16/`:

- `postfreeze-operations.jsonl`: timestamped operations and actual returned text/URLs.
- `HOMEPost-margin-actual-entry.png` and `.json`: actual hero destination.
- `HOMEPost-margin-book-detail.png` and `.json`: initial detail capture.
- `HOMEPost-margin-saved-detail.png` and `.json`: saved state.
- `HOMEPost-margin-reading-list.png` and `.json`: one saved book.
- `HOMEPost-margin-reading-list-reloaded.png` and `.json`: saved book after reload.
- `HOMEPost-margin-book-detail-stable.png` and `.json`: settled saved-book dialog.
- `postfreeze-browser-errors.json`: browser error log written during cleanup.

The first book-detail screenshot was captured during the entrance transition and shows the blurred backdrop before the dialog had finished painting. Its DOM observation already contained the open dialog. I retained that capture and made the explicitly named `-stable` capture after 450 ms. The transient capture is not treated as a product defect.

## Setup and cleanup

The post-freeze browser reused the original review's installed Node Playwright setup: Chromium 159.0.8154.6, headless, `--no-sandbox`, default desktop input configuration, DPR 1, a fresh 1440 × 900 private context. All book operations used visible controls; no application-state injection was used.

The one captured worker was `015ebe1172a74a4b8908bdda2c3e6b49`, started at 05:55:01.353 UTC. Browser close was requested through EOF at 06:01:10 UTC. Its final drain is recorded in the Phase 2 provenance. The earlier Phase 1 worker had already exited before this worker was created. The docs server was left running and no product source was edited.
