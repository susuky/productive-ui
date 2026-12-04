# Cold product review 1 — first verdict

**Date:** 2026-12-04  
**Reviewer:** independent agent, new context; no builder notes, earlier reviews, scores, diagnoses, or product source read before this report.  
**Artifact:** running Training Atlas at `http://127.0.0.1:3015/#/overview`; Kanso at `http://127.0.0.1:4330/?view=home`.  
**Setup:** supplied synthetic Atlas storage state; browser clock initialized to 2026-12-04T12:00:00Z, zh-TW, Asia/Taipei. Kanso used the isolated service on 4330. Chrome through Playwright.  
**Viewports:** 1440×960, 390×640, 320×568; an additional 390×360 viewport exercised reduced editing space. The last viewport approximates available space with a keyboard; it is not a physical keyboard test.

## Verdict

Training Atlas has a distinctive, useful today screen, but the working screens spend too much phone height on secondary controls. **68/100.** Local set editing, completion, reload, date selection and return worked. The supplied session could not synchronize changes: the server returned **403 DEVICE_MISMATCH**. The interface offered the same retry action without explaining how to resolve that condition.

Kanso is a capable daily writing workspace with particularly good search return and draft recovery. **74/100.** The main writing task succeeded, including a 45-section document, tagging, reload, interrupted connectivity, and returning to the same query. Its strongest remaining problems are the unrelated navigation column retained beside opened results, excessive metadata height on phones, and a global graph whose arrangement does not explain its links.

**Daily-use preference, as complete experiences:** I would currently choose the inspected Bevel experience for daily health/sleep review and Obsidian for a research-writing workspace. Atlas's ongoing strength-workout card is the strongest specific reason to choose Atlas instead when set entry is the main job. Kanso's preserved search and automatic recovery make it credible for daily writing, but its spatial organization and small-screen reading still need refinement before I would switch my primary research workspace. These preference judgments use the actual product tasks below and the inspected official product visuals; no matched alternative-product task run was performed.

## Calibration actually inspected

