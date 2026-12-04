# Independent product review — v0.7

**Reviewer:** independent agent review, /root/review_v07_products (GPT-6 Astra Pro). **Started:** 2026-12-04T05:28:26Z. **Browser:** Google Chrome 152.0.7977.82 on Linux.

Opened normal desktop/phone entry and working surfaces before reading author implementation explanations. Read rubric after first look, then completed real browser operations and reviewed actual captures. Initial scores below preserve discovered failures; subsequent scores change only after independent retest.

## Scope and source

Repository HEAD at review start: `2f5699fe14671a5b13829391dbcfd5e23fed07fc`. Current uncommitted v07 working builds; initial git inventory in .artifacts/review-v07-products/metadata.json.

Viewports: 1440×1000 (Squoosh 1440×900), 390×844, 320×568 and relevant 390×430 states. Runtime locale en-US; timezone Asia/Taipei. The supplied 2026-12-04 fixtures ran against the real clock. Squoosh used an ordinary reviewer-owned static server at the build root, without special isolation headers.

Independent captures and downloads: `.artifacts/review-v07-products`. Source revisions below are existing baseline identifiers, followed by the v07 working patches described in each case source manifest.

| Product | Source baseline | Current source |
|---|---|---|
| Training Atlas | `ae3f0a7a24a96f4c64aae1634811806fd1c63a8a` | `.artifacts/product-refinements-v07/atlas/current` |
| Kanso | `071185e0f42a4595464879f2927d1bc23129d1c1` | `.artifacts/product-refinements-v07/kanso/current` |
| Markword | `d4524bd41c2449e56aaa86a8f4d76d90a04752ce` | `.artifacts/product-refinements-v07/markword/current` |
| Squoosh | `e8d35e0fb66eb16eff6fe8fc773eabcbb7128de3` | `.artifacts/world-class-v07/squoosh` |

Kanso includes the preexisting working-tree changes listed in its source manifest. Squoosh includes the preserved v06 refinement before v07. The case README/source manifests provide reconstruction instructions.

## Preserved initial scores

Ten criteria scored 0–5 under `docs/design-quality-rubric.md`; total is sum × 2. Completion failures remain visible beside numeric scores.

| Criterion | Atlas | Kanso | Markword | Squoosh |
|---|---:|---:|---:|---:|
| First impression | 5 | 5 | 5 | 5 |
| Composition | 5 | 5 | 5 | 5 |
| Typography | 5 | 5 | 5 | 4 |
| Assets and character | 5 | 5 | 5 | 5 |
| Finish across states | 4 | 4 | 4 | 4 |
| Discovery and completion | 3 | 5 | 4 | 5 |
| Continuity and control | 5 | 5 | 5 | 5 |
| Responsive and accessible interaction | 5 | 4 | 3 | 3 |
| Frontend behavior | 3 | 5 | 5 | 4 |
| Fit to the brief | 4 | 5 | 4 | 5 |
| **Initial total** | **88** | **96** | **90** | **90** |

## Training Atlas

**Brief:** Select a night, understand its trend, open its record and return.

**Entry:** `http://127.0.0.1:39872/#/body/night?metric=hrv&days=28&date=2026-12-04&selected=2026-11-16`

**Initial completion gate:** Failed: measurement detail does not show the plotted observation.

### Directly completed operations

- Logged in with supplied synthetic Alex fixture.
- Inspected1440×1000,390×844 and 320×568 trend.
- Selected11/17 with keyboard, opened and expanded sleep record, returned and reloaded.
- Changed to 7-day range and exercised Home/End.
- Reproduced empty Measurement details on11/16 and 12/04; visible Night HRV selector revealed actual 70.92 ms record.
- Read maintained nine metric/viewport and three range-case PASS output.

### Initial criterion judgments

