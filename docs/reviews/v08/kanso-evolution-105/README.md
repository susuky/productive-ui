# Kanso evolution 105 — action consistency and readable overview

## Result

The isolated candidate repairs reviewer 99's two observed deductions: inconsistent copy/backlinks entry points and the oversized attachment excerpt in the narrow overview. A real pointer obstruction discovered during the short-phone replay is also repaired with the parent's explicit authorization.

TypeScript and the production build pass. The same original reviewer 99 native ZIP was imported through the product into independent baseline and candidate profiles. All workspace fields, IDs, ordered arrays, relationships, native documents, version files and attachment bytes survive the replay and native export. The only raw export differences are the export timestamp and the attachment's remapped storage filename.

The original review remains **96.4/100** with its original deductions. This document records a subsequent implementation and its evidence.

## Delivery

- [Source patch](source.patch)
- [Changed manifest](changed-manifest.json)
- [Structured results](../../../../evidence/v08/kanso-evolution-105/results.json)
- Full source preimages: `.artifacts/kanso-evolution-105/before/`
- Full candidate files: `.artifacts/kanso-evolution-105/candidate/`
- Built candidate: `.artifacts/kanso-evolution-105/dist-candidate/`
- Native replay evidence: `evidence/v08/kanso-evolution-105/`

The six changed files are frontend files. The actual Kanso source files remained byte-for-byte equal to their saved preimages at **2026-12-06 18:55:05 UTC**. All writes for this work are in the three 105 artifact directories. No actual product source, backend, database, environment, configuration or git state was modified.

## Changes

| File | Change and resulting behavior |
| --- | --- |
| `src/App.tsx` | Move the existing header copy-link action next to backlinks, close its menu after copying and return focus to the menu trigger. Wire the row backlinks action to its selected note, clear an unrelated pinned context and focus the panel close button. |
| `src/components/NoteRowMenu.tsx` | Add the single-note backlinks action immediately after copy. Reuse the existing context menu keyboard and dismissal behavior. |
| `src/lib/workspaceNotes.ts` | Add an overview-specific excerpt function. Prefer native attachment captions, remove a repeated opening heading, omit a cold catalog's attachment address/name pair, and limit ordinary overview text to 96 Unicode code points. The existing shared `listExcerpt` function stays unchanged. |
| `src/components/KnowledgeDesk.tsx` | Use the overview excerpt and mark search match excerpts separately. Full titles remain unchanged. |
| `src/components/knowledge-desk.css` | Cap ordinary overview excerpts at two lines. Search match excerpts use their complete context and visible overflow. |
| `src/components/workspace-layout.css` | Let the compact context panel occupy the full working area above the variable-height toolbar; give its header controls 44 × 44 px minimum targets. |

The excerpt transformation is presentation-only. When full native blocks are already loaded, the equipment note shows **器材點交標記：錄音機箱 02。**. The cold catalog uses **器材借用 錄音機 × 2：借用社區大學。**, without the raw attachment address or repeated filename. The implementation adds no eager document fetch.

## Operated action paths

### Header and row menus

In frozen 98, header copy was inside **整理**, while backlinks was in the main menu. The candidate puts the existing copy action directly before backlinks. The explicit header copy path is now two activations: open the note menu, choose copy; the previous path required opening the submenu as a third activation.

Both header and row copy produced the correct long-note URL:

`http://127.0.0.1:23999/?note=818f23fc-1dcf-482f-be87-18d5c584ce4c`

Header copy returned focus to **筆記操作**. Row copy used the row's target note even while another note was active, then returned focus to its original row trigger.

The new row backlinks action was tested while the equipment note was pinned. It opened the long note's relationship context, cleared the previous pin, showed the correct incoming checklist relation and focused **關閉面板**. Closing returned focus to the visible **筆記操作** trigger when the overview row was no longer visible.

