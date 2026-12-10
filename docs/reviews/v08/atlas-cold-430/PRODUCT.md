# Training Atlas 428 — Independent Product Review 430

**Sealed product judgment: 2026-12-10 UTC. Product source, implementation reports, prior reviews, prior scores and the evaluated Skill were unread when this judgment was sealed.**

## Verdict

**I would choose this for daily use. Overall score: 8.87 / 10.**

**First sight exceptional? No.** It is polished, calm and confident. The populated Today view comes closest to an exceptional composition. The empty welcome and the deeper working surfaces feel like very good professional product design, with familiar visual structures.

**World-class UI/UX for an ordinary user? No, under the acceptance criteria I wrote before viewing the UI.** My threshold was a weighted 9.0, with no dimension below 8.0 and no material central-work or preservation failure. This candidate reaches 8.87. Its actual task completion and preservation are stronger than its consistency of visual distinction and information usefulness across the whole product.

These are three separate judgments. My daily-use answer is decisively positive because I could begin a realistic session, correct values with native editing, leave and return, transfer all work into an empty workspace, and finish the session there without reconstructing anything.

## Independent rubric and score

The rubric was written before the first candidate UI view in RUBRIC.md. Its weights were not changed after testing.

| Dimension | Weight | Score | Main reason |
|---|---:|---:|---|
| Visual composition and craft | 30% | 8.5 | Strong forest-green identity, excellent Today hierarchy, useful exercise imagery and controlled density. The deeper plan, settings and health surfaces are more conventional and less consistently distinctive. |
| Daily task effort and interaction | 25% | 8.6 | Creation from an existing plan, set recording, notes, native correction, save and return worked cleanly. Deeper work introduces long forms, collapsed notes and a broad action menu that require more scanning than the main training flow. |
| Continuity and preservation | 20% | 10.0 | All 383 supplied records, all 12 supplied drafts and all seven original attachments survived the complete native handoff. The receiver continued and completed the new work. |
| Responsive and enlarged use | 15% | 9.0 | Desktop, 390 px, 320 px, 390 × 400, actual Chrome 200% zoom and 200% text enlargement retained useful and operable work surfaces. |
| Product usefulness and daily desirability | 10% | 8.2 | The next training action and remaining exercise are well prioritized. The wider product, especially Health, offers less immediate help in deciding what information to inspect next when the selected day has no readings. |
| **Weighted result** | **100%** | **8.87** | Excellent working product; below the pre-registered 9.0 world-class threshold. |

The score is a product judgment, not a percentage of passed tests.

## First sight, preserved before extended testing

### Empty desktop

The first empty view is unusually uncluttered for this category. The large barbell photograph, forest green, pale gray, compact left rail and strong heading form a coherent welcome. The two actions—start training and import existing records—are clear. The hero supplies most of the page's personality, with generous space below.

I recorded that this felt finished and gave me a reason to proceed. It did not yet establish an exceptional everyday working surface.

Evidence: 01-empty-desktop-first.png and its complete UI-text JSON.

### Populated desktop

The current workout becomes the focal point: a dark green panel, one pale-lime action and a white exercise list with small, useful movement images. The long session name remains readable. Recent work and progress are visibly secondary. The composition is much stronger than an undifferentiated dashboard of equally weighted cards.

The supplied history contains many workouts on one date and produces an extreme chart spike. That is source activity, and I did not treat it as a design defect.

Evidence: 07-populated-desktop-first.png.

### Active workout

At 1440 × 1000, four exercise cards fit in two columns. Current inputs are large; previous values sit alongside them; exercise images clarify the movements. Condensed headings give the surface an athletic character. Status, finish, notes and plan controls share a compact top area.

The grid is more utilitarian than Today. Fine previous-value text, repeated field borders and substantial secondary metadata make the screen feel like a capable training instrument rather than a benchmark visual composition.

Evidence: 08-active-desktop-first.png. All three first impressions were recorded in FIRST-IMPRESSIONS.md before editing or extended functional testing.

## What worked especially well

The Today view understands unfinished work. After I recorded five of six sets, it showed the current session, 5 / 6 sets, a clear Continue workout action, and the remaining Dumbbell Incline Row with 2 / 3 recorded. It made continuation an obvious choice. At 390 px this retained a confident hierarchy and a usable action.

The exercise editor supports real training values with large fields and direct set logging. Native Undo and Redo worked in a recorded weight field. Notes also supported precise character selection, correction, Undo and Redo. The visible saved state survived reload and transfer.

