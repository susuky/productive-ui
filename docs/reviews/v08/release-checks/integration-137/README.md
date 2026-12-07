# Native Transfer CI repair and stateful text checks

The release130 Check workflow stopped because the document export test opened the editor's action menu after native transfer actions had moved to the shared Transfer menu. The desktop path now opens Transfer. In the compact phone editor the test uses Back to documents before opening that same native menu.

The exported document count, full title/body, reload, subsequent creation, complete note comparison and horizontal overflow assertions are unchanged. No product code or frozen review score is changed by this repair.

## Observed runs

| Run | Result | Evidence |
|---|---|---|
| Release130 GitHub Check | Failed waiting for the download after opening the wrong menu | [original job](https://github.com/susuky/productive-ui/actions/runs/47724282346) |
| Exact local reproduction | Exit 1, same download timeout | [log](https://github.com/susuky/productive-ui/blob/main/evidence/v08/release-checks/integration-137/ci-demo-reproduction.log) |
| First selector correction | 23 passed, 1 failed; compact phone needed native Back navigation | [log](https://github.com/susuky/productive-ui/blob/main/evidence/v08/release-checks/integration-137/ci-demo-followup.log) |
| Final native navigation | **24 passed, 0 failed, exit 0** | [log](https://github.com/susuky/productive-ui/blob/main/evidence/v08/release-checks/integration-137/ci-demo-final.log) |

Raw measurements and downloads remain in the corresponding evidence directories. The verifier's historical console footer prints `docs/measurements.json`; these local runs explicitly set `VERIFY_OUTPUT_DIR` to each evidence directory, where their actual `measurements.json` files are stored.

## Skill update

The existing accessibility reference now explicitly exercises reading, pending edit and saved/reloaded states when an in-place editor replaces a cell. Newly mounted inputs must be measured at the requested text enlargement before checking their full value and adjacent actions. The real workload's sign, decimals and units are preserved. This follows the observed Atlas editing-state correction; the original observations remain in atlas-evolution-127.

The source diff and both initial and final source snapshots are retained with this release. The existing browser suite supplies the validation; no new test framework or verification mechanism was added.
