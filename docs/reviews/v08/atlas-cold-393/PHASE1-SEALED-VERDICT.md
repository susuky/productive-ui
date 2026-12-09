# Training Atlas — sealed Phase 1 product verdict

Sealed on 2026-12-09 after the completed product evaluation and before receiving or reading the current design-engineer Skill. Reviewer: atlas-cold-393. Candidate: actual-refinement-384/after. The candidate implementation was not edited.

## Decision

**Score: 90/100. Daily adoption: Yes. World-class UI/UX: No.**

I would use this product every day. Its training workspace supports substantial work, its Notes editor remains useful with genuinely long prose, and the complete workspace survived a demanding sequence of offline continuation and two fresh recipients. The visual identity is confident and recognisable.

I would not yet call the complete UI/UX world-class. The original phone first view gives almost the whole screen to a workout that already shows 10/10 sets, while the surrounding day falls below the fold. A contextual link on that primary card is visibly difficult to read. The narrow Notes footer and workout header also spend a separate row on secondary controls. These are repeated composition issues in prominent daily surfaces, not a failure of the underlying data workflow.

The criteria were written before opening the UI in [SEALED-CRITERIA.md](SEALED-CRITERIA.md). World-class required 90 overall, at least 36/40 for first impression plus hierarchy, and consistently excellent mobile and long-form work. The product earns 35/40 on those first two dimensions; its phone composition also falls short of the stated consistency requirement.

| Dimension | Score | Evidence behind the judgment |
| --- | ---: | --- |
| First impression and visual quality | 18/20 | Distinctive dark green/lime identity, strong condensed headings, excellent empty-state composition, restrained surfaces. The low-contrast hero note is a visible flaw. |
| Immediate comprehension and hierarchy | 17/20 | Continuing the active workout is obvious. Desktop records/progress use the lower area well. On a narrow phone the expanded active card delays access to the day's other work; some secondary controls receive an extra row. |
| Meaningful everyday work | 24/25 | Real original notes/media, two substantial new sessions, middle-of-note correction, actual Undo/Redo, touch logging, exercise search, prior-set history, save/reopen and retained drafts all worked. |
| Continuity and ownership of full work | 15/15 | Entire browser and server cold stop; offline first navigation and new work; native export while offline; two empty recipients; complete original and evolved comparisons. |
| Responsive and enlarged text | 12/15 | 390 and 320 retain usable navigation and editing. Text doubled from 17 to 34 px remains readable and controls stay reachable. The 320 draft footer and mobile workout header use space less carefully than the main desktop surface. |
| Feedback and perceived reliability | 4/5 | Restore receipts, retained-draft status, completed-workout feedback and saved Notes are clear. The changing Save changes/Sets saved control twice changed before an intended explicit click, making the set-save model less steady to follow. Observed set values remained saved. |
| **Total** | **90/100** | **Daily Yes; world-class No under the original criteria.** |

## First views, recorded before product exploration

The unprompted reactions remain in [FIRST-IMPRESSIONS-EMPTY.md](FIRST-IMPRESSIONS-EMPTY.md) and [FIRST-IMPRESSIONS-FULL.md](FIRST-IMPRESSIONS-FULL.md), unchanged.

The empty desktop immediately looked designed: oversized type, a cropped weight-plate-like A, a coherent palette and two obvious choices. At 390 px it kept the same identity instead of becoming an anonymous stacked dashboard. At 320 px the Chinese heading broke less gracefully, but beginning or importing a training session remained unmistakable.

The full desktop preserved that quality with real content. The active session, continuation button, exercise targets and recorded-set counts have a clear order. Today's log and exercise progress form useful lower columns without requiring decorative containers around every item.

The phone's visual system remains strong. Its information priority is less balanced: at 320 px the original first viewport is essentially the active workout plus navigation. The expanded card contains real information, but a person returning to review several sessions must first move past that card. Actual touch collapse works; it moved Today's log to approximately y=360 at 390 px. A settled top-of-page capture demonstrates the more useful result. This is a default hierarchy choice worth changing.

