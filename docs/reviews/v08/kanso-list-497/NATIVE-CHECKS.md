# Kanso 497 — narrow list row check

## Entry and matching state

Use two fresh accounts with the same original native workspace. Keep the original December workshop plan open in the right pane, then click **All notes / 所有筆記** in the navigation. Match the selected note from the reference route below. The first two list rows are the English handoff note and the December workshop working copy.

- Desktop viewport: 1440 × 900.
- List pane: nominal 280 px; the actual measured client width in the matched run was 277 px.
- Route: `/?view=list&scope=all&note=248070a7-c870-4b91-ae22-f84eb4868485`.
- Baseline: frozen 490 source.
- Candidate: 497 source with the one-line PREPARED.json change.

Reach the list through its native navigation button. The initial driver's direct query-URL navigation retained a hidden pane; clicking All notes reached the actual comparison state. Keep the import, order, selected note, width, and scroll position equal for the first pair. The reported collision is in the narrow desktop list pane. The original observation image is `evidence/v08/daily-products-cold-493/screens/kanso-overview-desktop.png`.

## Expected visual result

The title, excerpt, category, and time remain inside their own row. The horizontal separator sits below the metadata. The candidate removes the row's extra outer vertical padding; the open button retains its existing inner padding.

Capture the first rows, including the original handoff note and its working copy. Inspect the category and time at actual size.

## Exact owners and selectors

| Item | Selector or source position |
| --- | --- |
| Scroll container | `#workspace-note-list.note-list` |
| Virtual row | `#workspace-note-list .note-row[data-list-note-id]` |
| Stable note identity | Row `data-list-note-id`; button `data-note-id` |
| Open button | `.note-open[data-note-id]` within the row |
| Measured copy | `.note-row-copy` |
| Title | `.note-row-title > span` |
| Metadata | `.note-row-meta` |
| Category and date | `.note-row-meta > span`, `.note-row-meta > time` |
| Separator | Row `::after`; absolute bottom border |
| Row measurement | Frozen `src/App.tsx`, lines 3407–3442; copy plus button padding at 3428–3431 |
| Virtual placement | Frozen `src/App.tsx`, line 4149; row identity at 4151 |
| Row copy markup | Frozen `src/App.tsx`, lines 4247–4256 |
| Separator owner | `src/styles.css`, lines 443–449; inline inset override in `src/workspace-modern.css`, line 410 |
| Changed declaration | `src/workspace-modern.css`, line 564 |

Read each visible row's title, metadata, row, and open-button rectangles together. For the bottom border, subtract the computed `::after` border-bottom width from `row.bottom` to locate the separator's top edge. Compare metadata bottom with that edge. Selected rows may render a transparent separator; their row boundary is still useful.

The same row can render across several virtual windows. Identify observations by the full `data-list-note-id` value when checking that the list reaches all imported notes.

## Normal operation check

1. Record first-screen row geometry and an actual screenshot on both builds.
2. Scroll the list in ordinary increments to the bottom. Check metadata against each row boundary and titles against adjacent rows throughout the visible windows.
3. Confirm all 38 imported notes are reachable and the final row can be opened.
4. Open an existing note from the list, return to All notes, and reload normally. Confirm the same original content remains available.
5. Spot-check the list at 390 × 844 and open a note. Verify readable row metadata, normal tap access, and no horizontal overflow.

A concise receipt should record the actual viewport and pane width, visible-row collision counts, minimum metadata clearance, distinct notes reached, normal navigation/reload outcome, and selected frame paths.
