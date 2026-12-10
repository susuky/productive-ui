# Independent product review — actual cold 471

Sealed on 2026-12-10 after completing the ordinary product task and closing every owned runtime, before reading the frozen Skill, author reports, benchmarks, or previous review contents.

## Verdict

**I would use this product for daily training. Overall product experience: 8.2 / 10. The complete product has not yet earned a world-class UI/UX verdict.** The active-workout hierarchy and work preservation are strong. The ordinary settings route and the amount of navigation needed around editing and advanced plan settings have a lower level of finish than the leading Today screen.

The full original workflow succeeded: correction, remaining sets, a completed workout, notes, an original long plan draft, reload, 320 px operation, actual headed Chrome at 200%, complete native export, restoration into a genuinely empty independent recipient, useful continuation there, and complete native re-export. The final comparison found no missing records, drafts, or original media. Candidate application source was not edited.

The first-glance visual score remains the independently sealed **8.0 / 10** in [FIRST-GLANCE.md](FIRST-GLANCE.md).

## Task and actual outcome

The reviewer chose a realistic return to an unfinished upper-body workout: reconcile the recorded effort with the repetitions actually completed, finish the remaining sets, and carry the result into the next planned session. This was followed by moving the complete workspace to a new device and recording its equipment choice.

The source installation began with an empty account and the normal first-workout screen. The original `441-original-active.atlas` was restored through Import existing records and Restore from a full backup. The complete input contained 409 records, seven original attachments, one plan draft, and ten session-note drafts.

The unfinished Friday session had three of five sets recorded. I corrected the second bench set from 42.5 kg × 8 at RPE 8 to 42.5 kg × 7 at RPE 8.5. I recorded the remaining bench set at 40.5 kg × 8, RPE 8.5, and the incline-row set at 17.5 kg per hand × 10, RPE 8. The workout reached five of five recorded sets and was completed through Finish workout. The correction and completion were read back after reload and again in the recipient's normal workout history.

The original session note was empty. I wrote a 639-character account of the missed repetition, the next load decision, rest, and equipment sequencing. Save notes and subsequent reload preserved the exact text. The recipient's Notes dialog also returned the same 639 characters.

The Plans library exposed an explicit Resume draft entry for Saturday — west room equipment plan. Its original 2,264-character note was read in full from the actual editor and compared with the complete native input. I retained that entire text, appended the training-based adjustment, changed the incline prescription from ten to eight repetitions, and changed rest from 90 to 120 seconds. The resulting 2,650-character note and prescription survived closing, reloading, and reopening the draft. The original deadlift draft at 70.5 kg × 6 remained intact.

In the independent recipient, I resumed that same draft, recorded West room bench 4 as the equipment, extended the existing technique note, and appended the arrival check. The resulting 2,945-character note survived reload and remained a recoverable unfinished draft. This was useful continued planning work after the transfer.

## Small screens and native browser zoom

At **320 × 568 CSS px**, I recorded the remaining sets, opened and saved the workout note, completed the workout, navigated through More features into Plans, read the original long draft, and continued it. The set table turns into compact labeled rows; weight, repetitions, and RPE remain readable. The plan editor uses the full screen with a visible save region. Long notes require vertical scrolling, but their text is not truncated or replaced.

At **actual native Chrome 200%**, the browser menu visibly displayed 200%. The measured viewport was 720 × 450 CSS px with devicePixelRatio 2 and document scrollWidth 720, from a 1440 × 900 viewport at normal zoom. No CSS zoom, transform, or device-scale emulation was substituted. In that state I opened the nested technique/rest controls, changed rest to 120 seconds, closed the editor, reloaded, reopened it, and read back both the complete note and the saved rest value.

The enlarged plan editor remained operable. It required substantial scrolling through the long note and nested advanced controls; at this width its modal treatment is less space-efficient than the 320 px full-screen editor. The work area feels engineered for completeness more than edited for the shortest path to the next decision.

Selected evidence: [320 px recorded sets](../../../../evidence/v08/actual-cold-471/09-narrow-after-log.png), [320 px original long draft](../../../../evidence/v08/actual-cold-471/14-original-long-draft-320.png), [native 200% rest readback](../../../../evidence/v08/actual-cold-471/21-native200-rest-reloaded.png). The full browser-menu capture remains private with the runtime artifacts.

## Complete native transfer

Both exports used the ordinary Download current backup action and Chrome's unmodified native save picker. The source export went to a new recipient using its own port, state directory, database, access details, account, and browser context. Its state directory did not exist before creation. The first-workout empty screen was captured before importing anything.

