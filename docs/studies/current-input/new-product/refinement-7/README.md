# Coffee refinement 7

## Result and operated validation

The long phone title now uses the full available width. Its decorative dripper is omitted for long titles at phone widths; short titles and desktop keep the art. The origin/roaster list line wraps at 14 px instead of ellipsising. Metadata separators stay attached to their text.

Using cold17’s actual A-export.json in both revisions, the 320 px heading widened from 224 to 292 px and shortened from 173.984375 to 104.390625 px. Recipe top moved from 541.53125 to 446.75 px: 94.78125 px earlier. Desktop and 390/320 screenshots were visually inspected. The full long roaster is readable directly in the list.

The actual downloaded A7-actual-export.json notes array equals the input notes array. At 390×480, every computed font was snapshotted before independently doubling it; there was no horizontal overflow. The original long note was edited with the suffix “再補記：隔天同配方的花香更清楚。”, keyboard-saved, reloaded and reopened. The final actual export equals the expected array with only this intentional note change; origin, roaster, recipe and other records remain unchanged.

Raw evidence: evidence/v08/ordinary-repairs-17/. Key files: A6/A7-desktop-matched.png, A6/A7-detail-390.png, A6/A7-list-390.png, A6/A7-detail-320.png, A7-layout-metrics.json, A7-detail-2x-short.png, A7-edit-2x-short.png, A7-continuity-checks.json, commands.jsonl, failed-probes.jsonl. A guessed close-feedback accessible label failed; the actual visible close control was then used. Initial asynchronous import snapshots were taken before completion; matched captures waited for completion.

## Scope

A new copy of docs/studies/current-input/new-product/refinement-6/app. Only app/styles.css changed. Storage, records, JavaScript, manifest and service-worker behavior are preserved. Private browser contexts were used; the shared server and normal user data were not modified. No browser page errors were observed. The repair author assigns no replacement score; the frozen cold17 scores remain unchanged.
