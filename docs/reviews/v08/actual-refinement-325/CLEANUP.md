# Cleanup

All owned Chrome, server and controller processes are closed. Final cleanup time: 2026-12-08T22:54:48.465550+00:00.

- Ports 26460–26479: all 20 refused connection.
- Owned PIDs observed from spawn records and final descendants: 40; none remain in /proc.
- Owned Chrome/server logs: 23; every log has final EXIT evidence.
- Final Chrome and launcher: exit 0; final controller: exit 0 and output drained through cursor 58.
- Previous committed controller: exit 0, drained through cursor 73.
- Corrected standalone whole-cold process: exit 0, drained through cursor 3181.
- Original failed cold result/profile/archive remain preserved.
- No commit/push; no formal app or shared process was changed.

Evidence: cleanup-final.json, final-owned-process-tree-before-close.json, final-owned-process-closure.json, events.jsonl, and the individual Chrome/server logs. Durable task output observations retain the final exit codes and cursors.
