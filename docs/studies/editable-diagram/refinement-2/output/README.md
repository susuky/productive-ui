# Document Reader architecture

[Interactive preview](index.html) · [Excalidraw](document-reader.excalidraw) · [SVG](document-reader.svg) · [PNG](diagram.png)

The two panels show ingestion and questions/citations through the same system. API, web app and search index are repeated where each flow uses them. Original PDFs stay in object storage; indexed passages retain document IDs and page numbers.

Embed document-reader.svg at width 680 in an engineering README. Open document-reader.excalidraw in https://excalidraw.com to change labels or move connected components. The native scene opens completely at 100% in a 1440 × 900 editor. Use Ctrl+S for a native-file download, and the editor's Export image dialog for SVG.

The preview has separate Upload PDF and Ask a question views, plus a readable phone flow. [Implementation and real native edit evidence](../README.md).
