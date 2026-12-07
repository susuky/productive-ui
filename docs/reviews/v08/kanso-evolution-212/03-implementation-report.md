# Kanso evolution 212 — implementation and proof

## Result

F1–F3 from sealed209 are addressed in a six-file frontend patch. On the identical complete native workspace, fully visible overview rows changed from 7/4/2 to 7/6/3 at 1440×1000, 390×844 and 320×640. The final entry `/assets/index-BsB1vzMc.js` completed a fresh native import, real keyboard edits with Undo/Redo, Save/reload, whole-browser/server shutdown, offline first navigation, original-media use, next Save, reconnect, independent empty restoration and another Save/reload. All final page-error collections are empty. Existing sealed209 scores remain unchanged.

## Source and integration

- Actual source was captured from `/home/nvidia/ping/kanso` into `.artifacts/kanso-evolution-212/baseline-source`: 427 frontend/support files, 24,311,566 bytes. The baseline was built from this capture.
- Candidate source: `.artifacts/kanso-evolution-212/candidate-source`; exact tested build: `.artifacts/kanso-evolution-212/candidate-final-dist`.
- Apply `02-minimal-source.patch` to the current actual tree and rebuild. Full originals and proposed files are in `evidence/v08/kanso-evolution-212/preimages` and `candidate-files`.
- Six changed paths: `src/components/KnowledgeDesk.tsx`, `src/components/OfflineManager.tsx`, `src/components/RecordProperties.tsx`, `src/components/knowledge-desk.css`, `src/lib/i18n-catalog.json`, `src/lib/workspaceNotes.ts`.
- A final byte comparison found six concurrent actual-source changes since capture: `src/App.tsx`, `src/components/DatabaseEditor.tsx`, `src/components/DatabaseSchedule.tsx`, `src/components/NoteTabs.tsx`, `src/components/database-schedule.css`, `src/components/database-toolbar.css`. These do not overlap the patch. Preserve these current files during integration; the captured candidate is the proof source, not a whole-tree replacement.
- Actual source, user databases, actual environment/configuration and running service were not modified. No Git commands were used. Isolated runtimes imported the actual server library read-only with explicit private data directories and `seed:false`.

## F1 — recognition and density

The overview now displays two title lines while retaining the complete native title, accessible title text and normal editable title. Repeated opening text is removed only from the overview preview. The preview then exposes later authored content or an actual attachment name. Search matches retain their existing context. The existing heading/page-navigation excerpt handling is retained. No stored title, body, metadata or relationship is shortened.

Two real alternatives were rendered with the same imported workspace and viewports. A omitted previews and showed 9/7/5 complete rows. B retained new-information previews and showed 7/6/3. B was selected because three long notes have the same title opening; `material-budget.csv`, `capture-doorway.txt` and the continuation text make the intended note recognizable without opening each one. Their complete title remains reachable by normal keyboard navigation and editing.

| Same native content | Current baseline | Final B |
|---|---:|---:|
| Complete rows, 1440×1000 | 7 | 7 |
| Complete rows, 390×844 | 4 | 6 |
| Complete rows, 320×640 | 2 | 3 |
| Long title lines, 390 / 320 | 5 / 6 | 2 / 2 |
| Title font, desktop / mobile | 20.8 / 19.2px | 20.8 / 19.2px |
| Horizontal page overflow | 0 | 0 |

`007-before-metrics.json`, `013-alternative-a-top-metrics.json` and `066-final-qualified-metrics.json` contain the complete measurements. Final measurements use the shipping workspace helper's clipped geometry and 5×5 pointer reachability; all reported complete rows were reachable. The final comparison images are `066-final-qualified-after-{1440,390,320}.png`. Baseline images are `007-before-{1440,390,320}.png`. Titles, content and native note ordering were matched.

## F2 — cold offline ordinary-note properties

The baseline first cold note loaded a complete editable note, then its auxiliary `/api/notes/<id>/record-properties` request returned 503. That absent optional response caused a false not-downloaded warning and Retry control. The ordinary page has no record or page properties in its complete native content. `RecordProperties` now derives that empty state directly while offline. Notes with record or page properties continue through the existing loading/error path. This change uses no timer or delayed warning suppression.

