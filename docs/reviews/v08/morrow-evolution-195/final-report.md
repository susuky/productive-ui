# Morrow evolution195 — original artwork workflow

Final source: [refinement3](../../../studies/morrow-press/refinement-3/index.html). It preserves the artwork-relation repair in [refinement2](../../../studies/morrow-press/refinement-2/index.html), and adds original SVG intake in the existing Details Artwork row. The native workspace still uses format version1 and storage key morrow-press-v1.

[Cold194](../morrow-cold-194/phase1-sealed.md) remains sealed at **62.5/100 for refinement1**. Its original source, full corpus, actual failures and grade remain unchanged. This implementation handoff assigns no new grade.

## Actual problem and change

Cold194 imported two original jobs with complete SVG artwork. The old Details selector listed only demo artwork, so editing contact and applying Details replaced a valid imported art key with an empty string. Save/reload then reached replaceAll on missing artwork and could no longer render the workspace.

Refinement2 derives choices from the actual artworks map and preserves the selected reference during other-field edits. The original failing files now open with the complete queue and fields. Missing artwork appears in the existing preview/status area and opens Details, where the operator explicitly chooses the original. Nothing silently selects another artwork. Pending review resolves labels from workspace data.

Refinement3 places **Add SVG** beside the existing Artwork select. The native file picker reads the complete original text and stages it until Apply. The filename is the visible native option and key; a duplicate name receives a readable numeric suffix. Apply commits the staged artwork and pending job together. Closing Details or pressing Escape leaves the entire workspace unchanged. No new action row, file format, storage key or custom Undo manager was added.

## Full original-workload verification

The preserved refinement2 run contains **29 complete native comparisons**, including the exact original2-job input, complete saved-plus-pending fixture, matched before/after contact edit, Save/reload, independent fresh import/reexport, both observed broken files, explicit recovery and whole-field native Undo/Redo.

The actual refinement1 failure reproduced twice as Cannot read properties of undefined (reading 'replaceAll'). Its raw native exports and screenshots remain. Refinement2 keeps tide-original after contact-only Apply and Save/reload, with both original SVG strings and every other original field intact.

Both broken files were imported unchanged before repair. Invalid Apply left the entire workspace unchanged. Explicit artwork selection changed only the selected pending art reference. In the later reload-failure file, the already-observed duplicate ink and blank due date remained until the operator selected Coral and2026-12-12 in the existing controls. Those explicit edits are recorded separately; the source did not silently change them.

[Candidate2 complete proof](../../../../evidence/v08/morrow-evolution-195/candidate2-verification.json) and [preserved checkpoint](candidate2-checkpoint.md) document that stage.

## Native original SVG intake on final3

The final run starts from a blank native workspace and uses **New**, real file chooser actions, Details Apply, native fields and Save. It selects both original194 SVG files:

| Original file | Complete bytes | Original194 job | Native New job | Native artwork key |
|---|---:|---|---|---|
| operator-original-tide.svg |781| LF-2601 | MP-1043 | operator-original-tide.svg |
| operator-original-garage.svg |725| LF-2602 | MP-1044 | operator-original-garage.svg |

The native New IDs and filename artwork keys are the only identity changes needed for new jobs. All other saved and pending fields match the complete original194 records, including multilingual notes, original line breaks, production decisions, quantities, stocks, colours, dates, contact and email. The four seed jobs and their four artwork strings remain exact.

The complete saved-plus-pending export is **16,465 bytes**, containing **6 saved jobs,2 pending jobs and6 artwork entries**. Each SVG is compared as complete UTF-8 bytes against its original file. Native export, first Save/reload and independent blank-profile import/reexport/reload compare entire objects and exported files. Contacts and notes have native whole-field Undo/Redo evidence.

Both close and Escape cancellation routes compare the complete workspace and exported bytes against the untouched seed export. The second file chooser is also activated through keyboard Enter. A separate final3 regression imports the original194 two-job native file, changes contact only, saves and reloads while retaining tide-original and both original artwork strings.

