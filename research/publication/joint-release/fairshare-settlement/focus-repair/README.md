# Fairshare keyboard focus after submitting a dialog

Using only the keyboard, create 小酌 for 阿青 and 小雨 in TWD. Add 飲料 for 360 and apply a 40 discount. The total is NT$320.00. At 550 ms after each submission, inspect the returned button, its focus ring and the element at its center. Then Tab away and Shift+Tab back.

In Chromium 159.0.8154.6, the returning button matched `:focus-visible` but lay outside the viewport in seven of 21 observations. The [original script](before-app.js) returned focus before accounting for the changed layout. After closing and rendering, the app scrolls a keyboard target into view only when it crosses the viewport edge. All 21 returned buttons were visible and hit-testable in the [new run](after/focus.json). The [original run](before/focus.json) and new run use the same stylesheet.

| 320 × 480 at 200% including the root | Original vertical bounds (px) | Repaired vertical bounds (px) |
| --- | ---: | ---: |
| Start receipt → Add item | [659–743](before/start.png) | [198–282](after/start.png) |
| Add item → Add item | [645–730](before/item.png) | [197–282](after/item.png) |
| Apply discount → Discount | [730–937](before/discount.png) | [137–344](after/discount.png) |

The two phones at 320 × 480 and 390 × 640 used both text enlargement modes. At normal text size, both phones and 1360 × 800 kept the same scroll positions, returned controls and Tab order. The [payment replay](payments.json) also exercised native Undo and Redo while entering 29.99, saving payments, and reloading the receipt.

Run from the repository root. The first command serves the preserved script for the test page only.

```sh
probe=research/publication/joint-release/fairshare-settlement/focus-repair/replay.mjs
BROWSER_CHANNEL=chromium WORK_PRODUCTS_OUTPUT_DIR=.artifacts/fairshare-focus/before node "$probe" --before
BROWSER_CHANNEL=chromium WORK_PRODUCTS_OUTPUT_DIR=.artifacts/fairshare-focus/after node "$probe"
```
