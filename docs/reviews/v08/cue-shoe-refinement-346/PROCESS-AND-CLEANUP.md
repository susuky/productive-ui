# Owned processes and cleanup

Application servers, complete Chrome processes and Xvfb were closed before packaging. Every allocated port from 26780 through 26799 was checked closed. All 14 recorded private Chrome profiles were removed after the complete native outputs and media evidence were retained.

## Managed processes

- Browser controller: `9781ab30eab74586b86a45b6f8aa153a`, OS PID `3104083`: completed, exit 0, output drained.
- Packaging worker: `f67bbdb049e546b4bbac531a58bfb5c9`, OS PID `3001005`: performs the final archive creation, then receives EOF. Its final managed completion receipt is delivered with the task.

## Owned application processes

| Name | PID | Observed completion |
| --- | --- | --- |
| xvfb | 3104485 | exit 0 |
| server-cue | 3115162 | SIGTERM |
| chrome-cue-baseline | 3115261 | exit 0 |
| server-shoe | 3117535 | SIGTERM |
| chrome-shoe-baseline | 3117623 | exit 0 |
| server-cue | 3222162 | SIGTERM |
| chrome-cue-compositions | 3222220 | exit 0 |
| server-shoe | 3227763 | SIGTERM |
| chrome-shoe-compositions | 3227838 | exit 0 |
| server-cue | 3298469 | SIGTERM |
| chrome-cue-baseline | 3298568 | exit 0 |
| server-cue | 3299784 | SIGTERM |
| server-cue | 3461878 | SIGTERM |
| chrome-cue-upgrade-fixed | 3461925 | exit 0 |
| server-cue | 3463278 | SIGTERM |
| server-shoe | 3464299 | SIGTERM |
| chrome-shoe-upgrade-fixed | 3464364 | exit 0 |
| server-shoe | 3471058 | SIGTERM |
| server-cue | 3488656 | SIGTERM |
| chrome-cue-main | 3488741 | exit 0 |
| server-shoe | 3492481 | SIGTERM |
| chrome-shoe-main | 3492627 | exit 0 |
| chrome-cue-main | 3925335 | exit 0 |
| server-cue | 3978323 | SIGTERM |
| server-shoe | 3978399 | SIGTERM |
| chrome-cue-main | 3978437 | exit 0 |
| chrome-shoe-main | 3978918 | exit 0 |
| chrome-cue-main | 3981678 | exit 0 |
| server-cue | 4076084 | SIGTERM |
| server-shoe | 4076170 | SIGTERM |
| chrome-cue-main | 4076270 | exit 0 |
| chrome-shoe-main | 4076913 | exit 0 |
| chrome-cue-main | 4079375 | exit 0 |
| chrome-shoe-main | 4080048 | exit 0 |
| server-cue | 4085620 | SIGTERM |
| server-shoe | 4085680 | SIGTERM |
| chrome-cue-fresh1 | 4110769 | exit 0 |
| chrome-shoe-fresh1 | 4111951 | exit 0 |
| chrome-cue-fresh2 | 4120599 | exit 0 |
| chrome-shoe-fresh2 | 4121804 | exit 0 |
| chrome-cue-final-compositions | 73625 | exit 0 |
| chrome-shoe-final-compositions | 77664 | exit 0 |

## Retained records

- [Final application shutdown](../../../../evidence/v08/cue-shoe-refinement-346/final-owned-application-shutdown.json)
- [Private profile removal and all-port check](../../../../evidence/v08/cue-shoe-refinement-346/private-runtime-cleanup.json)
- [Managed controller completion](../../../../evidence/v08/cue-shoe-refinement-346/managed-controller-final-result.json)
- [Chronological native-run events](../../../../evidence/v08/cue-shoe-refinement-346/raw-events.jsonl)

The first profile enumeration used the early event-kind label and returned an empty list. Its original record is retained. The final enumeration used the actual recorded path, prior-existence and directory-entry fields; all fourteen exact owned paths were removed. No external profile directory was traversed.
