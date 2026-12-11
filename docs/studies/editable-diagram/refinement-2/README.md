# Editable architecture diagram — refinement 2

[Open the preview](output/) · [Native Excalidraw](output/document-reader.excalidraw) · [SVG for a README](output/document-reader.svg) · [PNG](output/diagram.png)

Refinement 2 improves the diagram's ordinary reading and editing tasks: understand ingestion and question/citation flows at a 680 px README width, then edit a label, move a connected component, save and reopen it in the normal Excalidraw editor.

This is feedback-informed work performed after [cold-13's independent review](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/mature-and-diagram-cold-13/final-review.md) was completely frozen. Its **90/100** diagram score belongs to refinement 1 and stays unchanged. This candidate receives a new fresh review.

## Composition

The diagram now uses two views of the same system. The ingestion panel follows API storage and metadata writes, queued parsing, PDF reading and passage indexing. The question panel places question and answer arrows directly between API and LLM, shows retrieval from the search index, and returns answer links through the web app to pages in the original PDF.

API, web app and search index each appear again where the second flow needs them. The model records those shared component identities: **14 drawn instances represent 11 components**, with **14 bound arrows**. The two panels replace the former long LLM return around the bottom and cited-page return around the outside.

The SVG is 1000 × 1180. At an actual 680 px image width, relation/detail text is **14.96 px**, component titles **17.68 px**, and the main title **23.12 px**. Refinement 1's corresponding relation/detail text was **8.5 px** and component text about **10.4 px**. The actual 680 px render is retained below.

![Actual 680px README rendering](evidence/03-readme-680.jpg)

The preview keeps its existing path controls, responsive reading view, native-file download and SVG download. The artifact uses two flow panels; the preview UI did not gain an extra toolbar or explanatory row.

## Real native edit, download and reopen

The official **https://excalidraw.com** editor was operated through its real Open control and HTML file chooser. Only showOpenFilePicker and showSaveFilePicker were deleted before loading the editor to select the native HTML input/download route in headless Chrome. No scene was injected into the editor.

1. Download the native file from the preview and open it in a new official-editor context.
2. At the first **100%** view, the complete 650 × 767 native scene is visible. Native coordinates and font sizes are 0.65 of the SVG's coordinates; the visual proportions remain the same.
3. Double-click Worker, press Enter, change it to **PDF worker**, then Escape.
4. Drag the component's blank interior **35 px right and 30 px up**. The saved Worker moves from **(240.5, 351)** to **(275.5, 321)**. Read PDF, Consume and Index pages connectors and their bound labels follow.
5. Ctrl+S downloads the edited native file. Open that actual file in a fresh editor context. Enter text editing again and observe **PDF worker**.
6. Use the editor's image-export dialog to download a real edited SVG, **53,386 bytes**, **670 × 787 px** including export padding.

[Native before edit](evidence/downloads/native-before-edit.excalidraw) · [Edited native file](evidence/downloads/native-label-move-edited.excalidraw) · [Reopened and saved native file](evidence/downloads/native-reopened-saved.excalidraw) · [Actual native SVG export](evidence/downloads/document-reader-edited.svg) · [Element and binding deltas](evidence/native-edit-proof.json) · [Reopen observation](evidence/native-reopen-result.json)

![Edited file reopened at 100% in the official editor](evidence/07-native-edited-reopened.jpg)

### Failed native viewport attempt

The first candidate included camera zoom and scroll hints in appState. The normal editor still opened at 100%, with content clipped. That failed [native file](evidence/downloads/first-candidate-viewport-hint.excalidraw) and [screenshot](evidence/04-native-first-import.jpg) remain in evidence. The final native scene uses an appropriate physical scene size instead; [its first import](evidence/05-native-final-first-import.jpg) shows the complete diagram at 100%.

## Responsive and rendered checks

The actual preview was checked at 1440 × 900, 390 × 640, 320 × 568, 390 × 400 and 320 × 360. On each phone viewport, the Ask a question state was inspected at normal size and at 200% text, with **0 horizontal overflow**. The enlargement method doubles the computed font size of existing direct-text HTML parents and INPUT/SELECT/BUTTON elements; it does not zoom the page or transform the scene. A real native-file download also completed at 390 × 640.

[Responsive proof](evidence/responsive-proof.json) · [Interface audit](evidence/interface-audit.json) · [Painted-background resolution](evidence/manual-audit-resolution.json)

The generic audit produced eight SVG contrast findings because it compared light text with the page background rather than the dark rectangle actually painted behind that text. Inspecting the containing node fill gives **12.30:1** for white titles and **9.48:1** for the pale detail text on #183a3b. The phone text-200 states produced zero audit findings. SVG rendered text sizes are recorded separately from the audit's unscaled computed font sizes.

## Reproduce and use

From the repository root:

~~~sh
python3 docs/studies/editable-diagram/refinement-2/source/build-diagram.py
python3 -m http.server 5840 --directory docs
~~~

The existing review server already serves the preview at **http://127.0.0.1:5840/studies/editable-diagram/refinement-2/output/**. The builder writes the SVG, architecture model, native file and preview. [composition.py](source/composition.py) defines component instances and routes; [build-diagram.py](source/build-diagram.py) writes the deliverables. Text widths come from the retained [browser-measured Arial metrics](output/native-text-metrics.json). The PNG is a normal Chromium rendering of the resulting SVG.

For an engineering README:

~~~html
<img src="document-reader.svg" width="680" alt="Document ingestion and question/citation architecture">
~~~

Use the Excalidraw download for future editing. Save with the editor's normal file download and export SVG from its image-export dialog.

[Task and attribution](TASK.md) · [Provenance](evidence/provenance.json) · [Failed attempts](evidence/failed-attempts.json) · [Trace locations](evidence/trace-locations.json). Full traces are under `evidence/v08/editable-diagram-refinement-2/`. The original refinement 1 and the frozen review were not edited.
