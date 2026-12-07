# Ordinary evolution 170 — builder handoff

**Status: source frozen for independent review.** Stillwork50, Book13 and MANRI16 are ready. The sealed 162 scores remain **91 / 94 / 93**, with their original rubric, category floors, gates and failures unchanged. This document records implementation and measured behavior; it assigns no new score.

Workspace: `/home/nvidia/ping/productive-ui`. WebCodex task: `0e1944c0ddbd4afc9fc6bb888ca0a1f4`.

## Frozen source and exact baseline

| Product | Source actually reviewed in 162 | New frozen version |
|---|---|---|
| Stillwork49 → 50 | `docs/demo/` | `docs/studies/stillwork/refinement-50/demo/` |
| Book12 → 13 | `docs/studies/plain-brief-bookshop/refinement-12/` | `docs/studies/plain-brief-bookshop/refinement-13/` |
| MANRI15 → 16 | `docs/studies/plain-brief-photography/` | `docs/studies/plain-brief-photography/refinement-16/` |

Stillwork and MANRI were derived from the current canonical sources used in 162. Existing canonical metadata, owner configuration and credits were preserved. The full metadata/config/credits comparison is in `evidence/v08/ordinary-evolution-170/logs/metadata-config-credits-preservation.json`.

[Manifest](manifest.json) lists all 21 frozen source files and shared dependencies. [Patch](changes.patch) contains the complete before/after delta. Complete source snapshots are retained in `evidence/v08/ordinary-evolution-170/source-before/` and `source-after/`. Freeze time is recorded in the manifest.

The builder changed only these new refinements, this review directory, its evidence directory and its artifact directory. Canonical apps, Productive UI skill, gallery, README, Git and actual Atlas/Kanso files/services were left for the root task.

## All 18 original deductions and implemented responses

The point values below are the original 162 deductions. They describe the reasons for the work, not reclaimed points.

### Stillwork: 9 original points

| Original deduction | Implementation | Before/after or native evidence |
|---|---|---|
| First-view composition, 2.5 visual | Let the conversation form occupy the available desktop work surface; the writing area carries the composition. | At 1440×960, message area 720×192 → 1040×567.625px. |
| Truncated long document titles and repeating excerpts, 2 daily | Full titles wrap in the list; excerpts skip a leading line that repeats the document title. | Populated desktop lists and full native exports retain every title and body. |
| Competing New document beside Save, 1 daily | Remove that duplicate entry and its handler from the conversation form; Documents retains its existing entry. | Initial-screen native controls and screenshots. |
| Extra initial action row, 1 responsive | Keep Save with its heading and reduce the form's vertical overhead. | At 390×480, message y=337.78125 → 250.1875. |
| Tall complete title before body, 1.5 responsive | Keep the native title textarea, with bounded height and internal scrolling. | At 390×480 true 2x, title 332.578125 → 144px; body y=441.578125 → 247. Native Ctrl+End reaches the complete 142-character selected title. |
| Toast covering document text, 1 craft | Remove the redundant completed-save toast; place actionable feedback in the editor flow. | Actionable unlink feedback overlap 21,898.59375 → 0px² at 390×480 true 2x and 28,416 → 0px² at 320×568 true 2x. Native Undo restores the entire original workspace. |

The title and body retain native editing and selection. There is no substituted editor or DOM repair. The native first Save/reload comparison covers the complete workspace, including links, activity/history, conversation replies, ordering and unfinished drafts.

### Book: 6 original points

| Original deduction | Implementation | Before/after or native evidence |
|---|---|---|
| Quiet metadata and fine reserve links, 1 visual | Strengthen metadata contrast and give Reserve a clear outlined surface. | First-view screenshots and actual reserve action at 320px true 2x. |
| Two-level book-management entry, 1 daily | The existing management navigation opens the catalog directly. Transfer remains in the existing manager heading beside Add and Close. | One native click reaches management; `book-direct-management.json`. |
| Search label narrower than actual behavior, 0.5 daily | Use the existing broad search with the concise label 搜尋書籍. | Cartographer returns six authored books, Anwen Shore one; empty and reset behavior preserved. |
| Single-line recommendation editor, 1 daily | Use a native six-row textarea labelled 選書理由. | Complete 1,065-character note passes native editing at normal size and fresh 320px true 2x, then first Save and full reload comparison. |
| Long title reading cost, 1.5 responsive | Reduce narrow-screen title scale, retain whole-word wrapping, and put author/category/price immediately after the full title. | At 320×568 true 2x, title 811.28125 → 388.828125px; identity y=847.28125 → 422.828125. Actual font is 32px and finite line-height 43.2px. The complete title and Cartographer's possessive remain intact. |
| Separate category/search strips, 1 responsive | Keep the category select and search together in one mobile toolbar. | At 390×480, first-cover y=239 → 205 in the controlled replay. The 162 narrative's approximately 223px is a separate earlier observation. |

