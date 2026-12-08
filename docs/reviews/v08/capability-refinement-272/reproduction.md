# Reproduction — capability272

Project root: `/home/nvidia/ping/productive-ui`

| Item | Exact location |
|---|---|
| Frozen candidate | docs/reviews/v08/capability-refinement-272/candidate/productive-ui |
| Frozen baseline copy | .artifacts/capability-refinement-272/baseline/productive-ui |
| Original baseline | docs/reviews/v08/skill-refinement-268/installed-skill/productive-ui |
| Native source/output evidence | evidence/v08/capability-refinement-272 |
| Runtime and external dependencies | .artifacts/capability-refinement-272 |
| Full original command/result sequence | evidence/v08/capability-refinement-272/native-session.jsonl |
| Durable task |86b6b189e105408f884c1874c12c3589 |
| Persistent control process |42d824a843ab45cfa9bdf13c5a7b8adf |

## Source audit

Set these variables from the project root. Use a fresh owned replay directory to keep the original evidence intact.

```sh
cap_root="$PWD/.artifacts/capability-refinement-272"
cap_evidence="$PWD/evidence/v08/capability-refinement-272"
cap_cli="$cap_root/tools/impeccable/node_modules/impeccable/cli/bin/cli.js"
cap_replay="$cap_root/replay"
mkdir -p "$cap_replay/original" "$cap_replay/corrected"
cp "$cap_evidence/sources/repair-board-before.html" "$cap_replay/original/index.html"
cp "$cap_evidence/sources/repair-board-after.html" "$cap_replay/corrected/index.html"
cp "$cap_evidence/sources/repair-board-DESIGN.md" "$cap_replay/original/DESIGN.md"
cp "$cap_evidence/sources/repair-board-DESIGN.md" "$cap_replay/corrected/DESIGN.md"
```

From each directory, run `node "$cap_cli" detect --json index.html` and retain stdout plus the exit code. Run the corrected version before adding the value policy. Then copy `sources/repair-board-value-policy.json` to the corrected project's `.impeccable/config.json`, rerun JSON, and run `detect --sarif index.html`. The original installation command and exact package dependency tree remain under runs/impeccable-dependency-install.json and the owned npm tool directory.

For the native hook replay, use the saved manifest/configuration and event input in `sources/repair-board-hook-manifest.json`, `sources/repair-board-hook-config.json`, and `runs/hook-before-input.json`. Point cwd/file_path at the replay file and use a fresh session_id. The configured command resolves the same CLI with `hook`; its environment paths in the manifest are owned272 directories. Retain native stdout and exit status. The exact configured command already executed is in `runs/hook-after-configured-command.json`.

For browser use, serve a copy of the repair board on an available owned port25500–25519, open a fresh dedicated profile, save a full instruction note, reload, and mark the other job ready. All original browser actions and observations are in native-session.jsonl and screens/source-*.json. No state injection is needed.

## Publication

Copy `exports/northline-profile.json`, `exports/repair-handoff.json`, `exports/render.cjs`, and `exports/repair-handoff.html` into a fresh replay publication directory. Run `node render.cjs` there to regenerate the editable HTML. The initial model/generator/HTML are retained separately as sources/publication-before-*; the explicit-attribute intermediate HTML is also retained.

The six upstream Python tool files and LICENSE are in:

```
.artifacts/capability-refinement-272/tools/diagram-design
```

The actual environment was:

```sh
export PYTHONPATH="$cap_root/python-deps"
export PYTHONDONTWRITEBYTECODE=1
export PLAYWRIGHT_BROWSERS_PATH=/home/nvidia/.cache/ms-playwright
export TMPDIR="$cap_root/tmp"
python3 "$cap_root/tools/diagram-design/scripts/mcp_server.py"
```

Use newline JSON-RPC on standard input/output. Send initialize with protocol2025-06-18, then notifications/initialized and tools/list. The complete original envelopes and outputs are in runs/mcp-session.jsonl. Call check with the HTML's absolute path; call render with that path and scale1; call export with the path and format png or pdf. Every request has jsonrpc2.0 and a unique numeric id.

To reproduce a self-contained SVG using the supported upstream CLI:

```sh
python3 "$cap_root/tools/diagram-design/scripts/export_svg.py"   "$cap_replay/publication/repair-handoff.html"   "$cap_replay/publication/repair-handoff.svg" --system-fonts
```

Open each requested native file. In the original run, SVG and PNG opened in Chromium; PDF was read by `pdfinfo` and `pdftotext`. The first MCP-generated SVG is retained separately; it contains a remote font import and was not opened.

Do not overwrite original result files to rerun a check. Save replay observations in the replay directory. Keep input, output, actual corrections, tool version, and the method used to open each file together.

## Scope and cleanup

The candidate package is documentation-only. It adds no dependency installer, copied engine or generic checking layer. Parent/root owns any later application or publication of the patch. All272 native resources were closed; consult evidence/runtime-resources-closed.json and evidence/resource-cleanup.json plus the control-process completion for exact termination.
