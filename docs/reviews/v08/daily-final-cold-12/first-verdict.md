# First verdict — independent operated review 12

Frozen at: 2026-12-05 01:35:21 UTC

## Verdict

| Product | Overall | Daily use | World-class within operated scope |
|---|---:|---|---|
| Training Atlas, iteration 15 | **87 / 100** | Yes. Strong overview, useful history, reliable preservation of entered work. | **Not yet.** First offline workout save and reconnect retry require reload; saved partial-workout semantics weaken the return path. |
| Kanso, iteration 13 | **94 / 100** | Yes. I would use it daily for long notes, reading lists and source-based visual work. | **Close, not yet.** Tasks and state preservation are coherent; small-screen reading context and the drawing toolkit integration need polish. |

Scores were assigned after operating both products and before opening implementation, the productive-ui skill, references, or any previous review. No target score was requested or used.

| Criterion | Maximum | Atlas | Kanso |
|---|---:|---:|---:|
| First-impression craft | 15 | 14 | 14 |
| Hierarchy and typography | 15 | 14 | 14 |
| Task completion | 25 | 21 | 25 |
| Interaction polish | 20 | 17 | 18 |
| Adaptation | 15 | 13 | 13 |
| State preservation | 10 | 8 | 10 |
| **Total** | **100** | **87** | **94** |

## Training Atlas: why 87

The overview has a clear focal point and a restrained visual language. Active workouts are prominent, set inputs are readable at 320 px, completed sets collapse, and exercise analysis exposes underlying sets. Daily journal editing, recovery investigation and selected overview metrics completed.

Journal: energy 7, fatigue 4, stress 3 then 2; discomfort “左小腿，走路後緊繃”; final note “傍晚河堤散步 35 分鐘；明早觀察左小腿。晚餐後心情放鬆。” Reopened values matched and the saved card shows the prose.

Workout: bench set 3 = 67.5 kg × 7, RPE 8; pending set 4 = 62.5 kg × 9. Both survived leaving and reloading. Set 3 was corrected to 6 reps with its row modification action and persisted. Analysis showed 3 bench sets, 22 reps and 1,445 kg·reps. A separate accidental seated-row third-set completion from my repeated-label locator is excluded from product scoring.

Recovery: used 7, 90 and 28 days; selected 2026-11-27 through the history date button; inspected recovery 50/100, HRV 56.6 ms, resting HR 58.3 bpm and that night's sleep. Return and reload retained date and 28-day range. Removing VO₂max and adding grip to the overview survived reload.

### Explicit deductions: 13 points

- **Craft −1:** native gray yes/no/unanswered alcohol buttons inside an otherwise styled form (atlas-05).
- **Hierarchy −1:** diary cards place three numeric tiles on one row and one alcohol tile on a second mostly empty row; a 28-day review becomes unnecessarily tall (atlas-07).
- **Task completion −4:** in a fresh context with service workers blocked, first offline set recording failed to load training-workflow. Reconnect and repeat still failed. Reload restored the workflow with all entered values intact (atlas-12 through atlas-15).
- **Interaction polish −2:** the raw dynamic-import URL/error is shown; “請再試一次” does not recover after reconnect (atlas-14).
- **Interaction polish −1:** a corrected completed set has accessible action “儲存第 3 組修改” but visible text “完成”. Global “儲存訓練” success and a still-pending row correction are easy to read as one operation. Correct row action works (atlas-16, atlas-19, atlas-36).
- **Adaptation −1:** final date labels crowd/overlap in the 390 px seven-day recovery chart (atlas-22).
- **Adaptation −1:** contextual offline-set error initially appears partly behind fixed mobile navigation; the raw error is more prominent than the useful recovery sentence (atlas-12, atlas-14).
- **State preservation / useful return context −2:** saving 3 recorded / 9 pending sets changes the session to “已記錄” and overview to “開始今天的訓練”. History preserves work and drafts, but the prominent Continue entry disappears (atlas-18, atlas-19, atlas-31).

The offline defect costs six points across completion and interaction because it stops a core action and supplies an ineffective recovery instruction. These are two scored effects of one defect.

## Kanso: why 94

Long-form text, search, database navigation and source-based canvas work form a coherent product. Outline jumps to section 32; search finds related notes; browser Back and the app previous-page button return to the same passage. Reload retains work and position.

Long-note additions: “補記：下一次在退潮前 20 分鐘同步量測港內外，先交換兩支感測器。” and, offline, “離線補記：風速改用每分鐘平均。” Both survived reconnect/reload. Desktop scroll returned to 7925; phone reflow retained the section.

Canvas: two real source cards—“潮汐觀測：把訊號放回脈絡” and “海岸資料的取樣策略”—plus an actual arrow bound to both rectangle IDs. Normal Copy exported source links and bindings. Fit shows the relationship; Read Card makes a selected source legible at 390 and 320 px. Deliberate 120% zoom/pan survived reload. Source addition “校正：每分鐘取樣，強風時提高到每 15 秒。” persisted; app Back retained board view. Offline 50 px card movement, leaving/returning, reconnect and reload preserved both cards and their arrow.

### Explicit deductions: 6 points

- **Craft −1:** branded header transitions into a distinct toolkit inspector and mixed English/Chinese terminology (kanso-24, kanso-27, kanso-28).
- **Hierarchy −1:** editing toolbar and global bottom navigation both persist during short-screen reading, consuming substantial height at 390×420 (kanso-12).
- **Interaction polish −2:** adjacent canvas menus have unclear scopes: “白板操作” opens selected-object actions such as “Edit arrow”; canvas hamburger contains save/export. Their scope emerges only after opening them (kanso-27 through kanso-29).
- **Adaptation −2:** phone reflow preserves deep passage but its heading at measured y=63 px sits beneath the sticky editing toolbar (kanso-10, kanso-11).
- **Adaptation −1:** Read Card at 390×420 keeps readable type but final lines extend beneath fixed bottom navigation; further panning is needed (kanso-40).

No preservation deduction: tested edits, reading anchors, source connections, zoom/pan and offline changes survived.

## Conditions and exclusions

Separate fictional contexts; 1440×900, 390×640, 320×568 and 390×420. Atlas clock used fixture timestamp, zh-TW and Asia/Taipei. Service workers blocked. Pointer/keyboard/input operations, screenshots, raw actions, traces and UI clipboard export were captured.

Text enlargement: Atlas root 125% changed heading 24→30 px. Kanso root-only probe left body 17 px, so an effective text-only 21.25 px paragraph probe was also operated.

Excluded harness issues: non-TTY stdin EOF; startup raced own fixture server; locator mismatches; one wrong repeated-label exercise-row click; native Save-to-file yielded no Playwright download. Normal Copy subsequently exported the actual scene from the isolated browser clipboard.

No production data, product source edits, staging or commits before freeze. No previous scores, implementation notes, fixture README or nearby reports read.
