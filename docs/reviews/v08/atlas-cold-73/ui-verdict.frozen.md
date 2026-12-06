# Atlas cold review 73 — frozen UI verdict

**84/100. I would use it daily. I would not call this frozen interface world-class.**

This judgment was completed before reading product source, the installable skill, README, prior reviews, ratings or repair history. The exact input was `.artifacts/atlas-evolution-67/dist-integrated-actual`, frozen by the parent review task. The two independent empty runtimes were ports 22873 and 22874. Both used their own synthetic development credentials and separate persistent browser profiles.

## Scores

| Category | Score / 20 | Evidence and judgment |
| --- | ---: | --- |
| First impression | 18 | Clear dark palette, restrained accents, legible populated desktop views, direct empty-state entry points for a workout, import or meal. The experience feels coherent and purposeful. |
| Information hierarchy and intuitive next action | 16 | The empty start is easy to understand; row and note actions are close to their content. The populated overview gives empty wearable metrics considerable prominence, and the full bilingual training title pushes meaningful next actions below the first viewport at 320px with doubled text. |
| Daily efficiency | 17 | Direct set editing, one-click session notes and focused meal-note editing support everyday work. Numbers have a draft-then-save model; the whole-session save is far below the short-phone view, and saving returns to history. Row-level saving provides a closer route. |
| Long text, narrow screens and doubled text | 14 | The dedicated editors are excellent: long complete strings remain editable and save controls remain usable at 390x480 with real 32px text. Fixed-width brand and numeric/date controls still break at 2x; the overview title expands excessively. |
| Offline continuity and portability | 19 | Initial import, edits, full browser restart, pre-navigation offline restart, offline editing, a second offline restart and a second empty runtime all worked. Note-only saves also regenerate four nested nutrition-version fields, explicitly recorded below. |
| **Total** | **84** | **Strong daily tool, with concrete remaining UI weaknesses.** |

## Observed strengths

The main native work is dependable. The original archive was restored through the visible backup controls. A UI-generated export retained 16 records, 24 relationships and every original native data field. Both the session and lunch editors supported true middle replacements, native keyboard Undo and Redo, and exact preservation of the full before/after strings. The note save buttons completed the operation and closed the dialogs.

Closing the entire persistent-browser context disconnected the previous browser; a new browser reopened the same profile. The complete session and meal notes remained. An additional browser launch enabled offline mode while the only page was `about:blank`, before the first navigation. Navigation loaded successfully with `navigator.onLine=false` and actual network failures for session/config requests. A breakfast middle edit saved offline and remained after another complete offline browser restart.

The second empty runtime used another browser profile and synthetic account. Its visible import restored the final native archive. All four notes were opened and compared as whole strings, including their final paragraphs. The six weight/reps/RPE tuples were `(40,6,7)`, `(45,6,7.5)`, `(30,8,7)`, `(32.5,8,8)`, `(25,10,7)` and `(27.5,10,8)`. Its native re-export preserved every record data field and all relationships.

The short-screen note editors deserve credit. At 390x480 and true 2x text, the session textarea is 297px high and the meal textarea is 230px high. The tested note text stayed 32px before and after keyboard input and Undo. The meal save control was 28px text, fully visible at y=407.8125–465px, and clicked without force. Both editor flows completed.

## Remaining observed friction

1. **Desktop text overlaps at 2x.** The sidebar is 200px wide. The brand text reaches x=278 and intersects the Today heading by 46 x 43.1875px. This is visible in `38-desktop-2x-top-overlap-viewport.png` and measured in `desktop-brand-heading-overlap.json`.
2. **Enlarged numeric controls crop useful data.** At 320px, RPE `7.5` uses 32px text in a 49.328px-wide select. Its value is visibly clipped. The 390px enlarged nutrition date similarly crops its displayed year. See `37-phone-2x-rpe-viewport.png` and `matrix-390x844-2x-nutrition-viewport.png`.
3. **The overview lets a long title consume the first screen.** In `matrix-320x780-2x-home-viewport.png`, the full bilingual session title occupies the main card before weights or the View training action appear. The session editor already has a compact title treatment, so the overview feels less efficient than the editing screen.
4. **The populated overview still emphasizes absent wearable data.** Empty recovery, sleep, HRV, resting-heart-rate and trend areas compete with the records that do exist. This is a hierarchy judgment grounded in `matrix-1440x960-1x-home-viewport.png`.
5. **Whole-session saving costs scrolling on short phones.** In the tested 390x480 flow, Save changes was at y=1437px. A normal locator click scrolled to it and succeeded, then returned to history. The compact row-level Save control is nearby, so this is repeated interaction cost rather than a blocked task.

