# Contrast Ratio · Kestrel

Serve `candidate/upstream/` as HTTP root and open `index.html`. Modified `index.html`, `style.css`, `contrast-ratio.js` and added `palette.js` under that root. The specimen grid uses the supplied Color calculations. Desktop pairs it with a live calculator. On phones, select a specimen to switch views. The six labeled swatches edit shared colors in local storage. Download JSON includes every saved pair.

Headless Chrome 152.0.7977.82 passed `node browser-check.cjs --full` with `flows.cjs` at 1440×900, 390×640 and 320×480. Inspected captures and exercised mouse, touch and keyboard, nine pair selections, six edits, bad input recovery, reload, JSON values, duplicate colors, pickers, numeric arrows, transparency, pair URLs and Swap. Widths matched the viewport. The 320px Swap target was 53×69px at (248, 288). Initial 6 pass and 3 fail. Against white, #707972 failed at 4.499795 and #70787C passed at 4.500079. See `checks.log` and `{1440,390,320}-{palette,calc,alpha,invalid,saved,threshold-pass,threshold-fail}.png` in this folder. Browser and temporary loopback server closed.

Coordinator staged materials only. No implementation help, external interruptions or unfinished items. Time includes tool latency, recovering process output and correcting the arrow test’s caret range. No host generation metrics exposed.

2026-12-12T10:39:04Z to 2026-12-12T10:48:55Z · 591s elapsed · 0s over target.
