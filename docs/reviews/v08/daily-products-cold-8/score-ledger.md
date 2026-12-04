# Daily products cold review 8 — score ledger

**Review date:** 2026-12-04  
**Reviewer:** one independent cold agent, `/root/daily_products_cold_8`  
**Verdicts:** Training Atlas — daily willingness **yes**, world-class across the operated scope **not yet**. Kanso — daily willingness **yes**, world-class across the operated scope **not yet**.

| Product | Visual criteria / 50 | Interaction and behavior / 50 | Total / 100 |
|---|---:|---:|---:|
| Training Atlas | 38 | 44 | **82** |
| Kanso | 38 | 40 | **78** |

The strongest shared quality is continuity: the products preserve useful work across navigation and reload. Atlas needs a clearer, more compact metric-detail composition. Kanso needs to carry its editorial finish into related-note evidence and drawing controls.

## Review order and frozen evidence

The task, entry URLs and synthetic fixture recipes were supplied. I operated Atlas first and froze its first verdict before opening Kanso or its fixture recipe. I then operated Kanso and saved its first verdict before reading the rubric or the external references.

- [first-verdict.md](first-verdict.md) contains the original Atlas judgment and the subsequently appended Kanso judgment.
- [kanso-first-verdict.md](kanso-first-verdict.md) preserves the Kanso section separately.
- [kanso-observations-frozen.md](kanso-observations-frozen.md) records the raw-object and drawing-panel defects before any repair.
- [reference-calibration.md](reference-calibration.md) records the official comparison images and their limited, visual use.
- The scores below were assigned after those records. The original judgments were not rewritten.

This was an agent review through fresh Playwright browser contexts and normal product controls. Screenshots were inspected with `view_image`. It was not a human preference study. No whole-skill adoption judgment is included.

## Exact reviewed artifacts and data

| Product | Entry and artifact | Data and session |
|---|---|---|
| Atlas | `http://127.0.0.1:3015`; loaded main assets `/assets/index-D9n6V3BK.js` and `/assets/index-BZbRL8tg.css`; full observed list in [atlas-assets.json](atlas-assets.json) | New synthetic account created by the supplied iteration-2 fixture, 1,311 fixture records. Browser clock fixed to `2026-12-04T12:00:00Z`, Asia/Taipei. Ordinary sign-in used the fresh name and existing development secret. No credential is included in this record. |
| Kanso | `http://127.0.0.1:4386/?view=home`; frozen `/tmp/kanso-v08/dist-iteration10`; main assets `/assets/index-B2parZ2d.js` and `/assets/index-ClYs8_He.css`; [kanso-assets.json](kanso-assets.json) | New private workspace from the supplied iteration-10 fixture: 14 notes, four notebooks, a 45-section research note, related notes, reading-list database and an empty canvas. Separate context, no builder session. |

Viewports: **1440 × 900**, **390 × 640**, **320 × 568**, plus **390 × 360** with an active workout input or focused editor. The short-height check used Chromium viewport reduction; an actual phone software keyboard was not opened. Synthetic prose repeats deliberately, so its research merit did not affect the scores.

### Later asset boundary

After both verdicts were frozen, I considered an additional Atlas keyboard/save-feedback check. A new context stopped at the login page because port 3015 now loaded `index-FK5VV3cQ.js`. That context was closed. No interaction or score from that later asset is included. Atlas's assessment remains attached to `index-D9n6V3BK.js` and the saved original evidence.

## Completion and state evidence

