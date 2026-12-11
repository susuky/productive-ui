# Task — Squoosh iteration 8

## Goal

Repair the concrete Squoosh findings from the frozen mature-final-cold-11 review: copy-settings feedback overlaps Fit, phone targets are small, and the expanded Resize editor closes when switching between desktop and phone widths.

## Acceptance

1. Copy feedback leaves Fit and both real download controls usable and retains Undo.
2. Phone quality numeric and native range inputs have at least 44 px height without adding a permanent row or shrinking the actual inspection image.
3. Preserve Edit disclosure, active mobile panel, aspect preference and dimensions across width changes. Respect an explicitly closed panel.
4. Preserve manual zoom/pan until explicit Fit.
5. Verify real encodes, downloads and dimensions, plus first-use/offline behavior in isolated service-worker-enabled contexts.
6. Freeze iteration 7 before and iteration 8 after; keep earlier review scores intact.

## Scope

Six handwritten source files change in the Squoosh working artifact: Compress, Options, Options styles, shared Range styles, the custom range-input styles and Resize options.

The base build is frozen before editing. Matched captures use the same photo, WebP quality 60, Resize 1280 × 857 and the same five viewports. Additional transition captures use unlocked 960 × 600 dimensions.

## Delivery

[README](README.md), [source patch](source.patch), [validation report](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/squoosh-iteration-8/review.md), [provenance](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/squoosh-iteration-8/provenance.json), and [serving helper](serve.py).

The implementation and validation use one owned remote worker. Private baseline and candidate HTTP servers run as threads inside it. The existing shared server is left to the parent task for persistent deployment. No Git staging or commit is performed.
