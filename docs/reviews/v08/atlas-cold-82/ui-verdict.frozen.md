# Training Atlas — independent cold UI verdict 82

**Score: 95/100. Daily use: yes. World-class under the preregistered acceptance criteria: yes.**

Frozen: 2026-12-06T14:11:40.897Z. Durable task: `4928fdb0b5864906a17e08fed0e8d028`.

The tested build is `.artifacts/atlas-evolution-78/dist-integrated-actual`. This verdict was written before reading the Productive UI skill, candidate implementation source, previous reports or scores, or the nine comparator repositories. The permitted setup reads were the WebCodex operational skill, workspace instructions, and the thin-runtime launcher.

## Decision

I would use this build every day for training, nutrition and substantial notes. The core workflow is direct: start a dated session, add movements, record load/reps/RPE, finish the session, and review the same date. The saved record remains useful after a native restore into a separate account and after a complete offline browser restart.

The strongest evidence is the combined preservation result. An independently authored long bilingual note survived native Save, reload, a middle insertion, native Undo/Redo, another Save/reload, native export/import, and a browser restart that began offline. The six actual training sets and the nutrition record remained connected to the intended date. All 32 responsive states rendered and retained reachable primary save controls.

Three small improvements remain: reduce metadata height at enlarged text, prevent the floating coach button from covering record labels, and describe restore success using record counts.

## Score

| Category | Earned | Maximum |
|---|---:|---:|
| Complete daily training workflow | 25 | 25 |
| Record fidelity and native recovery | 25 | 25 |
| Responsive layout and true 2× text | 18 | 20 |
| Information hierarchy and interaction clarity | 12 | 15 |
| Whole-browser offline restart | 10 | 10 |
| Interaction finish and accessibility | 5 | 5 |
| **Total** | **95** | **100** |

The preregistered world-class threshold is at least 90 points, all mandatory journeys completed, no material data loss or primary-action blocker, and coherent presentation across the specified desktop/mobile conditions. This build meets those criteria.

## Actual records created through the interface

The source runtime began with an empty user database. The reviewer created **Cold 82 — 自主力量訓練**, dated **2026-12-06**, with a 67-minute duration, and completed it through the visible **完成訓練** action.

| Movement | Set | Load | Reps | RPE |
|---|---:|---:|---:|---:|
| 槓鈴深蹲 | 1 | 62.5 kg | 8 | 7 |
| 槓鈴深蹲 | 2 | 65 kg | 7 | 8 |
| 槓鈴深蹲 | 3 | 65 kg | 6 | 8.5 |
| 槓鈴臥推 | 1 | 40 kg | 10 | 7 |
| 槓鈴臥推 | 2 | 42.5 kg | 8 | 8 |
| 槓鈴臥推 | 3 | 42.5 kg | 8 | 8 |

All six sets' load, repetitions and RPE matched after reload. The completed session appeared on December 6 with six recorded sets. Evidence: [training value comparison](../../../../evidence/v08/atlas-cold-82/18-training-save-checks.json), [completed session](../../../../evidence/v08/atlas-cold-82/26-training-completed.json).

The native nutrition workflow created and edited an all-day record with **2,225 kcal, 160 g protein, 250 g carbohydrates and 65 g fat**. Moving to December 5 showed the empty date; moving back restored the December 6 record and values. Evidence: [native meal edit](../../../../evidence/v08/atlas-cold-82/32-nutrition-native-edit.json), [date navigation](../../../../evidence/v08/atlas-cold-82/34-date-navigation.json).

## Long-record preservation

The active fixture contains **5,311 Unicode characters** of original Traditional Chinese and English, including multiple paragraphs, blank lines, punctuation, emoji, a continuous token and an end marker. A native middle insertion produced the final **5,381-character** version.

| Operation | Complete-string result |
|---|---|
| Native Save and reload | Exact |
| Native middle insertion | Exact |
| Ctrl+Z | Original 5,311-character value restored |
| Ctrl+Shift+Z | Edited 5,381-character value restored |
| Second native Save and reload | Exact edited value |
| Native restore to the empty transfer runtime | Exact edited value |
| Entire browser closed, restarted offline before first navigation | Exact edited value |

The comparison used complete values at every step. The insertion used the browser's native text input and native keyboard Undo/Redo; selection positioning did not modify the stored value. Evidence: [complete note checks](../../../../evidence/v08/atlas-cold-82/15-long-note-checks.json), [imported note](../../../../evidence/v08/atlas-cold-82/37-imported-long-note-exact.json), [offline restart](../../../../evidence/v08/atlas-cold-82/offline-whole-browser-restart.json).

## Native export/import: every field compared

The original native `.atlas` export and the independently restored target's native re-export contain **12 records**: two exercises, two blocks, one session, six sets and one nutrition record.

The comparison covers **1,098 scalar record fields**, every nested user-data field, record IDs, associations and ordered arrays. The source and target record IDs occur in the same order. All user-data payload fields match exactly.

There are **12 record-envelope differences**: each record's `userId` consistently changes from the source account to the authenticated destination account. The other **1,086 scalar record fields** match literally. This is the expected ownership mapping for a restore into a different account.

The complete container comparison also records the new backup ID, creation time, owner, full/incremental lineage, snapshot revision and existing native container metadata. No fields were silently excluded. The raw literal results are `all_record_fields_equal: false` and `all_container_fields_equal: false`; `all_user_payload_fields_equal` and `record_ids_and_order_equal` are true. The preservation score credits the exact user data, retained record identities/order and correct destination ownership.

