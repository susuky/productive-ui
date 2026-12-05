# Criterion ledger — frozen

Freeze: 2026-12-05T11:07:32.857312+00:00

| Product / criterion | Score | Positive evidence | Concrete cost | Primary evidence files under evidence/v08/daily-cold-20 |
|---|---:|---|---|---|
| Atlas / first look | 18 | Strong dark/light hierarchy, consistent spacing and active navigation, useful routine grouping | Long title dominates header at narrow width | atlas-01-first-desktop.png; atlas-session-1440x900-normal.png |
| Atlas / intuition | 16 | Continue training, record a set, settings Save/Cancel and explicit Save are discoverable | Save moves to history; adding/deleting a set is nested; no visible Undo observed for set deletion | atlas-09-authored-reopened.png; atlas-10-add-set-menu.png; atlas-11-delete-feedback.png |
| Atlas / space | 11 | Desktop routine rows remain readable; 2× fields can be reached and Cancel completes | 5,091px to first pending set at 320×568/2×; four-line settings heading; long note dominates initial viewport | atlas-mobile-2x-pending-set-reached.png; atlas-settings-320x568-2x.png; atlas-session-390x420-normal.png |
| Atlas / operations | 15 | Add/delete extra set, edit title/note, cancel rehearsal, record, Save, offline edit and local downloads completed | One rapid weight/reps update reverted; successful explicit slower correction required | events.jsonl commands 08 and 20; atlas-16-fresh-context-values.json |
| Atlas / retention | 15 | Fresh visible-login readback of title/note/offline50×11/RPE8; actual Markdown and PNG include corrected21×8 | Intended20×9 read back18×10 while RPE8 retained | atlas-14-fresh-login.png; atlas-16-fresh-context-values.png; downloads/atlas-export-1.md; downloads/atlas-export-2.png |
| Kanso / first look | 18 | Calm editorial shell, readable body, consistent green accent and tidy native export | Live canvas text ending differs from export | kanso-01-first-desktop.png; kanso-note-stable-1440x900-normal.png; downloads/kanso-board.png |
| Kanso / intuition | 17 | New note, title editing, save status and mobile More formatting → Undo all complete through visible controls | Drawing tools and export involve nested/icon entries | kanso-11-drawing-toolbar.png; kanso-14-export-menu.png; kanso-15-export-options.png |
| Kanso / space | 15 | Mobile board retains substantial canvas; mobile editing hides bottom navigation and keeps formatting available | Long note title occupies almost all first screen at2×; desktop note keeps list sidebar after board navigation | kanso-board-stable-390x420-2x.png; kanso-note-stable-390x640-2x.png; kanso-note-mobile-2x-end-reached.png |
| Kanso / operations | 17 | Original note, native shapes/text/arrow, Undo/Redo, cancel link, actual native import and PNG reopen | Live board shows22 where authored/exported text is22:41; export route needs exploration | kanso-12-native-authored-shapes.png; kanso-13-visible-undo-arrow.png; kanso-original-board-fresh-context-fit.png |
| Kanso / retention | 18 | Offline note, reload, empty-storage fresh context, actual .excalidraw reopen and PNG all retained authored content | Saved rendering discrepancy persists in fresh context although native data is complete | kanso-06-offline-edited.png; kanso-18-fresh-note-readback.png; kanso-19-actual-file-reopened.png; downloads/kanso-board.excalidraw |

## Input and measurement corrections

Automation selector failures are retained in events.jsonl and are not scored as user-facing failures: an existing textarea's accessible label included its content; Save changed Atlas route; the delete control used an explicit numbered aria-label; native radio SVG overlays required clicking the visible title-labelled tool; the board menu had a hidden duplicate heading; export text required scoping to the active board. Kanso Undo closed More formatting, so the menu was reopened before Link.

The first text enlargement method retained references to nodes that Excalidraw replaced. All raw failures remain. A test-only CSS method sampled every currently rendered element and applied absolute pixel sizes. The 1024px board changed toolbar nodes, so successive settled samples were captured with the enlargement stylesheet synchronously disabled for baseline sampling and restored before yielding; the final round had 572 samples and zero mismatch. This was a measurement correction, not an application change.

“Visible” font sampling includes rendered DOM elements (nonzero geometry, not display:none/visibility:hidden) plus HTML root, including scrollable content beyond the viewport. Each baseline fontSize and each numeric lineHeight is saved before absolute px ×2; line-height:normal remains normal. CSS transitions and animations were disabled by test-only style. Canvas-drawn native text is scene content, not a CSS font-size node.
