# Re-run entry — ordinary-cold-279

## Start here

Project: /home/nvidia/ping/productive-ui  
Durable task: 35a059606d524d7fb673a510ec53a49f  
Verdict: [VERDICT.md](VERDICT.md)  
Sealed rubric: [RUBRIC.md](RUBRIC.md)  
Sealed scores: [SCORES.json](SCORES.json)

The complete historical UI execution is preserved as command-001.js through command-087.js, cleanup commands 088–089, and matching result-NNN.json under evidence/v08/ordinary-cold-279. These contain the actual selectors, native inputs, edits, keyboard/touch events, viewport settings, downloads, cold launches and failure recovery. Each complete native download remains both in downloads-main/downloads-fresh and under its descriptive evidence filename.

### Exact frozen roots

| Products | Source root | Server |
|---|---|---|
| Stillwork, Borrowed | docs/reviews/v08/ordinary-refinement-276/source/docs | 127.0.0.1:25660 |
| Morrow, MANRI, Frame, 頁邊 | docs/reviews/v08/ordinary-refinement-277/source/docs | 127.0.0.1:25661 |

Routes:

- Stillwork: /demo/?scene=inbox&mode=after
- Borrowed: /studies/borrowed-workshop/candidate-v2/
- Morrow: /studies/morrow-press/
- MANRI: /studies/plain-brief-photography/#studio
- Frame: /studies/frame-studio/
- 頁邊: /studies/plain-brief-bookshop/refinement-18/

### Exact complete native inputs

- Stillwork: evidence/v08/ordinary-refinement-276/inputs/271-stillwork-workspace.json
- Borrowed: evidence/v08/ordinary-refinement-276/inputs/271-borrowed-all.json
- Morrow: docs/reviews/v08/ordinary-refinement-277/reviewer-inputs/morrow-workspace.json
- MANRI: docs/reviews/v08/ordinary-refinement-277/reviewer-inputs/manri-tracking.json
- Frame: docs/reviews/v08/ordinary-refinement-277/reviewer-inputs/frame-all.json
- 頁邊: docs/reviews/v08/ordinary-refinement-277/reviewer-inputs/bookshop-all.json

## Clean runtime

Use the project's remote webcodex executor, cwd ".", not an absolute cwd. The runtime uses installed Playwright and /usr/bin/google-chrome. The original review used Chrome 152.0.7977.82.

After confirming this review's own runtime has been shut down, start a separately named replay:

```bash
python3 .artifacts/ordinary-cold-279/start-replay.py replay-20261208-a
```

This writes a private copy of the worker into .artifacts/ordinary-cold-279/replays/replay-20261208-a and sends all new evidence to evidence/v08/ordinary-cold-279/replays/replay-20261208-a. It does not overwrite the sealed run. It uses the same private ports: 25660/25661 for servers, 25662 main Chrome, 25663 fresh Chrome, and 25679 for the controller. Retain the returned webcodex process ID.

The worker starts both frozen static servers and Chrome on about:blank. Chrome is spawned directly with --headless=new, --no-sandbox, --disable-gpu, --disable-dev-shm-usage, --no-first-run, --no-default-browser-check, a private --user-data-dir, and a private debug port. ConnectOverCDP uses the default context. Browser.setDownloadBehavior is allow with eventsEnabled true; downloads are copied from completed.filePath. No Download.saveAs or acceptDownloads launch is involved.

Send one historical command at a time, inspecting its result before advancing:

```bash
python3 .artifacts/ordinary-cold-279/replay-send.py evidence/v08/ordinary-cold-279/command-001.js
```

The client prints a short status; the worker saves the full command result. This is a historical execution entry, including the original failures and the following corrections. Use the table below to navigate or manually reproduce a phase in the native UI.

| Phase | Commands | Native work and expected result |
|---|---|---|
| Stillwork warm | 001–010 | Transfer/import full workspace; open original; append Workshop note; save Mina reply; retain Daniel draft; 1440/390/320/200%; export |
| Borrowed warm | 011–016 | Restore full file; hand T09 to 林致遠; resume T10 reservation without committing it; narrow/enlarged form; export |
| Morrow warm | 017–027 | Import; Riverside 200 copies; compare and price breakdown; original SVG; retain MP-1044 pending text; narrow/enlarged form; export |
| MANRI warm | 028–034 | Import tracking; original photo; 吳雅婷 follow-up correction/history; preserve 沈以禾 pending; narrow/enlarged form; export |
| Frame warm | 035–044 | Import; original photo; edit F-0107; first quote failure and settled-state success; preserve F-0108 pending; narrow/enlarged form; export |
| 頁邊 warm | 045–060 | Import; YB-0001 correction and slip; preserve new-book draft while editing existing book; full original cover; narrow/enlarged form; export |
| Text scroll diagnosis | 061–062 | MANRI natural scroll; first screenshot uncertainty is preserved |
| Full cold online | 063–065 | Close whole Chrome and stop both servers; restart new processes; visit six routes; native exports equal before-cold apart from exportedAt |
| Cold offline first navigation | 066–068 | Close Chrome and stop servers; start about:blank; set context offline before product navigation; six cached app loads and native exports; bypass-service-worker uncached fetch proves disconnection |
| Offline genuine saves | 069–074 | Append real reply/loan/production/follow-up/case/reservation notes; reload; native export; preserve all original pending work |
| Fresh profile | 075–079 | Start previously absent profile; native full import/export for six apps; historical evidence-name collision and correction retained in 076–078 |
| New records after transfer | 080–086 | Create #3/T11/MP-1045/third inquiry/F-0109/YB-0003; save and reload; compare every prior record and pending item |
| Concrete output checks | 087 | Inspect Morrow's actual output menus; single-action Frame native quote succeeds |