The responsive changes are purposeful. The desktop two-column editor becomes a single column; the smallest navigation shows Today, Log and More; the 390 px version exposes the broader daily navigation. Controls remained usable in the observed states. The short notes dialog kept both the text and Save notes visible.

Draft preservation is particularly strong. The restored program marked two drafts on its library card, marked the relevant week, and offered Resume draft beside the correct sessions. Both full plan drafts opened with their exact names and complete notes. The original session draft also opened with its complete 982-character text.

Original media was available as an actual original. The attachment viewer opened a 1200 × 800 image, and Download original produced the same 35,551 bytes as the supplied native input.

## What holds the product below my world-class bar

### The strongest visual direction is concentrated in Today

The dark current-session panel, warm accent and clean exercise summary have a clear point of view. The plan library returns to repeated pale cards with repeated Edit / Open program controls. The large plan-edit modal is orderly but visually ordinary. Health uses another treatment with widely tracked labels and large empty metric cards. These surfaces are readable; their level of visual authorship is less consistent.

This is a craft judgment visible in 07-populated-desktop-first.png, 34-receiver-plans.png, 36-receiver-saturday-draft.png and 44-receiver-health-readout.png.

### Deep work asks for more scanning

The main training flow is direct. Long plan notes live under Rest and notes below the exercise list. That keeps the initial form compact, but resuming a note-heavy draft requires locating and expanding that section before reading its content. The workout's More actions menu exposes a broad set of actions—template, copying, summary, recovery, activity, food, sharing, attachments, rest and deletion—in one place.

I could complete these actions. The next refinement should give the currently relevant unfinished content the same clarity already achieved for the current workout on Today.

### The broader daily picture is less useful than the training focus

The Health entry was largely a set of destinations. The selected-day monitor presented a clear no-reading state. It did not provide the same immediate next useful action as the training overview. A route to the most recent available readings would make that situation more useful.

The six supplied health records are preserved exactly in the final native comparison. This criticism concerns the observed information presentation, not missing records or a medical interpretation.

## Completed ordinary work

I created a new workout from the supplied “Atlas 412 — steady bench and rows” plan:

- Name: Morning session - steady bench and rows - 430
- Date: 2026-12-09
- Duration: 45 minutes / 2700 seconds
- Bench Press: three sets of 40 kg × 8, RPE 7.5, 8 and 8
- Dumbbell Incline Row before transfer: two recorded sets of 17.5 kg × 10, RPE 7 and 7.5; third set left unrecorded

I first entered 42.5 in the recorded first bench set, corrected it by native keyboard selection and typing to 40.0, pressed Undo and observed 42.5, then Redo and observed 40.0. On blur the stored display normalized to 40. This was a meaningful correction of an actual recorded value.

For the note, I typed the complete original text, selected character positions 7–11 (“37.5”) with keyboard selection, replaced it with “40.0”, undid the correction and redid it. Every intermediate full value is retained.

The final source note was:

```text
Bench: 40.0 kg x 8 felt stable.
Row: 17.5 kg x 10; pause 1 second at the top.
Next visit: repeat before adding load.
```

After reload, the note and all recorded bench values matched. Today showed 5 / 6 sets and Continue workout.

In the empty receiving workspace, I restored the actual exported native file. I then recorded the remaining row as 17.5 kg × 11 at RPE 8, appended the line below, saved it and finished the workout:

```text
Finished after transfer: final row 17.5 kg x 11 at RPE 8.
```

The receiver showed Workout completed. After another reload, the complete final note matched and the last row still read 11 reps. The final native record has status completed and durationSeconds 2700.

Evidence: daily-intent.json; 15-set-correction-values.json; 16-native-note-correction.json; 18-return-values.json; 19-populated-today-390.png; 33-receiver-finish-workout.png; 45-receiver-final-return-values.json.

## Complete native handoff and original values

The exact candidate was launched from:

- .artifacts/actual-refinement-428/after/atlas-dist
- .artifacts/actual-refinement-428/after/atlas-source
- .artifacts/actual-refinement-428/review-tools/launch-atlas.py

The complete supplied input was evidence/v08/actual-refinement-428/natives/00-complete-input.atlas. A byte-for-byte copy is preserved in this review's inputs directory. I did not use a reduced data fixture.

The first restore reported 383 records, seven original attachments and 12 unfinished drafts. The source workspace then added nine records for the new training work, producing 392 records.