## Exact native comparison

Each comparison recursively covered **2,785 native leaf fields**. The full per-record reports preserve every changed path and value; no field was silently removed to obtain a pass.

| Boundary | Records | Relationships | Content result | Explicit metadata differences |
| --- | ---: | ---: | --- | --- |
| Original archive -> first UI import/re-export | 16 -> 16 | 24 -> 24 | 0 substantive differences | Header ownerId and 16 userIds change to the source account. |
| Original plus intended edits -> final source export | 16 -> 16 | 24 -> 24 | All intended notes and set values match; 4 additional nested version changes | 16 userIds plus revision/updatedAt for the four edited records. createdAt remains unchanged. |
| Final source export -> second empty runtime import/re-export | 16 -> 16 | 24 -> 24 | 0 substantive differences | Header ownerId and 16 userIds change to the transfer account. All record timestamps and revisions are preserved. |

The original owner is `36924454-f7ca-4f13-975f-b16c71f4b694`; the source account is `81f79895-c6ef-4d2c-b51a-a1018fbd49c9`; the transfer account is `ae4aecca-91b4-4a0f-8190-e8c963819d0d`.

The four additional native changes are breakfast and lunch `data.calculation.input.items[0].food.version` and `.food.source.version`. Breakfast changes from `f0853b24-676f-4037-91d7-7dd300faf0de` to `cee86dc7-82fd-4ba7-be25-de0a3d333113`; lunch changes from `6b49bec2-da58-4076-b9e1-b1bf3b001687` to `1edb124a-9777-41ce-a891-e5674b51e7dc`. The note-only save flow regenerated these version values. Nutrient amounts, measurement IDs, contribution data and references remain equal. The final transfer preserves the regenerated values exactly.

The session revision changes 4 -> 6, the edited set 2 -> 5, breakfast 3 -> 4 and lunch 4 -> 7. The last updatedAt values are explicitly retained in `compare-source-final.json`. Repeated save and revert actions account for the additional revisions.

## Test interpretation

The first numerical edit survived reopening as a draft. I then used the visible Save changes action, observed `整次訓練已儲存`, saw the overview update to 45 kg x 6, and verified the final export. The durable draft is not described as an already completed record save. A later mobile test initially expected the editor to remain open after Save changes; the UI instead correctly returned to history. The action journal retains that test timeout and the subsequent reopening and restoration to 45kg.

The 40-state matrix found no document-width overflow, while rendered inspection revealed local text collisions and clipped controls. The verdict uses the rendered evidence. The short-phone action was repeated after waiting for the actual editor to mount and measuring 32px throughout; `short-2x-real-action.json` is the verified typography/action result.

## Method and artifacts

The matrix covers home, session, session note, nutrition and meal note at four exact viewports, at normal and doubled text sizes. Every state starts with a fresh reload. Direct text-bearing elements and native text controls use twice their original computed font size; HTML/root zoom remain 1 and ancestors are not repeatedly enlarged. Screenshots include the complete page and the current viewport. No layout CSS patches, forced clicks, product-source reads or writes to the daily service were used.

The replayable browser driver is `browser-driver.cjs`; the action journal is `evidence/v08/atlas-cold-73/actions.jsonl`; the layout script is `layout-matrix.js`; and full archive comparisons use `compare-native.py`. All evidence timestamps are in the corresponding JSON files. Stage 2 conclusions will be written separately.

Frozen at: 2026-12-06T12:03:20.508267+00:00
