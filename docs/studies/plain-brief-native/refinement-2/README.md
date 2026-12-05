# Refinement 2 — direct access to artwork records

**Builder delivery for D1.** The change connects each artwork search result to its exact artwork record and adds a compact Works action to the existing exhibition toolbar.

## Native result

Native run [47575166172](https://github.com/susuky/productive-ui/actions/runs/47575166172) completed **5/5 XCTest cases**. All three native stages returned exit code 0. The read-only comparison of **12 native data snapshots** found exact complete saved values, unchanged IDs and preserved parent relations.

| Stage and native case | Result | Seconds |
| --- | --- | ---: |
| Before: create complete exhibition and two artworks | Passed | 150.758 |
| Before: observe original search destinations and reach existing works | Passed | 75.041 |
| After: direct work results and Back context | Passed | 69.395 |
| After: existing works, complete edit, save and cold reopen | Passed | 105.436 |
| After: existing works at largest accessibility text | Passed | 35.530 |

[Original case outcomes](https://github.com/susuky/productive-ui/blob/7448ec272babd0c17f96f9b51a94189e369115f0/evidence/v08/native-cold-22-refinement2/runs/47575166172/test-case-outcomes.json) · [Raw native stage logs](https://github.com/susuky/productive-ui/blob/7448ec272babd0c17f96f9b51a94189e369115f0/evidence/v08/native-cold-22-refinement2/runs/47575166172/after/test.log) · [Complete native data comparison](https://github.com/susuky/productive-ui/blob/7448ec272babd0c17f96f9b51a94189e369115f0/evidence/v08/native-cold-22-refinement2/runs/47575166172/complete-record-comparison.json).

Environment: arm64 `macos-26` runner, Xcode 26.6 (17F113), iPhone 16 Pro Simulator on iOS 26.5, 402 × 874 points. Normal text was `large`; the final case used `accessibility-extra-extra-extra-large`. The software keyboard was enabled.

## What changed

Artwork matches now appear as individual results with the artwork title, artist, exhibition context and a relevant note excerpt. Selecting a result opens its complete record and existing edit action. The navigation path retains the exhibition, so Back returns to that exhibition and then to the original search query.

The exhibition toolbar now includes `作品` when the exhibition contains saved works. One tap scrolls to its existing works section. It occupies the existing toolbar and keeps the reflection in its original reading order.

The storage model, saved-record IDs, parent relations and editor implementation are unchanged. The complete application diff is in `evidence/v08/native-cold-22-refinement2/changes/AfterlightApp.patch`.

## Comparison method

The native run created one exhibition and two works by entering the complete new originals through the iOS software keyboard and Paste menu. The before stage operated the frozen refinement 1 binary. The after stage installed the rebuilt binary over those same native records on the same Simulator.

The original exhibition reflection contains 770 Unicode characters in Traditional Chinese, English and Japanese. Both artworks share the artist query `Elina Ho`; their separate note queries are `tangerine radio` and `夜の渡し舟`. The second artwork receives a complete title, artist and reflection edit after retrieval. The full original strings are in [inputs.json](inputs.json).

The expected medium is a paragraph at the start of the artwork reflection because the app has no separate medium field. Original and saved values are compared as the full medium, two newlines and the full reflection. No text is shortened for entry, readback or the comparison.

## Before and after

| Action | Frozen before | Rebuilt after |
| --- | --- | --- |
| Search shared artist `Elina Ho` | One parent exhibition result | Two separate artwork results; selecting the second opens its complete record |
| Search `tangerine radio` | Opens the parent exhibition | Opens `折返的風 / Returning Wind` |
| Search `夜の渡し舟` | Opens the parent exhibition | Opens `沒有港口的船 / A Boat Without a Harbour` |
| Back from each matched work | — | Same exhibition, then the exact original query |
| Reach saved works from the exhibition top | Scroll through the reflection | Tap `作品` once in the existing toolbar |
| Read and edit the matched work | Existing native record and editor | Existing native record and editor, reached directly |
| Save and cold reopen the complete edit | — | Full edited title, artist and 206-character composed note match |
| Reach existing works at the largest text setting | — | Toolbar action remains visible and opens the existing works section |

| Before artist result | After artist results |
| --- | --- |
| ![Before: shared artist returns the exhibition](https://raw.githubusercontent.com/susuky/productive-ui/7448ec272babd0c17f96f9b51a94189e369115f0/evidence/v08/native-cold-22-refinement2/runs/47575166172/before/attachments/test02ObserveOriginalSearchDestinationsAndWorkDepth/before-search-0_0.png) | ![After: shared artist returns both works](https://raw.githubusercontent.com/susuky/productive-ui/7448ec272babd0c17f96f9b51a94189e369115f0/evidence/v08/native-cold-22-refinement2/runs/47575166172/after/attachments/test10DirectWorkResultsAndBackContext/after-search-0_0.png) |

| Before result destination | After result destination |
| --- | --- |
| ![Before: long exhibition reflection](https://raw.githubusercontent.com/susuky/productive-ui/7448ec272babd0c17f96f9b51a94189e369115f0/evidence/v08/native-cold-22-refinement2/runs/47575166172/before/attachments/test02ObserveOriginalSearchDestinationsAndWorkDepth/before-opened-0_0.png) | ![After: complete selected work](https://raw.githubusercontent.com/susuky/productive-ui/7448ec272babd0c17f96f9b51a94189e369115f0/evidence/v08/native-cold-22-refinement2/runs/47575166172/after/attachments/test10DirectWorkResultsAndBackContext/after-direct-opened-0_0.png) |

[Back to retained query](https://github.com/susuky/productive-ui/blob/7448ec272babd0c17f96f9b51a94189e369115f0/evidence/v08/native-cold-22-refinement2/runs/47575166172/after/attachments/test10DirectWorkResultsAndBackContext/after-back-search-2_0.png) · [Complete edit with software keyboard](https://github.com/susuky/productive-ui/blob/7448ec272babd0c17f96f9b51a94189e369115f0/evidence/v08/native-cold-22-refinement2/runs/47575166172/after/attachments/test20QuickWorksEditSaveAndColdReopen/after-work-edit-whole-input_0.png) · [Cold reopen](https://github.com/susuky/productive-ui/blob/7448ec272babd0c17f96f9b51a94189e369115f0/evidence/v08/native-cold-22-refinement2/runs/47575166172/after/attachments/test20QuickWorksEditSaveAndColdReopen/after-edited-cold-reopen_0.png) · [Largest-text exhibition toolbar](https://github.com/susuky/productive-ui/blob/7448ec272babd0c17f96f9b51a94189e369115f0/evidence/v08/native-cold-22-refinement2/runs/47575166172/after-largest/attachments/test30LargestExistingWorksShortcut/after-largest-exhibition-top_0.png) · [Largest-text one-tap destination](https://github.com/susuky/productive-ui/blob/7448ec272babd0c17f96f9b51a94189e369115f0/evidence/v08/native-cold-22-refinement2/runs/47575166172/after-largest/attachments/test30LargestExistingWorksShortcut/after-largest-existing-works-one-tap_0.png) · [Complete visual inspection index](https://github.com/susuky/productive-ui/blob/7448ec272babd0c17f96f9b51a94189e369115f0/evidence/v08/native-cold-22-refinement2/visual-inspection.json).

The before and after screenshots come from actual native operation. The screenshot records and accessible hierarchies retain the tapped result, destination, Back steps, existing-work shortcut, keyboard entry, saved record and cold reopen.

## Records and complete values

| Record | Original ID retained through upgrade and edit |
| --- | --- |
| Exhibition `轉角留白 / The Pause Around the Corner — 角の余白` | `43AE50A5-95F9-4590-8310-C57AE32301C7` |
| First artwork `折返的風 / Returning Wind` | `1A6E22D9-8381-4DAB-A7EC-5A82C2FB12DC` |
| Second artwork `沒有港口的船 / A Boat Without a Harbour` | `4530AD4E-259D-49AE-8533-8F2326BE8A8E` |

Both artworks remain children of the same exhibition ID. The saved navigation path records that exhibition followed by the exact selected work ID.

The read-only comparison records every original and saved title, venue or artist, reflection, exhibition date, ID, parent relation, native navigation route, saved query and any draft. All native Documents snapshots are retained alongside that comparison.

The exhibition retains its complete 41-character title, 11-character venue, 770-character reflection and original date. The first artwork retains its complete 123-character composed note. The second artwork's original composed note has 114 characters. Its complete replacement title is `沒有港口的船 / A Boat Without a Harbour — 再看一次`, its artist is `何映庭 / Elina Ho・聲音：梁禾`, and its composed note has 206 characters. All twelve snapshots retain one exhibition and two artworks. The edited save and cold reopen snapshots contain no drafts.

The JSON comparison includes the full expected and actual strings side by side. [Saved immediately after edit](https://github.com/susuky/productive-ui/blob/7448ec272babd0c17f96f9b51a94189e369115f0/evidence/v08/native-cold-22-refinement2/runs/47575166172/data/after/after-edited-saved/afterlight.json) and [cold reopen data](https://github.com/susuky/productive-ui/blob/7448ec272babd0c17f96f9b51a94189e369115f0/evidence/v08/native-cold-22-refinement2/runs/47575166172/data/after/after-edited-cold-reopen/afterlight.json) expose the original native record values.

## Build and source provenance

| Item | Revision or path |
| --- | --- |
| Frozen before delivery | `f89bfce1a586ad13461b51cdc29d7928a6c8df9c` |
| Before application/project source | `fb80feae04e2946e4426e25ffc0b042e3e6dfaa8` |
| Initial D1 application change | `ff7cd1dd5d9e4a1fb4c8c154b518e5d15f63b01c` |
| Tested native build | `6381df470528043050962150be770a3fd299763a` |
| Portable application source | `evidence/v08/native-cold-22-refinement2/source/Afterlight-source/` |
| Complete application diff | `evidence/v08/native-cold-22-refinement2/changes/AfterlightApp.patch` |

The delivered Simulator ZIP is copied from the tested native run's original build archive. The complete portable source ZIP contains the same application, project, build scripts and test source. Its README and operational note are updated for this delivery.

## Original failures retained

The first three native runs remain in the evidence set. They record controller readiness failures, a Simulator clipboard timeout, and a native automation clearing error. [Original run classification](original-run-classification.md) explains the observed failure in each run and the exact recovery. The original unsuccessful inputs, accessible hierarchies, screenshots and raw outputs remain available.

| Native run | Actual result retained |
| --- | --- |
| [47568402917](https://github.com/susuky/productive-ui/actions/runs/47568402917) | Build passed. Fixed one-second readiness delay ended in connection refused before XCTest. The old continue-on-error setting made the workflow green. |
| [47569559787](https://github.com/susuky/productive-ui/actions/runs/47569559787) | Before 2/2 passed. After controller health timed out before XCTest; workflow failed. |
| [47572409743](https://github.com/susuky/productive-ui/actions/runs/47572409743) | Before 2/2 passed. After recorded a clipboard timeout and an incomplete native clear; complete-input assertion failed before save. The original saved work remained unchanged and its unfinished edit remained a draft. |
| [47575166172](https://github.com/susuky/productive-ui/actions/runs/47575166172) | Before 2/2, after 2/2 and largest-text 1/1 passed. Cleanup and artifact retention completed. |

The original loopback-startup log did not identify its exact blocking operation. The later runs record successful readiness after the binding change. The two after-case recoveries changed controller and native gesture handling; application source remains the initial D1 implementation.

Three JavaScript orchestration parse failures are also recorded: one during setup and two during final packaging preparation. Each occurred before a nested command executed.

The original archives are listed by path and byte size in `publication-manifest.json`. Full xcresult bundles and recordings remain in those archives; selected readable attachments, complete data snapshots and raw stage logs are in the public evidence paths.

## Repository verification

The required `python3 scripts/check.py` gate returned exit code 0. Its existing historical-snapshot broken-link warnings remain in `evidence/v08/native-cold-22-refinement2/final-repository-check.log`. The application source and original native harness are unchanged after the successful build; the UI-only runner wrapper passed `bash -n`.

## Delivery

- [Simulator App ZIP — 965,299 bytes](https://raw.githubusercontent.com/susuky/productive-ui/7448ec272babd0c17f96f9b51a94189e369115f0/evidence/v08/native-cold-22-refinement2/downloads/Afterlight-simulator.app.zip)
- [Complete portable source ZIP — 26,475 bytes](https://raw.githubusercontent.com/susuky/productive-ui/7448ec272babd0c17f96f9b51a94189e369115f0/evidence/v08/native-cold-22-refinement2/downloads/Afterlight-source.zip)
- [Exact source directory](https://github.com/susuky/productive-ui/blob/7448ec272babd0c17f96f9b51a94189e369115f0/evidence/v08/native-cold-22-refinement2/source/Afterlight-source)
- [Application diff from the frozen baseline](https://github.com/susuky/productive-ui/blob/7448ec272babd0c17f96f9b51a94189e369115f0/evidence/v08/native-cold-22-refinement2/changes/AfterlightApp.patch)
- [UI-only operational handoff](UI-ONLY-OPERATIONS.md)

The asset revision is `7448ec272babd0c17f96f9b51a94189e369115f0`. Package documentation changes after the tested build are limited to README and OPERATIONS. The final evidence/documentation commits skip a redundant native workflow; the recorded native execution above remains the product build and test result.

`OPERATIONS.md` supplies the bundle identifier, native environment, clean installation commands and instructions for a reviewer-owned XCTest host. [publication-manifest.json](publication-manifest.json) lists every public delivery path exactly. Larger raw assets are under `evidence/v08/native-cold-22-refinement2/`.

The independent phase 1 decision remains sealed at `b94f65945e44b718a17b30c43283c4c75669cf75`: **97/100, daily adoption Yes, world-class Yes**. This builder record does not assign a new product score.