| View | Original evidence |
| --- | --- |
| Empty desktop, 1440 | [04-empty-1440-settled.jpg](../../../../evidence/v08/atlas-cold-393/04-empty-1440-settled.jpg) |
| Empty phone, 390 | [05-empty-390-settled.jpg](../../../../evidence/v08/atlas-cold-393/05-empty-390-settled.jpg) |
| Empty narrow phone, 320 | [06-empty-320-settled.jpg](../../../../evidence/v08/atlas-cold-393/06-empty-320-settled.jpg) |
| Complete original workspace, 1440 | [09-full-1440-first.jpg](../../../../evidence/v08/atlas-cold-393/09-full-1440-first.jpg) |
| Complete original workspace, 390 | [10-full-390-first.jpg](../../../../evidence/v08/atlas-cold-393/10-full-390-first.jpg) |
| Complete original workspace, 320 | [11-full-320-first.jpg](../../../../evidence/v08/atlas-cold-393/11-full-320-first.jpg) |
| Collapsed phone at top, after actual touch | [58-today-collapsed-phone-top.jpg](../../../../evidence/v08/atlas-cold-393/58-today-collapsed-phone-top.jpg) |

## Work actually completed

The original complete input contained 344 records, six media attachments and eleven unfinished drafts. I read the actual Cedar lower rehearsal and controlled progression notes, their draft continuations and associated plan material. Their different loads, effort, rest and equipment context informed my new work. All six original media assets were opened in normal product views while the browser was offline.

I created **Atlas 393 — endurance technique review**, copying the original controlled lower progression at 80% load. I changed its intent to deload, duration to 25 minutes and date to December 9. I wrote a substantial original review, corrected a rest instruction in its middle using keyboard selection/insertion, used Ctrl+Z and Ctrl+Shift+Z, and saved via keyboard. Exact text comparisons confirmed the correction, undo, redo and later reopen. The final saved review is 6,130 characters.

That session contains ten completed sets: three squats at 50 kg for five repetitions, three Romanian deadlifts at 42.5 kg for eight, two rear-lunge sets at 10 kg per hand for eight, and two calf-raise sets at 8 kg per hand for twelve. The final four sets and a further note reflection were completed through touch interactions after the whole-browser/server cold restart with the browser already offline.

While still offline I created **Atlas 393 — follow-up interval review**, an 18-minute training session. I found Farmers Walk in the exercise catalogue and used its real three-set December 5 history: 20 kg per hand, 30 m, RPE 7/7.5/8, with the original instruction that one trip is three 10 m lengths. I authored a separate saved note and retained a new draft. Two of three planned intervals were recorded before the first native handoff.

Recipient A restored that complete workspace into a genuinely empty account. I then completed the third 16 kg-per-hand, 30 m interval and added a fourth interval at 18 kg per hand, 20 m, RPE 7. I finished the session and wrote a new reflection using the original route image's blue mat, water station, door obstruction and turn instructions. Its saved note is 2,658 characters; a 2,859-character draft includes the next review action. This work occurred between the two restorations.

Recipient B restored the evolved A workspace into another new empty account. Both new Notes values reopened exactly, including the retained draft. All four interval fields matched. The original three-set history remained usable, and the original route attachment opened at its actual 1200×800 dimensions. The final native export reproduces all 365 A records and twelve drafts after the explicit owner remap.

Detailed work evidence: [note-keyboard-results.json](../../../../evidence/v08/atlas-cold-393/note-keyboard-results.json), [offline-touch-work.json](../../../../evidence/v08/atlas-cold-393/offline-touch-work.json), [recipient-a-meaningful-work.json](../../../../evidence/v08/atlas-cold-393/recipient-a-meaningful-work.json), [recipient-b-continued-work-ui.json](../../../../evidence/v08/atlas-cold-393/recipient-b-continued-work-ui.json), [owner-and-new-work-ledger.json](../../../../evidence/v08/atlas-cold-393/owner-and-new-work-ledger.json).

## Notes, keyboard, touch and enlarged text

Notes is one of the strongest surfaces. The desktop modal gives long prose a large, calm writing area. On a phone it becomes a useful full-screen editor; the user's text remains the dominant object.

