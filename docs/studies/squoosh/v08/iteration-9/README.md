# Squoosh — iteration 9

[Task](TASK.md) · [Iteration 8 → 9 patch](source.patch) · [Complete upstream patch](upstream-to-iteration-9.patch) · [繁體中文](README.zh-TW.md)

**The short-screen download controls and selected codec now remain fully readable at actual 200% text.** AVIF Quality leads the compact form, and Fit keeps a stable label. The compression outputs and deliberate pan/zoom are preserved.

This is a feedback refinement of the frozen [review 12](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/mature-and-diagram-cold-12/final-review.md). Its Squoosh score remains **92/100**. The original iteration-8 source, build and review evidence remain unchanged.

## Matched result

Both versions used the built-in Large photo, Resize **800 × 536**, and **AVIF quality 50**. Text enlargement doubles the computed font size and numeric line height of existing text and form controls; viewport dimensions stay unchanged.

| State | Frozen iteration 8 | Iteration 9 |
| --- | --- | --- |
| 320 × 360, normal text | Both 44 px downloads fit | Both 44 px downloads fit |
| 320 × 360, 200% text | Downloads occupy y=340.44–384.44 and are clipped | Downloads occupy y=284.70–328.70; both complete targets are visible |
| 390 × 400, 200% text | Downloads end at y=408.19 | Downloads end at y=384.95 |
| 320 × 360, 200% text, selected codec | 43.68 px line plus 20 px vertical padding inside a 44 px select | 43.68 px line, zero vertical padding, 44 px content height |
| Compact AVIF settings | Lossless appears before Quality | Quality is the first setting |
| Fit feedback | “Fitted” temporarily outgrows the fixed control | “Fit” stays stable; selected state and accessible announcement remain |

[Before: 320 × 360, 200%](screens/matched-before-320x360-text200.png) · [After: 320 × 360, 200%](screens/matched-after-320x360-text200.png) · [All matched measurements](matched-measurements.json) · [Native-select measurements](codec-glyph-checks.json)

![Iteration 9 at 320 × 360 with 200% text](screens/matched-after-320x360-text200.png)

The final matrix contains **10 matched pairs**: 1440 × 900, 390 × 640, 320 × 568, 390 × 400 and 320 × 360, each at 100% and 200% actual text. All ten candidate states keep both downloads fully inside the viewport and available at their centres. The short-screen result row grows with its content. The settings region remains scrollable, and collapsing settings gives the recovered height to the image.

The codec-select repair followed a visual inspection of the first complete comparison. Its old padding left only 24 px for a 43.68 px text line. The final compact select uses an intrinsic height with a 44 px minimum and no vertical padding; its wrapper removes the inline baseline gap. At both short sizes and both font factors, `clientHeight` and `scrollHeight` are 44 px. Earlier candidate screens remain in [prototypes](prototypes/).

## Actual outputs and interactions

The following files were downloaded through the UI and decoded with Pillow. Quality was explicitly entered after choosing each codec.

| Codec | Quality | Before and after dimensions | Before and after bytes |
| --- | ---: | --- | ---: |
| MozJPEG | 64 | 800 × 536 | 46,833 |
| WebP | 75 | 800 × 536 | 55,666 |
| AVIF | 50 | 800 × 536 | 35,484 |

[Download records](matched-downloads.json) · [Actual files](https://github.com/susuky/productive-ui/tree/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/squoosh/v08/iteration-9/downloads)

A further AVIF download completed at **320 × 360 with actual 200% text**, producing the same 800 × 536, 35,484-byte file. In the enlarged form, keyboard ArrowUp changed Quality from 50 to 51 and produced another real decodable output. Closing and reopening the AVIF settings kept both downloads accessible.

Three explicit zoom increments and a pointer pan were followed by five viewport transitions. The scale and x/y translations stayed exactly equal through every transition. Keyboard Enter on Fit then restored automatic framing. [Interaction measurements](interaction-checks.json), [deliberate pan](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/squoosh/v08/iteration-9/screens/after-manual-pan-desktop.png) and [keyboard Fit](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/squoosh/v08/iteration-9/screens/after-keyboard-fit-restored.png) retain that sequence. No browser page errors were recorded in the operated pages.

## Source changes

Six handwritten files changed:

- The compact grid gives the result row intrinsic height and the preview the remaining space.
- Result labels use readable type and a short Input label; the original filename remains in the download name, accessible name and label title.
- Fit retains its existing pressed state, tooltip and live announcement while keeping its visible label stable.
- The compact native codec select keeps its glyphs inside the content box at 200% text.
- AVIF's existing Quality control precedes Lossless.

The exact source is retained in [source-before](source-before/) and [source-after](source-after/). No encoder implementation or image-processing algorithm changed.

## Build and reproduce

The production build, both patch dry runs and a clean-source replay build exited **0**:

- [Production build](build.txt)
- [Iteration 8 → 9 dry run](source.patch.check.txt)
- [Complete upstream dry run](upstream-to-iteration-9.patch.check.txt)
- [Clean-source replay build](upstream-replay-build.txt)
- [Source and runtime record](provenance.json)

The cumulative patch has **24 non-empty source-file diffs** against upstream revision `e8d35e0fb66eb16eff6fe8fc773eabcbb7128de3`. Three empty, generated feature entry files from the earlier patch are created by the upstream build. The clean replay used a fresh copy of that upstream archive, applied this patch and reused the matching installed dependencies before running `npm run build`.

Replace `/absolute/path/productive-ui` below with this checkout:

~~~sh
git clone https://github.com/GoogleChromeLabs/squoosh.git squoosh
git -C squoosh checkout e8d35e0fb66eb16eff6fe8fc773eabcbb7128de3
git -C squoosh apply /absolute/path/productive-ui/docs/studies/squoosh/v08/iteration-9/upstream-to-iteration-9.patch
npm --prefix squoosh ci
npm --prefix squoosh run build
python3 /absolute/path/productive-ui/docs/studies/squoosh/v08/iteration-9/serve.py squoosh/build --port 5924
~~~

Open http://127.0.0.1:5924/ after starting the server. The original comparison used port 5914 for iteration 8.

For the constrained replay: open Large photo, enable Resize and enter width 800, choose AVIF quality 50, use a 320 × 360 viewport, apply [the exact text-enlargement procedure](text-enlargement.js), and operate Quality, Download, settings disclosure and keyboard Fit.

## Evidence

[Executed actions](raw-actions.ndjson) · [Failed and corrected attempts](failed-attempts.json) · [Trace locations and move mapping](trace-locations.json)

Large browser traces are kept with the repository's raw evidence:

- [Frozen iteration-8 comparison trace](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/squoosh-iteration-9/traces/before.zip)
- [Final iteration-9 trace](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/squoosh-iteration-9/traces/final.zip)
- [Original CSS prototypes](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/squoosh-iteration-9/traces/initial-prototypes.zip)
- [First candidate](https://github.com/susuky/productive-ui/blob/0a866518b6d15cb0b7889de17fde6fd0016e0f54/evidence/v08/squoosh-iteration-9/prototypes/first-candidate/browser-trace.zip)
- [Candidate before the codec-glyph correction](https://github.com/susuky/productive-ui/blob/0a866518b6d15cb0b7889de17fde6fd0016e0f54/evidence/v08/squoosh-iteration-9/prototypes/pre-select-glyph-fix/browser-trace.zip)

[Original captures and downloads](https://github.com/susuky/productive-ui/tree/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/squoosh/v08/iteration-9) follow the paths recorded in this replay.
