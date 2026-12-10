# Integration 427 — portable changes from frozen 419

## Base and delivery

The base is the complete frozen 419 source, materialized from evidence/v08/novice-builder-419/kanso-source.tar.gz. The final candidate contains 572 source files; 555 files remain byte-for-byte equal to that base. Seventeen paths differ, including three added files. The complete built application contains 822 files.

Use evidence/v08/actual-refinement-427/integration-vs419.patch for a 419-based checkout. It is a unified patch with a/ and b/ paths and no content identifiers. The exact final values of all changed paths are also available under docs/reviews/v08/actual-refinement-427/overlay/. The complete source ZIP is the canonical final candidate.

Apply local hunks when integrating with another branch. In particular, preserve the Index layout, paragraph map and the host branch's navigation changes in App.tsx. Do not replace an entire independently changed App.tsx or i18n catalog.

## Actual changed paths

| Path | Port and resulting behavior |
| --- | --- |
| server/store.mjs | 409/415 native aliases participate in search; exact current titles and native aliases retain intended ranking. |
| server/graph-view.mjs | Native aliases participate in graph search. |
| src/App.tsx | 406 Find and one-time search/deep-link arrival; 424 Restore in the existing history header; 427 mobile save indication inside the existing More control. All 419 Index and paragraph-map hooks remain. |
| src/components/CommandPalette.tsx | 415 uses getFormatLocale() for collision/date metadata. |
| src/components/DocumentFind.tsx | 406 current-note Find, next/previous matches, native Control+F and Escape focus return. New file. |
| src/components/DocumentFind.css | Current-note Find layout and highlights. New file. |
| src/components/FormattingMore.tsx | 415 narrow expanded formatting flows within the editor layout, keeping selected text visible. |
| src/components/GraphLinkForm.tsx | 409 current-query server results determine selection options; a previously selected unrelated note is not forced into new query options. |
| src/components/NoteSurface.tsx | 406 records a resolved first-arrival jump and allows later manual reading position to resume on Back/reload; current-note Find stops a competing reading restoration. |
| src/components/SaveStatus.tsx | 427 adds a compact noninteractive indicator using the existing save-state derivation. The full status/retry control remains available. |
| src/components/VersionContent.tsx | 424 computes the selected version's scroll clearance from the actual sticky mode bar. |
| src/daily-reading.css | 424 notebook metadata gets the available desktop column; narrow excerpts clamp visually. 427 shows existing notebook/date metadata inline with the excerpt, removes its separate mobile context row, reduces mobile row padding and the empty editor gap. Complete native text is unchanged. |
| src/lib/i18n-catalog.json | Seven 406 Find entries merged into the 419 catalog; all 3,422 existing keys and values preserved. |
| src/main.tsx | Imports working controls before passage-map and daily-index. Index styling remains last. |
| src/working-controls.css | 415 capture Save and formatting layout, plus 427 compact save-indicator styling and zero-gap toolbar at ≤360 px. New file relative to419. |
| src/writer-controls.css | 409/415 six native formatting targets retain 44 px mobile sizing; 424 history mode bar stays available and the global dock yields its space only while history is open. |
| vite.config.ts | Changes the copied absolute Vite cache path to the local relative .vite-cache path. |

## Preserved 419 design

These files are wholly unchanged:

- src/components/OutlineNavigation.tsx
- src/lib/documentOutline.ts
- src/daily-index.css
- src/passage-map.css

The 415 working-composition.css replacement was deliberately excluded because it would replace 419's Index composition. Its functional controls were moved through local App/component/CSS hunks instead.

A matched original note retains all 1,583 visible body characters and all 32 paragraph-map entries. Paragraph filtering, a native paragraph jump, current-note Find and Escape focus return were exercised on the integrated release.

## Conflict resolutions

1. **App.tsx:** Combined independent insertions near toolbar/history/navigation code. The paragraph map remains; current-note Find is another existing header control. Restore moved within the current history header rather than creating a second action row.
2. **i18n catalog:** Merged seven additional entries and retained every 419 value.
3. **CSS order:** Functional controls load before 419 passage-map/Index. No 415 composition file is introduced.
4. **Mobile save acknowledgement:** SaveStatus derives state once through the same original hooks. Its indicator rendering uses the same label/state and appears inside the current More summary; it does not claim success before the actual state is saved.
5. **320 px header:** The first integrated indicator caused a measured 12 px overlap. Only header spacing was adjusted. Final native rectangles are navigation 44 px, tabs 52 px, outline 44 px, format 44 px, Find 44 px, history 44 px, More/status 48 px; all controls are 44 px high with no overlap.
6. **Row density:** Displayed metadata/excerpts are compacted. No note, history record, attachment, alias or draft text was shortened.

## Attribution

The initial integration patch and file-only manifest are retained as historical preparation records. The final patch includes the additional four-file mobile refinements developed from the actual integrated UI and the parent's sealed 426 observations. The final patch is 49,685 bytes.

The 420 and 426 product verdicts are unchanged. This is an author integration result; it supplies complete files and observed outcomes for a new independent review.

## Validation and portability

The release ran npm run build -- --outDir ../dist --emptyOutDir successfully, including TypeScript checking. Three build attempts succeeded; the final release output is frozen in candidate-build.zip.

Every source/build archive member was read back and compared directly with the complete working file value. No new digest or fingerprint mechanism was introduced. See evidence/v08/actual-refinement-427/source-build-freeze.json.

Complete native inputs and outputs, including all original binary document/version payloads, media bytes and drafts, are compared in evidence/v08/actual-refinement-427/complete-native-preservation.json. The actual runtime launch is docs/reviews/v08/actual-refinement-427/run.mjs; all source/dist/data paths are explicit and portable.
