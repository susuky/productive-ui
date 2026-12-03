# Design systems: keep a product coherent

## Extract before extending

Inspect the components and tokens that already ship. Sample a dense screen, an editing flow, a form, and a dialog. Look at computed styles as well as source variables; overrides often explain the visible inconsistency.

Capture only decisions that help the next change:

| Layer | What to identify |
|---|---|
| Foundation | Font families, type roles, semantic colors, spacing rhythm |
| Geometry | Content widths, control heights, radii, borders, elevation |
| Behavior | Focus, validation, selected state, saving, menu and dialog patterns |
| Composition | Navigation, task toolbar, list/detail relationship, responsive changes |
| Voice | Actual action names, error language, units and date conventions |

Reuse existing project documentation. If none exists and the change spans several screens, add one compact design note in the project's normal docs location.

## Resolve inconsistencies deliberately

Find the common case before making a shared token. Two buttons that differ because one is a toolbar control and one is a mobile primary action may need different roles.

Use semantic tokens such as text-secondary and action-danger. Keep primitive colors available behind those roles. Make component variants express behavior, such as selected or destructive, instead of a collection of unrelated color flags.

Test one changed token across its consumers. A darker secondary text color may repair a table while affecting a colored badge; check both.

## Give the product a point of view

Write a short direction based on the actual task and content, for example:

- Research notebook: generous reading measure, strong citation hierarchy, quiet navigation, precise annotations.
- Fleet console: restrained surfaces, tabular numerals, explicit status, compact controls, persistent selection.
- Learning studio: readable lessons, clear exercises, visible progress, expressive examples.
- Creative portfolio: memorable composition, high-quality imagery, deliberate display typography.

For a new direction, render two or three alternatives with identical content and required actions. Compare hierarchy, character, density, and first-action discovery. Pick one, then keep the related screens consistent. Change more than the accent color when exploring alternatives.

## Preserve the framework's strengths

Use the existing component library and its accessible behavior. Inspect supported variants before writing a custom control. Preserve existing routing, state management, and data fetching unless they cause the observed issue.

For cross-platform products, share brand roles and task language while keeping native navigation and control behavior. A desktop shortcut can accompany a visible action; a watch needs a short touch flow.

## Review a representative slice

Exercise the selected row, error, empty state, focused control, long title, and narrow layout. Confirm a component update reaches related surfaces and that exceptions are intentional.

A useful handoff names the changed design decisions and points to the components that implement them. Avoid creating a second design-system document that disagrees with the one the project already uses.

## Further reading

[Stitch Skills](https://github.com/google-labs-code/stitch-skills) informs extracting design context before iteration. [UI UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) and [Impeccable](https://github.com/pbakaus/impeccable) provide complementary approaches to retrieving and persisting product design decisions. Productive UI applies those decisions to a measured workflow.
