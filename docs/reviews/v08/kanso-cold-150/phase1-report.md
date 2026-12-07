# Kanso — independent first-contact product review

## Decision

**86/100. I would use Kanso daily for a desktop-centered research and writing practice. The observed experience does not reach my preregistered world-class standard.**

Its strongest quality is continuity: substantial native documents, history, relationships, and media survived both an ordinary workspace transfer and a genuine offline cold-start workflow. The remaining gap is screen space. Long names and doubled text turn navigation, headers, and search results into tall blocks that compete with writing.

This judgment was made without reading any previous review, requested score, builder rationale, fixture inventory, test corpus, or competitor material. Initial reading was restricted to the neutral runtime setup and the explicitly required WebCodex task-continuation skill. No application source, configuration, database, or backend was edited.

## Preregistered rubric and score

The rubric, workload, and thresholds were written before first UI navigation. See preregistered-rubric.json and preregistered-rubric.md.

| Category | Weight | Awarded | Observed basis |
| --- | ---: | ---: | --- |
| First-glance visual craft | 15 | 13 | Calm cream canvas, green accents, consistent icons, and a distinctive editorial title treatment. The populated desktop reading surface is attractive. |
| Hierarchy and navigation | 15 | 11 | Notebook creation, parent selection, moves, and full-text search work clearly. Long names expand into tall rows; the expanded tree and parallel note list require considerable vertical scanning. |
| Sustained writing | 25 | 24 | Three substantial original drafts, six native block types, and complete-text Undo/Redo/Save/Reload passed. The standalone scheduling action interrupts the title-to-writing flow. |
| Narrow layouts and actual 200% text | 15 | 8 | Normal text reflows without horizontal document overflow. Doubled text makes long notebook names greatly enlarge the fixed header and leaves a small reading area. Search results become exceptionally tall. |
| Native round-trip durability | 15 | 15 | Entire workspace transfer preserved all note fields, notebook relationships/order, document bytes, history bytes, and original image bytes. |
| Offline cold continuity | 15 | 15 | After closing every owned browser process and both runtimes, the retained profile opened offline, read all 18 notes, preserved a meaningful middle edit through reload, and exported a complete portable workspace. |
| **Total** | **100** | **86** | **Daily-use threshold passed; world-class threshold not reached.** |

Daily use required at least 80 points, writing at least 19/25, native durability at least 12/15, offline continuity at least 10/15, and no reproducible content loss. These gates passed.

World-class required at least 92 points, every category at least 80% of its available points, and no major workflow failure. The total, navigation, and narrow-layout scores fall below that standard.

## Original workload

I created nine notebooks plus the native Inbox, three notebook levels, and eighteen distinct notes. The self-authored riverfront project included observations, interviews, reading notes, a research protocol, an essay, and a weekly plan. These were review materials, not claims that real interviews took place.

The three long drafts contained 2,126, 1,635, and 1,407 words. Titles included long English names, Traditional Chinese, mixed-language text, and punctuation. The essay used paragraphs, headings, bullet items, task items, quotes, and images. One task was checked. Two original PNG diagrams were attached through the image control.

Three edits replaced text inside existing paragraphs. Every test compared complete text before editing, after editing, after Undo, after Redo, and after Save/Reload. All twelve checks passed. Original text files, the full workload, and complete operation results are retained.

## Rendered experience

The first empty screen gave a clear invitation to begin and a restrained visual identity. The green primary action, light navigation background, and warm paper canvas felt composed. Bottom tools were grouped horizontally, using space well.

The populated desktop editor retained that coherence. Seventeen-pixel body text, comfortable line spacing, and a moderate reading width supported the long essay. Headings, checkboxes, a quote, and both images looked native to the same document. Search was useful beyond titles: “maintenance” returned passages from the protocol, weekly review, and essay as well as the matching agenda.

Hierarchy became expensive as names became realistic. The expanded tree showed entire long titles over several lines. The adjacent note list also displayed large title blocks. At 1440×960 these navigation surfaces occupied 542 pixels of horizontal space and exposed relatively few items vertically. Collapsing panes and using search worked, but the default populated view made orientation slower than the underlying operations warranted.

At 390×480 with ordinary text, the long note title, standalone “安排待辦” action, decorative rule, and space before the first heading consumed much of the first screen. With actual doubled text, the notebook label in the fixed top bar wrapped into many lines. On the 320×568 capture, that header occupied roughly half the screen before the document began. Its fixed position keeps this cost present during reading.

The 390×480 search dialog remained functional at doubled text. Keyboard selection opened the second result correctly. However, filters and the long first title consumed most of the dialog height, leaving only part of the first result visible. The navigation drawer remained reachable, while doubled labels made its limited vertical area less useful.

These are judgments from directly viewed rendered screenshot content. All four normal states, the four valid doubled-text states, narrow navigation/search dialogs, and offline document/media states were visually inspected.

### Representative screenshots

Paths are relative to evidence/v08/kanso-cold-150/.

