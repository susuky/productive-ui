# Primary sources and consumer versions

Read on 2026-12-05. The implementation uses native APIs from the installed versions listed here; no third-party diagram grammar is substituted.

| Source | Version / use |
| --- | --- |
| [draw.io file format](https://www.drawio.com/docs/reference/file-format/) | Cells, wrappers, page metadata, compression and embedded sources |
| [draw.io embed protocol](https://www.drawio.com/docs/reference/embed-mode/) | Attempted documented init/load/export protocol; hosted endpoint returned 403 |
| [draw.io releases](https://github.com/jgraph/drawio/releases) | Official release 32.8.0 |
| [draw.io versioning](https://github.com/jgraph/drawio/wiki/Releases-and-Versioning) | Official prebuilt bundles and self-hosted consumption |
| [draw.io native export](https://github.com/jgraph/drawio/wiki/Import-and-Export) | Native codec and Graph.getSvg |
| [draw.io 32.8.0 Graph.js](https://github.com/jgraph/drawio/blob/v32.8.0/src/main/webapp/js/grapheditor/Graph.js) | Actual native exporter signature, original-ID wrapper mapping |
| [draw.io 32.8.0 viewer](https://github.com/jgraph/drawio/blob/v32.8.0/src/main/webapp/js/viewer-static.min.js) | Official native consumer executed locally |
| [Excalidraw element skeleton API](https://github.com/excalidraw/excalidraw/blob/master/dev-docs/docs/%40excalidraw/excalidraw/api/excalidraw-element-skeleton.mdx) | convertToExcalidrawElements; regenerateIds:false; installed 0.18.1 |
| [Excalidraw export API](https://docs.excalidraw.com/docs/@excalidraw/excalidraw/api/utils/export) | Official exportToSvg and native scene consumption |
| [Mermaid usage](https://mermaid.js.org/config/usage.html) | Official native parse and SVG render; installed 12.4.1 |
| [Mermaid parser architecture](https://mermaid.js.org/community/new-diagram.html) | Native parser database rather than a new diagram grammar |
| [PlantUML command line](https://plantuml.com/command-line) | Native renderer and errors |
| [PlantUML releases](https://github.com/plantuml/plantuml/releases/tag/v1.2026.10) | Actual 1.2026.10 JAR, published 2026-11-11 |
| [PlantUML native graph model](https://plantuml.github.io/plantuml/javadoc/net/atmp/CucaDiagram.html) | Entity/group/link model |
| [PlantUML Entity](https://plantuml.github.io/plantuml/javadoc/net/sourceforge/plantuml/abel/Entity.html) | Aliases, qualified names, labels, members and visibility |
| [PlantUML Link](https://plantuml.github.io/plantuml/javadoc/net/sourceforge/plantuml/abel/Link.html) | Endpoints, decorations, ports, multiplicities and roles |
| [PlantUML XMI](https://plantuml.com/xmi) | Examined format scope; not used for the shipped projection |

Cached Javadoc pages covered different nearby releases. The bridge was compiled and exercised against the downloaded 1.2026.10 JAR. Actual API inspections are retained as plantuml-actual-api.txt, plantuml-relationship-api.txt and plantuml-error-api.txt.

Supporting runtime: Node 24.15.0, Playwright 1.65.2, Chromium 159.0.8154.6, esbuild 0.28.2, Java 21.0.12.1, Graphviz 2.43.0. Optional dependencies and native bundles reside outside the public manifest.
