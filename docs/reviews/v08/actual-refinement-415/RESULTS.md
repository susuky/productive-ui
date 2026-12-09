# Kanso 415 — author result and design decision

Frozen: 2026-12-09T20:37:14.127155+00:00.

This is an author report for a fresh independent review. The sealed 410 product verdict (86.7) and Skill adoption verdict (88) remain unchanged. No new independent product grade is assigned here.

## Deliverable

The candidate combines the actual 406 source with the four 409 native alias and narrow-toolbar files, then changes the working document composition and fixes the three observed short-screen/localization issues.

Authoritative deliverables are in `evidence/v08/actual-refinement-415/`:

| Artifact | Bytes | Purpose |
| --- | ---: | --- |
| candidate-source.zip | 19,081,778 | Complete selected source, excluding installed dependencies and generated caches |
| candidate-build.zip | 31,308,154 | Production build from that source |
| final-native-workspace.zip | 924,908 | Full final workspace, including continued work and retained draft |
| input-native-410.zip | 904,680 | Original full input from the sealed 410 session |

The source archive opens directly into a source directory: package.json, src, server and the other project files are at its root. The build archive opens directly into a dist directory. Vite uses the portable relative cache directory `.vite-cache`.

## Actual composition comparison

Both routes were painted against the complete existing note `河岸修繕工作坊｜十二月計畫`, at desktop 1440×900 and phone widths 390 and 320, in reading and active editing. The full body was retained. Baseline screenshots were captured before source edits.

### A — index and document: rejected

This route kept the actual note index beside the current document, used a compact sans title and tightened list hierarchy. In this workspace, the index showed only three workshop notes. Navigation and the small index consumed nearly half the desktop surface without adding a comparable amount of useful current-work context. The document body started lower, and its title was less distinctive. On phones, the heavier sans title and divider used more vertical space.

The first frames retained an earlier selection/scroll position; those frames remain in evidence. Matched top-of-document reading and editing captures were then made as 14–16. The rejected CSS is retained as `prototype-a.css`.

### B — title as page margin: selected

On a sufficiently wide document pane, the complete title occupies a 240px left margin and the continuous note body occupies a 680px writing column. The title remains visible while reading the body. The body starts higher, the document identity becomes stronger, and the page hierarchy comes from the actual title/body relationship.

At phone widths the title and body return to one column. A pane container query, rather than the browser width alone, makes the same fallback apply when history or another pane narrows the document. Existing cover, source-wide and expense-ledger pages retain their own layouts. No reference image is shipped as a product asset.

The selected B prototype and final production captures remain in evidence. The exact final CSS is in the frozen source; `prototype-b.css` records the earlier route before its pane-width and cover refinements.

## Changes

The six original 406 files are preserved in the base. The four 409 files are merged into the candidate: `server/store.mjs`, `server/graph-view.mjs`, `src/writer-controls.css`, and `src/components/GraphLinkForm.tsx`.

The 415 implementation adds two small CSS files and changes two controls:

- `working-composition.css` defines the selected wide title/body relationship, pane-width fallback and narrow typography.
- `working-controls.css` keeps the retained draft footer visible while the draft body scrolls, and places narrow formatting tools in the toolbar flow.
- `FormattingMore.tsx` keeps the selected text line visible below the expanded toolbar by adjusting the document's existing scroll owner. It preserves the selection.
- `CommandPalette.tsx` formats search-result dates with the selected app locale through `getFormatLocale()`.
- `main.tsx` imports the new CSS after existing styles; `vite.config.ts` keeps its cache relative.

## Focused functional results

| Task | Observed production result | Evidence |
| --- | --- | --- |
| Retained draft at 390×600 | Save is directly visible and hittable at x288, y533, width73, height44; bottom577. The body can scroll to its end while Save remains reachable. Keyboard focus reaches Save. The original draft remains unsaved and unchanged. | 47-production-draft-short; 26–27; native-preservation-resolved.json |
| Formatting at 390×600 | Expanded toolbar bottom334.125; selected line top352.125 and bottom375.125. Italic applied to the intended selection, then survived reopening. | format-check.json; 33–35 |
| Native paragraph style at 320 | The first section was changed through the native style control to a heading, with its italic formatting retained. | 36-320-native-paragraph-style |
| Main toolbar at 320 | Six main controls remained within x18–295, each 44px wide; no horizontal overflow was observed. | format-check.json; 36 |
| Native alias picker | Entering the old alias `春季修繕課程｜工作方案` found the current `春季修繕課程｜六月工作方案`; a labeled relation was created from the new work note and persisted in the export. | 37–39; final native |
| Selected locale dates | zh-TW: `12月10日 上午04:25`; de: `10. Dez., 04:25`; en: `Dec 10, 04:25 AM`; fi: `10.12. klo 04.25`. The UI was restored to zh-TW. | locale-check.json; 40–43 |
| Native Chrome zoom 200% | CSS viewport720×450, DPR2. Selected line335.719–371.219 remained below toolbar bottom291.922 and visible. | native-zoom-check.json; 52 |
| Text-only size 200% at 390×600 | Body font34px, DPR1. Selected first line537.922–583.922 remained visible; draft Save remained visible at524.203–576. Temporary font styles were restored. | text-zoom-check.json; 53–54 |
| Production active editing | Complete original and new notes were captured at desktop, 390 and 320 in reading and active editing. | 44–50, 58 |

