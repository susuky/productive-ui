# Diagrams: make the important relationship visible

For an existing draw.io, embedded SVG or PNG source, read [Diagram import](diagram-import.md). Extract its pages and relationships before changing the explanation; keep the editable original and inspect the actual document or slide exports.

For a client-facing project schedule, activity durations and dependencies, or a request to show which delays affect completion, use [Schedule networks](schedule-networks.md). Calculate from the editable source and show every equally critical branch.

For a directly authored HTML or SVG figure, use [Editorial diagram inspection](editorial-diagram.md) to measure its actual DOM without converting its source.

## Choose the form from the question

Write the question, entities, and relationships before drawing. Preserve the actual direction, state names, ownership, and quantities from the source. When the source leaves a relationship unspecified, keep it unspecified.

| Question | Form to use | Composition decision |
|---|---|---|
| What happens next, including recovery? | Flowchart or state diagram | Main path on one axis; recovery beside it |
| Who communicates in what order? | Sequence diagram | Participants across the top; time downward |
| Who owns or contains each part? | Hierarchy or architecture view | Group by meaningful ownership boundary |
| What depends on what? | Directed graph | Dependencies between layers; emphasize the relevant route |
| Which work controls the finish? | Schedule network | Keep durations, float and every critical branch visible |
| How do alternatives differ? | Comparison table or paired schematic | Align equivalent parts and annotate the difference |
| How do quantities change or divide? | Chart with explicit scale | Encode the actual magnitude consistently |

Choose a table when exact pairwise comparison carries the answer. Choose a diagram when topology, branching, or order carries it.

## Keep an editable model and choose a renderer

For a product graph, retain stable node IDs, visible labels, entity types, edge endpoints, relationship labels, and meaningful grouping separately from layout coordinates. Use the project's existing model when present.

Use Mermaid for compact, text-maintained relationships whose automatic layout reads well. Use SVG or an existing graph library for exact geometry, selected states, custom routing, or direct editing. Use HTML plus SVG for an editorial diagram that combines precise relationships with live text and controls. Keep the editable source with an exported image.

Generated imagery suits atmosphere and illustration. Draw exact labels, arrows, axes, and values with editable geometry.

## Compose a route, then the supporting detail

Start with the relationship the reader needs to understand. Align its nodes along a consistent reading direction. Place rare branches to the side and return them clearly to the correct point. Group entities only when a boundary communicates ownership, location, or scope.

For a precise SVG starting layout, try 160 × 56 unit nodes, 24–40 unit gaps, 16 unit labels, and 1.5–2 unit strokes. Inspect their final displayed size: shrinking a large viewBox also shrinks its text. For a README or article, render the export at the actual host column width and inspect its smallest labels there. Choose the diagram width, type and routing together so that embedded view is the finished reading experience. Wrap longer labels into measured lines and expand nodes before squeezing type.

Route edges between explicit boundary ports. Keep arrowheads outside the target label, leave space for the marker, and route around neighboring nodes. Give edge labels a clear segment with a few units of breathing room. Resolve crossings by moving layers, routing through reserved channels, or separating overview and detail.

Use shape, color, and line style consistently. A dashed line should have one stated meaning. Give the selected path stronger contrast; let context remain legible. Use a legend only for conventions the labels and structure do not already explain.

## Worked example: a publication workflow

The source states: a draft goes to review; review either publishes it or requests revisions; revisions return to review. Make the approval route vertically legible, with the revision loop beside it:

```mermaid
flowchart TD
  accTitle: Publication workflow
  accDescr: Drafts enter review. Approval publishes them. Requested revisions return to review.
  Draft["Draft"] --> Review["Review"]
  Review -->|Approve| Published["Published"]
  Review -->|Request changes| Revisions["Revisions"]
  Revisions -->|Resubmit| Review
```

For an operating product, distinguish the current state and available action. For a handbook explaining responsibility, group the same states by author and reviewer ownership. Preserve all four states and each transition while changing the visual explanation.

Mermaid's [accessibility syntax](https://mermaid.js.org/config/accessibility) supplies SVG titles and descriptions. Give the surrounding document a concise explanation of the key relationship; include a structured textual route when the diagram contains detailed information people need to access independently.

## Make an editorial diagram feel authored

