# Kanso evolution126 — retained failure ledger

The independent cold118 report and frozen score remain unchanged. Its early inline-style 2× list overlap was a measurement artifact; the final stylesheet-based list result carries no overlap deduction. Candidate findings below are implementation observations, not a replacement grade.

## Real candidate/design failures

| Finding | Retained evidence | Resolution and proof |
| --- | --- | --- |
| The first B composition clipped a long heading and reduced visible tree space | `composition-b-populated-1440.png` | A refined B was rendered, but A's full-height tree/list was selected. Both B versions remain. |
| A's first empty paper used about 620px for a title and button | `composition-a-empty-1440.png`, parent review recorded in task | Replaced with an actual first-title draft; input alone creates no note. Final 0→0→1 create proof and multilingual Save/Reload are in `first-note-native-final-proof.json`. |
| Existing title-height rules clipped the early candidate long mobile title | `composition-a-editor-390.png`, early build images | Removed the height cap. Build02's eight candidate matrix cases have no title-height clipping. |
| First-note body focus was lost during native asynchronous opening | `first-note-build03-focus-failure.json`, `first-note-build05-focus-failure.json` | Target the newly created note's native tab identity and wait for `data-page-opening` to clear. Build06's actual Enter→body typing→Save→Reload passed. |
| First direct relation dialog depended on styling supplied by the graph view | `relation-direct-mobile-ready.png` | Build07 adds the existing dialog shell and scoped complete form layout. Build08 gives the target field initial focus. Final normal/2× screenshots show complete reachable fields and actions. |
| First typecheck rejected a typed-array buffer type | `typecheck-01.log` | A native Uint8Array copy resolves the existing Blob/entry type requirement. Final `build-08.log` records exit 0 for `tsc -b` and Vite. |

The original media form and original OCR installation-language failure are retained as baseline evidence. The revised ordinary-image chooser, native upload history, advanced fields, current attachment bytes, OCR result and retry are separately recorded.

## Harness and observation failures

`evidence/v08/kanso-evolution-126/raw-failures.jsonl` is the unedited exception stream from the managed driver. It contains sixteen exceptions at the final collection point. `actions.jsonl` retains the corresponding commands and execution order. The first focus failure recorded booleans rather than raising; its separate native failure JSON is also retained.

- The initial Python process lacked Playwright on its default module path. The existing installed Playwright package was made available in the same managed driver; no uncertain runtime mutation was restarted.
- The Oil reference text matched both source and note text. The observed accessible button was used for the actual source operation.
- A source-patch exact-match assertion used `result` where the existing App used `count`. Earlier successful file writes were preserved; only the missing exact App replacement was then applied.
- Generic dialog/sidebar locators matched hidden or duplicate surfaces. Subsequent reads used the visible named dialog or mobile navigation surface.
- A proof record helper writes the exact provided filename. A later lookup assumed a `.json` suffix and stopped before starting the next build. The existing failure data was retained, the remaining build step was started once, and the dependent undefined build variable was recorded separately.
- A Promise-valued cache predicate was assumed to mean that the download had completed. The next cache-index read ran too early. The same native download was observed through completion (783/783); subsequent checks awaited the actual cache record and update timestamp. The download was not restarted to hide the observation error.
- The cache-byte capture helper initially lacked Python's base64 import. The import was added in the same driver and the capture continued from the read step.
- One media-field action ran before the edit dialog had opened because a preceding cache observation had stopped. No media field was changed by that failed locator; the original image context action then opened the real edit dialog.
- A native input with a datalist was assumed to have a textbox role. The existing accessible label selected the actual relation-type input.
- A guessed `EditorActions.css` path did not exist; the form's actual CSS contract and DOM were inspected instead.
- The native settings export button is labelled `匯出工作空間`, not the guessed `匯出工作區`. The observed native entry successfully produced the offline ZIP. The first successful export occurred before a download listener was attached; a second read-only export captured the actual ZIP while retaining the same current offline document and stopped runtimes.
- The original-fixture image helper assumed every attachment ID belonged to the two original attachments. It stopped on the feature workspace's newly uploaded attachment. A separate complete five-note feature reader captured every new/original image and byte sequence; the native archive comparison had already completed successfully.
- Theme options belong to the existing native select rather than separate buttons. The actual select was operated for dark and light; the dark editor was inspected and captured.

Tool-level read/setup failures are also retained in the durable task: absolute cwd rejection, a process-slot rejection for a read-only command, early thin-directory setup correction, and image/file lookups before the requested read target was available. They did not modify the actual Kanso project. Tool delays were handled by observing the same durable job/process.

## Explicit implementation boundary

The original118 complete native fixture, current offline note edit and fresh native restoration pass. The latest complete native snapshot supplies non-note records. Current local Yjs, note metadata/new notes/child links, HTML drafts, personal-task drafts and display name are merged by the offline exporter. Pending course drafts are not merged. The automatic online refresh is debounced by 1,800ms; an atomic snapshot across every possible concurrent product mutation was not established by this fixture. These boundaries are documented in the main report and are not concealed by a quality score.

Final documentation tooling: one long `write_stdin` payload was rejected by input validation before input was sent. The unchanged command was saved as an owned script and invoked once through the existing driver. No app mutation was involved.
