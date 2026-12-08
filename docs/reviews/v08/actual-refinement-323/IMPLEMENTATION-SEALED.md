# Kanso323 — sealed implementation and validation record

Sealed 2026-12-08. Durable task: d86b064f97a0438f91e04c42bc6faa12.

**The three assigned corrections are implemented and the complete requested native workflow is finished.** The candidate remains a three-file change over the complete frozen Kanso308 source. The paper-coloured reading surface is preserved. This document records implementation and observations; it assigns no product score. The independent313 review and its sealed scores were not edited.

## Deliverables

- [Complete neutral reviewer entry](REVIEWER-START.md)
- [Source patch](source.patch)
- [Before/after gallery:26 pairs,52 actual images](before-after-gallery.html)
- [Complete evidence index](EVIDENCE-INDEX.md)
- [Original failures and harness observations](FIRST-FAILURES.md)
- [Complete frozen source/dist archive](../../../../evidence/v08/actual-refinement-323/replay/kanso323-source-dist.tar.gz)
- [Final completed native workspace download](../../../../evidence/v08/actual-refinement-323/downloads/32-native-export3-restored/kanso-workspace-2026-12-08.zip)
- [Owned process exits and output drain](../../../../evidence/v08/actual-refinement-323/37-owned-process-exit-drain.json)
- [Final port/process receipt](../../../../evidence/v08/actual-refinement-323/37-final-owned-ports-and-processes.json)

## What changed and why

| Assigned problem | Minimal source change | Result on the same original note |
| --- | --- | --- |
| Ctrl+Home could leave the caret above the reading window after manual scrolling | BlockEditor follows native navigation keys after the editor handles them, including an unchanged selection, using the actual visible toolbar boundary | The reproduced caret moves from y=-756.609375 to y=56.390625, inside the visible bounds56–884 |
| Native Chrome200 at physical320×568 overflowed the formatting row | Undo/Redo join the existing More group; the paragraph selector displays its name; below240CSSpx existing padding and More grid become compact | At actual160×284CSSpx/dpr2, the three row controls end at x60,106,152; the surface has no horizontal scroll |
| Active-note header discarded the identifying title prefix | NoteTabs renders the complete current title inside its existing bounded layout | Header retains 河岸修繕工作坊｜十二月計畫; very narrow paint uses the existing ellipsis while preserving the beginning |

Only src/components/BlockEditor.tsx, src/components/NoteTabs.tsx and src/writing-desk.css changed. Desktop Undo/Redo remain inline. Small screens expose their labelled commands inside the existing More panel. No secondary tool received a separate row. Manual wheel reading remains free to move away from the caret; a subsequent navigation key brings editing back into view. [Patch](source.patch), [metric record](../../../../evidence/v08/actual-refinement-323/36-before-after-metric-summary.json).

The paragraph selector previously had zero-size text and a pilcrow icon. It now visibly says 內文, with the existing other paragraph names available in the native select. This makes the control recognisable without adding explanatory UI copy.

## Preserved first failures

The baseline came from the entire frozen308 source/dist archive and the complete original native archive. It ran in a separate owned server, state and Chrome profile before any candidate edit.

The qualified Ctrl+Home reproduction used a real click into the editor, native keyboard selection, manual wheel reading to scrollTop970, then Ctrl+Home again. Selection was already at position3; the baseline left its caret offscreen. Normal Ctrl+End and130 ordinary up/down events passed in that same baseline run. The failure is the unchanged-selection return after manual reading, with the original screenshots retained. The candidate returns to scrollTop157 and exposes the caret. [Before](../../../../evidence/v08/actual-refinement-323/before-qualified-keyboard.json), [after](../../../../evidence/v08/actual-refinement-323/after-qualified-keyboard.json).

The baseline native200 row extended to x258 in a160CSSpx viewport. Opening More scrolled the document surface sideways and clipped the panel. documentElement.scrollWidth alone was160 and missed that nested overflow. Both the first painted row and first clipped menu remain in the gallery. The candidate row and panel remain within the surface; the real long-note Undo/Redo operation also ends with clientWidth=scrollWidth153 and scrollLeft0. [Native operation](../../../../evidence/v08/actual-refinement-323/24-new-work-real-undo-redo.json).

The first measurement helper used the native collapsed Range rectangle. An empty final paragraph can give a zero rectangle while a caret is visibly painted. Its original measurements remain; the qualified measurement uses the editor coordinates at the actual DOM selection. An initial focus-only sequence is also retained. All selector timeouts, stopped waiting helpers, the CDP disconnect versus whole-browser-close distinction, the transient build-output observation failures, and a final oversized receipt argument rejection are recorded in [FIRST-FAILURES.md](FIRST-FAILURES.md). None prompted a repeated native import/export.

## Paint, focus and real input

The matrix uses the same complete original long note at1440×900,390×844 and320×568. Each size includes normal paint, fixed-root text200, root+text+spacing200, and native Chrome200, with reading and focused paint. There are25 before and25 after frames, plus the qualified Home pair in the gallery.