Give the diagram a visual hierarchy derived from the explanation: the main route, its supporting context, and secondary annotations. Use one shared type system and a small set of entity roles. A clear entry, strong group alignment, and deliberate whitespace can make a complex relationship immediately legible. Use a short title that states the question or finding; put detailed prose beside the relevant region rather than inside every node.

For a layered architecture, first list the real entities and edges. Arrange the main request route on one axis, place storage or control-plane relationships in separate lanes, and reserve channels for returning edges. Draw and inspect the main path before adding secondary relationships. Share a common baseline and node geometry among equivalent entities. Make a boundary mean ownership, deployment, or trust; label that meaning where it affects interpretation.

When a narrow screen cannot preserve readable labels, reflow the relationship or show an overview with selectable detail. Keep the source topology unchanged. A reader should recognize the main route in the first view and reach the detailed explanation without hunting through tiny text.

### Worked source-to-export inspection

For the publication example, record exactly four nodes and four transitions, including the two distinct outcomes from Review. In SVG, put Draft, Review and Published on the main axis; put Revisions beside Review, with separate outgoing and returning edge channels. Center edge labels in their own clear segments. Preserve the same meaning in the compact Mermaid source.

Before delivery, trace each source transition against its rendered arrow and inspect the diagram at the intended reading size. Export the real file, reopen it, and check the outer viewBox, fonts, long labels and arrowheads. In a product, also select the revision loop and return to the overview. Correct topology, clear hierarchy and usable export belong to the same delivered diagram.

## Refine a mature diagram

A working dependency viewer may already have excellent typography and controls but place sixteen equally emphasized nodes in a circular layout. If the user is investigating one failed service, keep the existing visual system and arrange that service, its upstream dependencies, and its affected consumers in layers. Emphasize the selected route and show other edges quietly.

Preserve relevant entities and relationships. If groups are collapsed, show their scope and provide an obvious expansion action. Keep the user's pan, zoom, and selection when data updates; reserve fit-to-view for an explicit command or initial framing.

## Make interaction and export feel complete

Put fit, reset, and zoom in the existing canvas toolbar. Support keyboard selection, readable names, a visible focus state, and a route to node details. Distinguish selecting a node, dragging it, panning, and editing its label. On touch, use handles or explicit modes where these gestures conflict. Keep essential actions available without hover.

For editable graphs, change an edge, rename a long node, move a connected node far enough to change its edge routing, save, and reload. Use the format’s native bindings for attached arrow labels and node text; verify that labels follow their owning edge or node and remain clear of the new route. Verify the resulting model and positions. Open the delivered file in a fresh native editor as well as its browser preview; its initial camera should frame useful content. Exercise the format’s supported view state through real import and reopen. Export to the requested format and inspect the actual file: labels, arrowheads, clipping, background, and page dimensions. Keep labels selectable in SVG where possible.

For a native canvas editor, use the existing binding model and history. Move a connected selection across an overlapping object: the original edge endpoints and attached labels should keep their meaning. Exercise pointer drag, touch drag, single arrow keys, modified keys and held-key repeat, then the visible Undo/Redo controls and keyboard equivalents. Treat a held gesture as one native history action and separate deliberate key presses as separate actions. Also resize and rotate a connected object, and edit its bound text. Retain the first export the interface permits, then its settled and reopened exports. Imported geometry remains authored data while fonts load; complete measurements only for text actually edited in the current session. Exercise cold new-text authoring as well as restoration, because a repair that preserves one can break the other. Compare the complete native records after each action and its reversal, including geometry, endpoint IDs, label ownership and grouping. Keep the original import normalizations and every failed comparison visible. If native history needs a repair, target the observed capture or binding path and replay partial selections and remote updates through the editor's existing behavior.

Trace the main path and a branch against the source, then read the delivered diagram at its intended size. Reject overlapping labels, ambiguous arrows, unexplained line meanings, or an overview that requires tiny text. Compare before and after with the same graph and viewport.

Design influence: [Diagram Design](https://github.com/cathrynlavery/diagram-design) emphasizes editorial hierarchy and precise HTML/SVG composition. These recipes apply those ideas to editable product diagrams and concrete user tasks.

The operated [Kanso native case](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/kanso-refinement-40/REPORT.md) retains both failures: host-wide measurement changed imported geometry on first export; removing all measurement then clipped newly authored text. The final scope follows actual native text editing and preserves every original scene field.
