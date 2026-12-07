# Offline notebook projection — D04

The candidate service worker now gives a physical notebook the same descendant scope used by the online collection. It reads the already downloaded `/api/notebooks` response, walks its parent relationships, and includes notes belonging to every notebook in that subtree. Page-backed collections retain direct child-page scope through the native `parentPageId` field.

Only `candidate/public/sw.js` changed for this repair: twelve added lines and one replaced filter line. The source preimage is `.artifacts/kanso-evolution-140/preimages/public/sw.js`. Existing sort behavior and App filters are unchanged.

## Focused native-fixture regression

Run from the Productive UI root:

```sh
node --check .artifacts/kanso-evolution-140/candidate/public/sw.js
node docs/reviews/v08/kanso-evolution-140/scripts/offline-projection-regression.mjs
```

Both commands completed at exit 0. The regression executes the preimage and candidate service-worker `offlineResponse` against Cache API fixtures captured through read-only requests from baseline port 24284 after its native import of sealed `native-export-a.zip`. Cache hydration follows the existing `downloadPack` metadata merge using the ten complete native note responses. It does not create or modify application data.

Observed results:

- The original parent projection returns two direct notes.
- The candidate parent projection returns the exact four online IDs in the same order: w10, w03, w02, w01.
- The nested physical notebook returns the same two online IDs.
- The Mara child-page collection returns its one native child, w03.
- The entire collection still returns all ten notes in the same order.
- Every field of each projected note is compared directly with the native hydrated source; source fixture objects remain unchanged.

Complete results and raw native responses: `evidence/v08/kanso-evolution-140/offline-projection-regression.json` and `offline-regression-*.json`.

The first harness attempt used the pre-download manifest as a completed cache, so it lacked `notebook_id` metadata and returned zero records. The test was corrected to reproduce the existing download hydration. The original failed script and explanation remain in `offline-projection-regression-first-attempt.mjs` and `offline-regression-harness-failure.txt` under the evidence directory.

The builder's complete browser shutdown, cold offline navigation, edit/save/reload and native export/import replay follows separately.
