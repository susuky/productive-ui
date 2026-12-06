# Brand-first-40 — MANRI photography concept

## Result

[Open the delivered website](../../../studies/plain-brief-photography/index.html). Source and licensed media are complete. The ordinary-language request is retained in original-request.md. Only the frozen Productive UI package at .artifacts/brand-first-40/input/productive-ui was used as the design workflow.

The work was performed in independent ll1 task bd5732d966ca458f9175e7bfa1ffec17. Final source is frozen at .artifacts/brand-first-40/final/ and copied to docs/studies/plain-brief-photography/.

## Retained stages

| Stage | Path |
|---|---|
| Original request and frozen metadata | .artifacts/brand-first-40/TASK.md; input.json |
| Frozen skill and supporting material | .artifacts/brand-first-40/input/productive-ui/ |
| Two rendered directions | .artifacts/brand-first-40/candidates/a-editorial.html; b-immersive.html |
| First complete working version | .artifacts/brand-first-40/first-working/ |
| Second working candidate | .artifacts/brand-first-40/candidates/second-working/ |
| Final implementation | .artifacts/brand-first-40/work/ and final/ |
| Exact chronology | .artifacts/brand-first-40/notes/timeline.json |
| Full execution scripts and raw artifacts | .artifacts/brand-first-40/scripts/ and evidence/ |
| Public evidence copy | evidence/v08/brand-first-40/ |

## Design decision

The primary object is the photograph. The chosen composition gives a sunlit portrait the largest uninterrupted area, with warm paper and Chinese serif type carrying the studio's voice. An offset gallery alternates portrait and landscape frames. Working states keep the selected image and service facts beside authored content.

The external craft anchor was the actual official Julia Hetta portfolio at 1440×900: unframed photographs at intentionally different sizes on a quiet ground. The saved reference screenshot and observation are in the private artifact directory. This concept adds a consumer service comparison and a persistent inquiry journey. Reference imagery is not included in the delivered product.

Both A (editorial spread) and B (immersive full-bleed) were rendered at desktop and phone sizes, then inspected at normal size and as thumbnails. A retained the face, the light and an immediately visible next action. B cropped the face and needed a dark overlay. The selected route carried its type and surfaces into details, saved states and the active draft.

## Autonomous product pass

Starting from the Family gallery, the first version required Open photograph → Collect → Close → Open inquiry → Choose Family. The final version uses Open photograph → Use this direction. It persists the same photograph, selects the corresponding service and shows the actual reference with its service facts in the active form. The final two-action path is explicitly replayed in shortest-final-route.json.

The visual pass also corrected inherited HTML image heights, protected family/environmental framing, removed a redundant mobile utility row, shortened native select options and repaired enlarged-text grid sizing. A compact short-phone hero keeps the image and first action visible together.

## Main workflow checks

| # | Actual check | Result |
|---|---|---|
| 1 | Six licensed photos rendered | Pass |
| 2 | Empty saved collection has a working return action | Pass |
| 3 | Category portrait has two relevant photographs | Pass |
| 4 | Category family has two relevant photographs | Pass |
| 5 | Category brand has two relevant photographs | Pass |
| 6 | Dialog contains keyboard focus | Pass |
| 7 | Escape closes photograph | Pass |
| 8 | Dialog returns focus to photo opener | Pass |
| 9 | Photo-to-inquiry carries service | Pass |
| 10 | Active inquiry carries actual photo and service cost | Pass |
| 11 | All authored fields match native persisted record | Pass |
| 12 | Selected photo persists with authored work | Pass |
| 13 | Actual clipboard includes complete authored inquiry | Pass |
| 14 | Downloaded native JSON retains authored fields | Pass |
| 15 | Reload retains complete notes | Pass |
| 16 | Navigation preserves selected service | Pass |
| 17 | Service comparison selection works | Pass |
| 18 | Changing service preserves authored notes | Pass |
| 19 | IME composition Enter does not submit | Pass |
| 20 | Removing last saved photograph closes its excluded detail | Pass |
| 21 | Saved collection becomes empty after last removal | Pass |
| 22 | 390px comparison has no horizontal page overflow | Pass |
| 23 | Fresh phone context imports native authored fields and reference | Pass |
| 24 | 320px home has no horizontal page overflow | Pass |
| 25 | Short phone draft menu controls visible and reachable | Pass |
| 26 | Actual failed storage write shows failure | Pass |
| 27 | Failed save retains authored content | Pass |
| 28 | Failed write leaves committed native draft intact | Pass |
| 29 | Download during storage failure retains current authored draft | Pass |
| 30 | Retry crosses actual storage boundary and survives reload | Pass |
| 31 | Save operates at 200% text | Pass |
| 32 | Direct file-open loads local images | Pass |
| 33 | Direct file-open fonts have no failed load | Pass |
| 34 | Direct file-open draft saves and reloads | Pass |

