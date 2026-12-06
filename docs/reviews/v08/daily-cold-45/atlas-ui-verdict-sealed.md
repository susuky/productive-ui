# Training Atlas — independent daily-use UI verdict (sealed)

Date: 2026-12-06 UTC. Exact sealing time is recorded in `evidence/v08/daily-cold-45/ui-phase-seal-manifest.json`.

## Verdict

**88 / 100. I would use Training Atlas every day for the training and meal workflows exercised here. These workflows have not reached my predeclared world-class threshold of 90 / 100.**

The strongest reason to adopt it is unusually clear data continuity: an actual three-exercise, nine-set workout and three complete meals survived offline use, full browser closure, native backup, restoration into an empty independent workspace, and another full browser restart. All 22 record IDs and all record data survived exactly. The remaining gaps are concentrated in reading long notes, finding the completion action on a first visit, and allocating space on short or narrow screens.

This verdict was made from the rendered UI and direct interaction before reading the shipping Productive UI skill or any of the nine external design-skill sources. The frozen candidate remained unchanged throughout this review. This file is sealed; subsequent candidate retests must be separate addenda with separate results.

## Sealed rubric and score

The 100-point rubric was written before opening either product in `rubric-sealed.md`. World class requires at least 90 points and no critical data loss, primary-task blocker, or accessibility blocker in the exercised tasks. Daily willingness is a separate judgment.

| Category | Awarded / available | Concrete deductions |
|---|---:|---|
| Task completion and efficiency | 18 / 20 | −1: the first search for `One-arm Dumbbell Row` returned no result; `Dumbbell Row` found the intended catalog exercise. −1: entering a known one-off meal with four macro totals required entering the ingredient search, creating a private food, and returning to the meal. The reusable-food workflow is valuable, but the first entry costs more steps than the task requires. |
| Data confidence and continuity | 20 / 20 | No deduction in the exercised content and migration paths. Full data, IDs, relationships, numbers, notes, and dates were compared. |
| Editing and direct interaction | 14 / 15 | −1: the long meal-note editor on a 390 × 480 screen begins as a roughly three-line textarea inside a scrolling form. A complete 975-character note involves both textarea scrolling and form scrolling. Selection, copy, paste, decimal edits, and saving worked. |
| Responsive behavior and accessibility | 13 / 15 | −1: at normal 320 × 640, the date-row preferences control wraps into its own row and the fourth macro wraps below the others; the first meal starts below the initial view. −1: at real 2× text and 320 × 640, the meal-detail title grows into a very tall header, whereas the training title has a compact expandable treatment. The controls remain reachable, but the allocation of the limited height is poor. |
| Visual quality and reading comfort | 15 / 20 | −2: meal-detail rendering collapses the authored paragraph breaks into one continuous paragraph. −2: the meal-detail hierarchy puts a large nutrient table, an unknown-fiber row, an additional nutrient disclosure, and a food card before the note; the food card also repeats the serving quantity and leaves a trailing separator after the prepared-state label. The start of the note sits near the bottom of a 390 × 844 view. −1: the large pale active-set surface is legible but visually abrupt against the otherwise restrained dark interface. This last point is an aesthetic judgment, not a functional failure. |
| Learnability and feedback | 8 / 10 | −1: after all nine sets are recorded, the primary action still says save progress; ending the workout is in the more menu. −1: the visible entry for the long daily training note is the generic label “設定”; its accessible name is more descriptive. A first-time user must open settings to discover the note field. |
| **Total** | **88 / 100** | **12 points deducted.** |

The first impression remains **8.3 / 10**, independently recorded in `atlas-first-impression-sealed.md`: strong dark-green identity, a distinct lime action color, clear primary action, and a competent first empty state. The working screens retain that strength. Long realistic content reveals the weaker reading hierarchy described above.

## What I actually entered

The complete author input was saved separately before entry in `evidence/v08/daily-cold-45/atlas-author-input-complete.json`.

