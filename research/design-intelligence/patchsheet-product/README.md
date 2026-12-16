# Patchsheet product checks

[Brief](brief.md) · [Application](../../../docs/apps/patchsheet/) · [Example](../../../docs/apps/patchsheet/example.csv) · [Observed results](../../../docs/apps/patchsheet/evidence.md) · [Replay](replay.mjs)

These are author observations about the standalone stage input list editor. The [research prototype](../patchsheet/) and [original independent verdict](../patchsheet-review/verdict.md) describe a different build.

## First observations

| Observation | Repair and replay |
| --- | --- |
| In the [first short layout](first-320.png), the top link was 23.53 px high and the fourth row did not quite fit. Axe flagged the set selector name across all three widths. [Original measurements](first-observations.json) | The link has a larger target and the selector uses its displayed name. Tighter row spacing brings four complete inputs into the 320 × 480 view and eight into 390 × 640. |
| At 200% the [desktop title](first-double.png) broke mid-word. The [short toolbar](first-short-double.png) left the replacement field below the fold. A [first repair](collapsed-brand.png) clipped a word to the icon width while it still consumed vertical space. | The desktop layout uses font-relative width. The shortest view removes the wordmark from layout, keeps the cable mark and fits the [first channel with the replacement controls](double.jpg). [Backward focus](backtab.jpg) returns to Kick. |
| In the replacement field, one native Undo of a typed VX 9 left VX followed by a space. In a blank input and the storage-only variant it removed the whole phrase. Replacing a nearby button's text reproduced the split. [Observed insertions](native-insertion.jsonl) | Keep the neighboring text nodes and update their data only when it changes. The replay uses real keystrokes, one Undo and one Redo, including a phrase that temporarily matches the source microphone. |
| The first [four-digit import](first-import.png) split 0003 over two lines. The CSV preserved it. | The channel column accommodates the longest channel in the set, within the table width. The [same imported rows](import.png) and a rendered line-height assertion check four-digit labels in each viewport. |

## Reproduce

Run `node research/design-intelligence/patchsheet-product/replay.mjs` from the repository root. The replay imports [crew.csv](crew.csv) with a byte order mark and CRLF line endings. It compares native downloads against the expected records using Python's CSV module. Its per-width handoff, received and continued files, screen captures, axe observations and meter results go to `.artifacts/design-intelligence/patchsheet-product/`. The persistent browser profile is removed by the replay.

The exercise covers the crew's actual document and browser controls. It provides no comparison of design skills or independent product verdict.
