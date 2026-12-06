# Training Atlas refinement 33 — builder handoff

All four requested behaviors are implemented and verified in the private candidate. Persistent set Undo requires the two existing backend restore gates to be updated together with the browser bundle. The actual Training Atlas repository, databases, API processes, preview service and original Atlas30 frozen frontend were left untouched.

## Deliverables

- Exact patch: [source.patch](source.patch).
- Full original and candidate files: [source-before](source-before/) and [source-after](source-after/).
- Exact path list and observed actual-source preconditions: [changed-paths.json](changed-paths.json).
- Neutral UI operations packet for a fresh reviewer: [review-operations.md](review-operations.md).
- Main API deployment operations for root: [deployment.md](deployment.md).
- Public evidence: [evidence directory](../../../../evidence/v08/atlas-refinement-33/).
- Candidate source: `/home/nvidia/ping/productive-ui/.artifacts/atlas-refinement-33/source`.
- Frozen browser build: `/home/nvidia/ping/productive-ui/.artifacts/atlas-refinement-33/dist-frozen`.
- Tested private backend: `/home/nvidia/ping/productive-ui/.artifacts/atlas-refinement-33/backend-candidate`.
- Private candidate runtime is stopped; ports 19210 and 19211 are released. Launcher `.artifacts/atlas-refinement-33/start-candidate-restore.py` and synthetic databases remain preserved.

The frozen browser directory is separate from the build output served during testing. All 3,165 files were directly compared and matched. The backend contract, domain gate, repository and test files in the tested backend directly match the handed-over source. See [frozen-build.json](../../../../evidence/v08/atlas-refinement-33/frozen-build.json).

## Design decisions and resulting behavior

### Empty account: one clear start

Two real browser compositions were rendered with identical content before selection:

| Composition | Desktop | Phone | Decision |
| --- | --- | --- | --- |
| A: pale olive primary panel with a separate support rail | [A desktop](../../../../evidence/v08/atlas-refinement-33/composition-a-desktop.png) | [A phone](../../../../evidence/v08/atlas-refinement-33/composition-a-phone.png) | Selected primary composition |
| B: unframed large headline with lateral CTA and a horizontal support band | [B desktop](../../../../evidence/v08/atlas-refinement-33/composition-b-desktop.png) | [B phone](../../../../evidence/v08/atlas-refinement-33/composition-b-phone.png) | Its compact phone support band informed the selected phone layout |

The selected first screen uses one pale olive surface, one strong start button, and the established charcoal background. The support links stay secondary; on phone they share a compact horizontal band. Existing page heading and navigation remain the structure. The empty account no longer renders a second training onboarding prompt or empty metric panels. Starting the first workout opens the existing native workout creation form.

The new account was visibly empty and contained zero native records before this screen was captured. No user metrics or records were added to the application to decorate it. [Fresh empty account evidence](../../../../evidence/v08/atlas-refinement-33/verified-fresh-empty-account.json), [selected desktop](../../../../evidence/v08/atlas-refinement-33/final-empty-desktop.png), [selected phone](../../../../evidence/v08/atlas-refinement-33/final-empty-phone.png).

### Meal: the saved record is in the first usable phone viewport

The photo action uses its existing entry as an accessible icon button. Date range, intake selection, daily completion and activity are composed through the existing date-options entry. Daily completion and activity no longer consume independent rows above the saved meal. The four actual nutrient values remain visible. The options icon retains its full size without a second disclosure glyph competing inside the same control.

At 390×844, the bottom navigation begins at y=778.81. The matched meal title now occupies y=476.19–524.19 and the full saved row occupies y=435.39–595.98. Both have 100% sampled hit-test reachability. The original title began at y=789.58, with 0% sampled reachability.

### Sparse session: Save follows the working content

The workout editor no longer forces a viewport-height void. Its Save bar participates in the content flow with sticky behavior where applicable and the existing phone treatment. At 1440×1000, the sparse fixture's working content ends at y=456.72 and the Save bar starts there. The original bar started at y=775, leaving a 318.28 px gap. On 390×844 the actual Save button is y=567.17–615.17 and is fully reachable.

