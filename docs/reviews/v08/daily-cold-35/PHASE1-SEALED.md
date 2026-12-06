# Daily product cold review35 — sealed phase 1

Sealed: 2026-12-06T01:42:29.002Z  
Reviewer task: 1327c48e2d124d6d808f45936ef4d856  
Project: local/productive-ui

## Judgment

**Kanso: 89/100. I would adopt it for daily notes and connected visual thinking. Training Atlas: 86/100. I would adopt it for daily training and meal records. Neither reaches my preregistered world-class threshold.**

Both products earned trust through complete authored data survival. The remaining gap is the quality of the everyday interaction: Kanso's canvas framing competes with its own controls; Atlas's labels and dashboard priority sometimes lag behind the user's actual state, and its short-phone enlarged-text meal form gives too much space to persistent actions.

These judgments were sealed before reading product source, product skills, README files, previous reviews, implementation reports, or scores. I read only the specified neutral runtime operations and the permitted mechanical text-enlargement helper. I used my own private runtimes, profile/account, authored inputs and evidence. I did not edit the products or shared tests, stage files, or commit.

## Scoring

The rubric was saved before opening either UI in [RUBRIC.md](RUBRIC.md). Daily adoption requires at least 82, with no observed authored-work loss or blocking recurring core flow. World class requires at least 92, every category at least 80% of its weight, and no P0/P1 defects.

| Category | Weight | Kanso | Training Atlas |
|---|---:|---:|---:|
| First impression and coherent hierarchy | 15 | 13 | 12 |
| Daily task fluency | 20 | 17 | 16 |
| Authored data completeness | 25 | 25 | 25 |
| Interruption and recovery | 15 | 14 | 14 |
| Keyboard, phone and enlarged text | 15 | 12 | 11 |
| Craft and felt quality | 10 | 8 | 8 |
| **Total** | **100** | **89** | **86** |

The score describes the observed experience, including the effort required to find and frame work. It is not a count of passing assertions. No P0 or P1 authored-loss defect was observed in this scope.

## What was actually reviewed

The exact frozen frontends were:

- Kanso: `.artifacts/kanso-refinement-34/dist-integrated-actual`.
- Training Atlas: `.artifacts/atlas-refinement-34/dist-integrated-actual`, with the permitted private backend candidate.

I used desktop 1440 × 900, touch phone 390 × 844, and one focused 390 × 420 true 2× text session per product. Kanso started in my own fresh neutral fixture and was transferred into a second empty fixture on another origin. Atlas started with a new empty database and a new account, `daily.cold.35`. Existing neutral Kanso fixture notes were not substituted for authored work.

The complete original inputs are retained in `original-inputs.json`, `atlas-original-inputs.json`, and `kanso-interruption-input.json`. The browser action log retains the raw operations, successful results and failures. Screenshots were captured at meaningful decisions and failures; there is no redundant viewport matrix.

## Kanso

### First impression and everyday use

The first screen feels restrained and navigable. Search and creation are prominent, and the desktop sidebar gives a familiar sense of place. Phone navigation keeps the same language and exposes the main work without a setup ceremony. The initial highlighted list row had more visual weight than its meaning justified; I did not immediately know whether it meant selection, activity, or importance. The original first impressions were written before the extended workflow in [FIRST-IMPRESSIONS.md](FIRST-IMPRESSIONS.md).

The strongest daily experience is writing and retrieving notes. I wrote an original 12-paragraph multilingual note, `雨後的臺南 · Field notebook 35`, including Traditional Chinese, English, Japanese, Arabic, emoji, punctuation, numeric symbols and a URL. I applied an H2, bold text and a checklist; revised a full paragraph; used undo and redo; and reloaded. The complete revised text and formatting survived.

I created `散步研究 · Walks 35`, moved the long note into it, created the child `明天的路線 / Tomorrow 35`, and preserved the child reference in the parent's content. Ctrl+K found the revised sentence by the distinctive time `17:42`; Enter opened the result and Escape dismissed search. Moving the note required reopening the collapsed branch to regain local visual context. The hierarchy is understandable, but that transition could preserve orientation better.

