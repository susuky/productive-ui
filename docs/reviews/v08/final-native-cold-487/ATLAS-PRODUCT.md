# Training Atlas 488 — independent product review 487

## Verdict

**I would use Training Atlas daily for this training routine. A non-designer could be happy to ship this result. My world-class judgment is not yet.**

The useful part of the product survives real work: an imported unfinished plan retains its complete note, practical exercise changes become saved versions, a session moves across program weeks without moving the following sessions, and Today returns to the actual next unfinished set. The remaining gap is most visible on a small phone. Program management and repeated calendar actions consume more space than their importance warrants.

| Measure after native use | Score | Judgment |
| --- | ---: | --- |
| Visual craft | 8.1/10 | Coherent and distinctive in Today; less resolved in dense mobile management screens |
| Core workflow | 8.5/10 | The requested import, draft, save, reload, continuation, and reschedule sequence completed correctly |
| Daily use | 8.4/10 | **Yes** |
| Exceptional / world-class outcome | 8.0/10 | **Not yet** |
| Would a non-designer be happy to ship it? | — | **Yes** |

These measures are separate judgments, not a combined average. The sealed [first response](ATLAS-FIRST-LOOK.md) remains unchanged: visual 8.2, desire to try 8.4, daily-use inclination 8.1, exceptional/world-class 7.8. Actual use raised my confidence in the workflow and exposed a more concrete mobile layout weakness.

## Exact candidate and review boundary

- Frozen source: `.artifacts/atlas-schedule-488/source`.
- Existing build: `.artifacts/atlas-schedule-488/dist`.
- Fixed neutral entry: `docs/reviews/v08/final-native-cold-487/ATLAS488-START.md`.
- Original complete native input: `evidence/v08/release-checks/current-refinements-456/natives/atlas463/441-original-active.atlas`.
- Native run: isolated empty recipient on port 30562, through the candidate's normal sign-in, import, navigation, editing, and export UI.
- Viewports used: 1440 × 900, 390 × 844, and 320 × 568.

I individually opened all eight fixed-entry images before using Atlas. I did not read author reports, other reviews, supplied scores, benchmarks, source maps, or Skill source. Candidate implementation contents and the formal Training Atlas repository were not used to decide these scores. Source and build remained read-only.

## What I actually did

### Restore the complete workspace and resume the existing draft

The empty Today view offered Bring your history. I used Data and settings → Restore from complete backup, selected the original native file, and confirmed the restore. The application reported **409 records, 7 files, and 11 drafts**.

In Plan library, I opened **December Base — three calm mornings**. Week 1 contained December 1, 3, 5, and 7 sessions. The December 5 session was the saved **Saturday — Mixed C** plan, with a Resume draft action. That action opened the existing draft named **Saturday — west room equipment plan**. I kept this draft name exactly as imported.

The distinction mattered in practice: the saved version had an 857-character note, while the unfinished draft had a complete 2,264-character note with additional equipment and handoff paragraphs. The resumed editor showed that complete draft. I read and stored the textarea's full value rather than using a calendar preview or note summary.

### Make a practical adjustment, save, and return

For the first exercise, Trap Bar Deadlift, I changed rest from **180 to 210 seconds** and equipment from empty to **West room trap bar**. The imported draft's **70.5 kg × 6 reps** and three sets remained in place. I saved, waited for Synced, reloaded normally, returned through the program, and reopened the plan.

The complete 2,264-character note was unchanged. The practical settings read back as 210 seconds and West room trap bar. This first save created version 2 from the imported draft.

I then appended one short Arrival follow-through section at the end of the note using the editor. The result was **2,489 characters**. Its entire value equaled the original 2,264-character draft plus the intended continuation, including paragraph breaks. After Save, Synced, and another normal reload, I reopened the editor through the program and read back the complete same value. Version 3 held this continuation, with exercise targets unchanged from version 2.

The editor was usable at all three widths. The long note expanded through normal page scrolling, and the fixed Save action remained available on the narrow phone.

### Move December 5 to December 19 without moving later sessions

In Calendar, I opened Reschedule on **Saturday — west room equipment plan**. The current date was December 5. I entered **December 19**, left **Shift this day and later workouts in this cycle** unchecked, reviewed the displayed old-to-new date change, and saved.

After reloading:

- Calendar showed the same named plan under **Saturday, December 19**.
- The old December 5 placement was gone.
- Program Week 1 retained December 1, 3, and 7, with the moved target absent.
- Program Week 3 contained the target on December 19.
- Opening that target from Week 3 and returning to Edit plan recovered the complete 2,489-character note.

The current native export confirms that the target schedule kept its original identity, original December 5 date, original version reference, training block, and planned status. Its current date and selected saved version changed. All 21 other plan records, including their complete schedules, remained equal after the recipient account mapping. [Operation receipt](../../../../evidence/v08/final-native-cold-487/ATLAS-RECEIPT.json) · [Complete-value receipt](../../../../evidence/v08/final-native-cold-487/ATLAS-NATIVE-RECEIPT.json)

### Continue the actual ongoing workout

I returned to Today and selected Continue workout for the imported ongoing **Friday — west room follow-through** workout. Today showed three of five sets recorded and the next Bench Press set at **40.5 kg × 8 reps**. Continue took me to the pending third Bench Press row, with the two existing Bench Press sets and the existing Row set retained.

This clarified the first-look concern about 3/5 versus 3/3: the former describes the workout's recorded-set total, while the latter identifies the next set within Bench Press. The pending row's 40.5 kg came from the actual ongoing state; the 42.5 kg prescription remained visible separately. That makes Today useful for a real interruption and return. I did not log a new training set.

