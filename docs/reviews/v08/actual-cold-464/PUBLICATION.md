# Publication and closure

## Public deliverables

The exact public whitelist is [PUBLIC-WHITELIST.txt](PUBLIC-WHITELIST.txt): **51 paths, comprising 8 review documents and 43 evidence files**. Every path is relative to `/home/nvidia/ping/productive-ui`. Publish or stage those exact paths only.

The review entry points are:

- [FIRST-RESPONSE.md](FIRST-RESPONSE.md): independent first judgment after the 12 listed candidate frames.
- [PRODUCT.md](PRODUCT.md) and [SCORES.md](SCORES.md): sealed ordinary-task observations and scores.
- [TOOLBAR-TIMING-ADDENDUM.md](TOOLBAR-TIMING-ADDENDUM.md): exact original operation and immediate capture timing, appended without changing the sealed files.
- [SOURCE-CONTRACTS.md](SOURCE-CONTRACTS.md): current official contracts for all nine repositories.
- [SKILL-DECISION.md](SKILL-DECISION.md): install/primary/sole/uninstall decisions and retained engines, services and materials.
- This publication record and its exact whitelist.

The evidence directory contains the original actual captures, first failures, genuinely empty recipient evidence, full-comparison summaries, source/build association, source-read receipts and closure receipts. The frozen candidate's original 12 frames are referenced by their original paths; they were not duplicated.

## Private exclusions

Exclude **all of `.artifacts/actual-cold-464/**`** from publication and staging. This includes:

| Private path or group | Retained purpose |
|---|---|
| `donor-data/**`, `recipient-data/**` | Actual isolated runtime data, SQLite/native storage, internal metadata and imported originals. |
| `exports/donor-workspace.zip` | Complete original-UI donor export, 930214 bytes. |
| `exports/recipient-continued-workspace.zip` | Complete original-UI recipient export after continued work, 932970 bytes. |
| `exports/original-draft-attachment.txt` | Original draft attachment downloaded through the recipient UI; full 86 bytes compared equal. |
| `donor-vs-original-full.json`, `recipient-vs-original-full.json`, `recipient-vs-donor-full.json` | Complete native-record and media comparisons, with full original values and actual changes. |
| `private-native/19-native-export-picker.png`, `private-native/21-native-picker-after-path.png`, `private-native/recipient-export-picker.png` | Original native picker captures containing host-folder context. |
| `controller.mjs`, `write-brief.mjs`, `finish-evidence.mjs` | Original review drivers and evidence preparation. |
| Runtime logs and any browser/auth/storage state | Operational evidence, kept private. |
| `official-contracts/**` | Complete captured third-party source contracts. Public receipts expose only the source URL/date, job and private path. |

Raw WebCodex process output and tool results remain private. Public reports include only the relevant operation excerpts and bounded factual receipts. No raw authorization header, key, token, cookie array or browser storage export is whitelisted.

The shared frozen source/build, original input ZIP and launcher remain in their original parent-owned locations. They are outside this review's publication whitelist. The formal Kanso and Training Atlas applications were read-only; no formal application changes were made by this reviewer.

## Resource closure

The sole owned managed controller and its children were closed before source-contract review.

| Resource | Final receipt |
|---|---|
| WebCodex task | `3e60e565f20d432ba333a3e82f63d2e6` |
| Controller process | `3fb7fea3fc064f7b8b714f9dc09dfbdf`, PID 926362 |
| Controller result | Exit **0**, cursor **148716**, `has_more: false` |
| Final drain job | `ee18ac0881264ec1b2c41fe2d7cf881a` |
| Later readback of the same completed output | `9b67348af3d648d995a7f089a4200ea0`, same final cursor and exit, no restart |
| Recipient runtime | PID 966014, exit 0 |
| Donor runtime | PID 926407, exit 0 |
| Xvfb | PID 926400, exit 0 |
| Browser | Disconnected |
| Owned children remaining | Empty |
| Ports | 30300–30319 all free |
| Display | X464 socket absent |
| Closure time | 2026-12-10T08:54:20.332Z |
| Disk at closure | 76.3872013% capacity used; `df` displayed 77%, below the 80% ceiling |

Machine-readable receipts: [CLOSURE.json](../../../../evidence/v08/actual-cold-464/CLOSURE.json) and [CONTROLLER-CLOSURE.json](../../../../evidence/v08/actual-cold-464/CONTROLLER-CLOSURE.json). The latter was written after process exit and complete drainage.

Subsequent work consisted of direct official source reads, local review-file reads, bounded source searches and writing these review artifacts. No new browser, controller, executor session, runtime, provider mutation or hook was started. The toolbar readback also consumed the completed original process to its final cursor.

## Seal order

| Event | Durable job |
|---|---|
| First-response seal after all 12 native images | `1df98e59fc844b779b2cfd9e3966c862` |
| PRODUCT seal | `53eff9e1b6bc490e802ec5a6381359eb` |
| SCORES seal | `7be6838150c94ee2bb871d084c900f0a` |
| First candidate Skill read | `547a46bd434e4245bb42f1dc0077be89` |
| Toolbar timing addendum | `4a0c6426c7b3456e9d6fec8fef0fa8c8` |
| Current source-contract comparison | `5a7bf21c02cd4e5c891b3a9cef0f2f48` |
| Skill decision | `fd3c2bf144c448f7afecf1ccaab69b95` |

The task reviewed Kanso 461 and Skill candidate 453. Later repairs or new candidates do not change these sealed observations.
