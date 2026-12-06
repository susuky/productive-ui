# Afterlight native refinement 40

The two reproduced UI defects are fixed: the largest-text writing form shows each field name once, and the home hero/list follows visit dates. The authored blank paragraphs were already preserved in the frozen native app; the reading renderer remains unchanged. Both actual iOS journeys passed, and all complete native record comparisons passed.

The original review, its wording and its **92/100** score remain at `review/native-cold-38`, revision `f0bac20985dd36b1994e7db45f9a5cafca05e3ea`. This report records the new observations independently.

## Results

| Concern | Actual before | Actual after | Outcome |
|---|---|---|---|
| Authored three-newline pause | Two blank lines visible in reading and editing; full original text retained | Identical visible line-top distances in all eight measured captures; complete text retained | Existing correct renderer preserved |
| Maximum accessibility-size empty work form | Duplicate visible title/artist labels plus a full details-header row; note field 263.33 pt high | One visible label per field, details action in the native toolbar; note field 449 pt high | 185.67 pt more writing height, **70.5% increase** |
| Home exhibition order | Backfilled 11/29 Night Fragments takes the hero ahead of 12/06 Between the Tides | 12/06 Between the Tides takes the hero; same-day order stays stable; native date edits update order | Calendar-date presentation order fixed |

The visual improvement is the simpler empty form and its larger writing area. Keyboard writing was also exercised and saved successfully. Its recorded note-field height is 330 pt before and 331 pt after; capture 45 shows a Zhuyin keyboard before and an English keyboard after. That 1 pt difference is retained as an observation. The native note editor implementation is unchanged.

### Original native screenshots

The following images are unedited XCTest screenshots. Both runs use a 402 × 874 pt iPhone 16 Pro viewport, exported as 1206 × 2622 px.

| Maximum actual accessibility text size — before | Maximum actual accessibility text size — after |
|---|---|
| ![Before empty work form](screens/47607570495/before/44-largest-editor-form.png) | ![After empty work form](screens/47609406095/after/44-largest-editor-form.png) |

| Ordinary visit dates — before | Ordinary visit dates — after |
|---|---|
| ![Before home date order](screens/47607570495/before/50-ordinary-date-order.png) | ![After home date order](screens/47609406095/after/50-ordinary-date-order.png) |

| Native state | Before original PNG | After original PNG |
|---|---|---|
| Largest-size keyboard writing | [Before](screens/47607570495/before/45-largest-editor-keyboard.png) | [After](screens/47609406095/after/45-largest-editor-keyboard.png) |
| Same day after relaunch | [Before](screens/47607570495/before/53-same-day-relaunch.png) | [After](screens/47609406095/after/53-same-day-relaunch.png) |
| Date changed to a later day | [Before](screens/47607570495/before/55-newer-date-order.png) | [After](screens/47609406095/after/55-newer-date-order.png) |
| Original note in reading view | [Before](screens/47607570495/before/61-sealed-original-reader.png) | [After](screens/47609406095/after/61-sealed-original-reader.png) |
| Original note restored to editing | [Before](screens/47607570495/before/62-sealed-original-editor.png) | [After](screens/47609406095/after/62-sealed-original-editor.png) |
| Original note saved and reopened | [Before](screens/47607570495/before/64-sealed-original-relaunch.png) | [After](screens/47609406095/after/64-sealed-original-relaunch.png) |
| Exact original draft resumed | [Before](screens/47607570495/before/70-sealed-draft-recovered.png) | [After](screens/47609406095/after/70-sealed-draft-recovered.png) |
| Exact original draft saved and reopened | [Before](screens/47607570495/before/72-sealed-draft-relaunch.png) | [After](screens/47609406095/after/72-sealed-draft-relaunch.png) |

Every capture also has its original native hierarchy and element-frame JSON beside the readable PNG. The mapping files retain the original exported attachment names.

## Actual native executions and product sources

