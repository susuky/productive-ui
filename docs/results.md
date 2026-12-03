# Measured results

**12 of 12 browser checks passed, with 0 application console errors.** At the same 1440 × 900 viewport, the Inbox shows 7 complete conversations instead of 4, and the Editor gives its text area 665.81 px of height instead of 474.61 px.

These are purpose-built controlled examples: the Before and After layouts share the same app, synthetic dataset, available features, selected record, and initial scroll position. The comparison measures how much visible space each layout gives the work.

[Live comparison](https://susuky.github.io/productive-ui/demo/) · [Raw measurements](measurements.json) · [Verification script](../scripts/verify-demo.mjs)

## Desktop measurements

Recorded on **2026-12-03 at 15:19 UTC**, using Playwright 1.65.2 and Google Chrome 152.0.7977.82. Each screenshot starts in a fresh browser context at **1440 × 900 CSS pixels**, with a device scale factor of 1 and reduced motion enabled.

| Measurement | Before | After |
| --- | ---: | ---: |
| Inbox: complete conversation rows | 4 of 12 | 7 of 12 |
| Inbox: workspace height | 616.61 px | 789 px |
| Inbox: workspace share of viewport height | 68.51% | 87.67% |
| Inbox: workspace begins at | 283.39 px | 111 px |
| Editor: body text area height | 474.61 px | 665.81 px |
| Editor: workspace height | 677.61 px | 838 px |
| Editor: workspace share of viewport height | 75.29% | 93.11% |
| Editor: complete note rows | 5 of 6 | 6 of 6 |
| Analytics: complete daily-result rows | 0 of 14 | 6 of 14 |
| Analytics: workspace height | 616.61 px | 789 px |

Primary text sizes stay equal between the desktop layouts: Inbox message text is **14 px**, Editor body text is **15 px**, and Analytics table text is **11 px**.

The Inbox gains **172.39 px** of workspace height. The Editor gains **191.20 px** of text area height. In Analytics, both the chart and complete table rows appear in the initial viewport after the layout change.

### Inbox

The page title, search, and primary controls fit into a compact header. Conversations and the reply stay in the working area.

| Before | After |
| --- | --- |
| ![Inbox before: four complete conversation rows](assets/inbox-before.png) | ![Inbox after: seven complete conversation rows](assets/inbox-after.png) |

### Editor

The document occupies the main canvas. The toolbar, document list, and outline stay available while the body has more vertical room.

| Before | After |
| --- | --- |
| ![Editor before: 474.61 px body text area](assets/editor-before.png) | ![Editor after: 665.81 px body text area](assets/editor-after.png) |

### Analytics

Range selection and export share the header. The chart keeps its missing-data gap, and daily results enter the initial viewport.

| Before | After |
| --- | --- |
| ![Analytics before: chart visible, daily rows below the viewport](assets/analytics-before.png) | ![Analytics after: chart and six complete daily-result rows visible](assets/analytics-after.png) |

## Completed interaction checks

The same run exercises real controls, saved state, downloaded CSV content, and failure feedback.

| Check | Verified outcome |
| --- | --- |
| Desktop comparison | Six screenshots and workspace measurements captured from fresh contexts. |
| Mobile screenshots | Three After layouts captured at 390 × 844. |
| Embedded demo | The landing page loads all three scenes; an unsaved document survives Before / After switching. |
| Inbox actions | Search, reply, reload, archive, Undo, and reload preserve the expected conversation state. |
| Empty search | An unmatched query shows the empty result state; clearing it restores the full list. |
| Editor actions | Save, reload, Undo, new note, save, and reload preserve the expected text. |
| Save isolation | Editing note A, saving note B, and saving an Inbox draft leaves A's unsaved edits out of persistent storage. |
| Storage failure: editing and reply | An isolated context makes `localStorage.setItem` throw; the document stays unsaved and the reply draft survives. |
| Storage failure: archive and Undo | Feedback accurately describes the change held in the current tab. |
| Analytics and CSV | 7-, 14-, and 30-day ranges have matching dates, row counts, summary values, missing observations, and exported content. |
| Mobile interactions | Inbox and Editor support list → detail → back; reply, save, and Analytics controls work. |
| Runtime errors | 0 application console errors and 0 uncaught page errors. |

## Mobile at 390 × 844

All three After layouts have **0 px horizontal page overflow**. Inbox and Editor use a list → detail → back flow; the screenshots below show the first item opened.

| Measurement | Inbox | Editor | Analytics |
| --- | ---: | ---: | ---: |
| Visible workspace height | 744 px | 788 px | 744 px |
| Workspace share of viewport height | 88.15% | 93.36% | 88.15% |
| Body text area height | — | 618.81 px | — |
| Horizontal page overflow | 0 px | 0 px | 0 px |

| Inbox | Editor | Analytics |
| --- | --- | --- |
| ![Mobile Inbox detail and reply](assets/inbox-mobile.png) | ![Mobile Editor with visible save control](assets/editor-mobile.png) | ![Mobile Analytics range, chart, and daily results](assets/analytics-mobile.png) |

## How the measurements work

The script reads the rendered geometry of `[data-workspace]` and `#note-body`. Workspace share is visible workspace height divided by viewport height.

A `[data-record]` row counts only when the entire row is visible. The calculation intersects its rectangle with the viewport and every scrolling or clipping ancestor, independently on each axis. A partly cut-off row contributes zero.

Desktop captures use `embed=1`, the initial selection, and the initial scroll position. Each layout receives a fresh copy of the same data. The report stores viewport dimensions, workspace start position and height, complete visible records, text area height, font size, overflow, screenshot paths, and every check's result.

## Reproduce

From the repository root, with Node.js and Google Chrome installed:

```bash
npm install --ignore-scripts --package-lock=false
npm test
```

The script starts a local server on port 8765, runs Chrome, regenerates the screenshots and `docs/measurements.json`, then closes its browser and server. It exits with a nonzero status when a check fails.

Use another port if 8765 is occupied:

```bash
PORT=8876 npm test
```

To verify a server that is already running:

```bash
BASE_URL=http://127.0.0.1:8876/ BROWSER_CHANNEL=chrome npm test
```

For manual comparison:

```bash
python3 -m http.server 8765 --directory docs
```

Open `http://localhost:8765/demo/?scene=inbox&mode=before&embed=1`, then change `mode` to `after`. Use `scene=editor` or `scene=analytics` for the other examples.

## Contribute a case

Use the [case template](../.github/ISSUE_TEMPLATE/showcase.yml) to share a real screen: the task, the starting state, the viewport, Before / After captures, the observed result, and the change that produced it. Keep the task and data comparable so someone else can repeat the result.
