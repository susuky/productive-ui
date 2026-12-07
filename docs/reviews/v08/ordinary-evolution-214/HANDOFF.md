# Ordinary evolution 214 — final builder handoff

## Delivered state

The five-product candidate is complete and frozen in `.artifacts/ordinary-evolution-214/after`. It contains **20 changed source files**, a complete unified patch, full changed-file copies, **44 exact original-file download comparisons**, and **213 screenshots**. All nine changed JavaScript/service-worker files passed `node --check`.

The managed driver completed with **exit code 0** and was drained through cursor **271976**, with no remaining output. All owned Chrome processes, Playwright, and private servers are closed. Ports 24570–24573 refuse connections; nine inactive owned browser profiles were removed. Disk usage at closure was **65.13%**. See [resource closure](../../../../evidence/v08/ordinary-evolution-214/resource-closure.json) and [final driver exit](../../../../evidence/v08/ordinary-evolution-214/managed-driver-exit.json).

This is the builder's integration handoff. The [independent 211 seal](../ordinary-cold-211/phase1-sealed.md) remains unchanged. The next independent operating review evaluates this frozen candidate.

## Integration artifacts

| Artifact | Location |
| --- | --- |
| Unified source patch | [source.patch](source.patch) |
| Complete path, byte-size, and baseline manifest | [source-manifest.json](source-manifest.json) |
| Complete changed files, with canonical directory structure | `docs/reviews/v08/ordinary-evolution-214/source/` |
| Full runnable selected tree | `.artifacts/ordinary-evolution-214/after/` |
| Frozen starting tree | `.artifacts/ordinary-evolution-214/before/` |
| Implemented second compositions | `.artifacts/ordinary-evolution-214/alternative-b/` |
| Design and reference decisions | [DESIGN-DECISIONS.md](DESIGN-DECISIONS.md) |
| Structured validation results | [validation-summary.json](validation-summary.json) |
| Syntax results | [source-syntax.json](source-syntax.json) |
| All screenshots | [screenshot-index.json](../../../../evidence/v08/ordinary-evolution-214/screenshot-index.json) |
| Original native inputs | [input-manifest.json](../../../../evidence/v08/ordinary-evolution-214/native/input-manifest.json) |
| Final portable Bookshop distribution | [bookshop-214-offline.zip](../../../../evidence/v08/ordinary-evolution-214/portable/bookshop-214-offline.zip) |
| Portable original-entry manifest | [manifest.json](../../../../evidence/v08/ordinary-evolution-214/portable/manifest.json) |
| Full raw operation log | [events.jsonl](../../../../evidence/v08/ordinary-evolution-214/events.jsonl) |

The patch is based on **ec23cf7b4126dff07c93cacd9d7167ef501e0c45**: Stillwork 54, Bookshop 17, MANRI 21, Morrow Press 4, and Frame 207/refinement 2. This builder made no canonical, Git, Skill, Atlas, or Kanso edits. Binary assets and original archives in the thin runtime trees remain linked to the frozen input; the source snapshot contains every changed product file.

### Changed source mapping

| Product | Canonical directory | Changed files |
| --- | --- | --- |
| Stillwork | `docs/demo/` | `demo.js`, `evolution.css`, `index.html`, new `refinement-214.css`, `sw.js` |
| Bookshop | `docs/studies/plain-brief-bookshop/refinement-17/` | `app.js`, `evolution.css`, `index.html`, `sw.js` |
| MANRI | `docs/studies/plain-brief-photography/` | `app.js`, `index.html`, new `studio.css`, `sw.js` |
| Morrow Press | `docs/studies/morrow-press/refinement-4/` | `app.js`, `index.html`, `styles.css`, `sw.js` |
| Frame | `docs/studies/frame-studio/` | `index.html`, `style.css`, `sw.js` |

Final service-worker caches are Stillwork `stillwork-ordinary-214-v7`, Bookshop `bookshop-ordinary-214-v6`, MANRI `photography-ordinary-214-v8`, Morrow `morrow-ordinary-214-v5`, and Frame `frame-ordinary-214-v8`. The final Bookshop portable package contains the same application code and its own portable cache name.

## Product behavior

### Stillwork

