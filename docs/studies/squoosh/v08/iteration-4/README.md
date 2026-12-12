# Squoosh iteration 4 — begin with the whole photograph

[Matched before](before.json) · [Matched after](after.json) · [Source patch](source.patch) · [Actual interaction replay](replay-results.json) · [Decoded downloads](decoded-outputs.json)

## Result

A newly loaded image now starts fitted to the unobscured comparison area. At 1440 × 900, 390 × 640 and 320 × 568, the supplied Large photo needs **zero corrective Fit actions**, down from one. Deliberate zoom and pan retain their exact transform through viewport, settings and Edit changes. Explicit Fit restores full framing.

The same refinement also compacts the occasional editing controls, gives desktop the existing Compress / Edit header, clarifies the size / format hierarchy in the result bars, and reduces the loaded-image Close button's resting emphasis. The dark comparison canvas, cyan and magenta identity, original controls, real codecs and download flows remain in use.

## Task and instruction provenance

| Item | Recorded provenance |
| --- | --- |
| Work requested | Direct refinement of the six concrete Squoosh-after findings in the frozen [acceptance-5 criterion ledger](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/acceptance-5/criterion-ledger.md), with an explicit implementation brief from the coordinating agent. |
| Baseline | The current iteration-3 source and normal build from `.artifacts/v08/squoosh-options`, copied before editing to `.artifacts/v08/squoosh-iteration-4-before`. Earlier source copies and study evidence were preserved. |
| Instructions read during this iteration | Repository `AGENTS.md`, the WebCodex task-continuation skill, preceding Squoosh evidence and actual source. |
| Shipping Productive UI skill | `skills/productive-ui/SKILL.md` was not read or invoked during this iteration. |
| Evaluation scope | Feedback-led implementation and measured operation. The author assigns no visual score; the coordinator will arrange a new independent review of this completed build. |

## Matched first-load comparison

Both versions open the same included **Large photo**, 3872 × 2592, in fresh Chrome contexts with device scale 1. The capture waits for both actual downloadable images and dismisses the same initial notice. Initial captures use default MozJPEG quality 75. Neither initial capture presses Fit.

| Viewport | Before initial zoom | After initial zoom | Whole image immediately, before → after | Corrective Fit actions, before → after |
| --- | ---: | ---: | --- | ---: |
| 1440 × 900 | 100% | 21.07% | No → Yes | 1 → 0 |
| 390 × 640 | 100% | 9.45% | No → Yes | 1 → 0 |
| 320 × 568 | 100% | 7.64% | No → Yes | 1 → 0 |

| Viewport | Exact before capture | Exact after capture |
| --- | --- | --- |
| Desktop | [Before initial](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/squoosh/v08/iteration-4/before-1440-initial.jpg) | [After initial](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/squoosh/v08/iteration-4/after-1440-initial.jpg) |
| Phone | [Before initial](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/squoosh/v08/iteration-4/before-390-initial.jpg) | [After initial](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/squoosh/v08/iteration-4/after-390-initial.jpg) |
| Small phone | [Before initial](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/squoosh/v08/iteration-4/before-320-initial.jpg) | [After initial](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/squoosh/v08/iteration-4/after-320-initial.jpg) |