The canvas is useful because it keeps a route back to the source note. I created `街角動線 · Canvas 35` with two native source-note cards, two labeled rectangles, a genuinely bound arrow, multiline multilingual text with the original source URL, a freehand stroke and an additional label. I moved a rectangle, undid and redid the move, resized it, and used camera controls. The arrow kept its bindings. On the phone I selected a source card, focused it, and opened the correct complete source note. The overall board becomes very small when everything is fitted to the phone; card focus is the workable daily reading path.

### Defects and friction

**K-1 — P2: “show all” framing places authored content behind active drawing controls.** With the drawing tool panel expanded and the scene fitted, the left properties panel covers the left source card and the Entrance shape. The top toolbar also crosses the first lines of the authored multiline text. This is reproducible with the retained original board. Closing the drawing controls and fitting again gives a clean view. The camera should reserve the occupied control area when it promises to show the scene.

Evidence: `kanso-canvas-fit.png` and `kanso-canvas-fit-tools-closed.png`. This is the main reason I would still hesitate to call the combined note-and-canvas experience world class.

**K-2 — P3: organization loses immediate visual context after a move.** Moving the long note into the new notebook left its branch collapsed; I had to reopen it before continuing with the child page. The move itself was correct and the native parent/notebook relationships survived. Keeping the moved item in view would make repeated organization feel more continuous.

The note experience is more fluent than the phone board experience. The latter works through selecting, focusing and opening sources; reading the entire composition at once on the small display is effortful. That practical difference is reflected in the phone and fluency scores, rather than being presented as content loss.

### Interruption and true 2× text

I appended this complete original sentence while offline:

> 中斷續寫 35：網路暫時離線，仍然保留我剛寫下的這整句話。Resume at 18:06 🌧️。

I reloaded while offline, returned online and reopened the note. The addition and all twelve original expected paragraphs were present. The final workspace export includes this addition. The checklist was also operated by touch.

The mechanical 2× check enlarged font size and numeric line height, rather than scaling a screenshot or changing device scale factor. The first Kanso capture had 530 original elements, with ten transient editor elements disconnecting; all connected measurements matched. I retained that incomplete sample and the subsequent rerender sample. After focusing and settling the title, a fresh sample contained 520 elements, was complete, and had zero font, numeric-line-height or appearance mismatches, with no added or disconnected elements. The long note remained scrollable and readable at 390 × 420.

Evidence: `kanso-short-phone-text2x-initial.json`, `kanso-short-phone-text2x-rerender.json`, `kanso-short-phone-text2x-fresh.json`, the matching screenshots, and `kanso-interruption-result.json`.

### Complete native survival

I exported the workspace through the UI and imported it into a genuinely empty second fixture. I then reopened the original note ID and reexported through the UI. The full comparison excludes no keys.

- All native fields of the three authored notes are identical before and after workspace import.
- The authored parent-to-child reference retains its ID, source and target IDs, block reference, type, origin and timestamps.
- The authored notebook and its relationship to the notes survive; the all-workspace comparison includes notebook fields.
- All original supplemental export files are byte-for-byte equal. The imported workspace adds two hydrated fixture document files.
- The full workspace has 424 recorded field differences, involving export metadata/source origins and normalization of neutral fixture content. Their full before/after values are retained. None is an authored-note loss.
- I also separately imported the original native `.excalidraw` scene into a new canvas and reexported it. All 18 element IDs, authored text, geometry, source-note references, stroke points and arrow bindings remain. The 22 recorded native differences include source origin, null-to-empty bound-element arrays, text version bookkeeping and freehand `lastCommittedPoint`. Every difference remains in the report data.

The workspace round trip preceded the offline addition; the interruption test and final post-interruption export independently preserve that later addition. No original input was shortened to obtain a pass.

