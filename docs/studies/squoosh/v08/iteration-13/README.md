# Squoosh 13 — keep the active edit and a usable short-screen preview
The active source, compression settings and resize operation now survive reloading /editor, including offline reload. The short phone layout keeps a112px preview above its scrolling parameter pane, and the precision zoom value stays on one line.

## Matched before and after
The same RGBA image, enabled360×240 resize,390×420 viewport and original review's2× text method were used.

| Observed property | Iteration12 | Iteration13 |
|---|---:|---:|
| Image stage height |74px|112px|
| Fit result |8%|14%|
| Document width |390px|390px|
| Both download controls |visible|visible|
| Reload existing editor |returns chooser|restores active image and resize|

![Before at twice the text size](phone-before.png)
![After at twice the text size](phone-after.png)

The sample snapshots all visible computed fonts and numeric line heights before mutating any element, including the HTML root. Earlier body-only exploratory runs remain separately named.

## Actual operations
- Downloaded the resized image before and after reload: both360×240, all decoded RGBA pixels identical.
- Used the enlarged Width field and downloaded a300×200 image.
- Reloaded offline and downloaded the same300×200 result.
- At320px and2× text, committed100% using the visible zoom field; its unit remained beside the value.
- Changed an opaque JPEG to quality68, downloaded, reloaded and downloaded again:960×640 RGB and identical output bytes.
- Aborted the real IndexedDB write transaction. The failure appeared in the existing snackbar, the current image still downloaded, and a later successful quality66 edit survived reload.
- Built the candidate and reconstructed the cumulative28-file change from the pinned official upstream in a separate clean Git worktree; both builds exited0.

## Implementation
Six source files changed relative to iteration12. The existing IndexedDB utility stores the active file and editor settings; source decoding preserves restored resize values. /editor serves the application document online and through the existing service worker. No dependency or second persistence store was added.

[Source patch](source.patch) · [Verification](verification.json) · [Provenance](provenance.json) · [Fresh upstream rebuild](../../reproduce-13/README.md) · [Raw evidence](https://github.com/susuky/productive-ui/tree/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/squoosh-iteration-13)

This repair has no assigned score. Previous independent verdicts and failed probes remain unchanged.
