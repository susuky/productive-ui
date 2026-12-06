# Training Atlas refinement 40

Builder verification completed on 2026-12-06. The candidate fixes all three deductions from the sealed daily-cold-38 review using its original multilingual inputs and native records. Root owns integration and release.

## Result

| Deduction | Reproduced baseline | Final candidate |
| --- | --- | --- |
| Meal amount 0.75 clips at 390 × 420 with genuine 2× text | Native input stays the string 0.75; glyph width 63.488 px exceeds available content width 54 px. | Amount and unit stack as enlarged text needs room. Content width is 280 px; complete 0.75 is visible and Save remains available. |
| Long workout title occupies first short-height viewport | Header height 203.672 px; first exercise y=344.672, below navigation. | Header height 81.188 px; first exercise y=206.188 and block bottom y=307.188, above navigation y=335.594. Existing disclosure reveals full original title. |
| Changed meal returns without explanation | Exact changed note reappears with no restored cue. | Existing date/meal summary shows 已恢復草稿 / Draft restored / 下書きを復元しました. Discard restores saved record and removes cue. |

Focused tests pass 67/67; typecheck and production build exit 0. First candidate 63/66, its complete source/build and screenshots remain. All 12 native record identities and relationships survive. The final complete native backup equals the backup downloaded after fresh browser sign-in.

## Inputs and provenance

Baseline source is current Atlas36 deployed by release38. The isolated dist-before directory copies .artifacts/atlas-refinement-36/dist-integrated-actual. Actual application source was read only and copied into isolated source-before and source. The original synthetic fixture was copied through SQLite's native backup operation from the independent daily-cold-38 review.

Original sealed report, rubric and inputs remain unchanged. The evidence directory preserves:

- original-atlas-29-meal-short-2x-scrolled.jpg and JSON, the independent clipping failure.
- original-atlas-28-meal-edit-short-2x-text-metrics.json, including its original 450/450 enlarged elements.
- original-atlas-43-workout-short-2x-revisit.jpg and metrics, the independent title failure.
- original-atlas-33-close-unsaved-meal.jpg and original-atlas-34-reopen-draft.jpg.
- original-original-inputs.json and original-reproduction-details.json.

Synthetic login is daily.cold.38; owner is 233028e4-f67d-49b2-a7b9-b98679de0953. The complete workout title is “週日力量｜Sunday strength｜日曜の記録 38”. The food name is “香菇豆腐飯｜Mushroom bowl｜きのこご飯 38”. The amount stays 0.75 serving. Both complete multilingual notes, including original correction paragraphs and end markers, were used without shortening.

## Implementation

Five production files and one existing test change:

1. apps/web/src/pages/Nutrition.css: quantity columns use an em-based minimum responding to actual text size. Amount/unit fields use 8 px vertical and 12 px horizontal padding and minimum 44 px target. At ordinary text size the controls can remain adjacent; enlarged text gets a full row.
2. apps/web/src/pages/Training.css: at width at most 760 px and height at most 500 px, collapsed title uses one line, date/status stay together, header/action spacing reduces. Existing Add button padding tightens so the adjacent recorded-set disclosure remains on one line.
3. apps/web/src/pages/Training.tsx: existing title overflow measurement reads CSS line count. Date/status share a span. Complete title remains in the heading and existing disclosure expands in place.
4. apps/web/src/lib/nutrition.ts: expose whether loaded state came from a saved local draft, excluding an already committed cleanup state.
5. apps/web/src/pages/Nutrition.tsx: show restored state in the existing summary's status surface. No instruction row is added.
6. tests/nutrition-ux-drafts.test.ts: test changed-note close/reopen, restored cue, complete saved-record equality, and discard/reopen.

Auth, server, schemas, calculations and backup code have no changes.

## Matched visual evidence

Before, first-candidate and after groups use the original records at desktop 1440 × 900, phone 390 × 844, short phone 390 × 420, and short phone with genuine 2× text. The existing skills/productive-ui/scripts/text-enlargement.mjs helper doubles actual font size and numeric line height. DPR stays 1. Metrics retain every initial and observed element plus font, line-height and appearance mismatch results.

