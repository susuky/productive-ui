# Training Atlas: experience 51

## Result

The candidate implements the nine concrete refinements in the [sealed daily-use review](../daily-cold-45/atlas-ui-verdict-sealed.md). The original score remains **88/100**. This delivery records behavior, data retention and visual decisions; it does not assign a replacement score.

The implementation was built from the actual Atlas source snapshot in the owned workspace. The complete authored workout, three original meals and one additional direct-macro meal were entered through native controls. Offline editing, actual persistent-browser close/reopen, and native transfer into an empty workspace passed. The transfer retained 23 record IDs and every data field; its only record-envelope changes were the 23 destination user IDs. The final candidate export, from the same source account, has **zero record-field differences** from the earlier successful entry export.

The integration package contains **13 files**. [source-manifest.json](source-manifest.json) records the exact paths and byte comparisons with the starting actual source. [candidate.patch](candidate.patch), [source-before](source-before) and [source-after](source-after) provide the reviewable implementation. The frozen final frontend is at .artifacts/atlas-experience-51/dist-final-11. Root owns actual integration and deployment. The actual-source comparison in the manifest was observed during that integration; the original before snapshots remain unchanged.

## Decisions and observed result

| Original deduction | Implemented behavior | Evidence |
|---|---|---|
| One-arm Dumbbell Row returned no results | Existing punctuation normalization and word matching now search the existing catalog names and aliases. The returned exercise remains Dumbbell Row. | [Original empty result](../../../../evidence/v08/atlas-experience-51/before-one-arm-search-no-result.png); [working authored query](../../../../evidence/v08/atlas-experience-51/entry-search-2.png); exercise-query test |
| A known meal total required a private food | A new meal opens on four direct nutrient inputs. The existing ingredient path remains beside it. An embedded FoodRevision and quantity of one serving use the existing calculator and record format. No private foods row is created for this meal. | [Direct meal editor](../../../../evidence/v08/atlas-experience-51/final-direct-meal-editor.png); [123 exact field assertions](../../../../evidence/v08/atlas-experience-51/author-to-native-all-123-fields.json) |
| Long note had a tiny inner scroll area | The textarea grows with the complete text. The dialog scrolls as one reading surface, with Save fixed at the bottom on a short phone. | [390×480 note](../../../../evidence/v08/atlas-experience-51/final2-after-short-meal-note.png); [true 2× note](../../../../evidence/v08/atlas-experience-51/final2-after-short-editor-text2x.png) |
| 320 date options owned a row; fourth macro wrapped alone | Date preferences share the normal date row; Today lives inside those existing options. Four values form two balanced columns at 320. Under actual 2× text they use the width needed for complete numbers. | [Before](../../../../evidence/v08/atlas-experience-51/before-narrow-nutrition.png); [after](../../../../evidence/v08/atlas-experience-51/phase9-after-narrow-nutrition.png); [2× summary](../../../../evidence/v08/atlas-experience-51/final-after-narrow-summary-text2x.png) |
| 2× meal title consumed excessive height | A two-line title expands in place through an accessible button. The full title remains in the DOM and the stored record. | [Collapsed](../../../../evidence/v08/atlas-experience-51/final-after-narrow-detail-text2x.png); [expanded](../../../../evidence/v08/atlas-experience-51/final-after-narrow-detail-title-expanded-text2x.png) |
| Paragraphs collapsed and note followed low-priority detail | Compact macros lead into the full note with preserved paragraph breaks. All nutrients and ingredient details follow in existing disclosures. Ingredient quantity appears once and source fragments have no trailing separator. | [Before detail](../../../../evidence/v08/atlas-experience-51/before-phone-meal-detail.png); [after detail](../../../../evidence/v08/atlas-experience-51/final-after-phone-meal-detail.png) |
| Active set looked like a pale block in the dark interface | Direction A uses a quiet dark-green group, a lime side rule, explicit input boundaries and a lime record action. | [Before](../../../../evidence/v08/atlas-experience-51/before-active-phone.png); [A](../../../../evidence/v08/atlas-experience-51/active-direction-a-phone.png); [B](../../../../evidence/v08/atlas-experience-51/active-direction-b-phone.png) |
| All nine recorded sets still offered Save progress | The primary action becomes Complete workout. The existing save transaction includes the pending inputs and session completion. Save progress stays available in More. | [Before](../../../../evidence/v08/atlas-experience-51/before-nine-sets-complete-primary.png); [after](../../../../evidence/v08/atlas-experience-51/entry-nine-sets-complete-primary.png); [completed](../../../../evidence/v08/atlas-experience-51/entry-training-completed.png) |
| Daily note was behind Settings | The same command-bar control now reads Notes. Its detailed accessible name remains available. | [Final phone editor](../../../../evidence/v08/atlas-experience-51/final-h1-settled-phone-training.png); [full note at 2×](../../../../evidence/v08/atlas-experience-51/final-after-training-note-text2x.png) |

