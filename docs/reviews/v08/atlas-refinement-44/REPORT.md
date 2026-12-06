# Atlas 44 — daily workflow refinements

The candidate resolves the reproducible cold41 interaction friction while retaining the existing visual system and data mechanisms. The original cold41 result remains **93.5 / Daily Yes / World Yes** in its sealed review files.

The implementation uses nine frontend files, updates three existing tests, and adds one focused backup UI regression. Complete candidate files, the baseline versions, the patch, and the frozen build are available in the handoff.

## Changes and observed behavior

### Recovery scope

The workout's pending message now reads **恢復資料待同步**. Global synchronization and recovery freshness each name the state they describe in their existing location. No extra status row was added.

Baseline evidence: `before-03-workout.png`. Final evidence: `release02-neutral-workout.png` and `release03-phone-last-set-recorded.png`.

### Meal and custom food entry

Meal name, date, and meal slot are direct form fields. Name spans the primary grid; date and slot share the next row when space permits. The existing disclosure holds time, status, and timezone, with time and status still visible in its summary.

The custom-food form exposes calories, protein, carbohydrate, and fat as four direct inputs. Entering a value creates or updates the existing nutrient measurement structure. Missing values stay blank; opening the form does not create measurements. Nutrient IDs, units, bases, statuses, and existing detailed metadata follow the existing model.

The browser authoring flow created both original foods and a meal in a separate account:

| Food, per cooked 100 g | kcal | Protein | Carbohydrate | Fat |
|---|---:|---:|---:|---:|
| Pan-seared salmon | 208.5 | 22.75 g | 0.25 g | 13.5 g |
| Brown rice | 123.75 | 2.85 g | 25.65 g | 1.05 g |

The authored meal retained its complete 419-character input note, dinner slot, Asia/Taipei timezone, 19:35 time, and 172.75 g salmon / 199.25 g rice quantities. Its exact totals were 606.755625 kcal, 44.97925 g protein, 51.5395 g carbohydrate, and 25.413375 g fat.

Before/after evidence: `before-19-meal-desktop.png`, `after-32-meal-desktop.png`, `before-18-food-macros-hidden.png`, and `after-22-food-macros-direct.png`. Full authored records and values are in `native/after-authored-native.records.ndjson` and `native/authoring-result.json`.

### Correction after recording a set

The baseline collapsed the entire squat block after recording its last planned set; the resulting block exposed zero weight textboxes. The candidate keeps the most recently recorded set open. Earlier completed history can still fold, and an explicit fold action closes the recent row.

The browser flow recorded all nine sets, corrected a recorded value, saved progress, and reopened the session. It remained active with 9/9 recorded. The workflow then restored the original three recorded sets. The final frozen build was also exercised at 390×480: after recording the last squat set, the weight field remained directly available for 63.75 → 64.25 → 63.75 correction.

The new regression covers the retained row, folding of older history, correction on the same set ID, and explicit close/reopen.

Evidence: `before-04-last-set-collapse.png`, `first-candidate-03-last-set-retained.png`, `after-15-completed-corrected-restored.png`, `after-16-nine-completed.png`, `after-17-all-sets-save-progress.png`, `after-18-all-sets-reopen-active.png`, `after-19-original-three-of-nine-restored.png`, and `release03-phone-last-set-recorded.png` / `release04-phone-last-set-correction.png`.

### Editing on a short screen

At screen widths and heights of at most 600 px, the meal dialog uses the full available viewport. The header scrolls with the form, and the existing Save footer stays visible with smaller padding.

At **390×480 with every font size and line height doubled**, the baseline had about **284.8 px** between its fixed header and footer. After scrolling to a quantity field, the candidate had about **407.8 px** above its footer: approximately **43% more editing height**. The final footer occupied y=408.8–479 px, fully inside the 480 px viewport.

Matched captures exist at **320×640** and **390×480**, at normal text size and true 2× text. The quantity and full note were exercised in each meal editor. The training weight field was also edited at both viewport sizes.

The existing text-enlargement script captured all HTML elements together, doubled their actual computed font sizes and numeric line heights, and measured the result. Meal measurements passed completely. Editing a workout replaced seven DOM elements; the initial observations correctly reported incomplete coverage. Those attempts remain in the evidence. The stable dirty-edit state was then recaptured in full and focused without replacing its DOM. All four final workout observations passed with zero font mismatches, zero line-height mismatches, and zero added elements.

Evidence: `meal-layout-comparison.json`, `workout-stable-text-results.json`, the matched `before-meal-*` / `after-meal-*` images, and the `*-workout-*-2x-stable-edit-v2*` images and complete element measurements.

### Local login and production OAuth

The local fixture now presents its working account/password login directly when its configuration enables local login and provides no Google client. The disabled Google button and its unavailable-state prominence are removed from that configuration.

A read-only visit to production returned a configured Google client and **devAuth=false**. The production page rendered the Google sign-in iframe. The frontend condition retains that production OAuth flow.

Evidence: `before-01-login.png`, `release01-neutral-login.png`, `production-02-oauth-ready.png`, and `production-config-observation.json`. Both the copied-fixture and empty local workspace logins were exercised.

### Session settings and backup waiting

The existing session toolbar settings action now includes the short visible label **設定** beside its icon. It occupies the same toolbar row. The labeled primary navigation remains in place.

