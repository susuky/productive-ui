# Squoosh — iteration 7

A feedback-informed repair of the two remaining Squoosh findings in [cold review 10](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/polish-cold-10/review.md): useful image inspection while short-window settings are open, and unobstructed sample choices during the real first-install offline notification.

## Result

The 390 × 400 view now shows a **262.9 × 176.0 px image** with Resize or WebP Quality open; the 320 × 360 view shows **203.2 × 136.0 px**. Width and Height remain together as 44 px inputs, Quality remains editable with its slider and numeric field, and both output downloads remain reachable in one 50 px footer. The actual first-install notification overlaps **zero sample labels** at 1440 × 900 and 390 × 640.

The frozen cold review's 94/100 remains in its original ledger. These are measured repairs and a replay of the changed behavior.

| Viewport | Before: rendered image, px | After: rendered image, px | Preview region height, px |
| --- | --- | --- | --- |
| 1440 × 900 | 816.0 × 546.2 | 816.0 × 546.2 | 900 → 900 |
| 390 × 640 | 227.1 × 152.0 | 227.1 × 152.0 | 176 → 176 |
| 320 × 568 | 203.2 × 136.0 | 203.2 × 136.0 | 160 → 160 |
| 390 × 400 | 83.7 × 56.0 | 262.9 × 176.0 | 80 → 200 |
| 320 × 360 | 47.8 × 32.0 | 203.2 × 136.0 | 40 → 160 |

These dimensions describe the actual fitted canvas at WebP quality 60 and Resize 1280 × 857. [Measurements](measurements.json) also contain the Quality view and actual control rectangles. [Comparison manifest](comparison.json) contains all **12 matched pairs**; full raw results are in [verification.json](verification.json).

## Composition decision

We rendered two alternatives with the same image and controls at each short viewport:

- A side-by-side image/settings composition produced a 155.4 × 104.0 px image at 390 × 400 and 106.0 × 71.0 px at 320 × 360. The height field was obscured in the former and both size fields were obscured in the latter.
- A full-width image, a focused parameter region, and paired output bars produced a 262.9 × 176.0 px image and 203.2 × 136.0 px image, respectively. Both fields remained reachable.

The second option became the production implementation. [Prototype measurements](prototypes.json), [prototype script](prototype.py), and the six prototype screenshots preserve that decision. Prototype fit transforms were explicitly set for this layout comparison; the production replay uses the app's real Fit behavior.

## Changes

The short-height layout applies below 600 px wide and at most 480 px high.

1. Both output bars share the bottom 50 px row, each retaining its real byte count, format/name, disclosure, and 44 px download. The percentage saving is omitted from this short layout to prioritize actual sizes.
2. WebP's lossy Quality control is the first encoder parameter. In the short layout its label, slider, and numeric input occupy one 44 px row; the format selector occupies the existing header.
3. Width and Height appear together at the beginning of Resize. The enabled Resize toggle occupies the existing Edit header with the existing utility controls. Method, preset, aspect ratio, other resize options, palette, and encoder options remain in the same scroll region and keyboard order.
4. The same Resize form and dimension controls remain mounted in fixed DOM positions; CSS changes their visual order at the short breakpoint. Its unchecked aspect preference and entered dimensions survive transitions between compact and ordinary phone layouts.
5. The actual first-install offline notification uses the existing snackbar in a corner placement: top right on desktop and beneath the logo on mobile. The notification still announces offline readiness and has an explicit 44 px dismissal target.

### Tradeoff

At 390 × 400 and 320 × 360, the settings region is focused on one task at a time. Width/Height or Quality is immediately visible; additional parameters use the same scroll region. This exchanges simultaneous visibility of several secondary parameters for a much larger inspection image. Edit and the output disclosures continue to switch tasks; toolbar utilities retain their existing entry. At these short sizes the percentage-saving label is omitted, while both byte totals remain visible.

## Verification

The final replay passed **13 behavior checks**, **12 rendered audit states with zero findings**, and recorded **zero page errors**. The normal build and source-patch dry run both exited 0.

