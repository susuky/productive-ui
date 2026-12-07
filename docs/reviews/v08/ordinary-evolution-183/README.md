# Ordinary evolution 183 — Stillwork52 and Bookshop15

## Result

Stillwork52 and Bookshop15 are implemented and frozen. The complete ordinary-cold-180 text corpus, its secondary records and relationships, and all three original PNGs passed native entry, whole-field Undo/Redo, one Save followed by reload, native export/import/reexport, and a genuine offline cold continuation.

Bookshop14's abrupt pending-draft loss was reproduced with the original unhandled-download failure sequence. Under the same sequence, Bookshop15 restored the complete 7,592-character pending description. Every exported workspace field survived that final abrupt run; only the export timestamp changed.

The final complete media workload is the **qualified** run. An earlier media-entry run had an empty pending-cart name. That run is retained. The qualified run was entered again from a blank browser with an actual field click and an immediate full-value assertion after each native text entry. Its pending cart matches every original180 field, including “Hana Vale / 韓娜”.

### Deliverables

- Product source: docs/studies/stillwork/refinement-52/demo and docs/studies/plain-brief-bookshop/refinement-15.
- Exact changed-file patch: changes.patch.
- Full preimages and postimages: evidence/v08/ordinary-evolution-183/source-before and source-after.
- File/path/byte manifest: evidence/v08/ordinary-evolution-183/source-manifest.json.
- Final native corpus and exports: evidence/v08/ordinary-evolution-183/qualified.
- Exact abrupt before/after proof: evidence/v08/ordinary-evolution-183/final-abrupt.
- Replay instructions: replay.md; runnable worker and phase scripts are alongside this report.
- Actual image inspection: screen-view-ledger.md and screen-view-ledger-final.md.

Eight files differ from the frozen51/14 baselines: each product's application JavaScript, evolution CSS, HTML asset reference, and service worker cache version. The remaining small demo files were carried forward unchanged. No commit, publication, canonical/gallery change or score was made.

## Why the pending draft was lost

The original180 failure was more specific than closing a window. Its download helper created a pending download promise, then awaited a click on a hidden MANRI17 control. The click timed out; the download promise rejected without a handler; Node emitted an unhandled rejection. The entire owned harness/browser process group then ended abruptly.

The first reproduction used the later corrected download helper and a manual process-group kill. Bookshop14 retained its pending draft in that attempt. This failed reproduction is preserved in baseline-exact. Reconstructing the original unhandled helper from the complete raw180 stack reproduced the loss: the immediate cold native export had bookDraft:null, and the editor opened the saved 7,388-character description instead of the 7,592-character pending version. The original command sequence, full text, original error stack, shutdown record, cold export and screenshot remain in baseline-unhandled.

The existing implementation treated return from localStorage.setItem as the persistence boundary. Chromium batches local storage writes, so this did not establish that the pending snapshot had reached persistent storage when the whole browser process group disappeared. Chromium's implementation documents a five-second default commit delay and a commit rate limit. The observed reproduction, rather than a general preference for another store, motivated the change.

Primary references consulted:

- Chromium local storage implementation: https://chromium.googlesource.com/chromium/src/+/refs/heads/main/components/services/storage/dom_storage/local_storage_impl.cc
- IndexedDB durability semantics: https://www.w3.org/TR/IndexedDB/#enumdef-idbtransactiondurability

### Small persistence change

Bookshop15 keeps the existing workspace object and transfer format. It stores that object as a single record in a browser IndexedDB object store. On first use, it reads the existing localStorage workspace and commits it once; subsequent launches read the committed record.

Writes are serialized. Each write captures its full snapshot when requested and resolves only on completion of a strict-durability read/write transaction. Explicit Save waits for that completion before showing success. Pending-draft labels also wait for completion, and an older completion cannot replace the status of a newer queued draft. Export awaits the write queue before building the existing native JSON export.