The matched final meal capture records 454/454 enlarged elements; final workout capture records 638/638, with no enlargement mismatches. Counts follow each actual DOM. The independent 450/450 original result remains separately preserved.

| Evidence | Baseline | First candidate | Final |
| --- | --- | --- | --- |
| Desktop meal | before-02-meal-desktop.* | first-candidate-02-meal-desktop.* | after-02-meal-desktop.* |
| Phone meal | before-03-meal-phone.* | first-candidate-03-meal-phone.* | after-03-meal-phone.* |
| Short meal | before-04-meal-short.* | first-candidate-04-meal-short.* | after-04-meal-short.* |
| Short genuine 2× meal | before-05-meal-short-2x.* | first-candidate-05-meal-short-2x.* | after-05-meal-short-2x.* |
| Original 650 px scroll | before-06-meal-short-2x-scrolled.* | first-candidate-06-meal-short-2x-scrolled.* | after-06-meal-short-2x-scrolled.* |
| Centered amount | before-06c-quantity-visible.* | first-candidate-06b-quantity-visible.* | after-06b-quantity-visible.* |
| Close/reopen | before-07-* / before-08-* | first-candidate-07-* / first-candidate-08-* | after-07-* / after-08-* |
| Desktop/phone/short workout | before-09-* through before-11-* | first-candidate-09-* through first-candidate-11-* | after-09-* through after-11-* |
| Short genuine 2× workout | before-12-workout-short-2x.* | first-candidate-12-workout-short-2x.* | after-12-workout-short-2x.* |

First candidate fixed amount width and title hierarchy but left the completed-set disclosure wrapping. Final button padding puts the full first exercise above navigation. Amount content width grew 54 → 256 → 280 px; field height fell 93.203 → 69.203 px.

After-13-full-title and after-14-title-collapsed show the full title and compact view. After-31 through after-33 and after-title-keyboard.json verify Enter expansion, Space collapse, retained focus and visible focus. After-22-draft-restored-short-2x shows the readable restore cue in the existing summary at genuine 2× text.

## Actual UI operations

All actions, errors and corrected follow-ups remain in actions.ndjson.

- Open workout, verify full note and 52-minute duration; enter independent cancellation text, cancel and reopen exact saved note.
- Open completed squat group and actual third-set editor at genuine 2× text.
- Save third set as 75 kg × 4, export native backup, reopen values, then save original 72.5 kg × 5.
- Press Save progress, reload, confirm active session and export.
- Use More actions → Finish, return to history, reopen completed workout.
- Close/reopen exact changed meal note; observe cue; use existing Discard draft confirmation; reopen original full note with no cue.
- Save full original corrected meal note and 0.75 at 390 × 420 genuine 2× text using actual Save meal.
- Sign in in a fresh isolated browser, reopen completed workout/all five sets and full meal, then export.

Each export uses Settings → Data → Create backup → Download. Actual downloaded .atlas bytes and complete parsed objects are retained. Parsing reads the existing bundle structure and adds no format or verification mechanism.

## Complete native comparison

Native-comparison.json recursively compares full objects with types, strings, values, nulls, arrays, identities and relationships. Native-complete-differences.json retains the complete unfiltered before/final difference, including existing native export metadata. The original independent parsed bundle equals before-native.json exactly.

| Stage | Backup ID | Snapshot revision | Records |
| --- | --- | --- | --- |
| Original/reproduced before | fd233543-6571-49e3-9188-e0314ba15570 | 17 | 12 |
| Third set saved as 75 × 4 | e0c80cc0-7ee7-4e6a-85d8-d4f589ff6e1a | 18 | 12 |
| Third set restored; Save progress | 1fbb9ae2-a0e2-44d8-ac9f-16e1463b534f | 19 | 12 |
| Finish and meal Save | 1b84e0ef-afe7-4ea8-acba-85dbd2c94f4d | 21 | 12 |
| Fresh sign-in export | Same complete bundle as final | 21 | 12 |

