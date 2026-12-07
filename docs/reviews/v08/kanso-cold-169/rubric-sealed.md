# Kanso cold review 169 — pre-UI sealed rubric
Sealed: 2026-12-07T07:40:18.196409+00:00
Status: PRE-UI, immutable. No product build, screenshot, implementation source, README, builder report, previous result or other review has been opened. Necessary WebCodex skill and repository AGENTS were read.
Product under review: only /home/nvidia/ping/productive-ui/.artifacts/release-integration-168/dist-integrated-actual, after parent confirms readiness.
Reviewer task: 3f79bdc9a63b482e8cec418793c199e7.

## Actual goal
An ordinary person without design training maintains a useful work/knowledge notebook over repeated days: create, understand, write, revise, organize, retrieve, capture incomplete thoughts, attach source material, take the whole notebook elsewhere, and continue without a running server. Assess the product actually presented, with original failure evidence.

## 100-point rubric
| Dimension | Points | Observable allocation |
|---|---:|---|
| First impression and reading quality | 18 | Clear visual hierarchy and recognizable next action 6; attractive, coherent typography/spacing/color 6; long-form reading density, line lengths and attention 6 |
| Writing and revision | 20 | First native title/body insertion and selection 5; fluent sustained editing without focus/caret/content loss 6; discoverable Undo/Redo/save state/reload 5; version review and restoration with clear context 4 |
| Organization and retrieval | 14 | Nested notebooks and movement 5; search/reopening current work 4; links, aliases and navigation context 5 |
| Capture and source material | 12 | Quick capture discovery and low-friction entry 4; unfinished text+attachment+destination survives transitions 5; image/attachment legibility and access 3 |
| Keyboard, phone and enlarged text | 14 | Keyboard reachability/focus and ordinary shortcuts 4; 390×844, 320×568 and 390×480 usable native journeys 5; true 2× font size AND line height, root16/zoom1, no hidden essential controls 5 |
| Data continuity, portability and cold offline use | 22 | Complete native ZIP→empty profile/runtime→native import→re-export, all fields/IDs/order/relations/full text/versions 8; every original media byte preserved 4; entirely new Chrome process with same profile, runtime closed, offline BEFORE first navigation, edit/save/reload/export 7; cold export restores correctly in another fresh environment 3 |
| **Total** | **100** | |

## Scoring anchors
For each allocated subcriterion: full points means clear, direct and dependable in the specified workload, with no meaningful repeated-use friction. About 80% means successful with a small recoverable detour or roughness. About 60% means repeated effort, ambiguity, or a workaround that materially burdens daily use. About 30% means partial completion or serious friction. Zero means unavailable, blocked or loss of the relevant outcome. Fractional points are permitted, then total is rounded once to one decimal. Captured-but-unviewed screenshots cannot support aesthetic judgments.

## Fixed decision thresholds
- World-class: ≥92/100; every dimension ≥80% of its maximum; all hard gates pass; ordinary first-use and repeated workflows have no major unresolved defect.
- Daily adoption: ≥80/100; writing/revision ≥16/20 and data continuity ≥18/22; all hard gates pass; main create/write/retrieve/return flow can be used without ongoing troubleshooting.
- Promising but below adoption: ≥65/100 without satisfying daily adoption.
- Below routine-use standard: <65/100, or a hard-gate failure regardless of numeric score.
Aesthetic excellence is separately stated and never substituted for workflow or continuity scores.

## Hard gates
1. Native create/edit/save/reload preserves intended title and complete body without content or caret corruption that prevents completion.
2. Full export/import/re-export retains all notebook/note/media/version records, IDs, ordering, relations and complete content. Every differing field is reported; no field is deleted or ignored to claim equality. ZIP container timestamps/compression metadata are described separately from entry content.
3. Genuine unfinished Quick capture text+attachment+destination can be recovered after leaving/reloading and is present in an appropriate full backup/restore outcome.
4. True cold offline launch from a new whole Chrome process with the existing profile, server stopped and offline set before first navigation, opens the notebook and permits native edit/save/reload/export. Export then restores through native UI in a fresh environment.
5. At each required phone viewport and true 2× text/line-height, essential reading, navigation and save/capture actions remain reachable using ordinary scrolling/panes/dialogs.

## Workload and order
A fictional community repair workshop notebook, not a demo-specific benchmark: 4 complete long articles, 4 notebooks including two nested levels, links/aliases, deliberate revisions and version history, 1 original PNG plan, 1 original CSV source attachment, and a genuinely unfinished Quick capture with text, its own attachment and a chosen destination.
1. First view at 1440×960; record immediate impression and the visible route to creating the first note.
2. Build all records through native UI, then native title/body edits, first insertion, text selection, Undo, Redo, Save, Reload and a deliberate version change.
3. Organize, link/alias, retrieve, inspect media, and keep a capture incomplete.
4. Keyboard operation and short phone journeys. Record normal and true 2× text/line-height at 1440×960, 390×844, 320×568 and 390×480. Use a head stylesheet only; never modify React-owned DOM. Read-only computed style measurements verify scaling/root16/zoom1.
5. Native full ZIP export; fresh empty runtime/profile import; native re-export; parse complete originals and compare every record/field and all original media bytes directly.
6. Return to populated original profile. Close the whole owned Chrome process and owned server. Launch a new Chrome process with same profile into about:blank, set offline, then navigate the original URL for the first time. Native edit/save/reload/export. Fresh runtime/profile import and re-export of cold artifact, full comparison.
7. Seal phase-1 report with rubric unchanged, full failure log, screenshot-viewing ledger and complete diffs; no phase-2 revision until parent provides direction.

## Evidence rules
Only native UI behavior, viewed screenshots, read-only rendered DOM/network observations and complete original exported files support conclusions. No implementation source or prior review material. Native interaction uses pointer/keyboard/file chooser/download controls. No application APIs or injected user data/storage. Keep original failures, retries and partial exports with chronology. Direct byte comparison only; no hashes, checksums or fingerprints.
Own paths: docs/reviews/v08/kanso-cold-169, evidence/v08/kanso-cold-169, .artifacts/kanso-cold-169. Ports 24360–24363. Shared port19544/PID3307356 untouched. Actual /home/nvidia/ping/kanso is read-only. No repository copy; share dependencies. Root usage remains below80%. Cleanup owned Chrome/runtime/profile resources after evidence/report preservation.
