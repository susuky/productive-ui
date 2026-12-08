# Review 287 — completed closeout

- Task: `8e4d1d18759d4de98243fc4541d898a3`.
- Worker: `6f48dfeaed454d339cd9fca1ae86bcc9`.
- Controller received EOF, completed its cleanup, and returned to its owned shell.
- Shell received `exit`.
- Final observation request: `cold287-worker-final-drain`.
- Final observation job: `2ee533d79eb6470d94be62452f02e4f5`.
- Observed process status: **completed**.
- Exit code: **0**.
- `has_more`: **false**.
- Final cursor / total bytes: **343723 / 343723**.
- Observed timestamp: 2026-12-08T13:07:46 UTC.

The app/browser closeout preceded the worker exit. The final probe reported all owned listening ports closed: 25760, 25761, 25762, 25764, 25765, 25766, and 25769. [Native resource closeout receipt](../../../../evidence/v08/actual-cold-287/resource-closeout.json).

The [verdict](VERDICT.md) was sealed before the parent received its scores. The later [replay handoff](REPLAY-HANDOFF.md) adds execution details and surviving work paths; it does not change the verdict or rerun the apps.