The training page's existing main title was also changed from h2 to h1 after axe identified its missing primary heading. All four viewport observations retain exactly the same computed typography, line height, margins and title text. Raw geometric observations are preserved, with a maximum difference of **0.00486565 CSS px** and the explicitly approved 0.5 CSS px comparison tolerance. The exercise headings use h2 immediately below the page h1. Their computed typography and raw geometry were also compared at all four sizes. These semantic changes add no visible row.

## Meal diary hierarchy

The final diary puts the meal name first. When that name exactly matches its one food, the secondary line retains the serving amount and omits the repeated food name. A different single food and every meaningful food in the two-food fixture remain visible with their own quantities. The selected single-day date is shown once in the date control; a range still shows the date on each meal.

With the same original three meals, the first phone row changed from **136.59375 px to 79.796875 px**. At 320 px it changed from **160.59375 px to 103.796875 px**. The [matched phone before](../../../../evidence/v08/atlas-experience-51/phase9-before-phone-nutrition.png) and [after](../../../../evidence/v08/atlas-experience-51/phase9-after-phone-nutrition.png) show the recovered space.

Two additional fixtures were entered through the real ingredient controls in the separate restored account: a differently named single-food meal and a two-food half-serving meal. Their [complete authored input](../../../../evidence/v08/atlas-experience-51/phase9-distinct-food-authored-fixtures.json), [single-food view](../../../../evidence/v08/atlas-experience-51/phase9-distinct-food-1.png), [two-food view](../../../../evidence/v08/atlas-experience-51/phase9-distinct-food-0.png), and [latest native comparison](../../../../evidence/v08/atlas-experience-51/phase9-final-results.json) preserve the full names, notes, quantities and relationships. The final export contains 25 records; the original 23 restored records have zero field differences, and the two added records are nutrition records using the existing foods.

The final diary's [rendered audit](../../../../evidence/v08/atlas-experience-51/phase9-diary-rendered-audit.json) has no findings and its [axe result](../../../../evidence/v08/atlas-experience-51/phase9-diary-axe.json) has no violations or incomplete checks. The full source field comparison also confirms zero differences in the separate 23-record source account.

### Summary precision and root-independent wrapping

The original phase9 screenshot crowded 2,711.15 kcal against 169.55 g. [That failed visual observation](../../../../evidence/v08/atlas-experience-51/phase9-distinct-food-0.png) and the immutable phase9 build used by reviewer55 remain preserved.

The phase10 follow-up uses the same existing 25-record account. Energy displays whole kcal; gram values show at most one decimal. The current six-meal summary reads **2,954 kcal / 183.8 g protein / 355.8 g carbohydrate / 91.8 g fat**. The native records, complete ingredient calculations and detailed amounts retain their original precision. Summary goals use the same display formatter.

The first phase10 layout depended on the root font. A second actual pass kept HTML unchanged while doubling every body descendant's computed font and numeric line height; this reproduced numeric overlap at 390 px. The final v2 uses wrapping flex items whose minimum width follows each unbroken number. Normal 390 keeps four equal columns; normal 320 uses two. With body-only 2× text, both 390 and 320 use two columns. Each enlarged number remains one line inside its own area.

