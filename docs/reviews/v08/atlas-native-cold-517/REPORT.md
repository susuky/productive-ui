# Training Atlas — independent native review 517

## Decision

**Daily usability: 8.6 / 10. World-class quality: 8.0 / 10. Would use daily: Yes. World-class finished product: No.**

The phone workout journey is dependable and easy to follow. I could resume the existing workout, distinguish completed and planned sets, enter two different actual results, log them individually, finish, reload Today, reopen the completed session, and return. The native backup retained every original record identity, all three previously completed set records, all media bytes, and all eleven drafts.

The remaining quality gap is in information meaning and adjacent-screen hierarchy. Today and the completed workout present different estimated 1RM values with no visible distinction in their labels. At 1024 pixels, the Training log gives most of its first screen to view controls and a calendar, leaving only one complete session row visible. Those are material everyday-product refinements despite the strong recording flow.

## Frozen first impressions

These scores were written before the main workout journey and remain unchanged.

| Initial screen | First impression | Willingness to try |
| --- | ---: | ---: |
| Today, 1440 × 900 | 8.2 / 10 | 8.4 / 10 |
| Today, 390 × 844 | 7.8 / 10 | 8.1 / 10 |

The desktop makes the next Bench Press set and Continue workout immediately legible. The active workout, recent sessions, and exercise progress have a useful hierarchy. The phone retains a clear target and primary action in a coherent single column. On first viewing, the full-width “Decide after warm-up” strip reads ambiguously as either guidance or a secondary entry, and it occupies a substantial portion of the active card.

Evidence: [desktop first view](../../../../evidence/v08/atlas-native-cold-517/01-first-today-desktop-1440.png), [phone first view](../../../../evidence/v08/atlas-native-cold-517/02-first-today-phone-390.png).

## Method and scope

The reviewed frozen candidate was Atlas516, served from its production dist with its corresponding frozen backend. I used one headful native Chrome runtime, one empty profile, one empty application state, and a newly created account. The original native archive was imported through the product’s restore flow. The interface reported 409 records, 7 files, and 11 drafts.

The first views were captured at 1440 × 900 and 390 × 844. I read the original workout values on desktop, then completed every mutation and the full return/reload/reopen journey at 390 × 844. At 320 × 844 and 1024 × 900, I checked only Today → Workouts → Today and the adjacent layouts. The final export used Download current backup and the operating system Save dialog.

The review used the neutral launcher and import mechanics. Its judgments come from this run. AFK generation and the nine comparison builds received no score.

## Actual main journey

| Step | Observation |
| --- | --- |
| Today → existing active workout | Continue workout opened “Friday — west room follow-through · 437” with 3/5 recorded. The next set was recognizable from Today. |
| Read original values | Bench Press sets 1 and 2 were 37.5 kg × 8 at RPE 7.5 and 42.5 kg × 8 at RPE 8. Dumbbell Incline Row set 1 was 16 kg per hand × 10 at RPE 7. |
| First actual set | I entered Bench Press set 3 as **45 kg × 6, RPE 8.5**, then used its native Log control once. The count became 4/5. |
| Transition between exercises | Bench Press automatically collapsed to “3 recorded,” placing the remaining Dumbbell Incline Row set in view. This is the strongest part of the phone interaction: the product removes finished work from the way at the right moment. |
| Second actual set | I entered Dumbbell Incline Row set 2 as **18 kg per hand × 9, RPE 8**, then used its native Log control once. The count became 5/5. |
| Finish | Finish workout was used once. The editor displayed Workout completed and reopened the recorded sets for reading. |
| Today → normal reload | Today showed the completed Friday session in the Today log. A normal page reload preserved that entry. Another older unfinished session occupied the active card, with its 12/09/2026 date visible. |
| Reopen visible completed session | Opening the Friday session from the visible Today record showed Workout completed and retained all five actual set values. |
| Return | The editor’s Back to Today control returned to Today. |