Keyboard selection of the row action was exercised with Home and ArrowDown, followed by Enter. At 390 × 480 with true 2× text, the focused backlinks action occupied y = 419–471 px inside the 480 px viewport. The row menu retained its existing scroll and focus behavior.

Opening the incoming relation with Enter navigated to the checklist's source block. Clicking the checklist's native editor link returned to the full long note. The native editor anchor's direct `.focus()` plus Enter attempt did not navigate; that original observation is retained separately.

Evidence: `before-header-menu.json`, `before-copy.json`, `before-row-menu.json`, `after-header-menu.json`, `after-header-copy.json`, `after-row-copy.json`, `after-row-backlinks.json`, `after-row-panel-close.json`, `after-short-row-menu.json`, `after-link-navigation.json`.

### Narrow-phone copy

At 320 × 568 with true 2× text, the header copy item had a 208 × 53.09 px visible target. Hit testing reached the intended item, a real pointer click copied the correct URL, and focus returned to **筆記操作**.

Evidence: `after-phone-header-copy.json`.

## Overview geometry

The same imported equipment note was opened and returned to the overview before each comparison. Full title text and title height were preserved.

| Viewport | Text scale | Frozen 98 card height | Candidate height | Reduction |
| --- | --- | ---: | ---: | ---: |
| 1440 × 960 | Normal | 93.296875 px | 93.296875 px | 0 px |
| 390 × 844 | Normal | 105.90625 px | 85 px | 20.90625 px |
| 320 × 568 | True 2× | 349.53125 px | 220.8125 px | 128.71875 px |
| 390 × 480 | True 2× | 215.71875 px | 172.8125 px | 42.90625 px |

The 320 px card is 36.8% shorter. Its full attachment caption occupies two readable lines. The next note begins within the first screen instead of the raw filename consuming most of the view.

The long-note search query `END-海風-2026` retained exactly the same match excerpt before and after. At 390 × 480 true 2×, the result card remained 306.625 px tall and its complete match excerpt remained 171.625 px tall. Selecting it navigated to the same final native block and displayed the matching tail.

Evidence: `before-layout.json`, `after-layout.json`, `before-search.json`, `after-search.json`, `after-search-navigation.json`, `after-cold-overview.json`.

Selected images:

- [Frozen 98, 320 px true 2×](../../../../evidence/v08/kanso-evolution-105/before-overview-320x568-2x.jpg)
- [Candidate, 320 px true 2×](../../../../evidence/v08/kanso-evolution-105/after-overview-320x568-2x.jpg)
- [Candidate desktop](../../../../evidence/v08/kanso-evolution-105/after-overview-1440x960-1x.jpg)
- [Candidate phone](../../../../evidence/v08/kanso-evolution-105/after-overview-390x844-1x.jpg)

## Discovered short-phone blocker and repair

The first 390 × 480 true 2× replay exposed a real obstruction. The context panel started at y = 52 px with z-index 45, while the enlarged toolbar was 86 px tall with z-index 50. The panel's 32 × 32 px close button was behind the toolbar. A normal pointer click timed out because the toolbar intercepted it.

The retained records are `after-short-close-obstructed.json`, `after-short-close-obstructed.jpg` and the raw timeout in `failures.ndjson`. Keyboard close still worked in that state.

The parent authorized the additional `workspace-layout.css` change. The compact panel now begins at y = 0, sits above the toolbar and has a 44 × 44 px close target. Both final pointer replays passed:

| Viewport, true 2× | Close target | Pointer hit | Result after close |
| --- | --- | --- | --- |
| 390 × 480 | x 331, y 7, 44 × 44 px | Intended close control | Same long-note URL, all 4,300 characters, visible 44 × 44 px **筆記操作** focus |
| 320 × 568 | x 261, y 7, 44 × 44 px | Intended close control | Same long-note URL, all 4,300 characters, visible 44 × 44 px **筆記操作** focus |

The clicks used ordinary pointer interaction, with no forced click. Evidence: `after-phone-panel-replay.json` and [final short-phone panel](../../../../evidence/v08/kanso-evolution-105/after-short-panel-390x480-2x.jpg).

