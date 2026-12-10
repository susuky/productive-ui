# First failures retained — review 455

The candidate was unchanged throughout this review. First failures are preserved below.

| Event | First observed result | Subsequent observation |
| --- | --- | --- |
| Setup process da2df208c97a4012996b1783f332770c | `zipfile.BadZipFile: File is not a zip file` when opening native content as ZIP. | The existing framed native format was read directly. |
| Setup process 6f565620491149328a1eb84b707d4b2a | `UnicodeDecodeError: 'utf-8' codec can't decode byte 0xf6 in position 2943` when treating binary content as text. | Actual record and attachment framing was used. |
| 03-login | Waiting for navigation using role `button` timed out after login. | The authenticated product was visible; actual navigation was used. |
| 08-import-complete | Waiting for a Chinese completion label timed out. | Restored preferences changed the UI to English; the complete restored workspace was observed. |
| 18-plan-draft | Exact `Resume draft` button lookup timed out. | The draft was opened through its observed control and the full text read back. |
| 33-date-keyboard-reload | A Close-button click timed out after its element detached. | Saved work was inspected and reloaded in step 34. |
| 38-chart-keyboard-zoom | Initial shortcut attempt left width and DPR unchanged. | Native Chrome 200% was measured in step 40. The ineffective attempt is retained. |
| 41-export-whole-branches | Browser `download` event wait timed out after 60 seconds. | An operating-system save picker was open. The same export completed in step 47. |
| 45-complete-original-save-dialog | Completion-label wait timed out while the same picker remained open. | The observed Save control completed that picker. |
| 50-main-save-complete | Completion-label wait timed out after filename entry and first Save attempt. | The same observed picker remained open. Step 52 clicked Save and completed it. |

Continuation also made one read-only lookup for a neutral handoff file at an incorrect path; it returned FileNotFoundError. A combined report-write request was rejected by tool input-length validation before execution; documents were subsequently written through individual file operations. Neither event changed the product.

The browser log contains three initial unauthenticated session requests returning HTTP 401, one per empty isolated account, with corresponding console resource messages. No page-error event was recorded.

Product actions and failures are preserved in `evidence/v08/actual-cold-455/actions.public.ndjson` with generated local credential values redacted. Failed setup processes remain identifiable by their durable IDs above.

## Controller lifetime closure

After all native work and the complete preservation result were saved, the original controller reached its lifetime limit. Its durable status is timed_out, exit code -9, fully drained at 275198/275198 bytes. A later stdin request was rejected because the process had ended. The final JSON, public-copy preparation and owned-scope cleanup were completed by one short file/cleanup process; no browser or product test was restarted.
