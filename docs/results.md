# Measured results

**19 workflow, 4 quality, and 4 Arena/case report checks passed (27 total).** The workflow run recorded 0 application console or uncaught page errors.

The three designed examples use the same app, original sample data, available features, selected item, initial scroll, and viewport within each before/after pair. The [Codex Fleet case](cases/codex-fleet.html) follows a change to an existing product; [Arena](arena/index.html) records independent agent generations. See the [evaluation standard](evaluation-standard.md) for their methods and acceptance gates.

[Interactive demo](https://susuky.github.io/productive-ui/) · [Raw measurements](measurements.json) · [Raw quality checks](quality-checks.json) · [Workflow script](../scripts/verify-demo.mjs) · [Quality script](../scripts/verify-quality.mjs)

## Desktop

Measured at **1440 × 900 CSS px**, device scale factor 1, reduced motion, and fresh browser contexts. Chrome 152.0.7977.82; measurement run **2026-12-03T17:09:42.405Z**.

| Measurement | Before | After |
|---|---:|---:|
| Inbox: fully visible conversations | 4 | 8 |
| Inbox: workspace height (px) | 616.61 | 838 |
| Inbox: workspace share of viewport height (%) | 68.51 | 93.11 |
| Inbox: workspace share of viewport area (%) | 59.47 | 82.89 |
| Editor: body text area height (px) | 471.61 | 662.81 |
| Editor: workspace height (px) | 677.61 | 838 |
| Editor: fully visible note rows | 5 | 6 |
| Analytics: fully visible daily-result rows | 0 | 5 |
| Analytics: workspace height (px) | 616.61 | 789 |

The editor text area grows **40.5%** and the inbox workspace grows **35.9%**. The main reading sizes match within each pair: inbox messages **14 px**, editor text **15 px**, and analytics table data **13 px**. Framing and control placement account for the additional working area.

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

At **390 × 844**, the first detail pane is open for Inbox and Editor. All three layouts have zero horizontal page overflow. Analytics data text is **13 px**, matching desktop.

| Metric | Inbox | Editor | Analytics |
|---|---:|---:|---:|
| Visible workspace height (px) | 788 | 788 | 744 |
| Workspace height share (%) | 93.36 | 93.36 | 88.15 |
| Page overflow (px) | 0 | 0 | 0 |

| Inbox | Editor | Analytics |
|---|---|---|
| ![Mobile inbox](assets/inbox-mobile.png) | ![Mobile editor](assets/editor-mobile.png) | ![Mobile analytics](assets/analytics-mobile.png) |

## Workflow checks

- [x] desktop comparison screenshots and clipped workspace measurements
- [x] mobile screenshots at 390 × 844
- [x] public landing page loads with a working embedded demo
- [x] inbox: search → reply → reload → archive → undo → reload
- [x] inbox: empty search and restoring the full result list
- [x] editor: save → reload → undo → new note → save → reload
- [x] editor: saving B and an inbox draft leaves A unsaved
- [x] storage failure: editor remains unsaved and reply draft survives
- [x] storage failure: archive and undo show accurate in-tab feedback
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

Responsive checks exercise all three improved layouts at 320 × 568, 390 × 480, 768 × 768, 1024 × 600, and 1440 × 900. They check the primary action's visible bounds and horizontal page overflow. The composition check uses browser events; native IME and software-keyboard testing uses the target device.

## Quality checks

Quality run **2026-12-03T17:09:52.637Z**, Chrome 152.0.7977.82:

- [x] auditor finds known failures and accepts readable text
- [x] contrast and data readability across all demo scenes
- [x] Reset shares a toolbar line with the layout controls on phones
- [x] mobile formatting controls keep 44px hit areas without overflow

The scene gates check supported text contrast, control names, and page overflow at 1440 × 900 and 390 × 640. Analytics data text must be at least 13 px. Mobile formatting actions must retain 44 px hit areas, and Reset shares the layout-control row. The [raw audit](quality-checks.json) also retains smaller-text observations and manual paint cases with their selectors and thresholds.

## Arena and case report checks

The [report runner](../scripts/verify-arena.mjs) verifies offline loading, all published runs, result downloads, desktop and short-phone layouts, case viewport controls, passing-only blind pairing, desktop/phone selection, local votes and vote export. [Raw report checks](arena/report-checks.json).

## Method

The [portable workspace meter](../skills/productive-ui/scripts/measure-workspace.mjs) clips visible bounds to the viewport and scrolling ancestors and counts complete records in the selected workspace. Text geometry and font sizes come from computed styles. The [interface audit](../skills/productive-ui/scripts/audit-interface.mjs) observes rendered text, including form values, placeholders, selected options, and SVG labels. [Measurement recipes](../skills/productive-ui/references/measure.md) · [Audit recipe](../skills/productive-ui/references/accessibility.md#browser-audit-recipe).

For the historical v0.1.0 → v0.2.0 comparison, see the [release review](review.md).

## Reproduce

```bash
npm install --ignore-scripts --package-lock=false
npx playwright install chromium
BROWSER_CHANNEL=chromium npm test
python3 scripts/check.py
```

The default browser is installed Chrome. Tests start a temporary local server, record screenshots and observations, and exit nonzero on a failed gate. See [GitHub Actions](https://github.com/susuky/productive-ui/actions/workflows/check.yml) and [contribution requirements](../CONTRIBUTING.md).
