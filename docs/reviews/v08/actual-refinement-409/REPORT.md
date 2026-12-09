# Kanso409 — old-title lookup and compact writing tools

## Result

The original403 reproduction now completes in the actual interface. Searching the complete saved title **春季修繕課程｜工作方案** puts **春季修繕課程｜六月工作方案** first in both the overview and the relationship picker. The overview opens original note `1833b959-9edf-4354-8726-0075c5179b47`; Enter selects that same current title in the relationship picker.

At **320×740 CSS px**, the writing toolbar changes from **97 px to53 px**, and all six primary controls retain **44×44 px** hit areas on one row. Normal390, direct text200 at320/390, and actual Chrome200 at320/390 were operated successfully.

[Source and freeze](../../../../evidence/v08/actual-refinement-409/34-source-frozen.json) · [Four-file patch](source.patch) · [Complete final work](../../../../evidence/v08/actual-refinement-409/natives/after409-final-whole-workspace.zip) · [Portable reconstruction](PORTABLE.md)

This is an author follow-up to the fixed403 reproduction. The independent403 verdict remains89.3/100, daily useYes, world-classNo. No new independent product score is assigned here.

## Matched before and after

Both isolated runtimes imported the identical complete [403 final workspace](../../../../evidence/v08/kanso-cold-403/natives/08-recipient-b-final-output.zip):931,235 bytes,38notes,152versions,25attachments,73aliases,9links and1capture draft. Before uses frozen400. After overlays the four complete delivered files on that same source.

| Observation | Before400 | Final409 |
|---|---|---|
| Full saved title in overview | One body-reference result; original target omitted | Original target first, body reference retained; opening target verified |
| Full saved title in relationship picker | Target omitted | Target first; keyboard Enter selects it and enables the existing create action |
| Current title and body query | Existing matching identities | Same identities |
| Empty query |38 notes |38 notes |
| Notebook scope | Existing scope | Saved-title lookup respects the same scope |
|320 writing toolbar |97 px, T on a second row |53 px; six44×44 controls on one row |
| Complete text during toolbar/menu checks | Full input retained | Full input retained |
| Native200 writing | Original complete input supplied |559→625 characters; one native Undo restores all559, Redo and Reload restore all625 |

[Overview comparison](../../../../evidence/v08/actual-refinement-409/04-full-old-title-overview.json), [target opened](../../../../evidence/v08/actual-refinement-409/05-alias-open-target.json), [final picker](../../../../evidence/v08/actual-refinement-409/14-final-alias-picker.json), [current/body/empty/notebook queries](../../../../evidence/v08/actual-refinement-409/15-current-body-empty-scope-search.json), [matched320 geometry](../../../../evidence/v08/actual-refinement-409/11-first-phone320-toolbar.json).

### Original screenshots

| Before | After |
|---|---|
|[Overview](../../../../evidence/v08/actual-refinement-409/screens/01-before400-old-title-search.jpg)|[Overview](../../../../evidence/v08/actual-refinement-409/screens/05-final-old-title-overview.jpg)|
|[Relationship picker](../../../../evidence/v08/actual-refinement-409/screens/before400-relationship-focused.jpg)|[Relationship picker](../../../../evidence/v08/actual-refinement-409/screens/06-final-old-title-relationship.jpg)|
|[320 writing](../../../../evidence/v08/actual-refinement-409/screens/before400-first-phone320-writing.jpg)|[320 writing](../../../../evidence/v08/actual-refinement-409/screens/07-320-normal-toolbar.jpg)|

## Source decisions

- `server/store.mjs` includes saved-title aliases in note lookup. Exact current titles rank first, exact saved titles next, then other existing matches. Final workspace/notebook/archive/trash conditions remain in the existing final selection.
- `server/graph-view.mjs` includes active aliases in graph matching and preserves exact-title/alias ranking.
- `src/components/GraphLinkForm.tsx` uses the results for the current query. The accumulated note cache supplies labels; it no longer removes valid alias/body matches with a second current-title-only filter. Nonempty searches do not force the unrelated selected source into the match list.
- `src/writer-controls.css` keeps the existing paragraph icon and native accessible selector at narrow widths, retains44px controls and removes the forced extra toolbar row. Native option text remains13px normally and26px in direct text200.