The workout title was `週日全身訓練｜Winter strength・冬の練習：穩定節奏與完整紀錄`, dated 2026-12-06, 65 minutes, 07:30 in the app’s Asia/Taipei timezone. The original training note has 1,120 characters in Traditional Chinese, English, and Japanese. I selected `下降速度比上升速度更值得控制` using real keyboard selection and replaced it with `每次下降速度與底部停頓都要保持一致`. The resulting complete 1,123-character note matched the actual clipboard copy exactly.

| Selected UI exercise | Author search name | Sets entered | Native canonical name |
|---|---|---|---|
| 槓鈴深蹲 | Barbell Back Squat | 80 kg × 5, RPE 7.5 / 7.5 / 8 | Barbell Squat |
| 槓鈴臥推 | Barbell Bench Press | 55 kg × 8, RPE 7 / 7.5 / 8 | Bench Press |
| 單手啞鈴划船 | One-arm Dumbbell Row; then Dumbbell Row | 32.5 kg per hand × 10, RPE 7.5 / 8 / 8 | Dumbbell Row |

The app visibly distinguishes total barbell weight from per-hand dumbbell weight. Each exercise’s complete authored observation was placed in its third completed set’s note. The exact mapping is stored, including the original English search names, selected catalog names, canonical names, exercise IDs, block IDs, set IDs, and relationships.

| Meal | Time | kcal | Protein | Carbohydrate | Fat | Original note length |
|---|---:|---:|---:|---:|---:|---:|
| 午餐｜鮭魚藜麥碗・Salmon quinoa bowl・昼食 | 12:20 | 742.5 | 48.6 g | 86.4 g | 22.8 g | 831 characters |
| 早餐｜燕麥、藍莓與優格 / Oats & berries | 06:45 | 485.5 | 28.4 g | 63.2 g | 14.1 g | 129 characters |
| 晚餐｜豆腐蔬菜麵・Tofu vegetable noodles | 18:40 | 612.4 | 35.8 g | 78.3 g | 18.6 g | 143 characters |

Each meal was entered through the native meal form and a native private prepared-food record with a one-serving basis. The full note was stored in both the food and the meal. The lunch note was actually copied with Ctrl+C and pasted with Ctrl+V; both complete values matched. The totals displayed as 1,840.4 kcal, 112.8 g protein, 227.9 g carbohydrate, and 55.5 g fat.

These are complete authored records, not shortened test strings. The note files include all punctuation, paragraph breaks, accented text, Japanese, emoji, decimals, and the ending sentences. Lengths in this report describe the corpus; the comparisons themselves use the complete values.

## Continuity, native export, and relationships

I put the actual persistent Chromium context offline and reloaded the nutrition route. It loaded with all three meals and displayed the offline status. While offline, I opened the lunch, edited it, and appended the complete kitchen note saved in `atlas-offline-author-addition-complete.json`. The final lunch note is 975 characters. Saving worked offline; after restoring the network the UI returned to “已同步”.

I closed the entire persistent browser and launched the same profile again. I returned through the training list and opened the training settings. The whole edited training note matched. I opened all three meal edit forms; every complete note matched, including the offline addition.

I then used the native “完整備份” interface: create backup, inspect its completed entry, and download the native `.atlas` file. The UI reported 22 records and zero attachments. I launched a second empty owned runtime on port 21856, signed in with its own local fixture account, observed the empty home, selected the native backup, previewed its 22-record count, and confirmed restore. The UI reported completion. I closed and reopened that entire persistent browser, reopened the workout and each meal, and downloaded a new native backup from that restored workspace.

| Record kind | Source | Restored after browser restart | Full comparison |
|---|---:|---:|---|
| exercises | 3 | 3 | IDs and all data exact |
| sessions | 1 | 1 | ID and all data exact |
| blocks | 3 | 3 | IDs and all data exact |
| sets | 9 | 9 | IDs and all data exact |
| foods | 3 | 3 | IDs and all data exact |
| nutrition_records | 3 | 3 | IDs and all data exact |
| **Total** | **22** | **22** | **Only each record’s userId changes to the new account.** |

