# Squoosh v08, iteration 2 — inspect the image while changing settings

[Source patch](refinement.patch) · [Matched capture replay](capture.mjs) · [Before measurements](before-composition.json) · [After measurements](after-composition.json) · [Interaction replay](replay.mjs) · [Final results](replay-results.json)

The subsequent [focused accessibility finish](accessibility-finish/README.md) resolves the recorded numeric field, zoom suffix, desktop target and painted contrast findings. Its patch, before/after audit, screenshots and full replay are saved separately; the first-final composition evidence below is preserved.

## Result

On a phone, the photograph and its comparison divider now occupy a real preview row above the settings. Format, quality and download stay in the compression flow. **Edit** opens resize, palette and the existing settings tools from the same header; that header remains reachable while the form scrolls.

This is a four-source-file change on top of the existing v08 refinement. The v08 Fit, manual zoom, pan, rotation and divider TypeScript remains unchanged. The existing ResizeObserver sees the actual preview row change size, so selected Fit follows the available space. Manual zoom keeps its chosen scale.

## Matched evidence

Both versions use Squoosh's supplied **Large photo**, 3,872 × 2,592 pixels. The sequence is: load the photo, wait for both outputs, dismiss the initial notice, choose Fit, open the output settings, set MozJPEG quality to 55, then wait for the output. Browser zoom, image, format, quality, viewport and settled state match.

| Settings open | v08 before | This iteration |
|---|---:|---:|
| 390 × 640: free band between toolbar and settings | 59.19 px | 201.84 px |
| 390 × 640: photograph height inside that band | 0 px | 177.84 px |
| 390 × 640: sampled image points reachable | 0 / 25 | 25 / 25 |
| 390 × 640: comparison thumb reachable at 50% | No | Yes |
| 320 × 568: free band between toolbar and settings | 0 px | 128 px |
| 320 × 568: photograph height inside that band | 0 px | 104 px |
| 320 × 568: sampled image points reachable | 0 / 25 | 25 / 25 |
| 320 × 568: comparison thumb reachable at 50% | No | Yes |
| 1440 × 900: photograph bounds | x 312, y 148.38, 816 × 546.25 px | Same |
| Phone toolbar height | 102 px | 102 px |
| Horizontal page overflow | 0 px | 0 px |

The band and image bounds are DOM geometry. Reachability samples a 5 × 5 grid inside the rendered photograph with elementFromPoint; it describes those 25 points. Screenshots show the painted result. The narrow strips of the original photo visible beside the old panel are visible in the before images.

### 390 × 640