| Ordinary task | Observed outcome | Evidence |
|---|---|---|
| Atlas: see today's plan and last night's recovery | Active upper-body session, recovery 74, sleep 7h 20m, HRV 67.6 ms and resting heart rate 53.3 bpm were identifiable. The primary workout and recovery/sleep remain visible on the narrow initial view. | [Desktop overview](atlas-02-overview-ready-1440.png), [320 overview](atlas-11-overview-320-stable.png) |
| Atlas: continue, enter weight/reps/RPE, return and reload | Bench set 3 saved as 67.5 kg × 7, RPE 8; progress changed from 2/12 to 3/12. Returning through Today, reloading and reopening retained it. | [Workout](atlas-04-workout-ready-1440.png), [recorded set](atlas-05-set-recorded-1440.png), [atlas-outcomes.json](atlas-outcomes.json) |
| Atlas: inspect selected day and custom range | Selected 2026-12-03, 71.3 ms; applied 2026-11-20 through 2026-12-03. Source sleep and return preserved the selected date/range, including reload. | [Custom range](atlas-15-custom-applied-1440.png), [source night](atlas-16-source-night-1440.png), [returned range](atlas-17-custom-return-390.png) |
| Atlas: adapt the overview | Removed VO₂ max, selected grip strength, moved sleep before recovery and completed editing. Reload retained the chosen overview arrangement. | [Metric selection](atlas-19-select-metrics-390.png), [movement controls](atlas-20-layout-controls-390.png), [reloaded overview](atlas-22-customized-reload-1440.png) |
| Kanso: read, jump and edit a long note | Used Chapters to reach observation 35 and added the recorded review paragraph. Save and reload retained the text. | [Section jump](kanso-04-section35-1440.png), [confirmed edit](kanso-06-section35-edit-confirmed.png), [kanso-outcomes.json](kanso-outcomes.json) |
| Kanso: find related material, follow a source, return | Search opened the coastal sampling note. Returning restored section 35 at y = 110.65625 px; reload and the linked-source round trip preserved the same position. | [Search](kanso-08-related-search.png), [returned section](kanso-10-return-section35.png), [source return](kanso-15-source-return.png) |
| Kanso: notebook/tag navigation | Opened 系統設計 with three notes, then 研究筆記 with six results. | [Notebook](kanso-25-notebook-390.png), [tag results](kanso-27-tag-results-390.png) |
| Kanso: connect material and resume | Inserted two source notes, moved one, drew an arrow, opened a source and returned. Desktop reload and the 320 px source-return/reload retained the canvas. | [Connected cards](kanso-33-connected-cards-1440.png), [reloaded canvas](kanso-34-canvas-reloaded-1440.png), [mobile resume](kanso-41-canvas-resumed-320.png) |

The operated success paths produced the intended saved results. The narrow workout and note editor remained usable without horizontal overflow. Kanso's drawing-properties clipping is an observed failure of control presentation, and the related-evidence excerpt is an observed data-rendering failure. They remain visible beside the successful task outcomes.

Keyboard evidence includes typed workout values and note text. A post-freeze Kanso check also used Control+K, typed 海岸, and Enter to open `v10-cache`; Escape closed the palette. When opened from the focused editor, Escape restored focus to the `筆記內容` editable element. See [post-freeze-keyboard.json](post-freeze-keyboard.json) and [keyboard result](kanso-42-keyboard-search-390.png). This added evidence does not alter the first verdict.

No console page errors were captured in the operated sessions. Offline writes, injected server failures, assistive-technology use and text-enlargement behavior were not exercised. No repository build command was rerun by this reviewer. Frontend credit below comes from the loaded artifact's demonstrated values, saving and difficult return/persistence states.

## Training Atlas — 82 / 100

Scores are 0–5; their sum is 41. The first five criteria sum to 19 and the last five to 22.