[Final SVG native verification](../../../../evidence/v08/morrow-evolution-195/svg-verification-svg-qualified.json), [natural New identity mapping and full Undo traces](../../../../evidence/v08/morrow-evolution-195/native3/svg-qualified-native-new-job-identity-mapping.json), and all raw exports under evidence/v08/morrow-evolution-195/native3 retain the complete comparisons.

## Text sizing and actual views

Matched before/after text sizing uses the exact full saved-plus-pending fixture, a1440×1000 viewport, root16px, zoom1, DPR1 and an unchanged240px queue. Every visible element font and every finite line height doubles through a head stylesheet. Native normal line height is reported as unknown; it is not fabricated as a numeric value.

| Control at true2× | Before1 control / text room | After2 control / text room | Actual glyph ink |
|---|---:|---:|---:|
| Search jobs |44 /19.6px|58 /33.6px|26px|
| All jobs |40 /15.6px|56.375 /31.975px|24px|

The original filter visibly clips; the repaired control displays the complete words. Normal-size heights remain44px for search and41.375px for filter.

Final3 desktop,390px and320px Details screenshots show Add SVG beside Artwork. At390px normal size the selected original filename is fully visible. The320px native selector shows a shortened visible filename while its complete value remains intact; Add SVG and Apply stay visible. The separate390px true2× inspection verifies that the existing Artwork row remains within the viewport, the focused Add SVG action is fully visible and its text fits. Exact metrics are in [the control proof](../../../../evidence/v08/morrow-evolution-195/svg-control-390-true2x.json).

[Actual screen-view ledger](screen-view-ledger.md) records the opened images, including complete original artwork and the final cold run.

## Final3 whole-browser cold replay

The final run confirms the prior Chrome profile has no running process and ports24394/24395 are closed. It launches a new Chrome on the existing original-intake profile, confirms all pages start at about:blank, sets offline mode there, and only then navigates to refinement3. No server is started during this run.

The first navigation is served by the exact refinement3 service worker. Cached index.html, styles.css, app.js and seed.json are compared in full against the final source. The cold native export matches the entire16,465-byte pre-close workspace, including both pending records and all6 artwork strings. Both original SVGs open from their complete stored text, and Details retains each filename.

The operator then saves MP-1043 while offline and reloads. Its pending values become saved, MP-1044 remains pending, and all other jobs and SVGs remain exact. Entire-object and exported-byte comparisons pass after reload. [Cold verification](../../../../evidence/v08/morrow-evolution-195/svg-cold-verification.json) contains event order, source checks, original-image checks and service-worker responses.

## Retained failures and verification boundary

The first native verifier completed all native journeys and stopped in its last layout measurement when it attempted to parse Chrome's literal normal line height as a float. The original failure-qualified.json, process log, screenshots and native outputs remain. A layout-only continuation recorded native normal as unknown, measured actual glyph ink and completed the same before/after comparison; it did not rerun the completed native chain.

Native process3564413 exited1 with that harness error. Layout continuation3576584 exited0. Final SVG intake3599117 exited0 with an empty error log. Later text-control and cold outputs are linked directly above. No page errors occurred on final3.

JavaScript syntax checks for both new app.js and sw.js passed when each source was created; final source equality checks establish that those exact files remain frozen. Focused local links are checked during this freeze. Root owns the single shared full-repository release gate.

## Delivery and cleanup

[Source manifest](source-manifest.md) identifies all10 files in the two new source directories, complete pre/postimages and both exact patches. Only app.js, index.html, styles.css and sw.js differ from the preceding source in each version; seed.json stays exact.

The freeze records all evidence before removing only completed task-owned Chrome profiles under .artifacts/morrow-evolution-195/profiles. Original fixtures, native downloads, all failures, source snapshots, screenshots, logs and sealed194 evidence remain. Cleanup verifies no owned profile processes, closed ports24394/24395, live shared19544/PID3307356 and df -P / capacity below80%. The [freeze record](../../../../evidence/v08/morrow-evolution-195/freeze.json), [cleanup result](../../../../evidence/v08/morrow-evolution-195/cleanup.json) and [evidence inventory](../../../../evidence/v08/morrow-evolution-195/evidence-inventory.json) give exact final paths and counts.
