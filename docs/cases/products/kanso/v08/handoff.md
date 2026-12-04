# Kanso v08 checkpoint handoff

## Preview and task
- Source repo: /home/nvidia/ping/kanso
- Durable task: e4b72405c91e4fafb0e35a2b17414983
- Current source preview: http://100.99.131.77:5198/?view=home (same host: http://127.0.0.1:5198/?view=home)
- Production build preview with the same baseline backend: http://100.99.131.77:5199/?view=home
- Baseline fixture: http://127.0.0.1:4328/?view=list&scope=all
- Separate writing-test fixture: http://127.0.0.1:4330/?view=home
- Evidence directory: /home/nvidia/ping/productive-ui/docs/cases/products/kanso/v08/

## Implemented files
1. src/components/KnowledgeDesk.tsx — new knowledge exploration surface; global full-text search, notebook/type filters, document actions through existing menus; query, focus, scroll and reload continuity.
2. src/components/knowledge-desk.css — paper/ink editorial source, full-width content index, responsive short-phone layout, dark tokens.
3. src/App.tsx — precise integration of home route, brand entry, mobile entry, preserved explicit note/list/graph/course/task routes; first new visit opens exploration while an existing active note still resumes.
4. src/lib/useWorkspaceTabs.ts — fromDesk history metadata for a meaningful mobile return.
5. tests/knowledge-desk.browser.mjs — focused browser regression; all three groups pass after awaiting settled reload results.

No commit or push. App.tsx already contained extensive uncommitted work on entry. Only our additions were made; no reset, restore or broad replacement occurred. implementation.patch is our delta against the saved entry files, including the new files. Baseline is /tmp/kanso-v08-baseline-20261204/ with status, diff, staged diff and copies of every dirty/untracked file. Existing user changes remain in place.

## Design decisions and evidence
Rendered A and B at 1440×960 with the same fixture. Chose an actual document as the visual anchor plus an index, then removed repeated desktop create action, inner bookshelf and recent rows after review. The source itself is omitted from the unfiltered index to avoid repetition. The source anchor remains stable while visiting and returning; a new browser session picks recent work.

Latest settled desktop image: benchmark-after-desktop.png.
Latest settled search image: benchmark-after-search.png.
Original comparison: design-a-desktop.png and design-b-desktop.png.
Phone evidence: after-short-mobile.png, after-mobile-return.png.
Editing/recovery: after-mobile-save-failure.png, after-keyboard-height-capture.png, after-long-document.png.
Adjacent capabilities: after-graph.png, after-canvas.png, after-database.png.
Return-fix evidence: after-index-scroll-return.png.

## Completed checks
- TypeScript and production build pass. Final build: /tmp/kanso-v08/dist-final; copied into /tmp/kanso-v08/dist-after without removing prior assets so already-open preview tabs retain their chunks.
- Desktop keyboard search → title/body edit → return preserves query and focus.
- Visible row menu → move notebook → reopen preserves body and target notebook.
- Empty search recovery and favorites filter.
- Quick capture close/reopen retains draft, then visible Save completes.
- 390×600: IME Enter does not navigate; deliberate Enter opens. Failed title PATCH retains input; retry is a 44×44 target at y60–104 and succeeds.
- 390×400: capture Save is reachable around y247–286 and saves.
- Long document: moving to another note and back returns to scrollTop 10704 and the same visible headings 43–45.
- Focused graph: 2 notes / 1 connection, Fit invoked; canvas and database open from the index.
- Browser page errors: zero in the successful exploratory runs.
- auditInterface default desktop/phone: no automatic findings. Manual paint cases inspected in rendered images.

A fixture schema error was corrected: database select options are strings in this app; the initial synthetic fixture supplied objects. Corrected both isolated fixture services and their generator. No product schema change was made.

## Observed return defect fixed
Previously, opening the bottom index result and returning changed the featured note, removed that same result from the index, and placed focus at y=-426 while scrollTop remained 629. The desk anchor now remains stable for the current session. Replay: scrollTop 506 before/after, original result focused at y814.5 and visible.

## Latest matched benchmark
5 fresh browser contexts per build, 1440×960, service workers blocked, same backend/data. Full samples/method are in benchmark.json.
| Metric (median ms) | Before | After |
|---|---:|---:|
| Searchable UI ready | 152 | 183 |
| Search result | 202 | 164 |
| Open document to visible editable content | 465 | 998 |
| Return | 40 | 41 |

Initial visible full rows: 10 → 7; complete visible titles: 7 → 7, plus the featured source above the index. Workspace width for discovery: 278 → 1223px. Search state uses the entire index immediately.

## Completed integration

The original locator-polling timings above remain as recorded. A separate browser-clock trace measures pointerdown to the first rendered editable content via requestAnimationFrame, five alternating fresh contexts per build on the same backend. Before: 453, 423, 462, 419, 438 ms (median 438). After: 446, 433, 424, 474, 433 ms (median about 433). See open-trace-initial.json and open-trace.mjs. The document-open experience is approximately unchanged; the earlier 998 ms number reflected readiness polling.

The focused browser regression passes all three groups. The reload check now awaits settled search results (aria-busy=false, exactly one result). The source product did not need a change for that test timing.

The existing Docker Compose service was rebuilt and updated with docker compose build kanso and docker compose up -d kanso. Container kanso-kanso-1 is healthy. The live entry and new JS/CSS return HTTP 200 at https://kanso.learning-shelf.workers.dev. This normal build includes the existing working tree; prior owner edits remain present. See deployment.json.

Independent cold product review and matched three-viewport captures run against isolated fixture accounts. Product use and record changes in those checks do not touch the live knowledge base.

## Durable processes
All belong to task e4b72405c91e4fafb0e35a2b17414983. Use read_process for output, not a replacement command.

| Process ID | State | Purpose / cursor |
|---|---|---|
| f4a3cbf354dc45cfb1da18d72845abb6 | running | baseline fixture 4328/4329; cursor 40 |
| 90027b8457e74b8bb41a70d81809b09b | running | Vite source preview 5198; last read cursor 379 |
| 7d870b9540344e43b57c4f1d082af674 | running | writing-test production fixture 4330/4331; cursor 40 |
| 89c52b0f917b4139b00488b5bb05099e | running | production Vite preview 5199; cursor 263 |
| 5a9e9aac311345a387fc5e243f110ea7 | completed, exit 0 | final TypeScript/build; output drained to cursor 199 |
| 56480f3db9444e11b1baf18f7d225e27 | failed, exit 1 | focused regression readiness assertion; output drained to cursor 6247 |
| a1953d99095240c898641182595a99c7 | completed, exit 0 | latest benchmark; output drained to cursor 1425 |
| 6e3ac01498f64cd280ac11ce075b937d | completed, exit 0 | successful adjacent flows; output drained to cursor 1419 |

Test fixture data: /tmp/kanso-v08/data and /tmp/kanso-v08/data-after. Fixture generator and exploratory scripts remain at /home/nvidia/ping/kanso/artifacts/kanso-v08/. Existing live data was never used for writes.
