# v0.8 showcase evolution

## Brief and scope

A first view that earns attention, a recognizable product identity, and the complete existing task on desktop and phone. The homepage exposes installation and a measured comparison. The same six books, six screenings, twelve conversations and eight releases remain in their respective cases.

Implementation scope: homepage, Stillwork, Margin, Afterimage, and a new queue-productive-ui-v08-1 candidate. The v0.7 queue source is retained.

## Compositions rendered

Each alternative was rendered against the same original fixture content at 1440 × 900. Route A is stored as an executable stylesheet in compositions/; apply it to the current page with Playwright addStyleTag. Route B is the shipped source. Screenshots ending route-a-desktop.jpg record the actual alternate. iteration-2 images record the selected composition before the final type, contrast and reachability repairs; after images record the finished state.

| Product | Route A | Selected route B | Concrete choice |
|---|---|---|---|
| Homepage | Horizontal title/install band above a full-width bookshop specimen and large caption | Title and installation at left, tall switchable real-product stage at right | First action and work remain side by side; the stage reveals three distinct products without scrolling. |
| Margin | Dark green shelf at left, headline and bookseller pick at right | Peach shelf at right, red editorial headline and browse action at left | The books become the dominant object. Phone layout gives all three books a full-width shelf. |
| Afterimage | Vertical festival poster beside a two-column film wall | Wide orange masthead above a large opening film and a compact chronological programme | A real film owns the first glance while four desktop Add actions fit in the first frame. |
| Stillwork | Horizontal application navigation with a wide reading column | Compact labelled vertical rail and a quiet paper reading surface | Eight complete conversations remain visible; the reading pane gains width without a new permanent row. |
| Relay queue | Horizontal filters above a light queue and wider inspector | Status navigation at left, central queue and dark inspector | Filters remain stable while reviewing. The queue gains 59 px of height at 1440 × 900; the list becomes narrower. |

These are compositional decisions, not quality scores. The retained alternatives show the actual choice; the matched table records its effects.

## Observed iterations

1. Saved 15 original first frames before editing: five products at 1440 × 900, 390 × 844 and 320 × 568.
2. Built and rendered both compositions. The first Afterimage route B put Add below the desktop frame; reduced the masthead and first-poster height until the entire action fitted.
3. Repaired small type and low-contrast metadata detected in actual renders. The final audit uses 12 px minimum text and 24 px minimum targets. The outlined Afterimage brand has a meaningful heading name and decorative letterforms; its visible dark stroke was inspected in screenshots.
4. Preserved the original storage, conflict, draft, archive, undo and keyboard implementations. Replayed the complete Margin, Festival and Queue test suites with new evidence locations.
5. A short-phone centre hit test found that Margin's two side covers opened the foremost book because of overlapping artwork. Changed the phone composition to a full-width shelf with separately reachable cover centres. The final benchmark opens all three visible covers and checks their titles at each viewport.
6. Saved the original v0.7 text sources in baseline-source/ so the geometry comparison remains reproducible after the release commit.

The first Margin verification encountered a Chrome screenshot protocol error. Replaying the same suite with software rendering completed all 10 journeys and 9 interface audits. Its original failed observation is preserved.

## Verification and evidence

- margin-journeys/verification.json: full list, review, search, save/reload, undo, keyboard/focus, failed-write retry and offline-file journeys.
- festival-journeys/verification.json: six details, room filter, save/reload, overlapping screenings, Keep choice, remove/undo, short-dialog feedback, keyboard and offline behavior.
- queue-journeys/verification.json: eight original records, filters, search, assignment, drafts, reload, archive/undo/restore, failure recovery, keyboard, CSV and narrow repeated saves.
- benchmark.json: 30 matched observations, final first-frame audits, three cover clicks at each Margin viewport, homepage product selection and clipboard copy, and Stillwork reply/document/CSV journeys on desktop and a short phone.
- before and after JPEGs: matched first frames.
- journey JPEGs: completed homepage and Stillwork actions.

The original bulky Stillwork mode=before is retained. The homepage's 4 → 8 comparison refers to that mode comparison; this v0.7-to-v0.8 benchmark separately records 8 → 8 complete conversations.

## External visual calibration

**Unobserved.** Official [MUBI Fest](https://mubifest.com/en) and [Penguin Discover](https://www.penguin.co.uk/discover) search content was read to identify relevant editorial-product references; their rendered pages were not inspected in this pass. No world-class verdict or peer-product visual score is claimed here. An independent reviewer should compare the live results to the separately generated comparable products.

## Reproduce

From the repository root, run node docs/reviews/v08/showcase/benchmark.mjs.

The existing verification scripts accept:
- MARGIN_EVIDENCE_DIR=docs/reviews/v08/showcase/margin-journeys for scripts/verify-margin-design.mjs.
- FESTIVAL_EVIDENCE_DIR=docs/reviews/v08/showcase/festival-journeys for scripts/verify-festival.mjs.
- QUEUE_CANDIDATE=docs/arena/candidates/queue-productive-ui-v08-1/index.html, QUEUE_EVIDENCE_PREFIX=docs/reviews/v08/showcase/queue-journeys/ and QUEUE_REPORT=docs/reviews/v08/showcase/queue-journeys/verification.json for docs/arena/notes/queue-v07-verify.mjs.

The benchmark serves saved baseline and current source from one temporary local origin, settles local fonts and uses fresh contexts for every observation.
