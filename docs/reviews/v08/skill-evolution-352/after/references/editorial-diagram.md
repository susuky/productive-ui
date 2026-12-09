# Inspect authored HTML and SVG diagrams

Use this route for a diagram written directly in HTML/CSS/SVG. Read its actual source and map the entities and relationships before changing the composition. The agent prepares the mapping; the user supplies the explanation they want the diagram to communicate.

## Open the actual authoring source

`read-diagram.py` uses Chromium to measure the original file, including its CSS, transforms, fonts and relative assets. It preserves the complete source text and passes measured records to the same overlap, containment, reference and route checks used by the native diagram adapters.

For an annotated SVG:

```sh
python3 <skill>/scripts/read-diagram.py publication.svg --format svg --review \
  --module-root /path/to/browser-tools --screenshot review/publication.png \
  --output review/publication.json
```

The browser tools directory needs Playwright and its installed Chromium. The SVG stays editable and is retained as `native_svg`; `--render-dir review` writes it as `page-0.svg`. Use the existing `export-diagram.mjs` to make an editorial HTML/SVG/PNG delivery.

An SVG with embedded draw.io data continues to use the draw.io adapter by default. Use `--format svg` for authored SVG.

## Map an existing file without editing it

Keep arbitrary HTML and SVG unchanged. Write a small sidecar that names the real nodes, their DOM selectors and explicit source relationships:

```json
{
  "id": "publication",
  "viewport": {"width": 1000, "height": 650},
  "nodes": [
    {"id": "draft", "selector": "#draft", "labelSelector": "#draft h2"},
    {"id": "review", "selector": "#review", "labelSelector": "#review h2"}
  ],
  "edges": [
    {"id": "submit", "selector": "#submit", "source": "draft", "target": "review"}
  ]
}
```

```sh
python3 <skill>/scripts/read-diagram.py publication.html --review \
  --editorial-map publication.map.json --module-root /path/to/browser-tools \
  --screenshot review/publication.png --output review/publication.json
```

Each selector identifies one existing element. Map every meaningful entity and relationship in the supplied diagram. Take the IDs and direction from its source or its accompanying explanation. Keep an unspecified relationship unspecified.

For a group containing several shapes, `boundsSelector` selects its actual enclosing shape. `labelSelector` selects the complete displayed label; `routeSelector` selects the path inside an edge group. Optional `groups` and `labels` arrays use the same records, with `parent_id` and `owner_id` respectively. These selectors are document-wide.

When authoring a new diagram, the equivalent attributes avoid a sidecar:

- Nodes and groups: `data-diagram-node="draft"`, `data-diagram-group="authors"`, and optional `data-parent="authors"`.
- Edges: `data-diagram-edge="submit" data-source="draft" data-target="review"`.
- Attached labels: `data-diagram-label="submit-label" data-owner="submit"`.

## Read the measured result and finish the diagram

Review uses document CSS pixels at the recorded viewport. HTML bounds and SVG routes share that coordinate system, including scale/translation. SVG routes sample their rendered length at up to 2 px intervals, with the existing 4,096-segment cap reporting its actual spacing.

Inspect `review.coverage`, `warnings`, and `diagnostics`. A missing selector is an unmeasured record. An unannotated file without a mapping returns partial semantic coverage. The result keeps all mapped records and the original source; hidden elements stay distinguishable from missing elements.

Correct an observed collision in the authoring source, then run the same mapping and viewport again. Compare the actual PNGs and trace every relationship. Inspect the finished figure at its article, slide or product width, including its smallest labels, arrowheads, color and visual hierarchy. The geometry report describes the measured checks; the rendered figure supplies the perceptual judgment.

For HTML containing real text and controls, deliver its original working package and capture the final state with `capture-design.mjs` when a portable snapshot is needed. Keep native HTML text and behavior in the authoring source.

The repository's [worked fixtures and browser regression](https://github.com/susuky/productive-ui/blob/main/scripts/read-editorial-diagram.test.py) exercise an annotated SVG, a deliberately broken SVG, an unannotated HTML diagram with a CSS transform, and missing mappings. They reuse the existing review engine.
