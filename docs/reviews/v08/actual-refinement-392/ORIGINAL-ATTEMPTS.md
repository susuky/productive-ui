# Original attempts and replay log

The full chronological controller requests, responses and errors are in `evidence/v08/actual-refinement-392/original-controller-attempts.jsonl`. The complete managed-process stream is retained as `original-process-output.txt` after drain. WebCodex process: `ffdfbc162ccf47c9a530021f917c6fd3`, task: `3187491c76974baebedef955183e1d89`. Child spawn/exit events are included. Successful later attempts do not replace earlier failures.

## First failures retained

1. Task creation with project name productive-ui was rejected; projects_list supplied the authorized exact ID local/productive-ui. The corrected task was created normally.
2. The initial built-in search_files job `840ac9702ecd4cee868dc6d0efc7461e` encountered the process cap while the task was waiting for its assigned slot. No alternative execution channel was opened. After root reported the prior controller drained, one controller started normally.
3. CDP JPEG screenshots contained green horizontal bands. Original `before-*.jpg` files remain. PNG and native desktop captures were inspected and used for subsequent visual judgment.
4. The first native zoom attempts produced no zoom. A GTK import file chooser remained open after an initial button click followed by direct input file assignment. Native screenshots expose that chooser. Clicking its observed Cancel button, focusing the owned browser and sending native keys produced the measured200% result. Subsequent imports used an intercepted native file chooser.
5. The first unfocused mobile text screenshots had a hidden formatting toolbar. Focused editor measurements were retained separately as `before-focused-*`.
6. `before-connected-graph` first failed because getByLabel matched both the search dialog and its input. The role-specific combobox locator completed the search. A queued fit-all click then timed out behind that still-open dialog; its complete attempt remains.
7. An initial local-graph capture used the current December-plan note, which has no relations. The matched graph comparison uses the original June-plan root and its four nodes/three relations; the earlier captures remain separate.
8. The first implementation allowed an enlarged320px toolbar to overflow because the existing :has selector's nowrap declaration had greater specificity. `after-*` records that intermediate state. The corrected final wrap rule and `after-final-*` measurements remain separately visible.
9. The first history-proof command expected the panel to remain open after restore. The product had already closed it; the close-button lookup timed out before any attachment Save was sent. The completed restoration itself matched739 characters exactly. The following attachment Save was a separate successful command.
10. The first offline-download command tried to click an option element. It timed out before download. Selecting the observed workspace option through its select control completed the actual31/32-note downloads.
11. The first recipient-A emptiness assertion counted the built-in inbox as a user notebook. Its actual689-byte native export contained zero notes, versions, media, links, aliases and drafts, with only the built-in personal workspace/inbox. The original assertion failure remains; the corrected explicit zero-user-record receipt retains those built-in records.
12. Chrome152 received setOffline(true) before first application navigation, while navigator.onLine returned true. The server was off and the complete profile loaded. The single cold-session Save and original-photo Save succeeded. The signal was not changed by another browser launch or added flags.

## Original382 browser failures

The sealed382 evidence retains its original Chrome152 download exits and subsequent159 results under `evidence/v08/kanso-cold-382` and `docs/reviews/v08/kanso-cold-382/ORIGINAL-ATTEMPTS.md`. Those files and the sealed judgment were not edited.392's successful native Save observations are separate evidence.

## Reproduce

Use REVIEWER-START.md for an independent run. Implementation replay helpers are retained under `.artifacts/actual-refinement-392`: text-enlargement.mjs, new-work.mjs, native-helpers.mjs, browser-runtime.mjs and final-fidelity.py. They operate owned runtime/profile paths and product controls. The native artifacts, including both pre-import empty exports, are the durable continuity evidence.
