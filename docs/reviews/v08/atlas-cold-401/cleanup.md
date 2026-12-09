# Cleanup and process completion — review 401

Completed after product-verdict-sealed.md was sealed at 2026-12-09T16:03:33.425Z.

## Normal closure

Main and cold browser contexts closed normally. Main service exited normally before cold offline work. Recipient A browser and service closed normally before recipient B.

At 2026-12-09T16:04:07.776Z, recipient B browser closed normally; atlas-recipient-b and Xvfb display401 each exited with code0 and no signal. The process observation found no remaining process referring to the owned runtime path or Xvfb :401.

The following closed, rebuildable directories were removed:

- /home/nvidia/ping/productive-ui/.artifacts/atlas-cold-401/runtime-main
- /home/nvidia/ping/productive-ui/.artifacts/atlas-cold-401/profile-main
- /home/nvidia/ping/productive-ui/.artifacts/atlas-cold-401/runtime-recipient-a
- /home/nvidia/ping/productive-ui/.artifacts/atlas-cold-401/profile-recipient-a
- /home/nvidia/ping/productive-ui/.artifacts/atlas-cold-401/runtime-recipient-b
- /home/nvidia/ping/productive-ui/.artifacts/atlas-cold-401/profile-recipient-b

All six paths were observed absent afterward. The .artifacts/atlas-cold-401 directory was empty. Root filesystem use remained 75%.

Unique native inputs/outputs, original-media downloads, screenshots, observations, controller input/output and service logs remain in evidence/v08/atlas-cold-401.

## Single controller drain

WebCodex task: 36d2776d82db4a52b690c2adff04a45c.
Managed process: 6c12e74388fc47c18dbf739705863b1d.

The controller accepted close-controller-normally at 2026-12-09T16:04:34.024Z after all owned browser/service/X children had closed. Closing its stdin with the tool EOF action released the remaining input handle. Final read_process observation:

- status: completed
- exit_code: 0
- cursor / next_cursor / total_bytes: 170444
- has_more: false
- output: empty
- observation job: 6888b9ba3ca845f28f130d4f5efd132f
- request: atlas-cold-401-eof-drain

No new managed exec was started afterward. Final report/index files were written through file APIs.

Evidence: evidence/v08/atlas-cold-401/raw/cold-closure-proof.json, recipient-a-normal-close.json, normal-close-final-owned-processes.json, cleanup.json, controller-final-drain.json and controller-results.jsonl.