The intermediate CSS still inherited a column direction and was corrected before freeze. Its `after-*` screenshot remains; `after-v2-*` is the controlling final candidate set. No duplicate secondary row was added. Existing modal Escape returns to the cover opener when it remains mounted; after Add rerenders the shelf, it returns to the existing cart button. Both outcomes were observed after the app's focus frame.

### MANRI: 7 original points

| Original deduction | Implementation | Before/after or native evidence |
|---|---|---|
| Mobile hero before gallery, 0.5 visual | Tighten mobile hero crop and spacing while retaining the original photos and identity. | With the same full native inquiry at 390×844, gallery y=918.515625 → 830.6875; hero height 471.546875 → 411.71875. |
| Indistinguishable archive names, 1.5 daily | Add readable name/purpose/date components to native download filenames. | All three original archives remain distinct; all nine original JSON/TXT/EML contents are byte-identical. Only filename labels change. |
| Saved state inside transfer disclosure, 1 daily | Successful explicit and quiet saves update the existing save button to 已存; its title carries saved time. | Native first Save, reload and autosave observation; no extra status row. |
| Single-line long purpose, 1 responsive | Use a native two-row textarea, retaining the existing purpose maximum. | Complete 116-character purpose passes native edit sequences at normal size and true 2x. At 390×480 true 2x, surface 76.40625 → 256px. |
| Huge notes surface before contact, 1 responsive | Bound the native notes textarea to min(28rem, 60dvh), retaining internal scrolling and resize. | With the final 3,010-character native notes at 390×480 true 2x, notes height 8,944.625 → 288px; contact-name y=10,490.203125 → 2,013.171875. The original 162 6,605px observation used its earlier complete notes state. |
| Hidden 100-character name cutoff, 2 craft | Remove the name maxlength. | The exact original 114-character failing input and its 134-character replacement pass all eight native checks at normal size and 320px true 2x. |

The exact retained 114-character specimen is:

> FIELD TEST — Harbor Light 2026: café, shoreline, 繁體中文, quotation “open the room”, and the complete final sentence.

The original failed 162 sequence remains at `evidence/v08/ordinary-cold-162/logs/edit-manri-name.json`. Its original expected and actual strings are also linked from the new expected replay record.

## Controlled matrix and complete native comparisons

[Benchmark](benchmark.json) records the complete measurements and evidence paths. The controlling matrix consists of **40 state/viewport cases**: 20 before and 20 final after-v2. Each product is exercised at 1440×960, 390×844, 320×568 and 390×480, with ordinary and true doubled text observations for the relevant work states. Stillwork includes document and list states; Book includes shelf and detail states; MANRI includes the inquiry.

The head-only temporary stylesheet doubles each captured font and finite line-height. Root remains 16px and zoom remains 1. All **6,930 baseline nodes** were accounted for: **0 missing nodes, 0 font/line-height mismatches, 0 horizontal-overflow cases**. Complete per-node records are retained. No application-owned DOM or MutationObserver was used to enforce the result.

Full 162 server-off-final native JSON files were imported through each visible native UI. The workload retains five saved Stillwork documents, the unfinished sixth, all conversations/replies/drafts and the document link; all 14 Book records, three reservations, unfinished cart, record and book drafts; and all three complete MANRI archives with six references. No content fixture was shortened.

Native editing records contain the actual clicked active editor, entire inserted string, first Undo, Redo, selected replacement, selection Undo/Redo and abandoned-redo branch. The completed full-data target sequences total **11 sequences / 88 of 88 passing checks**.

All retained editing records total **13 sequences / 104 checks: 99 passed and 5 failed**. The five failed checks belong to the preliminary consecutive Book note probe after clearing the same native textarea with fill(''); its first Undo restored the prior 96-character branch. The failed full expected/actual record remains at `logs/edit-book-note-320-2x.json`. The follow-up reopened the native editor with the complete 1,065-character fixture and passed 8/8 at each text size, without a product-source change between those native probes. These failure records are never replaced by the successful follow-up.

Additional raw failures are retained: the first native script tried Transfer while the narrow editor navigation was hidden; the corrected replay first returns to Notes. The first focus probe asserted the former cover after adding an item rerendered the shelf; the next probe had a Playwright argument-call error; the final observation waits for the app's actual focus frame and verifies both native return targets. All v1/v2/v3 raw outputs and protocol chronology remain.