- Matched Resize and Quality captures at 1440 × 900, 390 × 640, 320 × 568, 390 × 400, and 320 × 360.
- The short views verify actual image dimensions, both reachable 44 px size fields, Width → Height tab order, both reachable downloads, and zero horizontal overflow.
- Keyboard quality changes trigger real encodes; quality 0 and 60 inspection captures are saved for both short viewports.
- Fresh service-worker-enabled contexts at desktop and mobile each capture the actual once-per-context first-install notification. Both have an active service-worker controller and zero overlap with all sample labels and the upload control.
- Chosen 100% manual zoom and pan preserve exact scale/x/y through 390 × 400, 320 × 360, 1440 × 900, 320 × 568, and 390 × 640.
- Unlocked aspect ratio and 960 × 600 inputs persist through compact/normal phone transitions. The downloaded image decodes at those dimensions.
- Keyboard Fit restores automatic fitting. The compact Resize header can disable and re-enable Resize, returning focus to Width.

### Actual downloads

Each file was produced through the app's download control and decoded with Pillow.

| Artifact | Format | Decoded dimensions | Bytes |
| --- | --- | --- | --- |
| [downloads/390x400-q60-photo.webp](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/squoosh/v08/iteration-7/downloads/390x400-q60-photo.webp) | WEBP | 1280 × 857 | 96,392 |
| [downloads/320x360-q60-photo.webp](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/squoosh/v08/iteration-7/downloads/320x360-q60-photo.webp) | WEBP | 1280 × 857 | 96,392 |
| [downloads/unlocked-960x600-photo.webp](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/squoosh/v08/iteration-7/downloads/unlocked-960x600-photo.webp) | WEBP | 960 × 600 | 58,694 |

## Provenance and reproduction

- Frozen baseline source/build: `.artifacts/v08/squoosh-iteration-7-before/`, copied before implementation.
- Shipping skill input: [input/productive-ui/](input/productive-ui/), 22 files.
- Core and refinement guidance were reread in this iteration; art direction, typography, frontend engineering, and the audit script had been read in the preceding iteration and were retained in this continuation. [Registration](registration.json) records the initial hypothesis and alternatives.
- Exact source changes: [source.patch](source.patch), [source-before/](source-before/), and [source-after/](source-after/).
- [verify.py](verify.py) starts one private baseline HTTP server, uses the current candidate on port 5914, closes its browser and private server, captures all states, downloads outputs, and writes [verification.json](verification.json).
- [build.txt](build.txt) and [replay.txt](replay.txt) preserve command output.
- [probe-notes.md](probe-notes.md) describes the failed prototype and first replay, retained alongside the successful results.
- [run.json](run.json) records elapsed time, actual counts, input/read provenance, and source scope.

To reproduce, apply the patch to a copy of the iteration 6 source, run `npm run build` in the Squoosh artifact, serve its build with the existing COOP/COEP headers on port 5914, and run `/home/nvidia/miniforge3/bin/python docs/studies/squoosh/v08/iteration-7/verify.py` from the Productive UI root. Keep the frozen baseline directory for the comparison server.

Elapsed wall time including prototype inspection, implementation, the failed replay, correction, and final replay: **28.0 minutes**.

## Changed source files

Eleven handwritten files and one generated CSS declaration.

- `src/client/lazy-app/Compress/Options/Range/style.css`
- `src/client/lazy-app/Compress/Options/index.tsx`
- `src/client/lazy-app/Compress/Options/style.css`
- `src/client/lazy-app/Compress/Options/style.css.d.ts`
- `src/client/lazy-app/Compress/Results/style.css`
- `src/client/lazy-app/Compress/style.css`
- `src/client/lazy-app/sw-bridge/index.ts`
- `src/features/encoders/webP/client/index.tsx`
- `src/features/processors/resize/client/index.tsx`
- `src/shared/custom-els/snack-bar/index.ts`
- `src/shared/custom-els/snack-bar/styles.css`
- `src/shared/prerendered-app/Intro/index.tsx`

[Original captures and downloads](https://github.com/susuky/productive-ui/tree/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/squoosh/v08/iteration-7) follow the paths recorded in this replay.
