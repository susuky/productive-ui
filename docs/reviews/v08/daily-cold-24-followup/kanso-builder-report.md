# Kanso iteration 24 builder follow-up

## Outcome and frozen handoff

The candidate addresses K1–K6 from the sealed daily-cold-24 ledger. Exact source and build were frozen at **2026-12-05T20:07:55.030497+00:00**. Final build 10 passed TypeScript and Vite with exit 0. This builder follow-up assigns no score. Original phase 1/phase 2 reports, deductions, downloads and manifests remain sealed.

The deliverable is an 11-file patch against a full copied Kanso working-tree baseline that included concurrent uncommitted work. The builder edited only the isolated candidate; root owns merging and deployment.

- [Candidate freeze and exact changed-file list](../../../../evidence/v08/daily-cold-24-followup/kanso-candidate-freeze.json)
- [Narrow patch](../../../../evidence/v08/daily-cold-24-followup/kanso-iteration24.patch)
- [Frozen build inventory](../../../../evidence/v08/daily-cold-24-followup/kanso-frozen-build-files.json)
- [Final public manifest](../../../../evidence/v08/daily-cold-24-followup/kanso-public-manifest.json)
- [Neutral independent-review operations](kanso-operations.md)

Candidate source: /home/nvidia/ping/productive-ui/.artifacts/daily-cold-24-followup/kanso/source-iteration24

Frozen frontend: /home/nvidia/ping/productive-ui/.artifacts/daily-cold-24-followup/kanso/dist-iteration24-frozen

The frozen frontend contains 798 files, 66,958,728 bytes. Every changed file has a complete candidate copy and, where it existed, a complete baseline copy alongside the patch.

## Original findings and actual changes

| ID | Original observation | Candidate behavior |
|---|---|---|
| K1 | 320×568 title viewport 59 px; 119 px text without a continuation cue. | A 44 px disclosure appears inside the existing title area when clipped. Final 320 normal expands 59→151 px, with the complete original title intact. |
| K2 | 390×844 exact 2× title viewport 178 px; 416 px text. | In-place disclosure expands 178→480 px in the final case. Focus expands a clipped title; Escape collapses it; Enter still moves to the body. |
| K3 | A 308 px native drawing strip held 1,100 px of tools with weak scrolling cues. | Two 44 px edge controls scroll that same native strip. Final 1024×768 2× is 308 px wide with 1,188 px content including arrow space. Actual scroll and native text-tool selection work. |
| K4 | Native export was in the canvas file menu; import was in global Settings. | Import now opens the existing native chooser/parser from the existing canvas file menu. Actual native files were imported in both the copied workspace and an empty workspace. |
| K5 | Undo restored content/IDs but recomputed text and arrow geometry. | A reproducible Excalidraw 0.18.1 integration preserves exact native history geometry for complete moves, rotations and the reproduced centered text-edit path. |
| K6 | Phone filters and overflow controls had weak size/prominence. | Phone overflow targets are 44×44 px with normal text color. One filter control in the existing index row opens the same native selects. At short heights the menu opens above the row. Actual touch opens the existing filter and note-action controls. |

The full original long title and short title **走讀** were used throughout. All 20 title cases retain complete values. All 10 short-title cases keep the disclosure hidden. Short-title heights are 43/86 px on desktop and 32/64 px on phones at normal/2× text. Secondary utilities occupy existing controls and rows.

- [20 title cases](../../../../evidence/v08/daily-cold-24-followup/kanso-iteration24-title-v2-matrix.json)
- [10 home/filter cases](../../../../evidence/v08/daily-cold-24-followup/kanso-iteration24-home-v2-matrix.json)
- [10 native canvas cases](../../../../evidence/v08/daily-cold-24-followup/kanso-iteration24-canvas-matrix.json)
- [Title keyboard edit, native Undo and reload](../../../../evidence/v08/daily-cold-24-followup/kanso-full-title-keyboard-corrected-reload.json)
- [Actual phone touch controls](../../../../evidence/v08/daily-cold-24-followup/kanso-touch-final-home.json)

## Exact typography

The matrix covers 1440×900, 1024×768, 390×844, 320×568 and 390×420 at normal and exactly 2× text. Each capture snapshots every HTMLElement together, including HTML and HEAD. It requests twice each original computed font size and each originally numeric line height, then records actual computed values. Native appearance remains unchanged.

