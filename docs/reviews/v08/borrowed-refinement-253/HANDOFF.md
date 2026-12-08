# Borrowed refinement 253 — candidate handoff

## Result

The confirmed ordinary-use loss is fixed in the candidate. A completed loan retains the corrected contact, due date, location and complete note after return, a second tool edit, a browser-and-server cold restart, offline navigation, native export/restore, and another edit. Its original values and loan identity remain in the history.

The exact 243-v2 source frozen for cold250 was used for the first reproduction. All six runtime source files were equal to the current canonical files at the start. The first failing native exports and screenshots remain in `evidence/v08/borrowed-refinement-253/before/`. The sealed cold250 report and scores were not changed.

This package is ready for root review and canonical integration. The worker made candidate-only changes.

## Exact source package

Repository: `/home/nvidia/ping/productive-ui`  
Durable task: `cac2147a1ff042b48a49304acfbdc335`

| Canonical destination | Candidate |
|---|---|
| `docs/studies/borrowed-workshop/candidate-v2/app.js` | `.artifacts/borrowed-refinement-253/source-overlay/docs/studies/borrowed-workshop/candidate-v2/app.js` |
| `docs/studies/borrowed-workshop/candidate-v2/style.css` | `.artifacts/borrowed-refinement-253/source-overlay/docs/studies/borrowed-workshop/candidate-v2/style.css` |
| `docs/studies/borrowed-workshop/candidate-v2/sw.js` | `.artifacts/borrowed-refinement-253/source-overlay/docs/studies/borrowed-workshop/candidate-v2/sw.js` |

The corresponding original files are under `evidence/v08/borrowed-refinement-253/preimages/` with the same repository-relative paths. `candidate.patch` is the scoped unified patch; `source-map.json` gives the exact mapping. Canonical files still equaled their preimages when packaged. The fixture, brand CSS and HTML entry are unchanged.

The candidate runtime is `.artifacts/borrowed-refinement-253/candidate/docs/`; the exact baseline runtime is `.artifacts/borrowed-refinement-253/baseline/docs/`. Dependencies are shared from the existing repository. All worker browsers and HTTP servers have stopped; only ports 25150, 25151 and 25152 were used. Final resource observations are in `cleanup.json`.

## Confirmed cause and repair

Before the change, `lend` copied only the initial person's name and note into history. `loan-edit` changed the active loan object. `return` cleared that object after recording the return inspection. The only full copy of the corrected loan lived in the single-step Undo snapshot. An ordinary later tool edit replaced that snapshot.

The native reproduction created T09, lent it to 蔡宛儒, corrected its location, due date and note, returned it, then moved its tool home to B-10. The second complete export had no 0922-415-806, no 2026-12-28, and no added Monday-return arrangement.

The candidate uses ordinary loan records and event snapshots:

- A new loan receives one `loan.id`. The original lend event keeps its full `loan` object.
- A correction keeps the same ID and start date, appends the corrected `loan`, and retains `previousLoan`.
- Return records the full final `loan`, return `location`, and inspection `note` before clearing the active assignment.
- An older active loan without an ID receives its identity on its first correction or return. Existing history stays intact.
- Lending from the queue carries the selected full reservation into the loan record before advancing the queue.
- The existing storage key and native `borrow-room/1` format remain in place. The service-worker cache name is updated for the changed assets.

The existing history disclosure now shows the full loan dates, contact, location and note, with a separate return inspection. The latest event is open; older events and the previous corrected values can be expanded. Each event remains connected to its original loan.

## Native comparison and evidence

`native-comparison.json` contains the original/fixed T09 records, complete decisive values, original and corrected loan snapshots, and evidence paths.

| Field | First loan | Corrected / returned loan |
|---|---|---|
| Person | 蔡宛儒 | 蔡宛儒 |
| Contact in original250 replay | C棟 7樓 · 0922-415-806 | C棟 7樓 · 0922-415-806 |
| Tool location | C棟一樓交誼廳攝影桌 | C棟一樓交誼廳器材櫃 |
| Due date | 2026-12-27 | 2026-12-28 |
| Started, as recorded by the native lend action | 2026-12-08 | 2026-12-08 |
| Borrowing note | Original two paragraphs | Original two paragraphs plus the Monday-return arrangement |
| Return inspection | — | Complete original250 inspection, separate from the borrowing note |
| Return location | — | 工具間 B-09 |

The initial record, correction, return and later native exports retain the same loan ID within the fixed replay. Separate before/after runs create their own record IDs.

A second native path imported the original250 pre-return export from the old product, changed contact to `C棟 7樓 · 0922-415-809（更新手機）`, appended another complete note, returned the loan and edited the tool. The original contact remains in `previousLoan`; the corrected contact remains in the returned loan. That exact completed record then passed a further cold browser/server restart, offline export, native restore and next edit.

Key native outputs:

