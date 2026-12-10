# Training Atlas — cold product review 455

## Decision

**7.7/10 overall after actual work. Daily strength-training use: yes. Visually exceptional: no. World-class at first glance: no.**

The original first response remains sealed at **7.7/10**, observed on 2026-12-10 at 05:37:14.680 UTC. Actual work strengthened confidence in keeping a training journal here. The visible design remains calm, mature and coherent; its clearest strengths are the plan editor, an explicit return to an active workout, and readable primary values.

The final decision uses this review's actual screens, actions and native files. Continuation provenance is recorded separately. No candidate product files were changed during this review.

## Actual work

I imported the complete existing author workspace: 409 records, 7 original attachments and 11 unfinished drafts. I resumed the Saturday equipment-plan draft, read its long note, changed the first target to 70 kg for 5 repetitions, appended English and Traditional Chinese preparation instructions, left and reopened the draft, reloaded it, and saved version 2. Original plan-version records remained intact.

I also opened the separate existing active-workout branch. Its Friday-origin session began with 3 of 5 sets recorded. I recorded the remaining bench and incline-row sets, kept the exercise and set sequence, wrote a complete bilingual session note, edited the name and duration, inspected date controls, reloaded the result, and read the exercise-history chart through its keyboard controls. All five sets were recorded before workout completion.

The final handoff used a new empty recipient account. I imported the complete active export, read back the full note and all five set values, added a concrete next-session setup note, finished the workout, reloaded, and exported the recipient's complete workspace. The expected note and completed state persisted.

### Screens and magnification

Actual views were used at 1440 × 1000, 390 × 844 and 320 × 568. The initial keyboard shortcut did not change Chrome zoom; the later native Chrome operation did. Recorded metrics were `innerWidth=720`, `innerHeight=500`, `devicePixelRatio=2` from the 1440 × 1000 viewport. The logger and full note remained usable; zoom was returned to 100%.

- [Plan editor at 320 px](../../../../evidence/v08/actual-cold-455/frames/22-edit-320.png)
- [Active Today card at 320 px](../../../../evidence/v08/actual-cold-455/frames/35-all-recorded-not-finished-320.png)
- [History values at 320 px](../../../../evidence/v08/actual-cold-455/frames/37-chart-values-320.png)
- [Native Chrome 200% logger](../../../../evidence/v08/actual-cold-455/frames/40-native-chrome200-logger.png)
- [Recipient after completion](../../../../evidence/v08/actual-cold-455/frames/62-recipient-completed-today-320.png)

## Product findings

| ID | Priority | Observation and practical effect | Recommended change |
| --- | --- | --- | --- |
| 455-F01 | P2 | In the initial Today state without an active workout, three estimated 1RM rows occupy the first 320 × 568 screen before the useful training log. The active-workout state handles returning work well: the resume/review card is first and clearly states 5/5 recorded. | Put the next useful session or recent working entry ahead of the estimated 1RM group in inactive Today. Preserve the effective active-workout card. |
| 455-F02 | P3 | Secondary dates, estimate explanations and metadata appear small beside the primary values. Large form text is comfortable; dashboard supporting text receives much less visual weight. | Increase supporting text size and adjust spacing within its existing group. Keep the large numbers and action hierarchy. |
| 455-F03 | P3 | One high training-volume day dominates the chart's range. In the selected Bench Press range, 9 December is 9,311.5 kg·reps and 10 December is 923.5 kg·reps. Ordinary-day variation becomes hard to judge at a glance. Values disclosure and keyboard selection expose exact records. | Give the selected range a compact contextual reading of ordinary-day change while retaining actual values and the accessible table. |

These are composition and readability findings. Actual plan editing, set recording, note, completion, reload and native handoff reached their intended saved states.

## Preservation result

**Passed. Every original record ID was retained. All 21 original-attachment comparisons across three legs were byte-for-byte equal.**

| Leg | Records | Drafts | Full-value result |
| --- | ---: | ---: | --- |
| Original author → saved Saturday plan | 409 → 410 | 11 → 10 | 408 untouched records equal in every field after exact owner-ID remapping. One plan updated; version 2 added. The saved draft became that version. All 10 remaining note drafts retained their full values. |
| Original active branch → five recorded sets | 409 → 409 | 11 → 11 | 406 untouched records equal in every field after owner remapping. Changes are the authored session edits and two newly recorded sets. All drafts retained their full values. |
| Active export → recipient continuation | 409 → 409 | 11 → 11 | 408 untouched records equal in every field after owner remapping. The session received the appended setup note, completed state and completion time. All drafts retained their full values. |

The comparison includes whole row values, nested arrays, sequence, notes, record revisions and timestamps. Unchanged records match after only the exact account-owner identifier is replaced. Revisions and update times changed on UI-edited records. Original plan versions remain present and unchanged. The new version contains the complete expected note and four expected targets.

Complete values: [66-full-value-preservation.json — bounded summary](https://github.com/susuky/productive-ui/blob/main/evidence/v08/release-checks/current-refinements-456/70-bounded-evidence.json). Raw differences: [65-full-preservation-first-pass.json — bounded summary](https://github.com/susuky/productive-ui/blob/main/evidence/v08/release-checks/current-refinements-456/70-bounded-evidence.json). Final result: [67-preservation-result.json](../../../../evidence/v08/actual-cold-455/67-preservation-result.json).

### Complete native outputs

| File | Bytes | Content |
| --- | ---: | --- |
| 50-main-after-work.atlas (private input) | 712,485 | Saturday plan saved; 410 records, 7 attachments, 10 drafts |
| 41-active-after-work.atlas (private input) | 711,462 | Five sets recorded before workout completion; 409 records, 7 attachments, 11 drafts |
| 64-recipient-continued.atlas (private input) | 711,640 | Recipient's appended note and completed workout; 409 records, 7 attachments, 11 drafts |

These are complete native workspaces. The six received input branches remain in the evidence inputs directory.

## First failures and recovery

All first failures remain recorded in [FIRST-FAILURES.md](FIRST-FAILURES.md) and the public action log. The first native export awaited a browser download event while Chrome had opened its operating-system save picker. That original picker was completed. The main export similarly completed its already open picker. Each branch has one originating export action; recovery continued the same picker.

The recipient export followed the observed picker and saved successfully. No candidate patch was introduced and no completed product test was repeated during continuation.

## Publication and closure

Use [PUBLICATION-MANIFEST.json](PUBLICATION-MANIFEST.json) for the exact public allowlist and exclusions. Public action and launcher-log copies replace only generated local access-code and session-secret values. Raw authentication-bearing logs, browser traces and runtime profiles are excluded.

[CONTINUATION-PROVENANCE.md](CONTINUATION-PROVENANCE.md) records the original review, continuation and incidental task-summary exposure. [CLOSURE.json](CLOSURE.json) records owned-process cleanup.
