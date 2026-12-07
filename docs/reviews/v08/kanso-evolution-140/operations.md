# Operations and retained failures

## Scope and runtime ownership

Work used WebCodex ll1 task `53c9c39b73cc4b0a88e6e3eff3a15733`, cwd `.`, repository `/home/nvidia/ping/productive-ui`. Actual `/home/nvidia/ping/kanso` remained read-only to this builder. All application writes were native UI actions against owned data directories on ports 24284–24287. Shared 19544 was left running.

The tested candidate source used an owned thin frontend copy and existing shared dependencies/backend modules. The unchanged neutral launcher imported `/home/nvidia/ping/kanso/server/index.mjs` and supplied the exact frontend dist, explicit owned dataDir, main port and preview port. The final candidate build is `.artifacts/kanso-evolution-140/dist-frozen`. Actual 143 replay used `.artifacts/release-integration-143/dist-integrated-actual`.

The source pre/post pairs, frontend.patch, manifest and both concurrent source versions/full diffs are published at `evidence/v08/kanso-evolution-140/source-freeze/`. The 67,259,964-byte candidate dist remains under artifacts.

## Managed processes

| Role | Process ID | Observed result | Final cursor |
| --- | --- | --- | ---: |
| Baseline server | 6885682fd57345fa8ea0d7de6248e889 | Owned server intentionally cancelled; exit -15 | 12 |
| Initial driver | 7147a1968f6d4c6fa475cbd17da00091 | Normal EOF, completed exit 0 | 40682 |
| Resume wrapper with incorrect argv[0] | af8a6be9a0594e6aa6d8bef88eae5033 | Failed exit 1; Playwright import unavailable under that argv | 355 |
| Unused non-TTY driver | 6e46aa02168d4e15b2ecb8cd179ebadd | Explicit EOF before starting a browser/runtime; exit 0 | 64 |
| Final 7200-second TTY driver | e8f8dcdfcc5d48cf81b4ed3941092b18 | Explicit EOF after closing browsers/runtime; completed exit 0 | 208491 |

All five managed outputs were drained with has_more=false and archived as `managed-*.log`. The final driver used the full venv Python path and tty=true. Existing jobs and processes were observed after connector delays; unknown writes were not restarted.

The initial driver reached normal EOF after candidate native import. Before resuming, the prior runtime PID 1954980 and owned port pair were confirmed absent. The same native workspace/profile was resumed; the archive was not imported a second time.

## Runtime and browser lifecycle

Candidate resumed runtime PID 1959266 was normally terminated and waited during the true cold test. Nine old browser PIDs were absent before the new persistent browser was launched offline at about:blank. All four owned ports were closed at that instant; shared 19544 was open. The full record is `cold-lifecycle.json`.

Fresh native-import runtime PID 1992604 was closed after the native export/import comparison. Actual 143 replay reused that owned data directory with its exact frontend build and a new profile; runtime PID 2011074 was terminated and waited after the bounded replay. All its nine browser PIDs disappeared before profile cleanup.

Final evidence: `final-owned-runtime-closure.json`, `cleanup-candidate-stage.json`, `cleanup-final.json`, `managed-process-closeout.json`. Root filesystem remained 76%, below the required 80%.

All owned browser profiles, application workspaces and the rebuildable candidate overlay were removed. Remaining artifacts are only manifest, source pre/post pairs, patch, concurrent source provenance and frozen dist.

## Retained failures and corrective actions

| Event | Corrective action and retained evidence |
| --- | --- |
| Absolute connector cwd rejected | Used permitted cwd `.`; project files accessed through the connector. |
| First candidate build could not resolve shared server/source imports | Added readonly shared server/shared links to the thin overlay. Initial log retained as `build-first-attempt.log`; final `npm run build` exit 0 is in `build-final.log`. |
| Initial projection harness used unhydrated manifest summaries | Used the complete original note responses, matching native downloadPack hydration. `offline-projection-regression-first-attempt.mjs` and `offline-regression-harness-failure.txt` are retained. |
| Initial non-TTY driver normal EOF; first resume used wrong argv[0] | Preserved same workspace/profile after confirming old runtime absent. Four earlier managed outputs are archived. No repeated native import. |
| Responsive harness attempted a mobile dock bounding box on desktop | Checked element presence before measurement. `responsive-first-attempt.py` and `responsive-first-attempt-state.json` retained. |
| Actual desktop 200% render showed metadata overlapping the long title | Kept `21-desktop-editor-200.png` and its measured bounds. Changed only desktop metadata to natural flow; final 23/24 frames and geometry show 8px separation. |
| Full-text harness JS newline was interpreted inside a Python string | Retained `all-ten-ui-first-attempt.py`, used a raw JS string, then compared every paragraph by native block ID. |
| Generic dialog locator matched unrelated hidden dialogs | Continued through the visible native settings controls; full trace remains in final driver output. |
| Offline scope was initially addressed as a button | Inspected native select and used select_option(workspace). Only one native workspace download was started. |
| Fresh native parent-book selection returned the collection view | Reopened the main note through its existing list row and continued comparison/export; no repeated import. First-attempt and corrected scripts retained. |
| Freeze found two concurrent actual source differences | Preserved full build-time/current actual files and diffs. Only the five scoped files are in frontend.patch. Candidate build and screenshots remain distinct from actual 143. |
| New mobile profile showed its collection pane on the initial URL | Captured actual143-00-initial-navigation.png, then opened a note through native controls. |
| Actual143 replay sent Ctrl+K immediately after DOMContentLoaded, before the search UI mounted | Kept the failed trace and `actual143-replay-first-attempt.py`; waited for the native search control, then continued the same browser/runtime and completed editor/menu checks. |

No browser pageerror event was observed. The original command traces, exceptions, native exports and comparison results are retained without substituting a success result for a failed attempt.

## Reproducible evidence

The standalone small projection regression now reads frozen postimages and preserved Cache API fixtures:

```text
node docs/reviews/v08/kanso-evolution-140/scripts/offline-projection-regression.mjs
```

Its last result is `offline-projection-frozen-regression.log` / JSON, exit 0. Native ZIP comparison uses the original sealed comparison script, with every field/entry included. The six comparison JSONs and complete raw difference report are indexed in native-data-report.md.
