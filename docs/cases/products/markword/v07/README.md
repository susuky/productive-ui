# Markword — start on the page

The warm serif page now begins directly beneath a single 56px document bar. Save and Export remain visible; a labeled Tools button reveals the complete writing toolbar.

## Brief and decision

Markword already had a strong writing identity: warm paper, serif prose, a rust accent and a dark activity rail. The visual problem was competition above the text. Two full toolbars took 112px on desktop and 108px on phone before the writing area began.

The refinement changes the first-use toolbar preference to collapsed and makes that state work on phones as well. Existing saved toolbar preferences remain respected. Tools is visibly labeled, the full toolbar retains its modes and commands, and the state persists through reload. Mobile Open and Documents are available in the existing More tools menu, including430px-tall screens where the activity rail is hidden.

A more aggressive focus composition would remove direct save/export access. The chosen layout keeps those frequent actions in the document bar and leaves the existing focus mode as an explicit user choice. Document-library, outline, attachment and history entry points remain in the established activity rail.

Small target findings were corrected in the actual editor: table resize handles and task checkboxes are 24px. The existing table-resize regression verifies that the larger handles preserve drag, keyboard and undo behavior.

## Observed result

| Measurement | Before | After |
| --- | ---: | ---: |
| Desktop writing area top | 112px | 56px |
| Phone writing area top | 108px | 56px |
| Phone first heading top | 153px | 101px |
| Phone writing area height | 646px | 698px |
| Desktop audit findings | 18 | 0 |
| Phone audit findings | 13 | 0 |

Font size and the original article content remain unchanged. The document-library screenshot pairs show that management remains part of the same workspace.

## Behavior verification

Four browser tests passed. Three new tests cover desktop, phone and narrow/short windows: edit a paragraph, explicitly save, verify the stored content, reveal Tools, switch writing/source modes, collapse the toolbar, reload, search the document library, open another document and return, download the real Markdown file, and check controls at a 430px viewport height. The fourth is the existing table drag/undo/cancel/keyboard-resize regression.

From the isolated Markword frontend directory:

```sh
npm run build
MARKWORD_TEST_DATABASE=/tmp/markword-shared-product-v07.sqlite3 \
MARKWORD_TEST_PYTHON=/home/nvidia/ping/markword/.venv/bin/python \
MARKWORD_TEST_PORT=40377 MARKWORD_TEST_API_PORT=40378 \
PLAYWRIGHT_CHROMIUM_EXECUTABLE=/usr/bin/google-chrome \
npx playwright test writing-toolbar.spec.ts table-editor.spec.ts \
  --grep "writing tools|preview table dragging" --reporter=line
```

The test harness starts and closes its own backend and frontend on the listed test ports.

## Fixture and reference mechanism

`fixtures.json` preserves the original eight synthetic drafts. Start the two isolated services, then run `python3 docs/cases/products/markword/v07/seed.py` from Productive UI. The matched page is `/?document=current`; the article is “產品決策筆記”.

The reference mechanism considered was [iA Writer’s toolbar visibility settings](https://ia.net/writer/support/basics/settings?tab=settings-mac): let the document own the first view while keeping tools discoverable. Markword retains its serif/rust identity, document library and visible export workflow.

## Matched evidence

The screenshots render the actual application, with the same original synthetic case data, route, browser clock, locale and viewport before and after. No screenshot was reconstructed or edited. The capture clock is 2026-12-04T12:00:00Z; locale is zh-TW and timezone is Asia/Taipei.

| View key | Viewport | Before | After |
| --- | --- | --- | --- |
| desktop | 1440 × 1000 | before-desktop.png | after-desktop.png |
| phone | 390 × 844 | before-phone.png | after-phone.png |
| narrow | 320 × 568 | before-narrow.png | after-narrow.png |

`comparison.json` contains the explicit-selector workspace measurements, full interface audit findings and browser errors. The three final views have zero reported interface findings and zero page errors. The target threshold used for the audit is 24px and the minimum text threshold is 12px. The workspace geometry and sampled hit tests are retained as measurements, without converting them into a design score.

`candidate-a-desktop.png` and `candidate-a-phone.png` preserve the first implemented candidate. Final captures include the later refinements and regressions described here.

## Source and replay

`source.json` records the original repository revision, preexisting working-tree changes, and exact changed-file list. `change.patch` is a normal unified source patch from the captured baseline to this refinement. Apply it to a separate copy of that baseline. Existing production repositories, databases and services were left running.

The current isolated source is `/home/nvidia/ping/productive-ui/.artifacts/product-refinements-v07/markword/current`; the matched baseline is its `baseline` sibling. `services.json` records the exact working directory, command arguments, environment and loopback URL for both previews. The six existing previews remain available for independent review.

To reconstruct sources in a fresh directory:

1. Export the revision in `source.json` from the original repository with `git archive REVISION`, and extract it into a new `baseline` directory.
2. For Kanso, apply `baseline-working-tree.patch` to that baseline and copy the contents of `baseline-extra-source/` into it. These files preserve the user’s existing development work at the start of this study.
3. Copy `baseline` to a sibling `current`, and apply `change.patch` inside `current` using `patch -p1 -i /absolute/path/to/change.patch`.
4. Install the repository’s locked dependencies in each isolated source tree. Build using the commands below. Keep all database and export paths inside the new isolated directory.
5. Launch both commands in `services.json`, substituting the new isolated paths. Use the same listed ports for the supplied capture script. Seed the original synthetic data as described above.

From the Productive UI repository, capture the already-running matched previews with:

```sh
node scripts/verify-product-refinements.mjs markword
```

The command writes only the new `v07` evidence. The earlier product case screenshots, patches and evaluation files remain separate.

Additional matched screenshots: `before-library-desktop.png` / `after-library-desktop.png`, `before-library-phone.png` / `after-library-phone.png`, and `before-library-narrow.png` / `after-library-narrow.png`.

## Independent-review refinement

A390×430 review found that the hidden activity rail also hid document discovery. Documents now lives in the existing More tools menu. The extended regression searches another document, opens it and returns to the saved edit through that visible entry at both phone widths. All four focused writing/table tests pass. [Final replay](verification/final-library-replay.txt).