[Root-unchanged before](../../../../evidence/v08/atlas-experience-51/phase10-v2-before-phone-root-unchanged-text2x.png), [390 after](../../../../evidence/v08/atlas-experience-51/phase10-v2-after-phone-root-unchanged-text2x.png) and [320 after](../../../../evidence/v08/atlas-experience-51/phase10-v2-after-narrow-root-unchanged-text2x.png) show the actual difference. [The full v2 result](../../../../evidence/v08/atlas-experience-51/phase10-v2-results.json) includes every per-element measurement, original first observations, numeric geometry, audit and exact native comparison. Four viewports with HTML-inclusive 2× text also passed. The DOM-only progress sizing probe was removed after measurement and created no nutrition target or other record.

### Phase11: first content above the phone navigation

Fresh independent [review55](../daily-cold-55/atlas-ui-verdict-sealed.md) reviewed the frozen phase9 candidate and remains **88/100**. It identified the empty first meal viewport at 390×480 and the long training header at 320×780 with enlarged text. Phase11 responds to those observed views without assigning a new score.

On the nutrition page, the mobile tabs and direct Add action share one toolbar. Mobile labels are Record, Foods, Recipes and Targets, with full accessible names. The existing H1 and meal H2 remain semantic headings and are visually hidden on mobile. The camera action, sync indicator and date controls remain available. Copy Yesterday joins the existing day-options menu. No extra instruction row was added.

On the training page, a long collapsed title uses one mobile line and still expands to its complete text. Recovery and Notes fit in the existing command bar. The complete recovery status stays in the accessible name and expanded panel. The exercise header gives its set count and equipment a full-width line, retaining the existing image, analysis action, reorder control and menu. Numeric inputs retain their original computed font size, line height and dimensions.

| Actual matched state | Before top | Before bottom | After top | After bottom | Bottom-navigation top |
|---|---:|---:|---:|---:|---:|
| First complete meal, 390×480 | 420.390625 | 500.1875 | 288.390625 | 368.1875 | 414.8125 |
| First set, 320×780 at body text 2× | 516.671875 | 753.765625 | 364.03125 | 601.125 | 695.59375 |

All coordinates are CSS px at scrollY=0. The first meal moved upward by **132 px** and is fully above navigation. Add remains at y=68–112 and passes its center hit test. The complete first training set moved upward by **152.640625 px**; its 80 kg, 5 repetitions and RPE 7.5 fields are enabled, fully visible and pass their individual center hit tests. Those fields retain **32 px font / 51.2 px line height / 65.203125 px input height** in both enlarged views.

| Matched before | Final after |
|---|---|
| ![Nutrition before, 390×480](../../../../evidence/v08/atlas-experience-51/phase11-before-nutrition-short.png) | ![Nutrition after, 390×480](../../../../evidence/v08/atlas-experience-51/phase11-after-nutrition-short.png) |
| ![Training before, 320×780 body text 2×](../../../../evidence/v08/atlas-experience-51/phase11-before-training-narrow-body-text2x.png) | ![Training after, 320×780 body text 2×](../../../../evidence/v08/atlas-experience-51/phase11-after-training-narrow-body-text2x.png) |

The phase11 replay used the existing 25 records throughout. It opened Add, camera, every nutrition tab, date options, the complete training title, recovery and daily notes through their real controls. The complete daily note exactly matched its native string. Title expansion retained the whole title and changed its measured height from 58.234375 to 465.875 CSS px. No meal, workout, food, backup or replacement fixture was created.

The final [phase11 result](../../../../evidence/v08/atlas-experience-51/phase11-results.json) has no geometry issues or page errors. Nutrition at 1440×1000, 390×844, 320×780 and 390×480 passed the directional horizontal-overflow check. The body-only 2× pass retains unchanged HTML metrics and complete per-element font/line/appearance measurements. Final training and short-nutrition rendered audits, axe violations and incomplete lists are all empty. Before/after raw database rows and all 25 records match the existing native export with **zero differences**.

