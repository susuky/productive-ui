# Document Reader architecture

## Brief
A reader or developer needs to understand how a PDF becomes searchable and how a question returns to its source pages. The first action is to follow the upload or question path; the completed result is an editable architecture sheet, README SVG, and browser preview. Desktop overview and a readable phone walkthrough preserve Google sign-in, one API, PostgreSQL metadata, the original PDF, background parsing, source-aware retrieval, the LLM, and citations.

## Visual thesis
One shared API anchors the diagram. Separate teal ingestion and violet question channels make the original PDF and quoted source pages recognizable. A warm paper canvas, ink application nodes, and paired paper symbols give the architecture a reading-oriented identity.

## Reference
The official C4 container example was inspected at https://c4model.com/diagrams/container (image: https://c4model.com/images/examples/Containers.png). Craft standard: explicit component responsibilities and a meaningful system boundary. Task advantage sought here: large labels and a visible original-PDF / source-page relationship. Reference observation is retained in ../temporary/reference-observation.json; its screenshot is only development evidence.

## Composition alternatives
Two same-content, same-size SVG directions are retained in ../temporary/composition-a.svg and composition-b.svg. A reserves separate edge channels around one API; B stacks service layers. Final visual inspection and choice are recorded below after browser review.

## Deliverables
- document-reader.excalidraw: native editable rectangles, text, paper symbols, and bound connectors.
- document-reader.svg: standalone SVG with selectable text, title, description, and included background.
- index.html: static browser preview; path selection, actual-size/Fit, downloads, and phone walkthrough.
- architecture.json: semantic nodes and edges plus layout coordinates.
- build-diagram.py: deterministic renderer for the delivered model and views.

## Source meaning
The API stores metadata separately from the original PDF, then enqueues parsing. The worker reads that PDF and adds page-aware passages to the search index. The API retrieves matches; question retrieval is scoped to the selected document. The API exchanges the question and matching passages with the LLM, then returns an answer with source-page links. Citations carry the document ID and page number to the original PDF. The LLM has no direct access arrow to storage or the index.

## Timing
- Work started: 2026-12-05T00:43:32Z.
- First complete file set generated: 2026-12-05T00:53:08.184443+00:00 (9 minutes 36 seconds after start).
- Most recent render: 2026-12-05T01:02:19.651288+00:00.
- First inspected output frozen: 2026-12-05T01:08:30Z (24 minutes 58 seconds after start).


## Chosen composition and visual inspection
Composition A is retained. Its shared API and reserved return channels keep all service arrows readable without crossings. The original PDF and source pages remain distinct artifacts with a shared paper symbol. Composition B's layered stack made the retrieval and parsing routes converge through the same region and weakened the source relationship. Both were rendered at 1320 px and as 500 px thumbnails; the actual final SVG and desktop/phone preview were inspected.

The first preview exposed an overlapping reader-edge label, a question label colliding with a section heading, and a malformed SVG download anchor. These were repaired before freeze. Native Excalidraw inspection exposed underestimated uppercase text widths; the delivered file uses measured Helvetica widths, and the headings now render fully.

## Validation
- Browser: 1440 × 1000; path filters, keyboard activation, actual-size/Fit, both downloads, and browser errors.
- Phone: 390 × 844 and 390 × 600; no horizontal overflow. At 200% text enlargement, document scroll width remained 390 px.
- SVG: actual exported file reopened as an image; all text bounds inside 1320 × 1050 viewBox.
- Native Excalidraw: 87 elements imported, including 49 text elements and 12 arrows. Worker renamed to “Parsing worker”, grouped node moved from x=1010 to x=1011, all three service connector bindings retained. Native Ctrl+S exported the edited file, and name/position survived reload.
- Native roundtrip fixture: ../temporary/edited-roundtrip.excalidraw.
- Browser evidence: verification.json. Native evidence: native-verification.json.

The interface audit reports four SVG text-contrast findings on the two dark application cards because it resolves the sibling rectangle as the page background. Manual paint inspection used each actual foreground against #183a3b. The measured ratios are recorded below. Path highlighting deliberately de-emphasizes inactive routes; active text remains at full opacity.

## Timing completion
- First complete file set: 2026-12-05T00:53:08.184443+00:00 — 9 minutes 36 seconds from start.
- First inspected, usable output frozen: 2026-12-05T01:08:30Z — 24 minutes 58 seconds from start.
- Native edit/save/reload proof completed: 2026-12-05T01:10:37.139Z.
- #ffffff on #183a3b: 12.30:1.
- #d4e6df on #183a3b: 9.48:1.
