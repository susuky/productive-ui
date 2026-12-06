# Training Atlas — sealed independent UI verdict

**86/100 · Daily adoption: Yes · World class: No**

## Decision and rubric

I would use Training Atlas to record my training and meals. Its dark olive/lime identity is coherent; the empty home has obvious first actions; the training rows and long-title meal list are readable. Exact restoration of the complete record graph strengthens trust. World-class gaps remain in long-note editing ergonomics, the breadth of navigation around a simple daily log, and clipped native date content under enlarged text.

| Dimension | Score | Basis |
|---|---:|---|
| Visual composition and brand coherence | 18/20 | Strong numerical hierarchy, restrained meal rows and consistent palette. Extensive navigation and stretched desktop spacing reduce focus. |
| First-use clarity and hierarchy | 17/20 | The empty home prioritizes first training/meal clearly. Many additional domains remain visible around the task. |
| Daily create, revise and review | 16/20 | Exercise search, six sets, totals and revisions worked. Per-set recording, note settings save and global session commit have separate scopes. Existing meal editing goes through detail then form. |
| Long content, narrow screens, enlarged text | 15/20 | Training fields reflow well at 320 and 2× text. Long notes occupy a conventional small textarea inside a larger form. At 390×480 and 2× text the two-column date/meal row clips the native date. |
| Saving, continuity, native portability | 20/20 | Offline meal continuation and empty-runtime native restore survived entire browser restart. Every record field matched except destination ownership. |
| **Total** | **86/100** | |

This verdict precedes reading productive-ui, product implementation, previous reviews or competitors. Only the permitted launchers and execution instructions were read. First impressions were separately frozen. No target score or minimum acceptance score was supplied.

## My complete task

I created a 50-minute session dated2026-12-06 with a complete675-character multilingual note. English queries found the intended localized exercises. I recorded:

- Squat40×6 at RPE7; second set revised to42.5×7 at RPE7.5.
- Bench press30×8 at RPE7 and32.5×8 at RPE8.
- Row25×10 at RPE7 and27.5×10 at RPE8.

The middle note sentence changed to the actual revised squat result. Native Undo returned the exact original; the revision was reapplied, saved and reopened. All six sets finished recorded.

Three long-name meals were entered with complete multilingual notes of388,397 and379 characters before later edits. Final values:

| Meal | kcal | Protein g | Carbohydrate g | Fat g |
|---|---:|---:|---:|---:|
| Breakfast |510|26|68|16|
| Lunch |665|34|84|22|
| Dinner |720|42|86|23|
| Day |1,895|102|238|61|

I changed the lunch middle text and nutrition totals, reopened it, then completed further middle edits and saves under enlarged text. Offline browser reload of nutrition worked through the cached route. I appended the full breakfast offline note, saved locally and returned online.

## Concrete deductions and images

1. **Broad navigation**: the desktop rail exposes training, health, nutrition, journal, plans, supplements, analysis, technique, custom reports, coach and favorites. The home’s first actions are clear; this suite-level breadth adds scanning effort. Images: atlas-02-empty-home.png, atlas-14-three-meals.png.
2. **Multiple commit scopes**: record a set, open 當日筆記與訓練設定, revise the note, save settings, then use 儲存訓練. The sequence worked and required learning the scopes. Evidence: atlas-34-import-session-reopened.png; atlas-note-middle-undo-complete.json.
3. **Compressed long-note context**: open session notes or an existing meal’s 修改餐點. The complete multi-paragraph note is a textarea within a larger form. At2× text, reaching and working through it requires repeated scrolling. Images: atlas-11-training-edited.png, atlas-25-short-text2x-stable.png, atlas-26-short-text2x-mid-edit.png, atlas-28-desktop-text2x.png.
4. **Clipped native date**: at390×480, open 修改餐點 and double computed text while preserving native appearance. 日期 stays beside 餐次 and the date is visibly cut off. Saving remains reachable. Image: atlas-25-short-text2x-stable.png.
5. **Responsive training is a strength**: at320 and390×480 with2× text, weights, reps and RPE reflow into usable rows. Images: atlas-38-training-narrow-text2x.png and atlas-39-training-short-text2x.png. No overflow deduction was applied to those fields.

## Verified text enlargement

All body descendants had computed font size and numeric line height doubled using a temporary stylesheet. The HTML root remained16px/25.6px. Native appearance was unchanged. Every measured Atlas line height was numeric.

Stable captures: short meal editor628 elements, narrow meal list280, desktop editor633, enlarged training874 each. All measured ratios matched exactly. Before the stable short meal save, the recorded unscaled-descendant count was zero. The initial asynchronous capture and corrected stable form capture are both retained. See the corresponding *-measure.json files and text-enlargement-complete-measurement-summary.json.

## Native round trip and relationships

Native source UI export:
atlas-native-source-training-atlas-6c9bad90-bb62-4d34-80e5-125fa210af82.atlas

Native restore destination: an entirely empty independent runtime/profile and a different local account. The preview showed16 records and0 attachments; the UI reported completed restore. Both complete Chrome processes were closed and relaunched. Session, six sets and all three complete meal notes were reopened/read in source and imported environments. All expected complete notes matched.

Native imported UI re-export:
atlas-native-import-reopened.atlas

Both bundles’ complete record payloads were compared recursively:3 exercises,1 session,3 blocks,6 sets,3 nutrition records. All24 session/block/exercise references resolve. All IDs, data fields, notes, numeric values, dates/timezones/statuses, revision metadata and timestamps matched. Exactly16 record differences were expected userId remapping to the destination account. Bundle/header wrapper values differ for owner, backup identifier/time/revision and native packaging metadata; the full exact list is retained.

Evidence: atlas-native-source-records.json; atlas-native-import-reopened-records.json; atlas-native-roundtrip-full-field-diff.json; atlas-native-record-relations.json; atlas-session-complete-ui-after-browser-restart.json; atlas-meals-complete-ui-after-browser-restart.json; atlas-expected-final-complete.json.

## Evidence and environment

Chrome159 and supplied Python. Own source port22461 and empty import port22462. Both used the allowed frozen launcher with --empty and .artifacts/release-integration-49/atlas/dist-review61. The launcher provides local login and frozen server runtime plus the selected frontend distribution; coach execution is disabled. Access codes were entered into the login UI without printing.

commands.jsonl/results.jsonl retain failed locators, premature asynchronous screenshots and corrections. Guessed heading/textbox names were corrected from the actual accessible UI. No formal service, product code or skill was modified.

Sealed at: 2026-12-06T10:19:22.339Z