Primary evidence: `kanso-workspace-original.zip`, `kanso-workspace-imported.zip`, `kanso-workspace-final-after-interruption.zip`, `kanso-native-original-complete.json`, `kanso-native-imported-complete.json`, `kanso-workspace-field-comparison.json`, `kanso-original.excalidraw`, `kanso-imported.excalidraw`, `kanso-native-canvas-field-comparison.json`.

## Training Atlas

### First impression and daily work

The dark green shell, pale starting card and lime action color form a coherent visual hierarchy. A fresh account can find “start training” immediately. The phone's primary action is generous, and the secondary quick actions stay compact. I recorded the initial desktop and phone views before adding data.

I created `雨後力量 · Session 35`, retained the complete multilingual day note ending with `ATLAS-END-35`, and recorded two exercises with five sets. The selected native exercises were 槓鈴深蹲 and 槓鈴臥推. The original exercise notes were entered as the first set's note in each exercise, matching the available editing surface.

The final live record is:

| Exercise | Set | Weight kg | Repetitions | RPE |
|---|---:|---:|---:|---:|
| Squat | 1 | 73.5 | 8 | 7.5 |
| Squat | 2 | 75 | 6 | 8 |
| Squat | 3 | 77.5 | 5 | 8.5 |
| Bench press | 1 | 47.5 | 9 | 7 |
| Bench press | 2 | 50 | 7 | 8 |

The first squat set was corrected from 72.5 × 7. The original second bench set, 50 × 8, was deleted through the explicit confirmation dialog and replaced with 50 × 7. The native deleted row remains as a tombstone, rather than vanishing from the backup.

I then recorded `雨後豆腐飯 35`: one serving, 637 kcal, 31 g protein, 78 g carbohydrate and 19 g fat, with the complete original ingredient/meal note ending `MEAL-END-35`. The custom food creation, portion selection and meal saving all worked. On revisit, the meal displays those values and the complete note. The empty account's recovery view clearly states that today's recovery data has not arrived; the detailed page retains the date and exposes the missing HRV, resting heart rate and sleep context without fabricating a numeric score.

### Defects and friction

**A-1 — P2: common English exercise lookup fails for an existing exercise.** Searching `Back Squat` returned no results and suggested creating an exercise. Searching `Squat` then found 槓鈴深蹲. The ordinary intended exercise exists, but a common query sends the user toward needless custom creation. `Bench Press` worked. Evidence: `atlas-back-squat-no-results.png` and the browser log.

**A-2 — P2: “save progress” communicates a different state from the result.** After recording the initial five sets, `儲存進度` navigated back to history and produced `訓練已完成`; reopening showed `已記錄`. The values were correct, but the language makes a pause/save action sound like a completion action. Users adding another exercise or returning later should be able to predict the state transition from the label. Evidence: the raw save operation, `atlas-five-recorded-sets.png`, and `atlas-recorded-session-desktop.png`.

**A-3 — P2: the strongest Today action does not adapt to completed training.** After all five sets and the meal were saved, the phone's first screen still devoted its main pale card to `開始今天的訓練`. The recorded session was below the first viewport, under 今日紀錄, while the empty recovery metrics occupied much of the visible middle. The daily meal energy did update correctly. I would give the completed session a direct continuation/review treatment in that top area. Evidence: `atlas-populated-day-phone.png`, `atlas-populated-day.txt`, and the fresh-profile desktop screenshot.

**A-4 — P2: persistent secondary actions consume too much short-phone height at 2× text.** At 390 × 420, the meal form's enlarged header and the wrapped footer leave roughly a hundred pixels for the scrolling form. `捨棄草稿` and `取消` occupy one large row; `保存餐點` occupies another. The save button remains operable and I successfully saved with Enter at the enlarged size. Reading/editing the note becomes unnecessarily constrained. Keep the primary action easy to reach while reducing the permanent height of secondary actions. Evidence: `atlas-short-phone-meal-text2x.png` and `atlas-short-phone-meal-notes-text2x.png`.

