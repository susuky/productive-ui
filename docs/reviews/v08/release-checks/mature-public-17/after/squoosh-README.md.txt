# Squoosh: keep the picture and every control in reach

## Current: iteration 11

[Iteration 11 source and replay](v08/iteration-11/README.md) keeps intrinsic controls complete at **true independent 2× text**, and makes Close visible on the Light background. Six CSS files change. Its compression, current-output readiness and camera behavior continue from the preceding build.

[Rebuild iteration 11 from the pinned upstream](reproduce-11/README.md) with the [single cumulative patch](reproduce-11/from-upstream.patch). A clean upstream worktree accepted that patch and built successfully; [the reproduction record](reproduce-11/verification.json) preserves the result.

### Same viewport, real text enlargement

Every current element's computed font size, including html, is snapshotted before applying its original absolute px value times two. Page zoom stays unchanged. The same graphic, settings and **390 × 844** viewport give this comparison:

| Control width | Iteration 10: full / visible | Iteration 11: full / visible |
| --- | ---: | ---: |
| Download | 44 / 23 px | 44 / 44 px |
| View options | 44 / 10 px | 44 / 44 px |

| Iteration 10 | Iteration 11 |
| --- | --- |
| ![Iteration 10 at true 2× text](../../assets/squoosh-11-before-2x.png) | ![Iteration 11 at true 2× text](../../assets/squoosh-11-after-2x.png) |

At **390 × 844, 320 × 568 and 390 × 480**, required candidate controls and open-menu actions reached **25/25** sampled points at their operated positions. The actual format select focused and changed, both files downloaded, and Close returned to upload. Full/clipped bounds and pointer reachability are recorded separately in the frozen iteration 11 report.

### Actual iteration 11 output and view continuity

| Exercised output | Actual file |
| --- | --- |
| Personal 1800 × 1200 skyline → 900 × 600 WebP, quality 65, effort 4 | 48,004 bytes; decoded 900 × 600 WebP |
| Transparent graphic → 360 × 270 WebP, quality 65 | 3,862 bytes; RGBA, corner alpha 0 |
| Same graphic → Browser PNG | 17,648 bytes; 360 × 270 RGBA, corner alpha 0 |

Manual **100% zoom, pan, 35% divider, Pixelated and Light** were retained through collapsing and reopening Edit. Controls and both camera records were exactly equal before and after. The [iteration 11 report](v08/iteration-11/README.md) links the actual downloads, control matrix and matched screenshots.

## Iteration 10: current-result download and image recovery

The [iteration 10 replay](v08/iteration-10/README.md) changed WebP quality from 65 to 35 and clicked after **24.8 ms**: zero old files downloaded. The completed **1280 × 857 WebP was 66,646 bytes**; the previous 102,186-byte result was unavailable while updating. Five rapid size/quality edits produced zero pending downloads. Failed input and replacement recovery retain their [own proof](v08/iteration-10/final-recovery-proof.json) and [download record](v08/iteration-10/final-download-proof.json).

## Iteration 9: enlarged controls on short phones

[Iteration 9](v08/iteration-9/README.md) retains its matched iteration 8 → 9 control-layout comparison. At **320 × 360 with actual 200% text**, both 44 px downloads stay visible and AVIF remains readable. The actual output is **800 × 536, 35,484 bytes**. Ten matched states across five viewports retain their original conditions.

## Iteration 8: feedback and state continuity

[Iteration 8](v08/iteration-8/README.md) keeps copy feedback clear of Fit and the downloads on a **390 × 400** phone. Quality targets grow to 44 px within their existing row. Edit, Resize, unlocked dimensions and the chosen zoom survive viewport transitions. Its own checks, downloads and offline evidence remain in that version's report.

## Iteration 7: more photograph while editing

[Iteration 7](v08/iteration-7/README.md) keeps a useful photograph visible while editing on a short phone. At **320 × 360**, the actual image grows from **47.8 × 32.0** to **203.2 × 136.0 px** with both 44 px size inputs and both downloads reachable. At **390 × 400**, it grows from **83.7 × 56.0** to **262.9 × 176.0 px**.

The first-install offline notice overlaps no sample labels. **13 behavior checks**, **12 audited states with zero findings**, actual decoded WebP downloads, manual camera preservation and unlocked-aspect resize transitions pass. [Twelve matched pairs](v08/iteration-7/comparison.json) and failed candidates remain available.

Each iteration retains its own inputs, measurements and judgments. Iteration 11 adds no new review score.

## Original comparison study · Productive UI v0.6.0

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