- Official Bevel sleep and recovery screenshots supplied at `.artifacts/v08/references/bevel-sleep.jpg` and `bevel-recovery.jpg`, source [Bevel](https://www.bevel.health/).
- Official Gentler Streak screen at `.artifacts/v08/references/gentler-streak.jpg`, source [Gentler Streak](https://gentlerstories.com/gentlerstreak).
- Official Obsidian rendered editor/graph presentation at [obsidian.md](https://obsidian.md/), captured as [reference-obsidian-editor.png](reference-obsidian-editor.png).
- Official Obsidian Canvas screenshot from [the Canvas product page](https://obsidian.md/canvas), direct source [obsidian-canvas-cookies.png](https://obsidian.md/images/canvas/obsidian-canvas-cookies.png), inspected as [reference-obsidian-canvas.png](reference-obsidian-canvas.png).

Bevel gives the sleep diagram a central early position and combines stage quantities with clear color relationships. Atlas has similarly coherent stage colors and more directly aligned per-stage quantities on desktop, but its phone frame postpones the chart. Gentler's illustrated activity narrative gives immediate emotional meaning; Atlas instead earns its character through an actionable workout object and restrained olive/lavender data styling.

The Obsidian editor presentation keeps a document and its related graph visible with restrained chrome. Its Canvas reference uses spatial groups, source content, imagery, and connecting lines to make a research argument. Kanso has comparable breadth of visible tools, but its inspected graph starts from a regular grid of notes and crossing connections, and its inserted canvas note is a small title/excerpt object amid drawing controls.

## Training Atlas: first impression and after use

**First impression:** The pale ongoing-workout card against the near-black olive surface immediately says what I should do. The workout title, three exercise summaries, 3/12 progress, and full-width continue button form a strong hierarchy. Recovery, sleep, HRV, and resting heart rate are grouped coherently. At 390 px, the continue action is still in the first frame. At 320 px, the brand/status/header stack takes much more space, and the workout fills the remaining frame.

**After use:** The row inputs are readable and usable at 320 px, the edited completed set survives reload, and the today progress becomes 4/12. Sleep stages have explicit labels, durations, percentages, and selectable emphasis. The app loses momentum when moving from this clear overview into training and sleep detail: utility controls and empty contextual information occupy the first part of the phone screen, leaving the actual job lower down.

### Actions and observed results

| Task | Actual action | Observed result and evidence |
|---|---|---|
| Resume today's training | Today → 繼續訓練 | Opened 上肢力量 · A, dated 2026-12-04; the destination labels the session 草稿. [Desktop](atlas-04-training-desktop.png), [phone](atlas-05-training-phone.png). |
| Change and finish a pending set | First exercise, set 4: 65 kg × 8 → **70 kg × 6**, RPE **8**; clicked the set-number control labeled 記錄第 4 組 | The row became completed. [320 px completed row](atlas-08-set-complete-narrow.png). |
| Reload and return | Reloaded the session, read all three changed values, returned through 今日 | Values remained 70 / 6 / 8; completed set count persisted; today showed **4/12**. [Return](atlas-10-return-today-narrow.png). |
| Synchronization | Allowed normal autosync, then pressed the visible failure status twice | Each retry returned `/v1/sync/push`, HTTP 403, `{"error":"DEVICE_MISMATCH","message":"裝置不符"}`. Local changes remained. [Visible status](atlas-09-sync-failure.png), [network observations](observed-results.json). |
| Understand a night | Today sleep → sleep history; selected REM | Chart distinguishes 清醒 / REM / 淺眠 / 深眠; REM selected emphasis is visible. December 4 reads 7:20 actual sleep, 23:00–07:00, 0:40 awake, 92% efficiency; stage totals 0:40 / 2:00 / 4:00 / 1:20. [Desktop](atlas-11-sleep-desktop.png), [phone](atlas-12-sleep-phone.png), [selected phase](atlas-14-sleep-narrow.png). |
| Select sleep date and detail | Expanded December 2 → 查看紀錄 → 取消 | Record fields were **December 1 23:00 → December 2 07:00**. Cancel returned to the expanded history. [Settled record modal](atlas-17-sleep-record-stable.png), [return](atlas-18-sleep-detail-return.png). |
| Understand daily steps | Today steps → Health → 步數紀錄; selected December 2 bar | Today's heading stayed 9,273; selected chart caption showed **12/02, 8,872**. The table supplied exact daily values. [Selection](atlas-22-steps-selected-dec02.png). |
| Reach selected-day context and return | Used visible date input to December 2 → 活動 → 返回健康 | Activity route carried `date=2026-12-02`; return kept the date input at December 2. [Date health](atlas-23-health-dec02.png), [activity](atlas-24-activity-dec02.png). The chart/table themselves did not navigate there. |
| Custom layout | 編輯總覽 → recovery width ¼ to ⅓ → 完成 → reload | An immediate reload first reopened the control at **¼ (value 3)**. Repeating with a one-second pause after 完成 retained **⅓** on reload. [Reloaded ⅓](atlas-27-layout-after-reload.png). Original ¼ was restored through the same controls. [Narrow editor](atlas-26-custom-layout-narrow.png). |

A Playwright locator click on a step bar was intercepted by the chart cursor line. A normal pointer click at the visible bar location successfully selected the day. This is recorded as an automation-target issue, not a failed human pointer action.

### Highest-impact Atlas repairs

**A1 — Phone training should start at the working set.**  
At 390×640, the first editable set begins around y=493. The header, context links, a full-width recovery disclosure, and a separate delete/calendar/more row occupy the upper area; pending set 4 requires scrolling. The set-number/check combination also does not plainly announce “finish this set” visually. Keep the title, progress and next-set action together; move deletion/date utilities into the existing menu and show recovery as a compact inline link. Make the pending set's completion action visually explicit. Evidence: [atlas-05-training-phone.png](atlas-05-training-phone.png), [atlas-08-set-complete-narrow.png](atlas-08-set-complete-narrow.png).

**A2 — Give the sleep chart the first phone frame.**  
At 390×640, the chart only starts around y=525; the lower stages sit under the bottom navigation until scrolling. Two back affordances, a separate period row, vertically stacked time details and “尚無睡眠心率紀錄” precede it. Combine sleep duration, efficiency and time interval into a compact summary; put unavailable secondary metrics after the chart; consolidate the duplicated navigation. The actual phase diagram and right-aligned values are good and should stay. Evidence: [atlas-12-sleep-phone.png](atlas-12-sleep-phone.png), [atlas-14-sleep-narrow.png](atlas-14-sleep-narrow.png).

**A3 — Resolve the supplied device failure and make its recovery actionable.**  
The session can read data and preserve local edits, but sync returns DEVICE_MISMATCH. The visible status says “需要處理”; clicking it merely retries the rejected request. Provide the appropriate device reconnection action for this observed server condition. Separately, the reviewer fixture needs a valid device/session pairing before cloud durability can pass. The source of the observed failure is the server response; its effect is an unaccepted cloud-save gate, not loss of the tested local values.

**A4 — Finish custom layout only after its existing persistence has completed.**  
The immediate-reload path lost the width change; the delayed retry retained it. Flush the preference write on 完成 or keep truthful pending feedback until completion. This is a small, reproducible continuity problem. No new persistence architecture is implied.

**A5 — Connect selected chart dates to the date's context.**  
Selecting December 2 changed a small caption while the dominant number and page date remained December 4. No direct detail entry appeared; the table row also kept the page on December 4. Add a concise action attached to the selected date, or make selecting a date update the existing date context. Give that operation a keyboard target. Keep the exact-value table.

### Atlas scores

| Criterion | /5 | Observed reason and concrete refinement |
|---|---:|---|
| First impression | 4 | Dominant ongoing-workout object and coherent health grouping; reduce the 320 px header stack (A1/A2). |
| Composition | 3 | Strong overview, but secondary training and sleep controls dominate phone height (A1/A2). |
| Typography | 4 | Clear large values and stable set columns; small muted chart labels and units need more prominence in narrow detail (A2). |
| Assets and character | 4 | Olive, mint and lavender form a coherent identity; carry the overview's focused character into utility-heavy detail, using the existing exercise imagery and chart marks (A1/A2). |
| Finish across states | 3 | Completed-row and sleep-selection states work; failure recovery and narrow custom header require refinement (A3/A4). |
| Discovery and completion | 3 | Main continue path is obvious; completing a numbered set and moving from selected steps date to detail need clearer actions (A1/A5). |
| Continuity and control | 3 | Local set reload and dated return pass; immediate custom-layout reload loses a change (A4). |
| Responsive and accessible interaction | 3 | 320 px set editing and modal controls are usable; chart selection lacks a direct keyboard/detail action and phone detail uses too much chrome (A2/A5). |
| Frontend behavior | 3 | Local values/progress are correct; the supplied session's sync fails and the UI retries without a usable resolution (A3), plus preference timing (A4). |
| Fit to brief | 4 | The strength/health integration is useful; the repeated training job needs the next set to lead the active screen (A1). |
| **Total** | **34/50 = 68/100** | |

## Kanso: first impression and after use

**First impression:** The large serif featured-note title gives a writing product recognizable editorial character. The remainder is a disciplined, dense list rather than competing decorative cards. Search is easy to find at desktop and phone sizes; the phone bottom bar provides direct writing and search actions. At 320 px, the featured note is tall enough that the normal list barely begins in the first frame.

**After use:** The writing behavior is stronger than the initial shell suggests. Search survives note opening, app back and reload. The long document remains readable and editable, and connectivity loss produces an honest unsynced state that recovers automatically. The remaining weakness is orientation: opening a result restores an unrelated list pane, while blank properties and drawing controls consume space that could explain the current note or research relationship.

### Actions and observed results

| Task | Actual action | Observed result and evidence |
|---|---|---|
| Find a technical note | Home search “Attention” | Two useful results: the technical note and 閱讀清單. [Search](kanso-04-search-desktop.png). |
| Read and edit long content | Opened Attention; traversed to the end of 45 numbered sections with keyboard navigation; appended “冷讀實測：用三個 token 比較 attention 分數，保留每一步的計算。” | The full document remained present and the new paragraph appeared at the end. [Reading](kanso-05-note-desktop.png), [edited end](kanso-06-long-document-edited.png). |
| Organize | Added the existing tag field value “追蹤中”, preserving 機器學習 and 研究筆記 | The tag persisted and appeared in the sidebar after reload. |
| Return and reload | Used app 上一頁 to return to exploration, then reloaded | Query **Attention** and the two-result set remained. Reopening preserved the paragraph and tags. [Reloaded search](kanso-08-search-reloaded.png). |
| Interrupted connectivity | At 390×360, set the context offline, changed title to “Attention：讓資訊找到彼此｜冷讀”, blurred, waited; restored connectivity | Accessible status was **離線・待同步**. It automatically became **已儲存** after reconnecting. Reload retained the title. [Offline](kanso-12-interrupted-save.png), [reconnected](kanso-13-reconnected-status.png). |
| Short-screen body edit and departure | At 390×360, focused body at the end, appended “離開前補記：先比較分母，再改變查詢向量。”; returned to search shortly after typing | Bottom navigation disappeared while body editing; the toolbar and text remained usable. Reopen/reload retained both appended paragraphs. [Short editing](kanso-14-short-body-edit.png), [phone search return](kanso-15-phone-search-return.png). |
| Graph | Sidebar 知識圖譜 → fit all; inspected 16 nodes/11 connections; opened Attention's nearby relation view | Local view showed two notes, one 引用 edge, and a “可能相關” entry with common-word evidence. [Global](kanso-17-graph-desktop-stable.png), [narrow](kanso-19-graph-narrow.png), [local](kanso-20-graph-local.png). |
| Canvas | Sidebar 白板 → 研究地圖; used 插入筆記, typed Attention, selected with Enter | The initially empty canvas gained a title/excerpt object. At 320 px, used 捲動回到內容 to bring it into the working area. [Inserted](kanso-24-canvas-inserted-desktop.png), [narrow recovered](kanso-32-canvas-narrow-recovered.png). |
| Database | Exploration → 閱讀清單; inspected desktop table, 390/320 px row layout; opened Attention's record | Narrow layout becomes a readable list. Record sheet shows editable name and progress with a reachable 完成 control. [Desktop](kanso-27-database-desktop.png), [narrow](kanso-29-database-narrow.png), [record](kanso-31-database-open-record.png). |

The mobile database hides the desktop search input behind a magnifier control. A direct locator aimed at the desktop input timed out; no failed filtering outcome is claimed.

### Highest-impact Kanso repairs

**K1 — Keep the navigation pane related to the opened result.**  
Opening Attention from exploration search showed a middle pane titled 收件匣 with two unrelated notes. Opening 閱讀清單 later still left the middle pane on 白板 with 研究地圖. Back navigation recovers the search correctly, but 280 desktop pixels remain devoted to the wrong set of objects. Carry the search result set into the pane or collapse it when its scope is unrelated to the current route. Evidence: [kanso-05-note-desktop.png](kanso-05-note-desktop.png), [kanso-27-database-desktop.png](kanso-27-database-desktop.png).

**K2 — Compress unset note properties on phones.**  
At 390×640 and 320×568, the note body starts around y=328. A full “進度 / 空白” row and a separate tags/scheduling row precede it. At 320 px the tab title is reduced to a few characters while the full title repeats below. Move unset properties into an existing property control, combine the useful metadata, and let the main title carry identity. Preserve the successful body-focus behavior that hides bottom navigation. Evidence: [kanso-09-note-phone.png](kanso-09-note-phone.png), [kanso-10-note-narrow.png](kanso-10-note-narrow.png), [kanso-14-short-body-edit.png](kanso-14-short-body-edit.png).

**K3 — Let global graph position explain relationships.**  
The 16-note default is a regular four-column grid with long crossing connectors. The relationship cannot be inferred from proximity; an unrelated blank canvas sits among research notes with identical node weight. The local graph is much clearer and includes useful relation provenance. Group connected components and place related nodes together, or start from the local view when entered from a note. Move the local relation panel nearer the top of its reserved right area. Evidence: [kanso-17-graph-desktop-stable.png](kanso-17-graph-desktop-stable.png), [kanso-20-graph-local.png](kanso-20-graph-local.png).

**K4 — Reduce canvas controls around the chosen note.**  
Inserting one note immediately opens a large paint/property tray on desktop. On narrow screens, the title, tag row, insertion controls, source-link row in the selected state, drawing toolbar, side tools, bottom drawing controls and app navigation compete with the note object. The visible “捲動回到內容” action successfully recovers the object. Make the selected note and its open-source action lead; expose the full drawing controls when requested, keeping all capabilities. Evidence: [kanso-24-canvas-inserted-desktop.png](kanso-24-canvas-inserted-desktop.png), [kanso-26-canvas-narrow.png](kanso-26-canvas-narrow.png), [kanso-32-canvas-narrow-recovered.png](kanso-32-canvas-narrow-recovered.png).

**K5 — Explain a pending save in the phone status itself.**  
The offline state is truthful and accessible, and recovery works. Visually it is only a small red crossed-cloud symbol at phone width, with the meaning carried by a title/aria label. Allow tapping that existing status to reveal “離線・待同步” and the pending state. This preserves the compact header and makes interrupted editing understandable on touch devices.

### Kanso scores

| Criterion | /5 | Observed reason and concrete refinement |
|---|---:|---|
| First impression | 4 | Strong serif featured note, clear search and dense list; shorten the featured area at 320 px so more actual notes lead. |
| Composition | 3 | Reading hierarchy is clear; unrelated middle pane and unset property rows waste useful space (K1/K2). |
| Typography | 4 | Comfortable body text and section headings survive a 45-section document; narrow tab truncation and crowded canvas excerpts need refinement (K2/K4). |
| Assets and character | 4 | Coherent green/cream editorial identity; graph and drawing surfaces feel less deliberately composed than the entry (K3/K4). |
| Finish across states | 3 | Excellent draft recovery and responsive database sheet; narrow graph/canvas and repeated title/property chrome remain uneven (K2–K4). |
| Discovery and completion | 4 | Search, editing, tagging, canvas insertion and database record entry worked; local relations are substantially clearer than the default global graph (K3). |
| Continuity and control | 4 | Query, content, tags and offline title survived return/reload; unrelated retained pane disrupts orientation (K1). |
| Responsive and accessible interaction | 3 | Short body editing and 320 px database sheet are usable; document metadata and canvas chrome take too much phone space (K2/K4). |
| Frontend behavior | 4 | Offline status is honest, reconnect saves automatically, and quick departure preserved content; touch-visible save explanation needs improvement (K5). |
| Fit to brief | 4 | The research-writing task is complete; spatial research and return context need stronger organization for primary daily use (K1/K3). |
| **Total** | **37/50 = 74/100** | |

## Gates and scope

| Gate | Atlas | Kanso |
|---|---|---|
| Requested core task outcome | Local set completion/reload and date returns passed | Search/read/edit/organize/return/reload passed |
| Durable result | Local training state passed; cloud gate blocked by supplied device/session mismatch; custom immediate-reload race observed | Online edits and reconnect/reload recovery passed |
| Narrow task controls | Set fields, sleep record, date navigation and custom controls exercised at 320/390 px | Editing, graph, canvas, database row and record sheet exercised at 320/390 px |
| Keyboard route sampled | Text/number/select fields, date entry, Tab | Ctrl+End, text edits, Tab, Enter in note picker, Escape on record sheet |
| Accurate failure feedback | Failure is shown, recovery action does not resolve DEVICE_MISMATCH | Offline/pending and saved states match the observed reconnect result |

**Unreviewed:** physical mobile keyboard behavior, assistive-technology session, enlarged-text audit, attachment/export paths, server-side cross-device durability, a clean Atlas device session after the mismatch, repository build/test suites, other repository products, alternative-skill execution, and a further ordinary-language design/build request. The sole-skill replacement and novice end-to-end workflow claims in the rubric were not exercised by this product-only pass.

**Evidence:** all screenshots are in this directory. `commands.ndjson` is the chronological action record, including locator errors and subsequent usable paths; `interaction-errors.txt` records those harness errors. `replay.mjs` replays the recorded interactions sequentially against an equivalently initialized synthetic fixture. `observed-results.json` contains the final captured route/error observations. Loading-transition frames 16 (Kanso graph), 19 (Atlas health), and 16 (Atlas sleep record) were superseded for judgment by their settled screenshots; no defect conclusion relies on those transient frames.

**Changes made during review:** only the authorized synthetic data: Atlas set 4 completed at 70 kg × 6, RPE 8; recovery-card width tested and restored to ¼. Kanso Attention title, two appended paragraphs and one tag; one Attention note object inserted into 研究地圖. Product source was not modified. This file preserves the first verdict; repairs and retests should be recorded separately.
