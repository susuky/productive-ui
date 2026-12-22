# Layout: give work the screen

[Workspace](#find-the-space-that-matters) · [Height](#spend-height-deliberately) · [Hierarchy](#build-hierarchy-with-fewer-containers) · [Composition](#choose-the-composition-from-the-task) · [Sizing](#size-panes-from-the-content) · [Mobile](#adapt-to-short-screens-and-phones) · [RTL](#compose-and-operate-right-to-left-work) · [Checks](#finish-checks)

For a platform's grid, spacing or adaptive pane decision, start with the [original system manuals and examples](official-layout-systems.md).

## Find the space that matters

Identify the primary working region before changing CSS:

| Product | Working region | Supporting controls |
|---|---|---|
| Editor | Document or canvas | Formatting, navigation, properties |
| Support console | Conversation and reply composer | Assignment, status, customer details |
| Record browser | Result table and selected record | Search, filters, batch actions |
| Analytics | Plot and comparison context | Time range, grouping, series |
| Transcript tool | Readable transcript | Playback, language, search |

Compare the region's usable height with the viewport at the same zoom.
Exclude obscured content under sticky bars and overlays.
When multiple regions contribute to the task, measure them separately.

A useful comparison might say:
"At 1440 × 900, the document begins at y = 132 after removing two repeated headers."
Fill in the values from the rendered interface.

## Spend height deliberately

Use a compact app header and one task toolbar where the task permits.
Place the screen title, useful scope, and actions on the same row.
Let advanced filters expand on demand.
Keep persistent warnings only while they change the user's next action.

For every permanent horizontal band, ask what decision it enables.
Merge bands with the same purpose.
Remove standalone rows for duplicate buttons, repeated navigation, and decorative summaries.

Compose the empty account, first saved object and populated workspace deliberately. Use one primary creation entry. On a short phone, put the first real result ahead of repeated headings, zero-value summaries and secondary utilities. In a sparse form, keep Save beside the completed work instead of stretching the container to a distant footer. Compare the first usable frame and the next actual action with the same content and text size.

Give sustained writing the remaining unobstructed viewport height. Measure the editor’s bottom edge as well as its starting position while real prose already requires scrolling. In repeated collections, bound artwork by its visual role and keep the complete identity, deciding facts and action together. Compare a genuinely long title with neighboring ordinary records; check whether decorative cover text or repeated full titles expand the card, tree and list at the expense of the working content.

Preserve the primary content's scrolling.
Use independent pane scrolling only when the panes support different simultaneous tasks.
Keep a visible relationship between a selected list item and its detail pane. A contextual outline earns a pane when it contains destinations. Release that space for plain content, and restore the outline when headings return; keep creation and the true empty state reachable.

## Build hierarchy with fewer containers

Use alignment and spacing before adding a border or background.
Avoid placing every heading, metric, paragraph, and table inside its own card.
Reserve containers for separate interaction units or independently meaningful sections.

Use consistent widths for recurring columns.
Align numeric columns for comparison and keep units clear.
Use consistent line height and a predictable selected-row treatment.
Allow long content to wrap where reading it is part of the task.
Truncate only when the full value is reachable by focus, touch, or opening the item.

## Choose the composition from the task

- **List → detail:** keep a stable list and detail region on wide screens; navigate between them on narrow screens.
- **Editor:** keep the document central; place properties beside it or behind a contextual control.
- **Table:** retain columns needed for the primary decision; offer secondary details without hiding the row's identity.
- **Form:** group fields by the decision being made; keep labels visible; place errors with their field.
- **Dashboard:** put the question, relevant value, and comparison close together; demote unrelated totals.

Use the task's reading order as the DOM order.
Avoid CSS arrangements that make keyboard focus jump around the visual layout.

## Refine a mature interface

Write down the successful visual decisions before editing: the document's reading measure, the navigation rhythm, the semantic colors, or the relationship between a chart and its value. Carry them through the changed flow.

Inspect the full composition at normal viewing size, then inspect the changed component in its active state. Ask whether the primary object has enough space, whether the hierarchy is intentional, and whether a first-time user can recognize the next action. Use actual long titles and populated records.

Increase a navigation pane's width when truncated identities prevent recognition. Combine related metadata before reducing type size. When moving filters into a menu, retain a visible selected state and a direct clear action; compare the extra filter-opening action with the browsing benefit.

Choose a visual change from the task: an editable property should resemble the other fields, a selected chart date should have a persistent marker, and a library should make document identity readable. Keep the product's strong typography and surface language.

## Size panes from the content

Size navigation from its rendered labels, with a bounded intrinsic track and wrapping where needed. Check enlarged text with the root layout dimensions unchanged as well as with browser zoom: a rem-based rail can pass a root-font check while individual enlarged labels still overflow. Measure the search field and long-contact header at that actual state; preserve the full identity through its existing details entry.

Use the minimum readable list and detail widths to choose a breakpoint. If a 280 px list, a 520 px detail pane, and surrounding navigation no longer fit, switch to a list/detail route. Preserve the selected item and return location.

In a flex or grid shell, give shrinking content `min-width: 0` and scrollable children `min-height: 0`. Keep scrolling on the intended region. A useful two-pane starting point is:

```css
.work { display: grid; grid-template-columns: minmax(16rem, 22rem) minmax(0, 1fr); }
.work > * { min-width: 0; min-height: 0; }
.records { overflow: auto; }
.detail { overflow: auto; }
```

Choose independent pane scrolling only when the task uses both panes. A reading page usually benefits from one scroll. Preserve the DOM order when changing visual composition.

For tables, pin identity only when it helps comparison and does not consume the narrow screen. Keep a visible path to secondary columns or row details. Check sticky headers against dialogs and tooltips.

## Adapt to short screens and phones

Test a short desktop viewport as well as a wide one.
Remove ornamental height before reducing the working region. In an editor, identify the object once: a repeated large title, subtitle and editable name field can consume the first phone frame. Keep a compact accessible heading and show the useful fields immediately.
Allow controls to wrap or move into a meaningful menu.
Keep the main action reachable when the software keyboard is open.

On phones, choose which pane is active. Make the selected-row treatment agree with that state; a fresh list should not imply an opened detail that the person has never selected.
Make returning to the list preserve filters and location.
Use touch targets and spacing appropriate to the expected input.
Keep all primary actions usable without hover.
Test text enlargement and long translated labels.

Inspect how much width each sibling actually retains after text enlargement. A status should wrap as readable words, while a secondary action moves into its existing menu before it compresses that status into a one-character column. Let form actions share the available width with flexible columns and wrapping labels; a minimum button width must fit the smallest supported dialog. Keep icon hit areas usable without making every decorative dimension grow with the root font. Reopen expired-session, completed-work and open-dialog states as well as the default screen.

WCAG 2.2's target-size minimum uses 24 × 24 CSS pixels with defined exceptions.
For important touch controls, aim for the larger 44 × 44 target.
Use actual hit areas, not just icon dimensions.
Source: [W3C target size guidance](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html).

## Compose and operate right-to-left work

For Arabic, Hebrew, Persian, Urdu or an explicit RTL request, identify the reading direction and the next decision before choosing a composition. Inspect a complete mixed-direction record: prose, Latin identifiers, quantities, times, punctuation and a useful correction. Choose a representation whose navigation and sequence keep their meaning in that direction.

For catalogue discovery, the [maintained UI UX Pro Max search contract](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/blob/main/.claude/skills/ui-ux-pro-max/SKILL.md) accepts `--rtl` for `style` and `product` searches; `--rtl=full` selects fully compatible entries. Inspect `rtl_level`: check the affected components for `partial`; when a `caveats` result depends on LTR reading, choose an adaptable alternative for a strict RTL brief.

| Decision | Implementation and operated check |
|---|---|
| Document, layout and focus | Set the actual `lang` and `dir="rtl"` in markup. Use logical start/end alignment, margins, padding and inset properties. Keep DOM order in task order; inspect the resulting visual and Tab sequence together. |
| Mixed-direction content | Give a known opposite-direction phrase its own `dir`; wrap unknown inserted inline content in `bdi` or an existing element with `dir="auto"`. Use `dir="auto"` for free text where its own content decides direction. Keep numbers, IDs and authored strings in their original logical order. Inspect parentheses, signs, units and adjacent counts. |
| Navigation and icons | Mirror back/forward and text-direction symbols according to their meaning and platform conventions. Keep physical-direction arrows, logos, photographs, clocks and universal marks faithful to their subject. Prefer the component/icon library's supported directional variant. |
| Carousels, progress and motion | Keep the item's identity and logical sequence stable. Make Next/Previous, swipes, keyboard behavior, endpoint labels and movement agree with logical start/end. A detail arrives from its owning edge. Exercise both endpoints and a reversed action mid-transition, including reduced motion. |
| Charts and timelines | Choose axis direction from the quantity, chronology and domain convention. Align ticks, legend, selection, tooltip and keyboard/touch inspection with that decision. Preserve each value, date and identity; read the first, last and selected observations after a locale switch. |

Use [W3C structural direction](https://www.w3.org/International/questions/qa-html-dir), [inline bidirectional markup](https://www.w3.org/International/articles/inline-bidi-markup/) and the target platform's [RTL guidance](https://developer.apple.com/design/human-interface-guidelines/right-to-left) for the specific mapping.

Operate the same full record in both supported directions: open, correct mixed text, copy it to an ordinary text field, Undo/Redo, Save and reload. Compare the complete values and punctuation; inspect the actual rendered selection, glyphs, narrow layout and enlarged text. Record the per-component direction choices beside the existing implementation note.

## Finish checks

- The first screen shows meaningful work and its entry point.
- Primary controls remain visible at the intended screen size.
- Secondary actions share an existing toolbar or menu.
- Text and focus remain readable with the chosen density.
- Long names and larger data sets preserve the layout.
- Resizing does not detach a dialog, tooltip, or selected item from its context.
- The mobile keyboard does not cover the field or action needed to finish.


## Preserve recognition as the layout narrows

Before composing a repeated-use list, name the few facts that let someone decide which item needs action. A shift might need time and assigned person; an inbox might need sender and unread state; a reading queue might need progress and the saved place. Keep the deciding facts visible beside the item at every supported width. Hiding them can make a compact-looking list require one extra opening per item. Compose the values together: align columns on wide screens and use a compact metadata group on phones. Repeated field names can become a shared heading or an accessible name when the visible meaning is already clear. A new fact does not automatically need another row. Remove duplicate identity, optional metadata and decorative framing first.

Compare candidate compositions using the same next decision. If one requires extra openings just to recover those facts, repair it before choosing between its colors, type or surfaces. Place the frequent action near the edited field or selected item; use a distant persistent footer when it solves a real scroll or keyboard problem.

On the first phone frame, inspect the actual work visible below stable navigation. The header should orient the person once. A second department, brand or operations masthead needs a distinct navigation job to earn its space. Carry visual character through the content and active state.

## Domain-anchored workbench sidebars

When a persistent rail helps people move among several working areas, give each zone a job. A compact tool may only need its current record and one action. Candidates for a larger workbench:

1. **Identity & single top entry**: Pair the workspace mark with **one** primary entry matched to the workflow—a high-contrast creation CTA (`+ New ... ⌘K`), an inline command search (`⌘K`), a 2–3 way segmented scope switcher, an inverted dark header cap with embedded lookup, a project hero card, or a live telemetry/mini-calendar hero.
2. **Core navigation with live counts**: Keep 4–6 primary items with a subtle tonal active pill and right-aligned `tabular-nums` counts or solid unread badges.
3. **1–2 domain-anchored working modules**: Fill the middle with live task context instead of empty folders—an indented active tree with guide lines, pinned toggleable workflow/model cards, a quota/funnel progress meter, a 24h micro-histogram or sparkline report list, low-stock/closing queues, or today's compact agenda with attendee stacks.
4. **Pinned operational footer + account**: Anchor one real status module above the profile row (mini waveform player, spend/credit meter, carrier pickup ring, revision preview card, or local-time/integration strip)—never a decorative upsell box.

**Guardrails**:
- Use a dual-rail split (`44–52px` dark icon rail + `220–240px` light panel) only when switching across distinct top-level workspaces; otherwise keep a single `240–280px` rail.
- Enforce `>= 12px` (`0.75rem`) minimum text size on section labels, counts, and timestamps, `tabular-nums` on all right-aligned figures, and `>= 24px` (`>= 44px` on touch) hit targets on inline switches, play buttons, and nav rows.
- Collapse the rail when it would squeeze the actual work. If a drawer fits the flow, expose its open state (`aria-expanded`), let Escape close it and return focus to its trigger.
