# Kanso 335 — implementation and evidence

## Result

The final candidate fixes the two full-page semantic findings and the narrow search-input failure observed during native Chrome 200% use. It changes three source files. The other 558 source files match the frozen 328 archive directly. The source, built application, launch tools and portable configuration are in the final 49,717,976-byte archive.

The complete native workspace was imported through the actual application file chooser into a new private state. Normal search, keyboard navigation, touch search, title editing, body editing, native saving and reload were exercised against complete documents. The 1521-character document remained intact when a 35-character paragraph/newline addition produced a 1556-character document; the entire saved text read back identically after reload and search navigation.

Use [REVIEWER-START.md](REVIEWER-START.md) as the neutral entry for independent review. It contains candidate paths, complete inputs, and isolated start/build instructions.

## Exact implementation

| File | Change | Result |
|---|---|---|
| src/App.tsx | Remove the search button's overriding aria-label | Chrome derives the accessible name from the entire visible search label and shortcut. |
| src/components/NoteSurface.tsx | Add role=heading, aria-level=1, and the current title as the accessible name to the existing title-field container | The document has a level-one heading while retaining its original editable textarea, layout and input behavior. |
| src/writing-desk.css | Add one max-width:240px block for the command dialog | Narrow search retains a visible input, filter and close control on one row. Decorative search/result glyphs yield space to text. Full result text remains available. |

[IMPLEMENTATION.patch](IMPLEMENTATION.patch) contains the complete source difference. The change adds no visible heading, label, explanatory text, action row, data handler or storage behavior. The narrow rules change dialog width, spacing and noninteractive glyph visibility; they preserve the existing filter and close controls.

## Full-page semantics and layout

The preserved baseline at 1440 × 900 contains label-content-name-mismatch and page-has-heading-one. At 390 × 844 and 320 × 568 the baseline contains page-has-heading-one. These are the original raw full-page audits, saved before editing source.

The six subsequent normal states—light/dark at 1440, 390 and 320—each have zero axe violations. The six stable text-200% states also have zero violations. The three repaired native-zoom states and final normal 1440/390 checks have zero violations. Every audit uses the whole page with new Axe({page}).analyze(); no workspace selector or include filter was used.

Chrome's actual accessibility tree reports the search name as “搜尋工作區 Ctrl+K”, including the complete visible “搜尋工作區” and “Ctrl+K”. The title container is a named level-one heading, and its child remains a focusable, editable, multiline textbox named “筆記標題”. Editing the title changes the heading name immediately. Native Undo restores both; Enter moves focus into the body editor.

The title-field position, size and computed font/line-height values are identical before/after at all three normal widths and both themes:

| CSS viewport | x | y | width | height |
|---|---:|---:|---:|---:|
| 1440 × 900 | 355.75 | 88 | 836 | 58.5 |
| 390 × 844 | 22 | 65 | 339 | 81.078125 |
| 320 × 568 | 18 | 65 | 277 | 74.53125 |

These are measurements of the existing title-field container. No new DOM wrapper or visible title was inserted. [BEFORE-AFTER.md](BEFORE-AFTER.md) links unedited, matched screenshots.

## Actual work and full-text readback

The native workflow opened “河岸修繕工作坊｜十二月計畫” through the visible search button and keyboard Enter. Its complete body contains 1060 characters. Ctrl+K and Enter returned to “工具保養夜｜場地、教學與交接安排”; its complete 1521-character body matched the baseline exactly.

A temporary title suffix verified live heading naming and native Undo. Enter then focused the body editor. A native keyboard addition recorded the next handoff action, producing 1556 characters. The application saved it normally; reload returned the exact entire value with the original title. Both the entire before and after values are retained in native-edit-save-reload.json.

Touch input opened the navigation search entry and selected the complete original at 390 and 320. Keyboard search returned to the edited document with exact whole-text equality. The 390 trace records focus returning to the navigation trigger at the observed instant; the 320 and desktop return observations record the title textarea. No focus behavior or tab order was changed.

The repaired 160 CSS workflow again completed native input, ArrowDown/ArrowUp/Enter result selection, original-document readback, pointer result selection back to the edited document, reopening and typing in search, and Escape. Title editing, heading-name synchronization, native Undo, Enter-to-body and reload were repeated in that directly affected state. All complete original and edited body comparisons were true.

## Text and native Chrome enlargement