The input remains in the native browser undo stream. Saving labels change attributes on their existing node and are rendered by CSS, avoiding DOM text replacement during typing. No replacement undo history was introduced in Bookshop. Stillwork's existing history now carries attachment state together with the document.

The final exact replay began with every owned port closed and no owned Chromium alive. It then ran the original full command corpus and unhandled failure. The terminated process group was 3288470. The wrapper recorded driver exit -9 and all owned ports closed. A new Chromium began at about:blank, was set offline before navigation, and exported the workspace before opening any editor. The complete pre/post JSON comparison differs only at $.exportedAt. The pending description is exactly 7,592 characters.

candidate1-abrupt is retained as preliminary evidence. Another owned native test was running during that early candidate replay; final-abrupt supplies the complete all-owned-off sequence.

## Original document images and book covers

Stillwork's existing authoring toolbar now has one Attach image button. It uses the native file chooser, supports multiple originals in selection order, and shows the actual images with original-file download links and individual remove controls. The toolbar follows the existing compact Document actions menu on small screens.

Each attachment contains its own ID, original name, MIME type, byte size, lastModified timestamp, intrinsic dimensions and original data URL. No resizing or re-encoding occurs. Saved and pending document snapshots retain their separate attachment arrays. The final workload saves orange-tide and rain-shutter with the main document, then adds wall-return as a pending third attachment.

Bookshop's existing cover field now includes the actual cover preview and native upload/replace control. The preset cover selector remains. Selecting a preset retains the uploaded original so it can be selected again. The original filename downloads the original file. An explicit remove control removes the custom cover. The new controls occupy the existing cover field; they do not create a secondary full-width toolbar.

Book cover originals travel with their catalog records, pending book drafts and reservation-item snapshots. In the full workload, the three new books use the three original images. The main book's saved cover is orange-tide, while its pending edit uses wall-return. The saved reservation retains the cover originals associated with its two books.

| Original | Exact byte size | Dimensions | Original lastModified |
| --- | ---: | --- | ---: |
| orange-tide-180.png | 6,849 | 900 × 640 | 1796637272816 |
| rain-shutter-180.png | 22,773 | 640 × 900 | 1796637272871 |
| wall-return-180.png | 5,792 | 1000 × 560 | 1796637272902 |

The complete qualified pending workspace contains five Stillwork media occurrences and six Bookshop occurrences, reflecting saved, pending and reservation snapshots. Every occurrence was decoded and compared directly with the original bytes. Names, MIME types, byte sizes, lastModified values and dimensions all match. Full JSON comparisons preserve IDs and array order. Separate native original-file downloads were also compared byte for byte.

## Full corpus and native editing results

The complete original180 manuscripts were used, including punctuation, Chinese text, paragraphs and end markers. No shortened substitute text was used for restoration or data comparison.

| State | Stillwork main document | Bookshop main description |
| --- | ---: | ---: |
| Original saved text | 7,751 characters | 7,388 characters |
| Pending continuation | 7,955 characters | 7,592 characters |
| Offline continuation saved | 8,128 characters | 7,758 characters |

The full corpus includes three Stillwork documents, their saved/pending distinction, the conversation link, saved reply and pending reply; all original catalog books plus the three authored books; the saved reservation, pending cart, pending book draft, IDs, counters, price/status/category fields, ordering and long notes.

The qualified run compares all keys and values against the original180 native exports. Stillwork differs only in requested attachment fields and natural activity IDs/timestamps/export timestamp. Bookshop differs only in requested cover/coverMedia fields and natural reservation/export timestamps. The pending cart is exactly equal to the original180 pending cart.

Whole-field editing used native Control+A, text insertion, Control+Z and Control+Shift+Z. Both saved and pending long texts restored exactly on the first Undo, redid the replacement exactly, and returned to the original on the next Undo. A separate 80 ms-per-character run passed on the final product source. The first actual Save was followed by observed product success and reload; no second Save was used to repair a failure.

