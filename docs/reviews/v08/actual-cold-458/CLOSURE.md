# Closure — actual-cold-458

Controller `37f7a3da3d5447f997a6f6475ba69c0a` (PID 578668) was sent its ordinary `quit` command once. It closed at **2026-12-10T07:18:53.450Z**.

The final process observation returned:

- Status: **completed**
- Exit code: **0**
- Output remaining: **has_more=false**
- Final output cursor: **177617**
- Final output: `{"closed":true,"exitCode":0}`

`evidence/v08/actual-cold-458/controller-close.json` records:

- Browser disconnected.
- X458 socket absent.
- Every owned child process group stopped.
- Author and recipient runtimes exited 0.
- All allocated ports 30180–30199 closed.
- The original early comparator exit 1 preserved alongside its successful completed retry.

Root was notified that the slot was released. No execution process was started afterward; source/report/publication manifests were completed through file API calls.