The actual keyboard correction and Undo/Redo produced exact expected text. Tab reached Save notes and Settings; Escape closed the native dialog and returned focus to Workout notes. The dialog was exposed by its native dialog role and had an accessible label through its heading. The observed Tab cycle also passes through browser chrome, represented as BODY by document.activeElement, before returning to Close; no underlying page control was reached in that sequence.

For enlarged text I doubled visible computed font sizes and numeric line heights in browser-only styles. The Notes textarea changed from 17 px / 28.9 px to 34 px / 57.8 px. At 320 px, the document's scrollWidth remained 320. Save notes and Settings stayed inside the viewport. This was a text-enlargement exercise, not a change to candidate files or a claim about a physical phone keyboard.

| Notes evidence | What it shows |
| --- | --- |
| [13-original-notes-desktop.jpg](../../../../evidence/v08/atlas-cold-393/13-original-notes-desktop.jpg) | Original long Notes on desktop |
| [17-original-note-390-settled-end.jpg](../../../../evidence/v08/atlas-cold-393/17-original-note-390-settled-end.jpg) | Settled 390 px reading/editing view |
| [16-original-note-320-end.jpg](../../../../evidence/v08/atlas-cold-393/16-original-note-320-end.jpg) | Original retained-draft footer at 320 px |
| [20-long-note-middle-correction.jpg](../../../../evidence/v08/atlas-cold-393/20-long-note-middle-correction.jpg) | Meaningful correction within newly authored long prose |
| [38-long-note-320-text-200.jpg](../../../../evidence/v08/atlas-cold-393/38-long-note-320-text-200.jpg) | 200% text at 320 px |
| [55-recipient-b-followup-retained-draft.jpg](../../../../evidence/v08/atlas-cold-393/55-recipient-b-followup-retained-draft.jpg) | Retained new draft after the second restoration |

Measurements: [enlarged-text.json](../../../../evidence/v08/atlas-cold-393/enlarged-text.json) and [actual-keyboard-dialog-focus.json](../../../../evidence/v08/atlas-cold-393/actual-keyboard-dialog-focus.json).

## Complete continuity result

The whole browser was closed and the reviewer-owned server exited. The original port was confirmed unreachable. The persistent browser was relaunched with offline mode set before its first navigation from about:blank. The complete existing workspace opened, and the retained new draft was exact. Subsequent touch editing, exercise search, history inspection and all six original media views worked offline.

The first export used the product's real native save picker in headed Chrome while the server remained stopped and the browser offline. Both subsequent exports also used that native UI. No sample workspace replaced the supplied input.

| Stage | Records | Media | Drafts | Native bytes |
| --- | ---: | ---: | ---: | ---: |
| Original supplied workspace | 344 | 6 | 11 | 627,051 |
| Main evolved workspace, exported offline | 364 | 6 | 12 | 657,689 |
| Recipient A, after new interval and note work | 365 | 6 | 12 | 660,958 |
| Recipient B, complete final export | 365 | 6 | 12 | 660,958 |

Every original record ID is present. All original data fields, revisions, creation/update/deletion metadata and kinds compare exactly; only the declared userId ownership remapping changes. All six original media payloads compare directly byte for byte, and their names, MIME types and lengths match. All eleven original draft values match after their explicit owner fields/keys are remapped.

The final A-to-B comparison has zero data changes, zero missing records and zero non-owner metadata changes across all 365 records. All twelve drafts and all six media payloads match. The new work adds exactly two sessions, five blocks and fourteen sets. No original authored content was changed.

Evidence: [cold-first-navigation.json](../../../../evidence/v08/atlas-cold-393/cold-first-navigation.json), [original-media-offline-complete.json](../../../../evidence/v08/atlas-cold-393/original-media-offline-complete.json), [main-complete-comparison.json](../../../../evidence/v08/atlas-cold-393/main-complete-comparison.json), [recipient-a-complete-comparison.json](../../../../evidence/v08/atlas-cold-393/recipient-a-complete-comparison.json), [final-recipient-b-complete-comparison.json](../../../../evidence/v08/atlas-cold-393/final-recipient-b-complete-comparison.json).

