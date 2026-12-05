# Squoosh: make image comparison easier without replacing the design

## Current: iteration 7

[The current refinement](v08/iteration-7/README.md) keeps a useful photograph visible while editing on a short phone. At **320 × 360**, the actual image grows from **47.8 × 32.0** to **203.2 × 136.0 px** with both 44 px size inputs and both downloads reachable. At **390 × 400**, it grows from **83.7 × 56.0** to **262.9 × 176.0 px**.

The first-install offline notice overlaps no sample labels. **13 behavior checks**, **12 audited states with zero findings**, actual decoded WebP downloads, manual camera preservation and unlocked-aspect resize transitions pass. [Twelve matched pairs](v08/iteration-7/comparison.json) and failed candidates remain available.

Earlier iteration records follow; their original measurements and judgments remain unchanged.


[Upstream application](https://squoosh.app/) · [Upstream source](https://github.com/GoogleChromeLabs/squoosh) · [Applied patch](refinement.patch) · [Browser results](evidence/results.json) · [Repeatable test](verify.mjs)

An applied external-product study for Productive UI v0.6.0. The working brief was to make comparison of an original and compressed image easy on a phone while keeping Squoosh's successful design. This is a direct implementation and evaluation, not a fresh-agent Arena run. The upstream source is fixed at revision `e8d35e0fb66eb16eff6fe8fc773eabcbb7128de3` (Apache-2.0; [license](UPSTREAM-LICENSE.txt)).

## Find the next gain

Squoosh has a strong image-first workspace, synchronized previews, compact controls, and a functioning compression pipeline. Those are worth keeping. Opening the original 1000 × 720 test image on a phone starts at 100% zoom; the user has to zoom out to see the complete composition. Also, pressing 2 to center the comparison and then resizing the viewport moves the divider to 25%, rather than preserving the selected 50%.

The refinement adds a Fit action inside the existing zoom toolbar, computes the largest usable image rectangle around the actual controls and settings panels, and exposes a named keyboard-operable comparison slider. Zoom, pan, drag, rotation, settings and download remain in the original interaction model. There is no extra toolbar row.

## Compare the same task

| Observation | Original | Refined |
|---|---:|---:|
| Desktop, 1440 × 900: actions to see the whole image | 1 | 1 |
| Phone, 390 × 844: actions to see the whole image | 5 | 1 |
| Short phone, 320 × 568: actions to see the whole image | 6 | 1 |
| Divider position after centering and resizing, all three sizes | 25% | 50% |
| Visible zoom on 390 × 844 after fitting | 32.77% | 36.60% |
| Visible zoom on 320 × 568 after fitting | 26.21% | 29.60% |
| Zoom toolbar rows on desktop / phones | 1 / 2 | 1 / 2 |
| Exported JPEG bytes, each device | 49,236 | 49,236; byte-for-byte identical |

The action count follows the original visible minus button from the starting 100% zoom until the image rectangle is inside the stage without intersecting the toolbar, back control or results panels. The refined route clicks Fit once and includes a 12 px margin. Existing numeric zoom and pinch gestures are also available. Counts describe these specific routes, not minimum possible interactions or elapsed time.

| Original phone: after five zoom-out clicks | Refined phone: after one Fit click |
|---|---|
| ![Original phone after fitting](evidence/baseline-phone-fit.png) | ![Refined phone after fitting](evidence/refined-phone-fit.png) |

[Original phone opening state](evidence/baseline-phone-initial.png) · [Desktop comparison](evidence/refined-desktop-fit.png) · [Short phone](evidence/refined-short-fit.png) · [Portrait](evidence/refined-phone-portrait.png) · [Keyboard focus](evidence/refined-desktop-keyboard.png)

## Exercise adjacent states

Run both builds with the same [original image fixture](specimen.png) and a new browser context at each viewport. The published test uses the actual upstream development server, the real codec, and actual mouse, keyboard, touch and download interactions. The observed run used headless Chrome 152.0.7977.82; the phone contexts use emulated mobile touch. External network requests are blocked during each test.

The six baseline/refined viewport combinations completed. In the refined build, verify identical preview transforms, zoom in and refit, desktop pan, numeric zoom without changing the comparison position, keyboard arrow/Shift-arrow/Home/End and center shortcuts, pointer or touch dragging, resize/refit, rotation and portrait refit. Compare downloaded JPEG bytes directly to the baseline. No uncaught browser errors were observed.

One defect emerged during refinement: Fit did nothing when a settings panel occupied the available space on a 320 × 568 phone. The final patch conditionally closes an obstructing expanded panel through its existing interaction, awaits its close, and then fits the image. The regression repeats the expanded-panel task. [Final expanded-panel result](evidence/refined-short-expanded-fit.png).

Visual review: the implementer inspected the rendered desktop, phone, short-phone and portrait states, and accepted this scoped refinement because the original composition and controls remain recognizable while the complete image is visible. Independent designer preference judgments have not been collected.

## Repeat the study

From the Productive UI repository, with Node.js and npm:

```bash
npm install --ignore-scripts --package-lock=false
npx playwright install chromium
mkdir -p .artifacts/world-class-v06
git clone https://github.com/GoogleChromeLabs/squoosh.git .artifacts/world-class-v06/squoosh
git -C .artifacts/world-class-v06/squoosh checkout --detach e8d35e0fb66eb16eff6fe8fc773eabcbb7128de3
(cd .artifacts/world-class-v06/squoosh && npm ci --ignore-scripts --no-audit --no-fund && npm run build)
mkdir -p .artifacts/world-class-v06/baseline
cp -a .artifacts/world-class-v06/squoosh/build/. .artifacts/world-class-v06/baseline/
git -C .artifacts/world-class-v06/squoosh apply "$PWD/docs/studies/squoosh/refinement.patch"
(cd .artifacts/world-class-v06/squoosh && npm run build)
BROWSER_CHANNEL=chromium node docs/studies/squoosh/verify.mjs
```

The runner writes new screenshots and observations to `.artifacts/world-class-v06/evidence/`. For the installed Google Chrome channel, use `BROWSER_CHANNEL=chrome`. The upstream project is built separately; the installable Productive UI skill gains no dependencies.

The transferable design decision is to improve the difficult task, not replace a successful visual system: calculate available space from rendered obstacles, retain the underlying normalized selection, and let a novice discover a useful action while preserving experts' precision controls.
