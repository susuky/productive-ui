# Diagrams: make relationships easy to follow

## Choose the structure from the question

| Question | Useful form | Main risk |
|---|---|---|
| What happens next, including failure? | Flowchart or state diagram | Happy path hides recovery |
| Who communicates with whom, in what order? | Sequence diagram | Too many participants make time hard to follow |
| Which parts own or contain others? | Hierarchy or architecture view | Boxes imply relationships that do not exist |
| What depends on what? | Directed graph | Crossings obscure the important dependency |
| How do two options differ? | Table or paired schematic | Decorative arrows add no comparison |
| How do quantities change or divide? | Chart with explicit scales | Shape or area exaggerates the difference |

Write the question and the relevant entities before drawing. Preserve the actual relationship direction, state names, and boundaries from source material.

## Compose around the important path

Choose a reading direction and keep it consistent. Align comparable nodes and use spacing to group related entities. Use a containing region when ownership or boundary matters; leave out a wrapper that repeats a heading.

Keep edge paths clear of labels. Prefer short labels on edges for actions and noun phrases on nodes for entities. Separate frequent flow from rare recovery through placement and line treatment.

For dense graphs, select the relevant neighborhood or split into overview and detail. A huge diagram scaled until text is tiny is a failed reading experience.

## Use a coherent visual language

Give node shapes, colors, line types, and arrowheads stable meanings. Keep decorative shadows and gradients away from small labels. Reserve emphasis for the relationship being explained.

Match diagram typography and semantic colors to the surrounding product. Give selected nodes a clear state and ensure edges remain distinguishable in dark mode. Pair color with labels or line patterns where meaning requires it.

Use native SVG or a diagram library already present in the project when precision and interaction matter. Use Mermaid when its supported layout expresses the relationship clearly. Pick the renderer from the deliverable and the relationship being shown.

## Make interactive diagrams operable

Provide keyboard selection, readable names, and a visible focus state. Keep a discoverable reset or fit-to-view action near the canvas controls. Offer a list or details route for important information.

Preserve the user's viewport when data updates. Distinguish selecting a node, dragging it, panning, and editing a label. Verify stored node positions and edges after reload when the product supports editing.

On touch, use deliberate handles or modes where panning conflicts with dragging. Keep essential actions reachable without hover.

## Validate meaning and rendering

Trace a real path from start to result, then trace a failure or branch. Check labels against the source. At the delivered size, read every important label without enlarging the whole page.

Resize the view, inspect edge crossings, and select long names. Export using the intended output format and inspect the exported result.

A good before/after preserves entities and relationships while making the key path easier to find. Show the same graph and viewport.

## Design influence

[Diagram Design](https://github.com/cathrynlavery/diagram-design) emphasizes editorial hierarchy and purposeful relationships. This chapter applies those ideas to product diagrams with working controls and observable task outcomes.