![The complete photograph appears immediately on desktop](https://raw.githubusercontent.com/susuky/productive-ui/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/squoosh/v08/iteration-4/after-1440-initial.jpg)

## Comparison area during compression and editing

The second matched sequence presses Fit, opens output settings, enters quality 50, waits for the actual output and then opens Edit. These captures compare the same state rather than comparing a collapsed before against an expanded after.

| Observation | Iteration 3 | Iteration 4 |
| --- | ---: | ---: |
| 390 × 640, settings-open preview row | 200.56 px | 208.56 px |
| 390 × 640, settings-open photograph height | 176.56 px | 184.56 px |
| 390 × 640, Edit-open photograph height | 104 px | 152 px |
| 320 × 568, settings-open photograph height | 104 px | 136 px |
| 320 × 568, Edit-open photograph height | 104 px | 136 px |
| Desktop left / right panel heights | 179.55 / 432.27 px | 181.72 / 287.44 px |
| Difference between desktop panel heights | 252.72 px | 105.72 px |
| Desktop fitted photograph | 816 × 546.25 px | 816 × 546.25 px |
| Phone / desktop toolbar height | 102 / 57 px | 102 / 57 px |
| Horizontal overflow in the matched states | 0 px | 0 px |

| State | Exact before | Exact after |
| --- | --- | --- |
| 390 × 640, quality 50 | [Before](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/squoosh/v08/iteration-4/before-390-quality50.jpg) | [After](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/squoosh/v08/iteration-4/after-390-quality50.jpg) |
| 390 × 640, Edit open | [Before](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/squoosh/v08/iteration-4/before-390-edit.jpg) | [After](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/squoosh/v08/iteration-4/after-390-edit.jpg) |
| 320 × 568, quality 50 | [Before](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/squoosh/v08/iteration-4/before-320-quality50.jpg) | [After](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/squoosh/v08/iteration-4/after-320-quality50.jpg) |
| 320 × 568, Edit open | [Before](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/squoosh/v08/iteration-4/before-320-edit.jpg) | [After](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/squoosh/v08/iteration-4/after-320-edit.jpg) |
| Desktop, explicit Fit | [Before](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/squoosh/v08/iteration-4/before-1440-fit.jpg) | [After](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/squoosh/v08/iteration-4/after-1440-fit.jpg) |

| 390 × 640, Edit open | 320 × 568, compression settings |
| --- | --- |
| ![Complete photo remains visible with compact Edit options](https://raw.githubusercontent.com/susuky/productive-ui/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/squoosh/v08/iteration-4/after-390-edit.jpg) | ![Short-phone photograph, quality and resulting download](https://raw.githubusercontent.com/susuky/productive-ui/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/squoosh/v08/iteration-4/after-320-quality50.jpg) |

The preview row reserves 176 px at 390 × 640 and 160 px at 320 × 568 while the editing form grows. The actual resized/palette replay also observes complete photographs of 152 px and 136 px with reachable comparison handles. Long forms scroll below their existing sticky header. The short-phone expanded Edit state scrolls to reach the lower quality controls.

Measurements are DOM bounds from [capture.mjs](capture.mjs). The complete replay also measures both image transforms, comparison-thumb hit reachability and actual keyboard / touch operation. Screenshots record the painted result.

## What changed

Eight handwritten files change under `src/client/lazy-app/Compress`:

| Files | Resulting behavior |
| --- | --- |
| Output/index.tsx and Output/style.css | New source files enter Fit; selected Fit observes real panel bounds. Zoom and Image view have named groups. Rotate, Pixelated preview and Light background have explicit accessible names; toggles expose pressed state. Zoom digits are 16 px, their suffix 13 px, and keyboard focus uses the existing cyan accent. |
| Options/index.tsx and Options/style.css | Desktop and phone share the same Compress / Edit header. Resize and Reduce palette occupy one compact row. Existing fields stay mounted while Edit closes, preserving entered options. Both desktop headers have a 44 px baseline. |
| index.tsx and style.css | The loaded-image Close target keeps its shape and at least 44 px height, with a quiet resting surface and magenta hover/focus. The phone preview has a useful minimum and result panels use the available width. |
| Results/index.tsx and Results/style.css | Output bytes lead in a stronger size; format sits below on phone, and reduction remains grouped beside download. The original file keeps its size and filename without a redundant zero-percent flag. |

The build regenerates two CSS declaration files. The public patch contains the eight handwritten files and applies cleanly to the frozen iteration-3 source: [patch check](patch-check.txt). The [normal build](build.txt) completed with exit 0.

### Top-toolbar geometry

An additional 800 × 700 observation reproduced a boundary case in the existing Fit calculation: the top toolbar was treated as the bottom boundary, so an explicit Fit left the large photo cropped at 100%. Fit now uses the toolbar's actual top or bottom position. The final first-load image is 481.37 × 322.23 px at 800 × 700 and wholly visible. [Before observation](before-800.json) · [After observation](after-800.json) · [Before capture](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/squoosh/v08/iteration-4/before-800-initial.jpg) · [After capture](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/squoosh/v08/iteration-4/after-800-initial.jpg).

## Completed operation and actual files

The final replay completed **13 grouped checks on 390 × 640, 13 on 320 × 568 and 12 on 1440 × 900**, with zero page errors. [Raw replay](replay-results.json) · [Command output](replay.txt) · [Replay source](replay.mjs).

It operated the actual interface through:

- Initial fitted loading, native named controls, Enter/Space disclosure, and visible keyboard focus.
- Native file-chooser opening with Enter in all three matched capture sizes.
- JPEG/WebP selection, numeric quality, keyboard increments and phone touch quality changes.
- Keyboard, touch and pointer comparison, with its handle reachable above open settings.
- Resize method, preset, width, height, aspect ratio, fit method, premultiply and linear RGB; palette colors and dithering.
- Save, Import and Copy settings; entered resize / aspect settings retained across Edit closure; the existing sticky header and scroll return.
- A deliberately entered **26% zoom and pan**, followed by 390 / 320 viewport changes, settings opening and Edit expansion. Scale and x/y transform remain the same in every recorded transition.
- Explicit Fit, subsequent viewport changes and rotation of the edited photograph.

| Actual output | Decoded dimensions / mode | Bytes | File |
| --- | --- | ---: | --- |
| Before, MozJPEG quality 50 | 3872 × 2592 RGB | 485,649 | [Before JPEG](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/squoosh/v08/iteration-4/before-quality50-photo.jpg) |
| After, MozJPEG quality 50 | 3872 × 2592 RGB | 485,649 | [After JPEG](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/squoosh/v08/iteration-4/after-quality50-photo.jpg) |
| After, MozJPEG quality 55, every device | 3872 × 2592 RGB | 544,853 | [Phone JPEG](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/squoosh/v08/iteration-4/downloads/phone-quality55-photo.jpg) |
| After, WebP quality 65, every device | 3872 × 2592 RGB | 577,990 | [Phone WebP](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/squoosh/v08/iteration-4/downloads/phone-quality65-photo.webp) |
| After, resized palette WebP, phone / small phone | 480 × 320 RGB | 13,856 | [Edited phone WebP](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/squoosh/v08/iteration-4/downloads/phone-resized-palette-photo.webp) |
| After, resized palette WebP, desktop | 480 × 320 RGB | 20,522 | [Edited desktop WebP](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/squoosh/v08/iteration-4/downloads/desktop-resized-palette-photo.webp) |

All eleven downloaded files were loaded and decoded with Pillow; [decoded-outputs.json](decoded-outputs.json) records format, dimensions, mode and actual byte count for each. The edited phone and desktop sizes differ because the replay changes quality by touch on phone and keyboard on desktop, as in the preceding study. The quality-50 interface reports 486 kB and 83% reduction alongside the actual downloaded photograph.

## Recorded iteration and corrections

The first visual pass applied the pressed-state style to Fit as well as the two view toggles. The painted Fit text lost its intended contrast. The final selector excludes Fit and retains its cyan selected surface. [First-pass image](first-pass-after-390-edit.jpg) · [First-pass measurements](first-pass-after.json) · [First-pass build](first-pass-build.txt).

The first patch-generation command included generated CSS declarations without final newlines, producing an invalid unified patch at line 135. The final patch includes only the handwritten sources and passed the application check. [First patch attempt](patch-generation-first-attempt.patch) · [Its output](patch-generation-first-attempt.txt).

The first supplemental 800 px report assigned one corrective action whenever the initial image was cropped. Its recorded post-Fit geometry showed that action had failed. The final action count is derived from both observed states and is null for that earlier 800 px case. The [original supplemental report](first-pass-before-800.json) remains available. The three required viewport counts remain 1 → 0.

## Source and replay

The source work is `.artifacts/v08/squoosh-options`; its current normal output is `.artifacts/v08/squoosh-options/build`. The untouched matched baseline is `.artifacts/v08/squoosh-iteration-4-before/{src,build}`. Build directories remain working material; the source patches, scripts, actual captures and downloaded outputs are public.

To reproduce from the v08 source built in the [parent study](../README.md), apply the preceding patches in order, build the exact iteration-3 baseline, then apply this iteration:

~~~sh
cp -a .artifacts/v08/squoosh .artifacts/v08/squoosh-options
git -C .artifacts/v08/squoosh-options apply "$PWD/docs/studies/squoosh/v08/iteration-2/refinement.patch"
git -C .artifacts/v08/squoosh-options apply "$PWD/docs/studies/squoosh/v08/iteration-2/accessibility-finish/refinement.patch"
git -C .artifacts/v08/squoosh-options apply "$PWD/docs/studies/squoosh/v08/iteration-3/source.patch"
npm --prefix .artifacts/v08/squoosh-options run build
mkdir -p .artifacts/v08/squoosh-iteration-4-before
cp -a .artifacts/v08/squoosh-options/src .artifacts/v08/squoosh-options/build .artifacts/v08/squoosh-iteration-4-before/
git -C .artifacts/v08/squoosh-options apply "$PWD/docs/studies/squoosh/v08/iteration-4/source.patch"
npm --prefix .artifacts/v08/squoosh-options run build
node docs/studies/squoosh/v08/iteration-4/capture.mjs before
node docs/studies/squoosh/v08/iteration-4/capture.mjs after
node docs/studies/squoosh/v08/iteration-4/replay.mjs
~~~

The scripts use installed Chrome through the repository's Playwright. Each owns its HTTP server on 127.0.0.1:5914 and closes that server and browser in `finally`; run them sequentially with that port free. Optional positional dimensions reproduce the recorded supplemental capture: `node docs/studies/squoosh/v08/iteration-4/capture.mjs after 800 700`.

Squoosh's source, photograph, identity and codecs retain the existing [attribution](../ATTRIBUTION.txt) and [upstream license](../../UPSTREAM-LICENSE.txt).

[Original captures and downloads](https://github.com/susuky/productive-ui/tree/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/squoosh/v08/iteration-4) follow the paths recorded in this replay.