## Neighboring controls

| # | Actual check | Result |
|---|---|---|
| 1 | Next photograph follows active category | Pass |
| 2 | Previous photograph returns within category | Pass |
| 3 | FAQ 1 opens its content | Pass |
| 4 | FAQ 2 opens its content | Pass |
| 5 | FAQ 3 opens its content | Pass |
| 6 | FAQ 4 opens its content | Pass |
| 7 | FAQ 5 opens its content | Pass |
| 8 | Two-action inquiry has selected reference and service | Pass |
| 9 | Undo import restores the authored previous draft | Pass |
| 10 | Invalid import preserves authored notes | Pass |
| 11 | Removing reference preserves prose and returns focus | Pass |
| 12 | Credits page has all six actual photographer records | Pass |
| 13 | Credits local assets loaded | Pass |

## Rendered audits

| Operated state | Custom findings | Axe violations |
|---|---:|---:|
| desktop-home | 0 | 0 |
| desktop-photo | 0 | 0 |
| desktop-inquiry | 0 | 0 |
| phone-inquiry | 0 | 0 |
| short-phone-menu | 0 | 0 |
| text-200-inquiry | 0 | 0 |

Axe incomplete glyph/accessible-name cases are preserved in each original result. The actual surfaces and labels were inspected; manual-paint-review.json records the observations. No page errors were recorded. Text enlargement preserves the original measurement, disconnected/added-node observation after a real rerender, and the new active snapshot. Menu and Save control measurements include clipped geometry and sampled pointer reachability.

## Native authored output

- first-native-draft.json and first-draft-download.json preserve the initial working path.
- final-native-draft.json and final-draft-download.json contain the actual final saved record and actual browser download.
- final-copied-inquiry.txt is the text read from the browser clipboard.
- failed-write-native-record.json shows the last successful record during an injected storage write failure.
- failed-write-current-draft.json is the actual download that retained the newly authored text during that failure.
- final-operations.json records successful retry and fresh-context import/reload.
- direct-file-open.json records local image/font loading and successful direct-file draft persistence.

These records contain an original fictional family inquiry with substantial Traditional Chinese prose and a reserved .test contact address.

## Failures and repairs retained

A mismatched downloaded portrait was rejected after contact-sheet inspection; the correct Michael Dam asset and source record replaced it. Two automation-script errors (a Python logging argument and a JavaScript object argument) are retained with the original scripts. The asynchronous file-import test was changed to wait for the actual visible success acknowledgment. Enlarged-text overflow findings of 206px, then 36px, are retained alongside the passing result. Runner process-limit rejections occurred before execution and are recorded separately from product behavior.

## Replay

From the repository root:

```sh
python3 .artifacts/brand-first-40/scripts/serve-and-run.py node .artifacts/brand-first-40/scripts/final-journey.mjs
python3 .artifacts/brand-first-40/scripts/serve-and-run.py node .artifacts/brand-first-40/scripts/neighbor-journey.mjs
```

The wrapper opens only 127.0.0.1:8940 for the owned artifact directory, runs the requested browser task and closes the server in finally. Browsers and contexts are closed by the scripts. No Git staging, commit or push was performed.


## Public replay package

The [frozen first handoff](../../../studies/plain-brief-photography/initial/index.html) retains the exact complete original source and licensed assets. Later refinements use separate paths. The first working implementation, both compositions, second candidate, final handoff, exact frozen skill, full input, timeline and original execution scripts are in [original-builder-replay.zip](../../../../evidence/v08/brand-first-40/original-builder-replay.zip). The [publication manifest](../../../../evidence/v08/brand-first-40/public-replay-manifest.json) lists every retained source file.

Use a fresh checkout for replay. Unzip the package from the repository root to restore .artifacts/brand-first-40, install the repository's normal JavaScript development dependencies, and open the original stage with a local HTTP server. The scripts retain the original execution paths, viewport choices and assertions. Re-execution writes to that checkout's .artifacts directory. The original observed results remain in this review.

The reference portfolio observation retains its official source link. The portfolio's photograph is not part of the delivered assets; every delivered photograph and font has its own original attribution and license.

The unchanged first report is also retained in README.original.txt.
