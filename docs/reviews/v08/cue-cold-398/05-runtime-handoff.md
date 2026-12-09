# Runtime handoff — cue-cold-398

Review complete. The independent product verdict is sealed at **85/100** in [04-sealed-product-verdict.md](04-sealed-product-verdict.md). Daily adoption is conditional; world-class UX is no.

## Managed task and controller

- Project: `local/productive-ui`
- Repository: `/home/nvidia/ping/productive-ui`
- Task: `2ebca727243e47bfb30829247f549d6c`
- Managed process: `5d043dc9195343808d429afd02f13187`
- Controller PID: `614927`
- Final process status: **completed**
- Exit code: **0**
- Final drained cursor: **516256**
- `has_more`: **false**
- Final drain request: `cue-cold-398-final-drain2`
- No further exec is planned.

The controller ended its work normally, then its input stream was closed with EOF. The final read returned completed/0 with no unread output.

## Owned resources closed

| Resource | Identity | Observed close |
| --- | --- | --- |
| First HTTP server | PID 616848, port 27460 | exit 0 during the whole-browser offline round |
| Restarted HTTP server | PID 677163, port 27460 | exit 0 at final closure |
| Xvfb | PID 616847, display :398 | exit 0 |
| Current browser context | alternate recipient | normal context close |
| Browser processes using owned profiles | own profile paths | empty PID list after close |

Removed closed, rebuildable profiles:

- `.artifacts/cue-cold-398/primary-profile`
- `.artifacts/cue-cold-398/primary-recipient-profile`
- `.artifacts/cue-cold-398/alternate-profile`
- `.artifacts/cue-cold-398/alternate-recipient-profile`

The only retained file in the owned runtime directory is the small review controller, `.artifacts/cue-cold-398/controller.mjs`. Unique observations, screenshots and full native exports are retained in `evidence/v08/cue-cold-398/`.

Root filesystem capacity was **75%** at final closure. The exact closure observation is [55-resource-closure.json](../../../../evidence/v08/cue-cold-398/55-resource-closure.json).

## Candidate and full native inputs

Candidate served read-only:

`docs/reviews/v08/skill-cold-394/candidate/`

Neutral entry:

`docs/reviews/v08/skill-cold-394/REVIEWER-START.md`

Inputs, all under `evidence/v08/skill-cold-394/`:

- `00-primary-input.json`
- `21-primary-complete-output.json`
- `00-alternate-input.json`
- `23-alternate-complete-output.json`

## Final full native outputs

| Branch | Path relative to repository | Bytes | Shows / tasks / drafts / history |
| --- | --- | ---: | --- |
| Primary | `evidence/v08/cue-cold-398/30-primary-final-complete-output.json` | 93,717 | 8 / 27 / 2 / 87 |
| Alternate | `evidence/v08/cue-cold-398/52-alternate-final-complete-output.json` | 60,032 | 8 / 29 / 2 / 61 |

Actual human-readable native export:

`evidence/v08/cue-cold-398/29-primary-handoff.md`

First failed keyboard transition and full unchanged native state:

- `evidence/v08/cue-cold-398/36-alternate-keyboard-undo.png`
- `evidence/v08/cue-cold-398/36-alternate-first-keyboard-attempt-complete.json`
- `evidence/v08/cue-cold-398/controller.log`

The source, product Skill and other published reviews/scores remained unopened. Candidate and original native input files were not modified.
