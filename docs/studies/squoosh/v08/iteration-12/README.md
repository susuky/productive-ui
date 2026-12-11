# Squoosh iteration 12 — a transparent-image default

[繁體中文](README.zh-TW.md)

**Candidate:** http://127.0.0.1:5954/  
**Frozen iteration 11:** http://127.0.0.1:5944/

This round changes one TypeScript file. Fresh transparent inputs use **lossless WebP**; opaque inputs retain **MozJPEG**. The decision reads actual decoded alpha values. An explicit codec/quality choice, copied settings or saved preference takes precedence.

## Actual output

The original 960×640 RGBA calibration PNG is **19,763 bytes**. Iteration 11 initially selected MozJPEG, displayed a 59.8 kB result and painted transparent regions black.

| Task | Result |
|---|---|
| Fresh transparent PNG, default settings | **7,544-byte WebP**, decoded 960×640 RGBA. |
| Transparency | Alpha spans 0–255 and the complete alpha plane equals the original. |
| Same input at 390×640, actual doubled text | Actual download remains 7,544 bytes, 960×640 RGBA, with the same alpha plane. |
| Active format field at doubled text | 336 px wide, fully in the viewport, actual click focuses the field. |
| Fresh opaque JPEG | MozJPEG remains selected; actual download decodes as 960×640 RGB JPEG, 82,790 bytes. |
| Explicit saved MozJPEG preference, reopen transparent input | MozJPEG remains selected. |

The input-aware default chooses lossless WebP to retain fine graphic detail as well as alpha. The user can continue to select any codec or quality. Copy/import Undo restores the previous automatic-selection state along with the prior settings.

- [Before](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/squoosh-iteration-12/before-squoosh-own-image.png) · [After](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/squoosh-iteration-12/after-transparent-default-desktop.png)
- [Actual default WebP](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/squoosh-iteration-12/after-transparent-default.webp)
- [Actual ordinary JPEG](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/squoosh-iteration-12/after-ordinary-jpeg.jpg)
- [Decoded output results](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/squoosh-iteration-12/decoded-results.json)
- [Doubled-text active controls](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/squoosh-iteration-12/after-transparent-active-390-2x.png)

## Exact change

[source.patch](source.patch) changes `src/client/lazy-app/Compress/index.tsx`. Full before/after source is retained in [source-before/](source-before/) and [source/](source/). The six iteration 11 CSS overlays remain intact.

A right-side automatic default remains active until a user explicitly chooses settings. On successful decode, the first alpha value below 255 selects lossless WebP; otherwise it selects MozJPEG. The same encoder object is applied to the running encode job and visible settings. Saved preferences and explicit choices keep their existing behavior.

## Build and run

From the repository root:

```sh
python3 docs/studies/squoosh/v08/iteration-12/prepare-candidate.py
python3 docs/studies/squoosh/v08/iteration-12/serve.py \
  evidence/v08/squoosh-iteration-12/runtime/build --port 5954
```

The helper copies the frozen base, applies iteration 11 CSS and the iteration 12 TypeScript overlay, then builds. Use `--base PATH` and a fresh `--runtime PATH` when needed. Runtime files are excluded from publication.

The [upstream reproduction package](../../reproduce-12/README.md) contains the cumulative 26-file patch. A fresh checkout of the pinned upstream revision accepted it and built successfully. Existing installed dependencies were reused; package manifests and lockfiles are unchanged.

[verification.json](verification.json), [provenance.json](provenance.json) and [freeze.json](freeze.json) record the operated scope and source. This repair assigns no new score. The frozen review and iteration 11 remain unchanged.