The first conversation has a defined writing area, with sender fields beside subject/message on desktop. The actual first-conversation form was filled, saved, reloaded, and exported. Read/Edit is visible at the document heading. Reading uses the existing Markdown renderer with stronger section hierarchy.

Two full original attachments fit into a compact row at 320px. Each opens an original-image dialog with the complete filename, dimensions, type, byte size, fit/actual controls, download, and removal. Removing an attachment and Undo restored the complete original attachment objects and the correct saved-state indicator. The root font rule now allows actual 2× text enlargement.

### Bookshop

Catalogue management is an addressable `#books` route. Browser Back/Forward was operated after full restoration. Nine complete books are shown as two compact columns on desktop and a single readable list on mobile. Daily book detail and reservation detail both expose the full original cover directly.

Collection feedback and Undo use the existing queue context area. Modal validation appears inside the active form, with a separate management feedback element. After saving, focus returns to the matching book's edit control.

The final ZIP retains all **13 original entries**, including fonts, licensing, attribution, and catalogue assets. A new browser profile opened the extracted package through actual `file://`, imported the full native workspace, performed native Undo/Redo, saved and reloaded, returned focus to the correct book, and downloaded the original cover byte-for-byte.

### MANRI

The customer inquiry workflow remains intact. The existing footer owner/settings entrance opens a photographer workspace. It contains a genuine local follow-up queue: status, next date, notes, full original customer inquiry and references, saved history, persistent pending edits, search, and filters.

The matched comparison uses three complete native inquiries. The operating proof then imports a fourth legacy single-inquiry file, preserving the previous items, drafts, metadata, and ordering. Customer inquiry exports remain exactly equal to the original input throughout owner operations.

Saving an inquiry outside the current filter keeps the selected inquiry visible. Reloading a booked/closed selected inquiry preserves selection. An actual local-storage write failure retained the pending notes for export; retrying Save and reloading succeeded. Owner workspace restoration includes all four inquiries, histories, pending edits, original media, and selected item.

### Morrow Press

At compact widths, including the 720 CSS px viewport created by Chrome 200%, the same artwork element moves into the job heading. Quantity and due date lead the working area. All three quantity comparisons remain reachable; the third option was selected, saved, and reloaded.

The artwork dialog downloads the exact stored SVG source. Native phrase-Undo initially reproduced the 211 deduction: the first typed space stayed behind. Stable pending-marker nodes and attribute-based save-status updates removed the DOM mutation that split the browser's native edit transaction. Phrase, multiline, selection replacement, Undo/Redo branching, Save, and reload then passed.

### Frame

The resting title occupies exactly two line boxes and expands to the complete native value on focus. The original artwork uses a compact horizontal row on mobile. Width and height remain side by side.

The final pointer measurement exposed an empty photo-error element reserving a second grid row. Hiding that row while empty moved both dimension controls above the sticky Save bar. At 320px and actual Chrome 200%, each dimension field passed all **25/25 pointer samples**; an actual click near each input's bottom edge focused the expected field.

The final whole-browser restart also exposed an older cached index being returned by a global cache lookup. Frame's offline fallback now reads its current cache, and activation removes its own prior cache versions. The final v8 source was warmed, all browsers and servers were stopped, and its exact versioned stylesheet was observed after offline relaunch. Full native state, continued Save/Reload, and original download then passed.

## Complete original input

| Product | Original native file size | Complete fixture contents |
| --- | ---: | --- |
| Stillwork | 70,154 bytes | 2 notes, including full body text, original attachments, pending drafts, activity, and associated workspace fields |
| Bookshop | 57,329 bytes | 9 books, 2 reservations, full cover media, drafts, and workspace settings |
| MANRI customer | 33,649 bytes | Complete inquiry and 2 original client references |
| Morrow | 13,112 bytes | 5 jobs, 6 artwork entries, drafts, and selection |
| Frame | 89,594 bytes | 8 records, original artworks, metadata, drafts, and ordering |

The owner comparison uses a separate complete three-inquiry native backup. The operating continuity proof extends it to four inquiries through the native single-inquiry import. Inputs remain unmodified under `native/*-input.json`; operating edits and their resulting exports have separate filenames.

## Matched compositions and visual evidence

