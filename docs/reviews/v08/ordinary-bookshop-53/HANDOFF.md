# 頁邊 — first handoff

Created: **2026-12-06T08:28:14.247465+00:00**

## Open and use

- Preview: http://127.0.0.1:19544/studies/plain-brief-bookshop/initial/index.html
- Local entry: .artifacts/ordinary-bookshop-53/first-handoff/index.html
- Ready-to-open package: .artifacts/ordinary-bookshop-53/yebian-local.zip
- Complete editable source: .artifacts/ordinary-bookshop-53/source/
- Served copy: docs/studies/plain-brief-bookshop/initial/
- Traditional Chinese usage guide: README.zh-TW.md inside both the frozen folder and package.

Extract the package and open index.html. The package contains the complete source and requires no build step. Start with the editable original eight-book catalogue and an empty reservation book.

## Product decisions

The local browser is the shop workstation. Customers browse books and save reservations on this workstation; the shop views pending, collected and cancelled records. Native JSON export/import moves the catalogue, records, complete notes and unfinished drafts between computers. The file-first implementation can start and save offline; the HTTP entry adds a service worker for disconnected reopening after a successful first visit.

The selected composition is Route B: a low editorial masthead and an unequal shelf with the featured title, artwork, context and reserve action together. Warm paper, dark botanical ink, live serif cover typography and a red margin mark continue through the catalogue, reservation sheet and counter. Route A and Route B remain as actual rendered comparisons with the same content and viewports.

Initial titles, authors, descriptions and cover art are original fictional material. The catalogue editor lets the shop replace them through the interface. It supports title, author, category, price, description, cover treatment and available/paused/hidden status. Existing reservations retain their original book snapshots.

## Complete workflows

| Need | Delivered behaviour |
| --- | --- |
| Browse | Search title/author, filter category, read details, recover from empty search. |
| Reserve | Multiple books and quantities, name/contact/date, full multiline notes, durable unfinished draft. |
| Confirm | Receipt and stable reservation code appear after the actual save; text receipt download includes complete notes. |
| Counter | Pending/collected/cancelled, search, complete details, edit pickup data, direct collection, cancellation, restore and Undo. |
| Daily queue | Today, past pickup date and upcoming groups retain actual dates and full book titles. |
| Edit notes | Long Unicode content and line breaks survive save, reload, export and import; per-record edit drafts can be saved or discarded. |
| Offline | Direct file opening works on first disconnected use. A fresh HTTP service-worker installation survives ordinary-cache clearing and disconnected reopening. |
| Transfer | Export whole workspace; preview import counts and explicitly replace destination data. Invalid input leaves current records intact. |
| Failed write | Retain draft, show actual failure, export current authored data, retry once without a false committed record. |

## Recorded delivery sequence

| Stage | Retained evidence |
| --- | --- |
| First complete working version | first-working/, first-working-created.json and first-working-report.json; created 2026-12-06T08:02:15.031040+00:00. |
| Autonomous product pass | refine.py, refinement-applied.json, decisions.md; date groups and direct collection, reducing an identified pickup from two deliberate clicks to one. |
| Attempt 1 | Actual search recovery passed; native-method restoration in the test harness returned a function and caused Illegal invocation. The failure report is retained. |
| Attempt 2 | Actual failed-write/export/retry passed; the focus check ran before the scheduled animation frame. The continuation waits for the actual focused successor. |
| Accessibility repairs | Native visible names replace cover/brand accessible labels that omitted visible content. Coffee-cover text contrast corrected from the measured 4.28:1. |
| Final full-flow continuation | Eight remaining workflow checks completed; active counter, record, cart and enlarged-editor audits retained. |
| Observed surface repairs | Phone search shares the existing toolbar, long-note Close remains visible, 200% editor Save/Close measured and activated. |
| Final short counter | First collection action top 436.31px, height 40.00px at 390×480; all 25 sampled hit points reachable. |
| First handoff | 2026-12-06T08:28:14.247465+00:00; first-handoff/ and yebian-local.zip. |

## Verification and evidence

The complete first-working workflow has seven successful checks and zero browser errors. It includes exact authored long-note persistence, a three-book receipt, all status transitions, draft editing, export/import into an empty browser context and an original long catalogue title.

The final continuation verifies keyboard focus and return, an IME composition Enter event, date groups and direct collection/Undo, draft discard, invalid import recovery, the 390×480 and 320px reservation journeys, 200% text enlargement and HTTP offline first save. Browser errors recorded in the completed continuation: zero.

The final default desktop (1440×1000) and short-phone (390×480) rendered CLI checks both exit 0, with no rendered-audit findings and no axe violations. The final affected short-phone counter also has no findings and no axe violations. Retained axe incomplete items identify manual checks for graphic-background contrast and row-group semantics. Rendered cover contrast and the visible table grouping were inspected separately; incomplete entries remain in the raw reports.

Long-note Close and 200% editor Save/Close are completely inside their measured viewport clips and reachable at every one of 25 sampled points. The enlarged editor completes its write and the newly rendered nodes are observed in a separate snapshot.

Reports are in docs/reviews/v08/ordinary-bookshop-53/, with original attempts retained under .artifacts/ordinary-bookshop-53/.

Representative screens in evidence/v08/ordinary-bookshop-53/:

- final-shelf-desktop.png, final-shelf-phone.png, final-shelf-short-phone.png, final-shelf-320.png
- final-desk-desktop.png, final-desk-phone.png, final-desk-short-phone.png
- final-record-desktop.png, final-long-note-end-phone.png
- final-cart-short-phone.png, final-edit-200-percent.png
- failed-save-desktop.png, final-http-offline-record.png
- route-a-desktop.png, route-b-desktop.png, route-a-phone.png, route-b-phone.png

The original native fixture, external authored input and exported transfer files remain beside the scripts. Production starts with no reservations; evidence fixtures were imported only into separate browser contexts.

## Asset provenance

The eight book covers use original inline vector artwork with live text. An installed Noto Serif CJK TC Regular subset is renamed Yebian Display and embedded for direct file use. Source attribution and the installed-package OFL text ship in ASSETS.md and FONT-LICENSE.txt.

Actual reference captures: [Daunt Books catalogue](https://dauntbooks.co.uk/book-categories/fiction/) and [moom books](https://moom.cat/en/books). Their screenshots informed composition and type relationships; no reference image is shipped as an app asset.

## Review entry

Use the frozen first-handoff/index.html for an independent delivery review. Import .artifacts/ordinary-bookshop-53/fixtures/full-workspace.json through **⋯ → 匯入另一份資料** to inspect the complete counter states. The fixture contains five pending, one collected and one cancelled reservation, including original long notes. Keep the empty initial experience as a separate browser context.
