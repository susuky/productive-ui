# Browser zoom and text enlargement

## Native Chrome 200%

Runner: `/home/nvidia/ping/productive-ui/docs/reviews/v08/ordinary-refinement-309/controller.cjs`

Matrix runners: `matrix.js` and `reading-matrix.js` in the same directory.

Chrome is independently spawned from `/usr/bin/google-chrome` with an owned user-data directory and remote-debugging port 26204. Playwright connects over CDP to the default context.

The runner opens a settings tab and uses the real built-in Chrome zoom control:

```js
const settings = await context.newPage();
await settings.goto('chrome://settings/appearance');
await settings.locator('#zoomLevel').selectOption('2');
await page.setViewportSize({ width: 1440, height: 1000 });
// Capture the actual page and its metrics.
await settings.locator('#zoomLevel').selectOption('1');
await settings.close();
```

Observed at 200%:

| Physical viewport | Page CSS viewport | devicePixelRatio | visualViewport.scale |
|---|---|---|---|
| 1440×1000 | 720×500 | 2 | 1 |
| 390×844 | 195×422 | 2 | 1 |
| 320×568 | 160×284 | 2 | 1 |

The settings tab is restored to 100% after each native-zoom sequence. Screenshots are actual CDP Page.captureScreenshot outputs.

## Fixed-root text 200%

The HTML root font remains at its original size. Every existing rendered element's computed font size is captured, then doubled once using its own captured value. The viewport and DPR remain unchanged. Reload restores the unmodified page between cases.

## Root, text, and spacing 200%

The root font size and every rendered element's font size are doubled once from their captured values. Pixel-valued margins, padding, and gaps are doubled using CSS Typed OM computed values. Auto and percentage values remain in their original units. This preserves auto-margin layout behavior while enlarging authored spacing.

Implementation: `text-scale.js`. The initial instrumentation incorrectly converted resolved auto margins into fixed pixel offsets. That complete failed matrix is retained in `evidence/v08/ordinary-refinement-309/failures/002-first-manri-matrix`. Subsequent matrices use the corrected method.
