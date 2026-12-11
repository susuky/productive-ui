# Independent native product review — Atlas 519

**Candidate:** `atlas-meaning-518`  
**Review:** `atlas-product-cold-519`  
**Frozen candidate:** source `.artifacts/atlas-meaning-518/source`, production dist `.artifacts/atlas-meaning-518/dist`; freeze supplied as 2026-12-10T23:11:27.076Z.

## Product judgment

| Judgment | Score | Decision |
|---|---:|---|
| Daily usability after actual use | **9.1 / 10** | **Would use daily: Yes** |
| World-class finished-product quality | **9.0 / 10** | **World-class finished product: Yes** |

The main training journey is exceptionally clear. Today makes the existing session, next lift, prescribed values and continuation action the dominant information. On the phone, logging the final Bench Press set collapses that completed exercise and brings the remaining row set into view. Completion is explicit, the finished session remains easy to find after a normal reload, and Back returns to the correct Today context.

I would use this daily because the interface reduces the work between reading a prescription and recording an actual result. Weight, repetitions and RPE have visible labels and appropriate units; per-hand row weight stays explicit. The data survived a complete native backup round trip with the original records, media and drafts preserved. The quality judgment comes from those actual interactions and the rendered desktop/phone layouts. The dense 1RM calculation captions and the dark, fading tab strip at 320 px are minor points of visual friction in an otherwise coherent interface.

**Material product findings: 0.** The review retained driver failures separately. A possible long-summary collision at 1024 px was checked in the actual settled interface: the summary ended around x=737 and the set count began around x=802, so there was approximately 65 px of separation.

## First impressions — sealed before Continue

| Viewport | First impression | Willingness to try | Initial judgment |
|---|---:|---:|---|
| 1440 × 900 | **8.5 / 10** | **9.0 / 10** | The session, 3/5 progress, next Bench Press prescription and Continue workout form a clear first decision. The desktop split uses the available space well; progress-method captions require more reading. |
| 390 × 844 | **8.8 / 10** | **9.2 / 10** | The stacked card is immediate: session identity, progress, prescription and action are readable together. Recent sessions scan well and navigation stays within reach. |

These original scores were written before the main journey and were not revised. See [desktop seal](FIRST-IMPRESSION-1440.json), [phone seal](FIRST-IMPRESSION-390.json), [desktop first view](../../../../evidence/v08/atlas-product-cold-519/first-today-1440.png) and [phone first view](../../../../evidence/v08/atlas-product-cold-519/first-today-390.png).

## Actual tested scope

One independent controller used an empty application state and empty browser profile, an owned X169 display and port 30710. The whole 30710–30719 range was checked free before startup. The backend and frontend came from the frozen candidate. The formal Training Atlas and Kanso repositories and the candidate source were read-only.

Preparation read the repository operational instructions, the neutral runtime handoff and its generic launcher. Prior review scores, author reports, implementation source, marketing and benchmark assessments were not read.

The exercised workflow was:

1. Choose English through the native startup language select and sign in with the newly generated private local access details.
2. Open Bring your history, expand Restore from complete backup, select the authorized original native archive and activate Confirm or resume restore once.
3. Observe the actual completion result: **409 records, 7 files, 11 drafts**.
4. Capture and seal the first Today views at 1440 × 900 and 390 × 844.
5. At 390 × 844, read the original three completed sets, Continue the existing session, enter two independently chosen results, Log each once and Finish once.
6. Visit Today, perform one normal page reload, reopen the visible completed session, read all five stored weight/reps/RPE tuples and use visible Back to Today.
7. Check Today → Workouts → Today at 320 × 844 and 1024 × 900.
8. Trigger Download current backup once, operate the actual OS Save dialog, replace the complete filename with an owned private absolute path and activate Save once.
9. Observe **“Complete backup saved.”**, decode the saved archive and compare complete native contents.

AFK generation and the nine-competitor-build benchmark were not executed; no scores are assigned to them.

## Training results and persistence

The chosen pending results were written down before entry in [INTENDED-RESULTS.json](INTENDED-RESULTS.json).

| Exercise and set | Before the journey | Stored after reload and reopen |
|---|---|---|
| Bench Press 1 | Completed: 37.5 kg × 8, RPE 7.5 | **37.5 kg × 8, RPE 7.5** |
| Bench Press 2 | Completed: 42.5 kg × 8, RPE 8 | **42.5 kg × 8, RPE 8** |
| Bench Press 3 | Pending field values: 40.5 kg × 8, no RPE | **43.5 kg × 7, RPE 8.5** |
| Dumbbell Incline Row 1 | Completed: 16 kg/hand × 10, RPE 7 | **16 kg/hand × 10, RPE 7** |
| Dumbbell Incline Row 2 | Pending field values: 17.5 kg/hand × 10, no RPE | **19 kg/hand × 9, RPE 7.5** |

The first Log produced **4/5 recorded** and exposed the row exercise. The second produced **5/5 recorded** with no pending Log controls. Finish produced **Workout completed**. After reload, the finished session appeared in Today while the hero presented another pre-existing unfinished session; that other session was left unchanged.

Evidence: [active session](../../../../evidence/v08/atlas-product-cold-519/active-session-390.png), [Bench logged](../../../../evidence/v08/atlas-product-cold-519/bench-logged-390.png), [row entered](../../../../evidence/v08/atlas-product-cold-519/row-entered-390.png), [all recorded](../../../../evidence/v08/atlas-product-cold-519/all-recorded-390.png), [completion](../../../../evidence/v08/atlas-product-cold-519/finished-session-390.png), [Today after reload](../../../../evidence/v08/atlas-product-cold-519/today-completed-reload-390.png), [reopened Bench values](../../../../evidence/v08/atlas-product-cold-519/reopened-completed-bench-390.png), [reopened row values](../../../../evidence/v08/atlas-product-cold-519/reopened-completed-row-390.png).

