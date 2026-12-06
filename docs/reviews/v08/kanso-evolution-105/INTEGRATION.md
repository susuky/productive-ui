# Kanso 105 — actual product integration

The reviewed note-action and overview changes are deployed to the existing Kanso service. The actual-source typecheck and production build both exit 0. All twelve served entry assets match that build.

## Daily changes and matched results

| Journey | Result |
| --- | --- |
| Copy a note link from the header | The action is beside backlinks and takes two activations instead of three. Focus returns to the menu trigger. |
| Open backlinks from a note row | The selected row's note becomes the context, a previously pinned unrelated context is cleared and the panel close control receives focus. |
| Read the phone overview | The full title remains. The native attachment caption replaces a raw filename/address excerpt. At 320 px with true 2× text, the card falls from 349.53 to 220.81 px. |
| Search for a long note's final passage | The full matching context stays unchanged and opens the same final native block. |
| Close a context panel on a short phone | The 44 × 44 px close control is reachable above the enlarged toolbar. Ordinary pointer clicks pass at 320 × 568 and 390 × 480 with true 2× text. |

[Original builder report](README.md) · [Native preservation results](../../../../evidence/v08/kanso-evolution-105/native-preservation.json).

The replay preserves four complete notes, their IDs and relationships, 124 ordered array paths, four native document binaries, five version binaries and the original PNG bytes. Every actual timestamp/storage-path difference is listed in the comparison. Visible note text remains 4,300 / 97 / 116 / 166 characters.

## Concurrent work preserved

The actual `src/App.tsx` had a concurrent navigation change after the candidate's preimage was captured. Integration used a three-way merge on temporary snapshots, preserving its `tabs.forward/back` navigation changes together with the reviewed note actions. The five other files matched their candidate preimages.

The actual product git index, commits, backend, database and configuration were untouched.

- [Candidate patch](source.patch)
- [Original six-file preimages](../../../../evidence/v08/kanso-evolution-105/replay-source/preimages/)
- [Concurrent App change](root-concurrent-app.patch)
- [Actual integration patch](root-actual-source.patch)
- [Integration implementation](root-integrate-build.py)
- [Integration record](../../../../evidence/v08/kanso-evolution-105/actual-source-integration.json)
- [Actual typecheck/build results](../../../../evidence/v08/kanso-evolution-105/actual-checks.json)

The original preimages plus the candidate patch reproduce the isolated candidate. For the actual integrated frontend, apply the concurrent App change to that original App preimage and then the actual integration patch. The full actual build is frozen at `.artifacts/kanso-evolution-105/dist-integrated-actual`.

## Existing service publication

[Deployment implementation](root-deploy.py) · [Publication receipt](../../../../evidence/v08/kanso-evolution-105/deployment/deployment.json) · [Public gateway observation](../../../../evidence/v08/kanso-evolution-105/deployment/public-browser.json).

At 2026-12-06 19:09 UTC the service switched to `index-CmE9Oxik.js` and `index-C_RkG7lA.css`. It retained the same Docker container, process, start time, environment and mounts. There was no restart or database write, and the previous assets remain available.

The upstream app and all twelve observed entry assets return the built bytes. [The public URL](https://kanso.learning-shelf.workers.dev/) returns HTTP 200 with the existing **Kanso 登入** gateway; its unauthenticated observation contains no app scripts and records `currentEntryLoaded: false`.

## Replay sources and independent review

[Replay sources](replay/) include the builder's native comparison, thin build, launcher and browser driver. The comparison accepts a checkout root and optional output path; its value/order/byte comparisons are unchanged and were replayed successfully. The remaining sources retain their original local checkout paths and test ports. The browser commands and original failures remain in the evidence directory; use an isolated workspace and ports for a new replay.

The preceding independent score remains **96.4/100** for its frozen input. A new reviewer operates the actual integrated build with new native fixtures and its own preregistered rubric. Its score and adoption decision will be recorded independently.
