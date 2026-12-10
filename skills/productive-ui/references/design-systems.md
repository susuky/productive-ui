# Design systems: carry decisions into code

Routes: [Establish the product's direction](#establish-the-products-direction) · [Produce one reusable system for the first complete flow](#produce-one-reusable-system-for-the-first-complete-flow) · [Persist only the context that changes decisions](#persist-only-the-context-that-changes-decisions) · [Turn visual decisions into useful roles](#turn-visual-decisions-into-useful-roles) · [Keep composition and behavior coherent](#keep-composition-and-behavior-coherent) · [Worked recipe: extend an established queue](#worked-recipe-extend-an-established-queue) · [Finish the representative slice](#finish-the-representative-slice) · [Exchange a design system across pages and tools](#exchange-a-design-system-across-pages-and-tools) · [Carry editable Figma decisions into existing code](#carry-editable-figma-decisions-into-existing-code) · [Query a maintained design catalog](#query-a-maintained-design-catalog)

## Establish the product's direction

Infer the task, audience, content, and working rhythm from the request and project. Give the visual direction a concrete reason: a research notebook needs comfortable reading and precise references; an operations console needs comparable values and stable context; a creative portfolio needs memorable composition and strong imagery.

For a new product, choose a small set of decisions that can support its first complete flow: type roles, spacing rhythm, surface hierarchy, semantic color, and one distinctive compositional choice. Render realistic content before freezing tokens. If the direction is consequential, compare two compositions with identical content and actions, then commit to the stronger one.

For an existing product, inspect what actually ships. Sample the main workspace, an editing flow, and an overlay or form. Read source tokens, component variants, and computed styles. Find the common rule and the reason for exceptions. A small task can inherit a local convention; a cross-screen change needs a view of shared consumers.

## Produce one reusable system for the first complete flow

For a new app or cross-screen redesign, use [Brand production](brand-production.md#materialize-a-coherent-product-system) to emit DTCG tokens, production materials and actual state meanings. Apply them to the product's existing object and task structure. Infer the intent from the ordinary brief.

Name the object, the next available action, the facts needed to choose it, density and language. A document keeps its text and annotations; a schedule keeps time and placement; a comparison keeps aligned alternatives; a transaction keeps its steps and result. Generate materials independently of these structures.

Opt into the materializer's `--preview collection-detail` only when its `title/meta/value/state` fields fully express the actual collection/detail object. Supply actual records and state meanings, including a long title and a neighboring state. Use its `labels` for the product vocabulary. Otherwise apply the tokens directly to the actual working slice. Choose the page structure from the task; keep material selection independent.

Apply the output to the main journey and one adjacent surface. Keep product data, accessible primitives, routing and persistence in their existing owners. Perform the named first action, save a real change and reopen the result. Update shared roles from that product evidence.

## Persist only the context that changes decisions

Use the project's existing design documentation. When a new app or several-screen change needs durable context, keep one compact note in the normal docs location and link to the implementing code. Update that note after the direction has been rendered and exercised.

Example for a fictional reading workspace; substitute actual code paths:

```text
Task: collect sources, annotate a passage, resume reading.
Direction: quiet navigation, generous reading measure, precise citations.
Keep: selected source and reading position survive return navigation.
Type: body and annotation roles; tabular figures for page references.
Surfaces: canvas, raised editor, selected row; accent marks actions.
Geometry: one spacing rhythm; reader width expands only to its measure.
Behavior: source preview returns focus; failed notes retain their text.
Narrow: source list and reader become separate views with Back.
Code: styles/tokens.css; components/SourceRow; features/Reader.
Checked: selected row, long title, failed note save, narrow reader.
```

Keep actual token values and component APIs in code. Record the intended role, important exceptions, and relevant file location in the note. For a new app, the note captures the selected direction. For an existing app, it captures the established conventions and the specific decision being extended. Revise a stale note when observed code and the accepted direction have changed.

## Turn visual decisions into useful roles

Choose semantic roles such as text-primary, text-muted, surface-raised, border-control, action-primary, status-danger, and selection-background. Map these to the project's existing primitive palette and theme mechanism. Keep a short role set justified by the first complete flow, then extend it when another real use appears.

Treat text styles as roles with size, weight, line height, and intended context. Keep page titles, section headings, body text, field labels, metadata, and comparable numbers distinct through a deliberate hierarchy. Use [typography.md](typography.md) and [color.md](color.md) for detailed recipes.

Build component variants around intent and state. A destructive button, compact toolbar button, and selected navigation item have different jobs. Express those jobs in supported variants; preserve the accessible primitive underneath. For compound controls, define who owns the label, value, hint, error, focus ring, and hit area.

When modifying a shared token, inspect representative consumers against their real backgrounds. A stronger muted-text role may improve a table and alter a colored badge. Change the correct semantic role or local variant after seeing both.

## Keep composition and behavior coherent

Share navigation rhythm, action placement, field treatment, and return behavior across related screens. Keep secondary actions in the existing toolbar, menu, or relevant component. Reserve a permanent row for information or controls that earn that space during the main task.

Use the same product noun and action verb everywhere the operation is equivalent. Show the same saved, pending, selected, and unavailable meanings across components. Preserve units, time periods, ownership, and recovery language where they inform a decision.

Use the project's responsive and theme mechanisms. A narrow layout may change the number of panes while keeping the same selected object and action vocabulary. Dark mode needs role mappings for every real surface and state.

## Worked recipe: extend an established queue

An existing support queue has readable rows, recognizable status, and a useful detail pane. The request adds assignment.

Inspect the existing owner field and menu primitive. Reuse their type, control boundary, focus ring, and pending/error treatment. Add assignment to the current contextual action area. Keep owner identity in the data model and represent unassigned explicitly.

Exercise assignment from the list and detail pane, including a long name, selected row, keyboard route, failed write, and narrow layout. Ensure both views update from the same saved record. If the new control needs a compact variant, define it once and check its existing consumers. Record the new variant and code location in the established design note.

## Finish the representative slice

Inspect default, selected, focused, pending, error, and narrow states of the changed flow at normal viewing size. Check alignment, text hierarchy, surface transitions, and icon consistency together. Remove one-off overrides when the correct shared role now expresses the intent.

A useful handoff names the design decision, shows its rendered effect, and points to its code owner. Keep design context small enough that the next agent can apply it before making a change.


## Exchange a design system across pages and tools

When a reusable handoff is needed, keep a short MASTER.md for the direction and code owners, master.tokens.json for actual values, and a page token file containing only justified overrides. Use the project's existing documentation and stylesheet conventions. Leave unrelated pages on the master values.

Use the [DTCG 2025.10 format](https://www.designtokens.org/tr/2025.10/format/): colors carry colorSpace and components; dimensions carry value and px/rem unit; aliases retain the original token path. Optional org.productive-ui metadata maps a token to an existing CSS property through cssName. The token value remains standard DTCG data.

The bundled exporter writes merged DTCG JSON and CSS:

```bash
python scripts/export-design-system.py design-system/master.tokens.json --out design-system/generated/master
python scripts/export-design-system.py design-system/master.tokens.json --page design-system/pages/archive.tokens.json --selector ':root[data-design-page="archive"]' --out design-system/generated/archive
```

It supports sRGB color, dimension, fontFamily, fontWeight, number and duration, including aliases and inherited group types. Use the project's established compiler when other types are needed. CSS names default to the token path joined by hyphens; cssName preserves an existing name. Inspect the generated files before applying them.

Export the actual files, load them in a fresh environment or a second page, and compare computed colors, spacing, text roles and representative components. Verify that the overridden page changes while the ordinary page retains master values. Operate the associated action through Save, Undo and reload; read the original authored content after the change.

## Carry editable Figma decisions into existing code

Read the actual file, frame, variable aliases, styles and component properties with the available Figma tools. Retain their identifiers with the handoff. Reuse an appropriate library component and its supported variants; create a local component for a product-specific row. Bind semantic variables to actual fills, borders, spacing and radii. Use instances for repeated rows.

Map the changed component to its current code owner and event/data flow before editing. An archive action can reuse archiveNote(id) and its existing Undo callback. Keep note-opening and restore controls as sibling buttons. Use Code Connect mappings when the file has them; otherwise name the actual source component or function reused.

Compare the same component region at desktop and phone widths with the actual frame. Record platform font mappings and measured geometry, and inspect saved screenshots. Include long authored content and enlarged text, then exercise a real download and fresh-context readback. Keep the editable design, token files and source patch so the next agent can change the design and repeat the exchange.

## Query a maintained design catalog

Use UI UX Pro Max when a specific pattern, stack decision or broader token starting point would help. Read its current [search contract](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/blob/main/src/ui-ux-pro-max/scripts/search.py). Resolve the official `src/ui-ux-pro-max/scripts` and `data` together in the project's tool cache, preserving sibling modules and relative paths with the MIT notice. This Python tool dependency is separate from Skill installation.

Choose the operation that answers the current decision; the examples are alternatives:

```sh
python3 /absolute/tool-cache/ui-ux-pro-max/scripts/search.py "error summary validation" --domain ux --json
python3 /absolute/tool-cache/ui-ux-pro-max/scripts/search.py "keyboard focus" --stack react --json
python3 /absolute/tool-cache/ui-ux-pro-max/scripts/search.py "research reading workspace" \
  --design-system --tokens css --preview --output-dir /absolute/project/design-sources
```

Read the matched source rows and their relevance, then select the useful recommendation. The design-system operation emits CSS tokens and a preview; render the chosen values with the product's actual records before mapping them into its existing roles. For a retained upstream system, add `--persist` with an explicit project output directory. Keep existing design decisions when its master already exists.

Run domain, stack and design-system queries separately. `--domain` rejects `--stack` and `--design-system`; generation ignores `--stack`. Return to the implementation once the decision is resolved; report the operation and output actually used.
