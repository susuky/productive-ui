# Squoosh v07: make Fit work for the photograph, too

[Incremental patch](refinement.patch) · [Browser results](results.json) · [Repeatable replay](verify.mjs) · [Build information](build-info.json) · [Attribution](ATTRIBUTION.txt)

This refinement fixes a reproduced large-photo fitting defect and improves the existing phone controls. It continues the [v06 Squoosh study](../README.md), starting from its already-refined application. The original v06 source, patch and evidence remain unchanged.

## The brief and the actual finding

The review asked for a useful Fit hit area and clear completion feedback inside the existing zoom toolbar, a smaller comparison handle on phones, and a genuine photographic demonstration alongside the technical specimen. Squoosh's identity, interaction model, settings, synchronized previews and codecs remain in place.

The upstream **Large photo** demo exposed a functional failure that the smaller technical specimen had not exercised. After clicking Fit in v06, the photograph was entirely outside both phone viewports. At 390 × 844 its left edge was −1,186.43 px; at 320 × 568 it was −1,320.23 px. The new captures preserve these failures. The same one-click task in v07 puts the photograph 12 px from the left edge and frames the whole image clear of the controls and results panels.

`PinchZoom.setTransform` previously applied a scale matrix to a position that already included the flex-centered layout offset. Its bounds check consequently clamped the large image into the wrong position. The correction derives the child's layout origin from the current rendered rectangle and translation, then computes the intended translated/scaled rectangle from that origin. The existing bounds constraints remain active.

## The changes

Eight application source files change in the v07 incremental patch:

- `Output/index.tsx`: inline **Fit → Fitted** feedback for 1.6 seconds, plus a live status announcement. Manual zoom or pan clears the acknowledgment. The action retains its stable accessible name, **Fit image**.
- `Output/style.css`: a 56 × 44 px phone Fit button, 14.4 px label and at least 44 px phone zoom controls. Reduced outer padding and gaps preserve the existing toolbar's total vertical footprint and two-row arrangement.
- `Output/custom-els/TwoUp/styles.css`: a 36 px visible phone thumb instead of 62 px, a 2 px comparison line instead of 9 px, and a 44 px invisible drag strip instead of 30 px. Desktop geometry stays unchanged.
- `Output/custom-els/PinchZoom/index.ts`: the corrected transformed bounds calculation described above.

- `src/static-build/pages/index/index.tsx`: explicit UTF-8 and a viewport that permits browser zoom.
- `custom-els/MultiPanel/index.ts`: expanded state belongs to the native toggle; collapsed settings become inert, and heading-key navigation follows the actual button.
- `Results/index.tsx` and `Results/style.css`: a native mobile settings disclosure, a visible focus outline and a separate Download action.

Independent review reproduced ordinary-host character corruption and hidden keyboard stops before these changes. Fresh-context retests verified the savings arrow, Enter/Space expansion, visible Resize and quality controls, separate downloads and desktop-to-phone continuity. [Independent findings and repair retests](../../../reviews/v07/products-review.md).

Feedback uses Squoosh's existing blue. No additional toolbar row, instruction panel or competing visual identity is introduced.

## Same photograph, same visible action

| Viewport | v06 Fit result | v07 Fit result | Fitted photo dimensions |
|---|---|---|---|
| 1440 × 900 | Fully visible | Fully visible; same framing | 816 × 546.25 px |
| 390 × 844 | Entire image left of viewport | Fully visible, left edge 12 px | 366 × 245.01 px |
| 320 × 568 | Entire image above/left of viewport | Fully visible, left edge 12 px | 296 × 198.15 px |

| Measurement | v06 | v07 |
|---|---:|---:|
| Phone Fit hit area | 33 × 39 px | 56 × 44 px |
| Phone visible comparison thumb | 62 × 62 px | 36 × 36 px |
| Phone comparison drag strip | 30 px high | 44 px high |
| Desktop / phone toolbar rows | 1 / 2 | 1 / 2 |
| Phone toolbar outer height | 102 px | 102 px |
| Horizontal page overflow after Fit | 0 px | 0 px |

The technical specimen retains its previous Fit framing at all three sizes: 816 × 587.52 px on desktop, 366 × 263.52 px on the phone, and 296 × 213.12 px on the short phone. The measurements come from actual rendered canvas and control rectangles in [results.json](results.json).

