# A14 / P9 / G9 — frozen builder handoff

**Source freeze: 2026-12-05T17:34:55.994Z.** A14 makes the existing coffee provenance entry easier to find. P9 fixes the narrow long-note roster and preserves course selection through search and filtering. G9 gives the equipment lending form and populated ledger one coherent visual treatment while retaining G8's historical-note behavior.

The independent A13/P8/G7/H25 review remains sealed at 2026-12-05T16:43:55.071Z. This document records implementation choices and verification; the original criterion ledger and adoption judgments remain in [the sealed review](../ordinary-cold-24/index.html).

## Frozen candidates

| Candidate | Baseline | Preview |
| --- | --- | --- |
| A14 — 回甘 | A13 | [Open A14](../../../studies/current-input/new-product/refinement-14/app/index.html) |
| P9 — 土間 | P8 | [Open P9](../../../studies/plain-brief-pottery/refinement-9/app/index.html) |
| G9 — 借光 | G8, including its historical-note correction | [Open G9](../../../studies/plain-brief-gear/refinement-9/app/index.html) |

The exact owned source paths and freeze record are in [frozen-candidates.json](frozen-candidates.json). The builder used Productive UI revision `30618517c06e83e094aae76712bcd64a9c007d35`, beginning after the independent review seal. Read material included its main skill, art direction, typography, refinement, frontend engineering, layout, interaction, quality frontier, measurement instructions, and pinned audit/measurement scripts. [Initial exposure](raw/exposure.json) and [the later G9 scope authorization](scope-extension-G9.json) retain the sequence.

## A14: move a useful existing entry

The first task was to find and edit a bean's origin and roaster while retaining the complete tasting note and recipe. A13 put the existing “豆子資料” disclosure after the brewing fields. At 1024×768, its top was **696.78px into the editor's scrolling body**; it started outside that body's initial visible region.

A14 places the same disclosure immediately after the bean name and calls it “產地與烘豆店”. Its top is now **194.80px into the body**, visible on initial entry. The disclosure starts closed, so brewing fields remain prominent. The form retains the same field names, input controls, recipe, rating, flavor tags and data model.

The first implementation left optional metadata automatically open during editing. The rendered result pushed the brewing controls down. That intermediate was rejected and its screenshots retained. The final version adds one disclosure click when editing provenance; the existing summary occupies its height earlier in the recipe path. At 1024×768 the normal dose field remains visible at y=477.39px. The deliberately small change does not reinterpret the strong A13 review as a defect.

Evidence:

- [Before and after measurements with full original field values](A-provenance-before-after.json)
- [A13 at 1024](A13-1024x768-original-editor.png) and [final A14 at 1024](A14-final-1024x768-editor.png)
- [Final operations at all five viewports](A14-final-operations.json)
- [Final 1024 editor at 2×](A14-final-1024x768-editor-2x.png)

Actual native actions covered opening provenance, retaining full fields, saving at all five sizes with doubled text, an offline note edit and reload, archive → Undo, “照這杯再沖”, a full-length new tasting note, pause → reload → resume, and saving the new cup. The inherited recipe and provenance were exact; the new cup began with an empty tasting assessment, then retained the authored draft.

The final backup contains nine cups: the original eight IDs and fields, one deliberate original-note edit, and one newly authored cup with its own ID. A fresh context removed its native sample entries, imported the actual downloaded backup, and exported again. Recursive comparison of all note fields and IDs returned **zero differences**. [Journey result](A14-adjacent-offline-preservation.json), [fresh restore result](A14-native-fresh-roundtrip.json), and [complete native backup](A14-final-backup.json) contain the details.

## P9: preserve both scanning and full reading

The original long roster note became a narrow column at tablet width. At 1024×768, P8 gave the note **135.39px** and the complete row was **1210.25px** high. With doubled text, the note paragraph's content box narrowed to roughly **42.73px**. Reading a multilingual paragraph in that shape was the concrete failure.

P9 switches the roster to stacked rows when its own available inline width is small. Names and phone numbers stay together, actions remain beside them, and the complete note uses the remaining row width. An `em` container threshold also responds to enlarged type; relative units in container queries use the query container's computed values ([CSS Containment specification](https://www.w3.org/TR/css-contain-3/#size-container)). The normal wide desktop table is retained.

A first expanded-only pass made the 1024 note **582.36px** wide and reduced the full row to **439px**. Three students with the same full original note still produced a slow default scan. The final native disclosure therefore shows a two-line preview within the existing note cell, with a small plus indicator. Opening it reveals the complete note at the improved width; the same control collapses it. Short notes stay directly visible. Persisted text is unchanged.

| Viewport | P8 complete row | P9 default row | P9 expanded row |
| --- | ---: | ---: | ---: |
| 1440×900 | 606.50px | 110.56px | 606.50px |
| 1024×768 | 1210.25px | 176.50px | 439.00px |
| 390×844 | 676.69px | 176.50px | 649.00px |
| 320×568 | 781.03px | 193.28px | 744.53px |
| 390×420 | 676.69px | 176.50px | 649.00px |

Every row in that comparison carries the same original note. The multi-student scan used two additional authored student names and native form entries, each retaining the full original note. The three names, phones, previews and actions can now be scanned together after scrolling to the first row.

- [P8 original three-student scan](P8-original-three-notes-scan-1024.png)
- [P9 final three-student scan](P9-final-three-notes-scan-1024.png)
- [P8 doubled reading column](P8-1024x768-2x-reading-line.png)
- [P9 expanded doubled reading column](P9-comparison-1024x768-2x-reading-line.png)
- [Complete before/after geometry](P-roster-before-after.json)
- [Final closed/open views and exact full text](P9-final-roster-verification.json)

