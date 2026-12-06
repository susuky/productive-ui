# MANRI evolution76 — frozen6 implementation and operating evidence

**Frozen6 is ready for a fresh independent review.** The five issues found in the sealed MANRI5 review have concrete changes: complete sequential service plans, a gallery that responds to actual text size, a compact inquiry workspace, stronger Tainan direction, and usable delivery through a user-selected recipient or supported system share. The original native draft contract remains intact.

The sealed review is unchanged: Stillwork38 **96**, Bookshop2 **99**, MANRI5 **93**. This implementation assigns no score to MANRI6. Canonical photography remains the parent task's integration responsibility.

- [Open frozen6](../../../studies/plain-brief-photography/refinement-6/index.html)
- [Download the complete offline product — 1,180,251 bytes](manri-refinement-6.zip)
- [Complete frozen5 source preimages — 1,177,418 bytes](manri-refinement-5-preimages.zip)
- [Source patch](source.patch)
- [Reproduction instructions](REPLAY.md)
- [Original independent review and Phase2 assessment](../ordinary-cold-71/REVIEW.md)
- [Original five-item MANRI handoff](../ordinary-cold-71/HANDOFF.md)

Task: `5eebe91222a4401cba6ddee9eea9ee9d`. Baseline: `docs/studies/plain-brief-photography/refinement-5/`. Result: `docs/studies/plain-brief-photography/refinement-6/`.

## What changed and what the evidence shows

| Original observed issue | Frozen6 change | Observed result |
|---|---|---|
| The inquiry ended at a local draft with copy/download, leaving delivery destination selection outside the working area. | “交付詢問” opens a compact dialog in the existing action area. The user enters a recipient, opens an actual mailto draft, downloads a complete EML with native JSON attachment, or chooses system share when provided by the browser. | The actual mailto link was activated with the full subject/body and user-entered QA recipient. The downloaded EML was parsed and its complete text and all 14 native values matched the exact source snapshot. Four isolated share boundary cases preserved the complete draft. |
| Enlarged service comparison required horizontal movement through a 560 px table inside a 343 px viewport. | Three complete service articles use a text-relative grid. Each contains its name, price, duration, people, image count, clothing, purpose, usage and selection action. | At 390 px and 320 px with true 2× text, each plan occupies one column; every plan's client width equals its scroll width. All three plans and the original shared conditions remain present. |
| The phone gallery stayed at two narrow columns with enlarged text. | Column minimums respond to the gallery's computed text size. Existing photographs, titles, categories and saved states are retained. | The 390 px enlarged gallery changes from two 163.609 px columns to one 343.219 px column. At 320 px it is one 281.625 px column. |
| Generic editorial identity only weakly expressed the Tainan brief. | The title becomes “把日子，留在台南。”; the place line names street alleys, home and worktable. A restrained brick-red rule and wordmark treatment reinforce the direction. The about text describes arcade light and practical local shooting proposals. | Normal desktop and phone screenshots show the change with the same licensed photographs. The photographs remain explicitly labeled as licensed concept selections; captions and original attribution are retained. |
| Reentering inquiry at 390×480 with enlarged text first displayed navigation and a large introduction. | A single compact header contains back, inquiry title and existing draft options. The working fields follow directly. | The first service control moves from **y=679.796875 to y=237.515625**, an improvement of **442.28125 px**. Its bottom is y=297.515625 and the people control ends at y=444.125, both inside the 480 px screen. |

[Full composition measurements](../../../../evidence/v08/manri-evolution-76/composition-comparison.json) and [full four-size measurements](../../../../evidence/v08/manri-evolution-76/responsive-matrix-complete.json) retain the complete authored values and DOM measurements.

### Matched normal desktop and phone views

| State | Frozen5 | Frozen6 |
|---|---|---|
| Desktop 1440×1000 | [Before](baseline-desktop-home.jpg) | [After](final-desktop-home-normal.jpg) |
| Phone 390×844 | [Before](baseline-phone-home.jpg) | [After](final-phone-home-normal.jpg) |
| Populated desktop inquiry | [Before](baseline-desktop-inquiry.jpg) | [After](candidate-full-inquiry-desktop.jpg) |
| Short 390×480 inquiry, true 2× | [Before](baseline-short-inquiry-double.jpg) | [After](short-inquiry-double.jpg) |
| Short service comparison, true 2× | [Before](baseline-short-services-double.jpg) | [After first view](short-services-double.jpg), [complete brand plan](final-short-complete-brand-plan.jpg) |
| Short gallery, true 2× | [Before](baseline-short-gallery-double.jpg) | [After](short-gallery-double.jpg) |
| Narrow 320×844 gallery, true 2× | — | [After](narrow-gallery-double.jpg) |
| Delivery dialog, true 2× | — | [320 px](narrow-handoff-open-double.jpg), [390×480 actions](short-handoff-actions-double.jpg) |