| Criterion | Score | Observation, consequence and correction |
|---|---:|---|
| First impression | 5 | The 70.9 ms reading and lime curve immediately establish the selected night on desktop and phone; the navy instrument is distinctive and coherent. |
| Composition | 5 | Reading, range, baseline and plot form one object. Desktop retains the established sidebar; phone removes the redundant application band from the trend entry. |
| Typography | 5 | Headline reading, subordinate source and restrained axis text have distinct roles. At 320 px the SVG axis text is 12 px with 13 px rendered bounds; the native range selector avoids crushed labels. |
| Assets and character | 5 | Navy surfaces, lime signal and device/source attribution retain the established health identity without decorative competition. |
| Finish across states | 4 | A1: The linked sleep page reinstates two Back controls in stacked headers and a large custom date form before the one-night record. At 390×844 the record begins around y468. The handoff loses the entry's compact order. Correction: retain one contextual header and show the selected record before optional period editing. |
| Discovery and completion | 3 | A2: Measurement details from the exact70.9 ms night opens an empty ordinary-HRV page. The reader cannot reach the plotted observation through this offered action. Correction: map the nightly-HRV link to night_hrv. |
| Continuity and control | 5 | ArrowRight selected11/17 at 59.1 ms; opening sleep, returning and reloading retained the chosen night and 28-day window. Browser Back also returned to the curve. |
| Responsive and accessible interaction | 5 | The complete plot fits320×568. The native range selector and chart ArrowRight/Home/End are usable; 7-day Home/End selected11/28 and 12/04. |
| Frontend behavior | 3 | A2: Destination metric=hrv reports no data, while selecting Night HRV through the destination control reveals70.92 ms on11/16. Correction: route to the stored nightly metric and assert the rendered destination value. |
| Fit to the brief | 4 | A2: The sleep branch completes, but the measurement-record branch misses the selected observation. Correct its metric mapping to complete all offered record paths. |

### Visual evidence

Independent captures: `atlas-night-desktop.png`, `atlas-night-phone.png`, `atlas-record-phone.png`, `atlas-narrow-final.png`, `atlas-selected-measurement-detail.png`.

Baseline visually inspected after the first look: `docs/cases/products/atlas/v07/before-phone.png`.

### Product preferences

- Relative emphasis of headline reading and chart is a reasonable product preference; no deduction.

## Kanso

**Brief:** Read the database, edit a record and return without losing context.

**Entry:** `http://127.0.0.1:39874/?note=reading-database`

**Initial completion gate:** Record task passed; primary New hover contrast failed.

### Directly completed operations

- Read original two records at desktop and phone.
- At 390×430 opened Tools/Add view, scrolled to Map, chose Board and verified reload.
- Edited Topic to Transformer · v07 review, used Done, reloaded and reopened to confirm it.
- Inspected short record sheet and one-row completion footer.
- Keyboard Enter opened a record at 320×568; full page and browser Back worked.
- Restored topic and removed only the review-created Board through View settings.
- Reproduced New hover label disappearance.
- Read final-menu-replay.txt PASS.

### Initial criterion judgments

| Criterion | Score | Observation, consequence and correction |
|---|---:|---|
| First impression | 5 | The familiar green workspace makes the database dominant; records and New give natural first actions. |
| Composition | 5 | One desktop navigation pane gives fields a broad working area. Phone puts view, presentation, tools and New in one row. |
| Typography | 5 | Title,15 px record text, field labels and state badges have clear roles. Original English and Chinese titles remain readable at 320 px. |
| Assets and character | 5 | Green navigation, lightly tinted badges, white fields and consistent icons preserve Kanso's identity. Original sparse data is not padded for appearance. |
| Finish across states | 4 | K1: Hovering New at 320×568 makes its background transparent while text remains white, so its label disappears. Correction: keep the primary green background on hover. |
| Discovery and completion | 5 | Records open directly into labeled editing. At 390×430 all Add view choices were reachable inside the bounded scrolling Tools panel; Map was reached and Board selected. |
| Continuity and control | 5 | Edited topic persisted through Done/reload/reopen. Board survived reload. Keyboard record opening, full-page entry and browser-back return worked. Review edits and temporary view were restored through UI. |
| Responsive and accessible interaction | 4 | K1: The primary action loses contrast on narrow pointer hover. Correction: explicitly retain its green background and readable foreground. Inspected sheet/footer actions otherwise stay reachable at 390×430. |
| Frontend behavior | 5 | Real save/reopen succeeded. Saved final regression output covers three sizes, long records, short Tools/new view and preference-write failure. |
| Fit to the brief | 5 | The reading/editing brief completes while preserving original records, field model, navigation and direct editing. |