Every A/B composition was rendered using the same complete original native fixture and viewport. Chrome 200% is actual `chrome.tabs.setZoom(2)`: a 1440×900 surface yields **720×450 CSS pixels at DPR 2**. Phone captures use **320×740**. Desktop captures use **1440×900**.

| Product | Implemented composition A | Implemented composition B | Selected result |
| --- | --- | --- | --- |
| Stillwork | Vertical library and reading page; desktop contact/message sheet | Horizontal document strip, right outline, narrow first-message sheet | A |
| Bookshop | Compact two-column catalogue rows | Three larger cover-card columns | A |
| MANRI | Queue beside selected inquiry | Inquiry contact sheet above the detail | A |
| Morrow | Separate compact artwork band | Artwork integrated into compact job heading | B |
| Frame | Horizontal artwork and two-column dimensions | Side artwork beside a single-column form | A |

Representative rendered alternatives:

- Stillwork: [A first conversation](../../../../evidence/v08/ordinary-evolution-214/screens/candidate-a-stillwork-empty-corrected-desktop.jpg), [B first conversation](../../../../evidence/v08/ordinary-evolution-214/screens/candidate-b-stillwork-empty-corrected-desktop.jpg), [B document composition](../../../../evidence/v08/ordinary-evolution-214/screens/candidate-b-stillwork-corrected-desktop.jpg).
- Bookshop: [A desktop](../../../../evidence/v08/ordinary-evolution-214/screens/candidate-a-bookshop-composition-desktop.jpg), [B desktop](../../../../evidence/v08/ordinary-evolution-214/screens/candidate-b-bookshop-composition-desktop.jpg).
- MANRI: [A desktop](../../../../evidence/v08/ordinary-evolution-214/screens/candidate-a-photography-owner-corrected-desktop.jpg), [B desktop](../../../../evidence/v08/ordinary-evolution-214/screens/candidate-b-photography-owner-corrected-desktop.jpg).
- Morrow: [A at 200%](../../../../evidence/v08/ordinary-evolution-214/screens/candidate-a-morrow-composition-200.jpg), [B at 200%](../../../../evidence/v08/ordinary-evolution-214/screens/candidate-b-morrow-composition-200.jpg).
- Frame: [A at 320px](../../../../evidence/v08/ordinary-evolution-214/screens/candidate-a-frame-composition-320.jpg), [B at 320px](../../../../evidence/v08/ordinary-evolution-214/screens/candidate-b-frame-composition-320.jpg).

Final matched evidence:

| Product/state | Before | Final |
| --- | --- | --- |
| Stillwork, 320px | [before](../../../../evidence/v08/ordinary-evolution-214/screens/matched-before-stillwork-320.jpg) | [after](../../../../evidence/v08/ordinary-evolution-214/screens/final-after-stillwork-320.jpg) |
| Stillwork, first conversation | [before](../../../../evidence/v08/ordinary-evolution-214/screens/before-stillwork-empty-desktop.jpg) | [after](../../../../evidence/v08/ordinary-evolution-214/screens/selected-stillwork-empty-final-desktop.jpg) |
| Bookshop, desktop | [before](../../../../evidence/v08/ordinary-evolution-214/screens/matched-before-bookshop-desktop.jpg) | [after](../../../../evidence/v08/ordinary-evolution-214/screens/matched-after-bookshop-desktop.jpg) |
| MANRI owner, desktop | Owner queue introduced in this revision | [queue/detail](../../../../evidence/v08/ordinary-evolution-214/screens/final-photography-owner-desktop.jpg) |
| MANRI owner, 320px | Owner queue introduced in this revision | [detail](../../../../evidence/v08/ordinary-evolution-214/screens/final3-photography-owner-320.jpg), [queue](../../../../evidence/v08/ordinary-evolution-214/screens/final3-photography-queue-320.jpg) |
| Morrow, Chrome 200% | [before](../../../../evidence/v08/ordinary-evolution-214/screens/matched-before-morrow-200.jpg) | [after](../../../../evidence/v08/ordinary-evolution-214/screens/final-after-morrow-200.jpg) |
| Frame, Chrome 200% | [before](../../../../evidence/v08/ordinary-evolution-214/screens/matched-before-frame-200.jpg) | [final v8 layout](../../../../evidence/v08/ordinary-evolution-214/screens/final2-after-frame-200.jpg) |
| Frame, 320px | [before](../../../../evidence/v08/ordinary-evolution-214/screens/matched-before-frame-320.jpg) | [after](../../../../evidence/v08/ordinary-evolution-214/screens/final2-after-frame-320.jpg) |

