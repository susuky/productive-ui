# v0.7 independent release review

The release joins visual direction, working product behavior and repeatable evidence. Independent agents opened the actual desktop and phone interfaces, completed the declared tasks and retested concrete repairs. Visual criteria carry 50 of the 100 case points.

[Review rubric](../../design-quality-rubric.md) · [Repository adoption review](repository-review.md) · [Public-site verification](publication-check.json) · [Fresh installed-skill experiment](../../studies/festival/experiment.md) · [Installation record](../../installation-check.json)

## Case results

| Case | First observed assessment | Latest review | Task inspected |
|---|---:|---:|---|
| [Homepage](flagship-review.md) | 94/100 | **100/100** | Discover the skill, open a real example, and install it; the first impression should be worth stopping for. |
| [Margin](flagship-review.md) | 96/100 | **100/100** | Discover one of six books, save several, compare them and resume a reading list. |
| [Release queue](flagship-review.md) | 86/100 | **100/100** | Find a blocked deployment, assign an owner, save, return, and archive/undo. |
| [Stillwork (Inbox, Editor, Analytics)](flagship-review.md) | 84/100 | **100/100** | Inbox reply/save/reload; document edit/preview/outline/save/return; analytics range and CSV. |
| [Training Atlas](products-review.md) | 88/100 | **100/100** | Select a night, understand its trend, open its record and return. |
| [Kanso](products-review.md) | 96/100 | **100/100** | Read the database, edit a record and return without losing context. |
| [Markword](products-review.md) | 90/100 | **100/100** | Continue the existing document, save, reveal tools as needed, find another document and return, export Markdown. |
| [Squoosh](products-review.md) | 90/100 | **100/100** | Open upstream Large photo, Fit the full image, inspect comparison, zoom/pan/resize and obtain the compressed file. |
| [Course Hub](learning-review.md) | 22/25 visual first pass | **100/100** | Resume the saved lesson, distinguish recent and completed reading, and find another course through visible catalogue controls. |
| [System Design](learning-review.md) | 22/25 visual first pass | **100/100** | Read a unit, inspect its live system diagram, step through a scenario, vary its workload and continue reading. |
| [Data Structures & Algorithms](learning-review.md) | 25/25 visual first pass | **100/100** | Read one lesson, inspect its reasoning, complete the linked practice and return with saved learning state. |
| [Afterimage](festival-review.md) | 92/100 | **100/100** | Discover six films, compare actual overlaps, save a feasible personal day and resume it. |

Afterimage has its own [fresh-agent review](festival-review.md): **92/100 initially → 100/100 after independently retested repairs**. The initial programme, two composition studies, self-corrections, independent findings and later repairs are preserved in the [experiment record](../../studies/festival/experiment.md).

## What changed after the first review

- **Homepage and Stillwork:** align the public demo link with the measured workspace; keep the usage link beside installation; make long document titles and phone controls usable; place feedback beside actions; show the phone chart in the first frame.
- **Margin and Queue:** preserve dialog focus, saving and Undo while success/error feedback is present; keep sequential reading and repeat owner changes usable on narrow screens.
- **Atlas, Kanso and Markword:** open the actual selected-night observation, retain readable record context, preserve the primary hover state, and expose the saved-document library in a short viewport.
- **Squoosh:** frame the actual large photograph, ship correct Unicode on ordinary hosting, and make collapsed settings and native disclosures behave correctly from the keyboard.
- **Learning products:** use a single phone reading toolbar and in-flow pagination; recover 64 px above the first catalogue item; expose the last category and preserve fixture identity across widths.

## Evidence and reproduction

| Delivered surface | Observed verification | Record |
|---|---|---|
| Stillwork | 21 task checks plus 12 quality checks | [Browser results](../../results.md) |
| Product comparison viewer | 5 check groups and 29 matched views across six products | [Viewer checks](../../cases/product-checks.json) |
| Margin | 17 original/current checks; 10 current journey groups and 9 audits | [Current study](../../studies/margin/v07/notes.md) |
| Release queue | 11 original Arena checks; 17 current scenarios and 8 audits | [Replay and provenance](../../arena/notes/queue-v07-development.md) |
| Squoosh | 12 app/fixture/viewport cases, real JPEG/WebP downloads, keyboard settings, ordinary-host replay | [Current study](../../studies/squoosh/v07/README.md) |
| Learning apps | 7 Hub, 6 System Design and 6 DSA focused journeys; 12 existing reader continuity cases | [Independent learning review](learning-review.md) |
| Afterimage | Complete programme, overlaps, conflict resolution, persistence, keyboard and storage recovery at three sizes | [Fresh trial](../../studies/festival/experiment.md) |
| Published website | 106/106 site responses; deployed Queue font, filter and keyboard save retakes | [Public check](publication-check.json) · [Browser captures](evidence/publication/README.md) |

Run the repository suite with BROWSER_CHANNEL=chromium npm test after installing the documented Playwright browser. Existing-product patches include their own source baseline and replay setup. The case viewer uses the final matched captures; reviewer folders preserve the initial failed states and the later retests.

## Review provenance

- [Flagship review](flagship-review.md): /root/review_v07_flagship; actual Chromium 159 browser session.
- [Product review](products-review.md): /root/review_v07_products; actual Chrome 152 browser session. The final Atlas follow-up is attributed within that report.
- [Learning review](learning-review.md): /root/review_v07_learning; actual Windows Chrome 157 browser session.
- [Afterimage review](festival-review.md): an independent agent received the running product and ordinary-language brief after its fresh installed-skill build.

Each full-credit criterion links an observation or completed task. Earlier ratings and historical Arena outcomes remain at their original scope. The nine-project [selection guide](../../adoption.md) records practical reasons to choose each workflow and the published comparison conditions.
