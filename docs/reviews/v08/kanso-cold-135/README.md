# Kanso cold review 135

**Frozen Phase 1: 92/100. Daily-use ready: Yes. World-class: No.**

- [Full frozen report](phase1-report.md)
- [Original preregistration and rubric](preregistration.md)
- [Findings handoff: screenshots, geometry, native IDs, complete long-title fixture](findings-handoff.md)
- [58 visually inspected screenshots and accepted font metrics](visual-evidence.md)
- [Native operation and reproduction notes](operations.md)
- [Reproduction scripts and original failed scaling attempts](scripts/)
- [Complete evidence directory](../../../../evidence/v08/kanso-cold-135/)
- [Frozen score data](../../../../evidence/v08/kanso-cold-135/frozen-score.json)
- [Final cleanup/process closure](../../../../evidence/v08/kanso-cold-135/cleanup-and-process-closure.json)
- [Full driver stdout, including failures and final exit marker](../../../../evidence/v08/kanso-cold-135/full-driver-output.jsonl)
- [Original operation commands and appended deduction ledger](../../../../evidence/v08/kanso-cold-135/driver-operations.jsonl)

## Results

Ten self-authored multilingual notes, including 2,582 characters of original main prose, were created through native UI with notebook/page hierarchy, relationships, tags, a favorite, two actual PNGs, and native history. Actual middle editing, Undo, Redo, Save, Reload, snapshots, diff, and restoration preserved the full expected text.

Both complete native round trips preserved every note field, ten current document binaries, sixteen original version binaries, and actual attachment bytes. Cold offline used a new browser process with offline mode set before first navigation from about:blank, after all owned browser/server processes had ended. Reading images, editing, saving, reloading, exporting, and importing that actual offline output succeeded.

Four deductions remain: long-title navigation density (-3), narrow/short 200% title entry cost (-1), short-screen 200% clipped location/menu presentation (-2), and the offline parent collection dropping descendant rows from its displayed scope (-2). All original provisional deductions and their final reasoning are retained.

## Closure

Owned A/B/C runtime processes were deliberately stopped and drained at exit-15. The persistent native-operation driver exited normally with **exit0**, emitted `driver_stopped:true`, and was fully drained to byte cursor257247. All owned runtime/browser/driver PIDs were absent. Ports24272–24275 were closed, shared19544 remained alive, and disk use was76%.

Three owned profiles and three owned isolated runtime directories were removed. Raw archives, extracted manifests/binaries, full text states, screenshots, original workload, scripts, failures, and score/report remain in the review directories. Phase1 performed no product edits, source inspection, DB/API seeding, Git writes, or hash/checksum generation.
