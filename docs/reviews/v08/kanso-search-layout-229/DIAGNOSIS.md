# Kanso 229 — exact aliases and authored paragraph spacing

## Candidate

The candidate contains four frontend files. It addresses the observed Ctrl+K failure for “春季修繕課程｜工作方案” and reduces the excessive vertical footprint of native empty paragraphs. The source candidate and the normal UI replay are frozen; root owns compilation, execution and integration.

| File | Change |
| --- | --- |
| src/components/CommandPalette.tsx | Resolve an exact former name through the existing links API, retrieve that note through the existing ID search, apply current archive visibility, and rank the result ahead of body references. |
| src/components/knowledge-desk.css | Retain an authored blank paragraph as an editable line with 1.2em height and no block padding. Nonempty prose remains at its existing reading line height. |
| src/lib/offlineLibrary.ts | Read aliases from the already downloaded full-workspace ZIP, then add them to the existing per-pack note summaries and search record. |
| public/sw.js | Search those aliases, use the same exact-match rank, and apply archived-notebook exclusion to offline search with the existing bootstrap settings. |

## Source comparison and integration

All four preimages were read from actual /home/nvidia/ping/kanso and compared directly with the corresponding release-integration-222/kanso-source files. All four were identical at preparation time.

Actual src/lib/workspaceNotes.ts has the concurrent numbered-list marker removal:
    .replace(/(^|\n) {0,3}\d{1,9}[.)][ \t]+/g, "$1")
It is outside this patch and remains intact.

The 226 blockIdentity candidate is also outside this patch. Root should overlay the four 229 candidate files onto its current 226 integrated source. Actual Kanso was never written by this task.

## Alias diagnosis

The native workspace contains 20 alias records. Its former name:
- 春季修繕課程｜工作方案
- note ID: 1833b959-9edf-4354-8726-0075c5179b47
- current title: 春季修繕課程｜六月工作方案

The existing GET /api/links/resolve?names=[...] resolves the old name to the current note ID/title. It is already used by the Markdown editor. Ctrl+K previously queried only /api/search, whose full-text search did not include note_aliases. A reading note that mentions the old name could therefore appear while the renamed course itself was absent.

The candidate retains the ordinary search results. If the exact-name resolver identifies a renamed note, the palette adds it once and keeps the 30-row limit. Ranking is:
1. current title exact match — rank 0;
2. former title exact match — rank 0.5;
3. current title prefix — rank 1;
4. current title substring — rank 2;
5. body/reference match — rank 3.

The current archive selection still controls visibility. The ID query uses the existing server reference lookup, then the palette explicitly checks its current archived notebook set because direct ID lookups intentionally bypass default archive exclusion.

The normal online advanced search continues to use its existing server paging, count and filters. Its actual old-name result is recorded in advanced-online-observed.png and result.json. Online advanced search remains a full-text search of the current indexed fields; exact old-name expansion is scoped to Ctrl+K in this candidate.

The complete-workspace offline download already includes workspace.zip with the original 20 aliases. The candidate reads only workspace.json from that ZIP with fflate’s file filter. Alias strings are stored in the existing offline note/search records. There is no second cache or search index. Offline search continues to apply notebook, tag, kind, date, attachment and source filters. The original ZIP and alias records are not edited.

## Native layout diagnosis

Evidence inputs:
- evidence/v08/kanso-search-layout-229/native-layout-inputs.json
- evidence/v08/kanso-search-layout-229/native-dom-before.json
- evidence/v08/kanso-search-layout-229/native-layout-before.png
- the specifically authorized native first-view screenshot from the 215 observation.

The River note has 39 paragraph blocks, including 13 authored empty paragraphs. At the observed 1440×1000 viewport:
- font size: 17 px;
- nonempty paragraph line height: 29.75 px;
- paragraph block padding: 3 px top and bottom;
- an empty paragraph renders one ProseMirror-trailingBreak and occupies 35.75 px.

The empty paragraphs are native author data. The patch does not delete or merge blocks, rewrite content, or change block IDs. Its selector applies to a paragraph whose inline content consists of the editor’s sole trailing break. It removes the six pixels of block padding and reduces the blank line to 1.2em. At 17 px, the expected blank height is 20.4 px; the replay measures the actual value. A nonempty paragraph retains its original line height.

## Frozen normal UI replay

Unique active entry:
- docs/reviews/v08/kanso-search-layout-229/native-replay-final.py
- explicitly imports native_support_final.py from the same directory.

The replay uses:
- the existing 212 server wrapper with its own data directory;
- ports 24660 and 24661 by default, with an explicit free-port check;
- an isolated persistent Chrome profile per --run;
- the complete native fixture evidence/v08/kanso-evolution-212/019-input-unsaved-native.zip, 232062 bytes;
- visible import, export, settings, download, search and editing controls.

It captures:
1. Original native import/export comparison.
2. River first view and DOM layout at 1440, 390 and 320 px.
3. Reading size 23 px through the visible settings control.
4. Typing in an authored blank, Undo, Redo, Undo, autosave and reload.
5. Native notes, full content, 20 aliases, ZIP member names and original bytes after editing.
6. Online Ctrl+K old-name result, order, selected note and actual URL.
7. The current online advanced-search result as an explicit observation.
8. A visible complete-workspace downloaded state.
9. Full Chrome shutdown, normal owned-server close, and both ports closed.
10. A fresh Chrome process with the same persistent profile, offline before navigation.
11. Offline Ctrl+K old-name result, order, selected note, course image dimensions and native export.

The runner changes data only through normal UI and restores the blank edit through native Undo before exporting. Browser DOM reads collect evidence; they do not inject app state.

The baseline run records product failures without aborting the remaining proof. It returns success only when the replay completes, data preservation checks pass, and observed failures are among the expected alias/spacing defects. The candidate run requires every check to pass.

## Static preparation status

Completed:
- exact four-file actual/frozen preimage comparison;
- all source snapshots and unified patch;
- function/argument cross-check of the two final Python files;
- fixed import name, fixture/server paths, selectors read from current UI sources, default ports;
- no managed command or browser process launched by this file-only builder.

Root execution produces the measured before/after result. The expected 20.4 px blank height and new alias ordering are candidate expectations until that replay finishes.
