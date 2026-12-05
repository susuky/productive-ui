# Diagram adapters 29 — implementation and evidence plan

Extend the existing read-diagram entry so a plain request to read and review an existing diagram can use its native format. Preserve original source files, complete source strings, source IDs, group membership, bound text and connector relationships. Use official parsers/renderers; record their actual versions. Unknown syntax or unsupported model types must produce an explicit diagnostic and non-success status, never an empty clean result.

## Acceptance

1. Existing draw.io page selection, embedded containers, raw HTML labels and compressed-page behavior remain available.
2. Excalidraw reads the actual JSON element model, including originalText/text, groupIds, containerId, boundElements and start/end bindings.
3. Mermaid uses the installed official parser's semantic model and actual SVG renderer. Supported model types are stated from operated evidence.
4. PlantUML uses its official Java model and SVG export. Original aliases, native UIDs and parent groups remain distinguishable.
5. Geometry findings state the source and measured coverage. Source coordinates and rendered text/layout are recorded separately. Unmeasured text or routing is explicit.
6. Original multilingual fixtures cover long labels, nested groups, bound text, directed edges, original whitespace and intentional invalid geometry. Syntax errors, duplicate IDs, dangling references and unsupported diagram types retain their failure outputs.
7. The actual native consumer renders the preserved source. Any intentional change is a separate file with a field/relationship comparison.
8. Deliver focused executable tests, exact CLI examples, source diffs, logs, render artifacts and a public manifest. Root owns SKILL.md, package configuration, integration and commits.

## Scope

Owned installable paths: read-diagram.py, necessary diagram adapter/review sidecars and diagram-import.md. Evidence: evidence/v08/diagram-adapters-29. Report: docs/reviews/v08/diagram-adapters-29. Private dependencies and browser profiles: .artifacts/diagram-adapters-29.

The earlier ordinary-cold-25 phase1/phase2 and builder-followup seals remain unchanged.
