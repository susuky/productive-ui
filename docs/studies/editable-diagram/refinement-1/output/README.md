# Document Reader — editable architecture

[Open the browser preview](index.html) · [Download Excalidraw](document-reader.excalidraw) · [Download SVG](document-reader.svg) · [PNG](diagram.png) · [Verification report](../README.md) · [繁體中文](README.zh-TW.md)

<img src="document-reader.svg" alt="How a PDF becomes searchable and an answer links to its original source pages" width="900">

Readers sign in with Google, upload PDFs, search their library and ask questions about a selected document. The API stores metadata in PostgreSQL and the original PDF in object storage, then queues parsing. A worker extracts page-aware passages into the search index. Questions retrieve passages from the selected document and send them with the question to the LLM. Cited source pages lead back to the web reader and the original PDF at the cited page.

The Excalidraw file contains 88 native elements. Its 14 arrows each own one attached native text label. The browser preview provides Overview, Upload PDF and Ask a question paths, actual-size/Fit, file downloads and a readable phone walkthrough.

The [actual edit and reopen proof](../evidence/native-edit-proof.json) renames Worker to Parse worker, moves the group +80, +30, saves through Excalidraw and reopens the downloaded file. [Semantic source](architecture.json) · [Builder](../source/build-diagram.py)
