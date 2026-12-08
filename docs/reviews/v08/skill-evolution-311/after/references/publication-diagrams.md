# Branded publication diagrams

Use this route for a diagram that needs a reusable brand profile, a suitable publication form, and editable source plus checked exports. Keep the user's ordinary task as the entry point.

## Choose the form and carry the brand

Read the project's tokens, typography, existing examples, and output destination. Save a small project-local profile with the actual colors, font families, line weights, spacing, and title/caption roles. Use the same profile when regenerating the diagram. Keep its editable model and renderer beside the output so a later change can move a node, change a label, or update the brand.

Consult the current [Diagram Design catalogue](https://github.com/cathrynlavery/diagram-design) and read only the selected type's reference plus the [primitive guide](https://raw.githubusercontent.com/cathrynlavery/diagram-design/main/skills/diagram-design/references/primitives-core.md). Choose by the relationship: a swimlane for responsibility and handoffs, a sequence for messages over time, or another listed form when its semantics fit. The current README links the type files and can supply the catalogue when a directory API is rate limited. Preserve the retrieved reference and date rather than inventing an available type.

Use [profiles](https://raw.githubusercontent.com/cathrynlavery/diagram-design/main/skills/diagram-design/references/profiles.md), [style guide](https://raw.githubusercontent.com/cathrynlavery/diagram-design/main/skills/diagram-design/references/style-guide.md), and [output specification](https://raw.githubusercontent.com/cathrynlavery/diagram-design/main/skills/diagram-design/references/output-spec.md) for the relevant production details. Apply the brand in the project output and local profile. Preserve the installed reference files.

Prefer semantic SVG text, groups with stable IDs, and explicit node/edge data. Include a title, description, reading order, and a useful text equivalent. Keep complete domain meaning in the model even when the visible label needs a shorter line or a deliberate break.

## Use the upstream check, render, and export tools

The maintained [MCP server](https://raw.githubusercontent.com/cathrynlavery/diagram-design/main/skills/diagram-design/scripts/mcp_server.py) also runs directly from its Python source. Retrieve its six sibling files into an external project tool cache and retain the upstream MIT license: `mcp_server.py`, `self_check.py`, `verify_geometry.py`, `export_svg.py`, `export_png.py`, and `export_pdf.py`. Record the fetched source URL/date and upstream package version. This dependency route needs no additional installed Skill or global host registration.

Use a Python environment with Playwright and its Chromium runtime. Reuse an available browser installation when compatible; follow Playwright's normal installation instructions when the project needs one. The executed dependency pair was Python Playwright 1.65.2 and the matching existing Chromium. Launch the server with that interpreter:

```sh
python3 /absolute/tool-cache/diagram-design/scripts/mcp_server.py
```

Connect over standard input/output, initialize the MCP session, send `notifications/initialized`, then inspect `tools/list`. Invoke the actual schemas returned by the running server. The executed interface accepted:

```json
{"method":"tools/call","params":{"name":"check","arguments":{"path":"/absolute/project/diagram.html"}}}
{"method":"tools/call","params":{"name":"render","arguments":{"path":"/absolute/project/diagram.html","scale":1}}}
{"method":"tools/call","params":{"name":"export","arguments":{"path":"/absolute/project/diagram.html","format":"png"}}}
```

Each request also needs the MCP transport's JSON-RPC version and unique request ID. The observed export formats are `svg`, `png`, and `pdf`; exports are written beside the HTML. Preserve the first response, correct the editable source, and rerun the affected check and render. Close the server when the work is complete.

## Inspect the rendered result and native exports

Make text size, font family, node geometry, and paint explicit SVG attributes where the selected upstream checks expect them. Its static text-fit check skips CSS-controlled typography/layout. A clean result for such text leaves rendered fit unresolved: inspect the browser's actual bounds and the picture at its intended size. Keep the original content, first output, and actual correction visible in the development evidence.

Open the rendered diagram and follow every edge. Read the longest label, inspect crossings and container edges, and compare the profile's color/type relationships with the source product. Fix the model, geometry, or wrapping while keeping the meaning. Recheck after the real source edit.

For a self-contained SVG with system fonts, use the upstream exporter's supported flag:

```sh
python3 /absolute/tool-cache/diagram-design/scripts/export_svg.py diagram.html diagram.svg --system-fonts
```

The observed MCP `export` schema has no font option and its SVG path inserts a remote font import. Choose the standalone flag when offline use or system fonts are part of the output. Keep this choice in the export command; avoid an unrelated post-processing framework.

Deliver the editable model/profile/HTML or SVG together with the requested publication formats. Open the actual SVG, PNG, and PDF files using their normal consumers; inspect paint, dimensions/pages, text, and links relevant to the destination. Record PDF tagging separately when accessibility is required. The executed PDF exporter produced an untagged document, so an accessible-PDF request needs a suitable tagged-document workflow.

Use the existing [diagram workflow](diagrams.md) for ordinary native diagram work and imports. This route adds the upstream publication catalogue and maintained production tools when the output needs them.
