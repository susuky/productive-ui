# Product score — sealed before competitor exposure

Date: 2026-12-08 UTC.
Reviewer: /root/sole_skill_cold_240.
Scope: independent installed-package use experiment, authored artifact and self-evaluation.
This score is not a blind rating of another designer's work.

**Final product: 89/100. World-class: NO.**

The frozen protocol requires at least 90/100 and at least 80% in every category. This result is in the “strong” band. The core requested workflows complete and preserve their data. The remaining routine correction and device-transfer friction keep the product below the exceptional threshold.

Final app source: \`.artifacts/sole-skill-cold-240/v4/\`.
No competitor package, other review, repository README, git history, or another reviewer's score was read before this seal. Additional settled illustrations may be appended after the seal; they do not replace any first-render evidence.

## Fixed rubric and actual score

| Category | Score | Direct basis | Points withheld |
| --- | ---: | --- | --- |
| First-view design quality | 22/25 | The warm paper/green inventory-tag identity, aligned ledger and contextual handoff panel are coherent. The current holder, physical place, due date and next borrower are visible together. Original and final native desktop/phone frames use the same eight complete records. | Routine “no reservation” metadata repeats across rows. The full-width persistent feedback/Undo strip consumes substantial vertical room after work and pushes another record below the desktop frame. The working states are less economical than the clean initial ledger. |
| Daily task usefulness | 21/25 | Actual normal UI search, lend, return, reserve, queue handoff, inventory edit and direct phone handoff succeed. The next borrower and remaining queue order are correct. The direct row action reduces lending-form entry from two actions to one. | Existing loan person/location/due date has no direct amendment entry. Existing reservation details have cancellation but no edit action preserving queue position. These are recurring paper-ledger correction tasks. |
| Continuity and data integrity | 18/20 | Complete original multiline inputs, two neighboring unfinished drafts, history and reservation order survive reload, offline saving, full browser/server shutdown, already-offline restart, native export, actual empty/reset, exact restoration and the next edit. Actual failed storage write retains input and accepts a retry. | Desktop and phone have separate local workspaces. Moving work uses full export/replace import. Frequent device switching requires manual transfers; concurrent device work has no shared state. |
| Responsive/accessibility quality | 14/15 | At 390 px and desktop, final package and independent axe checks report zero violations; no horizontal overflow. Full row names, a real focusable skip route, settled focus return, and native Undo/Redo are verified. Both 200% text modes retain native control appearance and every required control reaches 100% sampled pointer access after scrolling. Frequent phone actions and close/cancel controls have 44 px targets. | Reserve/edit still stack a form over the phone detail dialog, producing a heavier two-layer interaction than the direct lend route. |
| Autonomous improvement | 14/15 | The reviewer used package guidance and tools to identify and correct lost workspace, extra task entry, input obstruction, repeated-DOM native Undo fragmentation, contrast, accessible names and an undersized active-state control. A real watch cycle detects a controlled contrast regression and its repair. Adjacent data flows remain intact. | Evidence interpretation required deliberate correction of a weak focus assertion, a measurement-only “pass” and an overly broad CLI ready selector. The workflow is useful, but the initial harness summary did not itself establish acceptance. |
| **Total** | **89/100** | | |

The first-render visual subscore is 20/25 for V1 and 22/25 for the final version. The daily-use subscore moves from 20/25 to 21/25 as the direct record action removes a step. These are reviewer judgments against the frozen rubric, not results from recruited novice users.

## What actually changed

### Same-data density

Evidence: the original native screenshots and \`measure\` objects in first-desktop-audit.json and first-phone-audit.json.

| Measurement | V1 | V2 / final composition |
| --- | ---: | ---: |
| Full desktop records visible, 1440 × 900 | 6 of 8 | 8 of 8 |
| Full phone records visible, 390 × 844 | 4 of 8 | 5 of 8 |
| Phone ledger top | 264.86 px | 204.86 px |
| Phone clipped workspace height | 579.14 px | 639.14 px |
| Phone viewport height used by clipped workspace | 68.62% | 75.73% |
| Desktop ledger top | 237.30 px | 173.00 px |
| Desktop viewport height used by clipped workspace | 73.63% | 80.19% |
| Entry into available-tool lending form | Select record, then lend | Direct record lend |

The final desktop first frame is visually unchanged from V2; V3 changed accessible names and V4 increased phone touch areas. V4's pristine first-phone frame retains five complete records.

### Actual accessibility repairs

V1's ordinary audit could report no finding in the enlarged editor while the name input was obscured. At 390 × 480 and 200% text, its sampled reachability was 20% with root scaling and 0% with fixed-root scaling. V2's bounded scrolling form body, static header/footer and concise actions restored 100% access to name, condition and Save. Both modes actually saved a new note through the form and exported it for a value check. V4 rechecked geometry after touch-target changes.

V1 native typing Undo removed one character from “ calibrated indoors”. After avoiding repeated status DOM writes, one Undo removes the entire continuous addition and Redo restores it. The native sequence is recorded verbatim in v1-supplement/results.json and v2-supplement/results.json.

Axe found row accessible names that omitted visible holder/location/status content; V3 uses full native button content. The final accessibility snapshot includes the tool, holder, location, overdue date and next borrower.

The post-export state exposed a 23.59 × 32 px dismiss button. V4's phone result is exactly 44 × 44 px. Its screenshot and audit remain separate from the pristine first-phone baseline.

### Data continuity

The full ordinary UI journey is in v2-run1/results.json: 15 passed scenarios, no page errors. The 08-full-offline-backup.json and 10-restored-exact.json files are byte-identical after a visible UI reset, reload into an actual empty state and file-chooser restore. The intervening 09-empty-workspace.json contains zero tools, empty drafts and no Undo snapshot.

The next edit changes the T07 note, survives reload, and preserves the unrelated reservation and new-tool drafts. Original leading blank lines, full long names and complete multiline notes are compared by value. No storage state was injected to simulate a restore.

The failed-write scenario temporarily makes the actual Storage.setItem call throw, then uses the visible form submit and retry. It tests a storage failure; it does not insert replacement workspace values.

V3 and V4 change semantics, touch sizing and service-worker cache names. They do not change state transitions or data structures. The complete 15-scenario journey and native Undo evidence belong to V2; final targeted semantics, touch and enlarged geometry evidence belong to V4.

## Package use and autonomous improvement judgment

**Useful as a primary UI delivery skill: YES.**
**Did this product meet the sealed world-class threshold: NO.**

The installed package supplies useful working machinery: material generation, named design roles, an independent axe route, direct DOM audits, actual clipped geometry, 200% text instrumentation and a repeat-on-change wrapper. The strongest result here is the combination of ordinary-task completion with preserved working state and measurable spatial improvement.

The initial catalog query “operations compact” returned coastal-index and saffron-table with “operations” unmatched. I chose ink-lab from the actual catalog and supplied task-specific intent. The source's reference route led to the Vesper live interface. I rendered and inspected ledger/detail and handoff-queue compositions before selecting the ledger.

The initial V1 runner's 14 “passed” scenarios included a procedure that merely collected enlarged-text measurements and a weak BODY-containing focus assertion. I inspected the original images and raw active element, classified the blocked input as a failure, wrote the observation before editing, and strengthened the next runner. This is why native evidence and acceptance reasoning matter in the adoption decision.

The original package CLI gate failed because my ready selector matched eight elements. The corrected unique selector runs the unmodified package CLI successfully on desktop and active phone detail. The watch probe produces actual child exit codes 0 → 2 → 0 and findings 0 → 1 → 0 as a placeholder is deliberately reduced to 1.7:1 contrast and restored. The correction in this probe is scripted by the reviewer; the watcher performs repeated detection. The product improvements were selected and implemented by the reviewing agent after inspecting the evidence.

This experiment uses a capable coding model following the package and the sole ordinary brief. There were no recruited novice participants and no matched no-skill control. The observed result supports the primary-skill judgment above; novice adoption and sole-install judgments are assessed explicitly in the separate adoption report.

## Remaining product work, in priority order

1. Add an “edit this loan” path for wrong borrower/contact/location/due date without fabricating a return/re-lend history.
2. Edit an existing reservation's details while preserving its place in the queue.
3. Make the intended desktop/phone shared-workspace model explicit in implementation; current movement uses complete manual replacement.
4. Place routine successful-action feedback and Undo more compactly so it does not permanently displace a ledger row.
5. Flatten the phone detail-to-form transition for reserve/edit.

These are recorded deficiencies, not work claimed as completed.

## Evidence index

All paths below are relative to the repository root.

- Fixed protocol: docs/reviews/v08/sole-skill-cold-240/PROTOCOL.md
- Original brief and every fixture/input value: docs/reviews/v08/sole-skill-cold-240/INPUTS.json
- Exposure and material/reference decisions: WORKING-NOTES.md and DIRECTION-DECISION.md in this review directory.
- V1 defects recorded before iteration: V1-OBSERVATIONS.md and V1-SUPPLEMENT.md.
- V2 observed outcomes: V2-OBSERVATIONS.md.
- Original CLI/targeted failures and corrections: FINAL-VERIFICATION-NOTES.md.
- Original first frames: evidence/v08/sole-skill-cold-240/v1-run1/first-desktop.png and first-phone.png.
- Final pristine frames: evidence/v08/sole-skill-cold-240/v4-targeted/first-desktop.png and first-phone.png.
- Full ordinary UI journey, all actual exports, offline screenshots and 200% saved results: evidence/v08/sole-skill-cold-240/v2-run1/.
- Native Undo and settled actual element focus: evidence/v08/sole-skill-cold-240/v2-supplement/results.json.
- Final targeted results: evidence/v08/sole-skill-cold-240/v4-targeted/results.json.
- Corrected native CLI and watch detection: evidence/v08/sole-skill-cold-240/v3-package-gates-corrected/.
- Final run instructions: docs/reviews/v08/sole-skill-cold-240/RUN.md.

The V3 file named first-phone.png contains the post-export state and is not used for same-data first-frame comparison. The immediately captured V4 phone-long-holder detail contains an entrance-animation frame; it is not used as settled visual evidence. Additional captures explicitly disable finite animations to record the stable native frame.

Axe incomplete items for pure glyph contrast and icon-only × name comparison are retained in the reports. The reviewer inspected their visible roles and explicit labels; no screen-reader, real phone software-keyboard or real IME composition session was run.