The reviewer decoded the already-created native export using its observed length framing, manifest and JSONL records. No candidate implementation source was read to do this. Evidence: [complete field and identity comparison](../../../../evidence/v08/atlas-cold-82/native-roundtrip-all-fields.json), [source export](../../../../evidence/v08/atlas-cold-82/native-export-final-source.atlas), [target export](../../../../evidence/v08/atlas-cold-82/native-export-final-target.atlas), [empty target before restore](../../../../evidence/v08/atlas-cold-82/35-empty-before-final-import-state.json).

## Responsive and true 2× text evidence

Each of four viewport sizes was tested at normal and true 2× text, in four actual states: expanded training sets, the long-note editor, nutrition overview and native meal editing. This produces **32 captured states**, all visually inspected.

| Viewport | Normal text | True 2× text |
|---|---|---|
| 1440×960 | Main data and native forms usable | Main data and save controls usable |
| 390×844 | Compact mobile workflow usable | Controls reflow; coach overlap recorded as D2 |
| 320×568 | Main data and save controls usable | Controls reflow; initial training density recorded as D1 |
| 390×480 | Save controls remain visible in short editors | Save controls remain visible; D1/D2 remain visible |

Every case began with a fresh navigation through `about:blank`. All computed element styles were captured before any change. The enlargement doubled each non-root element's computed font size and each numeric line height. The root stayed **16px**, CSS zoom stayed **1**, and native control appearance remained unchanged. All 16 enlarged-text instrumentation checks passed. No document-level horizontal overflow was observed.

The note and meal editors retained keyboard-focusable native Save controls in all eight size/text combinations. Normal and enlarged text both retain native input and select controls. Evidence: [responsive summary](../../../../evidence/v08/atlas-cold-82/responsive-summary.json) and the `responsive-*.json/png` files beside it.

## Reproducible deductions

### D1 — Initial working area at enlarged text: −2

At **320×568** and **390×480**, true 2× text stacks the global bar, session title/status, recovery row and exercise heading above the working controls. A complete first set sits below the fixed bottom navigation and requires scrolling. Scrolling reaches the fields and the full RPE control.

Reproduce with the saved session, expand both exercise groups, navigate fresh at the specified size, and apply the registered text transformation. Compare [320×568 initial view](../../../../evidence/v08/atlas-cold-82/responsive-320x568-2x-training.png), [390×480 initial view](../../../../evidence/v08/atlas-cold-82/responsive-390x480-2x-training.png), and [the reachable RPE field](../../../../evidence/v08/atlas-cold-82/responsive-320x568-2x-training-rpe.png).

A compact saved/sync status and recovery entry would bring the first working controls higher.

### D2 — Floating coach covers content: −2

At **390×844 true 2× text**, the fixed coach button overlaps the meal-title region. At **390×480 true 2× text**, it overlaps the nutrient-heading region immediately above the bottom navigation. This root cause receives one deduction across the two affected viewports.

Reproduce by opening the saved nutrition date at each size and applying true 2× text from a fresh navigation. Evidence: [meal-title overlap](../../../../evidence/v08/atlas-cold-82/responsive-390x844-2x-nutrition.png), [nutrient-heading overlap](../../../../evidence/v08/atlas-cold-82/responsive-390x480-2x-nutrition.png).

An existing toolbar or a reserved clear area would keep the coach entry available without covering the record.

### D3 — Restore success copy exposes storage mechanics: −1

After the native restore, the UI reports success and then shows `1/1 已驗證區塊` and `0/0 已還原附件`. The useful outcome for this task is that **12 records were restored**. Show that count first and include attachment information when it applies.

Reproduce by confirming the native restore into the empty transfer account. Evidence: [restore success state](../../../../evidence/v08/atlas-cold-82/36-native-import-confirmed.json).

## Complete browser restart while offline

The online browser had a controlling service worker and the exact final saved note. The reviewer tracked **nine browser processes**, closed the entire persistent browser, and observed **zero surviving tracked processes** and **zero remaining profile browser processes**.

The same persistent profile was relaunched with only `about:blank` open. Offline mode was enabled before the first product navigation. The app shell and resources loaded from the service worker while configuration/auth API requests failed with the browser's offline network error. The UI showed its offline state.

All six sets' actual values were available, the full **5,381-character** note matched, the nutrition totals appeared, and date navigation to the empty previous day and back worked. Evidence: [whole-browser restart record](../../../../evidence/v08/atlas-cold-82/offline-whole-browser-restart.json).

## Harness provenance

Five original harness failures remain as separate raw evidence, with no product deduction:

| Original failure | Finite continuation |
|---|---|
| Unscoped `日誌` locator matched two real links | Scoped the navigation locator |
| Save control detached after autosave | Resumed the already-saved three sets; did not duplicate them |
| Meal card opened details while the script expected editing | Used the observed `修改餐點` action |
| An identical fragment navigation left an existing modal open | Used an explicit fresh navigation |
| Native `.atlas` file was initially treated as a standard archive/JSON | Decoded the reviewer-owned native data framing |

The files are `harness-error-03-create-discover.json`, `harness-error-06-complete-main-flows.json`, `harness-error-06b-complete-main-flows.json`, `harness-error-06c-native-detail-navigation.json`, and `harness-error-08-final-native-roundtrip.json` in the evidence directory. Original scripts and worker logs remain available.

## Freeze boundary

Phase 2 had not started when this file and `ui-verdict.frozen.json` were written. Subsequent skill/repository findings belong in a separate report and do not alter this score.
