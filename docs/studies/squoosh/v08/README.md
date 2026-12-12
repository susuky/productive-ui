# Squoosh v08 — Fit once. Keep it in view.

[Before / after probe](verify.mjs) · [Before observations](before-results.json) · [After observations](after-results.json) · [Regression replay](regression.mjs) · [Regression results](regression/results.json) · [Source patch](refinement.patch)

## Next useful improvement

The previous iteration made Fit reliable for large photographs. A further improvement pass followed the fitted photograph through a desktop-to-phone resize. The existing v07 build retained an 816 px image in a 390 px viewport: its left edge was −213 px. The person had to repeat Fit.

The v08 change keeps **an explicitly selected Fit state** across viewport and image changes. Manual zoom and pan leave that state. The existing Fit control shows the selected state with its existing accent and an accessible pressed state. It uses the same toolbar footprint.

## Matched result

Both builds opened the included 3,872 × 2,592 photograph at 1440 × 900, pressed the existing Fit control, then changed to 390 × 640 without another Fit action.

| Observation | v07 before | v08 after |
|---|---:|---:|
| Image width after changing to phone | 816 px | 366 px |
| Left edge after changing to phone | −213 px | 12 px |
| Whole photograph visible | No | Yes |
| Extra Fit actions needed after resize | 1 | 0 |
| Phone toolbar height | 102 px | 102 px |
| Manual zoom retained on next resize | Yes | Yes |
| Browser errors in this sequence | 0 | 0 |

| Before | After |
|---|---|
| ![Previously fitted photo clipped after resize](before-phone-after-resize.jpg) | ![Fit state keeps the full photo visible after resize](after-phone-after-resize.jpg) |

Rotation also recomputes the appropriate framing. In this fixture the previous rotation was already inside the viewport; v08 uses the available region more fully. That observation is recorded separately from the reproduced resize failure.

## Preserved work

The existing interaction suite was replayed against the v07 and v08 builds: **12 application / fixture / viewport cases passed**, including 320 × 568. It exercises numeric zoom, pan, deterministic refit, keyboard and touch comparison, native settings disclosure, focus, rotation, and actual MozJPEG/WebP downloads. The same downloads retain the expected codec output. An ordinary static host without isolation headers also completed both downloads.

The new probe separately checks that manual zoom stays manual, Fit exposes its selected state, resize needs no corrective action, and the toolbar keeps its size. [Raw results](after-results.json).

## Source and replay

The patch applies on top of the published [v07 patch](../v07/refinement.patch). Only the Output component changes. ResizeObserver schedules a new fit while that mode is selected; rotation schedules the same operation. Pointer, touch, wheel and zoom controls leave Fit mode. A source change starts a fresh manual view.

From a clean Productive UI checkout, build the two exact revisions below. The first build becomes the v07 baseline; the second adds only the v08 refinement.

~~~sh
npm install --ignore-scripts --package-lock=false
npx playwright install chromium
mkdir -p .artifacts/world-class-v07 .artifacts/v08
git clone https://github.com/GoogleChromeLabs/squoosh.git .artifacts/world-class-v07/squoosh
git -C .artifacts/world-class-v07/squoosh checkout --detach e8d35e0fb66eb16eff6fe8fc773eabcbb7128de3
(cd .artifacts/world-class-v07/squoosh && npm ci --ignore-scripts --no-audit --no-fund)
git -C .artifacts/world-class-v07/squoosh apply "$PWD/docs/studies/squoosh/refinement.patch"
git -C .artifacts/world-class-v07/squoosh apply "$PWD/docs/studies/squoosh/v07/refinement.patch"
(cd .artifacts/world-class-v07/squoosh && npm run build)
cp -a .artifacts/world-class-v07/squoosh .artifacts/v08/squoosh
git -C .artifacts/v08/squoosh apply "$PWD/docs/studies/squoosh/v08/refinement.patch"
(cd .artifacts/v08/squoosh && npm run build)
BROWSER_CHANNEL=chromium node docs/studies/squoosh/v08/verify.mjs before
BROWSER_CHANNEL=chromium node docs/studies/squoosh/v08/verify.mjs after
BROWSER_CHANNEL=chromium node docs/studies/squoosh/v08/regression.mjs
~~~

The probe owns preview ports 5821 and 5822; the regression suite allocates its preview ports. Both close their own browsers and servers. Use BROWSER_CHANNEL=chrome for installed Chrome, or BROWSER_EXECUTABLE for a specific binary. Source snapshots and baseline directories are private working material; the patches, included upstream fixture, build instructions and observations are public.

The original upstream app, identity, photograph, controls and compression implementations retain their attribution. [Attribution](ATTRIBUTION.txt) · [Upstream license](../UPSTREAM-LICENSE.txt).

[Open the study](https://susuky.github.io/productive-ui/studies/squoosh/) · [Original captures and downloads](https://github.com/susuky/productive-ui/tree/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/squoosh/v08) · [Regression images](https://github.com/susuky/productive-ui/tree/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/squoosh/v08/regression)
