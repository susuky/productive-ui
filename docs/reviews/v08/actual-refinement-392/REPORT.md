# Candidate392 implementation report

## Delivered result

Candidate392 implements the three changes observed in the sealed382 review: usable enlarged writing controls, complete relationship titles with clearer edge placement, and native Save for complete workspaces and attachments. The complete candidate is frozen under `.artifacts/actual-refinement-392/frozen/candidate`. The earlier382 score and original evidence remain unchanged. This implementation report supplies no new score.

The final native workspace is `.artifacts/actual-refinement-392/final-native-output.zip`: **792524 bytes, 32 notes, 124 versions, 6 notebooks, 3 relationships, 61 aliases, 24 attachments and 1 pending capture draft**. It includes all original material plus two meaningful new operational notes and an original CSV attachment. The complete direct comparison reports `allOriginalRecordsAndPayloadsPreserved: true` and `failures: []`.

- [Independent replay entry](REVIEWER-START.md)
- [Measured benchmark](BENCHMARK.md)
- [Complete source patch](source.patch)
- [Original attempts and failures](ORIGINAL-ATTEMPTS.md)
- [Final value and byte comparison](../../../../evidence/v08/actual-refinement-392/final-fidelity.json)

## Writing controls and enlargement

The previous root200 paragraph selector measured 52 × 88 px with 28 px text; its words broke into a vertical stack. The revised selector uses its content width, preserves horizontal words and provides an appropriate enlarged control height. At root200/1440 it measured 154 × 48 px; the Insert control measured 94 px wide and remained horizontal.

The compact container thresholds now use actual available CSS width. At normal320 the primary actions remain one row, with 44 px targets. Enlarged narrow controls wrap into additional rows rather than forcing text or actions beyond the available width. An intermediate specificity defect that prevented this wrapping was measured and retained before its correction.

The same original1358-character text was used for root200 and fixed200 at1440,390 and320. All six final cases retained the complete text and measured zero body-text horizontal overflow. Native Chrome zoom keys were also operated:1440,390 and320 physical viewports became720,195 and160 CSS px at DPR2. The original text remained complete in each actual200% view.

The evidence includes real screenshots, measurements and the original failed native-zoom attempts. The first zoom commands hit a still-open GTK file chooser; cancelling that observed dialog and focusing the owned browser produced the subsequent measured zoom. That first failure is retained separately.

Sources: [final enlargement measurements](../../../../evidence/v08/actual-refinement-392/after-final-text-enlargement.json), [native Chrome200 measurements](../../../../evidence/v08/actual-refinement-392/actual-chrome200-results.json), [touch input](../../../../evidence/v08/actual-refinement-392/actual-touch.json).

## Relationship readability and navigation

Ordinary note cards now show their complete wrapped titles without a repeated secondary「筆記」row. Cluster and course types retain their relevant type information. Nodes use actual title height when establishing row spacing. Edge routes account for complete node bounds and semantic label width; long vertical connections receive enough lateral clearance for their labels.

The matched before/after graph used the same original June-plan note, four nodes and three relationships at1440,390 and320. Previously, visible title height was39 px while content required59–78 px. The revised42/63 px titles had visible height equal to their scroll height. The measured final cases had no edge-label/node rectangle intersections.

Keyboard navigation was operated after the second complete import: Enter on the original long-title card opened the correct original note. Existing relationship records and all original note values survived the native round trips.

The explicit fit-all mobile overview scales these four nodes to approximately0.50×, making its complete titles small. The screenshots retain that concrete readability tradeoff for independent review. Users can focus or zoom the graph; the current overview size remains a point to judge on the complete product.

Sources: [before graph](../../../../evidence/v08/actual-refinement-392/before-connected-graph.json), [after graph](../../../../evidence/v08/actual-refinement-392/after-connected-graph.json), [actual keyboard navigation](../../../../evidence/v08/actual-refinement-392/keyboard-graph-navigation.json).

## Native Save behavior

A shared Save helper requests the platform picker synchronously from the original user click. Workspace serialization and attachment retrieval follow that request. The native path writes the complete Blob and closes the writable file before reporting success. Cancelling leaves current work intact. Platforms without the picker continue through the existing browser download capability.

The helper is used by complete workspace export, cached/offline workspace export, individual attachment Save and the editor's selected-file Save path. No additional archive format or integrity mechanism was introduced.

Actual Chrome159 observations included the OS picker, a cancellation, a439-byte original CSV attachment Save and complete workspace Save. The saved CSV directly matched its source bytes. The cancellation preserved the note and reported cancellation.

The targeted Chrome152 observation used the installed **/usr/bin/google-chrome**, actual version **152.0.7977.82**, after a full browser/server close with the same complete profile. The first page was about:blank, the server was off, and setOffline(true) had been sent before the first application navigation. **navigator.onLine returned true in that session.** This is recorded as the server-off whole-browser cold result. No additional flags or browser relaunch were used to replace that observation.

In that single152 cold session, native Save produced a792528-byte complete ZIP; the only difference from the pre-close native artifact was exported_at. Saving the original workshop-layout.png produced25034 bytes exactly equal to the original native media. The browser then exited0 with no signal. The earlier382 download failures remain in their original evidence.

The main Chrome159 continuity chain separately recorded navigator.onLine=false, server off, and same-profile first application navigation after full closure.

