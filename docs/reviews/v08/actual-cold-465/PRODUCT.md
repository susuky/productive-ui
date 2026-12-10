# Product judgment — sealed before Skill review

Sealed 2026-12-10. Candidate B, exact v5 normal build. No author judgment, other review, benchmark conclusion, or candidate Skill was read before this seal.

## Decision

**B is a strong daily training product. Actual output: 8.8/10. World-class actual UI/UX: no.** The chosen real workflow completed successfully, including native transfer and continued work. The strongest result is the continuity of real work: pending sets, full long notes, original attachments and unfinished drafts remain useful across views, reload and a different account. The remaining gap is the quality and consistency of the finished interface, rather than a broken core journey.

First-glance judgment stays as sealed: A 8.0, B 8.4, choose B; neither world-class at first glance.

## What I actually did

Imported the active original native workspace through the original restore UI into a separate empty source runtime. It contained 409 records, seven original attachments, one plan draft and ten session-note drafts. Preserved the imported browser state before edits.

Opened `Friday — west room follow-through · 437` from Today. Read the planned next bench set and previous values. At 320×568, saved a session note using Tab to the Save notes button and Enter. Changed bench set 3 from 40.5 to 40 kg, retained eight repetitions, selected RPE 7 and logged it. The application saved the set on logging. Reload showed 40 kg, eight reps, RPE 7 and 4/5 recorded. The complete session note also survived reload.

Used the narrow More menu to reach Plans and resumed the existing Saturday draft. Read the complete long original note, retained its entire text, appended an equipment decision, and changed the trap-bar plan from 70.5 to 70 kg. Closed without committing the plan, reloaded and reopened: the full text and weight matched. This deliberately retained the unfinished draft and its original version.

Used real headed Chrome on X465, with native Ctrl+0 followed by five Ctrl+plus keystrokes. The Chrome menu visibly reported **200%**. The page changed from innerWidth 1440 / DPR 1 to innerWidth 720 / DPR 2, with unchanged outer window size. At that zoom, used Control+End to reach the end of the long plan note, typed another real preparation detail, and used Tab to reach Add exercises. Document width was 720 against a 720 CSS-pixel viewport. No horizontal overflow occurred in that state.

Exported a complete `.atlas` through the original Download current backup control and the native OS Save dialog. Created an independent recipient server and browser context: its original UI showed Your first workout and its records, outbox, snapshot and conflicts stores were all zero. Imported the source native file through the original UI. The recipient reported 409/409 records, 7/7 original attachments and 11/11 unfinished drafts.

Exported the untouched recipient to verify the full round trip. Then reopened its plan draft, verified the entire original-plus-added note and 70 kg value, appended an evening continuation, and reloaded to read it back. Reopened the transferred workout, verified bench 40 kg / RPE 7 and 4/5 recorded, logged the remaining row at 17.5 kg per hand × 10 / RPE 8 on a 390×844 view, and finished the workout. Reload retained those values. The final native export confirms session status `completed`.

## Preservation result

| Comparison | Observed result |
| --- | --- |
| Original → source after work | All 409 original record IDs retained; 407 records fully equal apart from recipient owner identity. Only the chosen session note and bench set changed. |
| Source → untouched recipient export | All 409 records equal apart from owner identity, with no missing or added IDs. |
| All seven original attachments | Full byte equality in source, recipient round trip and final continued export. |
| Source → recipient drafts | All values of the one plan draft and ten note drafts equal after mapping only structured account identity fields and draft keys. |
| Original → final after continuation | All 409 IDs retained; 406 records unchanged apart from owner identity. Three intentional changed records: selected session and two selected sets. |
| Original ten session-note drafts | Complete values retained through all stages after account identity mapping. |
| Existing plan draft | Original full note preserved as prefix; only fields deliberately edited in the task changed. Draft remained unfinished. |

Logging the pending row also materialized previously absent optional fields as null, empty strings or an empty gear array. No previously populated optional value was erased. See `continued-row-field-changes.json`.

The first raw equality reports mark drafts unequal because their account IDs changed. `draft-preservation.json` performs the complete comparison with only structured `key`, `userId` and `ownerId` remapped. It preserves full note text, complete fields and all other values for the comparison.

## Strongest qualities

- The actual workout table is more useful than a decorative dashboard: previous values, current weight, repetitions, effort and logged state are adjacent.
- The 320 px set editor keeps all three values and the Log action usable without horizontal scrolling. The note editor uses the screen for writing and keeps its save action accessible.
- Resume draft leads directly to meaningful unfinished work. Large existing notes remain intact and editable; the user does not need to reconstruct context.
- Complete export includes local unfinished work and original media. The recipient can actually continue the task after import.
- Native zoom and keyboard use worked in the long draft, with visible focus and correct continuation through controls.

## Why the actual result is below my world-class threshold

1. **The product changes visual language during a normal task.** Today, Plans and training use B's blue, condensed-heading system; Data and settings reverts to the original green rounded controls and sidebar selection. `30-final-native-saved.png` records this contrast in the same real journey. The product feels like a strong refinement over selected surfaces rather than one fully resolved system.
2. **The first plan dominates a narrow library.** In both initial 320 px plan frames, the featured title, metadata and draft entry consume the first working screen before the session list. Resume draft is useful, but the composition asks too much space of one object when browsing several plans.
3. **The bottom navigation visually blends with content behind it.** This is visible in the sealed initial 390 and 320 frames. It weakens the clean reading edge that the rest of B is trying to establish.
4. **Completion feedback is comparatively quiet.** After Finish workout and reload, the recorded ratio and finish action disappear; the retained visible feedback is Sets saved. The final native record is correctly completed. A clearer completed state would make this important transition easier to recognize.

No product-blocking failure occurred in the selected journey. These observed craft and feedback issues keep my judgment below world-class, despite excellent persistence and transfer behavior.

## First failures retained

The original failed tool attempts and first-state images remain in private controller errors and the public screen sequence. Locator errors included querying Bring your history, Notes and More by guessed button names instead of their actual semantics; waiting for background Resume draft text to disappear after opening a dialog; and matching both Close controls in the desktop dialog. The redundant Save changes click raced with the successful Log action that had already saved the set. Native file-picker attempts initially entered the absolute name without completing the Save action; the still-open dialog and absent output file were observed before clicking Save. Initial native menu capture occurred during painting; the subsequent retained capture shows 200%. None of these is counted as an application failure.

No application code, styles or original native input was modified. The original full UI was used throughout. All operating evidence was produced before reading the Skill.