[The complete observation index](../../../../evidence/v08/daily-cold-24-followup/kanso-typography-observation-index.json) links original/requested/actual measurements, including post-disclosure and post-native-menu observations. All final complete captures have zero font-size, numeric line-height and appearance mismatches.

One home capture at 390×844 gained 16 HEAD preload links after the snapshot. Its original observation remains incomplete. A subsequent full snapshot includes 564 elements, including HTML, with no additions, disconnections or measured mismatches: [complete recapture](../../../../evidence/v08/daily-cold-24-followup/kanso-home-390x844-recapture-complete.json). Originally nonnumeric line heights have a null numeric request; no numeric original or undefined doubling is invented.

Layout matrices were completed on builds 7/8. Builds 9/10 changed only the native history integration. Final native history, text-edit and empty-workspace import operations ran on the final build.

## Native history: actual cause and correction

Waiting for font readiness did not eliminate the Undo drift. Excalidraw 0.18.1 records changed fields in Delta.calculate, applies them in applyDelta, then unconditionally calls redrawTextBoundingBoxes and redrawBoundArrows. Those calls recalculate geometry after the historical values are already restored.

[Exact installed source excerpts](../../../../evidence/v08/daily-cold-24-followup/kanso-native-history-source-excerpts.txt) and full native downloads are preserved. The patch is implemented in scripts/excalidraw-history.mjs and vite.config.ts. No vendor file in node_modules was edited.

Native delta application, conflict handling and ordering remain active. Redundant later layout is skipped only for:

- Complete moves/rotations with affected bindings and matching text transformation.
- The reproduced single centered-text edit, with unchanged container and typography, matching complete historical fields, and centered before/after geometry.

Added/removed elements, incomplete bindings, resize cases and tested remote changes continue through native layout.

The first rotation test exposed width 320.17974853515625→321 on Undo. The first text-edit test exposed width 333.8996887207031→336 and x 661.0501556396484→660. Both failed versions, screenshots, complete native files and every field difference remain published. Corrections were verified through new native imports and new filenames.

| Actual interaction | Complete comparison |
|---|---|
| Mouse move +50,+25 → Undo → Redo | All 11 elements retain exact geometry, text, IDs and bindings; only 9 version/versionNonce/updated fields change per history step. |
| Native rotation → Undo → Redo | Exact geometry, angles, text and bindings; only 9 version metadata fields change. |
| Full original B paragraph edit → Undo → Redo → Undo | Exact original/wrapped text and geometry; only 3 text version metadata fields change. |
| ArrowRight → Control+Z | Exact geometry and bindings; only 9 version metadata fields change. |
| Phone touch drag → native Undo | Exact geometry and bindings; only 9 version metadata fields change. |
| Space-drag + native 110% zoom | All exported scene fields unchanged. |
| Phone pan + two-finger pinch | All exported scene fields unchanged. |

- [Move/rotation full differences](../../../../evidence/v08/daily-cold-24-followup/kanso-native-rigid-v2-full-differences.json)
- [Final text/keyboard/camera full differences](../../../../evidence/v08/daily-cold-24-followup/kanso-native-interaction-v2-full-differences.json)
- [Touch gestures and full differences](../../../../evidence/v08/daily-cold-24-followup/kanso-touch-full-differences.json)
- [Eleven focused guard checks from actual native exports](../../../../evidence/v08/daily-cold-24-followup/kanso-native-history-final-checks.json)
- [Original rotation failure](../../../../evidence/v08/daily-cold-24-followup/kanso-native-rotation-full-differences.json)
- [Original text-edit failure](../../../../evidence/v08/daily-cold-24-followup/kanso-native-interaction-full-differences.json)

Touch evidence uses Chromium touch emulation, Playwright taps and CDP touchStart/touchMove/touchEnd native input. No application state was injected.

## Empty-workspace native roundtrip

A separate private server started with seed:false and an empty data directory. The UI showed zero notes. A temporary canvas named 走讀 was created visibly, then the existing canvas file menu opened the real chooser for a complete downloaded Excalidraw file.

The imported canvas retained its full title. All 11 IDs, four complete multilingual text objects, geometry, container relations, three arrow relationships, files and app-state fields matched after import, reload and a new phone browser context.

Each complete-file comparison has exactly one difference: source changes from http://127.0.0.1:18276 to http://127.0.0.1:18278, the new fixture origin. It remains explicit in the full comparison.

