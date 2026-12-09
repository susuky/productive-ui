# Original attempts and successful continuations

Task: 770baed085694993a132fc1546fbde9e  
Managed process: 1ed17c13bade4d11a69b41a40d7f78c2  
Controller PID: 3351042  
Final state: completed, exit 0, stdout drained through byte 259206.

The original requests and responses are in evidence/v08/kanso-cold-382/original-controller-attempts.jsonl. The complete managed-process output is original-process-output.txt, including echoed/truncated input, parse errors, all responses and final closure. controller-failure-index.json is an index, not a replacement. Durable MCP failures are preserved in original-tool-failures.json. These artifacts retain the first failures beside later successes.

## Failure/continuation index

| Original attempt | Observed result | Continuation and attribution |
|---|---|---|
| MCP exec request kanso382-start-controller-1; job f2142fbb511a489db9440977cb770ff1 | Requested absolute cwd was rejected as outside permitted workspace/private metadata. No controller started. | Used the task's project-relative cwd to start the single managed controller. Tool-path error. |
| Controller environment, 11:45:05 UTC | stty -echo had no inherited PTY stdin; inappropriate ioctl. | Re-ran stty with inherited stdin. No candidate work affected. |
| Oversized JSON line in the PTY | Input exceeded the canonical-line capacity and JSON parsing failed before the operation executed. | Wrote long owned helper scripts as files and called them by import. The original parse error remains in full process output. |
| export-empty-import-open, 11:48:14 | Import button lookup timed out after export. | Export had closed settings; reopened settings and imported. No duplicate import was sent. |
| First writing attempt | Clicking the editor container did not put a caret in text; insertion and undo/redo were a no-op. | Clicked the actual last paragraph, typed the intended appendix, verified real Ctrl+Z removal and Ctrl+Shift+Z restoration. first-writing-attempt.jpg and both plan-after-intended-append text files remain separate. |
| inspect-writing-and-history, 11:53:52 | Looked for a dialog and timed out. | Version history is a complementary panel; inspected that actual panel. Harness role assumption. |
| original-attachment-and-restore, 11:58:20 | Waited for a filechooser directly after Insert → File; timed out. | The product first opens Insert File dialog. Chose its file button, then committed Insert. Original attachment and restore operation succeeded. |
| restore-confirm-touch-draft, 12:01:23 | Capture dock lookup timed out while editor focus hid the dock. | Opened visible navigation and used the visible capture control. |
| touch-nav-draft, 12:01:50 | Two capture controls matched the same accessible name. | Scoped toward navigation. No app mutation occurred. |
| touch-draft-scoped, 12:02:09 | Hidden and visible navigation copies still matched. | Used the visible .nav-capture control and actual tap. The pending draft opened intact. |
| MCP image job 0ed4501e78b241bbae91cfb273ba0ea6 | pending-draft-touch320.jpg was requested before that file existed. | Read the later completed file; the failed tool result remains preserved. |
| Initial pending-draft screenshot | Screenshot caught an opening transition and looked translucent. | A later 700ms-settled screenshot shows an opaque, usable dialog at320. Both retained. |
| offline-write-export, 12:13:44 | On Google Chrome152, offline original TXT download caused browser/context closure; saveAs failed. | The offline paragraph survived in the same full profile. Failure state and original operation preserved. |
| offline-export-after-download, 12:14:02 | Export lookup failed because that browser was already closed. | Observation of the same closed context, not another export attempt. |
| offline-second-export, 12:14:58 | Same complete profile reopened offline; native export again terminated Chrome152. | Browser log/context-disconnect events retained; profile reported Crashed. |
| offline-software-export, 12:17:23 | One targeted --disable-gpu attempt on Chrome152 still terminated on export. | No further flags were stacked. Exact same complete profile later used explicit Chrome159. |
| offline-explicit159-export | Chrome159.0.8154.6 exported 758190-byte full native workspace with server still off; offline paragraph present. | Successful result retained separately from all152 failures. No source/database repair or online warm-up. |
| offline159-attachment-readback | Original new TXT downloaded offline; direct bytes equal. All original22 attachments and109 versions equal in exported native data. | Completes the previously failed download operation on explicit159. |
| recipient-b-original-media, 12:23:49 | A desktop image click selected the editor image; no preview close button existed, so the assumed close lookup timed out. | Used the actual visible attachment download links. Both PNG/CSV downloads succeeded and original bytes matched. Desktop click assumption; no data loss. |
| graph-open-native159 | Initial text equality false: baseline was the previous1717-character interview while search was still changing to the June note. | Saved exact before/after text starts/titles. Stable same-note1966-character comparison passed; real Ctrl+End showed final paragraph. |
| MCP request k382-native159-stable-finalexport | Transport connection timed out without a job ID. | Two process observations remained at the old cursor; task_get showed no pending/new write job. Retried identical payload under the same request_id. One operation was then created/executed as job5dbbf389a9da46389983de58c96dc439. |
| Large archival read after controller exit | Tool rejected the requested read arguments. | Read-only paging in65536-byte blocks recovered the full original stdout through259206; saved without modifying its contents. |

## Queued observations

Queued operations were observed through their original job IDs. Examples retained in the task history include b429779e58614413b473227c9773a82b, ded0214f4dca4833b7114d1f845a5d86, eb6dd1759205482cb3644e7eb69fb202, e1da58252a804487adf0e7031da313d0, 668faf0065d243eabffbade8dcfb82fe, 1d5a6688769946ad924e33761ab9f2cb, 3f478681b44a4ab382853fe129f20186, 54532c3b6a8a4249b9d8b5a5f5e86e2b and9e154efb5e274e6c9823fc37c010ae99. No unknown mutation was resent under a new ID, and no alternate controller was used to bypass a process cap.

## Browser exits and scope

The Chrome152 runs establish actual browser exits on offline download/export. GPU initialization messages are present but do not prove the cause. Chromium159 completed the same-profile offline export/attachment download and both native handovers. The score therefore includes an unresolved runtime/version limitation and explicitly identifies the verified daily-use environment.

Known browser PID sets were checked when normally closed. The final browser's nine PIDs were all gone; no owned profile process remained. The Playwright launcher did not expose numeric OS exit codes for the failed Chrome152 processes. No numeric exit code is invented for them.

All server/Xvfb/controller exit codes are directly recorded as0. Original source and formal projects remain untouched.
