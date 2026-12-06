# Stillwork refinement 32 — preserve newer work on page exit

## Outcome

The current required demo gate passes **23/23**. A matched native replay shows an older tab in refinement31 overwriting a newer saved document; refinement32 retains every native workspace field. The complete 48-section multilingual document is present in a genuinely fresh third page. Its reading position survives independent reload at **2100 → 2100**.

This is a root implementation and verification record. The independent ordinary34 scores remain attached to Stillwork30: **88/100**, conditional adoption and No world-class verdict.

## Change

Keep the reading/editing positions from refinement31. On pagehide, read the latest saved workspace and update only its document-view state. An older read-only tab must not serialize its stale native notes over a document saved in another tab. Ordinary saves retain the existing native persistence route.

The native export format and its complete note, thread, reply and relationship fields remain unchanged. The three changed application files are demo.js, index.html and sw.js. Source before, source after and the patch are preserved in the evidence directory.

## Matched native operation

1. Open page A on an empty workspace.
2. Open page B in the same browser context; author 研究手記 / Notes de terrain — 週日 with the original complete 48-section multilingual body and save.
3. Close B, reload the older A and open a genuinely fresh page C.
4. Compare every native workspace field with the saved complete payload.
5. In refinement32, reopen the saved document, scroll its preview to2100 and independently reload.

| Frozen application | Complete native workspace retained | Saved notes in fresh C | Reading reload |
|---|---|---:|---|
| refinement31 | No | 0 | Document lost |
| refinement32 | Yes | 1 | 2100 → 2100 |

The full before/after records, actual top-level differences, screenshots and operation scripts are retained. An initial probe incorrectly reloaded the already-open B; its own pagehide re-saved the in-memory document and invalidated the intended fresh-read assertion. That attempt and its correction are preserved. The corrected operation uses a new C and reproduces the loss in31.

## Required-gate integration

The integrated31 gate initially returned19/23. The first32 run returned22/23. Three navigation assumptions in the existing gate were updated for the intentionally restored phone reader: two reload checks now assert the reopened document and hidden list; the cleanup scenario returns to the list before opening workspace options. All existing save, restore and native-data assertions remain in place. The final current application passes23/23.

## Artifacts

- [Matched result](../../../../evidence/v08/stillwork-refinement-32/matched-multitab-result.json)
- [Complete before record](../../../../evidence/v08/stillwork-refinement-32/before31-verified-complete-multitab-native.json)
- [Complete after record](../../../../evidence/v08/stillwork-refinement-32/after32-verified-complete-multitab-native.json)
- [Application patch](../../../../evidence/v08/stillwork-refinement-32/source-changes.patch)
- [Gate navigation adaptation](../../../../evidence/v08/stillwork-refinement-32/existing-gate-adaptation.patch)
- [First32 required run](../../../../evidence/v08/stillwork-refinement-32/required-demo-gate-first-22-of-23.log)
- [Final required run](../../../../evidence/v08/stillwork-refinement-32/required-demo-gate-final.log)