## Preservation results

The source fixture is reviewer 99's complete `workspace-before.zip`: four notes, two authored notebooks plus the default notebook, three tags, one native relation, one attachment and five saved versions.

The three comparisons all pass:

1. Original fixture → frozen 98 replay export.
2. Original fixture → final candidate replay export.
3. Frozen 98 replay export → final candidate replay export.

Direct recursive comparison covers every workspace field and **124 ordered array paths**, including notes, blocks, IDs, notebook ordering, tags, links, aliases, metadata, settings and version records. Array order is preserved.

The only raw JSON differences are `exported_at` and `attachments[0].path`. Each exported attachment was matched by its original attachment ID. Its actual storage-path mapping is recorded in the result before normalization.

The ZIP member inventory and ordering also match after this storage-path mapping. Direct file comparisons cover:

- Four native document binaries: exact bytes.
- Five version binaries: exact bytes.
- Original PNG attachment: exact 68 bytes.
- Four Markdown notes: three byte-exact; the equipment note becomes exact after the same attachment storage-path replacement.

Full visible editor text is identical before and after: **4,300 / 97 / 116 / 166 characters**. The attachment loaded successfully. Reload retained the long note, final block URL and all 4,300 characters.

Evidence: [native comparison](../../../../evidence/v08/kanso-evolution-105/native-preservation.json), `before-ui-content.json`, `after-ui-content.json`, `after-reload.json`, `before-workspace.zip`, `after-workspace.zip`. The comparison script is `.artifacts/kanso-evolution-105/compare_native.py`.

## Measurement and build

True 2× measurements reuse reviewer 99's constructed CSSStyleSheet method. All non-root elements, including SVG, receive exactly twice their original computed font size and line height. Root font size remains 16 px, zoom remains 1, and native appearance remains unchanged. Every dynamic menu, panel and search state is measured again against its original proportions. No editor DOM attributes are changed.

All final scale checks have zero font/line-height errors and zero appearance errors. Page scroll width equals viewport width in the four recorded overview comparisons.

The thin stage copies source and shared files and reuses the existing `node_modules`, `public`, `scripts` and `server` through symlinks. Build configuration files are copied unchanged. Final commands:

```text
node /home/nvidia/ping/kanso/node_modules/typescript/bin/tsc --noEmit --project /home/nvidia/ping/productive-ui/.artifacts/kanso-evolution-105/build-stage/tsconfig.json
node /home/nvidia/ping/kanso/node_modules/vite/bin/vite.js build --outDir /home/nvidia/ping/productive-ui/.artifacts/kanso-evolution-105/dist-candidate --emptyOutDir
```

TypeScript exits 0 in 1.10 s; Vite exits 0 in 3.03 s. Build warnings about large chunks and the dependency's `use no memo` directive are retained in `source-build.json`.

The initial typecheck failed because the thin stage omitted the existing server modules imported by frontend types. Adding the read-only server symlink resolved it. The initial failed result and intermediate passing builds are retained.

Other actual harness corrections are preserved in `harness-corrections.json`: non-PTY input EOF, an export helper trying to close Settings after native export had already closed it, and a TIME_WAIT port preflight after the owned runtime stopped. The native anchor Enter observation is retained as described above. Full commands and output are in `commands.ndjson`, `failures.ndjson` and `raw-browser-observations.log`.

## Integration and resource state

Use `source.patch` with the saved six preimages for the parent's precise integration. The full candidate files provide the final source. `prepare.py` records initial staging; `candidate/` and `source.patch` contain the completed changes. The stored final stage can be rebuilt with `python3 .artifacts/kanso-evolution-105/build.py`.

Owned browser and runtime processes are closed, the PTY worker exited 0, and all owned runtime/profile directories are removed. Ports 23999 and 24000 are free. Shared port 19544 remains listening. Final `df -P /` reports **76%**, below the 80% limit. See `final-state.json`.
