# Low Tide print handoff

Open `swimlane.html` in a browser. It is a self-contained offline handoff. `swimlane.svg` is the editable vector export; `swimlane.png` is the 2400 × 2560 image export.

The responsibility lanes identify Mira Chen, Rowan and Tern Press. The correction loop retains the same reservation. The expiry route releases that reservation, and the full client note remains at the bottom. On a narrow screen, use **Read handoff** for the complete text version, or scroll within the diagram. Both work with native browser controls.

## Edit the next job

Edit `model.json`: title, quantity, people, reservation, approval deadline and client note. Preserve the blank line inside the note by keeping its JSON newline escapes. The brand is stored separately in `profile.json`.

Run this command from this folder with Node.js:

```sh
node render.mjs model.json .
```

The renderer uses only Node's built-in modules and writes self-contained HTML. Open the regenerated `swimlane.html`. The two sequence files are the retained comparison direction.

## Regenerate native exports

The maintained Diagram Design tools are a named dependency. The review acquired them with Productive UI candidate453:

```sh
python3 docs/reviews/v08/skill-refinement-453/candidate/scripts/diagram-workspace.py prepare --type swimlane --type sequence --out .artifacts/source-cold-459/diagram-design
```

From the project root, the executed SVG command was:

```sh
.artifacts/source-cold-459/python/bin/python .artifacts/source-cold-459/diagram-design/scripts/export_svg.py evidence/v08/source-cold-459/refined/swimlane.html evidence/v08/source-cold-459/refined/swimlane.svg --system-fonts
```

Use the same paths for the next-job folder when exporting that version. `--system-fonts` keeps the SVG self-contained. Check HTML with the maintained `self_check.py --offline` command.

PNG rendering and export use Python Playwright 1.65.2 with a compatible Chromium. The actual maintained MCP server is `diagram-design` 1.0.0, launched with the Python environment that contains Playwright. After MCP initialization and `tools/list`, the executed PNG operation is:

```json
{"method":"tools/call","params":{"name":"export","arguments":{"path":"/absolute/path/to/swimlane.html","format":"png"}}}
```

The MCP transport also requires `jsonrpc: "2.0"` and a request ID. The tool writes the PNG beside the HTML. Native SVG and PNG files were opened offline in the review.

## Completed continuation

The original brief uses 120 copies, reservation LT-14DEC, slot 14 December 2026 10:00–12:00 UTC and approval by 12 December 2026 17:00 UTC.

The separate `next-job` fixture was actually regenerated with 144 copies, reservation LT-15DEC, slot 15 December 2026 10:00–12:00 UTC and approval by 13 December 2026 12:00 UTC. The complete original note survived unchanged. Both native export paths ran successfully; the new SVG has the new reservation and quantity and contains neither old value.

The first compositions and failed checks remain in the review evidence. Candidate453 was not changed.
