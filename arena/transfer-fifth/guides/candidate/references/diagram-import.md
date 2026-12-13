# Read and review an existing diagram

Use this entry when a user brings a draw.io, Excalidraw, Mermaid or PlantUML source. Extract its meaning, inspect its native rendering, then use [diagrams.md](diagrams.md) to choose the composition and delivery format.

For project schedules with durations and dependencies, continue with [Schedule networks](schedule-networks.md) to compute ES/EF/LS/LF/TF and update the same native IDs before exporting.

For authored HTML/CSS/SVG, use [Editorial diagram inspection](editorial-diagram.md). Map existing selectors and explicit relationships, then reuse the same geometry review.

## Choose the source and consumer

| Input | Semantic source | Geometry for review |
| --- | --- | --- |
| draw.io XML, compressed pages, embedded SVG/PNG | Supplied cell model: original IDs, wrappers, labels, groups, parents and endpoints | Export the selected page with draw.io, then pass its SVG with `--rendered-svg`. SVG wrappers must expose `data-cell-id`; missing mappings are reported. |
| Excalidraw scene JSON | Every original element and document field, including groups, frames, bound text, arrow bindings, deleted elements and files | Official `exportToSvg` plus `getCommonBounds`, measured in Chromium. Text is matched by complete displayed content and position. Rendered edge-route checks remain unmeasured because the SVG has no element IDs. |
| Mermaid flowchart | Official parser database: vertices, edges, authored edge IDs and nested subgraphs | Official Mermaid SVG, measured in Chromium through renderer IDs. |
| Mermaid sequence | Native actor records, ordered messages/notes/activation/branch events, boxes and create/destroy records | Native SVG retained; lifeline/event geometry needs visual review. |
| Mermaid ER and state | Native entities/attributes/cardinalities or nested state document, transitions, notes and layout model | Native SVG and renderer-ID geometry; inspect the actual coverage for every model. |
| Mermaid quadrant | Native points, title, axis and quadrant labels with renderer coordinates | Native SVG; point/label overlap and original normalized-coordinate interpretation are explicitly unmeasured. |
| PlantUML graph models | Official Java model: qualified entity names, original aliases, groups, member lines, link endpoints, endpoint decorations, ports, roles and multiplicities | Official SVG, measured through native entity/link IDs. Class diagrams have a native regression fixture. Other `CucaDiagram` graph models use the same projection; inspect their coverage. |

PlantUML sequence diagrams additionally retain participants, ordered messages, arrows, numbering, notes, activation, group branches and reference/delay/divider events. Their source aliases remain distinct from renderer IDs. Unknown sequence event classes are retained as observations with partial semantic coverage. Other unsupported Mermaid or PlantUML models produce an explicit unsupported result and retain their native SVG. An unsupported model's review has `status: "unavailable"` and `findings: null`. A parser error carries its native diagnostic.

Textual inputs retain complete `source_text`, including line endings and terminal whitespace. Excalidraw also retains `native_document` and each complete `source_record`. Native parser labels are labelled as interpreted output; use the retained source when literal source spelling matters.

## Start with the portable reader

draw.io and Excalidraw semantic reading use Python's standard library:

```sh
python3 <skill>/scripts/read-diagram.py workshop.drawio --list
python3 <skill>/scripts/read-diagram.py workshop.drawio --page id:intake --output intake.json
python3 <skill>/scripts/read-diagram.py workshop.drawio --page 0 --page 1 --output selected.json
python3 <skill>/scripts/read-diagram.py workshop.drawio.svg --page all --output all-pages.json
python3 <skill>/scripts/read-diagram.py workshop.drawio.png --page name:"Workshop intake"
python3 <skill>/scripts/read-diagram.py sketch.excalidraw --output sketch.json
```

Indexes are zero-based. Use `id:ID`, `name:NAME`, an index, or `all`; repeat `--page` for a chosen order. Multi-page draw.io files require a selection. Single-page sources may omit `--page`. draw.io `--list` reads its page catalog without decoding cell content. PlantUML page listing invokes its native parser.

draw.io containers include ordinary or compressed `mxfile`, bare `mxGraphModel`, SVG with its `content` attribute, and PNG with `mxfile` or `mxGraphModel` text metadata. The reader supports PNG `tEXt`, `zTXt` and `iTXt` and the official URI encoding → raw DEFLATE → Base64 page format.

Extensions select the adapter: `.drawio`/`.xml`/`.svg`/`.png`, `.excalidraw`/`.json`, `.mmd`/`.mermaid`, or `.puml`/`.plantuml`. Use `--format drawio|excalidraw|mermaid|plantuml` for another extension.

## Install native consumers when needed

Use a tools directory for optional dependencies. The browser bridge resolves packages from `--module-root`, then the current project.

```sh
npm install --prefix /path/to/diagram-tools --no-save --package-lock=false \
  mermaid@12.4.1 @excalidraw/excalidraw@0.18.1 esbuild@0.28.2 playwright@1.65.2
node /path/to/diagram-tools/node_modules/playwright/cli.js install chromium
```

