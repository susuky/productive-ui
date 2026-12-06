# Stillwork refinement 31 — document position continuity

## Result and source

Refinement 31 preserves the current document's reading position and editing selection when leaving Documents for Inbox and returning, and through an independent reload. It was copied from the exact frozen refinement 30 package at `.artifacts/ordinary-refinement-33/frozen/stillwork`.

New source: `docs/studies/stillwork/refinement-31/`.

The [source manifest](../../../../evidence/v08/stillwork-refinement-31/source-manifest.json) lists all 15 copied files. Three differ from the frozen predecessor:

- `demo/demo.js`: save and restore the actual document viewport and existing per-document reading/writing state.
- `demo/index.html`: advance existing asset query versions to 31.
- `demo/sw.js`: advance the existing cache name and matching asset URLs to 31.

The complete [source patch](../../../../evidence/v08/stillwork-refinement-31/source-changes.patch) records these edits. Layout, copy, data schema, and storage model remain as copied.

## Reproduction

A fresh browser created and saved a new document, “Tide station field notebook — winter survey,” through New document, title/text entry, keyboard Control+S, and native Export workspace. Its 8812-character body contains twelve field stations, English and Traditional Chinese observations, accented names, headings, lists, and a closing note. [Authorship and complete original content](../../../../evidence/v08/stillwork-refinement-31/fixture-authorship.json) and [original native file](../../../../evidence/v08/stillwork-refinement-31/native/original.json) are retained.

The same original native file was imported into separate fresh baseline and candidate contexts. Desktop uses 1440×900 normal text; the short phone uses 390×420 with true 2× text. Desktop controls were activated with keyboard Enter; phone controls were tapped. A real wheel operation moved the document viewport to 2100px. On phone the visible route includes Back to documents, the workspace chooser, Inbox, Documents, and the original note.

The frozen refinement 30 reproduction returned the reading viewport from 2100 to 0 in both sizes. A separate direct editing round trip reset the selected range from 1800–1809 to 0–0 on desktop and from600–609 to0–0 on the short phone. The draft body itself persisted. Full operated before/after values and screenshots are in the [desktop baseline](../../../../evidence/v08/stillwork-refinement-31/baseline-desktop-normal-attempt3-flow.json) and [phone baseline](../../../../evidence/v08/stillwork-refinement-31/baseline-short-2x-attempt3-flow.json).

## Narrow implementation

The render path recorded `#note-body.scrollTop`, while the current interface scrolls `.document-content`. The new `documentScrollport` helper selects the actual active scroller. Render now remembers that scroll offset before replacing the DOM and restores it after binding the replacement document.

The existing Preview / Write memory was factored into `rememberDocumentPosition`. Both a mode change and an outgoing render use that same existing positions Map. It records the visible reading block's source offset and top, or the textarea's selection direction, selection endpoints, and writing scroll. The render path uses the outgoing rendered record ID, then restores the new textarea's saved selection after that element exists. Hidden phone-list content does not overwrite the previously visible document position.

For reload, the existing persist function includes the existing editor positions Map, Preview / Write mode and phone document-open state as a local documentView field inside the same existing workspace storage record. Pagehide captures the current viewport and caret before that normal persistence call. Startup restores those existing view values. Native workspaceSnapshot and native exports retain their original format and complete document/draft values.

## Final operated observations

The final frozen source was operated again through the complete route.

| Observation | Desktop normal | 390×420 true 2× |
| --- | --- | --- |
| Reading viewport before → after Inbox round trip | 2100 → 2100 | 2100 → 2100 |
| Reading source anchor and relative top | 3635 / −9.78125px, identical | 350 / −842.375px, identical |
| Direct editing selection before → after | 1800–1809 → 1800–1809 | 600–609 → 600–609 |
| Direct editing viewport before → after | 468 → 468 | 2034 → 2034 |
| Preview → Inbox → Documents → Write | Original complete text, selection and writing scroll retained | Same |
| Subsequent Preview → Write | Current draft, selection and writing scroll retained | Same |
| Independent reading reload | Preview and 2100px retained; source anchor/top identical | Preview and 2100px retained; source anchor/top identical |
| Independent editing reload | Selection 1800–1809 and viewport468px retained | Selection600–609 and viewport2034px retained |
| Unsaved draft reload | Complete body retained | Complete body retained |
| Save, reload, native export | Complete workspace values equal | Complete workspace values equal |

