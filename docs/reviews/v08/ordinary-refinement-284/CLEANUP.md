# Runtime closure

Durable task: `b4d5d08bd90848aa8c782fb1a7294f03`.

All task-owned Chrome processes were closed with Browser.close and observed exit 0. The private HTTP servers were stopped with SIGTERM. The final empty and populated Stillwork browser processes were 1496306 and 1496596; both exited 0. No Chrome process remains under this task's profile paths.

The worker was stopped through its task-owned process handle after native work completed:

| Field | Value |
| --- | --- |
| Worker process ID | `042097f0d41a4a20aff759fc6c655d29` |
| Process status | cancelled, as requested for cleanup |
| Exit code | 0 |
| Final output cursor | 44876 |
| Remaining output | has_more=false |
| Drain observation job | `f8624326bc14463297a6edbc82faf4c4` |

Every port from 25780 through 25799 refused a connection after shutdown. The final probe and filtered process observation are recorded in `evidence/v08/ordinary-refinement-284/runtime-cleanup.json`.

The native browser/server exit records remain in `browser-server-cleanup-final.json` and `runtime.jsonl`. All original outputs, native downloads, Chrome profile data and first failures are retained under this task's own artifact and evidence directories. No shared runtime was stopped.
