# Maintained source tools and focused review

Choose the route for the current decision: [current browser implementation](platforms.md#retrieve-current-web-platform-guidance), [task accessibility](accessibility.md#finish-with-exercised-evidence), or [viewport inspection](measure.md#inspect-the-changed-layout-across-widths). Use Impeccable for source diagnostics or host feedback and Hallmark for its composition rules.

## Retrieve a focused review method

For a specialist pass, read the current upstream [better-accessibility](https://github.com/jakubkrehel/skills/blob/main/skills/better-accessibility/SKILL.md) or [viewport-audit](https://github.com/jakubkrehel/skills/blob/main/skills/viewport-audit/SKILL.md) method in the project tool cache:

~~~sh
review_route=viewport-audit
review_dir=".tools/ui-review/$review_route"
mkdir -p "$review_dir"
curl --fail --location "https://raw.githubusercontent.com/jakubkrehel/skills/main/skills/$review_route/SKILL.md" --output "$review_dir/SKILL.md"
curl --fail --location "https://raw.githubusercontent.com/jakubkrehel/skills/main/LICENSE" --output .tools/ui-review/LICENSE
~~~

Choose `better-accessibility` for changed semantics, input or focus; choose `viewport-audit` for changed width, wrapping or pane behavior. Retrieve a linked method file only when its component or browser operation is needed, retaining the same relative path, source URL and retrieval date. Read it fully and use the task's existing browser and evidence folder. These are maintained reference methods; Productive UI keeps the requested design scope and completes authorized repairs.

Execute the corresponding pass linked above. Keep one result per cause: **state and width → observed blocked or awkward action → source criterion → owning change → same-state replay**. Carry the original finding and screenshot through the repair.

## Run Impeccable's maintained engine

Read the current [CLI contract](https://raw.githubusercontent.com/pbakaus/impeccable/main/docs/CLI-CONTRACT.md) and [hook documentation](https://impeccable.style/docs/hooks/). Invoke its standalone `detect` or `hook` executable as a project tool dependency.

Resolve the executable or install a chosen release in the project's tool cache with its version and Apache-2.0 license. This executed example uses 4.13.2; refresh it from the official contract:

```sh
npm install --prefix .tools/impeccable --no-package-lock --ignore-scripts --no-audit --no-fund impeccable@4.13.2
audit_cli="$PWD/.tools/impeccable/node_modules/impeccable/cli/bin/cli.js"
node "$audit_cli" --version
node "$audit_cli" detect --list-rules --json
node "$audit_cli" detect --json path/to/component.html
node "$audit_cli" detect --sarif path/to/component.html > source-audit.sarif
```

The current [npm entry](https://github.com/pbakaus/impeccable/blob/main/cli/bin/cli.js) resolves the official platform engine from the installed package and its optional platform dependency. Keep that package installation intact. For interactive structural variants, prepare the upstream reference/tool package and use the same engine through [Live design](live-design.md#use-the-maintained-live-engine); inspect its actual command help and returned session contract.

Run against the changed source first. Retain the initial output, fix the source, and rerun the same target. Exit 0 means no primary findings, 1 an operational failure, and 2 findings. In CI, preserve that status while publishing the report. Read diagnostics before interpreting an empty report.

The engine parses HTML in a static environment and uses source patterns for CSS/JS. Use the existing rendered audit for active states, browser paint, reflow, keyboard operation, and saved outcomes. A URL target follows the engine's browser-dependent route; read its current contract before configuring it.

Treat style findings as decisions against the project's actual design context. Fix real contrast, typography, hierarchy, and behavior problems. When an established brand requires a flagged value, preserve the unfiltered output and document a narrow value policy through the engine's supported command:

```sh
node "$audit_cli" ignores add-value overused-font Arial --reason "Agent decision: the existing DESIGN.md specifies Arial for offline workshop controls."
```

Use the actual source of the decision in that reason. Keep unrelated findings active and replay the real control after the edit.

## Inspect a Hallmark composition

When Hallmark's material or composition rules fit the chosen direction, use its maintained [sloplint CLI](https://github.com/Nutlope/hallmark/blob/main/skills/hallmark/scripts/sloplint.mjs). Acquire the required scripts and MIT notice in the project's tool cache. Static analysis needs Node 18+; the rendered route also needs sibling `sloplint-render.mjs`, Chrome and the upstream [puppeteer-core setup](https://github.com/Nutlope/hallmark#install).

Choose the source or live-preview operation needed for the changed surface, using its actual scope:

```sh
node /absolute/tool-cache/hallmark/scripts/sloplint.mjs path/to/changed-source --scope app --json
node /absolute/tool-cache/hallmark/scripts/sloplint.mjs path/to/changed-source \
  --scope app --url http://localhost:3000 --json
```

Use the running product's URL; `--url` enables browser analysis. Parse JSON from stdout; the renderer writes screenshot locations to stderr, so keep the streams separate. Read the findings, process status and `summary.render` together: it reports `ran`, `off` or `not run: …`. Keep an unexecuted render path marked as such. Apply useful findings to the actual paint and replay the existing affected action. Choose rules against the product's design context; retain the selected engine's initial output and the correction.

## Attach an authorized project hook

For Impeccable host integration, reuse its maintained `hook` executable. Read the target host's current event, input, output, and exit contract; merge its project configuration with any existing hooks. Keep configuration at the requested scope.

For Claude Code, an authorized project setup can merge this shape into `.claude/settings.local.json`, replacing the executable path with the resolved absolute path:

```json
{
  "hooks": {
    "PostToolUse": [{
      "matcher": "Edit|Write",
      "hooks": [{"type": "command", "command": "node /absolute/tool-cache/impeccable/node_modules/impeccable/cli/bin/cli.js hook", "timeout": 30}]
    }],
    "Stop": [{
      "hooks": [{"type": "command", "command": "node /absolute/tool-cache/impeccable/node_modules/impeccable/cli/bin/cli.js hook", "timeout": 30}]
    }]
  }
}
```

Quote executable paths containing spaces. Enable the engine's project hook configuration according to its documented consent and rule settings; record the authorization that supports setup. The executed project used `hook.enabled: true`, `hook.consent: "accepted"`, `hook.perEditRules: "all"`, and `telemetry: false` in `.impeccable/config.local.json`. Use an existing host's normal permission flow when required.

Send a real changed file through the configured command with the host's native event envelope. Observe the host-specific output and exit code, then perform an actual correction and repeat. A standalone protocol replay demonstrates the command contract; a live host claim requires observing that host invoke it. Codex, Cursor, Copilot, Grok, and Hermes have different integration shapes in the upstream contract—read the selected host's section instead of transplanting the Claude manifest.

With only Productive UI installed, route any upstream hook message that names /impeccable audit or /impeccable hooks to the standalone CLI's documented detect/ignores commands. Those slash-command Skills require their own installation.

Keep tools, rule data and licenses in the project dependency cache. Productive UI chooses and corrects the design. Report the engine, target, output and browser or host actions actually run.
