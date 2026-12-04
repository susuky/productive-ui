# Design systems: carry decisions into code

## Establish the product's direction

Infer the task, audience, content, and working rhythm from the request and project. Give the visual direction a concrete reason: a research notebook needs comfortable reading and precise references; an operations console needs comparable values and stable context; a creative portfolio needs memorable composition and strong imagery.

For a new product, choose a small set of decisions that can support its first complete flow: type roles, spacing rhythm, surface hierarchy, semantic color, and one distinctive compositional choice. Render realistic content before freezing tokens. If the direction is consequential, compare two compositions with identical content and actions, then commit to the stronger one.

For an existing product, inspect what actually ships. Sample the main workspace, an editing flow, and an overlay or form. Read source tokens, component variants, and computed styles. Find the common rule and the reason for exceptions. A small task can inherit a local convention; a cross-screen change needs a view of shared consumers.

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

## Related approaches

[Stitch Skills](https://github.com/google-labs-code/stitch-skills), [UI UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill), and [Impeccable](https://github.com/pbakaus/impeccable) offer additional design-system and refinement workflows.