| Criterion | Score | Finding, consequence and correction |
|---|---:|---|
| First impression | **4** | The pale workout panel gives the dark overview a clear dominant object and a direct Continue action. At 320 px, three icon-only header actions still ask for interpretation and compete with the simple Today heading. Keep the compact header, but make the least frequent device/coach action subordinate to the core daily view. Evidence: overview 02 and 11. |
| Composition | **3** | At 390 × 640, the custom-range screen spends its initial view on header, date, value, time, presets, two inputs and Apply; the graph begins below the fixed bottom navigation. That delays the result the user just requested. Collapse the applied custom form into a compact range control and bring the graph immediately after the selected value. Evidence: [17](atlas-17-custom-return-390.png). |
| Typography | **4** | Workout and metric values have clear roles and survive the narrow set-entry state. At 320 px, 夜間 HRV wraps into two lines beside the header actions. Reserve a stable title width and move secondary actions into the existing overflow before compressing the title. Evidence: [12](atlas-12-night-320.png), [08](atlas-08-workout-320.png). |
| Assets and character | **4** | The forest palette, pale workout block, warm recovery value and lavender sleep strip form a coherent identity. In the HRV detail, the blue raw trace, dashed baseline and several white/green horizontal summaries overlap semantically; repeated 66 and +1% labels require inference. Give each series an explicit compact key and subordinate the reference/aggregate lines to the primary trace. Evidence: [13](atlas-13-night-1440.png). |
| Finish across states | **4** | The active set, collapsed completed sets, source-night view and customized overview remain visually deliberate. The narrow metric header and the fully expanded applied-range form lose that precision. Carry the same compact hierarchy into those two states. Evidence: 08, 09, 12, 17 and 22. |
| Discovery and completion | **4** | Continue, set entry, previous date and source sleep were discoverable. Overview adaptation required a longer mobile metric catalog and discovering that a drag-shaped handle opens movement commands. Keep the catalog searchable/grouped and give the handle an unambiguous movement affordance within the same row. Evidence: [19](atlas-19-select-metrics-390.png), [20](atlas-20-layout-controls-390.png). |
| Continuity and control | **5** | The difficult state was preserved: edited set values and progress survived Today → reload → Continue; selected date and custom range survived source sleep → Return → reload; personalized metric order survived reload. The outcome record and screenshots show the retained results. |
| Responsive and accessible interaction | **4** | Set fields fit at 320 px, the short active-input view kept the row visible, and the bottom navigation yielded space while input was active. The 320 px title wrap and 390 px range form still consume excessive working height. Compact those existing controls before reducing data type size. Evidence: [09](atlas-09-short-focused-input.png), 12 and 17. |
| Frontend behavior | **5** | The submitted 67.5/7/8 values, 3/12 progress, selected 71.3 ms day and saved overview changes matched the rendered state after separate return and reload actions. The custom date query survived the source-night route. These are demonstrated multi-step durable results on the exact reviewed asset. Evidence: [atlas-outcomes.json](atlas-outcomes.json). |
| Fit to the brief | **4** | Daily training and recovery tasks completed, and the overview can follow the user's priorities. Interpreting the HRV detail still costs effort because the chart does not make the role of its summaries explicit. Clarify those encodings and preserve graph visibility when applying a custom range. Evidence: 13 and 17. |

**Daily decision:** I would return to Atlas for the demonstrated routine. Its initial overview turns a broad fitness dataset into a useful next action. I would not call the complete operated experience world-class while the metric detail asks the user to infer chart semantics and scroll past its applied controls to see the graph.

### Exact Atlas defect reproduction

From Today, open 夜間 HRV. The inspected default route was:

`/#/body/night?metric=hrv&date=2026-12-04`

At 1440 × 900, inspect the raw trace, baseline and colored horizontal summaries: [atlas-13-night-1440.png](atlas-13-night-1440.png). At 320 × 568, inspect the wrapped 夜間 / HRV heading: [atlas-12-night-320.png](atlas-12-night-320.png).

Select the previous day, choose 自訂, enter 2026-11-20 and 2026-12-03, then 套用. Open 查看這晚睡眠 and use its return control. The preserved route was:

`/#/body/night?date=2026-12-03&days=custom&from=2026-11-20&to=2026-12-03&metric=hrv`

At 390 × 640, the applied controls occupy the initial frame: [atlas-17-custom-return-390.png](atlas-17-custom-return-390.png).

## Kanso — 78 / 100

Scores are 0–5; their sum is 39. The first five criteria sum to 19 and the last five to 20.

