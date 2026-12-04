# Squoosh iteration 2 — focused accessibility finish

[Incremental source patch](refinement.patch) · [Affected-control verification](verify.mjs) · [Before audit](before-audit.json) · [After audit](after-audit.json) · [Paint evidence](paint-evidence.json) · [Full interaction replay](replay.mjs) · [Replay results](replay-results.json)

## Result

This follow-up closes the concrete findings retained in the [first composition study](../README.md): the numeric quality companion now has an accessible name and a 24 px target; the zoom percent suffix is 12 px; desktop Copy, Save and Import have 24 × 24 px targets; and the colored desktop output flags use dark text with measured contrast above 4.5:1.

The actual build and all three complete interaction replays passed. The initial composition screenshots, audits, downloads, patch and report remain in the parent study. This directory records the separate before and after of the accessibility work.

## Source changes

Five source files changed on top of the composition refinement:

| Source | Change |
|---|---|
| Options/Range/index.tsx | Each numeric companion refers to its existing visible range label through aria-labelledby. Quality, Colors and Dithering gain names without adding visible labels. |
| Options/Range/style.css | Numeric companion minimum height is 24 px. |
| Options/style.css | Desktop Copy, Save and Import targets have a 24 px minimum width and height, with centered icons. The phone disclosure tools retain their existing 36 × 44 px targets. |
| Output/style.css | The zoom percent suffix increases from 9.6 px to 12 px inside the existing zoom control. |
| Results/style.css | Desktop colored percentage flags use the existing off-black color, full-opacity arrow and percent sign, and no text shadow. Original Image retains white text on its dark flag. |

All paths are under src/client/lazy-app/Compress. No rows or dependencies were added. The Fit and manual zoom TypeScript is unchanged.

The [incremental patch](refinement.patch) applies after the parent [composition patch](../refinement.patch). Its applicability was checked against the captured first-final source with git apply --check.

## Matched measurements

Both captures use the supplied Large photo at 3,872 × 2,592, Fit selected, output settings open, and MozJPEG quality 55. Fresh Chrome contexts use device scale 1 at each recorded viewport.

| Measured item | First composition final | Accessibility final |
|---|---:|---:|
| Numeric Quality accessible name | Missing | Quality: |
| Numeric Quality target | 54 × 22.72 px | 54 × 24 px |
| Zoom percent text | 9.6 px | 12 px |
| Desktop Copy / Save / Import target | 20 × 21.83 px | 24 × 24 px |
| Default audit findings, 390 × 640 | 3 | 0 |
| Default audit findings, 320 × 568 | 3 | 0 |
| Default audit findings, 1440 × 900 | 6 | 0 |
| Phone toolbar height | 102 px | 102 px |
| Desktop toolbar height | 57 px | 57 px |
| Horizontal overflow | 0 px | 0 px |

The final full replay measures a 200.56 px preview row with a 176.56 px fitted photograph on 390 × 640 while compression settings are open. The numeric field adds 1.28 px to the form, compared with the first composition result. The 320 × 568 preview remains 128 px with a 104 px photograph. The comparison thumb is reachable in both. Desktop photograph bounds remain x 312, y 148.38, 816 × 546.25 px. These are recorded DOM measurements in [replay-results.json](replay-results.json).

The audit's manual painted-background observations remain in the raw JSON. The colored result flags were resolved using actual pixels as described below.

### Actual final screens

| Viewport | Before accessibility finish | After |
|---|---|---|
| 390 × 640 | [Phone before](before-phone.jpg) | [Phone after](after-phone.jpg) |
| 320 × 568 | [Short phone before](before-short.jpg) | [Short phone after](after-short.jpg) |
| 1440 × 900 | [Desktop before](before-desktop.jpg) | [Desktop after](after-desktop.jpg) |

![Final phone settings](after-phone.jpg)

![Final desktop](after-desktop.jpg)

## Painted result-flag contrast

