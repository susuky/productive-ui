# Measured results

**19 of 19 browser checks passed; 0 application console errors or uncaught page errors.**

Controlled Before/After examples use the same app, synthetic data, available features, selected item, initial scroll, and viewport. The [release-to-release review](review.md) separately compares the actual v0.1.0 and v0.2.0 product versions.

[Interactive demo](https://susuky.github.io/productive-ui/) · [Raw measurements](measurements.json) · [Verification script](../scripts/verify-demo.mjs)

## Desktop

Measured at **1440 × 900 CSS px**, device scale factor 1, reduced motion, fresh browser contexts. Chrome 152.0.7977.82; 2026-12-03T15:50:18.083Z.

| Measurement | Before | After |
|---|---:|---:|
| Inbox: fully visible conversations | 4 | 8 |
| Inbox: workspace height (px) | 616.61 | 838 |
| Inbox: workspace share of viewport height (%) | 68.51 | 93.11 |
| Inbox: workspace share of viewport area (%) | 59.47 | 82.89 |
| Editor: body text area height (px) | 474.61 | 665.81 |
| Editor: workspace height (px) | 677.61 | 838 |
| Editor: fully visible note rows | 5 | 6 |
| Analytics: fully visible daily-result rows | 0 | 6 |
| Analytics: workspace height (px) | 616.61 | 789 |

The main reading sizes are unchanged: inbox messages 14 px, editor text 15 px, analytics table 11 px. The working area grows by removing redundant chrome and consolidating controls.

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

At 390 × 844, the detail pane is open for Inbox and Editor. All three layouts have zero horizontal page overflow.

| Metric | Inbox | Editor | Analytics |
|---|---:|---:|---:|
| Visible workspace height (px) | 788 | 788 | 744 |
| Workspace height share (%) | 93.36 | 93.36 | 88.15 |
| Page overflow (px) | 0 | 0 | 0 |

| Inbox | Editor | Analytics |
|---|---|---|
| ![Mobile inbox](assets/inbox-mobile.png) | ![Mobile editor](assets/editor-mobile.png) | ![Mobile analytics](assets/analytics-mobile.png) |

## Browser checks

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

The responsive check exercises all three improved layouts at 320×568, 390×480, 768×768, 1024×600 and 1440×900. It verifies that the primary action is inside the viewport and that the page has no horizontal overflow. Keyboard composition is simulated with a browser event; native IME/soft keyboard and real-device accessibility remain separate manual test cases.

## Method

The [portable workspace meter](../skills/productive-ui/scripts/measure-workspace.mjs) computes visible bounds clipped by the viewport and scrolling ancestors. It counts only fully visible records within the chosen workspace. Primary text geometry and font sizes are measured from computed styles. See [measurement recipes](../skills/productive-ui/references/measure.md) for applying this to another app.

## Reproduce

\`\`\`bash
npm install --ignore-scripts --package-lock=false
npx playwright install chromium
BROWSER_CHANNEL=chromium npm test
\`\`\`

The default browser is installed Chrome. The test starts a local server on an available port, records screenshots and measurements, and exits nonzero on failures. Set \`PORT\` for a fixed port or \`BASE_URL\` for an existing server. Tests run in [GitHub Actions](https://github.com/susuky/productive-ui/actions/workflows/check.yml).

[Contribute a comparison](https://github.com/susuky/productive-ui/issues/new?template=showcase.yml).
