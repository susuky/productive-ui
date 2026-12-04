# Operations and evidence — cold review 9

## Reproduce the deepest preservation path

From /home/nvidia/ping/productive-ui with the existing docs server on http://127.0.0.1:5840:

```bash
node docs/reviews/v08/skill-adoption-cold-9/replay-mend.cjs
```

The script opens fresh contexts for fifth and seventh, remaps the preserved entered-work fixture to the docs origin, operates real controls, captures screenshots/downloads, and closes its browser in finally. It changes no product files. The recorded execution exited 0.

It checks all seeded records/history, resolves a paired conflict, verifies untouched facts, undoes the change, triggers an actual Storage.setItem exception, retains a typed note, restores writes, retries, reloads, edits a long title, saves at 320 × 568, downloads CSV, and captures CSS zoom:2. Results: [rubric-completion-operations.json](rubric-completion-operations.json).

## Completed paths

| Product | Actions and results | Primary evidence |
|---|---|---|
| Homepage | Desktop/phone entry; preview change via click and Enter; correct destination; clipboard command exact; Tab-visible focus; phone no overflow | home-copy.json; home-festival-operations-2.json; home-desktop.png; home-phone.png; home-keyboard.png |
| MEND seventh | Keyboard note edit/save/reload; Escape focus return; direct overlap resolver; 44 px note row; short/narrow modal; actual failure/retry; Undo; export | mend-initial-operations.json; rubric-completion-operations.json; mend-overlap-phone.png; mend-current-success-short-phone.png; mend-seventh-failed-save-short.png |
| MEND fifth | Invalid time error retains note; corrected time and note survive reload; resolver saves, Done, Undo; narrow details; all preservation replay states | mend-fifth-operations.json; mend-fifth-operations-2.json; rubric-completion-operations.json; mend-fifth-success-phone.png; mend-fifth-editor-short-phone.png |
| Matched fourth → fifth/seventh | Same entered-work fixture; fourth general edit and time suggestion versus later paired assignment resolver | ordinary-baseline-comparison.json; mend-fourth-comparison-phone.png; mend-fifth-comparison-phone.png; mend-seventh-comparison-phone.png |
| Afterimage | Film detail Enter/Escape focus return; two-film selection; exact 30-minute overlap; reload; phone keep-one; Undo; venue filter | afterimage-operations.json; home-festival-operations-2.json; afterimage-desktop.png; afterimage-my-day-phone.png |
| Release queue | Unsaved owner survives record switch and reload; save/archive/Undo preserves owner; phone search, Back, reopen keeps search/draft; actual CSV contains all eight rows and edit | queue-operations-1.json; queue-operations-2.json; queue-phone-operations.json; queue-export.csv; queue-dirty-switch.png; queue-phone-detail.png |
| Keyboard | Ten Tab positions per initial sample; used control families with visible 3 px outline; Enter/Escape task actions | keyboard-operations.json; per-product *-keyboard.png |

## Additional visual and download evidence

- Long-title narrow rota: mend-fifth-long-title-320.png; mend-seventh-long-title-320.png.
- Expanded editor at 320 × 568: mend-fifth-expanded-editor-320.png; mend-seventh-expanded-editor-320.png.
- Failed save at 390 × 667: mend-fifth-failed-save-short.png; mend-seventh-failed-save-short.png.
- Magnification diagnostic: mend-fifth-zoom2.png; mend-seventh-zoom2.png. These use CSS zoom:2, not native zoom.
- Exported data: mend-fifth-export.csv; mend-seventh-export.csv; queue-export.csv.
- Font measurements: typography-measurements.json; fifth phone workbench/overlap 12 px, seventh workbench 13 px and overlap 14 px.

## Corrected harness assumptions

The following were test-script mistakes, not product defects:

1. Fifth's successful overlap save leaves a success dialog open. The corrected path uses Done before global Undo; it does not click through the modal.
2. A desktop-to-phone queue resize may show the list. The corrected phone path starts at phone width and opens the visible result before Back.
3. Seventh's successful overlap save closes immediately. A later script waiting for a Done dialog was corrected.
4. A notes disclosure can remain open after reload. A script that blindly clicked it hid its expected target; the completed replay opens the session's actual edit form and expands details explicitly.

Partial files mend-post-freeze-operations.json and mend-post-freeze-operations-corrected.json are retained as operation history. The complete successful replay is rubric-completion-operations.json. Product page errors in the completed failure/retry replay: zero for fifth and seventh.

## Review boundaries

All deliverables are under this review's directory. The first verdict was preserved. No product or skill files, other review directories, commits, servers, or other workers' processes were changed.
