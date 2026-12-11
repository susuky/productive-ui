# Squoosh iteration 11

[繁體中文](README.zh-TW.md)

**Candidate:** http://127.0.0.1:5944/  
**Frozen iteration 10:** http://127.0.0.1:5934/

This candidate fixes clipping at true 200% text size and makes Close visible on the Light background. Six CSS files change; the actual compression and state-continuity tasks passed.

## Changes

| Observed problem | Change |
| --- | --- |
| Enlarged intrinsic content extends outside the mobile workspace while document overflow is zero. | Constrain grid/flex children and selects; allow fields to reflow with text growth. |
| Zoom, View options and download lose visible width. | Allow mobile controls to grow vertically, bound the view menu to the viewport, and wrap result details. |
| The white Close X blends into the Light checkerboard. | Use an opaque dark background and visible border on its existing target. |
| A short-window prototype's sticky Edit title covers the format select. | Use a non-sticky title in the short, text-expanded options layout. |
| A desktop prototype clips 100% and Lanczos3. | Give desktop zoom intrinsic width and let the expanded method row use the available column. |

[source/](source/) retains the six full CSS overlays at their original paths. [source.patch](source.patch) compares them with the frozen iteration 10 checkout. Codec logic, readiness logic and state handling did not change.

## Actual results

| Task | Result |
| --- | --- |
| Personal 1800 × 1200 skyline → 900 × 600 WebP, quality 65, effort 4 | Actual download: **48,004 bytes**, decoded as 900 × 600 WebP. |
| Transparent graphic → 360 × 270 WebP, quality 65 | Each mobile viewport downloaded **3,862 bytes**, RGBA; corner alpha 0. |
| The same graphic → Browser PNG | Each mobile viewport downloaded **17,648 bytes**, 360 × 270 RGBA; corner alpha 0. |
| Manual 100%, pan, 35% divider, Pixelated and Light; collapse/reopen Edit | Controls and both camera records were exactly equal before and after. |
| Desktop 2× method and resting zoom | Lanczos3 complete at 28.8 px; 100% button 156 × 41.39 px, scrollHeight = clientHeight. |
| Final desktop page errors | None. |

Evidence: [desktop-final-results.json](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/squoosh-iteration-11/desktop-final-results.json), [actual desktop WebP](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/squoosh-iteration-11/after-desktop-900x600-q65.webp), and [desktop zoom record](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/squoosh-iteration-11/desktop-zoom-final.json).

### True 2× text and required controls

The probe snapshots computed font sizes on every current element, including html, before changing any size. Each gets its original absolute px value times two. After format changes create new elements, original recorded inline styles are restored, the current DOM is snapshotted, and the same method is applied again. No page zoom is used. Root text grows 12→24 px, quality 16→32 px, format 14.4→28.8 px and Edit 16.8→33.6 px.

The measurement records full bounds, clipped visible bounds and 25 elementFromPoint samples inside the visible rectangle. A clipped baseline control can still score 25/25 within its remaining visible portion; its geometry shows the lost width. Inputs and selects are measured before and after scrolling into view. The format is actually tapped, focus checked, then changed. Actual downloads, menu options and Close follow.

| 2× text state | Width: full / visible width | Format: full / visible width | Download: full / visible width | View options: full / visible width |
| --- | ---: | ---: | ---: | ---: |
| Iteration 10, 390 × 844 | 262.84 / 251.84 px | 370 / 359 px | 44 / 23 px | 44 / 10 px |
| Iteration 11, 390 × 844 | 336 / 336 px | 336 / 336 px | 44 / 44 px | 44 / 44 px |
| Iteration 11, 320 × 568 | 266 / 266 px | 266 / 266 px | 44 / 44 px | 44 / 44 px |
| Iteration 11, 390 × 480 | 280.31 / 280.31 px | 350 / 350 px | 44 / 44 px | 44 / 44 px |

Every candidate control and open menu action reached 25/25 hit samples at its operated position. Format taps focused the select in all three mobile cases. Both downloads completed; Close returned to upload. Raw records retain 0.14–0.31 px edge differences in three dimension-input heights, within the helper's 0.5 px geometry tolerance. Text and actual operation stayed visible and usable.

- [Complete control matrix](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/squoosh-iteration-11/required-control-matrix.json)
- [390 × 844](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/squoosh-iteration-11/after-390x844-results.json)
- [320 × 568](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/squoosh-iteration-11/after-320x568-results.json)
- [390 × 480](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/squoosh-iteration-11/after-390x480-results.json)

### Matched evidence

| View | Frozen iteration 10 | Candidate iteration 11 |
| --- | --- | --- |
| 390 × 844, 2× opening state | [Before](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/squoosh-iteration-11/before-390x844-2x-start.png) | [After](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/squoosh-iteration-11/after-390x844-2x-start.png) |
| Same viewport, open menu | [Before](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/squoosh-iteration-11/before-390x844-2x-menu.png) | [After](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/squoosh-iteration-11/after-390x844-2x-menu.png) |
| Same viewport, Light | [Before](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/squoosh-iteration-11/before-390x844-2x-light.png) | [After](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/squoosh-iteration-11/after-390x844-2x-light.png) |
| Candidate Edit continuity | [Before collapse](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/squoosh-iteration-11/after-desktop-continuity-before.jpg) | [After reopen](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/squoosh-iteration-11/after-desktop-continuity-after.jpg) |

The matched mobile run uses the same graphic, settings, viewport, font method and sequence. [matched-mobile.py](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/squoosh-iteration-11/matched-mobile.py) retains the replay.

## Preserved failures

The short-window prototype had a geometrically complete format select with **5/25 reachable samples** beneath the enlarged sticky title. Its [screenshot](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/squoosh-iteration-11/prototypes/short-sticky-header/after-390x480-2x-format.png), [results](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/squoosh-iteration-11/prototypes/short-sticky-header/after-390x480-results.json) and CSS are retained. Final short-window operation reached 25/25 and changed format.

The desktop prototype's 84 × 39 px zoom had 71 px scrollHeight against 37 px clientHeight. Its [screenshot](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/squoosh-iteration-11/prototypes/desktop-text/desktop-small-image-2x.jpg) and [final screenshot](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/squoosh-iteration-11/after-desktop-small-image-2x.jpg) show the correction.

[provenance.json](provenance.json) records incorrect probe assumptions about the PNG accessible label and the short layout's active select, the observed service-worker update toast during development, and the corrected fresh-context replays. A delivery-worker logger collision occurred after product verification and server-log handoff; it is retained separately.

## Build and serve

From the repository root:

    python3 docs/studies/squoosh/v08/iteration-11/prepare-candidate.py
    python3 docs/studies/squoosh/v08/iteration-11/serve.py evidence/v08/squoosh-iteration-11/runtime/build --port 5944

The helper copies the frozen base at .artifacts/v08/squoosh-iteration-10-after into a fresh runtime and applies the six overlays. Use --base PATH for another copy of that checkout, and --runtime PATH for a fresh destination. Existing base dependencies are symlinked; otherwise npm ci runs. The active preview already has a built runtime.

[build.txt](build.txt) records the final successful npm run build. Both helper and server passed Python compilation. Ongoing requests go to ignored runtime/server-live.log; the completed [server.log](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/squoosh-iteration-11/server.log) is retained.

## Status

**Ready for a fresh independent review.** This is feedback-informed refinement. The iteration 10 verdict stays frozen at **94/100**; this implementation round assigns no new score. [verification.json](verification.json) indexes the operated scope and [provenance.json](provenance.json) records its origin and limits.
