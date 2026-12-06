# Kanso cold 106 — Phase 1 preregistration

Registered: 2026-12-06T19:12:44.804762+00:00

This record precedes the first browser navigation. Judge only the frozen frontend. No shipping skill, frontend implementation, builder narrative, other review, score or patch is consulted.

## Fixed scoring

| Dimension | Points | Standard |
| --- | ---: | --- |
| Core authoring | 25 | Write and revise long multilingual notes; Undo/Redo, save/reload and attachments preserve text and context. |
| Navigation and information | 15 | Locate, organize, search and switch notes; understand notebooks, tags and links with little effort. |
| Data trust, portability, offline | 20 | Native round trip preserves authored content and structure. Offline relaunch retrieves notes and attachment bytes. |
| Accessibility and responsiveness | 20 | Keyboard and touch support the core journey at four viewports and both text scales; text is readable and controls reachable. |
| Visual craft | 15 | Coherent first impression, hierarchy, density, typography, spacing and state clarity for everyday use. |
| First use | 5 | A new user understands the workspace and creates a useful first note without instructions. |

World-class requires **90/100 or greater, at least 80% in every dimension, and no blockers**. Daily adoption requires **80/100 or greater**, core authoring at least 80%, and no reproducible data loss. Scores remain independent judgment; passing scripts does not automatically earn points.

## Blockers

- Reproducible saved content, attachment-byte or authored-relationship loss/corruption through ordinary editing, reload or native export/import.
- A primary authoring or retrieval action cannot be completed in a required viewport/text-scale combination.
- Essential editor, navigation or dialog controls cannot be reached or dismissed by keyboard.
- Offline relaunch cannot retrieve saved notes and downloaded attachments when the UI promises local/offline availability.

## Evidence and bounded matrix

P0: irrecoverable content loss/corrupt export. P1: core workflow blocked/silently wrong. P2: repeated friction, misleading state or significant readability/layout issue. P3: isolated polish issue. Each deduction identifies original action, observed outcome and retained evidence; initial failures stay recorded.

Create original realistic multilingual notes, notebooks, tags, links and attachments. Edit the middle of a long note with native keyboard actions, Undo/Redo, save and reload. Native export/import uses a fresh browser profile. Compare complete source text, IDs, relationships, ordering and actual attachment bytes, without hashes. Explicitly compare owner/path/timestamp differences; judge their user impact.

Inspect actual screenshots at 1440×960, 390×844, 320×568 and 390×480 in normal and true text 2x. Each state samples list-to-note, middle/tail access and a representative edit/menu/navigation. Root remains 16px, zoom 1, native appearance unchanged. All nonroot HTML/SVG numeric computed font-size and line-height, including dynamic elements, are doubled. Any native-select measurement limitation is disclosed exactly.

Close the entire browser before offline testing; set offline before the first navigation and retrieve saved content/attachments. Seal Phase 1 before reading broader references or the shipping skill.
