#408 closeout

Source froze at **2026-12-09T18:16:57.210Z**. Runtime cleanup was recorded at **2026-12-09T18:18:28.418Z**.

## Normal shutdown

- Frozen404 reference browser closed after its matched failure observations.
- Reference launcher exited0.
- Candidate main browser closed before the cold return.
- Candidate launcher exited0 and its origin was unreachable.
- Cold browser closed normally after the complete final native export.
- X408 exited0.
- No owned browser contexts, child processes, runtime processes, or listening ports27880–27883 remained.

## Rebuildable directories removed

Only these four closed408 directories were removed:

- `.artifacts/actual-refinement-408/profile-baseline`
- `.artifacts/actual-refinement-408/profile-main`
- `.artifacts/actual-refinement-408/runtime-baseline`
- `.artifacts/actual-refinement-408/runtime-main`

The runtime scope retains only `atlas-dist`. Source overlays, patch, build/replay files, complete native outputs, screenshots, and first failures remain in their documentation/evidence scopes.

Root filesystem observation after cleanup: **75.85027002927048%**.

## Controller drain

- Task: `af92222ee92e4716be2168510a29ce80`
- Controller: `4f6d4b02a92641c083168c7880766ea4`
- OS PID:1771802
- Normal close command followed by stdin EOF
- Final status: **completed**
- Exit code: **0**
- Final cursor and total bytes: **63716**
- `has_more`: **false**

Evidence:

- `evidence/v08/actual-refinement-408/raw/cleanup.json`
- `evidence/v08/actual-refinement-408/raw/controller-final-drain.json`
- `evidence/v08/actual-refinement-408/raw/first-failures-index.json`

The managed slot was released before the final file-only report writing. No additional managed process was started.