The final five-file delta is [from-phase9.patch](phase11/from-phase9.patch), with exact [phase9 preimages](phase11/phase9-before), [final source](phase11/source-after), and [delta manifest](phase11/delta-manifest.json). WorkoutRecovery.tsx was unchanged in phase9, so its preimage comes from the original complete actual-source snapshot. Root owns integration and deployment.

## Active-set choice

Both directions were rendered with the same original first squat set: 80 kg, five repetitions and RPE 7.5, at desktop and phone sizes.

Direction A retains recognizable editable fields and the existing lime focus treatment while bringing the row into the surrounding dark-green palette. Direction B removes the group surface and replaces the field boundaries with bottom rules. At phone size B makes the values read more like static statistics. A provides the clearer editing affordance and is the selected implementation.

| Desktop A | Desktop B |
|---|---|
| ![Dark input group A](../../../../evidence/v08/atlas-experience-51/active-direction-a-desktop.png) | ![Underline fields B](../../../../evidence/v08/atlas-experience-51/active-direction-b-desktop.png) |

## Exact input and native retention

The original authored input remains in the daily-cold-45 evidence directory. The original fixtures and sealed review were not rewritten. The additional full meal fixture is [direct-meal-author.json](../../../../evidence/v08/atlas-experience-51/direct-meal-author.json).

The new entry contains 3 exercises, 1 sessions, 3 blocks, 9 sets, 3 foods, 4 nutrition_records. It preserves the full multilingual names, paragraphs, punctuation, emoji, exercise notes, all nine weight/repetition/RPE triples, meal times and fractional nutrient values. The first workout note was edited by selecting its middle phrase using actual keyboard movement, inserting the replacement and copying the whole result. The direct-meal note received the same middle-edit and complete-copy check offline. The original lunch retained its complete offline addition.

[phase2-resume-results.json](../../../../evidence/v08/atlas-experience-51/phase2-resume-results.json) retains complete expected, selected, copied and reopened strings. [author-to-native-all-123-fields.json](../../../../evidence/v08/atlas-experience-51/author-to-native-all-123-fields.json) records all 123 explicit expected/actual comparisons. No comparison substitutes a character count for the authored value.

The original .atlas files were downloaded through the native backup interface, imported through the native restore interface into an empty account/workspace, reopened through the native UI, and exported again. [phase3-transfer-results.json](../../../../evidence/v08/atlas-experience-51/phase3-transfer-results.json) includes complete source and restored records. IDs, data objects, revision values and timestamps survived exactly. [Record differences](../../../../evidence/v08/atlas-experience-51/entry-native-all-record-field-differences.json) contain only destination userId changes; [header differences](../../../../evidence/v08/atlas-experience-51/entry-native-all-header-field-differences.json) preserve the full native backup-header comparison.

The candidate imported the original 22-record export separately for all matched before/after views. Its [complete comparison](../../../../evidence/v08/atlas-experience-51/matched-original-all-record-field-differences.json) likewise contains only destination userId changes. Every original record data object stayed exact.

The final presentation refinements were then exercised on the existing four-meal account, including direct/ingredient mode return, offline reload and another full browser close/reopen. The complete decoded native body was compared too, including its non-record header entry: [transfer body differences](../../../../evidence/v08/atlas-experience-51/native-complete-body-transfer-differences.json) contain only ownership changes and [final body differences](../../../../evidence/v08/atlas-experience-51/native-complete-body-final-differences.json) are empty. Its latest existing native backup was selected by its own ready status and 23-record summary before download. That export is compared against the earlier same-account source in [final-native-all-record-field-differences.json](../../../../evidence/v08/atlas-experience-51/final-native-all-record-field-differences.json): an empty difference list.

## Layout and accessibility evidence

Matched list, detail and training views cover 1440×1000, 390×844, 320×640 and 390×480. All matched original normal-size nutrition views have no document horizontal overflow. At 320 with true 2× text, document width and scroll width are both 320 CSS px.