| Before | After |
|---|---|
| ![Existing v08, settings covering the fitted photograph](https://raw.githubusercontent.com/susuky/productive-ui/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/squoosh/v08/iteration-2/before-phone-settings.jpg) | ![Photograph and comparison divider above compression settings](https://raw.githubusercontent.com/susuky/productive-ui/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/squoosh/v08/iteration-2/after-phone-settings.jpg) |

### 320 × 568

| Before | After |
|---|---|
| ![Existing short-phone settings state](https://raw.githubusercontent.com/susuky/productive-ui/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/squoosh/v08/iteration-2/before-short-settings.jpg) | ![Short-phone preview and settings](https://raw.githubusercontent.com/susuky/productive-ui/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/squoosh/v08/iteration-2/after-short-settings.jpg) |

### 1440 × 900

| Before | After |
|---|---|
| ![Existing desktop composition](https://raw.githubusercontent.com/susuky/productive-ui/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/squoosh/v08/iteration-2/before-desktop-settings.jpg) | ![Preserved desktop composition](https://raw.githubusercontent.com/susuky/productive-ui/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/squoosh/v08/iteration-2/after-desktop-settings.jpg) |

### Active image editing

| 390 × 640 | 320 × 568 |
|---|---|
| ![Palette controls, persistent Edit header and visible comparison](https://raw.githubusercontent.com/susuky/productive-ui/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/squoosh/v08/iteration-2/replay-phone-edits.jpg) | ![The same controls on the short phone](https://raw.githubusercontent.com/susuky/productive-ui/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/squoosh/v08/iteration-2/replay-short-edits.jpg) |

## What changed

- The phone grid has an actual preview row, with a 128 px minimum, between the existing toolbar and settings. The divider's 50% value is now centered in that preview.
- The existing Compress header contains the Edit disclosure. Resize, palette and their settings tools open there without a permanent secondary row.
- Hidden edit controls remain mounted. A custom width, height and disabled “Maintain aspect ratio” state survive closing and reopening Edit.
- A dot and the button's accessible name expose applied image edits while collapsed.
- The Edit header stays at the top of its scrolling region. Opening or closing Edit returns that region to its first useful control.
- The format select now has the accessible name “Compression format.” Existing format choices, compression implementations and download behavior are retained.
- Desktop panel composition and photograph geometry are preserved.

The work copy is .artifacts/v08/squoosh-options. The existing .artifacts/v08/squoosh source and running baseline were kept intact.

## Completed interaction replay

The final normal Squoosh build passed. The scoped patch passed git apply --check against the existing v08 source. The final browser replay passed **all three complete device flows**, with no page errors.

The replay uses visible controls and actual browser downloads. It exercises:

- JPEG and WebP selection, numeric quality, keyboard quality increments and phone touch quality changes.
- A reachable comparison divider while settings remain open; keyboard increments and touch/pointer dragging.
- Edit through Enter, Space and touch; retained focus, a 44 px primary target and exclusion of collapsed fields from Tab.
- Resize toggle, method, preset, width, height, aspect ratio, fit method, premultiply alpha and linear RGB.
- Palette toggle, color count and dithering.
- Save, Import and Copy settings; reopened edit state and an actual resized output.
- A persistent Edit header after scrolling to palette controls, and the scroll return after disclosure changes.
- Original Image and WebP selection from an open Edit state.
- Fit through viewport changes, including desktop-to-phone; manual and numeric zoom; image pan, refit and rotation.

### Actual downloaded files

| Output | Dimensions | Bytes | Evidence |
|---|---:|---:|---|
| Before: MozJPEG, quality 55 | 3872 × 2592 | 544,853 | [JPEG](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/squoosh/v08/iteration-2/downloads/before-quality55-photo.jpg) |
| After: MozJPEG, quality 55 | 3872 × 2592 | 544,853 | [JPEG](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/squoosh/v08/iteration-2/downloads/phone-quality55-photo.jpg) |
| Before: WebP, quality 65 | 3872 × 2592 | 577,990 | [WebP](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/squoosh/v08/iteration-2/downloads/before-quality65-photo.webp) |
| After: WebP, quality 65 | 3872 × 2592 | 577,990 | [WebP](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/squoosh/v08/iteration-2/downloads/phone-quality65-photo.webp) |
| After: resized, palette reduced, phone flow | 480 × 320 | 13,856 | [WebP](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/squoosh/v08/iteration-2/downloads/phone-resized-palette-photo.webp) |

The short-phone and desktop flows also retain their actual files in [downloads](https://github.com/susuky/productive-ui/tree/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/squoosh/v08/iteration-2/downloads). The resized examples include the separate touch or keyboard quality changes used during the input replay. Each downloaded file was decoded to observe its actual dimensions.

## Decisions and iteration

**Task:** change compression settings while inspecting the supplied photograph on a short phone.

**Successful qualities:** Squoosh's image comparison, distinctive blue/pink controls, native codec choices, real download, precise divider, and selected Fit mode.

**Chosen direction:** keep the compression decision beside its output and reserve a real, manipulable image region above it. Reveal occasional image processing in the existing header.

**Rejected first pass:** collapsing Edit while leaving the canvas full-screen made the image visible, but left the 50% comparison thumb behind the result bar. [First-pass image](pass-1-phone-settings.jpg). The final grid moves the actual comparison coordinate space into the visible region.

**Second observation:** the long edit form scrolled its header away. [Observed state](pass-2-phone-edits.jpg). Using clipping without creating a second scrolling ancestor makes the existing sticky header work; the final replay checks it while palette controls are active.

**Observed outcome:** settings and comparison can be operated together at both phone sizes, while the desktop geometry and earlier Fit/manual interaction remain intact.

## Recorded test corrections and remaining audit observations

The raw earlier attempts remain available:

- [Attempt 1](replay-attempt-1.json) assumed a WebP quality arrow step of 1. The control uses 0.1; the replay now reads the native step.
- [Attempt 2](replay-attempt-2.json) tried to click the native checkbox under Squoosh's painted switch. The replay now clicks the actual visible label and observes the checked result.
- [Attempt 3](replay-attempt-3.json) used an exact label matcher for a preset label containing its option text. The replay now selects the rendered native preset control.
- [Before sticky-header completion](replay-before-sticky-header.json) records the successful phone flows and a desktop test coordinate that hit Back during a pan. The final pan begins in the central image area.

The generic measureWorkspace helper could not traverse this app's display: contents wrapper. Its error is retained in the measurement JSON. This study uses the explicit DOM bounds and sampled hit test implemented in capture.mjs; the helper and skill were unchanged.

The automated audit also retains inherited observations: the small zoom percent suffix, the numeric companion field of the quality slider lacking a separate accessible name and measuring 22.72 px high, desktop utility targets below 24 px, and one desktop result overlay contrast estimate. The changed Edit control and format select pass their relevant checks. The screenshots, named slider input, actual keyboard/touch replay and raw audit results are available alongside these observations.

## Replay

Start from the built v08 source described in the [parent study](../README.md). Apply this patch to a separate copy:

~~~sh
cp -a .artifacts/v08/squoosh .artifacts/v08/squoosh-options
git -C .artifacts/v08/squoosh-options apply "$PWD/docs/studies/squoosh/v08/iteration-2/refinement.patch"
npm --prefix .artifacts/v08/squoosh-options run build
~~~

Serve the existing v08 build on 5842 and this iteration on 5843 using each copy's existing serve.json. The source work during this study reused the installed dependencies through a symlink; that does not change the normal build.

~~~sh
.artifacts/v08/squoosh/node_modules/.bin/serve --listen tcp://127.0.0.1:5842 --config .artifacts/v08/squoosh/serve.json .artifacts/v08/squoosh/build
.artifacts/v08/squoosh-options/node_modules/.bin/serve --listen tcp://127.0.0.1:5843 --config .artifacts/v08/squoosh-options/serve.json .artifacts/v08/squoosh-options/build
~~~

Run the two server commands in separate terminals, then run:

~~~sh
node docs/studies/squoosh/v08/iteration-2/capture.mjs before 5842
node docs/studies/squoosh/v08/iteration-2/capture.mjs after 5843
node docs/studies/squoosh/v08/iteration-2/replay.mjs http://127.0.0.1:5843
~~~

The scripts use installed Chrome through Playwright, create fresh contexts and close their own browsers. They leave the supplied preview servers running.

Squoosh's original identity, source, codecs and Large photo retain the [existing attribution](../ATTRIBUTION.txt) and [upstream license](../../UPSTREAM-LICENSE.txt).

[Original captures and downloads](https://github.com/susuky/productive-ui/tree/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/squoosh/v08/iteration-2) follow the paths recorded in this replay.