Early failed compositions and superseded captures remain in the screenshot index. Original-viewer filenames without a stage prefix were recaptured during an earlier cold replay; the `restored-*`, `final-cold-*`, and `pointer-final-*` captures identify their final operating phases explicitly.

## Measured working-space changes

| Measurement, complete original input | Before | Final |
| --- | ---: | ---: |
| Stillwork two-attachment row, 320px | 176px high | 64px high; 112px returned to the document |
| Morrow quantity top, Chrome 200% | 392.90px | 209.34px |
| Morrow quantity width, Chrome 200% | 225.20px | 332.80px |
| Morrow quantity pointer samples, Chrome 200% | 5/25 reachable | 25/25 reachable |
| Morrow due date and production state, Chrome 200% | Outside the visible working surface | Both fully visible, each 25/25 reachable |
| Frame width/height, Chrome 200% | Outside the first-screen working surface | Top 326.22px; both fully visible, 25/25 reachable |
| Frame width/height top, 320px | 537.09px | 326.17px; 210.92px earlier |
| Frame resting mixed-language title, 320px | 112.84px high | 65.91px high; complete value expands on focus |

The final measurement files are [Stillwork before](../../../../evidence/v08/ordinary-evolution-214/benchmarks/before-stillwork-320.json) / [after](../../../../evidence/v08/ordinary-evolution-214/benchmarks/after-stillwork-final-320.json), [Morrow before](../../../../evidence/v08/ordinary-evolution-214/benchmarks/before-morrow-final-200-controls.json) / [after](../../../../evidence/v08/ordinary-evolution-214/benchmarks/after-morrow-final-200-controls.json), and [Frame before 200%](../../../../evidence/v08/ordinary-evolution-214/benchmarks/before-frame-final-200-controls.json) / [final 200%](../../../../evidence/v08/ordinary-evolution-214/benchmarks/after-frame-final2-200-controls.json) / [final 320px](../../../../evidence/v08/ordinary-evolution-214/benchmarks/after-frame-final2-320-controls.json).

The third Morrow quantity option measured 25/25 reachable at 200%; native selection of 136 copies persisted after Save/Reload. The input quantity was then restored through the native field. Early exploratory geometry reports include descendants of closed details; final per-control reports provide the pointer evidence used here.

## Native continuity proof

| Operating path | Stillwork | Bookshop | MANRI | Morrow | Frame |
| --- | --- | --- | --- | --- | --- |
| Native phrase, multiline, selection replacement Undo/Redo | Pass | Pass | Owner notes pass | Pass after observed fix | Pass |
| New edit after Undo discards the old redo branch | Pass | Pass | Pass | Pass | Pass |
| Save and reload | Pass | Pass | Customer + owner paths pass | Pass | Pass |
| Whole Chrome and server shutdown; offline relaunch | Pass | Pass, final v6 | Pass, final v8 | Pass, final v5 | Pass, final v8 additional replay |
| Independent empty-profile full native restore | Pass | Pass | Customer + four-inquiry owner backup pass | Pass | Pass |
| Native Undo/Redo, next Save, reload after restore | Pass | Pass | Owner Save + unchanged customer export pass | Pass | Pass |
| Next Save after whole-cold recovery | Pass | Pass | Pass | Pass | Pass |
| Original media downloaded exactly | Pass | Daily and reservation covers | Customer and owner originals | Exact raw SVG | Both authored originals; final cold download |

Full JSON comparisons include all values, object-key ordering, array ordering, drafts, media, and metadata. For Stillwork, Bookshop, and Frame, the sole whole-state restore/cold difference is the existing `exportedAt` timestamp. MANRI customer, MANRI owner, and Morrow comparisons are exact with no differences.

Evidence families:

- `native/*-independent-full-restore-full-differences.json`
- `native/photography-owner-independent-restore-full-differences.json`
- `native/independent-next-save-values.json`
- `native/*-final-cold-whole-browser-full-differences.json`
- `native/photography-owner-final-cold-full-differences.json`
- `native/final-cold-next-save-values.json`
- `native/frame-pointer-final-cold-full-differences.json`
- `native/frame-pointer-cold-next-save.json`
- [all 44 exact original downloads](../../../../evidence/v08/ordinary-evolution-214/native/original-download-results-final.json)

