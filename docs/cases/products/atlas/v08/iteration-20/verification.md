# Atlas iteration-20 verification

## Outcome

Whole-workout Save preserves unrecorded state for both new sets and edits to existing planned sets. Their entered metrics and notes reach persistent storage and synchronization. An already recorded set can be returned to planned through **編輯第 N 組 → 結果 → 還原為未記錄**, retaining its ID and entered fields. The existing result selector holds this action; no permanent secondary row was added.

The original blind verdict remains **Atlas 83/100** at `2026-12-05T09:57:06.568720+00:00`. This implementation report issues no new product score.

## Actual browser sequence

The private backend began from a SQLite backup of the reviewer's original authored fixture. The original app/database and its frozen 8/13 failure remained intact. The iteration-20 candidate used the same account and authored session in a separate database and process.

| Operation | Recorded / total | Observed result |
| --- | --- | --- |
| Original review fixture at handoff | 8 / 13 | Includes the unsuccessful recovery row 3 and independent row-5 Save-without-Record probe |
| Candidate initial load of the same authored data | 8 / 13 | Same title, session note and stored set states |
| Existing planned row 4 edited to 50 kg × 12 / RPE 7.5; add row 6 with 2.5 kg × 3 / RPE 5; Save/reload | 8 / 14 | Both remain planned with their own long bilingual notes |
| New browser context, authentication cookies only and empty origins | 8 / 14 | Both saved rows and notes read from server; no prior IndexedDB or localStorage |
| Explicit Record on row 6 | 9 / 14 | Only the chosen row becomes recorded |
| Result selector → unrecord → Save/reopen | 8 / 14 | Same row ID, values and note; new context reads it as planned |
| Original row-5 probe, enter a long note, keyboard End in result selector → unrecord | 7 / 14 | 2.5 kg × 3 / RPE 5 and the unsaved note retained through Save and fresh-context readback |
| Final release: add row 7 with 6.25 kg × 4 | 7 / 15 | Header and exercise total update immediately, before Save; Save leaves it planned |
| Edit a previously recorded row's note | 7 / 15 | Exercise count remains 3/7; header remains 7/15 during the edit and after Save |
| Offline row 4 edit to 51.25 kg × 11 / RPE 8, Record then unrecord | 8 / 15 → 7 / 15 | Explicit state transitions; edited metrics and extended bilingual note retained |
| Offline Save, navigate, reload | 7 / 15 | Plan and values remain local; the server still has 50 kg × 12 at this point |
| Reconnect and synchronize, then new context | 7 / 15 | Server and fresh context show 51.25 kg × 11 / RPE 8, planned, with the offline note |
| Record row 6 again; 320px, exact 2× text; keyboard unrecord | 8 / 15 → 7 / 15 | Existing result menu remains operable; subsequent normal-text Save/reopen retains planned state |
| New context with no cookies, localStorage or IndexedDB; real UI login | 7 / 15 | Both new plans and the offline edits read back without imported drafts |
| Restore original row 3 through result selector; Save/reopen | 6 / 15 | Original 42.5 kg × 11 / RPE 10 retained |
| Another empty context, real UI login, reopen | 6 / 15 | Both original recovery rows now planned; offline and original probe notes retained |

The final backend has **6 recorded, 9 planned, 15 total sets**. Its session title (148 characters) and original note (523 characters) exactly equal the pre-change authored baseline. Final session status remains active.

## Viewports and text scaling

Actual checks cover 1440×900, 1024×768, 390×640, 320×568 and 390×420. The changed action was exercised at the short-phone size and at 320px with doubled text.

The enlarged-text run sampled **705 visible elements, including HTML root**, before adding a stylesheet. It stored every computed font size and numeric line height, then multiplied both by two using absolute pixel values. All 705 samples matched; HTML root changed from 16px to 32px. No viewport zoom or compensating font reduction was used.

The 320px enlarged screenshot still shows clipped text inside the existing narrow result/group selects. Keyboard selection and unrecord succeed. This iteration changes state semantics and progress counts; the screenshot remains in the evidence for the next independent visual review.

## Tests and build

- Final targeted regression run: **68 passed, 0 failed**. Covers batch and fallback saves, new and edited planned rows, incomplete planned input, failed writes and retry, identity retention, repeated Record/unrecord, acknowledgement races, explicit recorded-result choices, input preservation, and progress counts.
- Final `npm run typecheck`: exit 0.
- Final `npm run build -- --outDir /tmp/atlas-v08/dist-iteration20-release`: exit 0.
- Build reports the existing mixed static/dynamic media import and large-chunk warnings. No package or build configuration changed.

An expanded earlier check found nine failures: one batch test expected a newly added unrecorded row to become actual and close the session; its expectation was corrected while retaining the failure/ACK assertions. The other eight failures occur identically in an isolated copy using the captured source-before files: four test contexts omit `ctx.rows`, and four retain older session/return-route expectations. `baseline-existing-tests.log` records **40/48 passing and 8 failing** before these changes. Those unrelated tests were left unchanged.

## Preserved operation failures and corrections

Raw `events.jsonl` retains every executed command and operation exception. Corrections include:

1. Candidate setup initially referenced `asession['id']`; the neutral setup's `activeId` is the session ID.
2. A row-ID locator incorrectly nested a block-relative locator within its own `has` filter. It was replaced with reading the visible input's closest row dataset.
3. The check logger duplicated the `at` argument; its result now nests under `check`.
4. Playwright's installed clock yielded an empty performance resource list. The failed asset probe remains. The DOM entry script and later HTTP asset fetch verify the served release.
5. The compact capture wrapper initially reused an older output formatter expecting width/height fields. The raw screenshot had already saved; the output wrapper was corrected.
6. Cookie-only contexts used for readback could read server data but needed the app's real reauthentication flow before writing. Pending work stayed local and synchronized after visible account/password reauthentication. Final acceptance also uses wholly empty contexts with real UI login.
7. The narrow Today page omits sync-status text from its body. A post-login wait for that text timed out while the account and all server data were already loaded. The same live context was opened to the session and verified successfully.
8. One oversized write_stdin payload was rejected by the tool before execution; it was split into smaller operations. A source search included an absent `packages/auth` path; results from existing paths were retained.

`browser-checks.json` contains 44 passing checks and two retained failed probes (the resource-list probe and the write-authentication precondition). The corrected product operations and final empty-context readbacks passed. No failed action was relabeled as success.

## Main evidence

- `before-same-authored-session.*`, `candidate-same-authored-initial.*`
- `fresh-context-planned-persistence-1024.*`
- `recorded-result-menu-before-unrecord.*`, `unrecord-save-reopen.*`
- `fresh-context-original-probe-320.*`
- `release-new-plan-progress-before-save.*`, `release-recorded-note-edit-progress.*`
- `offline-record-unrecord.*`, `offline-saved-reloaded-short-phone.*`, `fresh-context-offline-sync-390.*`
- `release-result-menu-320-text2-text-before.json`, `release-result-menu-320-text2-text-after.json`
- `final-ui-login-fresh-context-1440.*`, `original-recovery-row-restored-1440.*`, `final-fresh-ui-login-all-recovery-390.*`
- `server-after-planned-save.json`, `server-final-authored-session.json`
- `release-regression-tests.log`, `release-typecheck.log`, `release-build.log`

All evidence resides in `evidence/v08/atlas-iteration-20`. Authentication secrets and database files remain outside the repository.