The populated active-workout running sheet retains its existing hierarchy, row design and controls. The before/final populated workout and meal captures use the same eight native records, including every field and timestamp: [matched fixture comparison](../../../../evidence/v08/atlas-refinement-33/matched-fixture-comparison.json), [original full native rows](../../../../evidence/v08/atlas-refinement-33/matched-original-native-records.json), [final full native rows](../../../../evidence/v08/atlas-refinement-33/matched-final-native-records.json).

### Confirmed set deletion: immediate, durable Undo

The deleted native row already retains its full data and `deletedAt`. The UI stores only the deleted row ID and display index. Undo reads that existing row and calls the repository's explicit restore operation with the same ID, complete original data and deleted revision. It uses the existing transaction, outbox, sync scheduler and revision behavior. No second persistence path or Undo engine was introduced.

The browser repository now exposes `restoreSet`, implemented through the same `writeOperation` used for ordinary writes and memory restore. Both existing restore-kind gates admit `sets` alongside `memories`: domain validation and the HTTP/sync operation contract. The domain service's ordinary tombstone `put` rejection remains unchanged. Existing memory restore behavior and the native mobile bridge remain unchanged. The persisted-set Undo affordance appears when the current repository exposes this capability; the browser IndexedDB repository now does so.

The new synthetic account `cedar.restore.33` was populated entirely through the native UI. Its confirmed deletion showed Undo after 314 ms, at y=367.58–411.58 on 390×844, with 100% sampled reachability. The same control remained reachable at true 2× text in 390×500. A deliberately failed local restore retained the tombstone, displayed the retry message and kept Undo available. Retrying used the same row. The native sync receipt was `applied` before the original browser context was closed.

## Matched browser evidence

| State | Original | Candidate/final | Measurement |
| --- | --- | --- | --- |
| Empty desktop | [Before](../../../../evidence/v08/atlas-refinement-33/baseline-02-empty-desktop.png) | [Final](../../../../evidence/v08/atlas-refinement-33/final-empty-desktop.png) | One primary start path; no empty metric deck |
| Empty phone | [Before](../../../../evidence/v08/atlas-refinement-33/baseline-03-empty-phone.png) | [Final](../../../../evidence/v08/atlas-refinement-33/final-empty-phone.png) | Main CTA and support band visible |
| Active desktop, same native rows | [Before](../../../../evidence/v08/atlas-refinement-33/before-active-desktop.png) | [Final](../../../../evidence/v08/atlas-refinement-33/matched-final-active-desktop.png) | Existing populated running sheet retained |
| Active phone, same native rows | [Before](../../../../evidence/v08/atlas-refinement-33/before-active-phone.png) | [Final](../../../../evidence/v08/atlas-refinement-33/matched-final-active-phone.png) | Existing row controls retained |
| Meal desktop, same native rows | [Before](../../../../evidence/v08/atlas-refinement-33/before-meal-desktop.png) | [Final](../../../../evidence/v08/atlas-refinement-33/matched-final-meal-desktop.png) | Compact header and date/options |
| Meal 390×844, same native rows | [Before](../../../../evidence/v08/atlas-refinement-33/before-meal-phone.png) | [Final](../../../../evidence/v08/atlas-refinement-33/matched-final-meal-phone.png) | Saved title y=789.58 → 476.19 |
| Sparse desktop, same native fixture | [Before](../../../../evidence/v08/atlas-refinement-33/baseline-08-sparse-custom.png) | [After](../../../../evidence/v08/atlas-refinement-33/after-sparse-desktop.png) | Save bar y=775 → 456.72; no empty gap |
| Sparse phone | [After](../../../../evidence/v08/atlas-refinement-33/after-sparse-phone.png) | [2× Save action](../../../../evidence/v08/atlas-refinement-33/after-sparse-text2-save-visible.png) | Native Save succeeded at 2× |
| Confirmed deletion | [Confirmation](../../../../evidence/v08/atlas-refinement-33/verified-delete-confirm-phone.png) | [Immediate Undo](../../../../evidence/v08/atlas-refinement-33/verified-immediate-undo-phone.png) | 314 ms; 100% sampled reachability |
| Undo at 2× | [Undo visible](../../../../evidence/v08/atlas-refinement-33/verified-undo-text2-visible.png) | [Save visible](../../../../evidence/v08/atlas-refinement-33/verified-undo-save-text2-visible.png) | Both 100% sampled reachability |
| Fresh sign-in after sync | [Desktop](../../../../evidence/v08/atlas-refinement-33/verified-fresh-session-desktop.png) | [Phone](../../../../evidence/v08/atlas-refinement-33/verified-fresh-session-phone.png) | Same restored native row |

