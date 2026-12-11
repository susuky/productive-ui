# Training Atlas — independent native review 515

**Daily use: Yes. World-class finished product: No.**

The frozen Atlas 514 candidate is a strong, usable training log. I completed the original workout on the phone layout, changed and logged both remaining sets, finished the session, returned to Today, performed a normal reload, reopened the completed session, and saved a full native backup. The entered values survived, the original three completed sets retained their complete data, and the original workspace contents were preserved under the native import's explicit account-owner reassignment.

My final ratings are **8.5/10 for daily use** and **8.0/10 for world-class product quality**. The remaining gaps concern task continuity and visible data meaning. They are described below with exact steps and captured frames.

## Scores sealed before the main flow

| Measure | 1440 × 900 | 390 × 844 |
| --- | ---: | ---: |
| First impression | 8.5/10 | 8.0/10 |
| Willingness to try | 9.0/10 | 8.5/10 |

These ratings were written before pressing Continue workout. Their original timestamps and notes are retained in [RESULTS.json](RESULTS.json). The final daily-use and world-class ratings were formed after the completed journey and native comparison.

The desktop first view gives the active workout, recorded count, next exercise and next set a clear hierarchy. The phone preserves that same task without horizontal crowding. In the immediate phone capture, the Continue label looked washed out during the viewport transition. A later observation recorded an enabled button with white text on a dark blue fill; that initial visual impression remains in the sealed score.

[Desktop first view](first-1440-before-flow.png) · [Phone first view](first-390-before-flow.png)

## What works well

The interface has a clear return path into real work. The initial card showed **3/5 sets recorded**, the existing workout title, the next Bench Press set and a prominent Continue action. The next-set values were easy to read on both initial widths.

The set table puts weight, repetitions and RPE together. On the 390-pixel layout, the main inputs and Log targets were at least 44 pixels high. Completed exercise cards collapsed automatically as I logged the remaining sets, bringing the next task and finally Finish workout into view. After finishing, the completed values were available again for review. This is a useful interaction decision: it reduces travel during entry and preserves access to the record afterward.

At 1440 pixels, the completed two-exercise session fits side by side with all five set values visible. The 1024-pixel layout uses one column, and the 320-pixel layout retains readable set fields and primary navigation. The observed document widths were 1425, 1009, 375 and 305 pixels for 1440, 1024, 390 and 320 viewports respectively; none had horizontal overflow.

[Initial phone workout](workout-390-initial.png) · [All sets logged](row-logged-390.png) · [Completed desktop record](completed-reopened-1440.png) · [320 sanity](completed-320-sanity.png) · [1024 sanity](completed-1024-sanity.png)

## Actual completed journey

The original complete archive was imported through the product's restore UI into one new, isolated account. The restore result displayed **409 records, 7 files and 11 drafts**. I then used this sequence:

1. Open Today and archive the desktop and phone first impressions.
2. Press Continue workout for the original active session, “Friday — west room follow-through · 437.”
3. Read the original set values, inspect a completed-set detail form and the exercise actions.
4. Edit the two unfinished sets through their native weight, reps and RPE controls.
5. Press each row's Log control, reaching 4/5 and then 5/5 recorded.
6. Press Finish workout and return to Today.
7. Perform a normal page reload and reopen the completed session from Today's log.
8. Use Data and settings → Download current backup, fill the native Save dialog's filename field, and press Save.

The export displayed **Complete backup saved.** The saved native archive is 710,923 bytes.

| Exercise / set | Original values | Values after the journey |
| --- | --- | --- |
| Bench Press 1 | 37.5 kg × 8, RPE 7.5, completed | Preserved |
| Bench Press 2 | 42.5 kg × 8, RPE 8, completed | Preserved |
| Bench Press 3 | 40.5 kg × 8, no RPE, planned | **41.5 kg × 7, RPE 8.5, completed** |
| Dumbbell Incline Row 1 | 16 kg per hand × 10, RPE 7, completed | Preserved |
| Dumbbell Incline Row 2 | 17.5 kg per hand × 10, no RPE, planned | **18.5 kg per hand × 9, RPE 8, completed** |

[Original row values](row-original-values-390.png) · [Bench input before Log](bench-edited-before-log-390.png) · [Row input before Log](row-edited-before-log-390.png) · [Saved native backup](native-export-complete-1440.png)

## Why the world-class verdict is No

### 1. A previous day's active workout replaces the completed task without a visible date

**Severity: Medium — completion and date ambiguity.**

Reproduction: complete the original session → Back to Today → normal reload.

