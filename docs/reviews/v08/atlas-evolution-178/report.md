# Training Atlas 178 — Native numeric Undo during background sync

## Accepted result

The accepted patch preserves one native Undo/Redo transaction for an existing completed set while the application changes from Syncing to Synced. It preserves immediate draft persistence, completed status on focus alone, one Save followed by an observed Saved locally confirmation, and completed values after reload.

Use **candidate2-source.patch** and **source-manifest-candidate2.json**. Production source is in **source-after-candidate2/**. The final visually accepted isolated build is **.artifacts/atlas-evolution-178/dist-candidate3**. Candidate 3 corrects the isolated CSS loader and uses the same production source as candidate 2.

[Accepted patch](candidate2-source.patch) · [Source manifest](source-manifest-candidate2.json) · [Verification](../../../../evidence/v08/atlas-evolution-178/verification.json)

| Native sequence, 80 ms between characters | Original baseline | Accepted visible build |
| --- | --- | --- |
| Weight 75 → 77.5 → Ctrl+Z | 7 | 75 |
| Weight → Ctrl+Shift+Z | 77.5 | 77.5 |
| Reps 5 → 12 → Ctrl+Z | 1 | 5 |
| Reps → Ctrl+Shift+Z | 12 | 12 |
| Focus without editing | Completed | Completed |
| Save once, wait for Saved locally, reload | Edited values completed | Edited values completed |

Both final accepted runs observed the real Syncing → Synced transition between the first and last inserted characters. Chromium executed the keyboard edits and history commands. The before failures are retained in raw/before-weight.json and raw/before-reps.json; accepted runs, complete field arrays, event timings, and sync observations are in raw/candidate3-weight.json and raw/candidate3-reps.json.

## What interrupted the native transaction

A plain native number input restores 5 after replacing it with 12. A plain text input restores 75 after replacing it with 77.5. Both outcomes held with 30 ms and 80 ms typing delays.

The application introduced three sources of DOM work during editing:

1. The first actual edit converted the completed row and workout Save controls into editing presentation during the input event. The accepted helper performs this initial transition synchronously from native beforeinput, before the native field mutation.
2. Background sync replaced the text node in the sync indicator. An isolated native reproduction showed that changing a sibling text node during typing splits Chromium's transaction. The accepted sync label updates a data attribute rendered by CSS generated content. The existing button retains its live accessible label and interaction. The pending count uses the same data attribute.
3. App.componentDidUpdate assigned document.title on every update, including identical values. The standalone operation document.title = document.title also split native Undo. The accepted code assigns the title only when it actually changes.

The decisive application trace is raw/candidate-reps-title-trace.json: the title was repeatedly assigned the same value while the active reps field contained 1; one Undo after entering 15 returned 1. The visible sync text trace is raw/diagnostic9-global-trace.json.

Standalone probes are retained in raw/plain-native-80-comparison.json, raw/plain-dom-mutations.json, raw/plain-label-mutations.json, and raw/plain-identical-writes.json. These separate number-input behavior, unrelated DOM text changes, generated labels, and redundant title assignments.

## Production changes

| Source | Change |
| --- | --- |
| apps/web/src/components/SetLogger.tsx | Adds a small uncontrolled metric input wrapper, synchronizes explicit external value changes, and stages completed-row presentation in native beforeinput. Existing onChange continues to update and persist the draft on every input event. |
| apps/web/src/App.tsx | Skips redundant document title assignments. Renders visible sync status and pending count through a stable span data attribute, retaining the live button accessible name. |
| apps/web/src/styles/shell.css | Displays the span data attribute with generated content. |

Field types, validation attributes, draft persistence, and the Save pipeline retain their behavior. Chromium executes Undo and Redo; the implementation contains no replacement history stack.

Baseline copies came from .artifacts/release-integration-171/current-source. Current actual SetLogger also contains a concurrent third unitsRef.current.defaultSide argument to nextDraftFromPrevious. The integrated result retains that change alongside these independent helper/input changes. The observed difference is saved as evidence/v08/atlas-evolution-178/actual-concurrent-setlogger-readonly.patch. The root integrator preserves its current App and shell layout edits by applying the unique accepted fragments.

## Native data and cold recovery

The final exports were created through the native backup UI. The comparison examines every field of every record and both attachment payloads.

| Native content | Before | After |
| --- | ---: | ---: |
| Records | 98 | 98 |
| Sets | 48 | 48 |
| Attachments | 2 | 2 |
| Unchanged records | — | 97 |
| Added or removed records | — | 0 |
| Added or removed attachments | — | 0 |

Only the selected first set changes. Weight changes from 75 to 77.5 and reps from 5 to 12; revision changes from 2 to 4 and updatedAt records the saves. Every other field of that set, all 97 other records, both attachment metadata objects, and both attachment payloads remain identical. Attachment sizes are 17,346 and 12,834 bytes.

[Initial native export](../../../../evidence/v08/atlas-evolution-178/native-exports/after3-initial.atlas) · [Final native export](../../../../evidence/v08/atlas-evolution-178/native-exports/after3-final.atlas) · [Every field difference](../../../../evidence/v08/atlas-evolution-178/raw/after3-full-native-field-diff.json)

The same production TypeScript passed a focused cold recovery: enter 80.5, close the browser while the field remains focused, reopen the persistent profile, recover 80.5 as a draft, click Save once, wait for Saved locally, and reload to 80.5 completed. See raw/candidate2-cold-pending-recovery.json and raw/after2-full-native-field-diff.json. Four repeated weight/reps transactions on that source also passed, including 77.5 → 78.5 and 12 → 13.

## Visual and build checks

The final status label is visible at 1440 × 960 and 390 × 844. It measures 43.375 px on desktop and 40.046875 px on mobile. Mobile document width is 390 px. Screen inspection confirmed the sync label, completed set fields, and existing navigation.

![Accepted desktop](../../../../evidence/v08/atlas-evolution-178/screenshots/after3-desktop-final.png)

![Accepted mobile](../../../../evidence/v08/atlas-evolution-178/screenshots/after3-mobile-final.png)

The final Vite production build completed. The frontend TypeScript program checked 587 files with zero diagnostics. Build script build-candidate3.mjs supplies the shell CSS change at the stylesheet entry because PostCSS resolves nested @imports directly and bypassed the first fixture load override.

## Retained failures

| Attempt | Observed result | Evidence |
| --- | --- | --- |
| Existing candidate 9 | Intermittent partial native Undo during async sync | raw/q9-exact-sequence.json, diagnostic traces, own runtime/profile |
| Candidate 1: stable sync label without title guard | Weight passed; reps Undo returned 1 | raw/after-weight.json, raw/after-reps.json, candidate 1 source/build |
| Candidate 2 isolated CSS loader | Native behavior passed; status label lacked generated text because the nested stylesheet bypassed the fixture override | screenshots/after2-desktop-final.png, screenshots/after2-mobile-final.png, candidate 2 build |
| Frozen-source full-project typecheck | Six differences between the old domain snapshot and current tests | candidate2-typecheck.log |
| Initial harness setup | Wrong interpreter lacked Playwright; expected restore message used the wrong wording | plain-native-process.log, driver-errors.jsonl |

Candidate 3 corrects isolated stylesheet loading and repeats both required native transactions with a visible label and real sync updates during typing. The frontend-only typecheck uses the consistent frozen frontend/domain source. The root integration checks the complete actual project against its current coherent files.

## Replay and scope

- Browser: /home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome; native user agent reports HeadlessChrome/159.0.0.0.
- Python: /home/nvidia/ping/markword/.venv/bin/python.
- Fixture: evidence/v08/atlas-cold-161/native-exports/offline-complete.atlas, imported through Restore from complete backup.
- Owned ports: 24384 and 24385. Shared service 19544 remains owned by the parent workflow.
- driver.py supplies isolated app servers and persistent profiles. driver-requests.jsonl records exact operations, including failures. native-procedure.py implements the measured sequence; observe-native.js records native events and real sync transitions.
- plain-*.py reproduces browser behavior without React. compare-native.py reuses the existing native decoder and reports all field changes and attachment comparisons.
- Source, reports, and evidence were written only to this task's three assigned directories. Integration and deployment belong to the root workflow. This task created no commits.
- Root filesystem usage was 76% in df -P / at acceptance.

Detailed environment and process metadata are in raw/environment.json. Final owned-process cleanup is recorded separately in cleanup.json.
