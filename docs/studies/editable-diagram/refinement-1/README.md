# Editable document-reader diagram — refinement 1

[Browser preview](output/index.html) · [Excalidraw](output/document-reader.excalidraw) · [README SVG](output/document-reader.svg) · [PNG](output/diagram.png) · [繁體中文](README.zh-TW.md)

**All 14 arrow annotations now use Excalidraw's native text binding.** Moving Worker by +80, +30 updates its connected routes and their rendered labels; the renamed Parse worker and bindings survive a real file save and reopen. The diagram also draws the return from cited source pages to the web reader and to the original PDF.

This is a feedback refinement of the [original delivery](../current-input/output/README.md), using the findings in [review 12](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/mature-and-diagram-cold-12/final-review.md). The original diagram and its **91/100** score remain frozen.

<img src="output/document-reader.svg" alt="Document-reader architecture with upload, parsing, search, questions and links to the original PDF" width="900">

## What changed

- One native text object belongs to each arrow through `containerId` and the arrow's `boundElements`. Multi-line annotations stay together.
- Source pages connect back to the web app with **Open page**, and to object storage with **Original PDF at cited page**. The outer return route leaves room for the operated Worker move.
- API annotations use shorter lines. Node descriptions and arrow labels are 18 px in the 1440 × 1140 SVG, rendering at 11.25 px when the exported file is displayed 900 px wide.
- The search-index description uses **PDF passages / Page numbers**, with measured room inside its node. [Text-fit measurements](evidence/node-text-fit.json) cover all 14 node-description lines.

The eleven original entities and all twelve original relationships remain. The two additional edges make the citation return explicit. Google sign-in, the shared API, PostgreSQL metadata, the original PDF, queue/worker parsing, page-aware indexing, library search, selected-document question retrieval, the LLM and source citations retain their roles.

The native file contains **88 active elements**, including **14 arrows and 14 attached arrow labels**. The renderer supplies the initial composition and static SVG. Excalidraw handles later native moves and label positioning.

## Actual native edit, save and reopen

The verification opened the real downloaded Excalidraw file on the native site, edited the node label with its text editor, dragged the group, used **Save to file**, and imported that downloaded file in another context.

| Item | Before | Saved and reopened |
| --- | --- | --- |
| Worker title | Worker | Parse worker |
| Worker position | x=1010, y=390 | x=1090, y=420 |
| Group move | — | +80, +30 scene units |
| Attached arrow labels | 14 | 14 |
| Arrow text bindings retained | 14 | 14 |

The table below measures the native editor's rendered label bounds, converted to scene units. The native container binding keeps the text on its current arrow route.

| Connected annotation | Rendered movement | After reopen |
| --- | --- | --- |
| Consume | +40.00 x, +15.01 y | Same bounds |
| Read PDF | Its existing bend stays in place | Same bounds |
| Index text / by page | +41.76 x, +15.00 y | Same bounds |

[Structured native proof](evidence/native-edit-proof.json) · [Rendered label measurements](evidence/native-rendered-labels.json) · [Actual edited download](evidence/downloads/document-reader-native-edited.excalidraw) · [Saved again after reopening](evidence/downloads/native-reopened-saved.excalidraw)

[Before editing](evidence/native-before-edit.png) · [After the label edit and move](evidence/native-after-label-and-move.png) · [Actual file reopened](evidence/native-file-reopened-fit.png)

For headless operation, the browser context omits `window.showOpenFilePicker` and `window.showSaveFilePicker` before loading the site. Excalidraw then supplies its own file-input and download workflow. File loading, text editing, dragging and saving all use the native interface. Browser storage is read to locate the existing canvas viewport; the app's scene state is never replaced by the harness.

## README and browser inspection

The actual SVG downloads were rendered at an image width of **900 px** in the same 940 × 840 browser window:

- [Original SVG at README size](evidence/readme-before-900.png)
- [Refined SVG at README size](evidence/readme-after-900.png)
- [Actual exported files](evidence/downloads/)

The preview was operated before and after at 1440 × 900, 390 × 640, 320 × 568, 390 × 400 and 320 × 360. At the four phone sizes, the active Question walkthrough was then enlarged to actual 200% text: paragraph text is **32 px** and step headings are **36 px**. All 18 recorded states fit the viewport width, and the phone page scrolls through the full explanation.

[Matched preview measurements](evidence/preview-measurements.json) · [320 × 360, 200% Question view](evidence/after-320x360-text200-question.png) · [Upload path](evidence/after-upload-path.png) · [Question path](evidence/after-question-path.png)

Overview, Upload PDF and Ask a question update the visible route. Keyboard Enter activates path selection. Actual-size and Fit return between the full SVG and fitted view. The Excalidraw and SVG links produce real downloads. No browser page errors were recorded in the operated pages.

## Source and reproduction

[Task and provenance](TASK.md) · [Semantic architecture](output/architecture.json) · [Builder](source/build-diagram.py) · [Measured native text widths](output/native-text-metrics.json)

From the repository root:

~~~sh
python3 docs/studies/editable-diagram/refinement-1/source/build-diagram.py
python3 -m http.server 5840 --directory docs
~~~

Open http://127.0.0.1:5840/studies/editable-diagram/refinement-1/output/.

To repeat the native check: download the Excalidraw file, open it in Excalidraw, rename Worker to Parse worker, move the whole group +80, +30, save to a file, and open that saved file in a fresh session. The service endpoints and attached labels remain visible on their updated routes.

## Evidence and corrected attempts

[Executed actions](evidence/raw-actions.ndjson) · [Failed and corrected attempts](evidence/failed-attempts.json) · [Provenance](evidence/provenance.json) · [Trace locations and move mapping](evidence/trace-locations.json)

The development record retains the generator indentation correction, the initial wrong preview URL, earlier route compositions, text-enlargement ordering, and the stale viewport-coordinate probe. The final native measurements wait for the viewport state to settle and verify the actual editor text before recording its bounds. Earlier screenshots and downloads remain in [prototypes](evidence/prototypes/).

Large traces are kept as raw repository evidence:

- [Browser preview, matched sizes and actual SVG downloads](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/editable-diagram-refinement-1/traces/preview.zip)
- [Native editing and saves](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/editable-diagram-refinement-1/traces/native-edit.zip)
- [Native file reopening](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/editable-diagram-refinement-1/traces/native-reopen.zip)
- [First native import](https://github.com/susuky/productive-ui/blob/main/evidence/v08/editable-diagram-refinement-1/evidence/prototypes/first-native-import-trace.zip)
