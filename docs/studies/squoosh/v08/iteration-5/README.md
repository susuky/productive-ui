# Squoosh iteration 5 — reachable short-height settings

[Source change](source.patch) · [Actual replay](verification.json) · [Reproduce](verify.py) · [Prior independent observation](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/polish-cold-8/criterion-ledger.md)

A fresh reviewer operated iteration 4 at 390 × 400 and found Width and Height below the visible settings area. Keyboard focus could reach Height while the output row covered it. This iteration repairs that exact layout state.

At phone widths and window heights of at most 480 px, the preview's minimum height follows the available height. The settings panel gains a useful scrolling region above both existing output rows. When settings collapse, the preview expands. Ordinary-height windows use the preceding layout.

| Same Large photo and active Resize | Iteration 4 | Iteration 5 |
|---|---:|---:|
| Settings viewport, 390 × 400 | 18 px | 98 px |
| Settings viewport, 320 × 360 | 0 px | 98 px |
| Reachable Width and Height, each short size | 0/2 | 2/2 |
| Unobscured Width and Height through actual Tab, each short size | 0/2 | 2/2 |
| Preview geometry at 390 × 640 and 320 × 568 | Recorded baseline | Exact same rectangles |

| Before · 390 × 400 | After · 390 × 400 |
|---|---|
| ![Height obscured by the output row](https://raw.githubusercontent.com/susuky/productive-ui/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/squoosh/v08/iteration-5/before-390x400-fields.jpg) | ![Height available above the output row](https://raw.githubusercontent.com/susuky/productive-ui/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/squoosh/v08/iteration-5/after-390x400-fields.jpg) |

## Actual completion

The final replay passes 14 grouped checks. Pointer editing, real Tab navigation, closing and reopening Edit, manual 100% zoom/pan through both short viewports, explicit Fit and desktop return complete without a page error.

Two actual downloads are decoded: **1280 × 857, 130,882 bytes** at 390 × 400, and **960 × 643, 80,922 bytes** at 320 × 360. [Downloaded files and exact states](verification.json) retain their filenames and values.

The same scripts compare the preserved iteration-4 build with the current iteration-5 build. The ordinary-height initial and Edit preview rectangles are unchanged. The 320 × 360 preview gives up height while editing so the form stays usable; Fit automatically uses that smaller area, while deliberate manual zoom/pan remains exact.

## Provenance and replay

This is a feedback-informed direct refinement by the root agent, with existing product context. It reads the shipping core, frontend engineering and refinement instructions before changing one CSS file. [Registration](registration.json) records the scope and actual build result. [Probe notes](probe-notes.md) preserve the styled-toggle setup correction, the simplified short-height rule and the desktop observer correction.

The first complete replay already downloaded both resized files and preserved the manual transform; its final desktop observer used a phone-only selector. Its original [partial result](first-replay.json) and [script](first-replay.py) remain alongside the corrected completed replay.

With Python Playwright and Pillow installed, run `python3 docs/studies/squoosh/v08/iteration-5/verify.py` from the repository root. It starts and closes a bounded server for `.artifacts/v08/squoosh-iteration-5-before/build`; the current Squoosh build is served at localhost:5914. Both builds descend from the upstream revision and attribution recorded in [iteration 4](../iteration-4/README.md).

The independent iteration-4 score stays attached to that inspected build. This repair does not rewrite it.

[Original captures and downloads](https://github.com/susuky/productive-ui/tree/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/squoosh/v08/iteration-5) follow the paths recorded in this replay.