The large Today card then promotes “Cedar field — offline upper return · 381,” showing **10/10 sets recorded** and **Finish workout**. Its original session date is **2026-12-09**. The page heading shows **12/10/2026**, while the promoted card carries no date. The session just completed appears lower in Today's log.

This makes the user interpret why another Finish action appeared immediately after a successful finish, and which day that action belongs to. The underlying older session remains active in the original data; the missing context is on the card. Put the session date in its existing heading or progress area, and make the completed-session handoff readable before promoting another active item.

Evidence: [Today after normal reload](today-normal-reload-390.png). The source session date was read from the original native archive.

### 2. Opening a completed record from Today changes the back destination

**Severity: Low — one avoidable navigation detour.**

Reproduction: Today → click the just-completed workout in Today's log → use the detail page's back arrow.

The arrow is named **Back to list** and navigates to **Workouts / Training log** at the history route, although the record was opened from Today. Returning to the original context requires the Today navigation item. The initial Continue path had a Back to Today action, so the two entries into the same workout produce different return behavior.

Preserve the originating Today context when opening its completed log entry. The observed destination is captured at 320 pixels; this is a route behavior rather than a width-specific layout problem.

Evidence: [Back destination](return-context-320.png).

### 3. The completed record drops the visible per-hand weight qualifier

**Severity: Medium — interpreting recorded load requires an extra inference.**

Reproduction: inspect the active Dumbbell Incline Row → finish the session → reopen the completed record.

The active exercise includes **Weight per hand** in its plan line. The completed record removes that plan line and labels the weight column only **kg**. The accessible input names retain “Weight per hand kg,” and the original block's per-hand mode is preserved in the exported data, but the visible completed table provides no matching qualifier.

This matters when reading or comparing the recorded 16 kg and 18.5 kg values later. Keep “kg / hand” in the existing column header or exercise heading for this weight mode. The solution fits the existing layout.

Evidence: [Active row with the qualifier](row-original-values-390.png) and [Completed record with kg-only headers](completed-reopened-1440.png).

## Native preservation results

The comparison decoded complete native JSON values and compared raw media bytes. It used the archive's existing chunk identifiers as read indexes.

Native import into the new review account reassigned the owning user. The comparison explicitly applies that one observed owner mapping to record userId, header ownerId, and the owner fields and keys of the 11 drafts. It retains every other field and array order. The raw comparison is preserved privately alongside the detailed mapped comparison.

| Check | Observed result |
| --- | --- |
| Record count | 409 → 409 |
| Media count | 7 → 7 |
| Draft count | 11 → 11 |
| Original record IDs | All 409 preserved |
| Original creation timestamps | All 409 preserved |
| Session dates | All 24 preserved |
| Unedited records | 406 complete values equal after the explicit owner mapping |
| Original completed sets | All 3 complete data objects equal; remaining record fields equal after the owner mapping |
| Drafts | All 11 complete values and keys equal after the owner mapping |
| Media | All 7 IDs, entry metadata and raw payloads equal |
| Intended changes | Exactly 1 session and 2 sets |
| Entered values | Both modified sets preserved after reload and native export |
| Planned snapshots | Preserved for all 5 original sets |

The finished session gained its completion status and recorded timestamp. The two edited sets gained the entered values and completion status. Their revisions and update timestamps advanced. The originally sparse planned row also gained the editor's empty/null/default optional fields when logged; its existing unrelated fields were retained.

Detailed bounded results are in [RESULTS.json](RESULTS.json).

## Method and closure

This was an independent review of the frozen candidate through the running native product. The main journey used 390 × 844; 1440 × 900 supplied the desktop first view and completed record; 320 × 720 and 1024 × 800 supplied bounded layout and navigation checks. Startup/import mechanics and the original native format were supplied separately. Product implementation, author conclusions and prior review scores were not read.

Two first-attempt driver selector mismatches were retained: the language control was a select, and the empty-workspace import entry was labeled Bring your history. I resumed the same workspace using the observed controls. One rejected setup argument was also retained. No product files were edited.

The browser context closed normally, followed by the backend and Xvfb. The controller exited 0 and its output was drained. All four recorded owned process IDs were absent, no process retained the owned Chromium profile, ports 30670–30679 were free, and the X165 socket and lock were gone. See [CLEANUP.json](CLEANUP.json).

[PUBLIC-MANIFEST.json](PUBLIC-MANIFEST.json) lists the exact 17 public files: this report, results, cleanup proof, the manifest and 13 selected real screenshots. Native archives, complete DOM captures, private records, authentication, comparison detail and runtime logs remain in the review's private paths.