At 390×480 normal text, the complete 975-character lunch note has clientHeight and scrollHeight both equal to 1049 px. The final enlarged note reports clientHeight 4475 and scrollHeight 4475. The fixed 2× Save control is located at y=415.80, with height 57.20, within the 480 px viewport.

The 320 true-2× meal header measures 137 px when collapsed and 417 px when explicitly expanded. The layout gives the complete name an intentional reading state while keeping the default detail compact.

Every HTMLElement, including HTML, received doubled computed font size and numeric line height through the shipped text-enlargement helper. Native appearance was retained. New-dialog and new-control observations were saved before reapplication. [text-enlargement-report-index.json](../../../../evidence/v08/atlas-experience-51/text-enlargement-report-index.json) links the complete and incomplete observations without replacing the initial evidence.

auditInterface reported no findings in the affected states. axe-core 4.14.1 reported no violations for the nutrition list, meal detail, short meal editor and final h1 training editor. The original missing-h1 and subsequent h1-to-h3 order findings remain in their initial reports; [the final training report](../../../../evidence/v08/atlas-experience-51/audit-final-h1-training-axe.json) records its resolution.

The full original color-contrast incomplete nodes remain in [contrast-incomplete-complete.json](../../../../evidence/v08/atlas-experience-51/contrast-incomplete-complete.json). [Manual visual review](MANUAL-VISUAL-REVIEW.md) records the actual painted text, backgrounds, focus and fixed actions inspected in the captured states.

## Verification

| Check | Result | Full evidence |
|---|---|---|
| Candidate build | Exit 0 for the final phase11 candidate | [build-10.log](../../../../evidence/v08/atlas-experience-51/build-10.log) |
| TypeScript check | Exit 0 for the final phase11 TSX/CSS changes | [typecheck-07.log](../../../../evidence/v08/atlas-experience-51/typecheck-07.log) |
| Focused behavior tests | Three passed: two meal-total tests and one real-catalog query test | [focused-tests.log](../../../../evidence/v08/atlas-experience-51/focused-tests.log) |
| Full authored entry, offline edit and browser reopen | Passed | [phase2-resume-results.json](../../../../evidence/v08/atlas-experience-51/phase2-resume-results.json) |
| Empty-workspace native transfer and original matched data | Passed; 123 author assertions, 23 new and 22 original records | [phase3-transfer-results.json](../../../../evidence/v08/atlas-experience-51/phase3-transfer-results.json) |
| Four sizes, actual text enlargement and affected-state audits | Passed; initial failures retained | [phase6-final-capture-results.json](../../../../evidence/v08/atlas-experience-51/phase6-final-capture-results.json) |
| Final title semantics, direct-meal display, offline read and same-account native comparison | Passed | [phase8-finalized-results.json](../../../../evidence/v08/atlas-experience-51/phase8-finalized-results.json) |
| Final diary, distinct-food fixtures and newest existing native backups | Passed; source23 unchanged, restored23 unchanged plus two new nutrition records | [phase9-final-results.json](../../../../evidence/v08/atlas-experience-51/phase9-final-results.json) |
| Intrinsic summary sizing, both text-enlargement modes and unchanged 25 native records | Passed | [phase10-v2-results.json](../../../../evidence/v08/atlas-experience-51/phase10-v2-results.json) |
| First complete meal and first complete enlarged set above navigation | Passed; actual matched views, original type dimensions, unchanged 25 records | [phase11-results.json](../../../../evidence/v08/atlas-experience-51/phase11-results.json) |
| Productive UI required gate | Earlier gate exit 0; root runs the final shared gate after integration | [productive-ui-required-check-02.log](../../../../evidence/v08/atlas-experience-51/productive-ui-required-check-02.log) |

The three focused tests protect existing catalog alias behavior, exact fractional nutrients, unknown versus zero nutrients, and stable embedded item/source/measurement identities. The browser replay checks the new input path and existing ingredient path with the actual authored work.

