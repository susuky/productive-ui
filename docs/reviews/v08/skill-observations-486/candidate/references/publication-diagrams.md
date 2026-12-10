# Branded publication diagrams

Use this route for a diagram that needs a reusable brand profile, a suitable publication form, and editable source plus checked exports. Keep the user's ordinary task as the entry point.

## Choose the form and carry the brand

Read the project's tokens, typography, existing examples, and output destination. Save a small project-local profile with the actual colors, font families, line weights, spacing, and title/caption roles. Use the same profile when regenerating the diagram. Keep its editable model and renderer beside the output so a later change can move a node, change a label, or update the brand.

Consult the current [Diagram Design catalogue](https://github.com/cathrynlavery/diagram-design) and read only the selected type's reference plus the [primitive guide](https://raw.githubusercontent.com/cathrynlavery/diagram-design/main/skills/diagram-design/references/primitives-core.md). Choose by the relationship: a swimlane for responsibility and handoffs, a sequence for messages over time, or another listed form when its semantics fit. The current README links the type files and can supply the catalogue when a directory API is rate limited. Preserve the retrieved reference and date rather than inventing an available type.

Use [profiles](https://raw.githubusercontent.com/cathrynlavery/diagram-design/main/skills/diagram-design/references/profiles.md), [style guide](https://raw.githubusercontent.com/cathrynlavery/diagram-design/main/skills/diagram-design/references/style-guide.md), and [output specification](https://raw.githubusercontent.com/cathrynlavery/diagram-design/main/skills/diagram-design/references/output-spec.md) for the relevant production details. Apply the brand in the project output and local profile. Preserve the installed reference files.

Prefer semantic SVG text, groups with stable IDs, and explicit node/edge data. Include a title, description, reading order, and a useful text equivalent. Keep complete domain meaning in the model even when the visible label needs a shorter line or a deliberate break.

## Prepare the complete publication workflow locally

Use the installed preparation command for regular publication work. It lists the current type catalogue and retrieves selected references, brand/profile guidance, import rules, the maintained tools and their licenses in one project directory:

~~~sh
python3 scripts/diagram-workspace.py catalog handoffs
python3 scripts/diagram-workspace.py prepare --type swimlane --type sequence   --out project/.tools/diagram-design
~~~

Read the selected type and the project's actual brand profile. The prepared directory includes a local catalogue, `SOURCES.json`, shared primitives, semantic patterns, profile/style/output guidance, four format-specific import guides, and the upstream check/render/export and import scripts. Continue from those local files. Run `prepare` again when intentionally refreshing the dependency; the returned source list records the actual retrieval time.

Read the selected type's complete method for additional helpers and templates. Keep those dependencies in their original relative layout with the package notices before claiming that specialized check.

For `--type schedule-network`, preparation also retains the repository's schedule verifier, its two sibling modules, its maintained tests and three examples under `type-tools/schedule-network/`. This preserves the repository layout expected by that verifier:

~~~sh
python3 project/.tools/diagram-design/type-tools/schedule-network/scripts/verify-schedule-network.py project/schedule.html
~~~

At initial preparation, run the retained `verify-schedule-network.py --all` and `test-verify-schedule-network.py` from that same scripts directory. For a delivered diagram, run the verifier on its actual path, inspect the recomputed fields and follow the rendered precedence links. Use this specialized checker for the bounded schedule format described in the selected reference; preserve the existing native schedule model and its complete meaning through the [schedule route](schedule-networks.md).

Keep named brand profiles in the project's existing design directory, separate from the tool cache. Reuse the same profile for the next diagram; changing a client or publication selects that client's saved profile. Preserve the supplied fonts, palette and typography hierarchy. Carry the complete source model and profile into the delivery so a later update can change a relationship or value and regenerate the same output.

For imported diagrams, read [diagram import](diagram-import.md) and the prepared source-format guide before translating. Retain original IDs, labels, edges, groups, ordering and complete semantic values; keep the original file alongside the editable result. Inspect a visible source/result comparison and the recipient's requested export. A structural correction belongs in the editable model so its native source and exported formats agree.

Deliver the model, profile, self-contained working HTML/SVG, requested PNG/PDF and an existing short project note that names the actual regeneration command. Open the exported files at their intended size, then make one meaningful source correction and regenerate the affected formats. This checks the normal next use of the package.

## Add explanatory motion when the relationship needs it

For ordered explanation or an explicit animation request, prepare the same selected type with its motion assets:

```sh
python3 scripts/diagram-workspace.py prepare --type sequence --motion \
  --out project/.tools/diagram-design
```

Read the acquired `references/animation.md` and build from `assets/template-motion.html`. Keep its controller and control attributes intact; replace the diagram's complete semantic content and IDs. The prepared `assets/` and `scripts/` directories remain siblings so `self_check.py` can read the canonical template.

Operate Play, Pause, Previous, Next and Replay. Inspect complete static output, no-script content and reduced-motion behavior. Export the complete frame through the same existing export tools.

```sh
python3 project/.tools/diagram-design/scripts/self_check.py project/diagram.html
python3 project/.tools/diagram-design/scripts/export_svg.py \
  project/diagram.html project/diagram.svg --system-fonts
```

The installed package's self-checker owns this workflow. Repository contribution scripts use a different directory tree; keep them with their original repository when that work is requested.

## Use the upstream check, render, and export tools

The maintained [MCP server](https://raw.githubusercontent.com/cathrynlavery/diagram-design/main/skills/diagram-design/scripts/mcp_server.py) also runs directly from its Python source. The preparation command retrieves these production files into the project tool cache with the upstream MIT license: `mcp_server.py`, `self_check.py`, `verify_geometry.py`, `export_svg.py`, `export_png.py`, and `export_pdf.py`. Record the fetched source URL/date and upstream package version. This dependency route needs no additional installed Skill or global host registration.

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

Each request also needs the MCP transport's JSON-RPC version and unique request ID. The observed export formats are `svg`, `png`, and `pdf`; exports are written beside the HTML. Preserve the first response, correct the editable source, and rerun the affected check and render. Read the finding text and problem count: a successful MCP transport response can still report diagram problems. Close the server when the work is complete.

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