- 01-first-contact-1440.png
- normal-1440x960.png, normal-390x844.png, normal-320x568.png, normal-390x480.png
- verified-text200-1440x960-complete.png
- verified-text200-390x844.png, verified-text200-320x568.png, verified-text200-390x480.png
- verified-text200-390x480-navigation.png
- verified-text200-390x480-search.png
- 07-native-media-blocks.png
- 14-offline-cold-first-open.png
- 19-offline-media-at-end.png

## Complete native transfer

The online source export contained 62 archive entries: eighteen native document binaries, twenty-three native version binaries, eighteen Markdown files, two images, and the workspace manifest.

The entire archive was imported through the native UI into an empty isolated workspace on a fresh profile, then exported again. All eighteen note objects, all ten notebook objects including Inbox, and all twenty-three version objects were exactly equal. This covers full content, IDs, parent relationships, positions/order, created/updated timestamps, labels, and other native fields.

All eighteen document files and all twenty-three version files were directly byte-equal. The two image files were directly byte-equal between exports and to the original uploaded PNGs: 8,433 and 7,664 bytes.

Four manifest differences remained and were retained verbatim: two attachment storage paths, export timestamp, and source origin changing from the source runtime to the fresh runtime. Essay Markdown changed only its two corresponding attachment links. Native attachment IDs, note ownership, and attachment timestamps remained equal.

Archive entry order was equal after applying the two native attachment-path mappings. Container metadata differences, including export-time ZIP timestamps and affected compressed sizes, were retained separately. Original archives and raw differences were not modified to obtain a pass.

## Genuine offline cold start

The native Settings → Offline downloads → Complete workspace command reported all eighteen notes downloaded, with a 47.4 MB package. The service worker was activated and app/session/offline caches were present.

Both browser contexts were closed and both owned runtimes stopped. The recorded browser PID list became empty. Ports 24290, 24291, 24292, and 24293 were all closed. The source persistent profile remained.

The browser relaunched with only about:blank. Offline mode was set before first application navigation. navigator.onLine was false before and after opening Kanso. The app cold-opened the essay while the source runtime remained stopped.

All eighteen notes were opened offline and compared with their complete expected text. Strict string equality passed for all eighteen, including whitespace. Raw expected and actual texts are retained.

A substantive evening-observation passage was inserted inside an existing essay paragraph, saved, and reloaded while offline. The entire resulting document matched the expected edit. Status correctly indicated local storage with synchronization pending. Both images loaded at original dimensions, and cached-media bytes exactly matched the original uploads.

The whole workspace was exported offline, imported into another empty isolated workspace with a fresh profile, and re-exported. All note/notebook/version fields, all eighteen document binaries, all twenty-three history binaries, and both media byte sequences were preserved. The restored editor's entire essay text matched the offline-edited document.

This second round trip had the same four manifest difference classes: two native attachment storage paths, export time, and source origin. Markdown changes were the matching attachment paths. Both untouched archives and every raw comparison remain available.

### Durability evidence

- online-source-kanso-workspace.zip
- online-reexport-kanso-workspace.zip
- online-full-comparison.json
- online-roundtrip-raw-differences.json
- online-markdown-raw-differences.json
- online-container-raw-differences.json
- offline-cold-sequence.json
- offline-preparation-state.json
- offline-all-notes-full-read.json
- offline-middle-edit-save-reload.json
- offline-media-full-bytes.json
- offline-source-kanso-workspace-2026-12-07.zip
- offline-reexport-kanso-workspace.zip
- offline-full-comparison.json
- offline-container-raw-differences.json
- online-to-offline-raw-differences.json

Each archive is also retained unpacked. Binary equality was checked directly; no hashes, checksums, or fingerprint mechanisms were added.

## Text-scaling method and instrumentation record

The final method held the root font at 16px and CSS zoom at 1. Each viewport started from a clean reload. Natural computed font sizes were captured; a stylesheet applied exact doubled sizes and finite line heights. Newly mounted controls were measured at natural size and included at true 2×. The final desktop audit covered 363 rendered elements; each narrow editor audit covered 214. Navigation/search audits covered 306/273. Final audits had zero mismatches and zero uncovered rendered elements.

Earlier inline-style instrumentation interacted with the editor's DOM restoration and produced an invalid repeated-resize loop. A Python-only interrupt recovered the same managed driver. Only this review's browser was closed/reopened. Attempts and diagnostics were retained and were not scored as product failures. Clean reload confirmed complete text unchanged. Final screenshots use the verified stylesheet method. Supplemental sizing corrected two newly mounted desktop spans to their measured 2× sizes.

A fresh-runtime navigation once occurred before startup completed and returned connection refused. The existing runtime became ready, and the same fresh page continued. That setup timing error remained in driver output and did not affect the score.

## Highest-value product improvement

Bound navigation height when names are long or text enlarged. Keep current location understandable in a compact header, with full hierarchy available through the existing location control. Give the tree and note list a deliberate compact treatment of long names. Place scheduling within an existing metadata/action area so the first paragraph arrives sooner.

The writing and data-continuity foundation supports serious daily work in this observed workload. Improving responsive hierarchy would contribute more than another feature.

## Phase 1 seal

This report, rubric, score, and evidence index were sealed before consulting any external review or builder material. No commit or publication was performed. Subsequent cleanup is documented separately.

Sealed at: 2026-12-07T04:13:03.547674+00:00
