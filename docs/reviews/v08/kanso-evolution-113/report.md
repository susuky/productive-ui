# Kanso E113 — Frozen implementation and native evidence

## Outcome

The five frozen E106 findings are resolved in the staged candidate. A sixth issue discovered by the stricter offline run is also resolved: the existing CSV row action now downloads the cached file when the whole browser and runtime have been stopped. Native PNG and CSV downloads preserve both their original filenames and raw bytes online and after offline-first relaunch.

The candidate passed TypeScript and production build checks, all eight representative viewport/type cells, the immediate title-fill/keyboard pair, native middle edit → Undo → Redo → save → reload → exact restoration, and independent blank-runtime native import/export.

This is a builder implementation report. The original E106 score remains **93/100**, with its complete original rubric and raw observations retained. No replacement aggregate score is assigned here.

## Frozen artifacts and source boundary

| Item | Location |
| --- | --- |
| Durable task | `1dc1ac03143446e198b05bab736bffc9` |
| Authorized project | `local/productive-ui` |
| Frozen baseline | `.artifacts/kanso-evolution-105/dist-integrated-actual` |
| Frozen final candidate | `.artifacts/kanso-evolution-113/dist-candidate` |
| First-five build, retaining the discovered CSV failure | `.artifacts/kanso-evolution-113/dist-first-five` |
| Exact preimages | `.artifacts/kanso-evolution-113/source-before` |
| Candidate source | `.artifacts/kanso-evolution-113/source-after` |
| Patch and mapping | `source.patch`, `changed-manifest.json` in this directory |
| Detailed results | `evidence/v08/kanso-evolution-113/results.json` |
| Complete export differences | `evidence/v08/kanso-evolution-113/complete-export-comparison.json` |
| Replay and neutral reviewer entry | `replay.md`, `cold-entry.md` in this directory |

Paths are relative to `/home/nvidia/ping/productive-ui` unless absolute. Actual `/home/nvidia/ping/kanso` was read-only throughout this task. Only five source files are staged: App.tsx, knowledge-desk.css, styles.css, FileAttachment.tsx and BlockEditor.tsx. At freeze, all five actual files still exactly matched their stored preimages. The actual App back/forward changes are retained in those preimages and the candidate.

Integration and deployment belong to the root task. The builder performed no actual-source write, git mutation, actual backend/DB/config/env change or actual service restart.

## Matched findings

| Finding | Preserved baseline observation | Final candidate observation | Change |
| --- | --- | --- | --- |
| K106-01: immediate title fill after notebook Save | Title was 未命名 immediately after fill, after 22 paragraphs, after tags and after reload. The keyboard counterpart retained the full title and body. | Both immediate fill and keyboard routes retain the complete title and all 22 authored paragraphs through save/reload. | The existing Modal opens/closes in a layout effect. The title uses the existing new-notebook state to remain read-only until that transition finishes. |
| K106-02: child hidden under collapsed ancestor | The opened child was absent from the visible tree and its parent remained collapsed. | Native overview opening reveals the current child with `aria-current=page` and expands its ancestor. | Reuse the existing notebook ancestry disclosure action for note opening and movement. |
| K106-03: tags deep in mobile menu | Edit tags was ninth. Keyboard required nine Tab steps; the short-phone menu initially hid it. | It is second for the long note, reached in two Tabs, and fully visible at 390×480 in normal and true 2× text. | Move the existing action directly after child/sibling creation. A child with the sibling action has it third. |
| K106-04: desktop notebook metadata | Reading notebook text needed 147 px but received 130 px; fieldwork needed 136 px but received 130 px. At 2× those needs were 294 and 272 px. | The same strings receive their full measured width: 147/136 px normally, 294/272 px at 2×. | The existing metadata area flexes within a 40% bound and can wrap. No new row or label is introduced. |
| K106-05: quick-capture placeholder | Effective contrast 3.165804597 at 16 px. | Effective contrast 4.591901939, at 16 px normally and 32 px under true 2×. | Retain the existing muted color and explicitly set placeholder opacity to 1. |
| E113-06: native CSV download after stopped-runtime offline relaunch | The original row link's download was canceled. Fetching the same cached URL returned HTTP 200 with all original 116 bytes. | The existing row action downloads the CSV successfully; the existing image action also downloads its PNG. Both filenames and bytes are exact online and offline. | Extract the already existing resolved-file/fetch/Blob download implementation and reuse it from the two existing actions. No service-worker, cache, server or configuration change. |

### Title event evidence

The failed immediate-fill baseline had the notebook dialog still modal and focus on its Save button. No title input event was recorded. The native keyboard route waited for title interaction and recorded a real input.

In the candidate immediate-fill route, the title input event occurs with the modal closed and the title focused. The full title stays exact after body input, tags and reload. No sleep or extra wait was inserted between notebook Save and title entry. Both original observations remain in `before-title-fill.json` and `before-title-keyboard.json`; final paired evidence is `after-final-title-fill.json` and `after-final-title-keyboard.json`.

