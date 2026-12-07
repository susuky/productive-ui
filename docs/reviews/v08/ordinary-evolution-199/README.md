# Ordinary evolution 199 — Stillwork 53 and MANRI 20

The candidate repairs the concrete issues observed in the sealed ordinary-cold-197 review. Stillwork now follows the same Subject → Message → Name → Email sequence visually and by Tab, starts with a proportioned writing area, and places a finished Transfer menu beside its trigger. MANRI preserves a native continuous typing transaction across autosave.

This is an implementation record. The 197 evaluation, original inputs, source snapshot, failures, and scores remain unchanged. No new product score is assigned. Bookshop refinement 16 is unchanged.

## Candidate and integration boundary

- WebCodex task: `2defcf954d99468084867bce8cac9583`.
- Working source: `.artifacts/ordinary-evolution-199/candidate/`.
- Exact patch: `evidence/v08/ordinary-evolution-199/implementation.patch`.
- Source preimages and candidate files: `evidence/v08/ordinary-evolution-199/frozen-source/`.
- Evidence and original native inputs: `evidence/v08/ordinary-evolution-199/`.
- Freeze record: `evidence/v08/ordinary-evolution-199/freeze.json`.

The patch maps to seven canonical-relative source files. Integration into the new refinement 53 and refinement 20 archives, canonical promotion, public entry pages, repository gates, and Git remain with the parent task.

| Product | Changed file | Purpose |
|---|---|---|
| Stillwork | `docs/demo/demo.js` | Put cold-entry controls in reading order; anchor and flip Transfer using available space |
| Stillwork | `docs/demo/evolution.css` | Bound the initial form and message area; finish Transfer surface, items, separators and focus treatment |
| Stillwork | `docs/demo/index.html` | Request the updated JS and CSS URLs |
| Stillwork | `docs/demo/sw.js` | Cache the exact updated URLs under the refinement 53 cache |
| MANRI | `docs/studies/plain-brief-photography/app.js` | Preserve the existing save-label text node and skip redundant writes |
| MANRI | `docs/studies/plain-brief-photography/index.html` | Request the updated JS URL |
| MANRI | `docs/studies/plain-brief-photography/sw.js` | Precache that URL under the refinement 20 cache |

All 17 entry files used by the two operated products were initially byte-for-byte equal to the 197 input snapshot. Unchanged photography assets and shared fonts were served from shared source directories. No repository, dependencies, or media tree was duplicated.

## What changed and why

### Stillwork: let the working sequence determine the first form

At 1440 × 900, the original visually placed Subject and Message above the contact fields, but native Tab visited Name and Email first. The source now emits the controls in the visible order. No positive tabindex or keyboard override was introduced.

The original first form occupied 852 px of height. Its empty message field occupied 507.625 px, with contact inputs beginning at y = 802.8125. The candidate form is 614.375 px tall; the message field is 270 px tall and contact inputs begin at y = 565.1875. The original field values, labels, validation, Save action, and native resize control remain in the form.

The composition keeps the warm paper, serif title, restrained rust action, and existing sidebar. The manuscript and attached original cover render identically in matched before/after working views. The cold form has a useful amount of writing space without stretching a short entry across the full height of the window.

### Stillwork: make Transfer spatially connected and complete

In the operated baseline, the left-bottom Transfer trigger opened a menu at the lower right. At 1440 × 900, the menu was 400 × 60 px with 256 px of scroll content; one action was visible. The candidate anchors to the trigger, compares space above and below, and opens upward when that is the useful direction.

The candidate desktop menu is 320 × 231.5 px and displays all four transfer actions. It uses the existing paper palette, a consistent item treatment, a document-scope divider, hover feedback, and a visible focus outline. At 320 × 450 it fits within x = 12…308 and y = 58…289.5. At actual descendant 2× text, all four actions remain visible within a 320 × 335 px menu.

Native Enter opens the menu, Tab reaches Export workspace first, and Escape closes it and returns focus to Transfer. Actual exports and imports were completed through these controls.

### MANRI: preserve the browser's edit transaction

The diagnostic trace ruled out replacement of the notes textarea, programmatic assignment of its value, and blur/focus cycling during ordinary typing. The same textarea node remained focused. Instead, each input called `updateSaveButton()`, which assigned the same `textContent` to `.save-label`. That removed and recreated its text node on every key.

The baseline reproduces the 197 finding: typing ` EXTRA` and pressing Ctrl+Z leaves ` EXTR`. The candidate changes only the label update:

```js
const label=button.querySelector('.save-label'),text=saved?'已存':'儲存';
if(label.textContent!==text)label.firstChild.data=text;
```

The label now changes in place when its actual text changes. Autosave continues through the same storage boundary. The browser owns Undo/Redo; no custom edit history was added.

One native Undo now removes the entire continuous ` EXTRA` insertion, and one Redo restores it. The same result was observed for the first empty-field input `River morning`, after native archive restoration, at 2× descendant text, on the short phone, at native Chrome 200%, and after the whole-browser offline restart. Selecting and replacing the middle time `07:30` with `07:45` also supports one-step native Undo/Redo.

## Complete original workload

