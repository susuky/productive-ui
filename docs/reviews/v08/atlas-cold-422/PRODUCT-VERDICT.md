# Training Atlas 414 — independent product verdict

**Status: SEALED PRODUCT JUDGEMENT**  
Reviewer: atlas-cold-422  
Task: 083992d553364c9a8f2dee3214344a95  
Criteria: [CRITERIA.md](CRITERIA.md), declared before the neutral package, application UI or implementation was opened.

## Decision

**Daily-use acceptance: PASS. First-glance exceptional: NOT MET. World-class acceptance: NOT MET. Weighted product score: 85/100.**

I would keep using this version for the daily work exercised here. The current-work presentation is coherent, native editing works, long notes remain usable on a short phone, and the complete workspace can be moved into a genuinely empty account and continued. Preservation is the strongest achievement.

The gap to the declared exceptional/world-class bar is the finish of the reading and retrieval experience. The desktop Journal search field collapses to 32.6875 px of input width, making a real query unreadable. On a narrow phone, the search result controls occupy enough height that the first result begins about 353 px down an 844 px viewport; a separate Clear search row repeats the clear entry already in the search field. These are visible costs in the actual long-history workflow.

The full Today screen is the strongest first-glance composition. The empty and active-work states are polished and understandable, but do not reach the same standard of information economy. In the active desktop view, a three-set exercise occupies roughly 538 px of card height, so only two of the four exercises are fully visible at 1440 × 1000. The original first impressions remain in [FIRST-IMPRESSIONS.md](FIRST-IMPRESSIONS.md).

## Original weighted scores

Each rating uses the predeclared 0–5 anchors. The score is the weighted sum of the observed ratings.

| Dimension | Weight | Rating | Contribution | Evidence and reason |
| --- | ---: | ---: | ---: | --- |
| Daily usefulness and task economy | 30% | 4/5 | 24 | Today exposes the active workout, recorded load/reps, recent log and exercise progress together. A returning user can open the work, read context, append a decision and save it. Journal retrieves the two records containing the real phrase “90 seconds”; the desktop query field and mobile result-header height add repeated retrieval friction. |
| Preservation and continuity | 25% | 5/5 | 25 | Complete native input, full browser/server restart, original media access, export through the native save dialog, import into a new empty state, draft continuation and final complete export all succeeded. Both UI imports reported 383 records, seven attachments and 12 drafts. Seven originals were downloaded through the product in both workspaces with identical content. |
| Visual craft and first-glance clarity | 20% | 4/5 | 16 | Restrained green palette, readable values, deliberate typography, coherent hierarchy and a strong populated Today screen. The active grid is spacious at a cost to visible work; the desktop search field is visibly unfinished at real content density. |
| Interaction quality and edit confidence | 15% | 4/5 | 12 | Native numeric Undo/Redo works on desktop and phone. Unsaved notes survive reload and a complete browser/server restart; saved continuation survives reopening. The normal native export flow gives a clear saved result. Reading and retrieval still require avoidable movement through large controls and long grids. |
| Small-screen usefulness and accessibility | 10% | 4/5 | 8 | The 390 px workflow has no horizontal document overflow; tested numeric fields are 44 px high. The short-phone note editor gives 484 of 640 px to the text area and keeps Save notes within the viewport. Journal's repeated clear control and tall search header reduce useful reading space. |
| **Total** | **100%** | | **85** | |

Raw scores and evidence identifiers are saved separately in [SCORES.json](SCORES.json). No target score or previous score was supplied or consulted.

## What the product does especially well

### Continuing actual work is straightforward

The populated Today screen gives an immediate next action: Review workout for the active “Cedar field — offline upper return · 381” session. It shows all four exercises and their recorded values without asking the user to choose a layout or interpret a generic dashboard. The active view keeps the plan, previous values, units, current values and RPE together.

I appended a concrete next-visit instruction to the existing full note, retained its original prose, saved it, reopened it and verified the saved content. I then left a separate unfinished continuation in the same note. This remained an active workout; the original Lower A plan remained at 0/6 recorded.

Evidence: screenshots 07, 08, 09, 13, 29 and 30; browser-results entries `native-edit-undo-redo`, `save-continuation-history` and `phone-edit-draft`.

### Long mobile notes are usable

