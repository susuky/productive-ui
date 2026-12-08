# Native export replay 293

The unchanged Atlas and Kanso candidates completed four native exports over two whole browser/backend restarts. This replay used the complete final state produced by independent review 287, including its newly created work, drafts and original attachments.

| Product | Actual native file | Completed rounds | Preserved business content |
|---|---:|---:|---|
| Training Atlas | 242,223 bytes | 2 | 142 records, 5 media members, identical header and drafts; latest completed Lower B session has its complete 1,035-character note |
| Kanso | 365,974 bytes | 2 | 17 note records, 14 attachment records, 78 binary ZIP members; latest note title and all 23 nonblank body lines |

All records and binary members compared directly across the two completed exports. All three supplied Atlas originals also compared directly to the supplied source files. Kanso business fields compared exactly except its export timestamp. No new digest or integrity layer was added.

## Execution difference

The replay separately started installed Chrome, connected to its default persistent context over CDP, configured native browser downloads, clicked each application's visible export action, and read the actual path from `Browser.downloadProgress` with `state: completed`. Both browser processes exited with code 0, and both private backend processes closed after each round.

Review 287 used Playwright's persistent-context launcher and recorded Chrome SIGSEGV failures during final exports. This replay changes the launch/download execution setup as a group. A single flag or isolated crash cause has not been established. The sealed review remains Atlas 76/100 and Kanso 83/100, including its observed failures.

No application export implementation changed. No formal application source, distribution, configuration or database was changed. All copied profiles and backend data remain local execution material.

## Evidence and qualifications

- [Business comparison](../../../../evidence/v08/export-diagnosis-293/business-comparison.json)
- [Replay receipts](../../../../evidence/v08/export-diagnosis-293/replay-direct-1/report.json)
- [Native replay program](replay-direct-chrome.mjs)
- [Reader for the existing Atlas container](read-native-atlas.py)

The first native-container inspection attempted to decode the entire binary as UTF-8 and failed; the reader now follows the application's existing container framing. The first Kanso text assertion searched the title inside the body. The qualified comparison checks the native title separately and retains every nonblank body line. An initial report addressed the Atlas note at the wrong nesting level; its qualified value comes from the native session record's `data.note`. These are verification corrections, not application changes.