The selection change preserves the current compatible course during typing and filtering and remembers it through an empty search result. Clear-search, empty-result → clear, “有名額”, “有候補” and “全部” all returned the original course ID `cmxalr14x0`. Native Enter opened the note disclosure. The editor contained the exact full note, and an actual save under doubled text left all exported fields unchanged. [Selection and data record](P9-final-selection-and-data.json).

The main continuity journey edited the original student's note, cancelled the registration and used Undo, promoted a waiting student and used Undo, then saved another note line offline and reloaded. Its seven classes and 24 people retained every ID and nested relationship except the deliberate note addition. The final native backup was imported into a fresh empty context and downloaded again with **zero field differences**. The separate multi-student scan dataset also exported with zero unexpected differences. [Adjacent/offline result](P9-adjacent-offline-preservation.json), [final native restore](P9-final-native-roundtrip.json), [main backup](P9-final-backup.json), and [three-student scan backup](P9-scan-backup.json).

## G9: a composed lending desk

G8's empty view placed a plain wide borrower form beneath a small page title. Two visual directions were rendered with identical markup and identical native data. Direction A gives the opening title and borrower form separate balanced desktop columns. Direction B centers a larger horizontal form. The chosen A direction makes the start of a lending task more deliberate and carries its warm paper, dark green rules and brass equipment silhouettes into the populated ledger.

The mobile form remains a direct vertical sequence: borrower, then choose equipment. Existing navigation, search, loan actions, complete names, dates and return controls keep their positions in the task. The populated ledger uses stronger column boundaries and consistent equipment marks. The implementation changes CSS and the candidate cache name; **G8's app.js is unchanged**.

- [G8 empty view](G8-empty-first-look.png)
- [Direction A, empty](G9-alternative-a-empty-1440.png) and [populated](G9-alternative-a-populated-1440.png)
- [Direction B, empty](G9-alternative-b-empty-1440.png) and [populated](G9-alternative-b-populated-1440.png)
- [Selected mobile entry](G9-alternative-a-empty-390.png)
- [Decision record](G9-visual-decision.json)
- [Final 1024 entry at doubled text](G9-final-heading-1024-2x.png)

The first 48px desktop heading wrapped awkwardly at 1024 with doubled text. Its final desktop size varies from 40 to 48px, yielding a measured 80px heading in the 1024 doubled view. Both original and corrected images remain published.

The preservation check started from a genuinely empty G9 context and used actual controls to create a two-item loan with the original full multilingual names and handoff note. It then returned only the camera, used Undo, returned the camera again, and reloaned it to the second borrower. Editing the original loan's note succeeded on desktop and at 390×420 with every HTMLElement's text enlarged. The short-screen edit was saved offline and survived reload.

The final native data retained the original loan ID, both equipment IDs, the camera's first return date, the recorder's outstanding status, and the second loan's camera relationship. Only the intended original note changed. A fresh empty context imported the downloaded file and exported it with **zero differences** across all gear and loan fields. [Desktop edit comparison](G9-historical-desktop-preservation.json), [full history/offline comparison](G9-historical-full-preservation.json), [fresh restore](G9-native-fresh-roundtrip.json), and [native backup](G9-final-backup.json).

## Measurement and failure accounting

The five viewports were 1440×900, 1024×768, 390×844, 320×568 and 390×420. Full measurements retain screenshots, original body text, native downloaded files and passive click/input/change/submit/focus/key events. No browser storage was rewritten by the harness and no evaluation invoked application logic.

Each enlargement snapshot records every HTMLElement, including HTML, before and after individual font-size and line-height requests. Every recorded font size doubled. Every originally numeric line height doubled. Native appearance was retained. For an original `normal` line height, the harness requested twice a documented 1.2× font-size surrogate. Chromium continues to report `normal` for native SELECT line height; the ledger retains original value, requested numeric value, actual computed value, font and geometry. These controls were operated in their native appearance.

The [font coverage ledger](font-coverage-ledger.json) links all 57 original snapshots. G9 loan-list and history-list snapshots were each measured after their own DOM was rendered. The intermediate navigation captures are also retained. On small doubled views, the existing horizontal navigation initially clips the far edge of a neighboring tab within its scroll strip; native navigation to Gear and History reveals and activates the target. The document itself has no horizontal overflow in the measured states.

Pinned interface audits produced no findings in the measured default and active states. The final G9 active editor's save button occupies x=220.98–369 and y=342.20–402 within the 390×420 viewport. [Active editor audit and geometry](G9-final-active-editor-validation.json). The changed JavaScript and service-worker files passed syntax checks. [Syntax results](final-syntax-checks.json).

Four browser-harness probes failed and were corrected with original evidence retained: the intermediate A14 cached script, A's accessible save-name mismatch, a nonexistent P audit root, and an assumed P selected CSS class. Their exact errors and corrections are in [failed-probes.json](failed-probes.json) and [the original operation trace](raw/operations.jsonl). The initial byte-order comparison of A's JSON was also corrected to recursive field comparison; original and corrected results are both published.

The first repository check encountered another agent's unfinished report links. Its later run passed after those files were published. [Initial full output](repo-check-initial.txt) and [settled full output](repo-check-settled.txt) preserve both outcomes. The [final publication check](repo-check-publication.json) is recorded separately.

## Publication and cleanup

[publication-manifest.json](publication-manifest.json) enumerates the original evidence and published copies. [release-manifest.json](release-manifest.json) gives the exact owned paths for handoff. Native backups have short aliases above, while their original downloaded filenames remain available in the manifest.

All 16 owned browser contexts and the browser were closed. The worker then exited 0 after its stdin was closed, and its output was fully drained. [cleanup.json](cleanup.json) records the owned process result. The shared documentation server remained running. Candidate sources are frozen at the time above; repository index and commit actions remain with the parent.