The “kg/hand” label is a valuable distinction. I could tell that the row weight represented each dumbbell, while Bench Press used total kilograms. Completed rows, their check marks, the recorded count, and the session completion label made the operation state readable.

Evidence: [original desktop values](../../../../evidence/v08/atlas-native-cold-517/03-active-workout-original-desktop.png), [original phone editor](../../../../evidence/v08/atlas-native-cold-517/04-active-workout-original-phone.png), [first set logged and automatic collapse](../../../../evidence/v08/atlas-native-cold-517/06-bench-logged-phone.png), [second actual values before Log](../../../../evidence/v08/atlas-native-cold-517/07-row-actual-before-log-phone.png), [all five recorded](../../../../evidence/v08/atlas-native-cold-517/08-all-sets-logged-phone.png), [Today after reload](../../../../evidence/v08/atlas-native-cold-517/11-today-reloaded-phone.png), [reopened completed workout](../../../../evidence/v08/atlas-native-cold-517/12-reopened-completed-phone.png).

## Findings

### M1 — Estimated 1RM needs a visible definition across screens

**Severity: Medium — interpretation and trust.**

After the completed session, Today’s Bench Press exercise progress showed **52.8 kg**, labelled Estimated 1RM. The completed workout showed **54.92 kg**, labelled Est. 1RM. Both screens associate the number with Bench Press, and neither visible label explains a different set selection, period, or calculation.

A daily user moving from the completed workout to progress must infer why the number changes. Expose the set/period and calculation behind each value, or use a shared definition where the intended measure is the same. This finding concerns the meaning presented by the observed screens.

Evidence: [Today, 52.8 kg](../../../../evidence/v08/atlas-native-cold-517/11-today-reloaded-phone.png), [completed workout, 54.92 kg](../../../../evidence/v08/atlas-native-cold-517/12-reopened-completed-phone.png).

### M2 — Tablet Training log spends its first screen on controls

**Severity: Medium — retrieval efficiency.**

At 1024 × 900, navigating to Workouts opens Training log with a separate weights/volume row, a Plan row, a full month calendar, and an All workouts row before the records. The first workout begins around the lower fifth of the screen; only one complete session row is visible. At 320 pixels, the same route consolidates the controls under Filters and view and exposes several recent records immediately.

Give the session list the first-screen priority at tablet width too. Calendar and view options can remain accessible through the existing view controls. This would preserve the strong direct access already provided by Today.

The inactive Exercises tab also appears visually weak against the dark tab rail, particularly at 320 pixels. A clearer inactive state would improve discoverability.

Evidence: [Training log at 1024](../../../../evidence/v08/atlas-native-cold-517/18-workouts-1024.png), [Training log at 320](../../../../evidence/v08/atlas-native-cold-517/16-workouts-320.png).

### L1 — The Today note strip consumes attention and height

**Severity: Low — clarity and compactness.**

The initial active card gives “Decide after warm-up” its own full-width strip. Its relationship to the workout is less immediately clear than the target values and Continue workout control. On the phone it adds a prominent block between those two parts of the task.

Integrate this guidance into the workout content so it reads as session context with less independent visual weight.

Evidence: [first phone Today](../../../../evidence/v08/atlas-native-cold-517/02-first-today-phone-390.png).

## Bounded adjacent layouts

| Viewport | Navigation completed | Document width | Result |
| --- | --- | --- | --- |
| 320 × 844 | Today → Workouts → Today | client 305 px; scroll 305 px | No document horizontal overflow. Today and the history list remained readable; the bottom navigation reduced to three entries. |
| 1024 × 900 | Today → Workouts → Today | client 1009 px; scroll 1009 px | No document horizontal overflow. Sidebar navigation remained usable. Training log hierarchy is described in M2. |

Evidence: [Today at 320](../../../../evidence/v08/atlas-native-cold-517/15-today-320.png), [Today at 1024](../../../../evidence/v08/atlas-native-cold-517/17-today-1024.png), and the Training log screenshots above.

## Native data comparison

