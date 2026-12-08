# Cleanup — Pages archives 318

All owned browsers, servers and controller executions are complete. Final OS evidence is [final-cleanup.json](../../../../../../evidence/v08/release-checks/integration-318/pages-archives/final-cleanup.json).

| Run | Chrome PID / result | Server PID / result | Controller output |
| --- | --- | --- | --- |
| Six-page replay | 88903 / exit 0 | 88902 / SIGTERM | completed 0; cursor 1397/1397 |
| Native metadata / original image | 96720 / exit 0 | 96719 / SIGTERM | completed 0; cursor 987/987 |
| Final workspace / dynamic prefix | 108375 / exit 0 | 108374 / SIGTERM | completed 0; cursor 1072/1072 |

Every replay records stdout/stderr ended, no remaining Chrome process for its profile, and closed ports 26420–26439. A final independent OS pass confirms all six child PIDs absent and the entire port range closed.

Both full builds exited 0 and their outputs were drained. The deliberate first fixture failure is retained. Fixture corrections and final fixture passed. The two modified publishing scripts remain only in the isolated W318 source. No shared process, formal app source, Git commit or push was touched.

Durable task: `43dc7ecbbdf541da8c49c7c66816cfb3`. Task completion is the final recorded operation after these files are saved.