### Visual evidence

Independent captures: `kanso-first-desktop.png`, `kanso-first-phone.png`, `kanso-record-phone.png`, `kanso-edited-short.png`, `kanso-addview-short-phone-cdp.png`, `kanso-last-addview-short.png`, `kanso-narrow-new-hover.png`.

Baseline visually inspected after the first look: `docs/cases/products/kanso/v07/before-desktop.png`.

### Product preferences

- Spacious original two-row data is appropriate; invented filler would not improve the task.
- Native view selection when several views exist is a reasonable responsive choice.

## Markword

**Brief:** Continue the existing document, save, reveal tools as needed, find another document and return, export Markdown.

**Entry:** `http://127.0.0.1:39876/?document=current`

**Initial completion gate:** Saved editing/export passed; visible library access failed at390×430.

### Directly completed operations

- Inspected current document on desktop and phone.
- Revealed Tools; paragraph double-click opened Source editing.
- Appended Independent v07 review: saved continuation.; explicitly saved, reloaded and verified persistence.
- Searched 課程, opened 設計工作坊, searched 產品決策 and returned.
- Exported actual Markdown,1141 bytes including continuation.
- Inspected320×568 writing and 390×430 More tools; reported missing library entry.
- Restored original content through Source editor and saved after preserving review export.
- Read four-pass writing/table regression output.

### Initial criterion judgments

| Criterion | Score | Observation, consequence and correction |
|---|---:|---|
| First impression | 5 | Warm paper, serif heading and rust accent make the document dominant, with Save, Tools and Export immediately visible. |
| Composition | 5 | The 56 px document bar gives prose the first working row. Activity rail, outline and page retain a clear hierarchy without an added settings band. |
| Typography | 5 | Chinese headings, long prose, quote and table remain readable on desktop and phone. Display and control text retain distinct roles. |
| Assets and character | 5 | Warm paper, dark rail and rust selection preserve the established writing identity; the actual document supplies visual content. |
| Finish across states | 4 | M1: At 390×430 the activity navigation disappears and More tools initially lacks Documents. A normal saved-document flow has no visible continuation. Correction: put Documents in the existing More tools panel. |
| Discovery and completion | 4 | M1: Library search/return are discoverable at 390×844, but the library entry disappears at 390×430. Correction: expose the same library through More tools. |
| Continuity and control | 5 | The appended continuation survived explicit Save and reload; opening Design workshop and returning preserved the edited current document. Collapsed Tools preference survived reload. |
| Responsive and accessible interaction | 3 | M1: Short viewport hides Documents/outline/history; More tools offers local Open but no saved library. The required task needs resizing or a shortcut. Correction: provide Documents in the existing panel. |
| Frontend behavior | 5 | Actual Markdown download was1141 bytes and contained original content plus the saved continuation. Maintained tests also cover table drag/undo/cancel/keyboard and three writing-tool journeys. |
| Fit to the brief | 4 | M1: The primary desktop/phone task completes;390×430 initially loses saved-document access. Restore that entry for the same brief at the short size. |

### Visual evidence

Independent captures: `markword-first-desktop.png`, `markword-first-phone.png`, `markword-tools-phone.png`, `markword-search-phone.png`, `markword-more-tools-short.png`, `markword-export.md`, `markword-returned-phone.png`.