| Criterion | Score | Finding, consequence and correction |
|---|---:|---|
| First impression | **4** | The editorial featured note and compact list make saved knowledge feel approachable on desktop and phone. At 320 px, 探索關聯 is the featured card's explicit action while opening the reading surface relies on recognizing the title as interactive. Give that title a clearer interactive treatment without adding another explanatory row. Evidence: [01](kanso-01-home-1440.png), [22](kanso-22-home-320.png). |
| Composition | **4** | The desktop reading measure and phone paragraph width support sustained work; filters share useful rows on the home view. At the desktop note top, the blank progress property occupies a substantial separate strip before tags and the toolbar. Collapse an empty property into the existing metadata row so the note begins sooner. Evidence: [02](kanso-02-note-1440.png). |
| Typography | **4** | Display, body and chapter hierarchy remain readable through the 45-section note, including 320 px. The related-evidence panel compresses database headings and values into a small continuous excerpt, making comparison harder. Render semantic fields with short, readable breaks while retaining the panel's compact width. Evidence: [13](kanso-13-related-evidence.png), [18](kanso-18-section35-320.png). |
| Assets and character | **4** | Restrained green, editorial title treatment and quiet iconography give the notes a coherent identity. Drawing mode introduces purple selection geometry and a dense properties palette that feels less integrated with the surrounding green workspace. Align the selection/control accents and spacing with the app's existing tokens while preserving contrast. Evidence: [32](kanso-32-drawing-tools.png). |
| Finish across states | **3** | The reading and navigation states are finished; two active states visibly break that level: literal [object Object] in related evidence, and clipped drawing properties at the left workspace edge. Render typed database content and contain the properties panel inside the canvas viewport. Evidence: [13](kanso-13-related-evidence.png), [32](kanso-32-drawing-tools.png). |
| Discovery and completion | **4** | Chapters, command search, notebook/tag navigation and Insert note lead to successful results. 雙向連結 is buried in a long More actions menu and requires deliberate scanning. Place this research action closer to the existing chapter/source controls or group the menu by task, without another full-width row. Evidence: [11](kanso-11-note-menu.png), [12](kanso-12-links-panel.png). |
| Continuity and control | **5** | The long-note edit persisted, and section 35 returned at the same y position after related-note search, reload and a linked-source visit. Two canvas cards, their move and an arrow persisted through desktop reload and mobile source-return/reload. This is exceptional continuity in the actually operated difficult states. Evidence: [kanso-outcomes.json](kanso-outcomes.json). |
| Responsive and accessible interaction | **4** | The mobile outline closes after a jump, the short focused editor remains readable, and Control+K/Enter/Escape work with editor focus restored. A fitted mobile canvas makes card text tiny, but the source action opens readable content and returns correctly. The desktop drawing-properties clipping still limits controls; anchor that panel to the available canvas bounds. Evidence: 17, 19, 38–43 and 32. |
| Frontend behavior | **3** | Saves, reading-position restoration and canvas persistence worked. Related evidence converts structured reading-list values to literal [object Object], so the displayed evidence is not a faithful human-readable representation of the source. Add a typed excerpt renderer for those fields and verify the exact reading-list path. Evidence: [13](kanso-13-related-evidence.png). |
| Fit to the brief | **4** | The research loop is complete: read, edit, jump, find, follow a source, organize, connect and resume. The raw evidence excerpt weakens the user's ability to judge a suggested relation, and the drawing panel interrupts refinement of a connection. Repair those specific states while preserving the proven return positions and source actions. |

**Daily decision:** I would choose Kanso for the demonstrated long-note workflow. The preserved reading position is more valuable in repeated use than another decorative surface. The raw evidence excerpt and partially inaccessible drawing controls prevent a world-class judgment for the complete operated scope.

### Exact Kanso defect reproduction

At 1440 × 900, open **潮汐觀測：把訊號放回脈絡** (`?note=v10-attention`), open the top **更多操作** menu, choose **雙向連結**, expand **可能相關**, and choose **閱讀清單 → 查看依據**. The database excerpt contains two literal `[object Object]` strings. Screenshot: [kanso-13-related-evidence.png](kanso-13-related-evidence.png).

At 1440 × 900 with the application sidebar open, open **潮汐研究地圖** (`?note=v10-canvas`). Use **插入筆記** to insert **潮汐觀測：把訊號放回脈絡** and **海岸資料的取樣策略**. With the second card selected, activate **繪圖**. The properties panel extends behind the sidebar boundary; labels, color choices and styles are cut off. Screenshot: [kanso-32-drawing-tools.png](kanso-32-drawing-tools.png). The full action path was frozen separately before repair.

## Failed probes and exclusions

The first-verdict files retain the failed attempts in context. They include the initial absolute-cwd rejection, the initial Playwright import failure, locator mismatches, a premature caret placement that did not edit the note, and a radio input whose visible SVG label intercepted an automated click. The corrected actions completed in the same private sessions. These are not counted as product defects.

Premature Atlas transition screenshots 01, 03 and 10, and Kanso's unsuccessful edit screenshot 05, are retained but excluded from visual scoring. The confirmed edit is Kanso screenshot 06. The first metric-uncheck assertion observed the prior state before the asynchronous update; the later state and reload confirmed the actual change.

The post-freeze keyboard probe's exact-heading lookup returned zero because the note title is an editable textarea. The URL and inspected screenshot 42 confirmed that Enter had opened the intended coastal sampling note. No failed navigation is inferred from that locator mismatch.

No product code, existing real account, or production data was edited by this reviewer. Review artifacts and private fixture/session data were the only writes.