For PlantUML, obtain the official JAR from [PlantUML releases](https://github.com/plantuml/plantuml/releases) and use a JDK with Java source-file execution. The native regression used PlantUML 1.2026.10, Java 21 and Graphviz 2.43.0. `ReadPlantuml.java` reads the official model and renders through that JAR; unavailable runtime/API errors are retained.

The measured browser run used Node 24.15.0 and Chromium 159.0.8154.6. Dependency versions appear in the result. The bridge creates its own temporary directory, local HTTP server and browser context, then closes them after the request.

## Render, review and retain the result

```sh
python3 <skill>/scripts/read-diagram.py workshop.drawio --page id:intake \
  --review --rendered-svg intake-native.svg --render-dir review/drawio \
  --screenshot review/drawio.png --output review/drawio.json

python3 <skill>/scripts/read-diagram.py sketch.excalidraw --review \
  --module-root /path/to/diagram-tools --render-dir review/excalidraw \
  --screenshot review/excalidraw.png --output review/excalidraw.json

python3 <skill>/scripts/read-diagram.py flow.mmd --review \
  --module-root /path/to/diagram-tools --render-dir review/mermaid \
  --screenshot review/mermaid.png --output review/mermaid.json

python3 <skill>/scripts/read-diagram.py model.puml --page all --review \
  --plantuml-jar /path/to/plantuml.jar --module-root /path/to/diagram-tools \
  --render-dir review/plantuml --output review/plantuml.json
```

Choose output paths distinct from the input. `--render-dir` retains SVGs as `page-INDEX.svg`. Without it, native SVG text stays in the result. `--screenshot` records the actual Chromium consumer. For multiple PlantUML pages, use separate invocations and screenshot filenames.

For draw.io, export the matching selected page with the native editor. The [official embed protocol](https://www.drawio.com/docs/reference/embed-mode/) also exposes export. Use the current official self-hosted viewer/editor when a hosted consumer is unavailable; record its release and actual method. The regression used draw.io 32.8.0's official viewer `Graph.getSvg` after its native codec decoded the original XML.

Read `status`, `diagnostics` and every page's `review.coverage` before interpreting findings:

| Exit | Meaning |
| --- | --- |
| `0` | Extraction completed. With `--review`, no findings occurred in the measured checks. |
| `1` | Measured review found issues with complete coverage of its declared checks. |
| `2` | Invalid input, native parser error, unavailable runtime or failed renderer. |
| `3` | Unsupported semantic model or partial coverage. Findings may also be present; inspect the JSON. |

A source-only draw.io review exits `3` with `native-svg-required`. Its original geometry remains available. Excalidraw review exits `3` whenever visible edges require route measurement. Failed native models have no geometry verdict.

## Use the records without losing meaning

| Field | Use |
| --- | --- |
| `source_text`, `native_document`, `source_record` | Recover the complete original source and native Excalidraw fields. |
| `available_pages`, `selected_pages`, page `index/id/name` | Identify the pages used. IDs are local to a source page. |
| `nodes`, `label`, `label_raw`, `label_lines`, `body_lines` | Compose from meaning while retaining literal labels or native interpreted lines. draw.io HTML keeps its raw form alongside readable text. |
| `edges.source/target`, `arrows`, native link fields | Preserve relationships, direction, roles, multiplicity and ports. Unspecified endpoints remain unspecified. |
| `id_origin`, `source_id`, `uid` | Distinguish authored IDs, native generated link IDs, qualified PlantUML names and renderer IDs. PlantUML `source_id` retains its authored alias. |
| `groups`, `parent_id`, `children`, `ancestors`, `group_ids`, `layers` | Preserve ownership and nesting. Excalidraw selection groups retain membership without inventing visible boundaries; frames retain their native bounds. |
| `labels.owner_id`, native bindings | Keep text attached to its object or relationship. |
| `geometry`, `rendered_bounds`, `rendered_route`, `geometry_provenance` | Distinguish source coordinates, official native bounds and measured SVG geometry. |
| `visible`, `warnings`, `diagnostics`, `review.coverage` | Keep hidden records, unresolved context and unmeasured elements explicit. |

draw.io `object` and `UserObject` wrappers retain custom properties. Placeholder labels remain literal and produce a warning. Missing referenced IDs are concrete findings. Duplicate IDs and cyclic draw.io parents stop extraction.

Geometry checks cover node bounds overlap, text outside its owner, children outside native group boundaries, and sampled routes crossing unrelated nodes or labels. The reader also checks missing endpoints, missing bound elements and nonreciprocal text bindings. Bounds use 1 px overlap and 2 px containment tolerances. Routes normally sample at intervals up to 2 px; a 4,096-segment cap reports the actual sample spacing.

The JSON names checks not performed: perceptual readability, line-line crossings, clipping and occlusion, contrast, and exact nonrectangular silhouette intersection. Open native output to judge these. A long label can fit its box yet read poorly at publication width.

## Preserve the model's actual semantics

For a sequence, compare participant aliases, event order, endpoint direction, label text, branch boundaries, activation/create/destroy and note ownership before and after a styling change. Mermaid retains the complete native event record, including its type constant name; PlantUML projects the named official event APIs. Source-line changes caused by adding a theme remain visible in the raw native record. Keep that distinction separate from a changed message or relationship.

For an ER diagram, preserve each attribute's type, key flags and comment, plus relationship cardinality and identification. For a state diagram, retain its full native nested document and transitions, including notes and generated start/end states. A quadrant retains the native render model and complete source text; use the source's original normalized coordinates when changing or explaining its data.

The reader's SVG output uses XML serialization of the actual rendered native SVG DOM, including foreignObject markup. Verify the exported SVG as a standalone image, not only as inline markup in the original browser.

## Deliver for the actual audience

State who will read the figure, what relationship they need to understand and its publication width. Keep labels legible at that size. Use the brand's semantic colors and restrained typography; preserve diagram meaning. For a long sequence, choose a larger figure or a deliberate multi-figure explanation while retaining the complete source.

Use the editorial exporter after native rendering:

~~~sh
node <skill>/scripts/export-diagram.mjs review/sequence.json   --out delivery/sequence --title "From reservation to the print run"   --caption "An accepted proof confirms the run; a delay preserves the reservation."   --audience "For the coordinators managing one print reservation."   --width 1000 --module-root /project/with/playwright
~~~

The exporter writes `index.html`, `styles.css`, `diagram.svg`, a 2× browser-rendered `figure.png` and `delivery.json`. Use `--css brand.css` to append your editorial styles to the generated stylesheet. If `--css` points to `styles.css` in the output directory, the exporter keeps that file intact and uses `diagram.css` for both the HTML link and the delivery manifest.

Desktop HTML keeps the original diagram scrollable at its native width. For sequences, readers can expand the complete event order with participant names and nested branches. Phone HTML puts that flow first. The caption opens the unchanged SVG. The PNG scales wide diagrams to fit the page, keeping the flow at reading size. At phone widths the PNG places the diagram below the flow. The static image omits links and collapse controls.

Use `--lang` for reading labels and `--page` for the native page. The native model retains participant aliases and event constants. HTML uses participant names in the flow and keeps the event constants in data attributes. Inspect the image at publication width and link the complete source when using a condensed figure.

A source inspection establishes meaning; the coverage report identifies measured geometry; the rendered figure establishes publication quality. Record any unmeasured checks beside the actual delivery.

## Reframe and compare

1. Preserve the supplied file and select its pages. Inventory decisions, handoffs and ownership boundaries the audience needs.
2. Read actual labels, branches and memberships. Use [diagrams.md](diagrams.md) to choose reading order, grouping, typography and output size.
3. Create a separate revised native source. Preserve authored IDs, original strings and relationships. Record intentional content edits separately from coordinate, routing, wrapping and style changes.
4. Render both sources with the same official consumer. Read coverage, inspect at intended size, and correct visible defects.
5. Compare original text, IDs, endpoints, memberships, bindings, member lines and properties directly. Retain native serialization changes as observations. For example, draw.io may omit explicit `x="0"` while live geometry has `x: 0`; original spelling remains in `source_text`.
6. When native editing is requested, open the source in the official editor, perform the edit and Undo, save a separate native file and reopen it. Record the actual consumer/version and original versus intentionally changed values.

The regression covers multilingual long notes, terminal whitespace, nested groups, bound text, explicit edge IDs, malformed input, missing bindings, unsupported native models and native before/after geometry. From a Productive UI checkout:

```sh
python3 scripts/read-diagram.test.py -v
python3 scripts/read-diagram.test.py --native \
  --module-root /path/to/diagram-tools --plantuml-jar /path/to/plantuml.jar \
  --native-output review/native-tests -v
```

## Primary sources

- [draw.io file format](https://www.drawio.com/docs/reference/file-format/) and [import/export](https://github.com/jgraph/drawio/wiki/Import-and-Export): cells, wrappers, compression, codec and SVG export.
- [draw.io releases and versioning](https://github.com/jgraph/drawio/wiki/Releases-and-Versioning): official bundles and self-hosted consumers.
- [Excalidraw element API](https://docs.excalidraw.com/docs/@excalidraw/excalidraw/api/excalidraw-element-skeleton) and [export utilities](https://docs.excalidraw.com/docs/@excalidraw/excalidraw/api/utils/export): native scene elements and `exportToSvg`.
- [Mermaid usage](https://mermaid.js.org/config/usage.html) and [parser architecture](https://mermaid.js.org/community/new-diagram.html): native parsing, database and rendering.
- [PlantUML command line](https://plantuml.com/command-line), [graph model](https://plantuml.github.io/plantuml/javadoc/net/atmp/CucaDiagram.html), [entities](https://plantuml.github.io/plantuml/javadoc/net/sourceforge/plantuml/abel/Entity.html) and [links](https://plantuml.github.io/plantuml/javadoc/net/sourceforge/plantuml/abel/Link.html): native model projection and renderer. The Java bridge was compiled against the named JAR, including APIs newer than cached Javadoc pages.