### Photographic captures

| Device | v06 before | v07 current |
|---|---|---|
| Desktop | [Before](before-photo-desktop-fit.jpg) | [Current](refined-photo-desktop-fit.jpg) |
| Phone | [Before: photo offscreen](before-photo-phone-fit.jpg) | [Current](refined-photo-phone-fit.jpg) |
| Short phone | [Before: photo offscreen](before-photo-short-fit.jpg) | [Current](refined-photo-short-fit.jpg) |

![Current Squoosh photograph at 1440 × 900](refined-photo-desktop-fit.jpg)

| Phone, 390 × 844 | Short phone, 320 × 568 |
|---|---|
| ![Current phone photograph](refined-photo-phone-fit.jpg) | ![Current short phone photograph](refined-photo-short-fit.jpg) |

### Comparable technical captures

[Desktop before](before-specimen-desktop-fit.png) · [Desktop current](refined-specimen-desktop-fit.png) · [Phone before](before-specimen-phone-fit.png) · [Phone current](refined-specimen-phone-fit.png) · [Short before](before-specimen-short-fit.png) · [Short current](refined-specimen-short-fit.png)

Additional real states include [phone Fit after settings](refined-photo-phone-settings-fit.jpg), [short-phone Fit after settings](refined-photo-short-settings-fit.jpg), [keyboard divider focus](refined-photo-desktop-keyboard.jpg), and [rotated portrait](refined-photo-phone-portrait.jpg). The `*-initial` files preserve opening states as well.

## Browser replay and actual downloads

The final replay passed all **12 application / fixture / viewport cases**: v06 and v07, the technical specimen and included photograph, at 1440 × 900, 390 × 844, and 320 × 568. The two known v06 phone-photo failures are explicitly reproduced and recorded as expected baseline behavior. All six v07 cases frame the complete image without overlapping the toolbar, back action or result panels.

The v07 replay exercises keyboard activation of Fit; inline feedback; button zoom; actual mouse or touch image pan; deterministic refitting; numeric 40% zoom; 50% comparison ratio through viewport resize; focused slider arrows, Shift+Arrow, Home, End and the existing 2 shortcut; actual mouse/touch divider dragging; native settings disclosure with Enter/Space, collapsed focus exclusion, expanded phone settings followed by Fit; codec selection; actual downloads; rotation; and portrait Fit. All tested cases report zero browser page errors. Screenshots and measurements come from the compiled application.

| Fixture | Codec | v06 bytes | v07 bytes | Direct byte comparison, all three viewports |
|---|---|---:|---:|---|
| Technical specimen | MozJPEG | 49,236 | 49,236 | Identical |
| Technical specimen | WebP | 40,144 | 40,144 | Identical |
| Included photograph | MozJPEG | 862,478 | 862,478 | Identical |
| Included photograph | WebP | 704,468 | 704,468 | Identical |

The verifier reads actual Playwright download files and uses `Buffer.equals` for all twelve before/current comparisons. A separate ordinary static-server replay, with `crossOriginIsolated === false`, also fits the photo and downloads byte-identical MozJPEG and WebP outputs. See `headerlessHosting` in the result file.

Two replay-development issues were corrected before this successful run: the desktop pan pointer initially targeted below the viewport, and the settings assertion initially sampled during the existing 300 ms closing animation. The verifier now targets the rendered image and waits for that transition to finish. [The intermediate timing result](replay-timing-before-correction.json) is retained; these changes affected the verifier, not the application.

## Exact patch relationship and reproduction

The upstream base is GoogleChromeLabs/Squoosh revision `e8d35e0fb66eb16eff6fe8fc773eabcbb7128de3`. Apply the existing [v06 patch](../refinement.patch) first, then this directory's [v07 incremental patch](refinement.patch). The v07 patch was dry-run successfully against copies of all eight v06-refined source files.

### Reproduce from a clean checkout

From a clean Productive UI checkout, the commands below create both required builds. The first build applies only the v06 patch and becomes the compiled baseline; the second adds this v07 patch. Node.js, npm and Git are required.