Fixed-root text200 holds the root at16px and doubles the previously computed text font sizes. The combined mode uses a32px root, doubled computed text fonts, line-height1.5, letter-spacing.12em, word-spacing.16em and paragraph spacing2em. Native zoom is selected through Chrome Settings appearance at200%; physical320×568 becomes actual160×284CSSpx with dpr2. No CSS zoom or page-scale emulation substitutes for native Chrome zoom. Screenshots observe actual paint after animation frames; toast disappearance is not a layout remedy. [Matrix method](matrix.mjs), [before](../../../../evidence/v08/actual-refinement-323/before-matrix.json), [after](../../../../evidence/v08/actual-refinement-323/after-matrix.json).

The candidate passed Ctrl+Home, Ctrl+End, repeated Home after manual reading, and the long ordinary arrow-key sequence. The narrow sequence includes390,320 and native200@320. Actual trusted touch opens More; Tab moves from Undo to Redo with visible focus. The new business note was edited through real controls and keyboard input; native200 Undo removed the final handoff text and Redo restored the exact whole text. [Narrow keyboard](../../../../evidence/v08/actual-refinement-323/07-narrow-keyboard-touch.json), [touch/focus](../../../../evidence/v08/actual-refinement-323/07-touch-and-menu-focus.json), [Undo/Redo](../../../../evidence/v08/actual-refinement-323/24-new-work-real-undo-redo.json).

Visually, the desktop retains its paper surface, serif manuscript title and bounded reading column.390 has a clear three-control row and readable full identifying header. At320/native200, the existing header is abbreviated by available width and the two-column More panel gives commands their visible names. The source correction does not expand the toolbar vertically.

## Complete original content and actual file use

The canonical original input is [kanso-fresh-next-edit.zip](../../../../evidence/v08/actual-refinement-323/inputs/kanso-fresh-next-edit.zip),269,689bytes. It contains14 notes,6 notebooks,3 relations,24 aliases,26 versions,10 original attachments and one unfinished quick-capture draft with its86-byte pending attachment. The courses and personalTasks objects retain their full settings and structures; they contain zero actual course sources and zero actual personal tasks.

Every original note was opened through the real command palette, read as full text, and traversed from top to end. The14-note record has no missing original text fragments. The original39-block version was read across both pages. The unfinished draft was opened, read and closed without submitting it. [Full-note readings](../../../../evidence/v08/actual-refinement-323/09-online-read-all-notes.json), [original history](../../../../evidence/v08/actual-refinement-323/11-history-read.json), [draft comparison](../../../../evidence/v08/actual-refinement-323/10-draft-original-comparison.json).

All10 original attachments were downloaded through actual browser downloads, reaching the completed event, and opened. PNGs decode at1000×700; text files are read in Chrome; both CSV copies are opened and parsed as their complete rows. The files were downloaded and opened again during the server-down cold run, and again after the second empty restore. Each set matches the original archive by direct bytes. The unfinished draft attachment was also downloaded and opened in each stage. [Online bytes](../../../../evidence/v08/actual-refinement-323/08-original-downloads-direct-comparison.json), [cold bytes](../../../../evidence/v08/actual-refinement-323/15-cold-downloads-direct-comparison.json), [restored bytes](../../../../evidence/v08/actual-refinement-323/31-restored-downloads-direct-comparison.json), [final draft text/file](../../../../evidence/v08/actual-refinement-323/31-restored-draft-direct-comparison.json).

## Whole browser/server cold run

The UI downloaded the complete workspace offline package and displayed14篇 ·48.2MB ·已下載. The whole candidate Chrome and server then exited with code0;26362,26363 and26371 refused connections. Chrome restarted using its owned existing profile on about:blank while the server remained stopped. Offline was configured before the first app navigation. [Package completion](../../../../evidence/v08/actual-refinement-323/12-offline-preparation.json), [closed ports](../../../../evidence/v08/actual-refinement-323/13-whole-cold-ports-closed.json).

The actual navigator values are retained exactly: on about:blank before navigation, navigator.onLine=false and its native getter=false; after app navigation, both were true. No navigator override was installed. The cached app and full original note opened. With service-worker bypass enabled and cache:no-store, the API request failed with TypeError:Failed to fetch while the server was down. All10 originals and the pending draft file were then downloaded successfully from the local workspace. [Before navigation](../../../../evidence/v08/actual-refinement-323/14-before-first-navigation.json), [cold observation](../../../../evidence/v08/actual-refinement-323/14-whole-cold-offline-result.json).

The backend was subsequently restarted from the same owned state. The no-store service-worker-bypass API request then returned200. The report therefore records successful cached reading/downloads during actual server unavailability and the observed change in Chrome's online signal. [Restarted network](../../../../evidence/v08/actual-refinement-323/17-backend-restarted-network.json).

## Two genuine empty restores and meaningful new work

