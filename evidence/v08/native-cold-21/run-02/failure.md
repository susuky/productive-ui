# Run 02 — infrastructure failure retained

- Run: https://github.com/susuky/productive-ui/actions/runs/47534454064
- Harness commit: bc8f92bb7503a9f29698bb67ef1e200fa01301d6
- App: unchanged delivered Afterlight simulator executable.
- Result: the native test step was canceled after the CI Mac's network services were disabled; artifact upload failed with ENOTFOUND.
- Available evidence: complete GitHub workflow log, run metadata, exact harness source snapshot.
- UI screenshots and native result bundles were not delivered by this run. This attempt contributes no native functional pass or product failure.
- Next action: repeat the identical original text and UI assertions with host connectivity left enabled. Handle offline proof separately with a shorter operation that keeps the simulator's local interface intact.