The recipient restored all 409 records, all seven attachments, and all eleven unfinished drafts through the ordinary import UI. The 2,650-character draft, eight-repetition prescription, 120-second rest, completed workout, corrected set, and 639-character session note were all read from the actual recipient interface. I then performed the equipment and note continuation described above and exported the complete workspace again.

The direct comparison covers every native record and draft. It maps the source owner identity to the new account identity and compares the complete remaining values. Media uses direct byte equality. No new checksum, hash, or fingerprint machinery was introduced.

| Comparison | Observed result |
|---|---|
| Original input → source export | 409 records retained; 405 unchanged; four changed records correspond to the corrected set, two completed sets, and completed session/note. |
| Source export → recipient final export | All 409 record values exactly match after owner identity mapping. No records are missing or added. |
| Original session-note drafts | All ten retained exactly after owner mapping in the source and recipient. |
| Original plan draft | One retained throughout. Full original note is the exact prefix of the 2,650- and 2,945-character continuations. Changes match the UI actions. |
| Training drafts | Zero before and after. |
| Original media | All seven retained with their original names and exact bytes; 326,955 media bytes in total. |

The original-to-source comparison also exposed optional set fields changing from absent to empty/null defaults when the pending row was recorded. The values were inspected: no populated original values were cleared. This normalization is recorded separately from the intended status and effort changes.

Complete results: [native-comparison.json](../../../../evidence/v08/actual-cold-471/native-comparison.json). Evidence of the empty recipient: [24-recipient-genuinely-empty.png](../../../../evidence/v08/actual-cold-471/24-recipient-genuinely-empty.png). Continued work: [27-recipient-continued-note-reloaded.png](../../../../evidence/v08/actual-cold-471/27-recipient-continued-note-reloaded.png) and [30-recipient-workout-readback.png](../../../../evidence/v08/actual-cold-471/30-recipient-workout-readback.png).

## First failures and classifications

All first attempts remain recorded. None was silently replaced with a later passing result.

| First attempt | Classification and observed resolution |
|---|---|
| Reloaded after correcting recorded values while Save changes was still present | Reviewer sequencing error. The corrected values survived as a local draft. Explicit Save changes persisted them; subsequent Log actions reached five of five and survived reload. |
| Tried the rest field after opening More options but before opening Technique, velocity and rest | Reviewer locator/navigation error. The nested disclosure was visible in the UI. Opening it allowed the 120-second edit and reload at native 200%. |
| Entered the full export filename and pressed Return, then assumed the chooser had saved | Reviewer native-picker error. The original picker remained open and no file had been written. Clicking its visible Save button completed the same export operation. The export action was not restarted. |
| Started the recipient-import step before the failed export step had created a recipient | Reviewer orchestration error. It stopped immediately on an undefined recipient, before an import mutation. The recipient was then created once and the actual import completed normally. |

The completed workflow did not expose a confirmed product defect. Its main experience cost was the extra navigation around explicit save and nested plan options, plus the visual and information-priority gap in settings.

## Product judgment and next refinement

The leading Today state earns attention because its large next-set values are useful at the moment of training. The exercise illustrations, condensed headings, restrained blue actions, and low-decoration lists give it a recognizable character. The draft-resume entry makes unfinished work easy to recover. Data movement is unusually complete: the actual native recipient retained the work that often gets lost in a shallow export demonstration.

The strongest remaining design task is to make the ordinary settings and advanced-edit routes feel as deliberate as Today. At 320 px, settings spends most of the first usable screen on a horizontally scrolling category strip, format inventory, and large CSV chooser. Complete backup is the action needed for this task and appears much later. On desktop, that route uses rounded gray tabs and cards with a weaker hierarchy than the training view. This visible inconsistency is enough to withhold a whole-product world-class verdict despite the successful functional task.

A useful next refinement would prioritize the actual data operation at entry, reduce the first-view height consumed by supported-format copy, and shorten the path to an exercise's rest and equipment settings. The existing active-workout hierarchy and complete-work preservation should be retained.

## Runtime closure

All runtime work ended before the Skill assessment. Controller `ceaac16b0539414cada8d349e39f23e8` exited 0 with output fully drained at cursor 143559. The two native launchers and X471 exited 0, Chrome was closed, no owned descendants remained, ports 30400–30419 were free, the X471 socket was absent, and disk use was 77%.

See [runtime-closure.json](../../../../evidence/v08/actual-cold-471/runtime-closure.json). Raw native files, authentication, storage, picker captures, browser profiles, runtime logs, and full process details remain private.