![Frozen6 desktop](final-desktop-home-normal.jpg)

## Two actual compositions before selection

Both candidates used the same complete native fixture, imported through the real file chooser. All ten form fields were compared exactly after import. Both contained all photographs, all service details, ordered references and the complete multilingual notes.

**Composition A** keeps the balanced editorial home and places the editable inquiry fields on the left with the preview on the right. **Composition B** gives the home photograph approximately two thirds of the desktop composition, starts mobile with the photograph, and places the preview before the form on desktop.

I selected **A**, using B's thin brick-red rule. The populated form made the decision clear: A gives the writing task first position and keeps the visual reference immediately adjacent. B gives the photograph more prominence but lets the preview compete with the form. The two alternatives were rendered and operated before the selection was recorded.

| Surface | Composition A | Composition B |
|---|---|---|
| Desktop home | [A](composition-a-desktop-home.jpg) | [B](composition-b-desktop-home.jpg) |
| Phone home | [A](composition-a-phone-home.jpg) | [B](composition-b-phone-home.jpg) |
| Full-data inquiry | [A](composition-a-desktop-inquiry.jpg) | [B](composition-b-desktop-inquiry.jpg) |
| Working sources | [A](composition-a/index.html) | [B](composition-b/index.html) |

[Decision record](../../../../evidence/v08/manri-evolution-76/composition-decision.json).

## Real delivery behavior

The existing inquiry action area now contains “交付詢問” and the original complete copy action. Existing native download/import stays in the compact draft menu. Delivery does not introduce a separate full-width toolbar row.

The dialog's recipient starts empty. The tester entered `studio-recipient@review.invalid` as an isolated QA destination. No studio mailbox is fabricated or embedded in the product. Recipient selection belongs to this handoff; the ten native draft fields remain unchanged.

### Actual browser and file operations

1. **Copy:** the ordinary browser clipboard was read after clicking the real copy button. The full multilingual notes, full contact name and contact string, both month and date, ordered photo IDs/titles/source links and all plan conditions were retained.
2. **Mailto:** the real anchor was activated after native recipient validation. The URI contains a literal `@` separator, an encoded full subject and complete CRLF body. The observed status is “完整郵件草稿已準備，並已要求瀏覽器開啟郵件程式。請在郵件程式確認後送出。” The test captured the complete URI and browser console. The browser did not display a destination mail application's composer in this environment.
3. **EML:** the browser performed a native download of `manri-inquiry.eml`. It is a UTF-8 MIME draft with `X-Unsent: 1`, full plain text and a native JSON attachment. The parsed text equals the actual clipboard text; all 14 attachment values equal the exact native source export at that moment.
4. **Native platform availability:** this Linux Chromium exposes neither `navigator.share` nor `navigator.canShare`. The system share control is hidden in that actual browser. Mailto, EML, copy and native backup remain available.

The full operation records are [actual clipboard text](../../../../evidence/v08/manri-evolution-76/actual-clipboard.txt), [actual mailto entry](../../../../evidence/v08/manri-evolution-76/actual-mailto-handoff.json), [downloaded EML](../../../../evidence/v08/manri-evolution-76/actual-mail-draft.eml), [EML comparison](../../../../evidence/v08/manri-evolution-76/actual-email-file-comparison.json) and [native platform capability](../../../../evidence/v08/manri-evolution-76/native-platform-capability.json).

### Isolated Web Share boundary replay

The share API boundary was controlled in four separate fresh browser contexts. Complete user data entered through the real native chooser. The boundary captured the full text and the actual contents of the files passed to `navigator.share`; no external messages were sent.

| Case | Payload | Observed status |
|---|---|---|
| AbortError / cancellation | Complete text + 4,118-byte TXT + 3,294-byte JSON | “分享未完成，草稿仍保留。” |
| Resolved file share | Same complete text and files | “已交給系統分享。請在你選定的應用程式確認交付；此處草稿繼續保留。” |
| Resolved text share | Complete text when file sharing is unavailable | Same bounded handoff status |
| DataError | Complete text and files captured before rejection | “未能開啟系統分享。可改用郵件、下載或複製。” |

All four cases compared every original native value and reference order before and after the operation. These are **API boundary tests**; the actual Linux browser has no OS share sheet. The native mailto activation and EML download above were performed without replacing those browser APIs.

[Full payloads, native values, comparisons and statuses](../../../../evidence/v08/manri-evolution-76/isolated-share-contract-results.json), [root-executed finite process receipt](../../../../evidence/v08/manri-evolution-76/root-platform-process.json).

## Complete native data and editing

The original schema is `manri-inquiry/v1`; the storage key is `manri.inquiry.v1`. The native file continues to contain exactly 14 keys: ten form fields, ordered references, schema, updatedAt and savedAt.