The final [desktop flow](../../../../evidence/v08/stillwork-refinement-31/frozen-desktop-normal-attempt2-flow.json) and [short-phone flow](../../../../evidence/v08/stillwork-refinement-31/frozen-short-2x-attempt2-flow.json) retain every captured document value. The final short-phone [before](../../../../evidence/v08/stillwork-refinement-31/frozen-short-2x-attempt2-reading-before-switch.png) and [after](../../../../evidence/v08/stillwork-refinement-31/frozen-short-2x-attempt2-reading-after-switch.png) show the same reading content in the same position. Those screenshots and the desktop result were visually inspected.

The separately authorized reload case was reproduced on frozen30 at both sizes:2100→0, Preview→Write, and editing selection→0–0. Its [desktop failure](../../../../evidence/v08/stillwork-refinement-31/reload-baseline-desktop-normal-attempt1-flow.json) and [phone failure](../../../../evidence/v08/stillwork-refinement-31/reload-baseline-short-2x-attempt1-flow.json) are retained. Final [desktop reload](../../../../evidence/v08/stillwork-refinement-31/reload-frozen-desktop-normal-attempt1-flow.json) and [phone reload](../../../../evidence/v08/stillwork-refinement-31/reload-frozen-short-2x-attempt1-flow.json) retain mode, reading anchor, scroll, selection and complete draft. The phone document remains open immediately after reload.

## Native data preservation

Every original native leaf value is listed with its full before and after values for draft export, saved export, and saved/reloaded export. The 5 original ID/reference occurrences remain exact. The deliberate margin-note or reload-note appendix, export timestamp, draft entry, and new save activity are recorded alongside their original values.

The complete working document matches the actually operated draft in every case. After read-only reload, the entire exported workspace equals the original workspace. Saved and reloaded workspace objects are equal. See [native preservation summary](../../../../evidence/v08/stillwork-refinement-31/native-preservation-summary.json), with complete comparisons for both final frozen cases and the matched baseline/candidate cases.

## Text measurement and preserved attempts

Every fresh enlarged document snapshot captures all connected HTMLElements, including HTML, before applying the existing skill helper. It records original, requested, and actual font size, every numeric line height, and native appearance. All 102 fresh snapshots are complete, with zero font, numeric line-height, or appearance mismatches. Added and disconnected elements remain in the observations taken before fresh snapshots. [Full enlargement records](../../../../evidence/v08/stillwork-refinement-31/text-enlargement-summary.json).

The document enlargement stylesheet stays installed during the intermediate Inbox visit, so the rebuilt document already has 34px text before its saved scroll is restored. Raw final measurements show 2100px and 34px both before and after the navigation, before the subsequent fresh measurement. The intermediate Inbox frame records the visible navigation path. Reload testing reinstalls the already-measured 2× stylesheet before the replacement document renders, representing a persistent text-size setting. Raw measurements capture the returned viewport before the next fresh measurement.

The first candidate phone measurement replaced the document stylesheet with an Inbox-specific measurement stylesheet. The document returned at17px, then reapplying34px shifted its scroll through browser anchoring. That 2100→7120 result, its actual computed fonts, and its screenshots are preserved. The corrected measurement sequence changes no source and yields2100→2100. The [attempt record](../../../../evidence/v08/stillwork-refinement-31/attempt-records.json) identifies every run, including the original failure and instrumentation correction. The tab-switch-only provisional build remains at .artifacts/stillwork-refinement-31/preview/provisional, with its source patch and manifest preserved.

## Build and checks

Frozen source: `.artifacts/stillwork-refinement-31/preview/frozen/`.

- Standalone entry: http://127.0.0.1:19312/frozen/
- Documents: http://127.0.0.1:19312/frozen/demo/?scene=editor&mode=after
- Native comparisons and all final checks: [validation summary](../../../../evidence/v08/stillwork-refinement-31/validation-summary.json)
- Changed JavaScript and service worker: [syntax checks](../../../../evidence/v08/stillwork-refinement-31/syntax-checks.json), both exit0.
- Required project check: [full log](../../../../evidence/v08/stillwork-refinement-31/project-check.log), exit0.
- Browser closure and retained server: [cleanup](../../../../evidence/v08/stillwork-refinement-31/cleanup.json).

The final exact public list is [public manifest](../../../../evidence/v08/stillwork-refinement-31/public-manifest.json). The preceding frozen30 package, shared19311 server, canonical30, original review evidence, and benchmark tests were not modified. No Git operations were performed. This implementation report assigns no reviewer score.
