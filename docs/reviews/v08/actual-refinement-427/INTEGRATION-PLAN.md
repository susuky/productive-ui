# Integration 427 — port plan

## Outcome and scope

Use frozen 419 as the complete source base. Keep its Index reading/editing composition and paragraph navigation. Port the useful work from 406, 409, 415 and 424 through local source hunks. The intended deliverable is one daily-use Kanso build, with two complete native continuation outputs preserving their separate histories.

Task: `d3b941ffb40640759f2d91536667ca28`. Reserved runtime range: 29000–29019, display X427. The current phase is file-only preparation; execution starts only when root allocates its managed-controller slot.

## Frozen inputs

| Purpose | Read-only input |
|---|---|
| Complete base source | `evidence/v08/novice-builder-419/kanso-source.tar.gz` |
| Base source overlay inspected | `.artifacts/novice-builder-419/candidate/source` |
| Base build for matched comparisons | `evidence/v08/novice-builder-419/kanso-build.tar.gz` |
| 419 design and actual work record | `docs/reviews/v08/novice-builder-419/RESULT.md`, `FRAME-PAIRING.md` |
| 406 useful behavior and local patch | `docs/reviews/v08/novice-builder-406-fresh/RESULT.md`, `portable-product.patch` |
| 409 native alias changes | `docs/reviews/v08/actual-refinement-409/source.patch` |
| 415 functional changes | `docs/reviews/v08/actual-refinement-415/RESULTS.md`, `source-changes.patch` |
| 424 measured space corrections | `docs/reviews/v08/actual-refinement-424/PORTING.md`, `evidence/v08/actual-refinement-424/targeted-refinement.patch` |
| Primary complete working input | `evidence/v08/actual-refinement-424/final-native-workspace.zip` — 42 notes, 160 versions, 25 attachments, 1 draft |
| Independent continuation input | `evidence/v08/novice-builder-419/natives/final-working-workspace.zip` — 37 notes, 142 versions, 25 attachments, 1 draft |

All paths are relative to `/home/nvidia/ping/productive-ui`. Earlier frozen material remains unchanged. The independent 426 review is outside this task and has not been read.

## Useful behavior relative to 400

| Origin | Behavior retained | Port location |
|---|---|---|
| 406 | Find within the current note; next/previous matches; Escape returns to the editing selection | New `DocumentFind.tsx` and CSS; local `App.tsx` insertion |
| 406 | A search/deep-link jump applies on first arrival; back/reload then respects the later reading position | Local `App.tsx` and `NoteSurface.tsx` hunks |
| 406 | Compact mobile Format/history controls and translated Find text | App, DocumentFind CSS, 7 locale entries |
| 409 | Current titles and native saved aliases participate in note search and graph search, with exact-match ordering | `server/store.mjs`, `server/graph-view.mjs` |
| 409 | Relationship selection follows the current server result IDs and ordering; cached titles only label those results | `GraphLinkForm.tsx` |
| 409 | The six native formatting controls fit a narrow editor; native paragraph-style options remain available | `writer-controls.css` |
| 415 | Expanded formatting occupies the existing document flow and reveals the selected text without replacing the selection | `FormattingMore.tsx`, new `working-controls.css` |
| 415 | Capture body/files scroll within the modal and its existing Save action remains reachable | `working-controls.css` |
| 415 | Command-palette dates use the product's selected locale | `CommandPalette.tsx` |
| 424 | History Restore occupies the existing header; the mode bar stays visible; the mobile dock yields its space while history is open | App, VersionContent, writer-controls |
| 424 | Mobile result excerpts show two lines while retaining the entire result value and note | daily-reading |
| 424 | Notebook metadata uses its existing grid column width | daily-reading |
| 419 | Index composition, light rail, sans title, white continuous page and paragraph map | Keep the 419 design files and their order |
| 419 | Native semantic headings or derived paragraph navigation, current-passage reveal, filter and narrow-screen navigation close | Keep OutlineNavigation and documentOutline |

The 409 server, relationship picker and narrow-toolbar hunks in the 415 patch are identical to the 409 patch. They are applied once.

## Actual source conflicts and decisions

1. **Composition:** 415 `working-composition.css` introduces a separate wide title margin and body placement. Do not port it. 419 `daily-index.css` remains the last stylesheet import. The functional `working-controls.css` is imported before `passage-map.css` and `daily-index.css`.
2. **Shared App:** apply the 406 Find/arrival-state and 424 history-action hunks to the complete 419 App text. Keep 419's outline button, `blockNavigation`, panel behavior and paragraph-map structure. Reversing those local hunks reproduces the original complete 419 App exactly.
3. **Locale additions:** retain all 3,422 existing 419 catalog keys and their complete values. Append the seven 406 Find keys. The prepared catalog contains 3,429 keys.
4. **Shared toolbar CSS:** apply 409's native compact toolbar first, then 424's history layout changes. The overlapping 415 copy is not applied a second time.
5. **Runtime ownership:** replace 419's absolute Vite cache path with relative `.vite-cache`. The candidate's dependencies continue to be declared by its complete base package files.
6. **Complete-source access:** the file API rejects symlinked component paths. The exact CommandPalette and FormattingMore hunks are prepared; their complete files will be materialized from 419's regular-file source archive after slot allocation. This is an archive-materialization step, not a textual merge conflict.