The meal creation path asks for substantial data entry, but its stable saving behavior and explicit nutrition totals make that effort useful. I would use it daily, especially once recurring foods exist. The desktop training rows and phone recorded-set layout are notably clearer than the enlarged meal form.

### Recovery, keyboard and phone

Before pressing “save modification” on the corrected squat set, I reloaded. The edited weight, repetitions and complete set note survived; the row still identified the pending modification, and I could save it. I also reloaded the unsaved meal draft, reopened the meal dialog and recovered the food, one-serving portion, four nutrient values and complete note.

The phone session showed all five corrected sets. In the meal dialog I traversed the real focus sequence through media inputs, details and footer actions, then saved with Enter. An initial harness check used only `[role=dialog]` and misclassified the native DIALOG element; subsequent evidence corrected that classification. No background control was reached in the observed sequence. This is not counted as a product defect.

The Atlas true 2× sample contained 371 elements and was complete, with zero font, numeric-line-height or appearance mismatches and no element churn. The observation after scrolling to the note also remained complete. The visual height issue is recorded separately from the successful measurement and saving behavior.

The copied mobile profile needed reauthentication during the interruption work. Its UI kept the local meal, clearly offered reauthentication and then synchronized it. The final survival check used a genuinely new empty browser context and an explicit new sign-in, with no copied storage state.

### Complete native survival across fresh sign-in

The new profile retrieved the complete session, the five final live sets, both original set notes and the meal. I opened the day-note dialog and meal detail to inspect the full original text, rather than relying on a truncated summary.

I downloaded the native full backup before and after the fresh sign-in and parsed its native record payload without dropping fields. The product returned the same snapshot revision, 18, and explicitly reported `reused: true` and `備份已是最新`. The comparison therefore documents retention of the existing native snapshot, alongside the independent fresh-profile UI retrieval.

Both downloads contain 13 native records: two exercises, one session, two exercise blocks, six set records including the deleted bench set, one food and one nutrition record. All record IDs, all fields, native metadata and 23 checked record relationships are unchanged. Eleven original-value checks pass, including complete notes, corrected values, nutrient values, calculation totals and references. There are zero native field differences. The existing native format bookkeeping fields are retained in full; this review calculated no digests or checksums.

Primary evidence: `atlas-native-before-fresh-signin.atlas`, `atlas-native-after-fresh-signin.atlas`, `atlas-native-before-bundle-complete.json`, `atlas-native-after-bundle-complete.json`, `atlas-native-field-comparison.json`, `atlas-fresh-native-request.json`, `atlas-fresh-signin-revisit.json`, and `atlas-fresh-all-authored-records.json`.

## Evidence interpretation and adoption

The strongest shared result is that original work remained intact across realistic disruption and retrieval. Kanso adds a successful empty-workspace transfer, including connected native drawing content. Atlas adds meaningful recorded-set correction and a new authenticated profile retrieving the complete day.

My daily adoption judgments are positive because the core work is durable and the main paths are understandable. Kanso's remaining polish should prioritize camera framing and continuity between note organization and canvas work. Atlas should prioritize truthful action/state labels, a Today page that recognizes completed work, exercise retrieval aliases, and short-screen form space.

The raw browser log includes automation mistakes: duplicate or hidden locators, an attempted click through an open modal, a mobile checkbox click that was corrected with touch, and a close attempt after automatic dismissal. These were not silently removed or scored as product failures. The first native Atlas download was initially given a .zip suffix and tested with an incorrect parser; the unchanged bytes are retained and a correctly named .atlas copy is supplied. Original authoring inputs and failed measurements remain available.

The sealed evidence set and exact paths are listed in `MANIFEST.json`. Runtime closure is recorded in `PROCESS-CLOSURE.json`. The review ended at phase 1; no package review was needed to reach these judgments.