Baseline visually inspected after the first look: `docs/cases/products/markword/v07/before-phone.png`.

### Product preferences

- Persisting the selected Write pane on reload would be a convenience preference here; saved content and Tools preference survived, and editable Source remained usable.
- Visible block handles belong to the established document model; no cosmetic penalty for preserving them.

## Squoosh

**Brief:** Open upstream Large photo, Fit the full image, inspect comparison, zoom/pan/resize and obtain the compressed file.

**Entry:** `http://127.0.0.1:39984/`

**Initial completion gate:** Pointer image task passed; collapsed-settings keyboard failed and normal-host savings label was corrupted.

### Directly completed operations

- Started reviewer-owned ordinary Python static server at current build root without isolation headers.
- Opened upstream Large photo with the normal 2.8MB demo button.
- Inspected100% crop and Fit at 1440×900,390×844 and 320×568.
- Used divider Home/End/ArrowUp, zoom button, actual mouse pan and refit.
- Enabled Resize via keyboard Space; chose50%; downloaded 259593-byte1936×1296 JPEG.
- Decoded downloaded image dimensions with Pillow; no checksum mechanism added.
- Reported ordinary-host encoding defect.
- Tab-walked collapsed mobile settings and reported hidden focus stops.
- Inspected expanded settings surface and refit.

### Initial criterion judgments

| Criterion | Score | Observation, consequence and correction |
|---|---:|---|
| First impression | 5 | The unmodified opening and actual photograph keep Squoosh recognizable. Visible Fit gives a natural recovery from the initial 100% crop. |
| Composition | 5 | Image, divider, zoom controls and original/compressed result panels form one coherent canvas. Fit adds no toolbar row. |
| Typography | 4 | S1: Ordinary static hosting initially renders savings as â†“69%. A main result label is visibly corrupted. Correction: put UTF-8 metadata first in the emitted document. |
| Assets and character | 5 | The upstream red-panda photograph rewards whole-image composition and close detail; familiar accents, checkerboard and download shapes preserve character. |
| Finish across states | 4 | S1: Corrupted savings direction appears in both desktop and narrow completed-output states. Correction: ship explicit encoding and retest a fresh origin. |
| Discovery and completion | 5 | The upstream Large photo, visible Fit, Resize50% and real download complete the pointer task through the actual app. |
| Continuity and control | 5 | Fit recovers after manual zoom/pan; divider Home/End/ArrowUp changes0/100/99. Resizing the viewport preserves usable fitting; output resize produces 1936×1296. |
| Responsive and accessible interaction | 3 | S2: At 320×568, Tab reaches codec/Resize/quality controls while collapsed panels cover them. Headings lack button role/expanded state. The settings path loses visible focus. Correction: semantic toggles and exclude collapsed controls from Tab or expand on focus. |
| Frontend behavior | 4 | S1: document.characterSet is windows-1252 on ordinary hosting, corrupting Unicode. Processing still produces valid JPEGs. Correction: early UTF-8 meta and default-host retest. |
| Fit to the brief | 5 | The real photograph is fully framed on desktop,390 px and 320 px; actual comparison, zoom/pan,50% resize and download serve the requested mature-product task. |

### Visual evidence

Independent captures: `squoosh-first-desktop.png`, `squoosh-editor-desktop.jpg`, `squoosh-editor-phone.png`, `squoosh-fit-desktop.jpg`, `squoosh-fit-phone.jpg`, `squoosh-fit-narrow.jpg`, `squoosh-resized-desktop.jpg`, `squoosh-half.jpg`, `squoosh-collapsed-keyboard-focus.jpg`, `squoosh-expanded-phone.jpg`.

Baseline visually inspected after the first look: `docs/studies/squoosh/v07/before-photo-short-fit.jpg`.

### Product preferences