Sources: [152 cold entry](../../../../evidence/v08/actual-refinement-392/chrome152-single-cold-entry.json), [152 complete and attachment Save](../../../../evidence/v08/actual-refinement-392/chrome152-single-cold-save-proof.json), [159 offline entry](../../../../evidence/v08/actual-refinement-392/main-cold-offline-entry.json).

## Useful new work, history and complete continuity

The first new note,「十二月修繕工作坊｜器材借還、分流記錄與下週接續安排392」, contains an original657-character operational plan. Its original439-byte CSV provides a tool handoff template. Actual keyboard undo removed an added passage; redo restored it exactly. A739-character snapshot including the attachment was then restored through product history. The alternate version remains in history.

After the main browser and server both exited0, the complete profile opened offline under Chrome159. The note and attachment returned. A useful offline paragraph added the repair-box handoff and replacement-tool follow-up; the native export retained it.

Recipient A started from an empty owned profile and data directory. Its native pre-import export was689 bytes with zero user notes, versions, attachments, relationships, aliases and capture drafts. The built-in personal workspace and inbox were retained and recorded. A first overbroad assertion had counted the built-in inbox as user material; that failure and the complete empty native artifact remain available.

The entire preceding native workspace was imported through the product file chooser, and another complete native export was read back. A second useful340-character note,「十二月器材交接｜下週三回覆與替代工具安排392」, was then written. It records response ownership and replacement-equipment arrangements. This work occurred between the two empty recipients.

Following the single152 cold Save described above, Recipient B began from another genuinely empty owned profile and data directory. Its689-byte native export also contained zero user records. Importing the complete native output restored both new notes, the original CSV, every original document and media file, all original history and the pending draft. The final full native export is the delivered792524-byte file.

The final comparison reads all original records by ID and relative order, all original document/version/draft payloads, all23 original attachment byte streams, and all expected new-work paragraphs. Native import relocates attachment storage paths; those exact remaps are recorded and applied when comparing location-bearing payloads and derived Markdown. Raw unadjusted differences are preserved separately. The new439-byte attachment also compares exactly.

Sources: [history restore](../../../../evidence/v08/actual-refinement-392/meaningful-history-restore.json), [Recipient A empty native receipt](../../../../evidence/v08/actual-refinement-392/recipient-a-zero-before-import.json), [Recipient B empty native receipt](../../../../evidence/v08/actual-refinement-392/recipient-b-zero-before-import.json), [final fidelity](../../../../evidence/v08/actual-refinement-392/final-fidelity.json).

## Source and verification

The442-line complete patch changes nine files:

| Area | Files |
| --- | --- |
| Save helper and workspace flows | src/lib/saveFile.ts; src/App.tsx; src/lib/offlineWorkspace.ts |
| Attachment flows | src/components/FileAttachment.tsx; src/components/BlockEditor.tsx |
| Writing controls | src/writer-controls.css |
| Graph titles, geometry and routes | src/components/GraphView.tsx; src/components/GraphView.css; src/lib/connectedGraphLayout.ts |

Three candidate typecheck/build runs exited0. The last run contains the final source and frozen distribution. The original build logs remain in the evidence directory. Testing used installed readonly dependencies; no browser was downloaded.

The root documentation check was not run inside this controller: the controller was closed before its deadline, and root was notified to run that read-only check through its existing process. All product typecheck/build and actual UI/native results above were completed before closure.

## Process closure and disk

The one managed controller was process ffdfbc162ccf47c9a530021f917c6fd3, PID3698296. It closed at **2026-12-09T13:50:59.868Z**, before its13:51:11 deadline. Final read_process returned **completed, exit_code0, has_more=false, cursor320856**.

| Owned process | PID | Exit |
| --- | ---: | --- |
| Xvfb392 |3729613|0|
| Baseline server |3729619|0|
| Baseline Chrome159 |3731499|0|
| Candidate build |3784341|0|
| Candidate server |3833393|0|
| Candidate final build |3869670|0|
| Candidate freeze build |3886585|0|
| Chrome159 cold |4049529|0|
| Recipient A server |4069390|0|
| Recipient A Chrome152 warm |4069835|0|
| Chrome152 cold |4138750|0|
| Recipient B server |6317|0|
| Recipient B Chrome159 |7112|0|
| Managed controller |3698296|0|

All child exits have null signals. All owned browser profiles and runtime data were deleted after successful native exports. The removed main, A and B profile/data pairs total134459861+3689361,307787841+3644305 and55986629+3636113 bytes. Obsolete candidate-build assets removed during freeze totaled4768671 bytes. The retained candidate source/distribution, native originals, replay tools and necessary evidence remain.

| Disk snapshot | Before | After cleanup at13:46:30 UTC |
| --- | ---: | ---: |
| Root filesystem used bytes |2775658766336|2780640980992|
| Root filesystem available bytes |960051101696|955068887040|
| Root filesystem use |75%|75%|
| Productive-ui bytes |102100888263|104800589037|
|392 artifacts retained bytes |—|99838427|
|392 evidence bytes |—|17354519|
|392 docs bytes |—|28393|

The repository and filesystem snapshots include concurrent tasks. Final report and original text-stream files were added after that cleanup snapshot. No duplicate repository or full-source archive was created.

Sources: [all UI process exits](../../../../evidence/v08/actual-refinement-392/all-ui-processes-closed.json), [freeze and cleanup](../../../../evidence/v08/actual-refinement-392/candidate-freeze-cleanup.json), [disk after cleanup](../../../../evidence/v08/actual-refinement-392/disk-after.json), [controller exit](../../../../evidence/v08/actual-refinement-392/controller-exit.json).