Complete first-Save/reload and fresh-profile native import comparisons pass. Stillwork and Book comparisons exclude only the export envelope's newly generated exportedAt field and compare the entire native data object. MANRI native formats compare complete bytes, including restored timestamps.

Book's 14 complete rendered cover HTML/SVG strings match. All three receipts match their original 2,292 / 1,763 / 1,625 bytes after candidate use and fresh import. The unfinished 1,907-character cart note and 1,644-character record draft remain preserved.

MANRI's actual EML files were decoded with Python's email parser. Every attachment is application/json, named manri-inquiry.json, and matches the complete native JSON bytes; each plain-text MIME body matches TXT bytes. Each original attachment was imported through the visible UI in a fresh profile. The 114-character-name result retains all other fields and references; its JSON/TXT/EML are 3,880 / 5,058 / 12,858 bytes and reproduce exactly after Save/reload and fresh attachment import.

All six original photos match full bytes before and after fresh import: tainan-alley 459,237; family-breakfast 129,792; brand-hands 119,169; brand-studio 98,248; family-kitchen 200,776; portrait-smile 160,233. All visible reference images load successfully.

There are no schema, storage-key, save/import transaction, native body, receipt-body or MIME-body changes. The original full cold-server-off chain remains in 162; this layout/native-input refinement repeats complete native output and fresh UI restoration without another full server-off chain. Frozen service-worker asset installation is separately observed in `frozen-service-worker-assets.json`.

## Representative screenshots actually inspected

All new filenames below are under `evidence/v08/ordinary-evolution-170/screens/`; original files are under `evidence/v08/ordinary-cold-162/screens/`.

| Issue | Original image inspected | New image inspected |
|---|---|---|
| Desktop initial composition | 162 `stillwork-first-1440x960.jpg` | `after-stillwork-first-1440x960.jpg` |
| Short initial composition | 162 `stillwork-first-390x480.jpg` | `after-stillwork-first-390x480.jpg` |
| Populated list recognition | 162 `stillwork-populated-1440x960.jpg` | `after-stillwork-list-1440x960.jpg` |
| Short doubled document context | 162 `stillwork-working-390x480-2x.jpg` | Full final geometry and matrix images retained; inspected alongside the actionable-feedback pair below. |
| Actionable feedback overlap | `before-unlink-feedback-390x480-2x.jpg` | `after-unlink-feedback-390x480-2x.jpg` |
| Long Book title | 162 `book-long-detail-320x568-2x.jpg` | `after-book-detail-320x568-2x.jpg` and final `after-v2-book-detail-320x568-2x.jpg` |
| Book mobile toolbar | Intermediate `after-book-first-390x480.jpg` | Final `after-v2-book-first-390x480.jpg` |
| MANRI full notes surface | 162 `manri-working-390x480-2x.jpg` | `after-manri-inquiry-390x480-2x-focused-notes.jpg` |

The original and candidate screenshots in a row can represent different final saved workload stages when explicitly marked 162. Controlled same-data before/after images and numeric records are the new `before-*` and `after-v2-*` sets in the benchmark. The native fixture used by each controlled run is the full final162 file, not a cosmetic empty fixture.

## Integration and replay

Root should review and integrate the frozen versions. [Evidence and replay](evidence-and-replay.md) gives exact entry points and reproduction commands.

When promoting Stillwork back to canonical `docs/demo`, keep its canonical shared-font relative path; the frozen deep path's `../../../../assets/fonts/` must be adapted to `../assets/fonts/`. When promoting MANRI back to its canonical directory, adapt the frozen version's `../assets/` and `../style.css` paths back to canonical local paths. Preserve current canonical metadata/config/credits during promotion. Book13 continues to share the existing refinement-3 catalog, styles, cover code and font.

Changed JavaScript syntax checks and `scripts/check.py` passed. The repository check reports the retained 453 broken links in frozen submissions/captured responses, as before; its exact output is retained.

## Cleanup and retained artifacts

`evidence/v08/ordinary-evolution-170/logs/cleanup-final.json` records completion:

- Owner server 24364 stopped; owner ports 24364–24367 are closed.
- Shared 19544 remains listening and PID 3307356 is alive.
- No owned Chrome process remains.
- Nine owned rebuildable profiles and their Python cache were removed.
- Root filesystem is 76% used, below the strict 80% limit.
- All 176 screenshots, 85 native files, full source snapshots, raw logs and failures remain.
- No repo/dependency tree was copied and no new hash/checksum/fingerprint mechanism was added.

The source freeze remains unchanged after this handoff. Independent review and canonical integration belong to the root task.