No unresolved text-hunk conflict occurred in the 14 complete prepared modified/new files. Runtime composition of the extra Find and existing outline action at 320px remains a specific integration check.

## Candidate files already prepared

`.artifacts/actual-refinement-427/candidate/source/` contains 18 complete regular files: 14 modified/new files plus four unchanged 419 design/navigation files.

| Modified/new source | Basis |
|---|---|
| src/App.tsx | Complete 419 App + local 406 and 424 hunks |
| server/store.mjs | 409 complete target; same 415 hunks |
| server/graph-view.mjs | 409 complete target; same 415 hunks |
| src/components/GraphLinkForm.tsx | 409 complete target |
| src/writer-controls.css | 409 target + 424 hunks |
| src/components/NoteSurface.tsx | 406 complete target |
| src/components/DocumentFind.tsx | 406 new component |
| src/components/DocumentFind.css | 406 new stylesheet |
| src/components/VersionContent.tsx | Complete unchanged baseline captured by 424, then 424 hunk |
| src/daily-reading.css | Complete 419 file + 424 hunks |
| src/working-controls.css | 415 functional stylesheet |
| src/main.tsx | 419 imports + one functional stylesheet |
| vite.config.ts | 419 config + owned relative cache |
| src/lib/i18n-catalog.json | 419 values + seven 406 entries |

The four unchanged copies are `src/components/OutlineNavigation.tsx`, `src/lib/documentOutline.ts`, `src/daily-index.css`, and `src/passage-map.css`.

Two additional modified files, `src/components/CommandPalette.tsx` and `src/components/FormattingMore.tsx`, are represented by exact local hunks in `deferred-components.patch`. The whole port is `integration-hunks.patch`: 18 ordered patch sections affecting 16 product files. The patch rebuilds all 14 prepared modified/new files exactly from their complete expected base values. `integration-manifest.json` retains the ordered source hunks and input paths.

## Execution sequence after slot allocation

1. Create one stdin-capable managed controller and report its process ID. Keep every build, runtime, browser and cleanup command inside that controller.
2. Inspect the actual 419 source/build archive layout, then materialize their complete regular contents into owned 427 paths. Retain the file-only prepared source. Apply the ordered local hunks to the full 419 source, including the two deferred components, and compare the resulting complete prepared files directly by their values.
3. Confirm all unchanged 419 files remain identical and the intended 16-file patch is the complete source change. Build using the candidate's own cache/output and the existing declared dependency environment.
4. Import each full native input into its own empty owned workspace. Record actual post-import counts and complete original values before work. Keep the 424 and 419 continuation lines distinct.
5. Run the consequence-driven work below, preserving first failed attempts, native exports and matched frames. Make any integration correction only after an actual observed issue.
6. Export the complete primary workspace, import it into a new empty receiver, open original media/history/draft, and continue normal writing there. Export the receiver. Independently export the complete 419 continuation.
7. Freeze complete regular source, build, native outputs, neutral REVIEWER-START, source diff, native comparison evidence and observed results. Preserve relative launch paths. Close browser, servers and display, drain controller to exit 0, save receipts, then remove only owned closed rebuildables. Keep root partition below 80%.

## Verification selected to the consequence

| Consequence | Actual work and evidence |
|---|---|
| Index and paragraph map survive integration | Use the same full long native note and viewport in 419/427. Read through prose without semantic headings, use compact/current passage rows, filter by later full text, jump and continue editing. Confirm original native blocks were not converted into headings. |
| Find coexists with navigation and reading continuity | Use actual full-note phrases, next/previous matches and Escape; continue typing at the selection. Open a real search result/deep link, read further, switch notes, use Back and reload. Record the actual paragraph/caret and scroll outcome. |
| Native aliases remain useful | Pick existing old-title aliases from the complete data. Use the note list, graph search and relationship picker with exact alias, current title and ordinary content queries; confirm visible IDs/order and keyboard selection from the current result set. |
| Narrow toolbar retains selection | At 320px, use existing Format, Find, history and outline actions. Select real editor text, expand formatting, apply a format, correct text, and use native Undo/Redo. Observe hit areas, clipping and the actual selected line. |
| Draft Save remains reachable | Open the retained draft in the main continuation and verify its full fields/file. In a separate workspace containing the complete input, perform a real long capture and save it at a short viewport. Keep the original draft intact in the final main native output. |
| Locale dates are correct | Change the product locale and inspect the command-palette date for the same unchanged native timestamp. |
| Short history is readable | At 390×400, compare the same note/version with matched scroll. Measure actual reading height; choose older/newer versions, scroll content and mode bar, and close history. Restore a version of a newly written work note, then continue editing. |
| Search rows fit 320px | Use the same complete input/query and match order. Record each row/excerpt height and retained IDs/text; open a result and read the full original body. |
| Notebook metadata uses its column | Match desktop viewport and full notebook name; record allocated width, displayed lines and unchanged full value. |
| Native editing remains dependable | Write a substantial ordinary work note, correct text and title with native Undo/Redo, revisit earlier notes, read/download original attachments and examine original history. |
| Full data survives the entire journey | Compare complete original records, native document/version values, alias values, draft records/files and all media bytes after work and after the fresh-receiver import. Use existing IDs to map only regenerated storage paths. Preserve every field/body and original media byte; no reduced fixtures. |

Matched frame records will identify source/build, input archive, note/version/query, viewport, scroll/selection and exact action. Static file preparation is complete; build, render and native operation evidence is the next phase.