Text-only enlargement used the frozen Skill321 helper in two modes: every element except the root, and every element including the root. Each mode was observed at 1440, 390 and 320. The first six collections retained complete=false because temporary editor hover portals disconnected during collection. Surviving elements had zero font, numeric line-height or native-appearance mismatches. Those original files remain unchanged.

After moving the pointer away and allowing the existing hover controls to settle, all six measurements have complete=true, zero disconnected/added elements, and zero font/line-height/appearance mismatches. Full text stayed exact and the heading remained present. The original desktop enlarged-text screenshot also retains the existing sidebar wordmark wrapping; 335 makes no sidebar typography change.

Native zoom was selected through Chrome Settings → Appearance → Page zoom → 200%. Settings screenshots and the action trace are retained. No CSS zoom substitute was used. The following table keeps requested dimensions, observed CSS viewport and actual PNG raster separate:

| Requested physical size | Observed CSS viewport | Captured PNG raster | DPR | Search input CSS width | Full-page violations |
|---|---|---|---:|---:|---:|
| 320 × 568 | 160 × 284 | 320 × 568 | 2 | 74.0 | 0 |
| 390 × 844 | 195 × 422 | 390 × 701 | 2 | 109.0 | 0 |
| 1440 × 900 | 720 × 450 | 1440 × 757 | 2 | 465.0 | 0 |

Chrome reports a minimum outer-window width of 500 at the two narrow sizes. The raw outer-window, screen, visual-viewport and raster values are retained independently in the evidence. The repaired critical case is the 320 × 568 raster at 160 × 284 CSS, DPR 2.

At that width the first search input had zero width. The native fill timed out, and the raw screenshot showed only the header icons. The original failure and the native-keyboard continuation remain saved. The small dialog CSS change increases the input to 74 CSS px, keeps its actions inline, and gives the full result copy the width previously occupied by decorative glyphs. At 195 CSS px the input is 109 px. The repaired three-size workflows all completed, including search reopening and full-text return.

## Continuity with the completed 328 native evidence

The full 328 native evidence is inherited through direct source equivalence. All server, shared and src/lib files are unchanged, including the offline version manifest, native workspace backup/transfer, collaboration/CRDT, durable drafts and original-file handling. public/sw.js, BlockEditor.tsx and FormattingMore.tsx are unchanged as well.

| Retained 328 evidence | Corresponding unchanged implementation | Recorded result |
|---|---|---|
| empty-one-full-equality.json | server/workspace-backup.mjs, server/transfer.mjs, collaboration and serialization | 17 business sections; 62 payloads compared directly, all bytes equal. |
| empty-two-full-equality.json | The same native export/import and complete-document implementation | 17 business sections; 66 payloads compared directly, all bytes equal. |
| fixed-whole-cold-offline-proof.json | public/sw.js, offlineWorkspace.ts, offlineLibrary.ts, server/search-workflows.mjs | Whole Chrome/server shutdown, offline first navigation, backend still closed, unique bypass-SW/no-cache/no-store request failed with ERR_INTERNET_DISCONNECTED; navigator value retained. |
| fixed-cold-complete-work.json | The same editor, versions, attachments and offline manifest implementation | Raw version observations, native Undo/Redo, full-text reload equality and native download receipt remain available. |

The complete raw 328 records, original failures and recovery remain in their sealed directory. Selected original evidence is copied under inherited328/ for convenient inspection. No cold or two-empty restore chain was repeated in 335 because none of those implementations changed. The added 335 acceptance consists of real native import, editing, saving, reload and the changed UI workflows.

The primary native input remains the same 269,689-byte complete original workspace. The continued workspace remains 380,354 bytes. All original standalone files and both ZIPs compare byte-for-byte with the frozen 328 input. The candidate archive excludes runtime state, Chrome profile and dependency links; the neutral entry points each reviewer to a new private state and profile.

## Build, incidents and cleanup

TypeScript no-emit and the initial Vite build completed with exit 0. The final CSS build completed with exit 0 using the supplied owned configuration and --configLoader native. All build/cache output stayed in 335's own directory.

[INCIDENTS.md](INCIDENTS.md) preserves the initial project-label rejection, the transient text-measurement collections, and the real zero-width search failure and repair. [EVIDENCE-INDEX.md](EVIDENCE-INDEX.md) maps the raw data, screenshots, traces, measurements and source comparison. [CLEANUP.md](CLEANUP.md) records normal owned-process termination, final controller drain and all twenty allocated ports.

Formal applications and sealed 322/323/328 artifacts were read-only throughout. No deployment, formal restart, commit, push, provider authentication or added hash/checksum mechanism was used.
