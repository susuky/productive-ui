# Squoosh iteration 6 — let the photograph and output lead

[Matched pairs](comparison.json) · [Measurements](measurements.json) · [Actual replay](verification.json) · [Source patch](source.patch) · [Input and task](registration.json)

## Result

The phone toolbar now occupies **54 px instead of 102 px**. Fit and numerical zoom stay visible; Rotate, Pixelated preview and Light background share the adjacent **View options** disclosure. Its actions have visible names, a natural Tab sequence, Escape focus return, and outside-click closure. Desktop retains its direct controls.

Downloaded bytes now lead at **22 px**, with savings at **14 px**. A stable **44 × 44 px** surface identifies Download. While editing, the other output becomes a **46 px** strip retaining its file size, name and independent download; this gives the active form another 12 px without removing the comparison. At both short sizes, the visible settings region grows **98 → 158 px**, so Width and Height can be seen and operated together.

Each included sample now shows its subject and size in its existing caption. The phone drop area uses 38 px less height, allowing **all four named samples in the first 390 × 640 frame**. The same Squoosh imagery, cyan/magenta output identity, real codecs and source photograph remain in use.

## Matched before and after

Fresh browser contexts open the same included Large photo, wait for actual encoder outputs, dismiss the same initial notice and keep the default compression selection. The Edit comparison opens Resize, waits for the actual re-encode and focuses Height after the matching Width/Height sequence. Each pair uses the same content, viewport, selection and settled state.

| Viewport | Toolbar height, px | Initial preview height, px | Visible Edit settings region, px |
| --- | ---: | ---: | ---: |
| 1440 × 900 | 57 → 57 | 900 → 900 | Desktop side panes |
| 390 × 640 | 102 → 54 | 418 → 466 | 242 → 302 |
| 390 × 400 | 102 → 54 | 178 → 226 | 98 → 158 |
| 320 × 360 | 102 → 54 | 138 → 186 | 98 → 158 |

The normal-height Edit photograph keeps its earlier 152 px height at 390 × 640. Short Edit previews retain iteration 5's 80 px and 40 px row allocation, while the additional working space goes to the form. Initial fitting shows the entire image in each matched viewport; the desktop photograph remains 816 × 546.25 px.

| State | Before | After |
| --- | --- | --- |
| Desktop entry | [Before](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/squoosh/v08/iteration-6/before-1440x900-start.jpg) | [After](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/squoosh/v08/iteration-6/after-1440x900-start.jpg) |
| Phone entry | [Before](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/squoosh/v08/iteration-6/before-390x640-start.jpg) | [After](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/squoosh/v08/iteration-6/after-390x640-start.jpg) |
| Desktop comparison | [Before](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/squoosh/v08/iteration-6/before-1440x900-initial.jpg) | [After](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/squoosh/v08/iteration-6/after-1440x900-initial.jpg) |
| Phone comparison | [Before](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/squoosh/v08/iteration-6/before-390x640-initial.jpg) | [After](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/squoosh/v08/iteration-6/after-390x640-initial.jpg) |
| Short phone Edit | [Before](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/squoosh/v08/iteration-6/before-390x400-fields.jpg) | [After](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/squoosh/v08/iteration-6/after-390x400-fields.jpg) |
| Small short phone Edit | [Before](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/squoosh/v08/iteration-6/before-320x360-fields.jpg) | [After](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/squoosh/v08/iteration-6/after-320x360-fields.jpg) |

The remaining four initial/Edit pairs are listed in [comparison.json](comparison.json). [View options](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/squoosh/v08/iteration-6/after-390x640-view-options.jpg) records the actual open, keyboard-operated disclosure.