## Preserved failures and corrections

- The initial phase10 width assertion incorrectly required scrollWidth to equal innerWidth. The 1425 / 1440 px desktop scrollbar values and original failure remain; the continuation checks only whether content exceeds the viewport.
- The phase10 v1 layout overlapped at 390 px when every body element was enlarged and HTML stayed unchanged. Its actual failed screenshot remains. The intrinsic v2 layout passed that exact pass and the existing HTML-inclusive pass.

- The first two candidate build attempts exposed missing snapshot folders. Their logs remain. The completed snapshot passed build and typecheck.
- The first phase1 and phase2 runtime attempts used the wrong dist location and reached connection refused before business data entry. The ready worker now uses apps/web/dist and waits for actual listening. The failed runtime workspaces and original reports remain.
- The first resumed visual pass stopped when a broad modal-header selector matched both the coach and meal dialogs. The continuation scopes the meal dialog and retains the first failure.
- The first 320 true-2× summary had overlapping numeric text and a date-options edge at x=326. The intermediate one-column proposal fixed numeric readability but retained the date edge. Both actual screenshots and geometry are preserved. The final date layout and intrinsic macro columns resolve both.
- The baseline completion replay correctly captured Save progress after nine recorded sets, then its harness incorrectly expected Save progress to return to the list. Its failed report remains alongside the successful screenshots. The first shared documentation gate also recorded four concurrent-review broken links; the later required gate passed.
- The first semantic-heading audit exposed the exercise h3 headings below the new h1. They now use h2 with their original class, type size and spacing.
- A phase8 parse stopped after a successful native download because the finite script lacked a struct import. The pure parse continuation retained the download and passed.
- The first phase9 continuation toggled an already-open date menu closed before filling its hidden date input. The scoped resume opened the visible controls and preserved the already successful captures and audit.
- The first fixture export helper selected an older ready backup while the newest job was queued. The current-backup continuation restarted the same owned runtime, waited for the latest existing job, checked its own 23/25-record summary and downloaded it. The stale export and failed assertion remain; no extra backup job was created.
- The first h1 comparison used exact floating-point geometry and stopped on a roughly 0.0042 px entrance-animation difference. The typography was already identical. The continuation waits for finite animations, retains all original numeric values and uses the approved subpixel comparison tolerance.

## Source handoff

| Path | Change | Before / after bytes |
|---|---|---|
| apps/web/src/lib/exercises.ts | modified | 17083 / 17175 |
| apps/web/src/pages/Training.tsx | modified | 121093 / 121567 |
| apps/web/src/pages/Training.css | modified | 25951 / 27867 |
| apps/web/src/components/SetLogger.css | modified | 14297 / 14389 |
| apps/web/src/components/SetLogger.tsx | modified | 81305 / 81537 |
| apps/web/src/lib/meal-totals.ts | added | None / 1065 |
| apps/web/src/pages/Nutrition.tsx | modified | 111291 / 116322 |
| apps/web/src/lib/context.ts | modified | 1512 / 1555 |
| apps/web/src/components/NutritionFields.tsx | modified | 15853 / 15903 |
| apps/web/src/pages/Nutrition.css | modified | 19661 / 26200 |
| tests/meal-totals.test.ts | added | None / 2702 |
| tests/exercise-query.test.ts | added | None / 1275 |
| apps/web/src/components/WorkoutRecovery.tsx | modified | 6555 / 6822 |

Root already integrated phase9. Apply only the five-file phase9-to-final11 delta through the root integration workflow, preserving concurrent actual changes. The total original-to-final package contains 13 paths, including WorkoutRecovery.tsx. Candidate runtime data, browser profiles, private local access credentials and backend snapshots stay in the owned review workspace.

[validation-summary.json](../../../../evidence/v08/atlas-experience-51/validation-summary.json) provides the compact result. Full raw records, authored strings, native backups, per-element text measurements, actual screenshots and failed attempts remain in the evidence directory.