The first native zoom attempt reached 175%, not 200%. Its screenshot filename `51-production-native-zoom-200.jpg` was already written and remains unchanged. Its raw observation records DPR1.75 and viewport823×514. Screenshot 52 and native-zoom-check.json record the subsequent actual 200% result.

## Continued real work and native preservation

A substantive work note was entered through the UI: `十二月修繕｜西側入口試走與回訪交接`, ID `fbe54976-ba1e-44c9-bc4a-f4cae56ce10d`. Its 17 paragraphs and 1,277 characters cover the entrance trial, participant and supply counts, observations, callback ownership and next actions. It retains uncertainty where the work remains pending. All paragraphs survived reload and appear in the full final native record. The complete text is retained in `continued-work.txt`.

| Native object | Input | Final | Prior material |
| --- | ---: | ---: | --- |
| Notes | 39 | 40 | All 39 prior records exactly equal across all fields |
| Versions | 151 | 153 | All 151 prior records and their binary payloads equal |
| Attachments | 25 | 25 | Same stable IDs and metadata, with every original byte retained |
| Capture drafts | 1 | 1 | Full draft objects equal |
| Notebooks | 6 | 6 | All prior records equal |
| Links | 7 | 8 | All 7 prior records equal; the new relation adds one |
| Aliases | 75 | 77 | All 75 prior records equal |
| Workspaces | 1 | 1 | Prior workspace record equal |

The native importer assigns new storage filenames to attachments. The first literal path comparison therefore reported 25 old paths absent and 21 Markdown export path differences. That raw report is retained as `native-preservation.json`. Matching the same attachment IDs, comparing their bytes directly and substituting only those corresponding storage filenames establishes that all 25 attachments and all 39 prior Markdown exports retain their content. The resolved direct comparison is `native-preservation-resolved.json`.

The complete final workspace was exported using Chromium's native File System Access Save dialog in the same browser profile. The actual Save dialog and return to the app are captured as 56 and 57. The archive is 924,908 bytes. No content was changed after that export.

## Build and focused accessibility checks

`npm run build` completed with exit0, including TypeScript checking and Vite production output. Both modified server modules passed `node --check`. Build warnings about existing large chunks and the compiler runtime's module directive remain in build.log.

The desktop and 390×600 active-format axe runs reported no violations; complete raw reports are retained. The session's pageerror list is empty. These focused checks cover the new risks. The previous complete native proofs remain sealed; the earlier broad two-recipient audit was not rerun.

## Retained initial failures and corrections

1. The initially supplied 406 candidate directory did not exist at that path. The existing actual 406 source under `.artifacts/novice-builder-406-fresh/candidate/source` was used.
2. The copied Vite config retained a read-only mode; only the owned copy was made writable.
3. A guessed `src/components/Modal.tsx` path was absent. The actual rendered modal and its existing implementation were inspected.
4. The baseline mobile dock's exact Draft button was hidden during editing, so that lookup timed out. The existing keyboard command opened the retained draft.
5. The first Vite child inherited the controller PTY and consumed input. The parent terminated only PID2504885; it was reaped with 143. The replacement used stdin=DEVNULL and was later closed during the production transition.
6. The first A frames retained earlier reading selection/scroll. They remain in evidence beside the later matched 14–16 frames.
7. Waiting for the mobile sync status to be visible timed out because that chrome hides the status. Reopening verified the already-applied formatting and complete text.
8. A diagnostic used `document` in Node rather than inside page.evaluate and raised ReferenceError. A corrected read-only observation confirmed the UI state.
9. The first zoom attempt was 175%, with the filename mismatch explained above. Actual 200% was then observed separately.
10. The initial literal native path comparison recorded importer filename relocations. Both the raw mismatch and the resolved stable-ID/direct-byte comparison are retained.

No failed first result, rejected composition or raw observation was deleted.

## Evidence map

- Baseline before edits: 03–08.
- Rejected A: 10–16 plus prototype-a.css.
- Selected B prototype: 20–24 plus prototype-b.css.
- Retained draft and formatting: 25–27,33–36,47,51–55.
- Full continued work: 30–32 and 44–46,58.
- Alias and localization: 37–43.
- Matched final production original note: 48–50, reading and editing.
- Full native export: 56–57 and final-native-workspace.zip.
- Raw operations: operations.jsonl; controller transcript parts and logs.
- Production browser trace: production-trace.zip, saved during normal runtime closure.

The fresh reviewer should start only from REVIEWER-START.md and seal the product judgment before reading this report, source changes or earlier reviews.