## Complete native values and media

I used Download current backup and completed Chrome's native save dialog. The resulting native backup was read in full. Record comparison includes every field; the account identifiers changed because the workspace was imported into a new recipient. Draft keys and draft user IDs received the same recipient mapping.

| Item | Observed result |
| --- | --- |
| Native records | 409 before, 411 after |
| Missing original records | 0 |
| Original records with complete values unchanged after recipient mapping | 408 |
| Changed original record | The target plan: revision, updated time, name, note, and schedule |
| Added records | Two plan versions, corresponding to the two saves |
| Original plan versions | All 26 complete values retained; 28 versions after saving |
| Other plans | All 21 complete values and schedules unchanged |
| Session records | All 24 complete values unchanged |
| Exercise blocks and sets | All 80 blocks and 214 sets unchanged |
| Media | All 7 complete byte sequences equal |
| Session-note drafts | All 10 complete values retained after recipient key/user-ID mapping |
| Imported plan draft | Saved into version 2; the draft slot was cleared |
| Original saved note | The 857-character note remained in the original saved version |
| Resumed draft note | 2,264 characters preserved by the first save |
| Continued note | Exact original draft plus continuation; 2,489 characters in both current plan and version 3 |

The draft's exact existing name was committed by Save; I did not rename the plan during the review. The other change to its note came from the deliberate continuation. Both saved versions contained the expected exercise targets: the existing draft values plus the rest and equipment adjustments. These results support a dependable daily workflow.

## Remaining deductions, in priority order

### 1. The 320 px Program header spends the first viewport on management

In the saved program screenshot, **3 weeks · 4 sessions · 2026-12-01 — 2026-12-21** is squeezed into a narrow column beside Notes, Edit, and Delete. It wraps into six lines. Combined with the title, view selector, week tabs, and add actions, this leaves only the first session's date at the bottom of the initial viewport.

This is the most concrete visual deduction from native use. Move Edit and Delete into the existing overflow area, give the date metadata the available width, and tighten the title-to-week spacing. The first actual session should appear meaningfully within the initial 320 × 568 view. No additional explanatory labels are needed.

Evidence: [Program at 320 px](../../../../evidence/v08/final-native-cold-487/atlas-program-saved-320.png).

### 2. Calendar repeats an expensive secondary-action row

At 390 px, each calendar card has Use workout, Reschedule, and Replace on one row, then Skip by itself on another. Repeating that lone Skip row adds noticeable scrolling in a populated calendar.

Keep Use workout and Reschedule visible. Put Replace and Skip together in a compact secondary menu within the existing action area. This would give more room to the session name, date grouping, and neighboring workouts without removing an action.

Evidence: [Moved session in Calendar](../../../../evidence/v08/final-native-cold-487/atlas-calendar-moved-390.png).

### 3. A long scrolled note loses the plan's identity

While reading the bottom of the long note on a narrow phone, the fixed header says only Edit plan. The actual plan name has scrolled away. Because several sessions have similar names and notes, maintaining identity would make a return to work feel more certain.

Use the current plan name in the existing editor header once the name field is offscreen. Keep Save where it is. The current fixed action is helpful; another full row would increase the same space problem.

Evidence: [Long note at 320 px](../../../../evidence/v08/final-native-cold-487/atlas-long-note-320.png) and [continued note](../../../../evidence/v08/final-native-cold-487/atlas-note-continued-320.png).

### 4. Data and settings has weaker density and character than Today

The native import and export actions are plainly named and worked. Their screen still uses a large backup panel, generous gaps, and widely separated disclosures. At small widths, routine data management feels slower to scan than the active-workout composition.

Compress the panel spacing and place restore status close to its action. Preserve the clear count and completion feedback. Today already demonstrates the stronger standard: one obvious next action, compact context, and restrained secondary content.

## Driver and observation issues retained

The original failed attempts remain in private diagnostics; successful retries did not replace those records.

- A generic ZIP/JSON/gzip inspection of the native Atlas backup failed because the file uses its own chunked container.
- A first decoder assumed manifest entry order matched payload order. Deduplicated chunks made that assumption wrong.
- A subsequent decoder treated the record entry as one JSON value; it is newline-delimited JSON.
- Resolving the container from its own header, chunk references, and record lines produced the complete values used above. No new digest mechanism was introduced.
- An empty process-input call with a mistyped process ID was rejected before input was delivered; the existing controller continued unchanged.
- One reschedule screenshot captured a transition before the dialog had settled. The stable ready-state screenshot is the published evidence.
- Chrome used its native Save dialog for backup output. A browser download-event listener was not the completion signal; the saved complete file and subsequent content read supplied that signal.

These are driver or observation issues. The requested native product operations completed. My deductions come from the observed interface and interaction cost.

## Daily-use and outcome judgment

**Daily use: yes.** Today can return me to the precise unfinished set, and the plan workflow now earned trust through preserved long content, saved versions, and a correctly scoped date move. I would keep using this for the routine represented in the imported workspace.

**A non-designer happy to ship: yes.** The main training screen has a clear identity, meaningful data, and a useful next action. The product behaves like a working tool.

**World-class: not yet, 8.0/10.** The gap is the consistency of attention across the whole experience. Today is purposeful; Program and Calendar on a small phone still give scarce vertical space to management controls and repeated secondary actions. Resolving those three concrete mobile layouts would improve the daily experience more than adding decorative polish or more helper text.