| Field | Original value retained through the final fresh transfer |
|---|---|
| service | `brand` |
| people | `5` |
| month | `2027-01` |
| date | `2027-01-17` |
| timing | `fixed` |
| location | `workplace` |
| purpose | 南街工作室二週年｜兩位創辦人與夥伴的品牌肖像及製作紀錄 |
| name | 許映庭・Camille Mori-Lefèvre／南街甜點與陶器共同工作室 |
| contact | `camille.nanstreet@example.com / 0930-246-810` |
| notes | The complete Traditional Chinese, English and Japanese original, all original offline/transfer additions, and the separately recorded evolution76 follow-up. Full values are retained in the linked source, restored and comparison files. |
| references | `["brand-hands", "brand-studio", "portrait-smile"]`, in that order |
| schema | `manri-inquiry/v1` |

The final native transfer exported the real source download, opened a completely separate fresh profile, imported through a native file chooser, and downloaded the restored result. All ten business fields, schema and ordered relationships matched exactly. The two natural timestamp changes are:

| Key | Source native export | Fresh imported/restored export |
|---|---|---|
| updatedAt | `2026-12-06T12:55:23.604Z` | `2026-12-06T12:55:25.604Z` |
| savedAt | `2026-12-06T12:55:23.604Z` | `2026-12-06T12:55:25.604Z` |

Import records the save time in the receiving browser. No other original native value differs. [Complete source](../../../../evidence/v08/manri-evolution-76/source-final-native.json), [complete restored export](../../../../evidence/v08/manri-evolution-76/restored-final-native.json), [every-value comparison](../../../../evidence/v08/manri-evolution-76/native-fresh-transfer-comparison.json).

The middle-edit test used real keyboard selection inside the textarea. It replaced the complete sentence “改為 1 月 17 日下午 14:30 開始，先拍兩位創辦人，其餘三位夥伴於 15:30 到場。” with “仍於 1 月 17 日下午 14:30 開始，先拍兩位創辦人，其餘三位夥伴改在 15:45 到場。” It then exercised **Ctrl+Z, Ctrl+Shift+Z, Ctrl+Z, Ctrl+Y, Ctrl+Z**. Each operation compared the entire textarea value, including all text before and after the edit; the final value restored the original. [Complete sequence and full values](../../../../evidence/v08/manri-evolution-76/native-middle-undo-redo.json), [edit screenshot](native-middle-1-edited.jpg), [Undo](native-middle-2-undo.jpg), [Shift-Redo](native-middle-3-shift-redo.jpg), [Ctrl+Y](native-middle-4-control-y.jpg).

Malformed JSON and a wrong schema were selected with the native chooser; both preserved the current complete draft. A complete alternative valid record was then imported, and the visible native Undo action restored all prior field values. [Full import/recovery evidence](../../../../evidence/v08/manri-evolution-76/native-import-normal-and-abnormal.json).

A separate visible-authoring journey selected and navigated the photographs, built the ordered reference collection, entered all ten fields through controls, saved and exported. The same browser operated the saved filter, photo navigation and Escape dismissal. [Gallery screenshot](actual-gallery-selection-and-navigation.jpg). The replay script retains the exact actions.

## Four sizes and genuine text enlargement

Sizes: **1440×1000, 390×844, 320×844, 390×480**.

The final matrix preserves HTML/root at its actual **16 px** and zoom **1**. It captures every nonroot element's original computed font size and numeric line height, then doubles each value individually. It does not change native controls' appearance, minimum width or field-sizing. Every comparison is recorded, including element identity, text, expected/actual size and native control properties.

Before each new doubled state, original inline styles are restored. Fresh originals are then captured, including elements replaced by dynamic summary rendering after edits. There is no repeated multiplication of already enlarged values. The dynamic edit, Undo, dialog, gallery and service-selection return states have their own comparisons.

The final four-size matrix contains **36 measured states and 15,788 element comparisons, with zero font-size or numeric-line-height failures**. Home, populated inquiry, actual edits, undo, native date field, contact fields, delivery dialog/actions, gallery, photo dialog/actions, full services and returning from a plan are represented. Page width remains equal to viewport width in the measured inquiry states. [Aggregate](../../../../evidence/v08/manri-evolution-76/final-font-summary.json), [matrix measurements](../../../../evidence/v08/manri-evolution-76/responsive-matrix-complete.json).

The earlier development comparison measured the body and its descendants. The final acceptance matrix expands enumeration to **all nonroot elements**, including hidden/head elements. That method correction is recorded; the final counts above refer to the complete enumeration.

## Whole-browser offline and the portable package