| Native file | Completed bytes | Workspace content |
| --- | ---: | --- |
| [Export1](../../../../evidence/v08/actual-refinement-323/downloads/17-native-export1/kanso-workspace-2026-12-08.zip) |269,694|Complete original workspace |
| [Export2, after actual new work](../../../../evidence/v08/actual-refinement-323/downloads/27-native-export2-new-work/kanso-workspace-2026-12-08.zip) |298,341|Original workspace plus the new complete business note |
| [Export3, after second empty restore](../../../../evidence/v08/actual-refinement-323/downloads/32-native-export3-restored/kanso-workspace-2026-12-08.zip) |298,345|The same full15-note workspace, exported from the second restore |

Each file was opened as its actual downloaded ZIP and every entry was read. No synthetic archive was substituted. Export1 was selected by the real import file chooser in the first fresh environment. Export2 was selected in the second fresh environment. Before imports, both owned profile/state paths had been absent; the new databases had zero notes, relations, aliases, versions, attachments and CRDT documents, with one default empty notebook. The browser records show an empty workspace. [Absent paths](../../../../evidence/v08/actual-refinement-323/18-empty-restore-paths-before-start.json), [empty database1](../../../../evidence/v08/actual-refinement-323/18-restore1-empty-database.json), [empty database2](../../../../evidence/v08/actual-refinement-323/28-restore2-empty-database.json).

The new business work is 河岸修繕工作坊｜場勘後執行方案｜定稿, note b2e5c041-0631-4161-b9d7-5d61908628df. Its41 blocks include21 nonempty paragraphs covering entrance arrangements, volunteer responsibilities, timings, access, workstations, the object-story trial, observations, original-file handling, handoff and cleanup. Door width and elevator timing remain pending because the original records leave them unresolved. [Complete written work](new-business-note.txt).

The actual workflow created a working title, typed the full plan, saved a version, renamed it to the final title, added handoff instructions, performed real native200 Undo/Redo and saved the final version. After the second restore, the full note text exactly matched the saved text. Its41-block latest version was read across all three history pages. [Final saved values](../../../../evidence/v08/actual-refinement-323/25-new-work-final-values.json), [restored whole text](../../../../evidence/v08/actual-refinement-323/30-restored-new-work-full-values.json), [restored full history](../../../../evidence/v08/actual-refinement-323/30-restored-new-history.json).

## Full values, binaries and ownership envelopes

The comparisons retain every field, nested value and text character. The only separated metadata are exported_at/sourceOrigins and attachment storage path ownership remapping. Markdown is compared exactly after replacing only those corresponding attachment paths. Media is compared directly by bytes.

- Original→Export1: zero business differences;10 storage-path remappings; original and pending media identical.
- Original→final: all14 original notes, all26 original versions,6 notebooks,3 relations,10 attachment records, the unfinished draft and all24 original aliases preserved exactly. Added:one note,3 versions and3 title aliases. All40 original document/version binary entries remain byte-for-byte equal.
- Export2→Export3: zero business differences across the complete15 notes,29 versions,27 aliases and all remaining sections. All44 document/version binary entries remain byte-for-byte equal. The10 original media files and pending file remain byte-for-byte equal. Markdown matches after only the recorded storage-path remapping.

The original alias list grows by exactly 未命名, the new working title and the final title, all tied to the one new note. The raw list-length difference is retained, with the original24 aliases independently confirmed as exact members. [Complete final summary](../../../../evidence/v08/actual-refinement-323/32-final-business-summary.json), [full second-restore comparison](../../../../evidence/v08/actual-refinement-323/32-second-restore-full-comparison.json), [full original-to-final comparison](../../../../evidence/v08/actual-refinement-323/32-original-to-final-comparison.json).

## Build, freeze and cleanup

TypeScript noEmit completed with exit0. The owned Vite build used --configLoader native and its own root/cache/output; it completed with exit0. The complete156,046-byte build output was drained and retained, including existing module-directive warnings. The frozen archive is49,713,943bytes with1,400 entries:560 source files,819 dist files, launcher/tools and the owned Vite config. node_modules and .git are excluded; the neutral entry explains the read-only dependency link. [Build log](../../../../evidence/v08/actual-refinement-323/04-build.log), [archive contents](../../../../evidence/v08/actual-refinement-323/34-frozen-source-dist-contents.json).

All11 long-lived owned browser/server/guardian resources exited0 and have fully drained output receipts. The two stopped waiting helpers exited-15, and the initial settings-selector helper exited1; their first observations and outputs remain. At the final check, every port26360–26379 returned connection-refused111, with zero remaining owned browser/server/guardian processes. Formal Kanso/Training Atlas repositories, their services, shared19544 and other agents' directories were not changed. [Exit/drain receipt](../../../../evidence/v08/actual-refinement-323/37-owned-process-exit-drain.json), [complete resource log](../../../../evidence/v08/actual-refinement-323/37-owned-process-output.log), [final ports/processes](../../../../evidence/v08/actual-refinement-323/37-final-owned-ports-and-processes.json).
