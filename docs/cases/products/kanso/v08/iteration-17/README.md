# Kanso iteration 17 — readable sticky notes

This round repairs the two findings from the frozen [operated review](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/daily-and-mature-cold-17/first-verdict.md). The working source changes are limited to `src/components/CanvasEditor.tsx` and `src/components/canvas-focus.css`. The existing dirty working tree was retained.

## Result

| Observed problem | Change | Actual result |
|---|---|---|
| Default sticky text inherited its gold border colour. | Give new app stickies an explicit text colour; upgrade the exact legacy default style. | Light-theme contrast changes from **2.07:1 to 8.04:1**. |
| The native Enter/Ctrl hint paints over an annotation with doubled interface text. | Hide the hint in research mode; phones use existing tool labels. Desktop drawing mode keeps contextual native help. | No painted hint box at 390×640, 320×568 or 390×420 with independently doubled computed text. |

New app stickies carry `customData.kansoSticky: true`. A legacy text repair requires the original pale/gold or dark/gold container palette, original fill/border/roundness/opacity, original font/alignment, and text still matching the border colour. Changed text colours, backgrounds, fonts and shape styles remain authored. The repair changes no geometry, element IDs, text, bindings or camera settings.

## Operated preservation evidence

The matched private workspaces contain the original research note, the 18-element research board and three authored-style controls, giving 24 elements. The controls use a different text colour, background and font. Their styles were seeded as existing authored content. New stickies were then created and edited through the actual UI.

The actual before/after native downloads differ in one user-visible field: the original default label changes from `#d4a62a` to `#5c4813`. Original text, geometry, links, binding structure and the three manual-style controls are retained. The 656-character synthesis note retains its English decision log and five-minute sampling plan.

A new two-line sticky was saved and reopened; the native scene then contained 26 elements. The regression also creates a new default sticky through the UI, exports it, uses native Undo, and confirms restoration. Reload preserves the exact saved camera, including **110%** zoom. Matched viewport changes retain identical before/after camera records.

- [Native element comparison](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/kanso-iteration-17/matched-native-elements.json)
- [Operated results](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/kanso-iteration-17/verification-results.json)
- [Regression results](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/kanso-iteration-17/regression/results.json)
- [Actual reloaded native board](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/kanso-iteration-17/after-new-sticky-reloaded.excalidraw)
- [Hint geometry and cameras](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/kanso-iteration-17/hint-and-camera-results.json)

## Matched views

| State | Before | After |
|---|---|---|
| Desktop, original and authored styles | [Before](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/kanso-iteration-17/before-desktop.png) | [After](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/kanso-iteration-17/after-desktop.png) |
| 390×640, doubled text, menu open | [Before](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/kanso-iteration-17/before-390-menu-2x.png) | [After](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/kanso-iteration-17/after-390-menu-2x.png) |
| 320×568, doubled text | [Before](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/kanso-iteration-17/before-320x568-2x.png) | [After](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/kanso-iteration-17/after-320x568-2x.png) |
| 390×420, doubled text | [Before](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/kanso-iteration-17/before-390x420-2x.png) | [After](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/kanso-iteration-17/after-390x420-2x.png) |

Every current element's computed font and line height was recorded before any size changed. Each received twice its own original computed value after responsive redraw settled.

## Source, build and replay

[implementation.patch](implementation.patch) is the precise change from the existing working tree. [source-before/](source-before/) and [source-after/](source-after/) retain the two complete files. The build passed:

```sh
cd /home/nvidia/ping/kanso
npm run build -- --outDir /tmp/kanso-v08/dist-iteration17-final
```

The [neutral fixture instructions](fixture-setup.md) provide fresh private reviewer setup. The matched repair uses [fixture-server.mjs](fixture-server.mjs) with two private copies of the review workspace and the [authored control scene](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/kanso-iteration-17/fixture-scene.json). Private runtime data and browser state are excluded from publication.

[verify.py](verify.py) is a browser regression against those two private fixtures:

```sh
/home/nvidia/miniforge3/bin/python docs/cases/products/kanso/v08/iteration-17/verify.py \
  --before http://127.0.0.1:42907 --after http://127.0.0.1:53417 \
  --camera evidence/v08/kanso-iteration-17/before-camera.json \
  --output evidence/v08/kanso-iteration-17/replay
```

The first regression compared native edit timestamps/nonces as if they were authored content. Its actual differences are retained in [regression-first-probe-metadata.json](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/kanso-iteration-17/regression-first-probe-metadata.json). The final test compares user-visible fields, native structure and the camera; it passed.

## Delivery

The verified frontend is frozen at `/tmp/kanso-v08/dist-iteration17-final`. [freeze.json](freeze.json) records the exact source scope. [deployment.json](deployment.json) records the normal 4310 deployment while retaining the same running container, environment and data mount. Atlas 3001 remains unchanged.

This repair assigns no new product score. It is ready for a fresh independent review.
