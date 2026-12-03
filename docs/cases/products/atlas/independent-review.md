# Training Atlas independent product review

Final verdict: ACCEPT after the selected-date URL fix. Verified in the same retained mobile browser context against /assets/index-BR1zgFsw.js.

## Visual judgment

The selected date, metric, period controls and chart form a coherent unit. X-axis dates make the trend easier to interpret; three related actions remain usable in one row. The result looks like a finished training product at natural desktop and phone sizes. No horizontal overflow was observed at 320 px.

## Defect found and repaired

On HRV, with a 28-day range ending December 4, touching November 16 selected 70.9 ms. Sleep details correctly opened November 16, but native browser Back reset the selection to December 4. Direct reload also lost the selected date. The page's own return link worked because its returnTo parameter carried the date.

After the fix, selection updates the current URL immediately. The original sequence now preserves November 16 and the 28-day range across native Back, Forward, page return, mobile top return and reload.

## Independent verification after the fix

The original touch context was reloaded onto the new bundle and started from a route without a selected parameter.

- Touch November 16; direct reload; sleep details; native Back; native Forward; native Back again: all preserve the intended date.
- Page return and mobile top return restore November 16 and the 28-day range.
- Keyboard next day selects November 17 at 59.1 ms, updates the URL and survives reload. Browser history length stayed 16 → 16.
- HRV in 7-day and 90-day ranges selects December 3 at 58 ms and preserves both range and date after reload.
- RHR on November 16 is 55.4 bpm and survives reload.
- Recovery on November 16 is 74/100. Sleep details, native Back and reload retain November 16 and the 28-day range.
- Recovery's related values are HRV 70.9 ms, RHR 55.4 bpm and sleep 7 h 20 min.
- Missing dates in the 90-day range show a missing value instead of a preceding measurement.
- Keyboard, touch and narrow layouts were inspected at 1440×900, 390×844 and 320×568.

## Final proof

- post-fix-checks.json: observed URLs and selected values
- atlas-fixed-browser-back-mobile.png
- atlas-fixed-recovery-mobile.png
- atlas-matched-before-phone390.png / atlas-matched-after-phone390.png: same fixture, viewport, touch settings and scroll position
- atlas-keyboard-nov16-desktop.png
- atlas-rhr-short320.png

The original failure evidence remains in atlas-touch-nov16-mobile.png, atlas-sleep-nov16-mobile.png, atlas-browser-back-mobile.png and atlas-reload-lost-selection.png.

No material issue remains in the reviewed flows. This reviewer did not change measurement data or product source. All reviewer-owned browser contexts were closed. Preview services and task state were left unchanged.