The low blue contrast estimate was confirmed in the rendered image. The screenshots below are exact 83 × 49 px PNG captures of the real percentage flag. Pixel inspection found the solid background and the core glyph colors; the ratios use those observed RGB values and the relative-luminance contrast formula. Core text colors occur in more than 300 pixels in each capture.

| Flag | Observed background | Before foreground / ratio | After foreground / ratio |
|---|---|---|---|
| Blue | rgb(95, 180, 228) | rgb(255, 255, 255), **2.299:1** | rgb(29, 29, 29), **7.333:1** |
| Pink | rgb(255, 51, 133) | rgb(255, 255, 255), **3.463:1** | rgb(29, 29, 29), **4.868:1** |

The blue background and flag shape are unchanged. The pink flag was captured by using the real Copy settings action, which produces a compressed output on the left.

| Flag | Before | After |
|---|---|---|
| Blue | ![Blue before](before-blue-badge.png) | ![Blue after](after-blue-badge.png) |
| Pink | ![Pink before](before-pink-badge.png) | ![Pink after](after-pink-badge.png) |

[paint-evidence.json](paint-evidence.json) includes the image dimensions, RGB values, pixel counts and ratios.

## Verification and real outputs

Normal Squoosh npm run build completed with exit code 0. The focused verification completed with all three cases passing and no page errors. It exercised the newly named Quality spinbutton through ArrowUp, phone touch focus and numeric input, then downloaded a real quality-55 JPEG. On desktop it exercised Copy, keyboard Save, a changed quality value, and Import restoring quality 55.

The complete preservation replay also passed:

| Viewport | Grouped checks | Page errors | Result |
|---|---:|---:|---|
| 390 × 640 | 10 | 0 | Passed |
| 320 × 568 | 10 | 0 | Passed |
| 1440 × 900 | 8 | 0 | Passed |

The replay covers format and quality changes; keyboard, touch and pointer comparison; Edit disclosure through Enter, Space and touch; collapsed fields excluded from Tab; resize method, preset, dimensions, aspect, fit, premultiply and linear RGB; palette toggle, named Colors and Dithering companions; Copy, Save and Import; retained edit state; sticky header and scroll reset; selected Fit through resize and rotation; manual and numeric zoom, panning and refitting; and actual downloads.

| Download generated in each viewport | Bytes | Decoded dimensions |
|---|---:|---:|
| MozJPEG quality 55 | 544,853 | 3,872 × 2,592 |
| WebP quality 65 | 577,990 | 3,872 × 2,592 |
| Phone / short resized palette WebP | 13,856 | 480 × 320 |
| Desktop resized palette WebP | 20,522 | 480 × 320 |

The edited output differs because the phone replay changes quality by touch and the desktop replay changes it by keyboard. Actual output files are in [downloads](downloads/); dimensions were read by decoding those downloaded blobs. The focused verification also saves one JPEG per viewport directly in this directory.

The full replay's earlier fixture corrections and composition iterations remain recorded in the parent study. This follow-up introduced no replay failures.

## Reproduction

The active work copy is .artifacts/v08/squoosh-options. Its normal build is served at http://127.0.0.1:5843. The unchanged original v08 source and preview remain .artifacts/v08/squoosh and port 5842.

To reproduce the source change from original v08, apply ../refinement.patch first, then this directory's refinement.patch, and run the project's normal npm run build in that work copy. Serve the resulting build with its serve.json configuration on port 5843.

From the productive-ui repository root, run:

~~~sh
node docs/studies/squoosh/v08/iteration-2/accessibility-finish/verify.mjs after
node docs/studies/squoosh/v08/iteration-2/accessibility-finish/replay.mjs
~~~

The verification script's before argument records the pre-accessibility composition build; its after argument asserts the fixes. Both target port 5843. The saved before evidence was captured before this follow-up build. Each replay closes its owned browser in finally.

The final preview is retained for review: serve PID 2084383, owned shell process 8b1925fd70ae4c50a2a7f20d304e6fec. No additional temporary servers remain from this follow-up.