The initial three-file candidate fixed the API response but the relationship UI still filtered out the target. That original [patch](source-initial-three-files.patch), [observed response](../../../../evidence/v08/actual-refinement-409/10-relationship-focused.json), screenshots and failed selection are preserved. The fourth file resolves the actual picker behavior.

## Text enlargement and real zoom

[Four normal/direct-text cases](../../../../evidence/v08/actual-refinement-409/17-toolbar-normal-direct-text.json) exercised the native paragraph menu, T menu, Escape and keyboard Tab. The entire note text was compared after each case. Controls stay44×44; the menus fit the tested viewport.

The first direct-text observations recorded two transient BlockNote hover buttons being remounted. Font, numeric line-height and appearance mismatches were zero, but the whole measurement correctly reported `complete:false`. Moving the pointer away and allowing those controls to detach produced stable complete observations:312 connected,0 disconnected,0 added and0 mismatches at [320](../../../../evidence/v08/actual-refinement-409/18-direct-text-stable.json) and [390](../../../../evidence/v08/actual-refinement-409/19-direct-text390-settled.json). The first observations remain unchanged.

[Actual Chrome200](../../../../evidence/v08/actual-refinement-409/21-native200.json) used `viewport:null` and X11 Ctrl+0 followed by five Ctrl+plus actions. A640×1100 native window changed from inner640×1013/DPR1 to inner320×506/DPR2;780px physical width produced inner390×506/DPR2. Both sizes completed paragraph/menu/Escape operations with complete text unchanged. [Native320 window](../../../../evidence/v08/actual-refinement-409/screens/12-native200-320-window.jpg).

[Native writing](../../../../evidence/v08/actual-refinement-409/22-native-writing-undo-redo.json) and [full reload comparison](../../../../evidence/v08/actual-refinement-409/23-native-writing-reload.json) retain every original and resulting character.

## Complete native work

Final native output: **934,051 bytes;38notes,153versions,25attachments,73aliases,9links,1capture draft**.

[Complete analysis](../../../../evidence/v08/actual-refinement-409/31-final-native-analysis.json), [original attachment bytes](../../../../evidence/v08/actual-refinement-409/32-final-attachment-bytes.json), [unfiltered JSON and archive differences](../../../../evidence/v08/actual-refinement-409/30-final-raw-native-comparison.json).

- All38 original note IDs remain.37 notes are unchanged in every JSON value and original document bytes. The deliberately continued note retains all9 original blocks unchanged and in order, adding exactly one paragraph.
- All152 original version records and all152 original version payloads are identical. One new saved version records the actual continuation.
- All25 original attachment identities, metadata and bytes remain; import regenerated storage filenames. The comparison explicitly records each old and new path.
- All73 original aliases and9 relationships are unchanged.
- The original capture draft, every draft data field, file metadata and original draft file bytes are retained.
- Other original workspace/notebook/settings/agent/course/task/dismissal/import/HTML-asset/format/version sections remain equal.
- Generated Markdown differs only for the intentionally continued note after the observed attachment-path replacement.

### Profile and native-dialog observations

The first native200 export came from a new browser profile connected to the same backend, and contained no local capture draft. Its933,053-byte output and [complete failed comparison](../../../../evidence/v08/actual-refinement-409/25-full-native-comparison.json) remain. The original imported profile still held the draft. Reopening that profile restored the draft and received the exact625-character continuation from the server; its loaded script matched the final built index. [Observed restoration](../../../../evidence/v08/actual-refinement-409/28-original-profile-restored.json). The final export above comes from that original complete work profile.

The first file-save keyboard action went to the browser rather than its separate native dialog. No output file was created. The native window was then observed, focused and operated; all screenshots and actions remain. The final artifact was written by the product's native File System Access save dialog.

## Build and reproduction

Final TypeScript check exited0; final production build exited0. [Build results](../../../../evidence/v08/actual-refinement-409/12-build-final.json), [typecheck log](../../../../evidence/v08/actual-refinement-409/typecheck-final.log), [build log](../../../../evidence/v08/actual-refinement-409/build-final.log).

The original [403 reproduction](../kanso-cold-403/REPRODUCTION.md), this folder's `prepare-thin.py`, `controller.mjs`, `run.mjs`, `check-toolbar.mjs` and `check-native-zoom.mjs` retain exact review operations. All controller commands and original failures are in [actions.ndjson](../../../../evidence/v08/actual-refinement-409/actions.ndjson). Validation is focused on the four changed files and complete original work;403's broader continuity evidence remains attached to its original frozen source.
