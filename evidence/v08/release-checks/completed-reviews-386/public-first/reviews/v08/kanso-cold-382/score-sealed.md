# Kanso cold review 382 — sealed judgment

**Score: 93 / 100. Daily use: recommended in the explicitly verified Chrome 159 environment. World-class: not yet.**

This judgment is sealed after the complete native readback, two empty-recipient handovers, personal screenshot inspection, and process/data cleanup. Criteria and empty/full first impressions were sealed before application source or author evidence. No application source, author report, or other review/score was read. No candidate code was changed.

| Dimension | Score | Observed basis |
|---|---:|---|
| Continuity, fidelity, ownership | 28 / 30 | Every original value and byte survived the recorded work and two empty imports. Same complete profile reopened with server off; meaningful offline writing survived browser exits and was natively exported on explicit Chrome 159. Installed Chrome 152 exited during offline download/export; that unresolved runtime behavior lowers confidence and remains in the record. |
| Writing, correction, history | 20 / 20 | Substantial original writing, original TXT attachment, real undo/redo, old-version comparison, actual restoration on the new note, and continued writing all worked. Original media remained usable and downloaded bytes matched the supplied input. |
| Retrieval and relationships | 13 / 15 | Search found real content and handled no-result queries; graph navigation opened the original related interview. Graph card titles truncate substantially, and edge labels compete with the nodes/connector geometry, weakening fast interpretation of relationship meaning. |
| Responsive, zoom, input | 14 / 15 | Core reading, capture, history and navigation worked at 1440/390/320 with keyboard and actual touch. All 1,966 long-note characters survived root200/fixed200 and actual native Chrome200. The paragraph selector at root200 and Insert label at native200 wrap vertically inside a toolbar with available horizontal space. |
| Information structure, everyday speed | 9 / 10 | Writing dominates the screen; mobile changes to one pane; settings/capture/history are compact. Repeating “筆記” above every graph-card title consumes a secondary row while the meaningful title is truncated. |
| Visual finish and feedback | 9 / 10 | Calm, coherent type/color/spacing; clear saved, pending-sync, import and offline-download states. Graph edge-label placement and enlarged toolbar labels remain visibly less finished than the main writing surface. |
| **Total** | **93 / 100** | All daily-use gates passed in Chrome 159; remaining polish and the Chrome 152 runtime failure prevent a world-class judgment. |

## What passed

- Full supplied input: 28 notes, 6 notebooks, 3 relationships, 53 aliases, 109 versions, 22 attachments, 1 pending capture draft, plus every other native value.
- Final output: 30 notes, 57 aliases, 118 versions, 23 attachments; original notebook/relationship/draft/settings/agent/course/task values unchanged.
- The only edited original note retains every original block as an exact prefix; one explicitly intended paragraph was appended. The other 27 original notes and their native document bytes are identical.
- All 109 original version values and bytes, all 22 original attachment bytes and non-location metadata, all original aliases, and the complete pending draft are preserved.
- Recipient A and B each exported zero user records before import. A added a six-paragraph execution card; B continued it. Each import preserved all incoming native values except attachment storage locations, source origin and export time.
- Full close: the original browser processes exited, server exited 0, server port refused connections, same complete profile started at about:blank, offline mode was set before the first app navigation, and the first offline workspace opened with its long note. Continued offline writing persisted.
- Explicit Chromium 159.0.8154.6 exported the full workspace and downloaded the original new attachment while the server remained off.
- Original photo and CSV downloaded through recipient B's UI are byte-identical to the supplied originals.

## Remaining defects and unresolved behavior

### 1. Chrome 152 offline downloads terminate the browser process

After full close and offline reopening, the installed Google Chrome 152.0.7977.82 exited when the new TXT attachment was downloaded. A same-profile native export also exited; one targeted software-rendering attempt produced the same failure. The profile reported Crashed. Logs include GPU initialization failures, but they do not establish the cause of browser termination.

The neutral environment's explicit Chromium 159.0.8154.6 then used the same complete profile, with the server still off, preserved the new offline paragraph, exported the complete native workspace, and downloaded the original attachment successfully. No source or database changes were made between these observations. The evidence supports a version/environment-dependent failure; application causality is unresolved.

Evidence: original-controller-attempts.jsonl request IDs offline-write-export, offline-export-after-download, offline-second-export, offline-software-export, offline-explicit159-export, offline159-attachment-readback; chrome-offline-second.log; chrome-original-profile-debug.log; offline-attachment-download-failure.json; offline-complete-output.zip.

### 2. Enlarged toolbar labels wrap one character per line

At 1440 root200, “內文” wraps vertically. At native Chrome159 200%, the focused editor's “插入” label wraps vertically, while the toolbar has broad unused space. All text and actions remained reachable, but this is a concrete readability/finish defect.

Evidence: root200-1440-top.jpg; native-chrome159-200-keyboard-end.jpg; text-enlargement-results.json; native-chrome159-200-settled.json.

### 3. Relationship meanings are harder to scan than the notes

In the expanded seven-note graph, long titles truncate behind repeated “筆記” labels. An edge label lies close to/under the source-card boundary and connector bend; the graph's relation meaning is less legible than the main text UI. The related note could be opened successfully.

Evidence: knowledge-relationships-expanded.jpg; relationship-opened-original-note.jpg; original-controller-attempts.jsonl requests relationship-discovery, graph-open-notebook and graph-open-native159.

## Direct evidence locations

All evidence filenames above are under evidence/v08/kanso-cold-382. Native ZIPs and original material are under .artifacts/kanso-cold-382. The complete value/byte accounting is final-fidelity-ledger.json; raw differences remain in final-original-comparison.json and are not replaced by the interpreted ledger. The original failed attempts and successful continuations remain separate.