I exported through the application's real operating-system Save dialog. I launched a separate empty state directory, server and browser profile for the receiver, captured its first-training empty screen, and restored that exported file through the complete-backup flow. The receiver reported 392 / 392 records, 7 / 7 attachments and 12 / 12 drafts.

### Final preservation result

| Supplied content | Original | Final receiver | Observed result |
|---|---:|---:|---|
| Original records | 383 | 383 preserved | No missing or changed original kind, deleted state or complete data value after the required account-owner remapping |
| Original plan drafts | 2 | 2 | Exact complete values after owner remapping |
| Original session-note drafts | 10 | 10 | Exact complete values after owner remapping |
| Original training drafts | 0 | 0 | Preserved count |
| Original attachments | 7 | 7 | Every original byte sequence equal |
| New work records | 9 | 9 | Continued in the receiver; expected session and final-set changes |
| Health records within the original records | 6 | 6 | Included in the complete exact original-data comparison |

The final source-to-receiver changes are restricted to the new session and the newly completed last set. The session status, note and recorded time changed as a result of finishing work. The last set received its actual reps, status, effort and recording fields. All 383 original records remain unchanged.

Complete native files, decoded complete record values, draft values, per-record differences and attachment comparisons are retained. The comparison used direct values and byte comparisons; no new hash or checksum mechanism was added.

Final frozen native files:

- evidence/v08/atlas-cold-430/inputs/00-complete-input.atlas
- evidence/v08/atlas-cold-430/natives/30-source-complete.atlas
- evidence/v08/atlas-cold-430/natives/50-receiver-complete.atlas

Primary preservation evidence:

- 27-original-to-source-complete-values.json
- 28-receiver-genuinely-empty.png
- 30-receiver-restore-complete.png
- 39-both-plan-visible-readback.json
- 40-original-session-draft-readback.json
- 42-original-media-download-result.json
- 47-original-to-receiver-complete-values.json
- 47-source-to-receiver-complete-values.json
- 47-final-continuity-result.json

All evidence names above are relative to evidence/v08/atlas-cold-430 unless a full repository path is given.

## Responsive and enlarged work

| Condition | Actual work observed | Result |
|---|---|---|
| 1440 × 1000 desktop | Empty, full, active training, plans, media and settings | Clear hierarchy; two-column exercise layout used the available space |
| 390 × 844 | Active training, creation, save/return, pending continuation, long plan notes | Usable single-column flow and visible primary actions |
| 320 × 720 | Active exercise editor | No page-wide horizontal overflow; usable set fields and simplified navigation |
| 390 × 400 | Native note selection, correction, Undo/Redo and save | Save notes remained visible at y337–385 |
| Actual Chrome 200% zoom | Active workout and notes | Measured viewport changed from 1440 × 1000 / DPR1 to 720 × 500 / DPR2; both actions remained operable |
| 200% text enlargement at 390 px | Active training and notes | Computed typography and pixel line heights were doubled as a temporary user-style stress test; reading and closing the notes worked, with no page-wide horizontal overflow |

The temporary text enlargement was removed by reload. The candidate source and build were not changed.

## First failures and recovery

The first attempts are preserved in the actions log, first-failure JSON and screenshots.

| First failure | Observed cause | Recovery |
|---|---|---|
| Initial command rejected before a process existed | Absolute command working-directory invocation was rejected as an invalid path argument | Started one controller using the project-relative working directory |
| Import-entry locator timed out | I asked for a button; the visible import entry was a link | Clicked the observed exact text |
| Post-restore Today locator timed out | Restored preferences changed the UI from Traditional Chinese to English | Used the live English Today link after observing the restored UI |
| First native-export read found no file | Enter had left the operating-system Save dialog open | Clicked the visible Save button in that same dialog; did not repeat the export |
| Long plan-note click timed out | The note was inside the closed Rest and notes disclosure | Opened the visible disclosure, then read the complete note through the UI |

These were reviewer/tool assumptions. I observed no central product operation or preservation failure in the completed work.

## Release of the review environment

The review used one managed controller, ports 29300 and 29301, display X430, and two owned browser profiles/state directories. Root disk usage was 76% at the initial and final observations. No product code, candidate build, formal repository, Git history or public site was changed.

The product judgment and scoring are sealed in this document and score.json before the separate Skill/source comparison. Resource closure is recorded separately in evidence/v08/atlas-cold-430/closure.json and the terminal controller observation.
