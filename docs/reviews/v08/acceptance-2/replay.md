# Replay — Acceptance 2

The complete original commands are retained in [replay-steps.js](replay-steps.js). The concise [replay.cjs](replay.cjs) assembles the decisive paths using those observed controls. It creates fresh browser contexts and writes new captures/downloads to `replay-output/`, leaving the original review evidence in place. The convenience wrapper was assembled after the judgments were fixed; no additional browser pass was run after the parent's instruction to finish from existing records.

## Run a case

Use the repository's installed Playwright and Node, with the supplied services available:

```bash
node /home/nvidia/ping/productive-ui/docs/reviews/v08/acceptance-2/replay.cjs queue
node /home/nvidia/ping/productive-ui/docs/reviews/v08/acceptance-2/replay.cjs repair
node /home/nvidia/ping/productive-ui/docs/reviews/v08/acceptance-2/replay.cjs failure
node /home/nvidia/ping/productive-ui/docs/reviews/v08/acceptance-2/replay.cjs sites
node /home/nvidia/ping/productive-ui/docs/reviews/v08/acceptance-2/replay.cjs squoosh
node /home/nvidia/ping/productive-ui/docs/reviews/v08/acceptance-2/replay.cjs atlas
node /home/nvidia/ping/productive-ui/docs/reviews/v08/acceptance-2/replay.cjs kanso
```

| Case | Actual path reproduced |
|---|---|
| queue | B/C/I/J in separate contexts: Blocked + Billing → keyboard owner change to Mina → Save/reload → phone return → archive/Undo/reload → actual CSV |
| repair | Both preserved versions with the same entered-work fixture: inline note where available → duration-preserving conflict move → reload → Undo/reload → note edit in short viewport → save/reload → HTML/CSV |
| failure | The repair path plus a thrown error from the actual plan's Storage.setItem call; retain draft and previous plan, then use visible Save to retry and reload |
| sites | Homepage clipboard and feature choice → Margin search/save/remove/Undo/reload → Afterimage two-film overlap/keyboard Keep/Undo/reload |
| squoosh | Large-photo Fit → desktop/phone → explicit50% → desktop → resize1280/quality60 → actual downloaded JPEG decode |
| atlas | Existing synthetic pending fourth-set weight:390×640→390×360 while focused/typing; capture visible field geometry |
| kanso | Existing synthetic canvas → original note → short viewport → back/reload → tall viewport; capture saved-object framing |

The Atlas and Kanso modes replay the determining viewport states against the existing isolated data. The original set-completion, custom-view, writing/tagging, tab-departure, graph and insert-source sequences remain recorded in `replay-steps.js` and `evidence/browser-observations.log`.

## Exact original Atlas state

Route: `http://127.0.0.1:3015/#/train?session=2e8002a9-a847-44ef-a797-049c19990cf0`.

Load the supplied acceptance-2 storage state and clock from `../acceptance-2-runtime.json`; do not print credentials. Set viewport390×640. Focus the first input named `第 4 組總重量 kg`. Reduce height to360. Press End, Backspace and type5, restoring its existing65 value. The active input remains around y312.84–360.84 while fixed navigation begins near y295. Original evidence: [geometry/route](evidence/atlas-short-height.json), [native screenshot](evidence/atlas-short-typing-followup.png).

The original completed third set was67.5kg ×8 atRPE8 and survived reload. The custom layout replay selected sleep width4, waited for the visible Edit overview button and Saved toast after Complete, then reloaded immediately; width/order remained. These actual results are in the saved command/log record, not inferred from a test report.

## Exact original Kanso state

Assigned version:5204 iteration3. Existing synthetic Attention note: `http://127.0.0.1:5204/?note=v08-attention`. Existing Research map: `http://127.0.0.1:5204/?note=v08-canvas`.

The review inserted the real Attention note, opened its source, reached the long document's end, reduced the viewport to390×360 and typed. Back→canvas reload occurred while short, then height returned to640. The card persisted but was mostly outside the lower-right visible area. A fresh390×640 context centered the same saved card. Compare [transition](evidence/kanso-canvas-reloaded.png) and [fresh load](evidence/kanso-canvas-fresh-phone.png).

Two attempted PATCH aborts caught zero requests. The successful interruption observation was appending the immediate-departure marker, closing the tab immediately and reopening the note; markers/tags survived. The raw commands preserve both failed probes and the successful tab-departure observation.

## Executed replay provenance

The original browser work was executed through the long-lived review REPL and logged as exact command fragments. [failure-replay.cjs](failure-replay.cjs) is the separately executed, finite original storage-error script; it completed with exit0 for both Repair Café versions. Its [observations](evidence/repair-write-failure-observations.json) and native390×360 failure captures were viewed before final frontend scores. Keep that historical script and its original evidence with this review; use the `failure` convenience case for fresh output.

Main REPL `6d775f77d160431eb33c81310f566148` closed its browser and exited0. Reference processes `3556044b2d4c4af0b11e7d18918b8173`, `eeab6cb5533846868bc9cf8a08b5088b`, `d055ad02a6004c28853e7bc97da0c9f1` and failure process `94e6f9a131d44bbc8c3d2e27fea89e9b` completed and closed their owned browsers. Supplied services remain running under parent ownership.

## Preserved interruptions

The first Afterimage Undo/reload encountered a supplied5840 server outage. Parent restored the same origin; the same browser context then recovered two films and the original30-minute overlap. The failed navigation remains in `failures.log`.

The first final Repair failure probe stopped on an ambiguous `summary` locator before injection. The corrected finite script targeted the actual Session details & notes summary. A tool input-size limit prevented sending the longer correction to the original REPL; the finite script completed normally. Neither issue is counted as a product defect.