### Offline download evidence

The initial failing run remains in `after-fixture-offline-csv-cause.json`, `after-fixture-offline-cached-supplies.csv`, its screenshot and `original-failures.jsonl`. The cached CSV evidence contains the exact 116 original bytes.

The successful final sequence is recorded in `after-final-offline-proof.json`:

1. Use the native complete-workspace offline download and wait for its completed UI state.
2. Close the entire persistent browser and Playwright instance.
3. Stop the owned main and preview runtime; both ports 24218 and 24219 refuse connections.
4. Relaunch the same persistent profile at `about:blank`.
5. Set offline before its first navigation.
6. Open all four original notes through the UI and compare their complete titles and bodies.
7. Use the native image toolbar's Download image action and the existing CSV row's Download attachment link.

Both downloads completed with no download failure. PNG: `station-plan.png`, 8,040 bytes. CSV: `weekend-supplies.csv`, 116 bytes. All four complete title/body strings matched. The online and fresh-import download results are retained separately.

## Complete original fixture and portability

The preserved original native ZIP contains four notes, three notebooks including Inbox, four authored tags, two links, seven aliases, eight versions, a 720×420 PNG and a CSV. The long note has 22 substantive paragraphs in Traditional Chinese, English, Japanese, French and Arabic. The child includes captions, the image, the CSV and a parent link.

The E113 evidence includes exact copies of the original native ZIP, authored-source.json, authored-final-source.json, ui-before-offline.json, child-authored-state.json, original Phase 1, preregistered rubric and reproduction instructions under `original-e106`. The complete original E106 evidence remains in its existing directory.

The original note IDs, note order, hierarchy, positions, tag order, notebook records, link records and alias records are preserved. All eight original version IDs and their order remain. The two native middle-edit exercises create two additional real versions, bringing the final export to ten versions; neither original history nor original content is removed.

Complete structured note content and all eight original version records match after the existing import behavior changes the original local parent URL from `http://127.0.0.1:24206/?note=…` to `/?note=…`. Attachment IDs, ownership, metadata, filenames and raw bytes are exact; import assigns new storage paths. The long note's save timestamps change through the native edit exercise. All raw differences are retained, including the CRDT/Markdown archive entries affected by local-link rewriting or native save history.

A separate new data directory and browser profile on 24220/24221 showed **zero notes before import**. Its native file chooser imported `after-final-workspace.zip`, every complete note matched, both native downloads matched, and native export produced `fresh-import-roundtrip.zip`. The two manifests are exactly equal after excluding export time/origin and attachment storage paths. All ten versions survive this round trip.

The two title diagnostic notes and notebooks were created after the four-note export and offline comparison. They are absent from the portability fixture.

## Responsive and native validation

The final candidate completed 1440×960, 390×844, 320×568 and 390×480, each at normal text and true non-root 2× text. Representative states were overview, long-note editor, note menu and tag dialog; quick capture was measured separately. Each cell preserves the entire long-note body before and after native Tab → Enter → Escape through the tag dialog.

The retained E106 measurement script keeps the root at 16 px and zoom at 1. It measures the generated non-root font and numeric line-height ratios, records normal line heights as unknown, preserves native appearance, and reports zero scaling failures in the final cells. Actual quick-capture metrics are 16/26.4 px normally and 32/52.8 px at 2×.

The final native middle-edit result records exact Undo, exact Redo, exact saved/reloaded edited text, and exact full-text restoration. Existing parent/child links and App previous/next navigation were also exercised successfully. Final screenshots of the desktop overview, short-phone 2× menu and offline attachment state were personally inspected.

TypeScript and production Vite build exit codes are both 0. The build shares installed dependencies and 36 unchanged public media files. `source-build.json`, `typecheck.log` and `build.log` retain the build result.

## Original score and raw failures retained

| Original E106 dimension | Awarded | Weight |
| --- | ---: | ---: |
| Core authoring | 23 | 25 |
| Navigation and information | 13 | 15 |
| Data trust, portability, offline | 20 | 20 |
| Accessibility and responsiveness | 18.5 | 20 |
| Visual craft | 13.5 | 15 |
| First use | 5 | 5 |
| Total | 93 | 100 |

The original rubric and thresholds are preserved verbatim in the copied source documents. E113 adds implementation evidence and the stricter offline finding without rewriting that review.

The initial title-fill failure, initially hidden child, original mobile traversal, metadata truncation and contrast measurement remain. Harness failures also remain: the first thin-stage typecheck missing its server-helper link, a baseline visual-line restoration error subsequently corrected through native paragraph selection, a non-listening runtime launch, no-PTY EOF completion and process-quota rejections. `observations-frozen.md`, `native-actions.jsonl` and `original-failures.jsonl` distinguish those from product findings.

All owned completed runtimes and browser profiles were removed immediately after their checks. Final `df /` remained 76%, below the strict 80% limit. Frozen source, distributions, original fixture, native exports, raw evidence and replay instructions remain available for integration and the next independent review.