All fields were compared recursively, including revisions and timestamps. There were 22 record differences, all at `userId`. There were zero differences in record `data`. That includes the session → block → exercise → set relations and the meal calculation → food source relations, as well as all nested nutrient measurement IDs, values, and versions. Container metadata is retained and separately compared in full. The original and restored binary files are both retained; no new checksum or fingerprint was created for this review.

The complete author-to-native mapping contains 99 explicit field comparisons, all equal, plus the full source and restored records. This count is a data-verification result; it is not the source of the aesthetic score.

Core evidence:

- `atlas-complete-author-save-copy-export-import-lineage.json`
- `atlas-session-author-edit-copy-complete.json`
- `atlas-lunch-copy-paste-complete.json`
- `atlas-training-full-browser-reopen-complete.json`
- `atlas-meals-full-browser-reopen-complete.json`
- `atlas-import-full-browser-reopen-all-fields-complete.json`
- `atlas-native-source-training-atlas-81a487ad-c304-4e3b-86e4-198ee41609a7.atlas`
- `atlas-native-import-reopened-training-atlas-4e9939f2-2bb1-4315-9bf3-f12024d05e36.atlas`
- `atlas-native-source-export-complete.json`
- `atlas-native-import-reopened-export-complete.json`
- `atlas-native-record-all-field-differences-complete.json`
- `atlas-native-header-all-field-differences-complete.json`

All names above are under `evidence/v08/daily-cold-45/`.

## Search and direct manipulation

The first two English exercise searches found the intended localized entries directly. The complete first failure for `One-arm Dumbbell Row` is in `atlas-16-row-search.png` and its JSON. Changing only the query to `Dumbbell Row` found the intended catalog entry. The original failure remains part of the score.

After restoration, I searched the private food list for `鮭魚藜麥`, selected the visible modify action, and read the entire saved food note. It matched the original 831-character food note. Clicking the food title itself did not open a detail screen; the visible modify action did. This is recorded as an interaction observation, with no separate point deduction beyond the rubric above.

On a 390 × 844 touch-emulated viewport, real CDP touch taps opened the lunch detail and edit form. I used the real editor clipboard controls at 2× text on the short phone view and saved with an actual touch tap on the persistent save button. The whole copied and pasted 975-character note matched. I also tapped a workout weight input, selected its content, typed 80.5, moved focus, observed the value, then selected and restored 80 before saving the workout through the visible native action. These later phone actions occurred after the 22-record migration comparison; no new authored record was added.

## Responsive and real 2× text evidence

Native screenshots were inspected for desktop 1440 × 1000, phone 390 × 844, short phone 390 × 480, and narrow phone 320 × 640. The training and nutrition screens were both viewed. The ordinary phone training entry is a particular strength: compact per-set controls, explicit units, useful state colors, and accessible set actions. The long training title uses a compact expandable treatment. Neither measured narrow route produced document-level horizontal overflow.

The allowed helper `skills/productive-ui/scripts/text-enlargement.mjs` was used. No Productive UI SKILL.md or design instruction was read in this phase. The helper captures original computed font sizes and line heights for all HTML elements, applies 2× values, and observes the actual result. The full measurement arrays are saved, including their original and actual font/line-height fields.

| Surface | Measured elements | Observed result |
|---|---:|---|
| Short-phone meal editor | 490 | All fonts and numeric line heights matched 2×; textarea 16 px / 26.4 px became 32 px / 52.8 px. |
| Narrow nutrition list | 278 | Full original measurement saved; no document horizontal overflow. |
| New narrow meal-detail modal | 93 new elements after opening | Initial observation correctly records incomplete coverage. After restoring and reapplying, all 369 current elements match 2×. |
| Desktop workout | 925 | All measured fonts and numeric line heights match 2×. |
| Newly opened desktop training settings | 146 new elements | Initial observation retained. Reapplication covers all 1,069 current elements with zero font, numeric line-height, or appearance mismatches. |
| Phone workout | Full measurement array saved | Normal set inputs 16 px / 25.6 px become 32 px / 51.2 px; active edited set inputs 18 px / 28.8 px become 36 px / 57.6 px. Weight and repetition controls reflow; RPE uses a following row. |

