# Import and reframe an existing draw.io diagram

Read this when the user supplies an existing multi-page diagram and wants a clearer document, presentation, or updated diagram. Keep the source file, extract its meaning, then use [diagrams.md](diagrams.md) to choose content, structure, typography, brand and output format.

## Read the source

The portable extractor needs Python 3 and its standard library:

```sh
python3 <skill>/scripts/read-diagram.py workshop.drawio --list
python3 <skill>/scripts/read-diagram.py workshop.drawio --page id:intake --output intake.json
python3 <skill>/scripts/read-diagram.py workshop.drawio --page 0 --page 1 --output selected.json
python3 <skill>/scripts/read-diagram.py workshop.drawio.svg --page all --output all-pages.json
python3 <skill>/scripts/read-diagram.py workshop.drawio.png --page name:"Workshop intake"
```

Indexes are zero-based. Use `id:ID`, `name:NAME`, an index, or `all`; repeat `--page` for a chosen order. A multi-page file without a selection stops and lists its pages. A single-page file may omit `--page`. `--list` lists pages without decoding their cell content.

Accepted containers are ordinary or compressed `mxfile`, a bare `mxGraphModel`, SVG with its draw.io `content` attribute, and PNG with `mxfile` or `mxGraphModel` text metadata. PNG `tEXt`, `zTXt` and `iTXt` are read directly; Pillow is not required by the extractor. Compression follows the official URI-encoding → raw DEFLATE → Base64 page format.

## Use the extracted content

| JSON field | Use |
| --- | --- |
| `available_pages`, `selected_pages`, page `index/id/name` | State exactly which source pages informed the deliverable. IDs are local to a page. |
| `nodes` and `label/label_raw` | Use readable text for composition; retain the original HTML or literal label for editing and review. |
| `edges.source/target`, `arrows`, `direction` | Preserve relationships and arrow direction. An unspecified arrow remains unspecified until inspected in the source. |
| `groups`, `parent_id`, `children`, `ancestors`, `layers` | Preserve ownership and meaningful nesting. Do not flatten a team, phase or boundary into decoration. |
| `geometry` | Original parent-relative bounds, relative edge geometry, explicit points and offsets for interpreting the source. |
| `labels.owner_id` | Keep attached edge labels with their owning relationship. |
| `properties`, `visible`, `warnings` | Keep wrapper metadata, hidden ancestry and unresolved context visible to the agent. |

`object` and `UserObject` wrappers keep their original IDs, labels and custom properties. HTML labels have a readable text form and an unchanged raw form. Placeholder labels remain literal and produce a warning. A loose edge can have an explicit endpoint point; a missing referenced ID produces a warning with that ID.

Read the actual labels, branches and group memberships. Counts help find omissions; the source's meaning comes from its relationships and context. If a source page has the same name as another page, choose its ID or index.

## Reframe for the destination

1. Keep the original file and choose the pages explicitly. Write a short inventory of the decisions, handoffs or relationships that the audience needs.
2. Choose the reading order and group structure using `diagrams.md`. Explore structural alternatives when changing the story, ownership boundaries, or page format.
3. Build destination geometry from the extracted content. Use source IDs in your rendering data or `data-source-id` attributes so labels and endpoints stay traceable. The extractor supplies content and source geometry; the agent chooses the composition.
4. For a document, size text at the intended inline width and route branches where they can be followed. For a 16:9 presentation, reorganize the sequence and line wraps for the wider canvas. A tiny document diagram pasted onto a slide usually wastes the available reading area.
5. Record every omitted, renamed, merged or invented item. When no semantic content changes, say so and list the presentation changes: grouping treatment, routes, coordinates, palette, line wraps and masthead.
6. Open the actual SVG/HTML and raster output at their intended size. Inspect connector-label collisions, arrow direction, long labels, group boundaries and page edges. Correct the visible defect, then retain the final export.
7. When native editing is part of the request, open the retained or updated `.drawio` file in the native editor, select the pages and objects, edit and undo, and save a separate native copy. Reopen that copy and read the changed or preserved content.

Use the available official native editor for the editing replay. The [draw.io repository](https://github.com/jgraph/drawio) also documents a public test editor and local deployment options. Record the actual editor and version used with the saved file.

Use a renderer appropriate to the deliverable. A small source-specific coordinate map is often sufficient for two or three pages. Reuse diagram libraries or native editing when they fit the task; do not build a general layout engine to reframe a single document.

## Actual format failures

The CLI exits with status 2 and a specific message for ambiguous page selection, missing embedded diagram data, malformed compressed data, invalid XML, duplicate IDs or cyclic parents. Keep that result and request/use the original diagram file when the supplied image contains no editable diagram metadata. A screenshot can still guide a new drawing; record its labels and relationships through visible inspection.

## Sources

- [Official draw.io file format](https://www.drawio.com/docs/reference/file-format/): cells, wrappers, geometry, page compression, SVG and PNG metadata.
- [Official diagram generation reference](https://www.drawio.com/docs/reference/diagram-generation/): valid graph and multi-page structures.
- [Official embed protocol](https://www.drawio.com/docs/reference/embed-mode/): loading editable XML and receiving native save/export results.