The final Frame matched check temporarily imported the complete original 211 fixture into an occupied proof profile. Reimporting the current workspace retained the existing original pending draft, adding one draft while every saved record remained exact. The raw difference is `frame-pointer-current-restored-full-differences.json`. That complete retained draft was verified against the original input, carried through the final offline relaunch, and explicitly saved. The separate empty-profile restoration remains the exact full-workspace restoration proof.

## Accessibility and enlarged-text results

The selected surfaces report **zero interface findings and zero axe violations** at desktop, 320px, and actual Chrome 200%. Both 2× text-enlargement modes were applied: root-inclusive and fixed-root. Each final application report records complete enlargement.

Final evidence families are `stillwork-final-*` plus `stillwork-final2-text2-root-*`; `bookshop-{desktop,320,200,text2-root,text2-fixed-root}` plus the final portable 320/200 files; `photography-*`, owner desktop/200/text modes, and owner/queue `final3-320`; `morrow-final-*`; and `frame-final2-*`.

The raw axe reports retain manual-review items. For example, MANRI's arrow-only Back control is an axe `color-contrast` incomplete item because its content is a non-text symbol; its accessible name, visible icon, focus, and native Back operation are present in the operating evidence.

## Retained failures and the resulting fixes

| Observed attempt | Resolution and retained evidence |
| --- | --- |
| Stillwork first desktop grid defeated by existing `!important` rules; first horizontal-strip prototype overlapped | Corrected structural selectors and rendered both alternatives again. Initial and `corrected` screenshots remain. |
| Morrow native Undo left the first space | Stable pending nodes/status updates; same native keyboard protocol passes in `keyboard-results-v2.json`. |
| Morrow enlarged desktop artwork clipped | Auto-height visible artwork container; final 2× reports and captures retained. |
| Stillwork root stayed at 16px during root-inclusive enlargement | Removed the root `!important`, versioned the actual stylesheet URL, and observed 32px with complete application. |
| Owner booked selection changed after reload | Restored a compatible filter; full owner before/after selection comparison is exact. |
| Owner 320px brand sublabel was 10px | Raised to 12px and versioned the stylesheet; final3 interface/axe violation counts are zero. |
| Book validation used duplicate feedback IDs and Save initially lost its return target | Distinct management feedback, active-modal validation, ordered route rendering, and direct focus restoration. Native malformed-title, focus, and Save/Reload evidence remains. Fixed-time early focus assertions remain as failed attempts; final proof waits for the completed native save state. |
| Frame dimensions had 20/25 reachable points at 200% | Removed the empty photo-error grid row. Final2 reports show 25/25 for both controls; bottom-edge native clicks pass. |
| Frame offline relaunch returned a stale index from an older cache | Current-cache fallback and product-owned old-cache cleanup; v8 whole-cold stylesheet observation, full native state comparison, next-save, and original download pass. The stale-index capture and pre-fix SW are retained. |
| Harness attempts: unavailable `psutil`, an open Book data dialog, a hidden Frame notes section, and an invalid diagnostic CSS selector | Continued the same managed process from observed state; used owned-process `/proc` traversal, closed/opened native UI elements as needed, and corrected the selector before mutation. Full raw events and durable process output remain. |

No failed attempt was converted into a score. The next independent reviewer receives the frozen product candidate and its normal native workflows.

## Reference attribution

[Oil UI Minutes](https://ui.oiloil.org/en/works/minutes/) and its [live implementation](https://oil-ui-gallery.vercel.app/works/minutes/live/index.html) were operated through note sources, source/audio context, action completion, and meeting switches.

[Oil UI Vesper](https://ui.oiloil.org/en/works/vesper/) and its [live implementation](https://oil-ui-gallery.vercel.app/works/vesper/live/index.html) were operated through payment-failed filtering, invoice detail, closing the detail, and command-palette filtering.

Their operation captures are `screens/oil-*`. Stable content/source continuity informed Stillwork; aligned state/date queues informed MANRI. Existing image, font, licence, and attribution content remains in the product runtimes and portable distribution.