## Bounded layouts and navigation

At 320 × 844, Today keeps the main workout action, completed-session row and progress values readable. The bottom navigation presents Today, Log and More. The visible Log entry has the accessible name Workouts and opens Training log. At 1024 × 900, the side navigation and wider history list remain clear.

The measured document width was 305 CSS px at a 320 px viewport and 1009 CSS px at a 1024 px viewport, with the 15 px native scrollbar accounting for the difference. There was no horizontal document overflow. The return action reached Today in both sizes.

See [320 Today](../../../../evidence/v08/atlas-product-cold-519/today-320.png), [320 Workouts](../../../../evidence/v08/atlas-product-cold-519/workouts-320.png), [320 return](../../../../evidence/v08/atlas-product-cold-519/today-return-320.png), [1024 Today](../../../../evidence/v08/atlas-product-cold-519/today-1024.png), [1024 settled Workouts](../../../../evidence/v08/atlas-product-cold-519/workouts-settled-1024.png), [1024 return](../../../../evidence/v08/atlas-product-cold-519/today-return-1024.png). The [initial 1024 transition frame](../../../../evidence/v08/atlas-product-cold-519/workouts-1024.png) is retained separately from the settled capture.

## Complete native preservation result

The actual OS Save dialog produced the final archive. The saved archive is 710,923 bytes. The application displayed [Complete backup saved](../../../../evidence/v08/atlas-product-cold-519/complete-backup-saved.png).

The decoder used the native header, little-endian manifest length, listed existing chunk IDs and payload lengths. It assembled the actual record stream and media payloads. Complete comparisons remain private; [PRESERVATION.json](PRESERVATION.json) contains bounded, explicit results.

- **409 original identities matched 409 final identities**, with no additions or removals and the same complete identity sequence.
- **406 complete records were exactly equal after the observed owner mapping.** The three changed records were the two operated sets and the finished session.
- The **three originally completed set records were fully preserved**, including their revision, timestamps, planned snapshots and other fields after owner mapping.
- Each of the **7 media payloads matched byte for byte**, and each complete media-entry metadata object matched.
- All **11 draft entries matched in full**, including values, key prefix/suffix and ordering after the owner component was mapped: one plan draft and ten session-note drafts. The empty training-draft array remained empty.
- The complete mapped record-stream header matched.

The exact account pair is kept private and represented publicly as **original-owner → review-recipient**. Mapped locations are the manifest owner, record-stream header owner, all 409 record `userId` fields, the plan-draft key owner component and `value.ownerId`, and each session-note-draft key owner component and `value.userId`.

Every changed field in the three operated records is listed with before/after values in PRESERVATION.json. The row entry also materialized previously absent optional fields as null, empty strings or an empty gear array; those native side effects are included explicitly. Other record fields were compared without normalization.

## Retained driver failures and actual effects

| Event | Observed effect and continuation |
|---|---|
| Initial Bring your history selector used concatenated visible text as an exact accessible name | Timed out before a click. The original home state remained visible; clicking the observed Bring your history text opened settings. |
| Initial Today capture waited for an exact button named Continue | Today navigation had succeeded. The actual action was Continue workout. No continuation occurred before both first-impression seals. |
| First read-only archive decoder assumed a chunk property named `id` | Parsing stopped. The observed existing-ID property was then used. Neither archive nor application state changed. |
| Output-read wrapper failed while storing its cursor during an environment reconnect | The same read request returned the already completed second Log and 5/5 result. The Log was not repeated. |
| 320 px navigation tried the exact accessible name Log | Timed out without navigation. Observation showed visible Log / accessible Workouts; the same visible navigation entry was then used successfully. |
| A screenshot read was requested before the failed navigation step had produced its file | FileNotFoundError; the later successful native navigation produced the actual screenshot. |
| Export step searched for an OS window titled Save | Download current backup had already opened the actual untitled Save dialog. The private OS screenshot established the live dialog, and it was operated directly. No second export was triggered. |
| Packet-writing command exceeded the tool input limit | Validation rejected it before delivery to the controller; the same packet was written through an owned private step file. |
| Completion wait omitted the final period from Complete backup saved. | The actual Save succeeded and the archive existed. Observation of the same state found the exact completion message. Save and export were not repeated. |

The immediate 1024 px history capture caught transition opacity; a separate settled capture was retained. Initial action scripts, private screenshots, DOM and raw observations remain private. [OBSERVATIONS.json](OBSERVATIONS.json) records the bounded failure ledger.

## Deliverables and closure

- [RESULTS.json](RESULTS.json): scores, decisions, exercised scope and recorded values.
- [PRESERVATION.json](PRESERVATION.json): complete-comparison outcomes and every operated-record field change.
- [OBSERVATIONS.json](OBSERVATIONS.json): retained driver failures and actual effects.
- [CLEANUP.json](CLEANUP.json): owned process groups, ports, display and controller closure.
- [PUBLIC-MANIFEST.json](PUBLIC-MANIFEST.json): exact repository-relative publication paths.

No candidate source was changed. No files were staged, committed or pushed by this review. Cleanup results are recorded after the same controller and its owned browser/backend/display are closed and its output is drained.