`009-before-first-cold-note.png` and its full mutation/network trace retain the reproduction. `054-final-first-cold-note.png`, `054-final-first-cold-trace.json` and `054-final-first-cold-responses.json` show the exact final entry: editor available, no false warning, no Retry and no ordinary-page record-properties request. The entire prior Chrome and server were closed; a fresh about:blank page was set offline before its first navigation. `053-final-*` records the lifecycle.

## F3 — real loading state for storage usage

Storage usage begins as `null` and the pack list has a distinct loaded state. While real asynchronous reads are pending, the existing usage text says `載入中…`; an empty-pack message and a numeric meter appear only after the corresponding data is known. Storage-estimate failure has translated unavailable text. No extra permanent row was added.

A test-held browser estimate promise captured the pending state, then released the real estimate. `051-final-storage-pending.png` and its trace show loading text without 0.0MB or a false empty-pack message. `052-final-pack-ready.json` records the complete 12-note, 48.2MB pack and real measured browser usage. Final settings screenshots show 58.1MB usage after the replay; this browser value changes as cache storage grows.

## Design source and operation

The primary reference was Oil UI: https://ui.oiloil.org/en/ and https://github.com/oil-oil/oil-ui. Read references included its dashboard/workspace brief and Minutes/Cards examples. In the live Minutes example, Back to note and the Customer interview · Harbor navigation were operated; in Cards, the linked note 把输入变成自己的语言 was opened. `003-oil-minutes-meeting-switch.png` and `006-oil-cards-linked-note.png` retain the observed surfaces. The transferable decisions were clear first-level titles, distinct preview information, consistent row rhythm and calm reading space. Kanso retains its own navigation, typography, writing surface and native content.

## Verification completed on the final entry

Type checking and the production build exited 0 (`candidate-build-final.log`). The overview audit and axe WCAG 2 A/AA and 2.1 AA run returned no findings. Offline settings passed the shipping interface audit at 1440, 390 and 320 widths and both 200% text modes; axe returned no violations. `final-page-errors.json` records empty arrays for visual, online-native, cold, restore and settings sessions.

True 200% text tests captured all connected elements, numeric line heights and native control appearance. The root mode changed the root font from 16 to 32px; the fixed-root mode retained 16px while doubling descendant text. Final and matched online baseline runs have zero font/line-height/appearance mismatches. Canonical images and element records are `067-before-online-enlarged-{root,fixed-root}.*` and `046-final-enlarged-{root,fixed-root}.*`. A real search rerender was also measured in `047-enlarged-after-search-rerender.json`. Searching the otherwise clamped suffix 補問 returned the three matching records, and keyboard ArrowDown/Enter opened the full 60-character editable title (`047-keyboard-search-open-full-title.png`).

The complete native replay and all-object comparisons are documented in `04-native-preservation.md`; `06-rerun-recipe.md` supplies the private-runtime and UI steps. The original 86-byte unfinished attachment and its draft text, destination and metadata survive every export/restore stage. Original media was first opened/downloaded after the fresh offline navigation: 1000×700 image and the exact original 309-byte CSV.

## Retained attempts and qualification

All source attempts, screenshots, native backups and driver inputs are retained. The first baseline typecheck failed because the thin capture lacked its read-only server-library link; baseline-build.log is retained, and baseline-build-02.log records the successful continuation after linking that existing library. The first candidate build followed index.html into baseline-source and failed its emitted-path check; candidate-build.log is retained. Early candidate source symlinks were materialized into real frontend files before a candidate build, because Vite resolved the shared baseline source entry. Initial A screenshots (012) retained the old scroll position; corrected A screenshots (013) start at scroll zero. The early draft screenshot (023) caught the opening transition; stable 039 and final 063 document the full draft. The first final screenshots (044) retained an import toast; unobscured 066 images use the same native workspace. Earlier enlarged baseline 021 was offline; matched online baseline 067 is the comparison set. Earlier complete replay of entry DwdLkCOk is retained, followed by the full replay of the final BsB1vzMc entry after preserving existing excerpt handling. None of these attempts is substituted for the final proof.

The personally viewed ledger is `05-personally-viewed-ledger.md`. Runtime shutdown and the final disk/port state are recorded in `final-resource-closure.json`. Independent review should evaluate the merged current-tree build, since the six concurrent actual-source changes listed above postdate this candidate capture.
