# Replay and raw evidence

Run commands from /home/nvidia/ping/productive-ui. The product itself is static. Automated replay uses the repository's installed playwright and @axe-core/playwright, Chrome for Testing at /home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome, Xvfb :380, xdotool and ImageMagick import. The recorded browser version is 159.0.8154.6.

    python3 docs/reviews/v08/skill-cold-380/replay.py journey
    python3 docs/reviews/v08/skill-cold-380/replay.py matrix
    python3 docs/reviews/v08/skill-cold-380/replay.py exploration
    python3 docs/reviews/v08/skill-cold-380/replay.py dialog

Each invocation uses a timestamped evidence/profile suffix. The wrapper retains new raw outputs and removes its browser profiles after the scripts close them. Use one invocation at a time; port 27240 and display :380 belong to this replay.

## Raw evidence map

All paths below are under evidence/v08/skill-cold-380/.

| Evidence | Material |
|---|---|
| before-full/ | Complete original native, original 1440/390/320 read/edit, original operations |
| exploration-1/ | Both initial console and score compositions, all six read/edit states each, exact imported native |
| matrix-before-1/ | Original read/edit, root200/body200, audit, axe and first touch harness failure |
| matrix-before-2/ | Qualified native Chrome200 captures, trusted touch and browser/server cold offline |
| matrix-candidate-1/ | First implemented matrix, contrast/name findings and raw blank capture |
| matrix-candidate-2/ | Refined matrix, computed type sizes/line heights, root/body200, native Chrome200, trusted touch |
| final-screen/ | Read/edit at all three sizes from the exact frozen source, native Chrome200 read |
| journey-1/ | First native text Undo assumption failure and full native/text values |
| journey-2/ | Initial complete journey before legacy-draft metadata repair |
| journey-3/ | Complete final journey, original draft value and serialized-byte preservation |
| cold-1/ | Initial complete cold/recipient transfer; retained before draft-shape repair |
| cold-2/ | Final source cold start and two genuinely empty recipient restores; useful work between recipients |
| dialog-top-layer/ | Actual and minimal native-dialog raw audit, measure, full bounds and screenshots |
| native-exceptions-full-values.json | Every intentional original-to-final value difference, retaining full original and result |
| preservation.json | Direct value and full byte comparisons; no digest or fingerprint |
| skill-read-ledger.json | Eight consulted full files, bytes and observed tool time |
| task-events-through-gates.json, costs.json | Durable raw operation events and measured cost metadata |
| faults.jsonl, *stdout.log | First failures and complete process stderr/stdout |
| gates.json, repo-check.stdout | Existing repository check and changed JavaScript syntax exits |
| disk-cleanup-1.json | Actual profile reclamation with before/after disk bytes |

Full working replay scripts and all source iterations remain in .artifacts/skill-cold-380/. No browser profiles are required to replay native import/export: every meaningful workspace was exported in full before profile cleanup.
