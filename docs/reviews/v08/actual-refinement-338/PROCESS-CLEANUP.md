# Atlas 338 — process cleanup

At 2026-12-09T01:29:57.170385+00:00, all 20 reserved ports 26640–26659 were closed, all 19 listed original OS PIDs were absent and no owned controller, runtime or browser-profile process remained. The final task observation reported zero running jobs, zero pending jobs and no output actions.

Frozen source/dist and published packages remain unchanged. The independent reviewer uses a separate copy and different owned runtime; its readers of the frozen source are excluded from this ownership scan.

## Closed and drained long processes

| Process | Harness process ID | Final status | Exit | Output cursor | More output |
| --- | --- | --- | ---: | ---: | --- |
| before-server | 6913bf746bd843bbbdc866ab4b9d9e77 | cancelled | 0 | 361 | false |
| after-server | 24f6ddb5f8c54a6ea1b7efb97d2831cd | cancelled | 0 | 360 | false |
| clean-original-server | b71b95782f914545b446cb78e6aead2e | cancelled | 0 | 378 | false |
| empty1-server | 5149387151f74c0486c3460b0f98b7b2 | cancelled | 0 | 362 | false |
| empty2-server | 80a7b6bfea404e4c811bd1e7e8dfbf10 | cancelled | 0 | 362 | false |
| before-controller | 970a71c714fc46eabeb5acc82d402c19 | completed | 0 | 24485 | false |
| after-controller | c5cc66ab3c3c4e95ae23d5862be4ae09 | completed | 0 | 246304 | false |
| offline-controller | 033e849314944408ae7c863d7aebe9ab | completed | 0 | 6651 | false |
| clean-original-controller | 3263d9969f9c4dce9697551f48cfb76c | completed | 0 | 2339 | false |
| native-controller | 9af0b0f855fd474ba3a3b9c89e60d1f1 | completed | 0 | 731 | false |
| empty1-controller | a637956c97a84a3496dc8d6c1cc13905 | completed | 0 | 5691 | false |
| empty2-controller | b1b0761c285b447c8a5fc607ac951931 | completed | 0 | 71767 | false |
| matched-native-capture | 3ca41a7552be422b91b0f71821336bf1 | completed | 0 | 527 | false |

Server status cancelled with exit 0 is the harness record of the requested owned graceful shutdown. All controller and capture processes completed with exit 0. The matched native capture closed both browser contexts and both launcher/backend trees; its before/after runtime files preserve their individual exit results. The extracted-package rebuild and packaged-browser smoke processes also completed with exit 0.

## Port and OS process facts

Exact per-port checks, known OS PIDs and ownership-marker scope: evidence/v08/actual-refinement-338/process-cleanup-final.json. Complete saved process observations and final output reads: evidence/v08/actual-refinement-338/process-ledger.json. The earlier fully closed boundary before cold offline first navigation remains in cold-all-closed-confirmed.json.

No process outside the owned 338 group was stopped. Shared port 19544, PID 3307356, tasks 176/177 and both formal applications remained untouched. No Git commit or push was made.

## Preserved failure status

The task retained historical issue entries for the initial invalid cwd call and first source-read exit 1; FIRST-FAILURES.md records them. Their processes are finished and their output drained. Historical failures were not cleared to produce a clean-looking task record. The final document bundle also encountered a tool argument-length rejection before execution and was written successfully using bounded argv segments. A final cleanup composition initially had a JavaScript string syntax error before any remote execution and was corrected.

## Deliverable status

- Final source/dist/tools/config frozen at .artifacts/actual-refinement-338/frozen.
- Final and before portable packages exist; final package was extracted and rebuilt successfully with Vite native config loading.
- Complete original static media is referenced through its shared 325 release archive and relative links.
- Neutral reviewer entry, full patch, source equivalence, report, evidence index and first-failure record are complete.