At 390 × 640, the note editor provides a 364 × 484 px text area. The Save notes control occupies y=577 through y=625, inside the viewport. The retained-draft status, text and primary action remain visible and understandable. The user can read and continue the complete note instead of working in a small textarea below a large form.

Evidence: [30-phone-unfinished-note.png](../../../../evidence/v08/atlas-cold-422/30-phone-unfinished-note.png), [31-cold-draft-resumed.png](../../../../evidence/v08/atlas-cold-422/31-cold-draft-resumed.png).

### Preservation is demonstrated by continued use

The supplied complete native file was imported through the normal Restore from complete backup interface. The product reported:

- 383/383 records.
- 7/7 original attachments.
- 12/12 unfinished drafts.
- All restore steps complete.

A 1,150-character unfinished note survived closing the browser and terminating the supplied runtime normally, then reopening the same owned state and browser profile. The runtime exited with code 0 during this interruption exercise.

The primary workspace was exported through the actual operating-system save dialog. A separate state directory and browser profile were created on port 28501. Its new account first showed the genuine first-training empty state. Importing the primary export again completed at 383/383 records, 7/7 attachments and 12/12 drafts.

The receiver's note contained the exact 1,150-character unfinished continuation. I appended a new decision based on the original bench setup—rack hole 7 and the 20 kg bar—saved it, reloaded it, and confirmed the saved content. I then left a new unfinished follow-up, bringing the current note draft to 1,364 characters, and exported the complete receiving workspace.

Evidence: screenshots 06, 12, 31, 34–38 and 47; native-inventory.json; browser-results entries `cold-reopen-same-work`, `receiving-import-complete`, `receiving-continue` and `save-receiving-native`.

## Consequential weaknesses

### P2 — the desktop Journal query is almost unreadable

At 1440 × 1000, the visible Journal input measured **32.6875 px wide**. The empty placeholder is clipped, and the entered “90 seconds” query shows only its tail. Search itself returns the correct two relevant records; the problem is reading and correcting the query during daily retrieval.

This persists while the field is focused and after the page is returned to the top. The narrow phone gives the same field adequate width, so the problem is specific to the desktop arrangement observed.

**Acceptance for the next refinement:** give the search input the available toolbar space and preserve an immediately readable real query. Keep the existing filter entry beside it. Recheck the actual “90 seconds” search at desktop widths with the full workspace.

Evidence: [18-journal.png](../../../../evidence/v08/atlas-cold-422/18-journal.png), [25-search-top.png](../../../../evidence/v08/atlas-cold-422/25-search-top.png); browser-results entries `health-sleep` and `all-sleep-select-search`.

### P2 — mobile Journal spends too much height before the first result

At 390 × 844, the first result begins around y=353. The page stacks its heading and period control, search and Filters, scope selector, result summary, and a separate Clear search row. The search field already contains a clear entry. The first record's notes begin much farther down the screen.

The content remains accessible, and the single-column layout is readable. The cost is the amount of scrolling before a returning user reaches the sentence they searched for.

**Acceptance for the next refinement:** consolidate result scope and status into the existing control area, retain clearing inside the search field, and let the first relevant record begin earlier. Preserve the complete note and the existing mobile editor's generous reading area.

Evidence: [26-narrow-journal.png](../../../../evidence/v08/atlas-cold-422/26-narrow-journal.png).

## Completed journeys

