#!/usr/bin/env python3
from pathlib import Path
import json, subprocess
root=Path('/home/nvidia/ping/productive-ui')
doc=root/'docs/reviews/v08/atlas-experience-51'
evidence=root/'evidence/v08/atlas-experience-51'
final=json.loads((evidence/'phase7-resume-results.json').read_text())
assert final['passed'],final.get('error')
phase6=json.loads((evidence/'phase6-final-capture-results.json').read_text())
transfer=json.loads((evidence/'phase3-transfer-results.json').read_text())
summary=json.loads((evidence/'validation-summary.json').read_text())
manifest=json.loads((doc/'source-manifest.json').read_text())
ev='../../../../evidence/v08/atlas-experience-51/'
files='\n'.join('| '+x['path']+' | '+x['change']+' | '+str(x['actualMatchesBefore'])+' |' for x in manifest)
counts=', '.join(str(count)+' '+kind for kind,count in transfer['recordCounts']['source'].items())
geometry=final['headingGeometryMaximumDifference']
report=f"""# Training Atlas: experience 51

## Result

The candidate resolves the nine concrete deductions in the [sealed daily-use review](../daily-cold-45/atlas-ui-verdict-sealed.md). The original score remains **88/100**. This delivery records behavior, data retention and visual decisions; it does not assign a replacement score.

The implementation was built from the actual Atlas source snapshot in the owned workspace. The complete authored workout, three original meals and one additional direct-macro meal were entered through native controls. Offline editing, actual persistent-browser close/reopen, and native transfer into an empty workspace passed. The transfer retained 23 record IDs and every data field; its only record-envelope changes were the 23 destination user IDs. The final candidate export, from the same source account, has **zero record-field differences** from the earlier successful entry export.

The integration package contains **{len(manifest)} files**. [source-manifest.json](source-manifest.json) records the exact paths and byte comparisons with the starting actual source. [candidate.patch](candidate.patch), [source-before](source-before) and [source-after](source-after) provide the reviewable implementation. The compiled frontend is at .artifacts/atlas-experience-51/source/apps/web/dist.

## Decisions and observed result

| Original deduction | Implemented behavior | Evidence |
|---|---|---|
| One-arm Dumbbell Row returned no results | Existing punctuation normalization and word matching now search the existing catalog names and aliases. The returned exercise remains Dumbbell Row. | [Original empty result]({ev}before-one-arm-search-no-result.png); [working authored query]({ev}entry-search-2.png); exercise-query test |
| A known meal total required a private food | A new meal opens on four direct nutrient inputs. The existing ingredient path remains beside it. An embedded FoodRevision and quantity of one serving use the existing calculator and record format. No private foods row is created for this meal. | [Direct meal editor]({ev}final-direct-meal-editor.png); [123 exact field assertions]({ev}author-to-native-all-123-fields.json) |
| Long note had a tiny inner scroll area | The textarea grows with the complete text. The dialog scrolls as one reading surface, with Save fixed at the bottom on a short phone. | [390×480 note]({ev}final2-after-short-meal-note.png); [true 2× note]({ev}final2-after-short-editor-text2x.png) |
| 320 date options owned a row; fourth macro wrapped alone | Date preferences share the normal date row; Today lives inside those existing options. Four values form two balanced columns at 320. Under actual 2× text they use the width needed for complete numbers. | [Before]({ev}before-narrow-nutrition.png); [after]({ev}final-after-narrow-nutrition.png); [2× summary]({ev}final-after-narrow-summary-text2x.png) |
| 2× meal title consumed excessive height | A two-line title expands in place through an accessible button. The full title remains in the DOM and the stored record. | [Collapsed]({ev}final-after-narrow-detail-text2x.png); [expanded]({ev}final-after-narrow-detail-title-expanded-text2x.png) |
| Paragraphs collapsed and note followed low-priority detail | Compact macros lead into the full note with preserved paragraph breaks. All nutrients and ingredient details follow in existing disclosures. Ingredient quantity appears once and source fragments have no trailing separator. | [Before detail]({ev}before-phone-meal-detail.png); [after detail]({ev}final-after-phone-meal-detail.png) |
| Active set looked like a pale block in the dark interface | Direction A uses a quiet dark-green group, a lime side rule, explicit input boundaries and a lime record action. | [Before]({ev}before-active-phone.png); [A]({ev}active-direction-a-phone.png); [B]({ev}active-direction-b-phone.png) |
| All nine recorded sets still offered Save progress | The primary action becomes Complete workout. The existing save transaction includes the pending inputs and session completion. Save progress stays available in More. | [Before]({ev}before-nine-sets-complete-primary.png); [after]({ev}entry-nine-sets-complete-primary.png); [completed]({ev}entry-training-completed.png) |
| Daily note was behind Settings | The same command-bar control now reads Notes. Its detailed accessible name remains available. | [Final phone editor]({ev}final-h1-settled-phone-training.png); [full note at 2×]({ev}final-after-training-note-text2x.png) |

The training page's existing main title was also changed from h2 to h1 after axe identified its missing primary heading. All four viewport observations retain exactly the same computed typography, line height, margins and title text. Raw geometric observations are preserved, with a maximum difference of **{geometry:.8f} CSS px** and the explicitly approved 0.5 CSS px comparison tolerance. The revised heading adds no visible row.

## Active-set choice

Both directions were rendered with the same original first squat set: 80 kg, five repetitions and RPE 7.5, at desktop and phone sizes.

Direction A retains recognizable editable fields and the existing lime focus treatment while bringing the row into the surrounding dark-green palette. Direction B removes the group surface and replaces the field boundaries with bottom rules. At phone size B makes the values read more like static statistics. A provides the clearer editing affordance and is the selected implementation.

| Desktop A | Desktop B |
|---|---|
| ![Dark input group A]({ev}active-direction-a-desktop.png) | ![Underline fields B]({ev}active-direction-b-desktop.png) |

## Exact input and native retention

The original authored input remains in the daily-cold-45 evidence directory. The original fixtures and sealed review were not rewritten. The additional full meal fixture is [direct-meal-author.json]({ev}direct-meal-author.json).

The new entry contains {counts}. It preserves the full multilingual names, paragraphs, punctuation, emoji, exercise notes, all nine weight/repetition/RPE triples, meal times and fractional nutrient values. The first workout note was edited by selecting its middle phrase using actual keyboard movement, inserting the replacement and copying the whole result. The direct-meal note received the same middle-edit and complete-copy check offline. The original lunch retained its complete offline addition.

[phase2-resume-results.json]({ev}phase2-resume-results.json) retains complete expected, selected, copied and reopened strings. [author-to-native-all-123-fields.json]({ev}author-to-native-all-123-fields.json) records all 123 explicit expected/actual comparisons. No comparison substitutes a character count for the authored value.

The original .atlas files were downloaded through the native backup interface, imported through the native restore interface into an empty account/workspace, reopened through the native UI, and exported again. [phase3-transfer-results.json]({ev}phase3-transfer-results.json) includes complete source and restored records. IDs, data objects, revision values and timestamps survived exactly. [Record differences]({ev}entry-native-all-record-field-differences.json) contain only destination userId changes; [header differences]({ev}entry-native-all-header-field-differences.json) preserve the full native backup-header comparison.

The candidate imported the original 22-record export separately for all matched before/after views. Its [complete comparison]({ev}matched-original-all-record-field-differences.json) likewise contains only destination userId changes. Every original record data object stayed exact.

The final presentation refinements were then exercised on the existing four-meal account, including direct/ingredient mode return, offline reload and another full browser close/reopen. Its final native export is compared against the earlier same-account source in [final-native-all-record-field-differences.json]({ev}final-native-all-record-field-differences.json): an empty difference list.

## Layout and accessibility evidence

Matched list, detail and training views cover 1440×1000, 390×844, 320×640 and 390×480. All normal-size nutrition views have no document horizontal overflow. At 320 with true 2× text, document width and scroll width are both 320 CSS px.

At 390×480 normal text, the complete 975-character lunch note has clientHeight and scrollHeight both equal to 1049 px. The final enlarged note reports clientHeight {final['finalNote2x']['client']} and scrollHeight {final['finalNote2x']['scroll']}. The fixed 2× Save control is located at y={final['finalSave2x']['y']:.2f}, with height {final['finalSave2x']['height']:.2f}, within the 480 px viewport.

The 320 true-2× meal header measures 137 px when collapsed and 417 px when explicitly expanded. The layout gives the complete name an intentional reading state while keeping the default detail compact.

Every HTMLElement, including HTML, received doubled computed font size and numeric line height through the shipped text-enlargement helper. Native appearance was retained. New-dialog and new-control observations were saved before reapplication. [text-enlargement-report-index.json]({ev}text-enlargement-report-index.json) links the complete and incomplete observations without replacing the initial evidence.

auditInterface reported no findings in the affected states. axe-core 4.14.1 reported no violations for the nutrition list, meal detail, short meal editor and final h1 training editor. The original training-heading finding remains in the initial report; [the final training report]({ev}audit-final-h1-training-axe.json) records its resolution.

The full original color-contrast incomplete nodes remain in [contrast-incomplete-complete.json]({ev}contrast-incomplete-complete.json). [Manual visual review](MANUAL-VISUAL-REVIEW.md) records the actual painted text, backgrounds, focus and fixed actions inspected in the captured states.

## Verification

| Check | Result | Full evidence |
|---|---|---|
| Candidate build | Exit 0, including final semantic-title build | [build-05.log]({ev}build-05.log) |
| TypeScript check | Exit 0 after the functional and layout refinement | [typecheck-04.log]({ev}typecheck-04.log) |
| Focused behavior tests | Three passed: two meal-total tests and one real-catalog query test | [focused-tests.log]({ev}focused-tests.log) |
| Full authored entry, offline edit and browser reopen | Passed | [phase2-resume-results.json]({ev}phase2-resume-results.json) |
| Empty-workspace native transfer and original matched data | Passed; 123 author assertions, 23 new and 22 original records | [phase3-transfer-results.json]({ev}phase3-transfer-results.json) |
| Four sizes, actual text enlargement and affected-state audits | Passed; initial failures retained | [phase6-final-capture-results.json]({ev}phase6-final-capture-results.json) |
| Final title semantics, direct-meal display, offline read and same-account native comparison | Passed | [phase7-resume-results.json]({ev}phase7-resume-results.json) |
| Productive UI required gate | Exit 0 after correction of the concurrent review-document links | [productive-ui-required-check-02.log]({ev}productive-ui-required-check-02.log) |

The three focused tests protect existing catalog alias behavior, exact fractional nutrients, unknown versus zero nutrients, and stable embedded item/source/measurement identities. The browser replay checks the new input path and existing ingredient path with the actual authored work.

## Preserved failures and corrections

- The first two candidate build attempts exposed missing snapshot folders. Their logs remain. The completed snapshot passed build and typecheck.
- The first phase1 and phase2 runtime attempts used the wrong dist location and reached connection refused before business data entry. The ready worker now uses apps/web/dist and waits for actual listening. The failed runtime workspaces and original reports remain.
- The first resumed visual pass stopped when a broad modal-header selector matched both the coach and meal dialogs. The continuation scopes the meal dialog and retains the first failure.
- The first 320 true-2× summary had overlapping numeric text and a date-options edge at x=326. The intermediate one-column proposal fixed numeric readability but retained the date edge. Both actual screenshots and geometry are preserved. The final date layout and intrinsic macro columns resolve both.
- The baseline completion replay correctly captured Save progress after nine recorded sets, then its harness incorrectly expected Save progress to return to the list. Its failed report remains alongside the successful screenshots. The first shared documentation gate also recorded four concurrent-review broken links; the later required gate passed.
- The first h1 comparison used exact floating-point geometry and stopped on a roughly 0.0042 px entrance-animation difference. The typography was already identical. The continuation waits for finite animations, retains all original numeric values and uses the approved subpixel comparison tolerance.

## Source handoff

| Path | Change | Actual source matches starting snapshot |
|---|---|---|
{files}

Apply the reviewed file set to the actual Atlas frontend, then build and deploy through the root integration workflow. Candidate runtime data, browser profiles, private local access credentials and backend snapshots stay in the owned review workspace.

[validation-summary.json]({ev}validation-summary.json) provides the compact result. Full raw records, authored strings, native backups, per-element text measurements, actual screenshots and failed attempts remain in the evidence directory.
"""
(doc/'REVIEW.md').write_text(report)
p=subprocess.run(['python3','scripts/check.py'],cwd=root,capture_output=True,text=True)
(evidence/'productive-ui-required-check-final.log').write_text(p.stdout+p.stderr+'\nExit code: '+str(p.returncode)+'\n')
(evidence/'package-review-results.json').write_text(json.dumps({'passed':p.returncode==0,'gateExit':p.returncode,'sourceFiles':len(manifest),'report':str(doc/'REVIEW.md')},indent=2)+'\n')
print(json.dumps({'passed':p.returncode==0,'gateExit':p.returncode,'sourceFiles':len(manifest),'report':str(doc/'REVIEW.md')},ensure_ascii=False),flush=True)