Measurements are CSS pixels from real browser rectangles. Hit testing uses the existing Productive UI 5×5 `elementFromPoint` utility. It measures pointer reachability rather than visual coverage. Offscreen controls were recorded as offscreen, then scrolled into view and actually operated. [Key measurements](../../../../evidence/v08/atlas-refinement-33/key-measurements.json).

## Native data proof

The final proof sequence was:

1. Sign in to a genuinely empty synthetic account in a fresh browser context.
2. Use the UI to create the multilingual workout, custom exercise, three sets, full note, private food and saved meal.
3. Complete the workout and download the native original backup through the UI.
4. Confirm deletion of the third set; inspect the native tombstone and retained complete data.
5. Exercise local write failure and retry at true 2× text; restore through the existing native operation.
6. Save, invoke the existing sync control, observe `已同步`, and retain the actual `restore` operation and `applied` receipt.
7. Close the entire browser context. Open a fresh context without copied browser storage, sign in through the normal form, and download a new native backup.
8. Directly compare every native record, every nested value, every native ID, creation time, owner and relationship.

| Native property | Result |
| --- | --- |
| Record count | 8 → 8 |
| Added or missing IDs | None |
| Full data objects | All eight identical |
| Owners, creation times and deletion states | All identical |
| Session/exercise names and full multilingual notes | Exact input text retained |
| Sets | 17.5×8, 17.5×8, 15×10, original order and relationships |
| Meal and nested food calculation/relationship | Fully identical |
| Restored set ID | `7594246b-2011-4dfb-8d3e-0dfaf5a00d98` |
| Restored set revision | 1 → 2 on delete → 3 on restore |
| Only final differences | Restored set `revision` and `updatedAt` |

Original and final native exports: [original .atlas](../../../../evidence/v08/atlas-refinement-33/native-verified-original.atlas), [fresh-login .atlas](../../../../evidence/v08/atlas-refinement-33/native-verified-after.atlas). Full decoded records: [original](../../../../evidence/v08/atlas-refinement-33/native-verified-original-complete-records.json), [after](../../../../evidence/v08/atlas-refinement-33/native-verified-after-complete-records.json). Full comparison: [native-full-comparison.json](../../../../evidence/v08/atlas-refinement-33/native-full-comparison.json). Actual operation/receipt: [verified-restore-sync-accepted.json](../../../../evidence/v08/atlas-refinement-33/verified-restore-sync-accepted.json). Failure/retry: [verified-undo-write-failure.json](../../../../evidence/v08/atlas-refinement-33/verified-undo-write-failure.json).

The decoder reads the existing native framing and records; it adds no file-integrity mechanism. The final export helper waits for the requested native backup and refreshed list, then checks the returned native backup ID so that an older ready backup is not mistaken for the new export.

## Validation