| Journey | Observed outcome | Evidence |
| --- | --- | --- |
| Genuine empty account | Clear first-training and existing-record import actions | 02-empty-first.png |
| Complete supplied native input | 383 records, seven attachments and 12 drafts restored through UI | 04-native-selected.png, 06-complete-import.png |
| Full and active cold impressions | Recorded before reading implementation | 07-full-first.png, 08-active-first.png, FIRST-IMPRESSIONS.md |
| Desktop native numeric editing | 37.5 → 38.5 → Undo 37.5 → Redo 38.5 → final 37.5 | `native-edit-undo-redo`, 09-native-edit-redo.png |
| Phone native numeric editing | Same Undo/Redo values at 390 px width | `phone-edit-draft` |
| Unsaved note reload | Exact 1,064-character draft returned after reload | `notes-resume`, 12-notes-resumed.png |
| Saved note reopening | Exact saved continuation returned after reload | `save-continuation-history`, 13-notes-saved-reopened.png |
| Full interruption and resumption | Browser and runtime closed; 1,150-character draft returned from the same owned state/profile | `cold-reopen-same-work`, 31-cold-draft-resumed.png |
| Full history and original notes | Month view includes 197 recorded sets and six sets still to log; full text retained in receiver-full-history.txt | 20-month-history.png, 41-receiving-full-history.png |
| Original unfinished work | Lower A remains Active at 0/6 recorded; its complete 1,433-character note opens | 45-preserved-original-unfinished.png |
| Plans and plan drafts | Five programs remain available; December Base retains two Resume draft entries | 43-receiving-plans-loaded.png, 44-receiving-original-program.png |
| Health readings | Three grip-test rows retain 36.2/38.1, 36.4/38.3 and 36.6/38.5 kg, with test conditions | 42-receiving-health-history.png |
| Full original attachments | Seven attachment entries opened and downloaded through the UI in both workspaces | originals/, receiver-originals/, original-downloads.json |
| Complete native export/import | Native save dialog, new empty receiver, all restore steps complete | 33–36, 46–47 |
| Actual receiver continuation | Original 1,150-character draft continued, saved, reopened; a new draft remains | 37–38, `receiving-continue` |
| Narrow and short viewports | 390 × 844, 390 × 640 and 1280 × 600 operated; no horizontal overflow at the tested narrow width | 26–30 |

The Sleep view reported no records for both the initial period and All. This was observed product data; it was not counted as lost data or invented as a health-history success.

## Complete native artifacts

All three files are full, self-contained native bundles. The bundle inventory reports 383 records and eight entries, consisting of the data entry and seven media asset entries.

| Artifact | Bytes | Purpose |
| --- | ---: | --- |
| `evidence/v08/atlas-cold-422/natives/00-supplied-complete.atlas` | 678,579 | Untouched complete supplied input copy |
| `evidence/v08/atlas-cold-422/natives/40-complete-primary.atlas` | 680,916 | Actual primary export, successfully imported into the new empty receiver |
| `evidence/v08/atlas-cold-422/natives/50-complete-receiver.atlas` | 681,134 | Complete receiver output after meaningful continuation, including current unfinished work |

Original downloads retain their native dimensions: five entries at 1200 × 800 and two plan references at 1440 × 900. All seven receiver downloads have the same content as their corresponding primary downloads. The original narrative and attachment annotations remain available through the normal attachment interface.

## First failures and interpretation

First failures were retained in the controller transcript and browser-results log. They were not replaced with smaller fixtures or successful-only traces.

The first complete-export attempt waited for a browser download event in headless Chromium and timed out. The actual product uses an operating-system save picker. In isolated headed X422, that normal picker opened, the chosen file was saved, and the product displayed “Complete backup saved.” This was a mismatch between the initial observation method and the native save route; the actual export journey passed.

The first note Undo assertion expected one keyboard Undo to remove the entire 95-character appended block. Native Undo removed the latest typing group and left the first three characters of that block; Redo restored all 1,064 characters. This observation is retained. The exact numeric Undo/Redo sequence passed independently on desktop and phone.

Other first failures were selector assumptions (a period is a select rather than a button, and a text label matched both a visible link and another element), early loading reads, and one initial absolute-path harness rejection before any controller launched. Their first traces remain in the logs. [FIRST-FAILURES.md](FIRST-FAILURES.md) records the distinctions.

## Independence and operational boundary

The judgement was formed from the real application and the fixed criteria. Before sealing, I read the required WebCodex operational skill, workspace AGENTS returned by the task tool, my own criteria, the neutral REVIEWER-START entry and the supplied launcher. Application implementation, the Productive UI Skill, author report, earlier verdicts, old scores and README marketing remained unread. Prior-work prose encountered inside the native training notes was treated as user content to preserve, not as evidence that a test had passed.

The frozen assembled application and shared exercise catalogue were operated read-only. All reviewer-created evidence, state, profiles and scripts are inside the reserved atlas-cold-422 paths. No formal Training Atlas or Kanso repository was written, and nothing was staged or committed. Root disk use was 71.14% at receiver creation.

Process closure is recorded separately in CLOSURE.json after this product judgement is sealed. The judgement and scores are not revised by subsequent author or Skill information.