```sh
npm install --ignore-scripts --package-lock=false
npx playwright install chromium
mkdir -p .artifacts/world-class-v07
git clone https://github.com/GoogleChromeLabs/squoosh.git .artifacts/world-class-v07/squoosh
git -C .artifacts/world-class-v07/squoosh checkout --detach e8d35e0fb66eb16eff6fe8fc773eabcbb7128de3
(cd .artifacts/world-class-v07/squoosh && npm ci --ignore-scripts --no-audit --no-fund)
git -C .artifacts/world-class-v07/squoosh apply "$PWD/docs/studies/squoosh/refinement.patch"
(cd .artifacts/world-class-v07/squoosh && npm run build)
mkdir -p .artifacts/world-class-v07/before-v06
cp -a .artifacts/world-class-v07/squoosh/build/. .artifacts/world-class-v07/before-v06/
git -C .artifacts/world-class-v07/squoosh apply "$PWD/docs/studies/squoosh/v07/refinement.patch"
(cd .artifacts/world-class-v07/squoosh && npm run build)
BROWSER_CHANNEL=chromium node docs/studies/squoosh/v07/verify.mjs
```

The verifier opens the compiled baseline at .artifacts/world-class-v07/before-v06 and the current build at .artifacts/world-class-v07/squoosh/build. It allocates preview ports, blocks external page requests during the test, uses the repository's original specimen.png, and closes its browsers and servers. New captures and observations are written to this v07 study directory.

BROWSER_CHANNEL=chromium uses the browser installed by the command above. An installed Chrome can be selected with BROWSER_CHANNEL=chrome, the default; BROWSER_EXECUTABLE can select another installed binary. The exact incremental patch has also passed an apply check against the recorded v06 source.

## Photo source and licensing

The photo is Squoosh's unmodified included `src/shared/prerendered-app/Intro/imgs/demos/demo-large-photo.jpg`, 3872 × 2592 pixels and 2,790,013 bytes. The replay opens it through the application's original **Large photo** button. [Exact upstream asset source](https://github.com/GoogleChromeLabs/squoosh/blob/e8d35e0fb66eb16eff6fe8fc773eabcbb7128de3/src/shared/prerendered-app/Intro/imgs/demos/demo-large-photo.jpg).

Upstream attribution and Apache-2.0 text are preserved in [ATTRIBUTION.txt](ATTRIBUTION.txt) and [UPSTREAM-LICENSE.txt](UPSTREAM-LICENSE.txt). The six codec license notices supplied in the source are preserved verbatim as plain-text files under `licenses/`. Modified source files carry change notices. The isolated compiled artifact includes these same attribution and license files.

## Complete app hosting

The compiled application plus the preserved notices is **26,107,031 bytes in 87 files**, approximately 24.9 MiB. Its largest asset is about 2.9 MB. This is practical as a Pages deployment artifact; GitHub's [published-site limit is 1 GB](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits). The complete build remains in `.artifacts/world-class-v07/squoosh/build`; it has not been copied into `docs`.

The current upstream build emits root-relative `/c/` asset URLs. Hosting at a project-site subdirectory therefore requires a base-path-aware build or a dedicated origin root. The headerless replay already confirms the actual photo and two tested codecs work on an ordinary static server. Publishing workflows and existing servers were left unchanged.

## Runtime and time record

This is an unpaired implementation refinement. The parent evaluation is separate. The actual brief, task identity, runtime and elapsed time are recorded in [provenance.json](provenance.json).

- First source inspection: **2026-12-04 05:04:15 UTC**.
- Final application replay: **2026-12-04 05:50:52.970–05:52:33.236 UTC**, **100.266 seconds**.
- Initial author inspection and first replay: **1,155.629 seconds**; the independent review and parent repairs continued through the final replay above.
- Runtime: Node **v24.15.0**, Playwright **1.65.2**, Chrome **152.0.7977.82**, Linux.
- Latest production compilation completed successfully in **6.9 seconds**.

### Portable-browser replay

The clean-checkout recipe selects Playwright Chromium. An additional actual run used that same browser-selection path and passed all 12 cases plus the ordinary-host photo/download check in 77.717 seconds. Its runtime and timing are in [results.json](results.json); the earlier Chrome152 run remains in [chrome-152-results.json](chrome-152-results.json). The application source and expected codec values are unchanged between these replays.