The comparison used the original native archive and the single final archive saved through the operating system dialog. It decoded the native entries, compared complete record values, and compared each media payload directly as bytes. An independent snapshot immediately after restore also matched all 409 original record values after the account mapping.

| Check | Observed result |
| --- | --- |
| Original record identities | **409 / 409 retained**, with the same kind/ID pairs and no added or removed records |
| Original dates | All original creation timestamps and payload dates retained; mutation timestamps changed only on the two logged sets and the finished session |
| Unaffected complete records | **406 / 406 equal** after the exact owner mapping |
| Original three completed sets | **3 / 3 complete record values equal**, including their original metadata and payload |
| Bench Press set 3 | 45 kg, 6 reps, RPE 8.5, completed; original plan snapshot and all other existing payload fields retained |
| Dumbbell Incline Row set 2 | 18 kg per hand, 9 reps, RPE 8, completed; original plan snapshot and all other existing payload fields retained |
| Finished session | Same session identity and date; status active → completed, with a new recordedAt and the native revision/update timestamp |
| Media | **7 / 7 identities and complete raw byte payloads equal** |
| Drafts | **11 / 11 complete values equal** after the exact owner mapping: one plan draft and ten session note drafts |

The native form added explicit empty ancillary fields when completing the second set: seconds, meters, pauseSeconds, restSeconds, and velocity became null; tempo, rom, romNote, equipment, variation, and techniqueNote became empty strings; gear became an empty array. It also wrote effort 8 and effortScale RPE. These additions are listed in the bounded results rather than removed from the comparison.

The exact account identifiers remain in the private native comparison. The public account roles are:

- Original owner: `original-owner`
- Review recipient: `review-recipient`

It occurred in the native envelope/header owner, each record’s userId, the owner segment of the one plan-draft storage key and its value.ownerId, and the owner segment of each of the ten session-note keys and its value.userId. All other draft fields, key suffixes, ordering, and values were compared directly.

The final native file was 710,919 bytes. The Save dialog closed and the application displayed **Complete backup saved.** [Native export result](../../../../evidence/v08/atlas-native-cold-517/19-native-backup-saved-desktop.png).

## First execution failures retained

The execution log retains the first failures and their actual effect. Log, Finish, and export actions were never repeated to recover an unknown result.

| First failure | Existing state used for continuation |
| --- | --- |
| Import helper expected an English button | The actual control was a native language select. No login/import action had run. |
| Import helper expected Import existing records | The empty workspace showed Bring your history. Sign-in had succeeded; import had not started. |
| Post-Log read expected a visible Bench Press row | The first Log had succeeded and the product had automatically collapsed the completed exercise. The captured 4/5 state and subsequent values were retained. |
| Completed-row scroll expected the visible exercise text as the accessible button name | The session had already reopened; the actual accessible name was Analyze Dumbbell Incline Row. |
| Narrow navigation expected accessible name Log | The visible Log link had accessible name Workouts. Navigation continued from the same Today screen. |
| Three archive-inspection script failures | A binary archive was initially treated as UTF-8, one format-inspection command had a syntax error, and the records entry was initially treated as a single JSON object instead of NDJSON. The original and exported archives remained unchanged. |

## Deliverables and cleanup

[RESULTS.json](RESULTS.json) contains the bounded outcome, all changed fields, first scores, selected actual values, owner-mapping locations, and findings. [PUBLIC-MANIFEST.json](PUBLIC-MANIFEST.json) explicitly lists the public report, bounded results, cleanup result, and selected screenshots.

The controller closed normally with exit code 0 and all output drained to cursor 46738. Its four owned process groups were absent, ports 30690–30699 were available, and the X167 lock and socket were absent. [CLEANUP.json](CLEANUP.json) records those observations. Product source was not changed; no commit or push was made.

## Public-copy note

The two account identifiers are replaced by the roles original-owner and review-recipient. The sealed original remains private; scores, findings, native values and comparison outcomes are unchanged.