Opening the meal’s native time disclosure did not create new DOM elements; its initial zero-added observation is preserved. Opening an actual new modal did create new elements and was separately measured. I did not substitute a root font-size change for real text enlargement.

Key native images include `atlas-57-phone-nutrition.png`, `atlas-58-phone-touch-meal-detail.png`, `atlas-59-short-phone-meal-form.png`, `atlas-61-short-text2x-rerender-notes.png`, `atlas-62-narrow-nutrition.png`, `atlas-62-narrow-nutrition-text2x.png`, `atlas-62-narrow-detail-text2x.png`, `atlas-63-phone-training-detail.png`, `atlas-64-phone-training-text2x.png`, `atlas-65-desktop-training-text2x.png`, and `atlas-66-narrow-training.png`.

## Initial failures and review-method corrections retained

All worker commands and their original results remain in `commands.jsonl` and `results.jsonl`. Product observations and review-harness mistakes are distinguished here:

1. Product: the complete first rowing-exercise query returned zero results; the shorter query succeeded.
2. Product: meal-detail display collapses authored paragraph breaks. Raw edit fields, clipboard text, saved data, and native exports preserve those breaks.
3. Harness: a label-specific textarea lookup timed out after the initial training-note paste; the visible native textarea already held the complete note. Reading that visible control confirmed the complete value.
4. Harness: immediately clicking the last “新增組” after selecting the row exercise reached the previously rendered bench block and added a fourth bench set. I observed the result, used the native set menu to delete that extra set, retained the deletion/undo evidence, then scoped the row block by its visible exercise heading. The final export has exactly nine intended sets.
5. Harness: “筆記” in the set menu was a field label, not a button. The attempted button click timed out; inspection found the native textarea with the exact set-note label.
6. Harness: a first post-restart text selector matched three transitional elements. After waiting for the training-list heading, the visible session button worked. The saved data was unchanged.
7. Harness: a native backup was initially attempted as UTF-8 JSON and then as a single JSON value. It is a framed native container with newline-delimited JSON records. Both parsing errors remain recorded. All 23 complete decoded lines are retained; no product source was read to parse it.
8. Harness: an overlong tool stdin request was rejected before execution. The read-only comparison was split into smaller commands. A Chinese display-name assumption in that comparison then encountered the stored English canonical names; reading the complete native exercise records supplied the exact mapping. All 99 final author-field comparisons pass.
9. Some immediate route-transition screenshots captured the preceding painted screen before the accompanying DOM text settled. These original captures remain. Subsequent named screenshots used a short render settle and native inspection. No score deduction comes from those transitional harness captures.

## Environment and exercised scope

Browser: bundled Chromium **159.0.8154.6**, persistent profiles. Native browser connection tools were unavailable in this ChatGPT context; the authorized Playwright fallback drove the native browser UI. Source and restore runtimes are isolated owned workspaces at ports 21854 and 21856, using the frozen integrated actual build. Fixture credentials were read privately and not included in reports or screenshots.

The exercised scope is daily training and nutrition entry, full notes, decimal inputs, catalog and private-food search, offline continuity, full persistent browser restart, native complete backup/restore, touch operation, four viewport sizes, and measured 2× text. Health-device ingestion, coaching, camera recognition, video attachments, templates, complex supersets, recipe portions, screen-reader navigation, and long-term multi-device concurrency were not operated. Those areas have no earned score or adoption evidence in this report.

## Daily-use decision

I would adopt the exercised training and meal logging workflows. The native data model behaved coherently enough to trust a daily record: units are explicit, decimal values stay exact, notes remain intact, and the full workspace can be moved without rebuilding IDs or relationships. The long-note reading treatment and the first-time completion path would keep me from calling this frozen experience world class. The 88-point result remains fixed for future comparisons.
