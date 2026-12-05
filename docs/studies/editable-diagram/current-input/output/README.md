# Document Reader architecture

[Open the browser preview](index.html) · [Download the editable Excalidraw file](document-reader.excalidraw) · [Open the README SVG](document-reader.svg)

![From PDF to cited answer](document-reader.svg)

## Read the architecture

The web app sends document operations to one API. Google handles sign-in. The teal path shows the API storing document metadata in PostgreSQL and the original PDF in object storage, then queueing a parsing job. The worker reads that PDF and indexes text with its document ID and page number.

The violet path shows library search and retrieval for a selected PDF. The API sends the question and matching passages to the LLM, receives an answer with source-page links, and returns results to the web app. The original PDF and quoted source pages share the paper symbol. Citations retain their document ID and page number.

## Use and edit

Open index.html in a browser. **Upload PDF** and **Ask a question** highlight their paths; **100%** and **Fit** change the viewing scale. Phones show the same architecture as a readable sequence. Both files can be downloaded from the header.

To edit, open document-reader.excalidraw in [Excalidraw](https://excalidraw.com). Each service card is grouped with its text. Double-click a label to enter its group, then press **Enter** to edit the selected text. Drag a service group to move it; its connectors remain attached. Save the drawing with **Ctrl+S** or the editor's file menu.

The SVG includes its background, selectable text, an accessible title and description, and no external font or image dependency.

## Files

| File | Purpose |
| --- | --- |
| document-reader.excalidraw | 87 native editable elements, including 49 text elements and 12 arrows |
| document-reader.svg | 1320 × 1050 standalone diagram |
| index.html | Static browser preview with path selection and downloads |
| architecture.json | 11 entities, 12 relationships, and layout coordinates |
| build-diagram.py | Renderer for the original diagram and preview |
| native-text-metrics.json | Measured Helvetica widths used by the Excalidraw renderer |
| verification.json | Browser controls, downloads, viewport, and export checks |
| native-verification.json | Native import, edit, move, save, and reload observations |

## Observed checks

At 1440 × 1000, the preview opens with the complete diagram fitted to its canvas. Actual-size/Fit returns to the same bounds. Both downloads produce the requested file types. Keyboard activation works for the path controls, and the browser reported no application errors.

At 390 × 844 and 390 × 600, the reading view has no horizontal overflow. Text enlarged to 200% also stays within the 390 px viewport. All exported SVG text stays inside the viewBox.

The Excalidraw file was imported into the live editor. The worker label was changed to **Parsing worker**, its grouped node moved from x = 1010 to x = 1011, and its three service connectors retained their bindings. The edited file was saved through the native editor; the changed label and position survived reload.

Evidence: [desktop preview](preview-desktop.png), [phone reading view](preview-mobile.png), [exported SVG render](diagram.png), [native file opened](excalidraw-opened.png), and [native edited state](excalidraw-edited.png).

[Implementation notes and actual timing](implementation-notes.md) · [繁體中文](README.zh-TW.md)