- Space around a fitted landscape photograph on a portrait phone follows the whole-image task; filling it by cropping is a different goal.
- Preserving upstream settings geometry and colors is appropriate; a wholesale restyle is not required.

## Appended repair retests

### S1-retest — passed

**Time:** 2026-12-04T05:38–05:39Z. Fresh localhost origin returned UTF-8, correct↓69%, normal viewport metadata, full-photo Fit320×568 and real 862478-byte3872×2592 MozJPEG.

Evidence: `squoosh-retest-utf8-clear-narrow.jpg`, `squoosh-utf8-photo.jpg`.

Criterion changes: Typography → 5, Finish across states → 5, Frontend behavior → 5.

### K1-retest — passed

**Time:** 2026-12-04T05:44–05:45Z. Reloaded new build and hovered New at 320×568. Background rgb(39,102,83), foreground white; actual screenshot preserves label.

Evidence: `kanso-retest-new-hover-narrow.png`.

Criterion changes: Finish across states → 5, Responsive and accessible interaction → 5.

### M1-retest — passed

**Time:** 2026-12-04T05:44–05:45Z. At 390×430 Tools→More tools→Documents opens library. Searched/opened Design workshop, reopened library, searched Product decision notes and returned at the same size.

Evidence: `markword-retest-library-short.png`.

Criterion changes: Finish across states → 5, Discovery and completion → 5, Responsive and accessible interaction → 5, Fit to the brief → 5.

### A2-retest — passed

**Time:** 2026-12-04T05:47Z. The exact11/16 chart link now opens metric=night_hrv and visible 70.92 ms. In-app Return and reload preserve11/16,70.9 ms and 28-day range.

Evidence: `atlas-retest-correct-night-measurement.png`.

Criterion changes: Discovery and completion → 5, Frontend behavior → 5, Fit to the brief → 5.

## Review state after these retests

| Product | Initial | After completed retests | Outstanding finding |
|---|---:|---:|---|
| Training Atlas | 88 | 98 | A1 |
| Kanso | 96 | 100 | None within the declared scope |
| Markword | 90 | 100 | None within the declared scope |
| Squoosh | 90 | 96 | S2 |

Squoosh S2 has an author repair awaiting independent retest. Atlas A1 remains a worthwhile refinement in the linked sleep detail composition. Later retests append here and preserve the initial findings.

## Evidence provenance and engineering checks

- `docs/cases/products/atlas/v07/verification/test-output.txt`
- `docs/cases/products/kanso/v07/verification/final-menu-replay.txt`
- `docs/cases/products/markword/v07/verification/test-output.txt`
- `docs/studies/squoosh/v07/results.json`

- Scores apply to the declared brief and observed states.5 means no material correction found within that scope; no human preference vote or market-star prediction was performed.
- All independent screenshots came from the running apps and were visually inspected with ll1 view_image; large Squoosh views used actual JPEG captures.
- Some background-tab Playwright screenshots timed out; direct Page.captureScreenshot in the reviewer-owned headless browser completed. This is a capture-method issue.
- Squoosh files named squoosh-retest-utf8-ready-narrow.jpg and squoosh-retest-photo.jpg belong to an old-session retry and are excluded from repair proof.
- Original Kanso topic and document content were restored; the temporary review-created Board was removed through UI.
- No application source was edited, committed or pushed by this reviewer. Only review reports and reviewer-owned evidence were written.

## Appended final retest — S2

**Time:** 2026-12-04T05:50:12–05:51:05Z. **Result: passed.** After Fit at 320×568, both collapsed panels have inert=true and zero height. An 18-step Tab traversal visits visible toolbar, semantic settings buttons, Download and divider; no hidden settings receive focus. Enter opens MozJPEG settings. Tab reaches visible Resize, codec and quality. Space enables Resize; 50% gives 1936×1296. Space collapses; the original panel opens independently. Download remains separate and returns a 259,593-byte JPEG while the compressed panel remains collapsed. Desktop-to-phone resizing restores closed inert phone panels.