Baseline backup completion already appeared automatically; the observed delay made manual refresh feel useful. The candidate polls at one-second intervals while a backup is queued or running, retaining the existing idle interval and failure backoff. The backup list itself presents progress, so the redundant persistent processing notice was removed.

A matched export sequence became downloadable after **5.81 s** on the baseline and **3.10 s** on the candidate, without manual refresh. Subsequent candidate exports took **1.37 s**, **1.39 s**, and **1.39 s**. These end-to-end observations include actual job processing and UI observation.

Changing polling cadence initially exposed a cancellation bug: when a queued item became ready, effect cleanup aborted another active download. A focused regression reproduced that failure. Download lifetime now follows account/component lifetime; queue status only restarts polling. The final regression confirms the download survives queue completion and still aborts when the component unmounts.

Evidence: the native `*-export.json` timings, queued/ready screenshots, `validation/backup-polling-before.log`, and `validation/backup-polling-after.log`.

## Data and continuity verification

The original cold41 native archive contains 19 records:

| Kind | Count |
|---|---:|
| Exercises | 3 |
| Sessions | 1 |
| Blocks | 3 |
| Sets | 9 |
| Foods | 2 |
| Nutrition records | 1 |

The original session retains its full title, 667-character note, 4050-second duration (67.5 minutes), all nine noninteger set values and RPE values, IDs, order, and relations. The native meal already contains the 450-character note saved during cold41; that complete note was used for the existing-record workflow. The fresh-authoring workflow separately used the original 419-character meal input.

The implementation workflow included:

1. Editing and correcting recorded sets; completing all nine sets; saving progress and reopening; restoring the original 3/9 state.
2. Saving a changed meal quantity offline, closing the page, reconnecting, and reopening the persisted 173.25 g value.
3. Leaving an unsaved 544-character multilingual note and 200.75 g rice quantity, closing the page, and recovering the complete draft.
4. Restoring the original 172.75 g / 199.25 g quantities and full native note.
5. Native export, a fresh sign-in in a new browser context, native download, restore into an empty account, and another native export.
6. Fresh food/meal authoring and native export in a separate account.

The comparison walks every record field recursively and writes full differences without suppressing metadata. Results:

| Comparison | Result |
|---|---|
| Original native → candidate workflow export | All 19 IDs and complete data payloads equal; 14 differences confined to revision/updatedAt across seven records |
| Candidate export → new-sign-in export | 0 record-field differences |
| Candidate export → empty-account restore export | 19 userId mappings; every other record field equal |
| Original relations | All 37 explicit references resolve |
| Fresh authored food/meal export | Exact original decimal inputs and full 419-character note preserved |
| Final-build mobile correction/export | All 19 record data payloads preserved; four revision/timestamp differences retained |

The archive header owner mapping is also included in the complete native-row comparison. Every exported archive and complete decoded NDJSON payload is retained.

Primary data evidence:

- `native/comparison-summary.json`
- `native/record-by-record-full-comparison.json`
- `native/relations.json`
- `native/*-all-native-rows-differences.json`
- `native/new-signin-full-differences.json`
- `native/restored-full-differences.json`
- `native/release-full-differences.json`
- `draft-recovery-result.json`

## Validation and retained attempts

| Check | Result | Log |
|---|---|---|
| UX regression group | 68/68 | validation/focused-second-candidate.log |
| Backup/download regressions | 5/5 | validation/backup-polling-after.log |
| Final typecheck | exit 0 | validation/typecheck-release.log |
| Final production build | exit 0 | validation/build-final.log |
| Patch application check | exit 0 for all 13 paths | validation/patch-apply-check.log |
| Actual source preconditions | all 13 match baseline state | source-preconditions.json |

The initial UX run retained four failures from previous disclosure/icon-only contracts. Those contracts were updated alongside the interaction changes. The first short-screen candidate placed eight pixels of its footer below the viewport; that candidate source and screenshots remain available, and the final footer bounds are recorded above. The polling cancellation regression retains both its failing and passing runs.

The action log retains four browser-script failures and their corrected continuation: a navigation selector, an ambiguous date selector, the temporary text-helper property name, and a shadowed Python helper name. Complete traces are in `failed-actions.json`; executed commands and browser messages are in `actions.jsonl`.

Some retained diagnostic captures have special status:

- `before-07`, `before-08`, and `before-09` show the meal detail view despite their earlier filenames. Matched form comparisons use `before-19` and the `before-meal-*` series.
- Initial workout post-edit text observations include seven replaced elements and report incomplete coverage. Final typography comparisons use the stable-edit-v2 series.
- `after-24-food-320.png` is a transitional capture; the direct-macro comparison uses `after-22-food-macros-direct.png`.
- Earlier first-candidate and failed-attempt evidence remains alongside final captures.

There are **99 screenshots** with associated page text and control/geometry captures. The evidence inventory was written after packaging and lists 397 evidence files; runtime cleanup was recorded afterward in `owned-runtime-cleanup.json`.

## Delivery state

The final build and complete source are frozen. Original reviews, original input data, the actual application repository, and production services were left intact. All implementation runtimes and the browser actor shut down normally with exit 0, and the actor output was fully drained.

The neutral launcher was exercised with both its original fixture and empty mode. Root can integrate the exact 13 paths and start the fresh reviewer using the separate neutral runtime instructions.