Every full-workspace transfer used the original 197 native files. Stillwork includes three complete documents, their ordering and selected identity, one conversation and its saved reply, the document/conversation relation, activity, and the original cover PNG. MANRI includes the studio settings, all ten inquiry fields, the ordered two catalogue references, and both original PNG references with their metadata and data URLs.

The three media files are retained unmodified:

| Original file | Dimensions | Complete decoded bytes |
|---|---:|---:|
| `roads-after-rain-cover.png` | 720 × 1000 | 24,586 |
| `river-morning-wide.png` | 1200 × 800 | 30,061 |
| `river-morning-tall.png` | 800 × 1200 | 28,082 |

Decoded export bytes were compared directly with every complete original file. All comparisons were equal. No hash, checksum, fingerprint, field deletion, timestamp normalization, or reduced fixture was used.

## Operated regression results

| Path | Observed result |
|---|---|
| Stillwork cold first Save → reload | All four complete original conversation fields are equal after reload |
| MANRI first authored Save → reload | Re-entered every business field, studio setting, ordered favourite, and original PNG through the interface; differences from the old archive are the two newly assigned media IDs and the two save timestamps |
| Full original workspace → native export | Stillwork differs only at `exportedAt`; original content, media, relations, ordering, and activity agree |
| Native export → independent empty context → export | Stillwork differs only at `exportedAt`; MANRI complete objects are equal |
| Next edit after restore → Save → reload | Complete intended text survives; exact changed fields are enumerated in the saved difference files |
| Actual descendant 2× text | Root remains 16 px; individual descendant computed font sizes are doubled and measured; related Save, Tab order, Transfer, and native Undo paths work |
| Short phone | 320 × 450 CSS px; related form, Save/reload, complete Transfer, and native Undo paths work |
| Genuine Chrome 200% | Native Ctrl+0 then five Ctrl++ accelerators; outer 1440 × 900 stays fixed, inner 1440 × 813 becomes 720 × 406, DPR 1 becomes 2, root stays 16 px |
| Whole browser and services shutdown → offline first navigation | All owned Chrome contexts/pages and both source servers were closed; new browser starts at about:blank with offline mode set before navigation; full native workspaces reopen |
| First offline next edit → Save → reload → native export | Both products retain the intended edit and all original media; MANRI native Undo grouping remains intact |
| Changed JavaScript syntax | The two changed app scripts and the two changed service workers passed `node --check` |

The next Stillwork edit adds a receiving instruction to the complete linked document. Its difference file lists the changed body, the new activity entry and length, and `exportedAt`. The next MANRI edit changes the time in the complete original notes and adds the meeting-point instruction; its difference file lists the notes, `updatedAt`, and `savedAt`. Offline continuation adds one further explicit instruction per product. All untouched values stay in the complete comparison.

## Decisive screenshots

The builder personally inspected the actual screenshots, including the matched original document and PNG.

| View | Before | Candidate |
|---|---|---|
| Cold composition | `stillwork-baseline-cold.png` | `stillwork-candidate-cold.png` |
| Transfer | `stillwork-baseline-transfer.png` | `stillwork-candidate-transfer.png` |
| Complete original manuscript and cover | `stillwork-baseline-matched-original-document.png` | `stillwork-candidate-matched-original-document.png` |
| Same insertion followed by one native Undo | `manri-baseline-matched-after-one-undo.png` | `manri-candidate-matched-after-one-undo.png` |

Additional operated views include `stillwork-text2x-cold-filled.png`, `stillwork-text2x-transfer.png`, `manri-text2x-after-native-undo.png`, both short-phone paths, `chrome200-native-zoom-control.png`, `stillwork-chrome200-transfer-settled.png`, and `manri-chrome200-after-undo-settled.png`.

## Retained failures and capture corrections

The full driver event stream, output, and failure log are retained. Harness corrections covered an out-of-range source read; an oversized tool-input string; the native attachment field spelling `dataURL`; the empty-valued HTML `open` attribute; the actual linked-document accessible name; returning from the phone detail before accessing Transfer; and entering the retained month before selecting the fixed-date field. Each affected operation was resumed using the actual visible control.

The initial thin runtime lacked the shared fonts link. That link was added before final matched captures; the original 197 screenshots are unchanged. Two early 199 baseline image filenames were regenerated with the correct shared fonts; the initial transfer capture remains as `stillwork-baseline-transfer-settled.png`, and the correction is recorded explicitly.

The immediate native screen grab after one Undo displayed the previous painted frame while the DOM and subsequent native export already contained the restored text. The original capture is retained. A 250 ms settled capture visibly confirms the complete Undo result. The native Chrome translation bubble remains visible in that operating-system capture; it is outside the edited textarea.

## Freeze and cleanup

Source and evidence freezing uses direct file copies and enumerated differences. All owned Chrome and Xvfb processes exited, and their inactive profiles were removed. The runtime stayed below the 80% disk budget; observed usage was approximately 64.6%. Only ports 24420 and 24421 were used. The shared product origin and other owners' processes were not accessed during implementation.

The final driver-exit record and full stdout archive complete the handoff. No canonical product source, public entry page, existing refinement archive, 197 record, or Bookshop file was edited by this task.
