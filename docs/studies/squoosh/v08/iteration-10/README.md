# Squoosh iteration 10 — current downloads and input recovery

Iteration 10 makes the downloadable file follow the current valid image and compression settings immediately. The existing photograph, comparison view, controls and manual camera remain in place while work runs. A failed image now has a local recovery action, and a successful new selection clears that error.

This is a feedback-informed implementation made **after** the independent review was frozen. The [first verdict](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/mature-and-diagram-cold-13/first-verdict.md) and [complete independent review](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/mature-and-diagram-cold-13/final-review.md) remain unchanged: their Squoosh score of **90/100** belongs to frozen iteration 9. A different fresh reviewer will judge iteration 10.

## Operated result

The original replay used port 5934 for iteration 10 and port 5924 for iteration 9.

| Real UI action | Frozen 9 evidence | Iteration 10 evidence |
|---|---|---|
| WebP, width 1280, quality 65 → 35; immediately click Download | A click completed at 131 ms downloaded the previous 102,186-byte q65 file while the field showed 35. The settled q35 file was 66,646 bytes. | Final replay clicked at 24.8 ms. The original download position already showed Updating, no href, aria-disabled=true and aria-busy=true. No download occurred. Once ready, the file was 66,646 bytes, WebP, 1280 × 857. |
| Rapid width / quality edits | The original race established that a previous file could remain available. | Width 960 → quality 70 → width 640 → quality 20 → quality 80, with a download click after every edit: zero downloads during the five pending states. Final WebP: 46,888 bytes, 640 × 428. |
| Change format | — | Switching to MozJPEG immediately removed the old WebP href. Quality 55 produced a real 27,591-byte JPEG, 640 × 428. |
| Invalid JPEG, then valid file | Blank workspace, continuing spinners and a raw decoding toast that temporarily survived recovery. | No spinner or download in the failed initial state. Choose image remains usable at 320 × 360 with 200% text. A valid selection removed the error; the input download exactly matched the selected 46,888-byte WebP, and the output was a real 39,589-byte JPEG, 640 × 428. |
| Replace an existing photo with a corrupt file | — | The valid photograph remained visible. Both camera transforms stayed at scale 1.5, x −110, y −231.57421875. Choosing the next valid image cleared the local error. |
| Keyboard download with enlarged text | — | Quality 41 at actual 200% text: Enter on the pending download produced no file; Enter after readiness downloaded a 419,382-byte JPEG, 3872 × 2592. |

The before files are preserved in the frozen review: [immediate stale q35 download](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/mature-and-diagram-cold-13/photo-immediate-after-q35.webp), [settled q65](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/mature-and-diagram-cold-13/photo-phone-1280-q65-settled.webp), and [settled q35](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/mature-and-diagram-cold-13/photo-1280-q35-settled.webp). New files include [final q65](i10-final-q65.webp), [final q35](i10-final-q35.webp), [rapid final WebP](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/squoosh/v08/iteration-10/i10-rapid-final-640-q80.webp), [changed-format JPEG](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/squoosh/v08/iteration-10/i10-format-640-q55.jpg), and [recovered output](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/squoosh/v08/iteration-10/i10-recovered-output.jpg).

![Current settings immediately show Updating in the existing result row](19-final-immediate-q35-updating.jpg)

## What changed

Five source files changed; their complete contents are retained under [source](source/), and the exact iteration-9-to-10 diff is [source.patch](source.patch).

- Each encoded file records the settings that actually produced it. Readiness compares those settings, the source file and preprocessing state with the current request. An intermediate preview no longer makes an older file downloadable.
- The download href, disabled state and existing result-row status update immediately. The debounce still avoids unnecessary work, and the old photograph stays visible while a new result is calculated.
- Results no longer wait 500 ms before becoming unavailable. The spinner's own 300 ms delay is disabled at the download control.
- Decoding failure terminates loading and uses an input-local error with Choose image. A failed replacement keeps the previous valid photograph and camera; the next selection clears the local error.
- New-source invalidation correctly clears both sides. The previous loop merged each side into the original state, discarding the first side's reset.

