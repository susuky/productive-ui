# Evidence and replay guide — Phase 1

Repository root: /home/nvidia/ping/productive-ui
Review: docs/reviews/v08/ordinary-cold-162
Evidence: evidence/v08/ordinary-cold-162
Own replay helpers: .artifacts/ordinary-cold-162

## Read the decisive results

- phase1-report.md: narrative assessment, score deductions, gate judgments.
- phase1-results.json: structured scores, deductions, and evidence paths.
- preregister.md and intended-workload.json: unchanged pre-exposure rules and complete authored expectations.
- evidence/.../logs/server-off-chain-complete.json: controlling cold-offline/fresh-restore result.
- evidence/.../logs/server-off-chain-raw.log: complete server-stopped replay output.
- evidence/.../logs/terminal-raw.log: original full interactive browser trace, including failures.
- evidence/.../logs/initial-server.log: preserved original HTTP access log that prompted the offline-method correction.
- evidence/.../logs/protocol-events.jsonl: complete expected/actual strings and chronological interaction events.
- evidence/.../logs/observations-summary.json: 16 true-2x cases, 2,388 nodes, and all 25 native editing sequences.
- evidence/.../logs/cleanup-final.json: final process, port, profile, and disk state.

## Native current-state files

The strongest final chain uses these native source/restored pairs:

| Product | Offline source | New-profile result |
|---|---|---|
| Stillwork | native/stillwork/server-off-offline-final.json | native/stillwork/server-off-fresh-restored.json |
| Book | native/book/server-off-offline-final.json | native/book/server-off-fresh-restored.json |
| MANRI | native/manri/server-off-offline-final.json/.txt/.eml | native/manri/server-off-fresh-restored.json/.txt/.eml |

All native paths above are relative to the evidence directory. Both complete original and restored data objects are also embedded in the corresponding logs/*-server-off-fresh-comparison.json files.

Book final receipt pairs are native/book/server-off-receipt-1.txt versus server-off-fresh-YB-0001.txt; receipt-2-final-after-edit.txt versus server-off-fresh-YB-0002.txt; receipt-3-final.txt versus server-off-fresh-YB-0003.txt. All full bytes match.

MANRI's actual decoded offline attachment is native/manri/extracted/server-off-offline-final/manri-inquiry.json. It was the file chosen in the new profile's native import picker. The three original multi-brief archives remain as native/manri/brief-{1,2,3}-original.json/.txt/.eml and their restored counterparts. Source photograph bytes remain under native/manri/original-media; server-stopped and fresh restored bytes remain under server-off-media and server-off-fresh-media.

The separately preserved native/*/offline-final.json files represent the baseline before the stronger final server-stopped append. No earlier native file was replaced by the later result.

## Replaying the interactions

Use the provided Chrome and existing Python Playwright runtime:

    /home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome
    /home/nvidia/ping/markword/.venv/bin/python

The preserved helpers contain:

- harness.py: actual-click fill, actual native downloads, screenshots, complete visible state capture, and exact head-stylesheet 2x coverage.
- actions.py: full-string native editing sequence.
- numeric.py: native numeric/whole-value editing sequence.
- processes.py: ps -ww ownership inventory and complete Chrome closure.
- manri_restore.py: standard MIME decoding, complete native-format comparisons, and native attachment import for all three brief archives.
- server_off_chain.py: complete controlling server-stopped cold/edit/save/reload/export and new-profile import chain.
- final_followup*.py: the retained route/locator corrections and final 390px journey; failed versions are intentionally preserved.

The original three profiles were deleted after evidence preservation. A replay of server_off_chain.py therefore needs its full baseline restored first:

1. Start the own static server on port 24344 with docroot /home/nvidia/ping/productive-ui/docs. Leave 19544 untouched.
2. Create only .artifacts/ordinary-cold-162/profile-main and launch through harness.py.
3. Use Stillwork Transfer > Import workspace to import native/stillwork/offline-final.json.
4. Use Book book-management/data menu > native JSON picker > Import and replace to import native/book/offline-final.json.
5. Use MANRI Transfer > Import draft to import native/manri/offline-final.json. Open its inquiry and all three canonical apps so their native service-worker assets are warm.
6. Native-export each baseline and compare its complete data to the source files. Do not seed storage or rewrite values through evaluate.
7. Close the browser through processes.py, verify zero owned Chrome processes, exit the harness, and stop the own HTTP server.
8. Run server_off_chain.py from the repository root with the provided Python. It expects the source files above and a nonexistent profile-server-off-restore directory, verifies port 24344 is stopped before cold navigation, then starts its own temporary server only for the subsequent fresh import. It stops that server and Chrome at completion.
9. Preserve a replay under a new evidence location if retaining this sealed Phase 1. Do not overwrite these original files.

For the complete original UI authoring and first-view sequence, use terminal-raw.log together with the sealed intended-workload.json. The log preserves actual click targets, native file selections, complete inserted strings, focus checks, state changes, failures, and corrections. Native imports provide the exact substantial saved state for a focused review without shortening documents, notes, receipts, or references.

## Important interpretation details

The original context-offline run remains in the evidence, but its HTTP log showed service-worker/resource requests. The server-stopped chain is the controlling G2 result.

The original MANRI name insertion failure remains scored. The shorter within-limit sequence is a distinct follow-up, not a replacement result.

The generic Book search locator initially matched six covers because descriptions also matched the query. A full-title target corrected the harness ambiguity; the exact-author query returned one result.

The Book fourth desktop checkout and the two explicit 390px completion journeys were recorded after the original transfer comparisons. Their full native outputs are retained as *followup* files. The controlling final server-stopped chain starts from the separately preserved original three-reservation/unfinished-cart baseline.