The first Stillwork harness attempt waited for a transient toast after a successful Save. The retained screenshot already shows Saved. That run continued with reload without clicking Save again. The final qualified run waits for the actual disabled Saved control, so the replay has an explicit persistence signal.

## Genuine cold offline continuation

The final qualified sequence was:

1. Native export of the complete saved/pending/media state.
2. Close every owned browser context and server.
3. Verify ports24386–24389 closed, owned Chromium inventory empty, shared19544/PID3307356 unchanged, and df -P / at76%.
4. Start a new Chromium at about:blank and set offline before either product's first navigation.
5. Navigate through each product's installed service worker and immediately export the complete restored state.
6. Compare every field, order and media byte with the pre-shutdown native export.
7. Edit the restored pending manuscript while offline, click Save once, observe success, reload and read the entire saved text.
8. Export offline, close the browser, restart the owned server and import into a genuinely blank profile.
9. Reexport and compare the entire workspace again.

Both products pass. Across unchanged-state export/import/cold comparisons, the only JSON difference is $.exportedAt. Raw export bytes therefore differ; the report preserves that natural timestamp delta explicitly. After offline Save, the pending main edit becomes the saved main record and includes the exact offline suffix. All unrelated saved/pending records and original images remain.

Final qualified native export sizes are 60,553 bytes for Stillwork and 103,564 bytes for Bookshop. The complete pending snapshots before Save are 108,462 and 120,935 bytes respectively. The smaller saved exports reflect the main pending snapshot being committed, while other pending work remains.

## Art direction and keyboard interaction

The existing Stillwork cream manuscript, serif heading and dark navigation are retained. Original images belong to the document itself, with aspect ratios preserved and source order visible. The existing toolbar gains one compact control.

Bookshop's long title now wraps naturally in its existing serif face. The original book identity, preset art and fields remain. The description has a useful reading height. The actual cover is visible during authoring, so the selected preset or uploaded original is directly inspectable.

A sticky-footer candidate exposed a real keyboard defect: the lower part of a focused textarea sat behind Save. Those screenshots and source snapshots are preserved. The final layout scrolls the existing form body between the existing heading and footer. Native focus brings the complete active field into that body. At320px with actual doubled text, the selected-note field spans y174.953125–534.953125 while the footer begins at551; no part of the focused field is covered.

Normal and computed2× frames were captured at1440×1000,390×844 and320×640. The root stays16px and zoom stays1. Each selected computed font and each finite line height is doubled from its own computed value. Document scroll width equals viewport width in every final grid frame. The actual pixels were inspected, including the full final six-frame grid for each product.

Native Tab traverses title, author, category, price, status, description, note, cover preset, replace/remove controls, original filename, Cancel and Save. At320/2×, the document actions menu's own visible text was enlarged before the final menu screenshot; native Enter opens Attach image, and cancelling leaves all three images intact.

## Preserved failures and verification

The evidence retains the failed baseline reproduction, the successful baseline-loss reproduction, the preliminary candidate replay, all native exceptions and raw command output, the initial transient-toast wait, the first blank pending-name corpus, the stale-cache visual attempt, the sticky-footer overlap, the intermediate focus-scroll failure and the closed-menu file-chooser timeout. They are distinguished from the accepted final frames and qualified run.

Final JavaScript syntax checks pass for both applications and both service workers. The first full-repository check observed a concurrent missing README target while the parent was writing integration184. Its exact failure is retained. The parent then supplied the same maintained repository check's completed exit0 log at2026-12-07T10:56:01Z:

evidence/v08/release-checks/integration-184/integration184-content/maintained-check-process.log

The paired maintained-check-result.json records completion. No check was weakened.

The immutable51/14/180 sources and evidence remain. All writes are confined to the new52/15 product paths and183 documentation/evidence/artifacts. The shared server, other builders' work, actual Atlas/Kanso and publication state remain under their owners. Finished owned profiles are removed only after their native exports, raw results and screenshots have been retained.