![Short-phone settings and output after the refinement](https://raw.githubusercontent.com/susuky/productive-ui/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/squoosh/v08/iteration-6/after-390x400-fields.jpg)

## Completed operations

The final normal build and patch application check both exit **0**. The actual Chromium replay completes **14 grouped checks**, with **zero page errors**. The shipping skill's rendered audit reports **zero findings across six states**: loaded desktop, phone entry, loaded phone, both short editing sizes, and open View options. The audit retains its separate manual-paint records in the raw result.

The replay operates:

- Four named samples, full-image initial fitting, output-size hierarchy, stable Download, and internal toolbar/preview bounds.
- Resize Width and Height at 1440 × 900, 390 × 640, 390 × 400 and 320 × 360.
- Actual Tab navigation into unobscured short-height fields, edited values, decoded JPEG downloads, and Edit closure/reopening.
- View options through Enter, Tab, Space, Escape and outside click, including the two pressed states.
- Deliberate **100% zoom and pan**, preserving the exact scale/x/y transform through 390, 320, 800 and 1440 px viewports.
- Explicit Fit, WebP selection and a real full-image download, followed by the visible clockwise-rotation action.

| Download | Decoded dimensions | Actual bytes |
| --- | --- | ---: |
| [390 × 400 JPEG](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/squoosh/v08/iteration-6/downloads/390x400-jpeg-photo.jpg) | 1280 × 857 | 130,882 |
| [320 × 360 JPEG](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/squoosh/v08/iteration-6/downloads/320x360-jpeg-photo.jpg) | 960 × 643 | 80,922 |
| [Full WebP](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/squoosh/v08/iteration-6/downloads/webp-full-photo.webp) | 3872 × 2592 | 704,468 |

The download byte counts come from the actual saved files, decoded by Pillow. The rotated view checks the changed image dimensions; the table above describes files downloaded before that rotation.

## Decisions and observed tradeoffs

Phone Rotate/background/pixel-preview actions now cost one disclosure activation, and the opened list states what each icon does. The frequent Fit and zoom actions remain directly available. Desktop view controls remain direct.

Download changes from the larger irregular surface to a consistent 44 px target. The output byte count supplies the strong visual emphasis. Its processing indicator still conveys real encoder work; the decorative shape and entrance/exit animation are gone.

The drop area is 310 px rather than 348 px on phones, and the existing image chooser remains the first action. This fits four named choices into the 640 px first frame without a new label row. Shorter windows keep the ordinary page scrolling.

## Task and instruction provenance

This is a **feedback-informed refinement**, prompted by the remaining Squoosh findings in the frozen [cold review 8 criterion ledger](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/polish-cold-8/criterion-ledger.md). That ledger scores the pre-iteration-5 build; its score is preserved.

Before source edits, iteration 5's source/build were copied to `.artifacts/v08/squoosh-iteration-6-before/`. The full **22-file shipping input** is retained under [input/productive-ui](input/productive-ui/SKILL.md). The implementation actually read the core, Art direction, Typography, Refinement, Frontend engineering and the rendered audit implementation. [registration.json](registration.json) records its source commit and exact read list. This experiment contributes a measured existing-product refinement, with its intervention history.

Seven handwritten source files change: the Intro, Output and Results component/style pairs, plus Compress/style.css. [source-before](source-before/) and [source-after](source-after/) preserve those exact files. Generated CSS declarations and build assets stay in the working build. Squoosh's existing [attribution](../ATTRIBUTION.txt) and [upstream license](../../UPSTREAM-LICENSE.txt) continue to apply.

## Iteration record and reproduction

The [first pass](first-pass/verification.json) completed 13 functional groups but exposed 14 entry audit findings: four 11 px size captions, eight 4.45:1 caption contrast observations, and the existing Paste/privacy targets. The first 320 px geometry also measured a 324 px intrinsic toolbar, despite the root page hiding horizontal overflow. The final pass increases caption text to 12 px, darkens the existing caption, enlarges those targets and slightly narrows Fit at the smallest width. It checks the toolbar and preview bounds directly.

The final capture also waits for Resize's actual encoder result before photographing the settled state. The first pass remains available with its original script, build log, screenshots and measurements.

After applying iterations 2–5 from the parent study and retaining the iteration-5 build, apply [source.patch](source.patch) and run:

~~~sh
npm --prefix .artifacts/v08/squoosh-options run build
/home/nvidia/miniforge3/bin/python docs/studies/squoosh/v08/iteration-6/verify.py
~~~

The replay uses the existing current-build service on **127.0.0.1:5914** and owns one temporary baseline HTTP server on an available loopback port. Its `finally` blocks close the browser, contexts and temporary server. [build.txt](build.txt), [patch-check.txt](patch-check.txt), [verify.py](verify.py) and [run.json](run.json) preserve the exact executed evidence.

[Original captures and downloads](https://github.com/susuky/productive-ui/tree/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/squoosh/v08/iteration-6) follow the paths recorded in this replay.