The HTTP journey closes the whole persistent browser, relaunches it with offline enabled **before the first navigation**, confirms its starting pages are `about:blank`, then opens the saved product. All ten values, full notes, ordered references, image readability and editing remain available. The source is edited and saved offline, closed, and reopened again. The fresh imported profile receives its own whole-browser offline reopening.

- [First source offline open](../../../../evidence/v08/manri-evolution-76/source-whole-browser-offline-first-open.json)
- [Second saved source offline open](../../../../evidence/v08/manri-evolution-76/source-second-whole-browser-offline-open.json)
- [Fresh restored profile offline open](../../../../evidence/v08/manri-evolution-76/restored-whole-browser-offline-first-open.json)

The **23-file portable ZIP** was separately extracted. A fresh browser with offline set before first navigation opened the actual extracted `file:///…/index.html#inquiry`. It imported the complete native download, displayed all original values, opened the gallery and photograph dialog, edited the complete long notes, saved and exported. The whole browser was closed and reopened offline at the same local file; the full edited content persisted. Local photographs and fonts rendered. An unused declared font face remained unloaded until used; it is included in the archive.

[Complete portable-package operation record](../../../../evidence/v08/manri-evolution-76/portable-package-replay.json), [reopened local-file screenshot](package-offline-whole-browser-reopened.jpg), [archive inventory](../../../../evidence/v08/manri-evolution-76/source-and-package-inventory.json).

## Verification history and remaining scope

Changed JavaScript passes Node syntax checks. The required `python3 scripts/check.py` exits **0**. Its retained log contains existing link warnings in old release snapshots and arena candidate files; there are no warning lines for this task or frozen6. [Syntax results](../../../../evidence/v08/manri-evolution-76/javascript-syntax-checks.json), [full repository check](../../../../evidence/v08/manri-evolution-76/repository-check.log).

The first portable-package attempt asserted image completion immediately after import and required every declared font face to be loaded. A pending image decode and an unused face exposed that harness assumption. The full failed output and original script are retained. The corrected replay waits for actual visible gallery/modal loading and records unused fonts accurately; it completes with exit 0. No product change was made for that observation error. [Failed attempt](../../../../evidence/v08/manri-evolution-76/package-failed-attempt1.json), [original failed script](../../../../evidence/v08/manri-evolution-76/package-final-replay-failed-attempt1.py).

A review of the mailto URI corrected its recipient separator from encoded `%40` to literal `@`, following RFC 6068. Complete prior payloads remain under `functional-pass1/`; the full native/delivery/offline journey was rerun after the correction. [Correction record](../../../../evidence/v08/manri-evolution-76/mailto-address-correction.json).

Shared runner quota rejected several execution requests before a process was created. Those were scheduling failures. The parent ran the finite implementation and share replay through its existing worker; their receipts and outputs remain in this task's evidence. All owned browser lifetimes were closed.

The current operating boundary is explicit: actual desktop mailto activation and native EML/JSON downloads have been exercised; supported-device OS share sheets and registered mail application composers remain device-level observations for the next review. The brand uses licensed concept photographs from the original sources. Its Tainan direction is carried by the copy, local shooting proposals and visual treatment; the photographs are not presented as actual local client work.

The three service plans can require vertical scrolling with 2× text. All plan content and selection controls are readable in document order. A focused skip link appears in the original keyboard-state plan capture; it is preserved. The later [clean plan capture](final-short-complete-brand-plan.jpg) follows an ordinary click on the plan heading.

No further product failure was observed in the completed replay. The next reviewer receives the frozen6 working product and original complete inputs, with a fresh context.

## Sources and implementation guidance

The implementation used the shipping `skills/productive-ui/SKILL.md` and its art-direction, typography and frontend-engineering references after the independent verdicts were sealed. The following primary references informed the choices:

- [OilUI web-design inspiration](https://ui.oiloil.org/en/inspiration/web-design/), [Lin Xiaoman portfolio entry](https://ui.oiloil.org/en/works/folio/) and [art landing guidance](https://ui.oiloil.org/en/art-landing/): consulted as documented editorial/portfolio references. No source imagery was copied from these pages and no model comparison was performed.
- [MDN Navigator.share](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/share) and [Navigator.canShare](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/canShare): capability-dependent presentation, file support, cancellation, error and promise-result wording.
- [RFC 6068](https://www.rfc-editor.org/rfc/rfc6068): recipient address syntax, subject/body encoding and CRLF handling.

The source patch changes six files: README.md, README.zh-TW.md, app.js, index.html, style.css and sw.js. Original photographs, font files, attribution and license files remain in the product and both source archives. The service worker's cache version changes with the final mailto correction.

Cleanup and resource status are recorded in [the cleanup receipt](../../../../evidence/v08/manri-evolution-76/cleanup.json). Root preview19544 remains alive. The filesystem's `df` capacity is checked below 80% during final cleanup.
