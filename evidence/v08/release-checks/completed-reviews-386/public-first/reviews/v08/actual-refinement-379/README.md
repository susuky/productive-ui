# Kanso 379 — completed implementation and observed work

The frozen candidate is .artifacts/actual-refinement-379/frozen/. It contains final source, built UI, owned review launcher, the complete Skill used this iteration, the complete original workspace and final native output. REVIEWER-START.md is a neutral entry to independent review. Formal /home/nvidia/ping/kanso was read-only.

## Changed behavior

Four source files changed; source.patch contains the complete diff.

- The narrow editor puts lower-frequency formatting in its existing More menu. At 320px the primary toolbar occupies one 53px row, with six 44px controls and no horizontal overflow.
- Version title and content share a focusable reading viewport. Difference navigation scrolls that viewport, and restoration stays reachable.
- Writing typography and the narrow two-column More menu respond to the editor's actual available width.
- A selected range clears pending tail insertion in the editor input handler. Replacing a selected long note preserves intended text and meaningful Undo/Redo.

BENCHMARK.md connects the changes to measured before/after observations. Independent reviewer 382 receives this frozen candidate and its complete work material.

## Full working material and new work

The unchanged original input contains 26 notes, 6 notebooks, 3 links, 93 versions, 20 attachments and 1 capture draft. All original business values, native document/version files and all 20 attachment byte sequences survived unchanged.

Actual UI work added two useful notes: 山徑志工｜雨後巡查交接 and 工具庫｜冬季借用與盤點, with complete CSV attachments. Final note bodies contain 1,316 and 999 characters. Full replacement, insertion, Undo, Redo, version comparison/restoration, trusted touch, real clipboard paste, actual browser zoom, save/reload, offline continuation and workspace import/export were exercised. The full work materials are in usecase-input.json.

Final native output contains 28 notes, 6 notebooks, 3 links, 109 versions, 22 attachments and 1 capture draft. The complete frozen/inputs/final-native-output.zip is 722,454 bytes. The original complete input remains. Full native exports and full-value comparisons are under evidence/v08/actual-refinement-379/browser/native/ and comparisons/.

## Whole-process continuity

After the complete offline download, all owned browser and runtime processes closed; their PIDs and ports were observed gone. A new whole browser first opened about:blank with servers off and networking offline. An uncached loopback request failed; the cached app opened and continued real work. Warm/cold full values and files were compared.

Two separate empty user workspaces then imported the complete native export. Each empty workspace's native export was retained before import; its single built-in Inbox belongs to the product's empty state. Useful second-note work and an original CSV were added between the recipients. The final recipient retained all 166 native files, 28 document files, 109 version files and 22 attachments, followed by actual UI readback and downloads.

See comparisons/warm-to-cold-full.json, restore1-every-value.json, restore2-every-value.json, final-ui-readback-every-value.json and final-original-preservation.json. All browsers and servers closed normally before freezing. The idle root16 controller later reached its own deadline; its original exit receipt remains.

## Preserved failures and follow-up

The first programmatic insertion retained 87 of 1,187 intended characters. Native whole-note replacement later exposed a pending-tail insertion defect, producing 2,414 rather than 1,225 characters. The first keydown repair did not fix it. The final input-handler repair was tested with the same real selection and clipboard sequence: 1,225 exact, Undo 1,187 exact, Redo 1,225 exact, exact reload. All original failed attempts remain in steps 018–028 and raw outputs.

A leftover native Open Files dialog blocked one collection attempt; it was observed and closed before retesting. The OS home-directory screenshot remains privately outside publication paths. One online-resume launcher initially selected a new empty owned DATA_DIR; its timeout remains, and the correct existing directory recovered the complete offline text. The first empty-recipient assertion counted the built-in Inbox as user work; its observation and corrected assertion both remain before a single import.

One final desktop screenshot showed an empty-looking virtualized note list. A separate run of the same frozen source reopened the complete workspace, used real search, opened the selected note and history, and resized 320→1440. Both actual follow-up screenshots show a populated list; the initial screenshot and unsuccessful off-screen row locators remain. No cause was inferred and no candidate source changed during this diagnosis.

## Space and shutdown

The unique frozen candidate, original materials, native outputs, full source diff and actual before/after evidence remain. Closed profiles, restore runtimes and the completed list-diagnostic runtime were removed; completed-runtime-cleanup.json records 181,329,920 bytes reclaimed. No duplicate full-source archive was created.
