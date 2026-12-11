# Squoosh — iteration 8

[Task](TASK.md) · [Complete upstream patch](upstream-to-iteration-8.patch) · [Iteration 7 → 8 patch](source.patch) · [Validation report](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/squoosh-iteration-8/review.md) · [Matched comparisons](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/squoosh-iteration-8/comparison.json)

Iteration 8 repairs three operated findings: copy feedback covering essential controls, small phone quality targets, and Resize closing or relocking after a desktop/phone transition.

## Result

All **59 behavior checks pass**, with **zero browser page errors**, **17 matched before/after pairs**, and six actual downloaded files. The production build and source-patch dry run both exit 0.

| Behavior | Iteration 7 | Iteration 8 |
| --- | --- | --- |
| Copy feedback on desktop | Covers part of Fit | Clears Fit and both downloads |
| Copy feedback on phones | Covers one or both downloads | Clears Fit and both downloads |
| Phone quality slider target | 18 px high | 44 px high |
| Quality number at 390 × 640 / 320 × 568 | 54 × 24 px | 54 × 44 px |
| Short-phone quality number | 54 × 44 px | 54 × 44 px |
| Phone copy/save/import targets | 36 × 44 px | 44 × 44 px |
| Resize after crossing 600 px | Edit collapses; aspect preference returns to checked | Edit, selected panel and aspect preference survive |

The image workspace keeps its previous size. At WebP quality 60 and Resize 1280 × 857, the actual fitted photo dimensions are unchanged:

| Viewport | Before and after photo |
| --- | --- |
| 1440 × 900 | 816.0 × 546.2 px |
| 390 × 640 | 227.1 × 152.0 px |
| 320 × 568 | 203.2 × 136.0 px |
| 390 × 400 | 262.9 × 176.0 px |
| 320 × 360 | 203.2 × 136.0 px |

## Changes

Copy feedback uses the existing corner placement, with **Settings copied**, Undo and Dismiss. On phones it sits below the zoom row in the preview for up to five seconds. Fit and both output downloads remain operable during that feedback; Undo restores the previous left output.

Phone quality controls share one 44 px row. Both the native slider input and numeric input have 44 px height. The visual track stays thin and its thumb grows to 16 px. Copy, save and import buttons use 44 px squares; resize fields, selects and option labels retain usable phone targets within their existing rows.

Edit disclosure and aspect-ratio preference live with the compression session, so rebuilding the desktop or phone containers preserves them. The selected mobile panel reopens when returning to it; an explicitly closed mobile panel stays closed. Width, height and the unlocked aspect setting also survive disabling and re-enabling Resize.

## Verification

The app was operated in fresh service-worker-enabled browser contexts with real COOP/COEP headers. Checks include:

- Resize, quality and copy feedback at all five viewports, with no horizontal overflow.
- Fit clicked while the real copy notification is visible, followed by real Undo.
- A slider click near the top of the new 44 px target and a keyboard quality increment, each causing a new encode.
- Quality 0 and 60 image inspection with settings open.
- Unlocked 960 × 600 dimensions retained through desktop, portrait phone and short-phone transitions.
- Deliberate 100% zoom and pan preserved exactly through five viewport changes; keyboard Fit restores automatic fitting.
- Width → Height keyboard order and all three utility buttons fitting inside 320 px.
- A second, portrait sample; first-install offline readiness; offline reload, file import, resize, encode and download.

| Download | Format | Dimensions | Bytes |
| --- | --- | --- | --- |
| Unlocked photo | WebP | 960 × 600 | 58,694 |
| Photo comparison | JPEG | 960 × 600 | 75,846 |
| Photo comparison | AVIF | 960 × 600 | 44,409 |
| Original device screen | PNG | 706 × 1442 | 1,622,142 |
| Resized screen, online | WebP | 320 × 654 | 34,762 |
| Resized screen, offline | WebP | 320 × 654 | 34,762 |

Every output was downloaded through the app and decoded with Pillow. The encoding comparison uses each selected encoder's settings; the table records outputs rather than a matched-quality ranking.

[Structured checks](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/squoosh-iteration-8/validation.json), [measurements](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/squoosh-iteration-8/measurements.json), [raw actions](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/squoosh-iteration-8/events.jsonl), screenshots, traces and real downloads are retained in the review directory. Earlier independent review scores remain unchanged.

## Build and serve

The editable source is `.artifacts/v08/squoosh-options/`. Frozen iteration 7 source/build are under `.artifacts/v08/squoosh-iteration-8-before/`; frozen iteration 8 source/build are under `.artifacts/v08/squoosh-iteration-8-after/`.

```sh
npm --prefix /home/nvidia/ping/productive-ui/.artifacts/v08/squoosh-options run build
/home/nvidia/miniforge3/bin/python /home/nvidia/ping/productive-ui/docs/studies/squoosh/v08/iteration-8/serve.py /home/nvidia/ping/productive-ui/.artifacts/v08/squoosh-iteration-8-after/build --port 5914
```

[serve.py](serve.py) adds the required isolation headers. [build.txt](build.txt) and [patch-check.txt](patch-check.txt) retain the command results. The implementation changes six handwritten source files; [source-before](source-before/) and [source-after](source-after/) retain their exact text.


## Reproduce from pinned upstream

The [complete patch](upstream-to-iteration-8.patch) applies all delivered source changes directly to upstream revision e8d35e0fb66eb16eff6fe8fc773eabcbb7128de3. A clean archive was fetched from GoogleChromeLabs and all 26 changed files passed the patch dry run. The upstream package.json and package-lock.json are unchanged. Build-generated CSS declarations are recreated by the existing build and are excluded from this source patch.

Replace /absolute/path/productive-ui with your checkout location:

~~~sh
git clone https://github.com/GoogleChromeLabs/squoosh.git squoosh
git -C squoosh checkout e8d35e0fb66eb16eff6fe8fc773eabcbb7128de3
git -C squoosh apply /absolute/path/productive-ui/docs/studies/squoosh/v08/iteration-8/upstream-to-iteration-8.patch
npm --prefix squoosh ci
npm --prefix squoosh run build
python3 /absolute/path/productive-ui/docs/studies/squoosh/v08/iteration-8/serve.py squoosh/build --port 5914
~~~

Open http://127.0.0.1:5914/. The source patch reconstructs the candidate from the pinned upstream; the operated build, downloads and measurements above belong to the frozen candidate. [Clean-source patch result](upstream-patch-check.txt) · [Recorded source and scope](upstream-replay.json).