All record IDs/order, block-to-session/exercise and five set-to-session/block/exercise links remain exact. Food source/version/item/measurement/contribution links remain exact. Every meal calculation field remains exact, including incomplete nutrient values, rational quantities, contribution metadata and units. Totals remain 405 kcal, 21 g protein, 51 g carbohydrate and 14.25 g fat.

Every non-session record's complete data object equals baseline. Session data equals baseline after accounting for actual Finish. Expected changes:

- Session e9e034ad-e4e6-447b-ab62-cfd53537a158: status active → completed, recordedAt added as 2026-12-06T03:53:29.308Z, revision 3 → 4, updatedAt becomes 2026-12-06T03:53:29.703Z.
- Third set b37d43d2-52ac-458e-aa79-236232fff11a: values 72.5 × 5 → 75 × 4 → 72.5 × 5, revision 2 → 3 → 4, final updatedAt 2026-12-06T03:52:21.647Z. All final data equals original.
- Meal ff7bd344-48fc-4346-a367-38780daadb72: revision 2 → 3, updatedAt 2026-12-06T03:54:25.056Z. Complete data stays exact.
- Native backup export creates its usual IDs, timestamps, parent links, lengths and existing format metadata as revision advances; raw bundles and unfiltered diff preserve it all.

Save progress leaves the entire session object equal to baseline, including revision/status. Fresh sign-in yields the exact final bundle. Full title/notes, string decimal 0.75, numeric duration 3120, original null/absent values, IDs and calculations stay exact.

## Validation and first failures

Run from .artifacts/atlas-refinement-40/source:

    node --experimental-transform-types --test tests/nutrition-disclosure-ui.test.ts tests/nutrition-ux-drafts.test.ts tests/training-mobile-hierarchy.test.ts tests/training-save-planned.test.ts
    npm run typecheck
    npm run build -- --outDir ../../../dist-candidate

Results: 67/67 tests, typecheck exit 0, production build exit 0, 1069 modules. Validation/results.json and full logs retain results. Patch passes git apply --check against isolated source-before. Actual-source-preconditions-final.json records all six actual originals still equal source-before, and all candidate files equal delivered source-after. Dist-frozen equals final tested dist-candidate by direct byte comparison.

Retained first failures:

- First candidate 63/66: unconditional status wrapper changed existing summary text composition. Preserving original plain status when no draft was restored repaired three failures. Existing assertions remain.
- Initial build lacked notice inputs in isolated copy; initial typecheck lacked MCP source. Copy was completed from read-only baseline, retaining original logs.
- First amount measurement used empty computed font shorthand, understating glyph width. Before-quantity.json remains; before-quantity-correct-glyph-measurement.json uses actual font components and records 63.488 px.
- Browser errors include an incorrect guessed field label, attempted edit after closing whole modal, and expecting Finish to stay in editor. Original errors remain; corrected follow-ups use actual labels/navigation.
- Setup encountered occupied port and Python environments without Playwright. Successful owned ports were 21440/21441, browser interpreter /home/nvidia/ping/markword/.venv/bin/python.

An initial dependency symlink caused a transient Vite cache operation before replacement with owned dependencies. Actual application source remained unchanged. All final builds use the owned dependency copy.

## Handoff and cleanup

HANDOFF.md gives exact paths and integration. NEUTRAL-OPERATIONS.md contains original inputs/actions for independent review without outcomes. Start-review-runtime.py creates a private reviewer workspace from original or verified-final fixture.

Browser and all contexts closed. Both owned runtimes stopped; final outputs drained with exit code 0. Ports 21440/21441 are closed; runtime-cleanup.json records details. Root can integrate six-file patch and use dist-frozen with the release38 deployment process.

## Repository documentation check

The final documentation check found no broken links in Atlas40. The retained repository-wide run exited 1 for missing copied static assets in ordinary-refinement-40 source snapshots. Root received the exact paths; the owned Atlas40 files and unchanged original report links are complete. See evidence/v08/atlas-refinement-40/validation/repository-documentation.log for the original failure.
