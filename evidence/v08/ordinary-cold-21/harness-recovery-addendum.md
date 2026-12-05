# Harness recovery addendum

2026-12-05 UTC, after G-partial-offline evidence and G-active matrix were complete.

G-export-import incorrectly asked Playwright for role=button with exact name `下載備份 ↓`; this menu item was not matched. The browser action timed out at 30,000 ms. The already-created download event promise then rejected unhandled and terminated Node.js v24.15.0. This is a reviewer harness error, not an app error. Raw commands, first error and saved preceding evidence remain in events.jsonl; process 0ed7c9f118524357bf16215fcd2446f5 output contains the unhandled exception.

The next worker restarts from new browser contexts and reconstructs the G transaction using UI inputs. It does not inject saved app state. --unhandled-rejections=warn keeps any rejected observation promise visible without killing the inspection session. All original findings remain until explicitly changed by additional evidence.

Earlier setup error: exec_command with absolute cwd /home/nvidia/ping/productive-ui returned INVALID_ARGUMENT `Path is outside the permitted workspace or targets private metadata`; the same task's authorized project-relative cwd `.` succeeded and reported that directory. This was a harness path-resolution error. projects_list and workspace_info automatically returned root instructions and Git filename listings; no product source or earlier review contents were opened.