- Final browser build and fresh-context smoke: passed. [Final smoke](../../../../evidence/v08/atlas-refinement-33/final-build-fresh-login.json) confirms the empty primary action, all eight restored native records, three recorded sets and the meal in the initial viewport. Build: [build-06.log](../../../../evidence/v08/atlas-refinement-33/build-06.log).
- Frontend TypeScript check with the existing configuration narrowed to all browser sources: passed, exit 0. Configuration: `.artifacts/atlas-refinement-33/tsconfig.frontend.json`; final run: `typecheck-frontend-04.log`.
- Focused native restore/outbox/sync contract plus all existing memory lifecycle tests: **10 passed, 0 failed**, [restore-contract-tests-03.log](../../../../evidence/v08/atlas-refinement-33/restore-contract-tests-03.log).
- Six relevant rendered audits/axe runs: zero rendered findings, zero axe violations and zero incomplete results. [Axe index](../../../../evidence/v08/atlas-refinement-33/axe-evidence-index.json).
- Fifteen true 2× snapshots: every connected HTMLElement, including `html`, was captured before enlargement; numeric line heights scaled; native appearance preserved. All report complete, with zero font, numeric-line-height and appearance mismatches. [Typography index](../../../../evidence/v08/atlas-refinement-33/typography-evidence-index.json).
- Actual 2× operations include opening workout creation, sparse-session Save, meal intake selection, completion checkbox, activity navigation, populated-workout completion, deletion Undo/retry/Save, and full multilingual note inspection. The note's entire value equals the authored original: [note value](../../../../evidence/v08/atlas-refinement-33/final-note-text2-exact-value.json).
- No browser page errors during the verified native workflow: [browser errors](../../../../evidence/v08/atlas-refinement-33/verified-browser-errors.json).

## Preserved failures and corrections

The first implementation used ordinary `put` to restore a tombstone. It restored the row locally but native sync rejected it as `delete-vs-update`. Fresh login still saw the tombstone. The original failure is preserved in the [native conflict](../../../../evidence/v08/atlas-refinement-33/failed-undo-native-sync-conflicts.json), [correctly selected failed fresh export](../../../../evidence/v08/atlas-refinement-33/native-failed-undo-fresh-current-complete-records.json), [failed result](../../../../evidence/v08/atlas-refinement-33/failed-undo-fresh-result.json), [original local-put patch](failed-local-put-source.patch), and `.artifacts/atlas-refinement-33/dist-failed-put`. The final implementation uses explicit `restore` and the verified receipt/fresh-login proof above.

The first post-reload backup helper clicked an older ready backup while the new request was still completing. That produced an invalid equal-export comparison. Its original artifacts remain under `native-after-fresh-login-*` and [native-full-comparison-first-probe.json](../../../../evidence/v08/atlas-refinement-33/native-full-comparison-first-probe.json); these are **failed probe artifacts**, not acceptance evidence. The corrected helper and final `native-verified-*` exports identify the requested native backup and show the expected revision change.

The focused sync test then exposed the separate HTTP/sync schema restriction. The first two failing logs are retained; the existing operation contract now admits sets, and the final suite passes. All memory lifecycle tests passed throughout.

Three browser probe errors are retained with full requests and traces in [failed-browser-probes.json](../../../../evidence/v08/atlas-refinement-33/failed-browser-probes.json): an offscreen-control measurement was initially treated as a meter exception; changing the meal intake mode remounted and closed its existing details entry before a second selection; and a test cleanup expression returned a native function that Playwright attempted to invoke. The corrected probes record offscreen geometry separately, reopen the existing entry after navigation, and use a void cleanup callback.

The private starting source omits unrelated upstream modules/test helpers, so the whole-repository typecheck fails identically in the original private baseline and first candidate. Both logs are retained. The first frontend-only configuration also lacked an explicit Node type-root path; its failing log and corrected passing run are retained. A comparison script initially used `weight` instead of the authored input key `weight_kg`; its original script/log is retained. Operational source-discovery misses, one process-slot rejection before execution, and the first systemd read without the user-bus environment made no application mutation. The final read used the existing user bus successfully.

## Integration boundary

At packaging time, all ten original changed files directly matched the current actual repository; the new test path did not exist there. Root should preserve concurrent work and apply the exact patch after rechecking those preconditions. The API validation imports are loaded at process startup, and the actual main service advertises `CanReload=no`. A browser-only deployment would leave the old backend gate active. [Deployment operations](deployment.md) gives the observed service arrangement and existing graceful restart path. No database migration, data rewrite, new route, new package or native mobile bridge update is included.

Final repository skill/link check passed with exit 0; its output retains the repository’s recorded broken links in historical captures. See [check output](../../../../evidence/v08/atlas-refinement-33/productive-ui-check-final.log).