Evidence: `squoosh-retest-tabs.json`, `squoosh-retest-keyboard-results.json`, `squoosh-retest-keyboard-expanded-narrow.jpg`, `squoosh-retest-keyboard-final-phone.jpg`, `squoosh-retest-keyboard-half.jpg`.

Responsive and accessible interaction: 3 → 5. The original hidden-focus failure and initial score remain above.

## Final scores after observed repairs

| Criterion | Atlas | Kanso | Markword | Squoosh |
|---|---:|---:|---:|---:|
| First impression | 5 | 5 | 5 | 5 |
| Composition | 5 | 5 | 5 | 5 |
| Typography | 5 | 5 | 5 | 5 |
| Assets and character | 5 | 5 | 5 | 5 |
| Finish across states | 4 | 5 | 5 | 5 |
| Discovery and completion | 5 | 5 | 5 | 5 |
| Continuity and control | 5 | 5 | 5 | 5 |
| Responsive and accessible interaction | 5 | 5 | 5 | 5 |
| Frontend behavior | 5 | 5 | 5 | 5 |
| Fit to the brief | 5 | 5 | 5 | 5 |
| **Final total** | **98** | **100** | **100** | **100** |

All four declared task journeys now pass in the inspected states. The remaining correction is **A1, Atlas detail composition**: the selected-night sleep/measurement destination still has stacked Back headers and a large one-night date form above the record. One contextual header and record-first ordering would match the stronger trend entry. This is a worthwhile finish refinement, with no remaining observed record-link failure.

A score of 5 indicates that no material correction remains within this declared scope after the actual retests. These are scoped product-workflow judgments by one independent agent; the report makes no market-star or human-preference prediction.

Final review recorded: 2026-12-04T05:52:04.936100+00:00.

## Published evidence

[Independent captures and observations](evidence/products/README.md) are copied unchanged from the reviewer’s local evidence directory.

## Atlas — second independent review, 2026-12-04 06:12–06:21 UTC

**Reviewer:** `/root/review_v07_learning`. **Browser:** Google Chrome 152.0.7977.82, Playwright, Linux; fresh browser context, Traditional Chinese UI, Asia/Taipei time zone. Inspected the running isolated app at port 39872 using the supplied Alex fixture. Entry and both detail destinations were visually inspected at **1440×1000, 390×844 and 320×568**.

### First retake → correction → observed result

1. **A1 composition is repaired.** The sleep and measurement pages have one contextual Back header, a 44 px date disclosure and the actual record before optional date editing. The final sleep card begins around **y149**, compared with the original review's approximately y468. Sleep Add now shares the header row.
2. **A3, an interim narrow-title defect, was found and repaired during this retake.** At 320 px the first revised measurement header compressed its Night HRV selector to **31.83 px**, clipping the label. Moving Coach and Device into the existing health menu leaves **124.61 px** for the selector; the final capture shows the complete title. The opened menu visibly labels both actions.
3. **A4 remains in this intermediate review.** More → Device → Escape closes the dialog but leaves focus on `BODY`; Coach behaves the same and leaves the menu open. A separate 500 ms settling retest reproduces both. Escape on the date disclosure leaves it open. The next correction is to close these surfaces and restore focus to their visible initiating summary.

### Actual task evidence

At 320 px, ArrowRight selected **11/17, 59.1 ms**. The sleep link opened the real record; changing the detail date to 11/16 and expanding the record showed **7:20**, **23:00–07:00**, **0:40 awake** and **92%**. Return and reload preserved the original 11/17 chart selection. ArrowLeft then returned to **11/16, 70.9 ms**.

Measurement details opened `metric=night_hrv` with **70.92 ms**. Applying 11/15 through the visible date inputs produced **72.95 ms**. Return and reload restored **HRV, 28 days, anchor date 2026-12-04 and selected 2026-11-16**. The final header build was separately replayed: both menu destinations opened, the chart Return/reload context remained intact, and the browser recorded **0 page errors**.

