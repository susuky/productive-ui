# Atlas v08 iteration 18

This candidate repairs the operated daily-workflow findings from the frozen daily-final-cold-15 review. The first verdict, criterion ledger, and Phase 1 provenance remain unchanged. This implementation report does not assign a new score.

## Result and cause

The same completed squat record now stays **3/3 recorded** after editing its first set, saving the whole session, returning to the journal, reopening, and reloading. The replay changed 112.5 kg x 4 @ 8.5 to 115 kg x 4 @ 8.5. The two other sets stayed 110 kg x 5 @ 8. The journal correctly changed from 1,550 to 1,560 kg-reps. In iteration 17 the journal had the updated values while the editor returned to 2/3 and requested another row-level save.

The parent save writes its staged batch before acknowledging each child draft. The write causes the child to rebase against the newer stored record. The old acknowledgment compared the complete draft, including that changed base revision, and therefore misclassified a revision-only rebase as a fresh user edit. `SetLogger` now compares the submitted set data against the current draft's set data. Matching submitted values are acknowledged; user edits made after submission remain drafts. The existing data comparison utility is reused.

## Visible repairs

- Journal tabs and search/filter controls share one wrapping toolbar. Period navigation and date controls share the next line where space permits. Empty bookmark wrappers and the outer panel are removed. Day cards keep their own natural heights.
- The existing seated-cable-row photograph is resolved for the common seated-row exercise alias. Generated thumbnails also receive a modest brightness/contrast lift at their 56 px display size. No replacement illustration was generated.
- Opening another session clears the previous success toast. The old short-window capture shows the previous save feedback still floating over the newly opened editor; the new capture leaves that editing area clear.
- Recovery axis labels are 14 px with stronger contrast. Daily observations remain secondary to period means but are readable. The chart measures its axis font to allocate its gutter, date tick spacing, height, and period-label spacing. Actual doubled text uses 28 px axes and a 238 px plot with 35 px between vertical ticks. Recovery component values reflow according to text width.

## Evidence

All captures and downloads are under `evidence/v08/atlas-iteration-18/` at the repository root.

| Operated state | Before | After |
| --- | --- | --- |
| Journal, desktop, same original fixture | before-journal-desktop.png | after-journal-desktop.png |
| Completed record after whole save and reload | before-completed-reopen.png | after-completed-reopen.png |
| Previous save feedback on new editor, 390 x 420 | before-success-editor-short.png | after-success-editor-short.png |
| Recovery, desktop | before-recovery-desktop.png | after-recovery-desktop.png |

## Operated verification

The partial workout was also replayed offline. Changing the unfinished bench row to 70 kg x 6 and saving the session kept 4/12 recorded, with the fields intact after offline reload. Pressing that row's completion control increased the session to 5/12. Offline reload and online reload retained 4/4 bench sets, 1/4 row sets, and four pending shoulder-press sets. See `after-pending-offline-reopen.png`, `after-recorded-offline-reload.png`, and `after-recorded-online-reload.png`.

The daily check-in was changed through its form and reopened after reload: energy 8, fatigue 3, stress 2, and the chosen note persisted (`after-checkin-reload.png`). Journal search, its existing filter control, and recovery were operated at desktop 1440 x 900, phone 390 x 640, narrow 320 x 568, short 390 x 420, and actual doubled computed font/line height. Additional images include `after-journal-narrow-search.png`, `after-journal-short-filters.png`, `after-journal-text200.png`, and the recovery viewport series. Search is the existing all-record search, so the squat query returns historical sessions as well as the visible week.

`npx tsc --noEmit` and the production Vite build completed successfully. Their complete outputs are `typecheck.txt` and `build.txt` in the evidence folder. The browser operations and explicit probe corrections are recorded in `operator-log.jsonl`; `verification.json` records the observed values.

## Source and deployment

`source-before/`, `source-after/`, `source-manifest.json`, and `implementation.patch` contain only this iteration's product changes. Existing unrelated dirty files were retained. No broad staging, reset, or commit was performed.

The final frontend is `/tmp/atlas-v08/dist-iteration18-final`. It was copied into the existing normal service's `apps/web/dist`, with assets installed before the entry document. The backend process, its database, the 3015 preview service, and the docs service remain in place. `deployment.json` records the exact entry and database path. Iteration 17 remains available under its original build path.

## Probe corrections

The first two toast captures were taken before the navigation finished and showed the journal. They are retained as timing probes. The matched pair listed above waits for the new editor and uses the same completed record and 390 x 420 viewport. The before capture was rerun against iteration 17 with a separate synthetic database cloned from the original private baseline.

The initial chart CSS edit targeted a different chart class, and a page-level 12 px override also existed. Both were identified using actual computed styles and corrected. Recreated SVG date ticks were explicitly held at the measured doubled size during the text-enlargement probe. Initial role assumptions for the continue-workout and filter controls were corrected to their actual visible button labels. A fixture restart assignment discarded a helper's process handle; only the two owned fixture children were recovered and restarted. No production process was involved in that correction.

The final matched journal and completed-record pairs were recaptured after routing transitions settled. `matched-evidence.md` presents the paired images, and `finding-closure.json` maps every original deduction to its operated repair.

## Final repository gate and freeze

The required repository check ran and exited 1. Its failures are unrelated review-index and archived snapshot relative links outside these product changes; the complete output is `repository-check.txt` in the evidence folder. Product TypeScript/build checks and operated workflows are recorded above. No check failure was relabeled as a pass.

Candidate freeze: 2026-12-05T06:18:56.544940+00:00. The next independent review should start from `fixture-setup.md`.

Worker cleanup observation: all owned contexts and servers closed, with no owned servers remaining. The worker outer finally then attempted a second Playwright close and exited 1 (event loop already closed). Final worker cursor: 326344. `cleanup.json` records this exact result.
