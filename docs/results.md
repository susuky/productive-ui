# Measured results

**21 core workflow checks, 12 quality checks, and 4 Arena-report checks passed.** The core run recorded zero application console or uncaught page errors.

The redesigned examples use the same original data, available features, selected item, initial scroll and viewport within each pair. The improved version also changes visual composition and reading typography. The [real product studies](cases/index.html) record applied changes in existing apps; [Arena](arena/index.html) keeps independent generations and later development iterations distinct.

[Interactive demo](https://susuky.github.io/productive-ui/) · [Raw measurements](measurements.json) · [Quality checks](quality-checks.json) · [Design review rubric](design-quality-rubric.md)

## Desktop

Actual run: **2026-12-04T12:32:03.134Z**, browser **152.0.7977.82**, **1440 × 900 CSS px**, `embed=1`, scale factor 1, reduced motion, fresh contexts.

| Measurement | Before | After |
|---|---:|---:|
| Inbox: fully visible conversations | 4 | 8 |
| Inbox: workspace height | 616.61 px | 840 px |
| Inbox: message text | 14 px | 15 px |
| Editor: text area height | 459.61 px | 617.61 px |
| Editor: text size | 15 px | 17 px |
| Editor: fully visible note rows | 5 | 6 |
| Analytics: fully visible daily-result rows | 0 | 4 |
| Analytics: data text | 13 px | 13 px |

The editor gives prose a constrained reading width, larger serif text and a rendered Markdown preview. Inbox separates list scanning from reading and replying. Daily quantities use zero-based bars. A missing observation has an outlined hatch and a label, distinct from a recorded zero; table rows and CSV preserve that distinction.

### Inbox

| Before | After |
|---|---|
| ![Inbox before](assets/inbox-before.png) | ![Inbox after](assets/inbox-after.png) |

### Editor

| Before | After |
|---|---|
| ![Editor before](assets/editor-before.png) | ![Editor after](assets/editor-after.png) |

### Analytics

| Before | After |
|---|---|
| ![Analytics before](assets/analytics-before.png) | ![Analytics after](assets/analytics-after.png) |

## Mobile

At **390 × 844**, Inbox and Editor show their first detail. All three layouts have zero horizontal page overflow. At320×568 the complete trend is visible in the first frame, followed by summary and detail.

| Measurement | Inbox | Editor | Analytics |
|---|---:|---:|---:|
| Visible workspace height | 790 px | 790 px | 746 px |
| Workspace height share | 93.60% | 93.60% | 88.39% |
| Main reading/data size | 15 px | 17 px | 13 px |

| Inbox | Editor | Analytics |
|---|---|---|
| ![Phone inbox](assets/inbox-mobile.png) | ![Phone editor](assets/editor-mobile.png) | ![Phone analytics](assets/analytics-mobile.png) |

## Core workflow checks

- [x] desktop comparison screenshots and clipped workspace measurements
- [x] mobile screenshots at 390 × 844
- [x] public landing page loads with a working embedded demo
- [x] inbox: search → reply → reload → archive → undo → reload
- [x] inbox: empty search and restoring the full result list
- [x] editor: save → reload → undo → new note → save → reload
- [x] editor: saving B and an inbox draft leaves A unsaved
- [x] storage failure: editor remains unsaved and reply draft survives
- [x] storage failure: archive and undo show accurate in-tab feedback
- [x] editor: preview, outline, edit and keyboard save preserve the document
- [x] review regressions: narrow titles, reachable feedback and a visible mobile trend
- [x] analytics: 7/14/30 days, summary values, missing observation, CSV export
- [x] mobile: inbox and editor list → detail → back; analytics controls
- [x] inbox: search selects matching thread and clearing restores the list
- [x] archive: archived conversations are read-only; restore retains waiting status
- [x] inbox: reply in Needs reply filter preserves filter and selects a valid record
- [x] editor: keyboard undo restores saved state and narrow outline stays available
- [x] landing: mobile copy install, scene switching, reset and layout
- [x] portable meter: partially clipped and hidden rows are excluded
- [x] responsive: 320, 390-short, 768, 1024 and 1440 px workspaces
- [x] no application console errors

The responsive operations cover 320 × 568, 390 × 480, 768 × 768, 1024 × 600 and 1440 × 900. They exercise the primary action and check actual viewport bounds. The preview regression edits Markdown, checks semantic rendered text, follows an outline link, saves with the keyboard and reloads the original source.

## Quality checks

- [x] workspace separates clipped geometry from sampled overlay obstruction
- [x] sticky chrome blocks a record whose box is fully inside the scrollport
- [x] opacity, inert state and closed details retain their distinct meanings
- [x] image alternatives and hidden referenced labels name controls
- [x] hidden decoration and unlabelled field values do not become control names
- [x] ARIA tabs and other interactive roles receive target-size checks
- [x] pointer-transparent paint is explicitly outside hit-test coverage
- [x] auditor finds known failures and accepts readable text
- [x] collapsed disclosures exclude hidden content from audits and visible records
- [x] contrast and data readability across all demo scenes
- [x] Reset shares a toolbar line with the layout controls on phones
- [x] mobile formatting controls keep 44px hit areas without overflow

The quality suite includes known-failure fixtures for the browser measurement functions and rendered checks on all three scenes. It exercises clipping, overlays, sticky obstruction, hidden disclosures, opacity, inert state, accessible naming, interactive roles, supported contrast, data type size, and phone controls. Raw observations retain thresholds and unsupported paint cases.

## Further case evidence

| Artifact | Current evidence |
|---|---|
| Margin | [Original 17-check comparison](studies/checks.json), [v0.8 journeys and audits](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/showcase/margin-journeys/verification.json), [design record](studies/margin/v07/notes.md) |
| Release queue | [11/11 original evaluator](arena/runs/queue-productive-ui-v07-1.json), [17 implementation scenarios](arena/notes/queue-v07-verification.json) |
| Six existing apps | [Responsive comparison viewer](cases/index.html), each with matched source, screenshots, actual workflows and iteration notes |
| Squoosh | [Applied upstream refinement](studies/squoosh/index.html), source patch, real downloads and replay instructions |
| Case viewer | [Dimensions, adaptive entry, comparison divider, keyboard and reload](cases/product-checks.json) |
| Installation | [Actual isolated project installation](installation-check.json) |

## Method

The [workspace meter](../skills/productive-ui/scripts/measure-workspace.mjs) clips the selected work region and rows to the viewport and scrolling ancestors. The [interface audit](../skills/productive-ui/scripts/audit-interface.mjs) inspects rendered text, controls, names, targets, supported contrast and overflow. Workflow assertions verify the actual user outcome. The [design rubric](design-quality-rubric.md) records visual judgment separately.

The [Arena report checks](arena/report-checks.json) cover offline report loading, all published runs, downloads, desktop and short-phone layouts, case controls, eligible blind comparisons and local vote export. Historical source and failures remain published with their respective revisions.

For the earlier v0.1.0 → v0.2.0 comparison, read the [historical release review](review.md).

## Reproduce

```bash
npm install --ignore-scripts --package-lock=false
npx playwright install chromium
BROWSER_CHANNEL=chromium npm test
python3 scripts/check.py
python3 scripts/build-media.py
```

The default browser is installed Chrome. Each browser suite starts its own local server or direct-file context and exits nonzero on a failed check. External-app studies include their own source, fixture, build and replay instructions.

[GitHub Actions](https://github.com/susuky/productive-ui/actions/workflows/check.yml) · [Contribute](../CONTRIBUTING.md)
