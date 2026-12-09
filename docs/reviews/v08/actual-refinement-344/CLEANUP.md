# Kanso344 cleanup

Completed after final native reading, frozen package, source diff and reports.

- Task: adb597031d524dff8561861f055f9393.
- Final managed controller: da65dc4eb1f04a8c94870c0ea7d844d5, closed and drained, exit0.
- Final owned browser/profile and restore2 server closed before the controller.
- Tracked12 owned PIDs all exited: 3282669, 3283282, 3390016, 3390023, 3390106, 3390107, 3390205, 3390215, 3390228, 3390292, 3390319, 3390322.
- Ports26740–26759 checked individually.19 ports closed.
- Port26750 remains the preexisting PID2065/python service, started2026-12-04; untouched.
- Earlier pending and working controllers7024fcb9719d4cc78815ac4094b180d5 / c73e076347c34816bd8d4d66ac61f992 were also closed and drained exit0.
- No remaining344 server, Chrome or controller.

Raw result: evidence/v08/actual-refinement-344/120-final-cleanup.json.
