# Preserved failures and corrections

All entries below remain separate from the sealed daily32 judgment.

| Evidence | Observation | Attribution and correction |
|---|---|---|
| baseline-short-delay-* native exports/history | Blank selection consumed the next Undo entry, leaving the scene unchanged; later historical label layout also differed | Actual baseline history behavior. Full reproduction and candidate01/02 passing replays retained. |
| candidate01-home-filter-clipping.json and 2× screenshot | The notebook select clipped its value after targeted text enlargement | Actual candidate01 layout defect. Candidate02 uses 12em width; original evidence retained. |
| kanso-failure-021.json/png plus active-surface screenshot | Insertion picker lookup expected a textbox | Locator role error. The actual search input/combobox and Enter succeeded. |
| kanso-failure-040.json/png plus active-surface screenshot | Native Undo button existed below the viewport while drawing tools were collapsed | Test-state error. The visible drawing-tools toggle exposed the native Undo control; insertion Undo/Redo succeeded. |
| kanso-failure-042.json/png | The exact accessible-name lookup used “原筆記” | Locator error. The native button is named “開啟原筆記”; the later actual click opened the original long note. |
| kanso-failure-044.json/png plus active-surface screenshot | Export helper reopened an automatically closed menu; the next Enter closed it | Helper state error. Observing the actual open state before keyboard activation completed Move. |
| kanso-failure-057.json/png plus active-surface screenshot | Desktop .zoom-actions lookup was absent on the native phone canvas | Measurement selector error. Reading the actual native interactive canvas and camera produced coordinates; touch translation/resize then passed. |
| baseline-insertion-* and baseline-original-fit-* | First preparation used the earlier before-move scene; first fit capture opened the imported filename-title canvas | Setup mismatch. Both retained. The review-prefixed and controlled matched captures use the original full title and correct text-reloaded checkpoint. |
| candidate01-home-1440-2x-filter-rerender.json | 132 original DOM nodes disconnected; two were added; one font/line mismatch | Actual rerender observation retained. Current DOM was restored/resnapshotted before the corrected complete 2× screenshot. |
| candidate02-move-phone-2x-dialog-rerender.json | 26 nodes added; two font/line mismatches against the earlier menu snapshot | Actual rerender observation retained. Current picker resnapshot measures all 567 elements exactly. |
| candidate02-move-phone-2x-after-action.json | 39 disconnected nodes, seven additions, five font/line mismatches against the picker snapshot | Retained as incomplete; no claim of complete 2× coverage for that after-action state. |
| preserved-source-setup-failures.json; preserved-source-edit-attempt.py.txt | Initial source read used an incorrect helper path; a later edit script stopped at a function substring after earlier changes | Setup/edit-script errors. The actual helper path and async function boundary were used to finish the candidate. Both built candidates and exact source snapshots remain. |
| preserved-transport-failures.json | Two read commands hit the shared process cap; one read used a disallowed cwd spelling | Harness failures before execution. Continued via owned driver/read-only absolute paths; no other process was closed. |
| neutral-launcher-smoke.json and original screenshot | Record count queried a nonexistent .knowledge-record class and reported zero | Locator error. A later visible .desk-record check recorded all 14 standard synthetic IDs under new filenames. |

The complete original browser exception objects are in `preserved-browser-failures.json`; every original code line is in `browser-command-log.jsonl`, and results are in `browser-output.jsonl`. Driver error screenshots taken from its original about:blank page are preserved; available active-surface screenshots have distinct filenames.

Two oversized transport attempts to save the initial build output were rejected before execution. The initial build result, fully drained process output and later complete candidate02 build log are retained. No rejected write is reported as a successful artifact save.

A stale browser from an earlier private database briefly requested a note absent from the subsequently started empty fixture. Its server 404 was a bootstrap/session mismatch. The empty fixture visibly started at zero notes, then the actual native chooser imported the 18-note workspace. All later fixtures were changed after closing the relevant contexts.