## Concrete changes that would improve daily use

1. **Make the primary hero's contextual link readable.** “Decide after warm-up” uses rgb(66,93,71) against rgb(22,54,43), producing a measured contrast ratio of approximately **1.81:1** at 13 px. The text is visibly hard to read in the original desktop and phone views. A person deciding how to proceed should be able to read that instruction immediately. [Measurement](../../../../evidence/v08/atlas-cold-393/today-hierarchy-observation.json); [ratio and collapse result](../../../../evidence/v08/atlas-cold-393/today-collapse-and-contrast.json).
2. **Give the phone's first view room for the rest of the day.** The existing collapse control already produces a strong compact result. Use a more compact default or a remembered compact preference, particularly when all sets are recorded. Keep the continuation action and the workout's identity prominent. Compare the untouched [320 first view](../../../../evidence/v08/atlas-cold-393/11-full-320-first.jpg) with the [collapsed 390 view](../../../../evidence/v08/atlas-cold-393/58-today-collapsed-phone-top.jpg).
3. **Keep secondary controls within the row they belong to.** At 320 px with a retained draft, Notes puts Settings on a separate bottom row. In the phone workout header, a lone more-actions control also receives a distinct band. These controls are useful; their row allocation is excessive for the available height. See the [320 draft footer](../../../../evidence/v08/atlas-cold-393/16-original-note-320-end.jpg) and [offline phone workout](../../../../evidence/v08/atlas-cold-393/23-cold-first-navigation-offline.jpg).
4. **Finish the English surface.** The Farmers Walk equipment label remains “啞鈴” in an English workspace. It is a small but conspicuous inconsistency next to otherwise polished typography and controls. See [recipient A completed intervals](../../../../evidence/v08/atlas-cold-393/47-recipient-a-evolved-four-intervals.jpg).
5. **Keep the set-save status easy to follow during editing.** Two intended Save changes clicks reached a control that had already changed to Sets saved. The values were retained. A stable presentation of the current save state would make the interaction easier to interpret while moving rapidly through sets.

## Failed attempts retained and classified

The original failures remain in the tool history, [actions.ndjson](../../../../evidence/v08/atlas-cold-393/actions.ndjson) and the evidence files; later successful attempts did not replace them.

- The initial short project ID was rejected. The listed authorized ID local/productive-ui was then used.
- Initial empty screenshots were captured before the hero settled. Images 01–03 remain; settled first views are 04–06.
- Guessed confirmation text, visible “Log” versus its accessible Workouts name, a previous-history control's role, and “365 / 365” versus the actual “365/365” caused reviewer selector failures. Observed UI text supplied the subsequent correct actions.
- Two Save changes targeting attempts encountered the already-replaced control. Later observation showed the intended set values saved, including all ten first-session sets and all four second-session sets.
- Initial headless export attempts waited for a browser download. The product calls showSaveFilePicker; headless Chromium rejected that native interaction with AbortError. Headed Chrome and the actual system picker completed the offline export. A first headed keystroke attempt lacked GTK dialog focus; explicit focus resolved it. These setup attempts are not scored as product export failures.
- A resumed controller read used the callback fs.readFile API as if it were a promise; the unchanged error is recorded, and a synchronous read then succeeded.
- Intermediate responsive screenshots caught transitions or retained scroll positions. Later settled, top-of-page captures are labelled separately.

## Shutdown and retained deliverables

All owned browser contexts, main/A/B servers and X393 exited. The managed controller completed with exit code 0 and output fully drained. Ports 27380, 27381 and 27382 were unreachable after shutdown. Closed profiles/runtime were removed. Only the three unique complete native handoffs, compact review evidence, the authored starting note and controller remain in this scope. [Cleanup receipt](../../../../evidence/v08/atlas-cold-393/runtime-cleanup.json).

The final complete workspace is [final-recipient-b.atlas](../../../../evidence/v08/atlas-cold-393/final-recipient-b.atlas). The neutral operational entry is [REVIEWER-START.md](REVIEWER-START.md). This score and both Yes/No decisions are sealed before Phase 2.