Historical commands use the actual review's calendar dates. When re-running after those future booking dates, enter a new valid future pickup/shooting date for the newly created work; keep the supplied native input files unchanged.

## Mandatory observations

1. Import each full native file through the product's visible import confirmation. Capture the initial native export before editing.
2. Use full original text and media. Confirm each product's original pending work before another operation.
3. Run desktop 1440x1000, phone 390x844 and 320x720. Use actual CDP touch events with the target scrolled into view.
4. Double each element's precomputed font size and explicit line height. No viewport or image scaling. Record actual input font sizes and geometry. Reload restores the normal interface.
5. Complete keyboard saves, original media view/download, a realistic existing-record correction and native full export.
6. Close the full Chrome process and both private servers. Restart both processes and compare full native exports.
7. Repeat with servers stopped and context offline set on about:blank before any product navigation. Bypass the service worker for an uncached request and retain Network.loadingFailed.errorText. Do not modify navigator properties.
8. Save genuine work while offline, reload it, and export through the UI.
9. Launch a profile absent before startup. Native-import each full export, native-export immediately, create the next record, save/reload, and export again.
10. Compare all prior records by ID, original pending objects, full histories, document bodies and original media bytes. The scripts preservation.py and compare.py show the exact comparisons used in this review.

## Evidence naming

For each product:

- *-imported-native.json: original full native import, before review edits.
- *-before-cold.json and *-after-cold.json: online cold reopen.
- *-offline.json: offline before first navigation.
- *-offline-saved.json: genuine saved offline work.
- *-fresh-imported.json: fresh profile import/export.
- *-fresh-next.json: native export after a genuinely new saved record.
- *-original.jpg / .svg: downloaded original media, direct byte comparison.
- *.jpg: screenshots; command/result files preserve what preceded each image.

UI snapshots after command 077 use -ui.json. Earlier UI snapshots have descriptive JSON names; the native workspace suffixes above identify native exports. The five offline-saved collisions were restored directly from their original Chrome downloads, and their UI snapshots retained separately.

## First failures and their disposition

| Command | Observation | Disposition |
|---|---|---|
| 023–024 | Morrow touch/scroll targeted a row before reaching a usable list/search state | Harness sequence corrected with native Home/search/visible-row touch; no source change |
| 031 | MANRI accessible row name matched too literally | Used the actual visible name prefix |
| 037 | Frame import had already closed its data dialog | The extra close attempt timed out |
| **040** | **Quote produced no download when invoked during preceding save** | **Confirmed product issue; source cause retained; final cap applied** |
| 050 | 頁邊 save opens a receipt dialog; attempted background navigation was blocked | Closed the receipt normally, then continued |
| 062, 069 | Headless background-tab screenshot timed out after fonts loaded | Foregrounded only the private headless tab for stable screenshots; original failures preserved |
| 072 | Morrow's accessible button name remains Save job while displayed text is Saved | Save had succeeded; native reload/export confirmed it |
| 076 | UI snapshot filename accidentally replaced five working native export copies | Original Chrome downloads remained intact; wrong-file attempt and restoration are archived in harness-output-name-collision.json |
| 084 | Frame upload re-render left the empty notes disclosure closed | Opened 客戶備註 through its visible summary, then completed the new case |

An auxiliary read-only CDP inspection reset Chrome's download location once. Its owned quote file was copied into this evidence directory and the exact owned file removed from Downloads; Browser.setDownloadBehavior was restored. The root cause, first failure and successful native outputs remain recorded separately.

The server-start helper initially treated SIGTERM exitCode null as a live server. Cold commands explicitly removed the stopped child reference before spawning new private servers; cold-runtime.json records distinct PIDs. The sealed source files were never altered.

## End the runtime

Close only this replay's Chrome instances and servers. The worker's SIGTERM handler closes its own browsers and child servers. Cancel only the webcodex process ID returned for this worker, drain read_process to completion, and confirm its private ports are closed. Do not operate shared19544, PID3307356, tasks176/177, training-atlas, or kanso.

This original review's shutdown and final task state are recorded in evidence/v08/ordinary-cold-279/cleanup.json and task 35a059606d524d7fb673a510ec53a49f. The sealed scores remain the first independent verdict.
