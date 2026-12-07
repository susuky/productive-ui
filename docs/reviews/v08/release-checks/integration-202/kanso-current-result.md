# Current Kanso frontend: native writing and offline capture

The current Kanso frontend was deployed with entry `/assets/index-Cxi0QbWP.js` and stylesheet `/assets/index-Chv5oLQ8.css`. Its real service returned the exact built files; a new phone-sized browser loaded the entry without a page error. The same backend service and process stayed active throughout deployment.

The changes correct native Select All / clear / rewrite behavior, distinguish an offline local save from a failed remote save, preserve quick-capture original attachments through an offline save, and keep an unsynced metadata edit's timestamp stable across export and a whole-browser cold restart.

## Deployed behavior

| Previously observed behavior | Current observed behavior |
|---|---|
| Clearing a document could create a page-link block with an empty target. | Native clear, Undo, Redo, empty Save/reload and subsequent rewrite retain valid document content. |
| Offline title edits became a red failed-save state after reopening. | The reopened note shows local-saved with offline synchronization; the full title and body remain intact. |
| An offline capture with an original attachment could not complete its normal Save. | The complete capture becomes a local note with the original CSV. Its original download, cold reopening, server synchronization and later native restoration all preserve the bytes. |
| An unsynced title received the export time as its note update time. | Metadata stores the edit time when written. Export reuses the stored edit time; retries reuse the same timestamp until the server acknowledges the edit. |
| A newly imported local capture briefly showed a missing-record error. | Local captures remain editable while awaiting their normal import and metadata acknowledgment. |

The latest merge also retains the actual application's concurrent localization, typography, small-text and full-width controls. The build used the latest captured frontend source, including twelve files changed after the first current-source capture. Deployment changed exactly eight frontend files and kept 376 other captured files byte-identical. Actual Kanso Git, backend configuration and database files were not written.

## Complete native evidence

The final chain uses real file choosers, native exports, actual editor keyboard operations and the original authored fixtures.

| Stage | Result |
|---|---|
| Initial empty workspace | Native export verifies no saved notes, attachments or versions before import. |
| Original complete input | Seven original notes, their full native document state, versions, aliases, notebook relations and original media imported. |
| Next native edit | One real paragraph and title edit survive Save/reload. A separate note passes clear, native Undo/Redo, empty Save/reload and rewrite. |
| Offline capture | The original pending text, selected notebook and 309-byte `material-budget.csv`, including original file metadata, become a local saved note. |
| Whole-browser cold start | All owned Chrome contexts and the owned server stop. A new Chrome begins at about:blank and goes offline before its first app navigation. |
| Cold complete comparison | All 25 native document/history binaries are byte-identical and completely decoded-object identical. All nine other native note entries are byte-identical. The complete manifest differs only at `exported_at`. |
| Reconnection | The actual application performs its native import and note PATCH. The original CSV still downloads byte-identically. Local-note and unsaved-metadata queues become empty. |
| Independent empty restoration | Nine complete notes, sixteen complete version records, notebook/link/alias ordering, settings, tasks, HTML assets and all seven original attachments survive. |
| Restore differences | Only the exporting origin, envelope export time and the seven server-assigned attachment storage paths change. Complete original attachment bytes remain identical. |
| Next Save after restoration | Another full paragraph is entered into the restored original document, saved and reloaded successfully. A subsequent complete native export is preserved. |

The local metadata timestamp change is separate from a real server acknowledgment: the server's ordinary PATCH writes its own acknowledgment time. Those actual reconnect differences are recorded in full.

### Primary receipts

- [Latest source build and concurrent-source preservation](../../../../../evidence/v08/release-checks/integration-202/kanso/latest-stable-source-build/verification.json)
- [Original complete native execution, including its final harness assertion](../../../../../evidence/v08/release-checks/integration-202/kanso-native-latest-qualified/verification.json)
- [Completed native observations and complete original audit](../../../../../evidence/v08/release-checks/integration-202/kanso-latest-native-completion/verification.json)
- [Cold complete native comparison](../../../../../evidence/v08/release-checks/integration-202/kanso-native-latest-qualified/025-complete-whole-cold-comparison.json)
- [Fresh complete restore and next Save](../../../../../evidence/v08/release-checks/integration-202/kanso-latest-fresh-restore/verification.json)
- [Actual frontend deployment](../../../../../evidence/v08/release-checks/integration-202/kanso-deployment/deployment.json)
- [Actual browser observation](../../../../../evidence/v08/release-checks/integration-202/kanso-deployment/browser.json)
- [Exact deployed source patch](kanso-actual-source.patch)

## Original failures remain available

The first merged native test exposed the changing offline title timestamp. Its complete before/cold ZIPs and raw differences remain under `kanso-native-current-qualified`. The product fix is in the current source; the original cold comparison assertion was retained.

The first stable-time build stopped before running a build command because actual Kanso had changed in twelve frontend paths. The next capture merged the correction with that latest source. The precondition failure, its correction receipt and both complete source versions remain available.

Two setup attempts used the wrong caller-owned runtime guard or the prior build receipt. They stopped before importing the original work. The corrected helpers use the assigned private runtime and the exact Cxi0QbWP build.

After the successful cold and reconnect steps, the original test indexed an absent `captureDrafts` field in an online export. Online exports append that field only when capture drafts exist. The unmodified raw export, failed assertion and API records are preserved. A separate completion helper inspected the existing final export and reopened the same already-synchronized workspace; it did not repeat the earlier capture save or reconnect mutations. It confirmed the original file download, normal attachment cache and empty local queues.

The first completion helper also stopped at an incorrect helper-source boundary before starting a browser or server. Its original log is retained. The qualified completion selects the observed boundary explicitly.

No independent product score is assigned by this integration. The earlier cold169 judgment stays attached to its original input. A new reviewer must operate this deployed frontend independently.