The encoder implementations, the Output camera component and the existing responsive layout were not changed.

## Verification

The final production build exited 0. [Patch replay](patch-replay-proof.json) applied the delivered patch script to the five frozen-9 source files and reproduced the five built source files exactly.

Real browser coverage includes 1440 × 900, 390 × 640, 320 × 568, 390 × 400 and 320 × 360; Fit, settings, keyboard, actual downloads, failed replacement, and recovery. The text test snapshots each existing direct-text HTML parent and INPUT/SELECT/BUTTON computed font size, then sets that size to exactly 2×. It uses no whole-page zoom or transform. At 320 × 568 the Quality input remained visible at x239, y396.42, 54 × 45.59 px, with 0 horizontal overflow. The final short failed-input view also had 0 horizontal overflow at 200%.

[Final download proof](final-download-proof.json) · [Rapid edits](rapid-operations-proof.json) · [Final recovery](final-recovery-proof.json) · [Replacement and camera](replacement-recovery-proof.json) · [Text and keyboard](text-enlargement-keyboard-proof.json) · [Responsive geometry](responsive-measurements.json) · [Interface audit](interface-audit.json) · [Failed attempts and corrections](failed-attempts.json)

The interface audit found no rule findings in the sampled Squoosh entry and active states. Its painted-background cases were visually inspected on the actual entry gradient, zoom toolbar and controls. The workspace meter encountered an inline custom-element case: file-drop has a 1440 × 900 rendered box but clientWidth/clientHeight of 0. The original meter interpreted that inline ancestor as a zero-sized clipping box. The [minimal fixture](meter-inline-fixture.html), [observed failure](meter-inline-failure.json), and [exact input script](meter-input-script.mjs) are retained for a separate shared-tool correction. No workspace-percentage claim is inferred from that failed measurement.

### Fit probe correction

A QA loop originally assumed Fit always closes settings, then clicked the toggle unconditionally. Fit had kept the already-open panel, so the extra click closed it. The saved before-9 experiment also kept manual zoom at 100%. The corrected four-viewport experiment observed the actual disclosure state before acting: settings stayed open immediately, at 100 ms and at 600 ms, and manual 100% zoom stayed in place. [Original probe](fit-continuity-before9.json) and [correction](fit-probe-correction.json) preserve both attempts. No camera fix was made for this disproved hypothesis.

## Reproduce

Starting with the same upstream revision used by frozen iteration 9:

~~~sh
git clone https://github.com/GoogleChromeLabs/squoosh.git squoosh
git -C squoosh checkout e8d35e0fb66eb16eff6fe8fc773eabcbb7128de3
git -C squoosh apply /absolute/path/productive-ui/docs/studies/squoosh/v08/iteration-9/upstream-to-iteration-9.patch
python3 /absolute/path/productive-ui/docs/studies/squoosh/v08/iteration-10/apply-patch.py squoosh
npm --prefix squoosh ci
npm --prefix squoosh run build
python3 /absolute/path/productive-ui/docs/studies/squoosh/v08/iteration-10/serve.py squoosh/build --port 5934
~~~

For the race replay: Large photo → WebP → Edit → Resize → width 1280 → quality 65 → wait for ready → download → quality 35 → immediately click the same download position → wait for ready → download. For recovery, choose a .jpg containing the text “not a photograph”, then choose the supplied valid WebP through Choose image.

[Executed actions](raw-actions.ndjson) · [Build output](build.txt) · [Source/runtime provenance](provenance.json) · [Trace locations](trace-locations.json). [Original browser traces](https://github.com/susuky/productive-ui/tree/0a866518b6d15cb0b7889de17fde6fd0016e0f54/evidence/v08/squoosh-iteration-10) include the initial and final workflows.

[Original captures and downloads](https://github.com/susuky/productive-ui/tree/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/squoosh/v08/iteration-10) follow the paths recorded in this replay.
