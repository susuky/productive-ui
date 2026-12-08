# Chrome native 200% — observed method

Runner: docs/reviews/v08/ordinary-cold-306/controller.cjs.  
Exact execution: evidence/v08/ordinary-cold-306/events.jsonl, command id native200-keyboard-actions.  
Results: evidence/v08/ordinary-cold-306/native200-keyboard-actions.json and chrome-native200.json.

Use an individually spawned /usr/bin/google-chrome, connectOverCDP to its /json/version WebSocket URL, and browser.contexts()[0].

```js
const settings = await context.newPage();
await settings.goto('chrome://settings/appearance');
await settings.locator('#zoomLevel').selectOption('2');
await productPage.setViewportSize({ width: 1440, height: 1000 });
await productPage.bringToFront();
const measured = await productPage.evaluate(() => ({
  innerWidth, innerHeight,
  dpr: devicePixelRatio,
  visualScale: visualViewport.scale
}));
// Observed for all six products:
// { innerWidth: 720, innerHeight: 500, dpr: 2, visualScale: 1 }

const cdp = await context.newCDPSession(productPage);
const png = await cdp.send('Page.captureScreenshot', {
  format: 'png',
  fromSurface: true,
  captureBeyondViewport: false
});
// Write Buffer.from(png.data, 'base64') to the owned evidence PNG path.
await cdp.detach();

// After all product observations:
await settings.locator('#zoomLevel').selectOption('1');
await settings.close();
```

The settings locator crosses Chrome's open shadow roots. This changes Chrome's actual browser zoom preference. The independent text-only method retained DPR=1 and visualViewport.scale=1 and changed only computed font-size. The two methods have separate artifacts.

Playwright page.screenshot timed out in some native-zoom states; the original error is retained. CDP Page.captureScreenshot produced the actual Chrome-rendered PNGs.
