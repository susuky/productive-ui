# Kestrel contrast palette

Completed. The candidate is frozen. Serve candidate/upstream as the HTTP root and open /index.html.

## Application files

- candidate/upstream/index.html integrates the palette, calculator, editor, navigation and credits.
- candidate/upstream/style.css lays out the proof sheet, controls, focus indicators, calculator and in-flow footer.
- candidate/upstream/palette.js is new. It reads palette.json, generates the nine links, calculates normal-text results, previews a shared edit, saves each confirmed hex value locally and downloads the complete JSON.
- candidate/upstream/contrast-ratio.js adapts the upstream calculator for this workflow with shared pair URLs and isolated trial inputs. The upstream color engine, Incrementable module, palette fixture, credits and license files are retained.

## Interaction and decisions

Each surface is a continuous strip with three type specimens. Use the pencil on a column or row to edit that shared color. Six hex digits with or without a leading # are accepted. The editor previews the pass count, and Save color commits. Cancel or Escape discards the draft. Pair links and the Calculator tab keep trial edits out of the saved palette. Download JSON is present in both views. The screen truncates ratios to two places like the upstream calculator. Judgments use the original number and JSON includes full precision.

## Verification

The Node checks served candidate/upstream over temporary loopback HTTP and drove headless Chrome 152.0.7977.82 through Playwright. All successful checks closed the browser and server. No test process remains.

- check.cjs and checks.log cover mouse at 1440 × 900, touchscreen emulation at 390 × 640 and 320 × 480, and keyboard interactions. Each size exercised all nine links, Swap, invalid draft recovery, confirmed edits, reload, calculator isolation, two picker inputs, numeric arrow keys with Shift, translucent colors, URL reload, luminance, precision and JSON exports compared to an independent calculation. No page-wide horizontal scrolling occurred.
- check-edge.cjs and edge.log cover all six color headers, persistence, copying the pair URL and a near miss. #707972 on white measures 4.49979546274635 and failed in both the UI and downloaded JSON.
- Screenshots alongside this report use the prefixes 1440-, 390-, and 320- with sheet.png, pair.png, invalid.png, edit.png, saved.png and transparent.png. There is also 1440-keyboard.png. design-plan.md records the design review.

No known task-blocking defects. The checks used emulated touch and filled the native color inputs through Playwright. The platform color chooser itself was not manually operated.

## Timing and assistance

The coordinator supplied the inputs, assigned guide and metadata before timing. One builder read the task and guide, designed, implemented, reviewed screenshots, ran checks and wrote this report independently. No implementation assistance. Two initial Chrome launches failed due to the temporary directory path length and then its shell spelling. Both were resolved within the measured time by shortening the path to the same run directory. No external interruption.

The first remote UTC clock read preceded the task and guide. The finish timestamp includes reporting, testing, retries and waiting. Host generation duration, token counts and cost were unavailable and remain null.

2026-12-12T10:52:00.682Z to 2026-12-12T11:01:22.262Z (561.58 seconds of 600).
