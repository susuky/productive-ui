# Third cohort: actual Pages build replay

Built from commit `7369e9492009e84fc29dc74e81a2733d48969b59` with the repository Pages builder. Each frozen first submission was operated from that actual build using its current common semantic evaluator. The candidate sources were not repaired for this check.

| Domain | Evaluator | Submissions | Passed checks | Reports |
| --- | --- | ---: | ---: | --- |
| Seating plan | seating-plan-v8 | 6 | 72/72 | [summary](seating-plan/summary.json) |
| Night rail | night-rail-v5 | 6 | 72/72 | [summary](night-rail/summary.json) |
| Contrast palette | contrast-palette-v3 | 6 | 72/72 | [summary](contrast-palette/summary.json) |

All 18 reports and their 222 downloaded files remain beside each summary. Report paths are relative to the summary directory. The reports retain observations and individual checks. Matching passing screenshots were removed from this additional replay; the original first runs and common replay screenshots remain under `docs/arena/`. No generation or anonymous preference was added by this replay.

The rail check first used the original starter with the same published storage namespace to create real favorite edits, then opened the built extension. This exercises migration across the actual Pages storage prefix. Temporary starter copies were removed afterward.

The controller is [replay-third-published.mjs](../arena-publication/replay-third-published.mjs). Its inputs were the actual build directory and the three evidence directories above. The temporary build is disposable once release observation finishes. Public first submissions, evaluator versions and source records remain reproducible in Git.

The third cohort visual result is 3/9 and its task-ease result is 6/9. The 6/9 visual requirement remains unmet. These functional observations do not change the saved anonymous judgments.