The current intermediate score remains **98/100**: Finish across states rises to **5** after A1/A3 repairs; Responsive and accessible interaction is **4** for A4. The original 88-point review and the first 98-point retest remain above.

Evidence: [original narrow title](evidence/products/atlas-second-review/measurement-narrow.jpg), [final narrow measurement](evidence/products/atlas-second-review/final-measurement-narrow.jpg), [final narrow sleep](evidence/products/atlas-second-review/final-sleep-narrow.jpg), [visible health menu](evidence/products/atlas-second-review/final-more-narrow.jpg), [actual record/date journeys](evidence/products/atlas-second-review/actions.json), [settled keyboard observations](evidence/products/atlas-second-review/final-actions-settled.json). The `final-` filenames describe the second visual build; A4 is recorded separately and requires its own closing retest.

## Atlas — final independent retake, 2026-12-04 06:23 UTC

**Atlas: 100/100.** A4 passed in a fresh Chrome 152.0.7977.82 context at **320×568**, recorded at **2026-12-04T06:23:21.376Z**. All ten criteria now score 5 for the selected-night workflow and the inspected states.

The reviewer used **Enter** to open Device and Coach from the health menu. After **Escape**, each dialog count was zero, the menu was closed and focus was on the visible `summary[aria-label="健康功能"]`. The reviewer then opened the date disclosure, focused its actual date input and pressed Escape: the disclosure closed and focus returned to its **44 px** summary. Both visible focus rings were inspected in the resulting screenshots.

Return followed by reload retained **metric=hrv**, **days=28**, **date=2026-12-04**, **selected=2026-11-16**, the **11/07–12/04** window and **70.9 ms**. The final replay recorded **0 page errors**.

| Criterion | Final | Observed evidence for 5 |
|---|---:|---|
| First impression | 5 | The selected 70.9 ms reading and lime curve immediately identify the night on the navy instrument at all three sizes. |
| Composition | 5 | One contextual header, compact date disclosure and the actual record establish a clear order; the phone sleep card starts around y149. |
| Typography | 5 | The complete Night HRV title fits the 124.61 px selector at 320 px. Measurement, source/date and sleep values have distinct emphasis. |
| Assets and character | 5 | Navy surfaces, lime signal, the sleep-stage strip and device attribution preserve Atlas's existing identity throughout the journey. |
| Finish across states | 5 | All six sleep/measurement captures show a single Back control, in-row Add, visible true record and no horizontal overflow. A1 and A3 are closed. |
| Discovery and completion | 5 | Both offered record links reach the selected observation: 70.92 ms measurement and the actual 7:20 sleep record. |
| Continuity and control | 5 | Keyboard night selection, alternate detail dates, in-app Return and reload preserve the original chart context. |
| Responsive and accessible interaction | 5 | A4's actual keyboard path now closes both overlays and the date disclosure with visible focus returned to their summaries. |
| Frontend behavior | 5 | True data changes to 72.95 ms for 11/15; return restores 11/16. Both independent journey rounds record zero page errors. |
| Fit to the brief | 5 | The complete select-night → inspect → open record → return task succeeds with compact, readable detail pages. |
| **Total** | **100** | **10 × 5 × 2** |

### Preserved review history

**88 → 98 → 98 → 100.** The original record-routing failure and composition issue remain documented above. The second review preserves the interim title clipping and the settled focus failure, followed by their observed repairs. The final open-finding list is empty.

Final evidence: [keyboard observations](evidence/products/atlas-second-review/final-focus-retest.json), [restored health-menu focus](evidence/products/atlas-second-review/final-focus-restored-narrow.jpg), [restored date focus](evidence/products/atlas-second-review/final-date-restored-narrow.jpg). [Evidence index](evidence/products/atlas-second-review/README.md) separates the first retake, final visual build and final keyboard repair.