- First loss: `before/downloads/borrow-final-export.json` and `before/downloads/borrow-after-next-edit.json`.
- Fixed equivalent: `after/downloads/borrow-final-export.json` and `after/downloads/borrow-after-next-edit.json`.
- Full lifecycle with two drafts: `continuity/downloads/01-with-drafts.json` through `05-restored-next-edit.json`.
- Queued handoff and Undo: `continuity/downloads/06-queue-handoff.json`, `07-queue-handoff-undone.json`, and `07b-undo-resumed.json`.
- Old-format active loan: `continuity/downloads/08-legacy-imported.json` through `10-legacy-after-return-next-edit.json`.
- Corrected contact lifecycle: `contact-continuity/downloads/11-corrected-contact-input.json` through `15-corrected-contact-next-edit.json`.

All paths above are relative to `evidence/v08/borrowed-refinement-253/`. Product writes used visible native forms, buttons, file selection and downloads. Test state was not injected into product storage.

## Concrete UI costs and measured change

Cold250 gave the existing ledger the strongest first-glance result and praised its density. The candidate preserves that ledger, state colors, quick actions and desktop/mobile information grouping. The repair addresses the history lookup and long-detail costs observed while reproducing the loss.

1. Completed loan facts are available inside the existing history disclosure. The old initial note is preserved as the original event; the current return event contains the corrected full agreement.
2. An empty queue no longer consumes a heading plus a repeated “尚無預約” block. “新增預約” remains in the existing action group.
3. Mobile detail content scrolls inside its existing dialog while the identity and return control remain visible.
4. Title segments stay together at the existing “ · ” separator, avoiding a one-character orphan in the 320px title. Queue headings use the same type size in mobile detail as in desktop detail.

Original, unedited before/after captures are in `matched-before/captures/` and `matched-after/captures/`, using 1440×960, 390×844 and 320×568. Both profiles import the respective complete final exports from the same original250 task. The final candidate capture includes the title refinement.

| Observed cost | Before | Candidate |
|---|---:|---:|
| Content before history at 1440px | 512.59px | 446.52px |
| Content before history at 390px | 554.72px | 443.52px |
| Content before history at 320px | 576.63px | 465.42px |
| Return control after reading to history end, 390px | Outside visible viewport | Visible and unobscured |
| Return control after reading to history end, 320px | Outside visible viewport | Visible and unobscured |
| Document horizontal overflow at all three widths | 0px | 0px |

The empty-state refinement removes 66.08px before the desktop history and 111.20px on both phone widths. The local content-offset calculation is `history.top − detailBody.top + detailBody.scrollTop`, so centered dialog placement does not affect this comparison. Close-control visibility combines its viewport bounds with a center-point occlusion check. Complete raw geometry and the method are in `measurements.json`.

Useful paired originals:

- `matched-overview-1440.jpg`, `matched-overview-390.jpg`, `matched-overview-320.jpg`
- `matched-detail-top-1440.jpg`, `matched-detail-top-390.jpg`, `matched-detail-top-320.jpg`
- `matched-history-1440.jpg`, `matched-history-390.jpg`, `matched-history-320.jpg`
- `matched-history-end-390.jpg`, `matched-history-end-320.jpg`

No new visual score was assigned. Cold250 stays sealed.

## Verification completed

The before and candidate runs each completed all 14 original250 borrower scripts in their original order. The before export reproduces the three missing values; the candidate export retains all three.

The main continuity run completed 41 concrete checks. It compared every tool, the complete ordered T01 queue, both independently authored drafts, original/corrected loan facts, and subsequent edits across actual persistence boundaries. The five additional corrected-contact native exports completed 10 further checks across the same cold/offline/restore/next-edit boundaries.

Both changed JavaScript files passed `node --check`. The original and candidate 390px history dialogs each returned zero axe violations; the restored candidate ledger also returned zero. Native keyboard paths are recorded in the matched runs. Final desktop and phone originals were visually inspected.

`validation.json` links the actual outputs and process IDs. Root can run the repository-wide publication gate after integrating the three canonical files.

## Original failures retained

The first product failure is retained as the original native export and `before/native-audit.json`.

Four authoring/runner failures are also recorded in `evidence/v08/borrowed-refinement-253/failures.json`:

- An initial exact-text edit assertion stopped before writing; the source anchor was corrected.
- The first matched capture selected all nested history summaries. It was changed to the direct outer summary after the 14 native task steps had already completed.
- The first capture-only restart omitted navigation from `about:blank`. It resumed with explicit navigation.
- The first Undo assertion incorrectly expected only the two earlier drafts. The product correctly restored the submitted handoff draft too. The continuation verified the two original drafts and the returned handoff form from the existing native state.

The failed screenshots, first-run JSON and native downloads remain. Completed product writes were not replayed to repair these runner issues.

## Skill conclusion

No canonical Skill file was changed. The existing interaction guidance already calls for retaining historical relationships through return and later edits, preserving identity through correction, and checking complete native records after transfer. This case supplies a concrete failing-and-fixed regression for that existing principle; an additional general rule is unnecessary.
