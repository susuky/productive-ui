# Atlas cold review 412 — operational closeout

Product verdict remains sealed at 88.5 / 100 in 03-product-verdict-sealed.md. No product-source, Productive UI Skill, author report or other review content was read before that seal.

## Final process result

- Task: `848046b94c8242b7a7d41e48a95c5565`
- Sole managed controller: `d7ebb682c34045e7baefbbdc0ecc646c`
- Close command: `82-close-controller`, followed by normal pipe EOF.
- Final status: **completed**
- Exit code: **0**
- Final consumed cursor / total bytes: **316340 / 316340**
- Remaining output: **has_more=false**
- Final drain job: `9450f498fb3b4468872a8273089d746a`
- No new managed exec process is needed for the later file/web-only Skill assessment.

The controller reported closed=true before process completion; EOF then allowed the input pipe to finish, and the final read confirmed exit 0. Both observations remain in the durable task.

## Owned resources closed

All five persistent browser contexts are closed: main-online, main-offline, main-returned, recipient and reference.

Owned server launches all exited 0:

| Name | Frontend port | Result |
| --- | ---: | --- |
| main, initial online run | 27920 | exit 0 |
| main, reopened online run | 27920 | exit 0 |
| recipient | 27922 | exit 0 |
| reference404 | 27924 | exit 0 |

Owned Xvfb display X412 exited 0. Other agents’ processes, ports and displays were not touched.

## Cleanup

After normal closure, these six owned rebuildable directories were removed:

- `.artifacts/atlas-cold-412/profile-main`
- `.artifacts/atlas-cold-412/profile-recipient`
- `.artifacts/atlas-cold-412/profile-reference`
- `.artifacts/atlas-cold-412/runtime-main`
- `.artifacts/atlas-cold-412/runtime-recipient`
- `.artifacts/atlas-cold-412/runtime-reference`

The remaining `.artifacts/atlas-cold-412` directory is empty. No files were moved to /mnt/hdd.

Root filesystem at cleanup: **75% used**, **883G available**. The full observed df output is retained in `evidence/v08/atlas-cold-412/80-close-state.json`.

## Preserved work and evidence

Complete original input, complete post-offline output, complete recipient continuation output, all 110 original screenshots, all full notes and drafts, original downloaded media, step scripts, full result/failure JSON, event logs and server logs are retained.

| Complete trace | Bytes |
| --- | ---: |
| main-online-trace.zip | 54,105,043 |
| main-offline-trace.zip | 4,995,551 |
| main-returned-trace.zip | 17,769,512 |
| recipient-trace.zip | 10,275,689 |
| reference-trace.zip | 11,069,622 |

Frozen candidate/reference source and dist, shared backend/source, and formal Training Atlas/Kanso repositories were not edited or cleaned.

## Evidence and subsequent phase

- Evidence index: `04-evidence-index.md`.
- Raw resource close result: `evidence/v08/atlas-cold-412/80-close-state.json`.
- Controller close/drain was reported to parent before starting the Skill phase.
- The later Skill phase starts from `skills/productive-ui/SKILL.md` (parent identifies it as unchanged 405). It will not alter sealed product scores. Product 408 operation and Skill inspection remain separate evidence.