| Item | Before | After |
|---|---|---|
| Native job | [Run 47607570495, before job](https://github.com/susuky/productive-ui/actions/runs/47607570495/job/145949579251) | [Run 47609406095, after job](https://github.com/susuky/productive-ui/actions/runs/47609406095/job/145955382581) |
| Native test result | 826.268 seconds, 0 failures | 1120.557 seconds, 0 failures |
| Application | Frozen tested app from delivery revision `7448ec272babd0c17f96f9b51a94189e369115f0` | Built from source candidate `5b64f56f7c4e862852f7c0826658925a5039c0b4` |
| Actual product source | `6381df470528043050962150be770a3fd299763a` | Complete portable source in this review |
| Raw CI artifact | [Before artifact](https://github.com/susuky/productive-ui/actions/runs/47607570495/artifacts/15970133661) | [After artifact](https://github.com/susuky/productive-ui/actions/runs/47609406095/artifacts/15971377845) |

Both runs use macos-26 arm64, Xcode 26.6 (17F113), and iOS 26.5 (23F77). The same complete 337-line native XCTest drives both applications. The actual system text-size command and readback record `accessibility-extra-extra-extra-large` for the form comparison.

The before runner builds the XCTest host from the supplied source and installs the frozen app before test-without-building. The after runner builds the portable after project. The first after candidate failed at the native pasteboard bridge, and the second was cancelled during compilation after a prompt-color refinement. The successful before run is reused as the baseline for the final after run. [The complete attempt history](failure-log.md) retains those outcomes and their original evidence.

### Ready product and precise patch

- [Complete source before](../../../../evidence/v08/native-refinement-40/source-before/Afterlight-source)
- [Complete source after](../../../../evidence/v08/native-refinement-40/source-after/Afterlight-source)
- [Precise product patch](../../../../evidence/v08/native-refinement-40/product.patch)
- [CI-built Simulator app ZIP](../../../../evidence/v08/native-refinement-40/runs/47609406095/after/deliverables/Afterlight-simulator.app.zip)
- [CI source ZIP](../../../../evidence/v08/native-refinement-40/runs/47609406095/after/deliverables/Afterlight-source.zip)
- [Build and integration instructions](INTEGRATION.md)

The product patch changes only `source/AfterlightApp.swift`. The complete after Xcode project is ready to build. The source ZIP, active native test and retained product source are compared directly in [delivery-inspection.json](../../../../evidence/v08/native-refinement-40/delivery-inspection.json).

## Full original data comparison

Each run has **129 complete-record observations**. Each observation compares every complete title, venue or artist, thought, and applicable calendar date. These are record-observation counts, not shortened excerpts or single-field counts. All comparisons passed in both runs.

Each run also has 86 native identity comparisons, six complete document continuity comparisons, two draft-to-saved-work comparisons, and direct checks against the exact sealed original visits and works. All passed.

Across the before and after applications, **seven complete native documents are exactly equal** at these stages: opening the sealed original, saving its unchanged note, reopening it, returning home, resuming the sealed draft, saving that draft, and reopening it. These comparisons include the original IDs, complete nested works, full fields, native numeric dates, draft state, query and navigation path.

The original identifiers retained through these native operations are:

| Record | Original native ID | Parent |
|---|---|---|
| Night Fragments | A91BE398-5F45-4074-B1AA-57A448D8A164 | Exhibition |
| Between the Tides | 1C2C44D6-B749-4C22-A712-2BFF8F0B9505 | Exhibition |
| Envelope | E1B9CF82-5815-4B54-AA3E-FEBE53FCBF6F | Night Fragments |
| Doorway fragment | 0AF913D7-1A9A-452A-87D1-B3CEC7A86003 | Night Fragments |
| After Water | BB724C38-3D1D-44EB-99EA-F2BEC3102638 | Between the Tides |
| Shadow | 6DDD10E6-5BF6-49F6-9F9D-C5EA7D18EB2A | Between the Tides |

The [complete original records](complete-original-records.md) show every before and after field without abbreviation. [final-native-comparison.json](../../../../evidence/v08/native-refinement-40/final-native-comparison.json) includes all measured values and all seven complete document pairs. Each run's `full-native-comparison.json` retains the full expected and actual values for every observation; `complete-native-documents.json` retains every entire snapshot.

The initial journey enters the complete original records into an empty native app through the native Paste menu. It exercises ordinary dates, multilingual records, search, an offline interruption, draft recovery, save/relaunch and maximum-size writing. It retains the independent UUIDs created in that journey.

The subsequent identity phases restore the exact unedited native documents from original run 47603869794 while the app is terminated, then open, edit, save, resume and reopen them through the real UI. This establishes continuity using the exact original IDs. [METHOD.md](METHOD.md) describes the sequence and the full comparison method.

## Paragraph revisit

The sealed original screenshot already contains the authored two blank lines created by three consecutive newline characters. That observation is reproduced on the frozen before app and the after app.

| Native view | Ordinary visible line-top spacing | Authored pause | Before/after |
|---|---:|---:|---|
| Reading, including save/relaunch | 27.33 pt median | 81.67 pt | Identical |
| Recovered draft editor | 22.00 pt median | 65.67 pt | Identical |
| Original note reopened for editing | 22.33 pt median | 65.67 pt | Identical |

All eight measured capture pairs have exactly equal visible line-top distance arrays. The reading source remains `Text(work.note)` with its existing body font and line spacing. The native editor, data structure and write/save sections are also unchanged, as recorded in [source-comparison.json](../../../../evidence/v08/native-refinement-40/source-comparison.json).

These measurements use the visible native text element and dark-ink row bands in the unedited screenshot. The reading view and editor retain their existing typography. The full source text, including the three newline characters, is equal after recovery, save and reopen. The [sealed original revisit measurement](../../../../evidence/v08/native-refinement-40/sealed-paragraph-revisit.json) is kept separately from the original review.

## Calendar ordering through real UI

The home screen now computes a presentation order by descending local calendar day. Visits on the same day retain their stored relative order. The saved arrays, IDs, work parents and draft model keep their existing representation.

“Night” below is 夜の紙片 / Night Fragments — 一封沒有寄出的信. “Tides” is 潮汐之間 — Between the Tides｜岸線未完成.

| Native case | Night visit date | Tides visit date | Before hero | After hero |
|---|---|---|---|---|
| Original ordinary dates | 2026-11-29 | 2026-12-06 | Night | Tides |
| Night edited to same day | 2026-12-06 | 2026-12-06 | Night | Night |
| Same day after relaunch | 2026-12-06 | 2026-12-06 | Night | Night |
| Tides edited to later day | 2026-12-06 | 2026-12-07 | Night | Tides |
| Both original dates restored | 2026-11-29 | 2026-12-06 | Night | Tides |
| Exact sealed original IDs loaded | 2026-11-29 | 2026-12-06 | Night | Tides |

Every date edit uses the product's native date wheels and Save. The native visit-row IDs, labels, y positions, dates and complete persisted documents are retained at each stage. Same-day order is stable across relaunch; editing dates updates the hero and list immediately.

## Native accessibility and form geometry

The empty title and artist controls retain 64 pt native heights at the maximum accessibility size in both runs. The after controls expose the explicit accessible names “作品名稱” and “藝術家”. The native details button exposes “作品資料” and “已展開”, and remains accessible in the navigation toolbar.

The empty note field is 370 pt wide in both runs. Its top moves from y = 560.67 pt to y = 375 pt, while its bottom remains y = 824 pt. Removing repeated labels and the full details-header row accounts for the 185.67 pt of recovered vertical space.

The complete accessibility-size title, artist and thought were entered, saved and reopened unchanged. The full native values and frame JSON are retained beside captures 44 through 47.

## Cleanup and evidence retention

The successful before cleanup records controller shutdown and simulator shutdown exit 0 at 04:38:04 UTC. The final after cleanup records controller shutdown, simulator shutdown exit 0 and termination of the owned Simulator UI process at 05:07:55 UTC. Both runs' native network observations show an online probe exit 0, offline probe exit 28 while the owned rule is active, and online exit 0 with the owned rule empty after restoration.

The cancelled second build has its partial artifact and job teardown log retained. That log records termination of its Simulator process and shell. Its partial artifact contains no explicit simctl-shutdown result.

The complete raw downloads, including each `.xcresult`, remain under `.artifacts/native-refinement-40/downloads`. The dedicated branch also retains the original exported attachments, screenshots, full native documents, build/test/controller logs, source candidates, comparison scripts and product deliverables. The CI artifact links above contain the complete native result bundles.

All product and review commits were made from the independent `review/native-refinement-40` worktree. The original sealed worktree remains clean at its original revision; its two full native fixture documents are directly equal to this review's copies.