- [Full comparison, IDs, relationships and complete text](../../../../evidence/v08/daily-cold-24-followup/kanso-fresh-native-roundtrip-full-differences.json)
- [Source native file](../../../../evidence/v08/daily-cold-24-followup/kanso-native-interaction-v2-camera-panned-zoomed.excalidraw)
- [Imported file](../../../../evidence/v08/daily-cold-24-followup/kanso-fresh-native-imported.excalidraw)
- [Reloaded file](../../../../evidence/v08/daily-cold-24-followup/kanso-fresh-native-reloaded.excalidraw)
- [Fresh-session file](../../../../evidence/v08/daily-cold-24-followup/kanso-fresh-native-fresh-session.excalidraw)

## Writing and interrupted work

The short-title document was typed through visible editor controls using the complete original multilingual body. Markdown markers remained literal in that interaction; the full wording is preserved. The original follow-up paragraph was entered offline, then survived reconnection, reload and a new phone context. Its complete 801-character rendered body equals the reloaded body.

[The writing/offline/fresh-session record](../../../../evidence/v08/daily-cold-24-followup/kanso-short-offline-reload-fresh-session.json) retains all full before, follow-up, offline, reloaded and fresh text. The original input declaration remains in the sealed phase 1 preregistration.

## Preserved failures

| Attempt | Cause and correction |
|---|---|
| Initial title matrix | Glyph/padding overflow exposed an unnecessary short-title disclosure. Final padding and clipping threshold correct it. |
| Initial enlarged phone filters | Two inline selects crushed their labels. The same controls now open from the existing row. |
| First menu position | Button anchoring extended left of the viewport. Anchoring now uses the index row. |
| First short-height menu | The menu overlapped the bottom dock. It now opens above when space is available. |
| Build 4 | A variable was inserted in the wrong lexical scope. Failed source and TypeScript output remain; later builds pass. |
| Browser failure 020 | Return locator absent in multi-tab canvas state; actual Explore control worked. |
| Browser failure 023 | Native input-check locator hit its icon overlay; visible label selected the actual tool. |
| Browser failure 029 | Mobile save-status span was hidden; actual title Undo/reload verified persistence. |
| Browser failure 037 | Callback-based fs.writeFile lacked a callback. No UI action had run. Corrected filesystem call ran the native rotation sequence. |
| Browser failure 043 | Phone canvas lacks the desktop zoom-reset control. Actual phone gestures were subsequently operated and compared. |
| Early scroll screenshot | Animation was in progress; original and settled screenshot both remain. |
| Early font-readiness keyboard Undo | Timing/grouping did not restore the intended position. A separate native visible Undo reproduced the real geometry drift with fonts ready. |
| Operational reads | Invalid source filename, Python syntax/read-range errors and no-match searches were corrected without product deductions. |
| Final document assembly | A JavaScript template delimiter caused orchestration parsing to fail before any command ran. The corrected call writes this report. |

[Complete command log](../../../../evidence/v08/daily-cold-24-followup/kanso-followup-command-log.jsonl) and [221,950-byte process output](../../../../evidence/v08/daily-cold-24-followup/kanso-browser-process-output.jsonl) preserve download events, failed attempts and corrections.

## Helper and transferable guidance

The separately sealed helper still consists of audit-page.mjs, text-enlargement.mjs and its focused test. The original HTML-root failure and first correction's editor-rerender failure remain intact.

[Helper handoff/API](kanso-text-enlargement-handoff.md) and [sealed helper manifest](../../../../evidence/v08/daily-cold-24-followup/text-enlargement-public-manifest.json) specify its exact scope.

Proposed wording for root:

- When meaningful titles are capped, provide discovery and complete reading in the same title area; preserve compact short titles.
- Put secondary import/return actions in existing relevant menus; measure reachability at short heights.
- Observe actual DOM rerenders after enlargement, preserve incomplete observations, and recapture new HTMLElements before claiming complete coverage.
- Compare native history/file transfer using complete meaningful fields and relationships; preserve origin/version differences explicitly.

## Closure and merge

Owned fixtures on 18274, 18276 and 18278, and the owned browser driver, all exited 0 with final output drained. Temporary contexts were closed. No other agent's process was closed. [Process closure](../../../../evidence/v08/daily-cold-24-followup/kanso-process-closure.json) records outcomes.

Apply the 11-file patch against its supplied baseline while preserving concurrent edits, then build merged source. The native integration targets installed Excalidraw 0.18.1 and fails visibly if its expected implementation changes. Root owns deployment and fresh independent acceptance review.
