# Heron Marsh controls

[Builder input](../../../arena/fourth-cohort/trail-signs/TASK.md) · [Source and preparation](../../../arena/fourth-cohort/trail-signs/SOURCE.md) · [Trial values and outcomes](outcomes.json)

The original Project Nayuki input demo draws one code. A local Playwright route supplies the unchanged HTML and its two generated scripts. Chrome 152.0.7977.82 exposed no `BarcodeDetector` in a secure test origin. A separate page running [jsQR 1.4.0](https://github.com/cozmo/jsQR) reads the pixels. The evaluator uses the package’s [distribution](https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.js) and [Apache 2.0 license](https://cdn.jsdelivr.net/npm/jsqr@1.4.0/LICENSE), retained [here](jsqr/jsQR.js) with the [license](jsqr/LICENSE). Keep this directory outside builder input.

## Existing behavior

The original generator encoded the known URL at all three viewport sizes. The native PNG measured 296 × 296 pixels. Under the trial expert settings the 306 × 306 PNG and the SVG with a 51 × 51 viewBox decoded to the same URL. The SVG was rendered at 612 × 612 for reading. Version 6, mask 3, level H, both specified colors and the return to bitmap were observed. Entering the four stop payloads and the revised T03 one by one recovered all five strings, including T04’s newline and accented characters.

[Desktop](original-1440.png) · [Phone](original-390.png) · [Short phone](original-320.png)

The original table made the document 632 CSS pixels wide at both narrow sizes. Focusing the input shifted the left labels off screen. The 1440 × 900 document fit the viewport.

The [first observation](first-control.json) sampled the default finder color at a position calculated for the larger expert symbol. This landed in the white border. The [replay](control.json) used each symbol’s own module count for that point and read black on white for the default. All decode results and viewport measurements were unchanged.

From the repository root, run the following to repeat the original interaction and print the observations.

```sh
node evidence/fourth-fixture-controls/trail-signs/original-control.mjs
```
