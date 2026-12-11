# Atlas 503 — readable exercise summaries and the next logging action

Frozen on 10 December 2026 at 18:23:08.999 UTC. Baseline: frozen Atlas 500. This is an author correction responding to the [independent 502 review of Atlas 500](../final-daily-cold-502/REPORT.md).

## Outcome

The recorded exercise summary now gives its full title, recorded-set toggle and ellipsis their intended space. Completing an exercise can reveal the next unfinished exercise immediately. The existing Today primary action now says **Finish workout** when the selected active session has recorded every prescribed set.

The original 502 judgment remains associated with **Atlas 500**: first impression **8.6**, willingness to try **8.4**, daily use **7.6**, world-class **7.8 / No**. Atlas 503 has no new independent product score in this author report.

## Three focused changes

**Collapsed exercise layout.** The intended hidden tools were being restored by a later, more specific generic flex rule. The collapsed two-column grid left the exercise title in a narrow column while Rest, Previous, add and estimated 1RM occupied the other column. Two CSS declarations restore the existing collapsed layout and hidden tools. At 390px and 320px, the complete Bench Press title remains readable and the ellipsis remains a 44 × 44px native target. The expanded card retains its original controls.

**Completion to the next exercise.** After a successful first recording of an exercise's last planned set, the card uses its existing recorded summary when its existing pending draft, edit, ordering and batch conditions are clear. The existing next-control focus path brings that control into view if needed. An active manual rest timer keeps the card expanded; the existing automatic timer preference also keeps that path open. Native inputs remain mounted and the persistence handlers are unchanged. The actual Rest → final Log test preserved the active rest timer and expanded card.

**Today action meaning.** The ten-set session observed after finishing the five-set workout was still **active**, although all its sets were recorded. The original active-priority selection opened the correct remaining active session. The previous **Review workout** label caused the completed-session interpretation. Both existing responsive CTA variants now say **Finish workout**, with the same target and handler. Session identity, dates, selection order and data scope are unchanged. The original 502 observation remains in its sealed report; the private complete records establish the active status.

Exact changes are in [PREPARED.json](PREPARED.json), with complete public owners in [SOURCE-MAP.json](SOURCE-MAP.json).

## Native comparison

All four fresh test recipients restored the original **409 records, seven files and 11 drafts** through the product's native restore interface. The initial primary images retain the original **3/5** workout and next Bench Press **40.5 kg × 8**.

| Observed state | Atlas 500 | Atlas 503 |
|---|---:|---:|
| 390px collapsed title glyph / ellipsis overlap | 906.91 px² | 0 px² |
| 320px collapsed title glyph / ellipsis overlap | 2,511.44 px² | 0 px² |
| 390px card height immediately after native last Bench Log | 553.06px, expanded | 79px, summary |
| 390px next Log control bottom | 1085.17px | 603.11px |
| Usable viewport bottom, 390 × 844 | 785px | 785px |
| Complete controls in each matched state | 35 | 35, all values equal |
| Complete controls after the same normal reload | 35 | 35, all values equal |
| Remaining active 10/10 session CTA | Review workout | Finish workout |

The original reviewer path was reproduced separately: desktop Log moves the workout from 3/5 to 4/5, then the viewport changes to 390px. The candidate automatically shows the recorded summary and next Log control. Four strict expanded/collapsed comparisons at 390px and 320px preserve all 35 complete control values. The baseline's 320px pointer attempt was blocked by estimated 1RM; keyboard activation retained the baseline expanded image. Candidate pointer activation and ellipsis opening succeed.

A second fresh pair performed the Bench Log **at 390px**. The next Log action moved into the usable viewport without a manual collapse. Both sides then underwent the same normal reload, logged the remaining Row set, finished at **5/5**, reloaded and opened Today. Both primary actions opened the same expected remaining active session identity; the candidate uses the corrected label. All observed matched states have zero positive document-level horizontal overflow.

Receipts: [matched headers and complete values](../../../../evidence/v08/atlas-title-503/06-MATCHED-WORKOUT.json), [native phone sequence](../../../../evidence/v08/atlas-title-503/08-PHONE-CONTINUITY.json), [Rest and completion](../../../../evidence/v08/atlas-title-503/07-COMPLETION-AND-CTA.json).

## First failures retained

The first heading locator did not account for the nested Analyze button's accessible name. The baseline 320px pointer collision is a product failure and remains visible in the selected original image. An initial reload comparison used immediate post-Log values as its expected state; three controls differed after recreation. Comparing the same normal-reload lifecycle on both frozen candidates resolved that test assumption: all 35 complete values match, including the original desktop path. The first snapshots and failure records remain private. No source change was made to suppress that comparison.

An early selection/date hypothesis was withdrawn after complete record identity and status inspection. The final three-owner source leaves Today selection and native data scope untouched. [FIRST-FAILURES.md](FIRST-FAILURES.md) records the distinctions.

## Source, delivery and closure

TypeScript checking and the normal production build both exited 0. The public helper reconstructs **1,476 complete files** from the complete frozen 500 baseline: **three changed owners and 1,473 unchanged files**. Full file lists and direct bytes match the tested candidate. See [source replay](../../../../evidence/v08/atlas-title-503/SOURCE-REPLAY.json) and [reproduction instructions](REPRODUCE.md).

[PUBLIC-MANIFEST.json](PUBLIC-MANIFEST.json) is the exact public scope, including the two existing 447 primary-image dependencies. Full records, control values, DOM snapshots, authentication, native archives, local runtime data and raw logs stay in private task storage. The controller closed normally at **18:29:35.468 UTC**, exited **0**, and its output was fully drained. All **12 owned process groups** stopped, four browser contexts closed, ports **30550–30559** closed, and display **:153** was removed. The [closure receipt](../../../../evidence/v08/atlas-title-503/CONTROLLER-CLOSE.json) records the bounded observations.
