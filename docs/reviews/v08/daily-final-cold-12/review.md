# Operated UI/UX review — Training Atlas and Kanso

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


## Operated evidence map

All screenshot names below are under this review's `screens/` directory. Raw UI actions are in [actions.jsonl](raw/actions.jsonl). The two browser traces include snapshots and network/console evidence with private credentials removed.

| Task | Observed result | Exact evidence |
|---|---|---|
| Atlas daily record and correction | 7/4/3 saved; stress corrected to 2; prose and discomfort retained | [Filled form](screens/atlas-05-daily-filled.png), [saved correction](screens/atlas-07-daily-edited.png) |
| Atlas unfinished workout | 67.5×7 RPE8 and 62.5×9 retained through navigation and reload | [Draft after reload](screens/atlas-11-workout-draft-reloaded.png) |
| Atlas first offline set save | Set count stayed 2/12; input remained; module load failed | [Offline failure](screens/atlas-12-mobile-offline-third.png) |
| Atlas reconnect and retry | Same raw module error; reload was needed | [Failed online retry](screens/atlas-14-online-retry.png), [saved after reload](screens/atlas-15-third-saved.png) |
| Atlas corrected saved set | 67.5×6 RPE8 persisted; analysis 3 bench sets / 22 reps / 1,445 kg·reps | [Analysis](screens/atlas-36-final-bench-correction.png) |
| Atlas saved partial session | Record list preserves pending count; overview primary action changes to new training | [History](screens/atlas-18-partial-save-result.png), [overview](screens/atlas-31-overview-edit.png) |
| Atlas recovery across periods | 7, 28, 90 day views rendered; selected historical date controls linked sleep | [7 day phone](screens/atlas-22-recovery-7d-mobile.png), [90 day](screens/atlas-23-recovery-90d.png) |
| Atlas historical sleep and return | 2026-11-27 sleep, 7:20 actual, 0:40 awake, 92% efficiency; recovery selection/range survive return and reload | [Historical sleep](screens/atlas-28-sleep-1127.png), [return and reload](screens/atlas-29-recovery-return-reload.png) |
| Atlas overview preferences | VO₂max false, grip true after reload | [Saved overview](screens/atlas-34-layout-persisted.png), [values](raw/atlas-layout-preserved.json) |
| Kanso deep reading/editing | Section 32 annotation saved; related note found with “取樣” | [Deep edit](screens/kanso-05-deep-edited.png), [search](screens/kanso-06-search-related.png) |
| Kanso navigation/reload | Browser Back, app Previous and reload restore section and desktop scroll 7925 | [Browser Back](screens/kanso-08-browser-back-deep.png), [reload](screens/kanso-09-reload-deep.png), [app return](screens/kanso-18-app-back-deep.png) |
| Kanso database | Reading List found via breadcrumb; two source records readable and accessible | [Reading List](screens/kanso-16-reading-list.png) |
| Kanso offline text | Pending sync shown; reconnect automatically saves; both exact additions persist | [Offline](screens/kanso-14-offline-edit.png), [online](screens/kanso-15-online-recovery.png), [values](raw/kanso-note-preserved.json) |
| Kanso actual canvas | Two linked note rectangles, eight text elements and one arrow bound at both ends | [Actual arrow](screens/kanso-25-arrow-created.png), [scene proof](raw/kanso-scene-proof.json) |
| Kanso Fit and deliberate view | Fit frames relationship; 120% and pan retained on reload | [Fit](screens/kanso-26-fit.png), [pan](screens/kanso-31-deliberate-pan.png), [reload](screens/kanso-32-pan-zoom-reload.png) |
| Kanso source editing | Exact calibration sentence saved in source; Back returns to source-centered board view | [Edited source](screens/kanso-35-source-edited.png), [return](screens/kanso-36-source-return-canvas.png), [persisted source](screens/kanso-45-source-edit-persisted.png) |
| Kanso mobile source reading | Fit and Read Card are different useful actions; selected card readable at 390 and 320 px | [Mobile Fit](screens/kanso-37-mobile-fit.png), [Read Card](screens/kanso-38-mobile-read-card.png), [320 px](screens/kanso-39-card-320.png) |
| Kanso canvas offline move | First card moved down 50 px; offline navigation/return and reconnect/reload preserved scene | [Pending move](screens/kanso-42-canvas-offline-move.png), [return](screens/kanso-43-offline-return.png), [reloaded result](screens/kanso-44-canvas-recovered-reloaded.png), [final scene](raw/kanso-final-scene-clipboard.json) |
| Independent text enlargement | Atlas 24→30 px heading; Kanso 17→21.25 px paragraph | [Atlas](screens/atlas-30-recovery-text125.png), [Kanso](screens/kanso-46-text-only-125.png) |

### What the deductions cost during real work

Atlas's highest-cost defect adds a failed set activation, a failed full-save attempt, a reconnect, another failed set activation, and a reload before the entered work can be committed. The useful draft survives, so the consequence is interruption and uncertainty about what has been recorded. The raw module path directs attention toward an implementation failure, while the nearby retry sentence proposes an action that remains ineffective.

The partial-save issue costs an extra trip through training history when returning to unfinished work. It also forces the user to infer the difference between an ended session, a saved session, a recorded set and an edited set awaiting its own commit. This matters more than the journal form's small visual inconsistency.

Kanso's strongest result is continuity. Returning from a related note or source does not make the reader reconstruct the task. Fit also earns its own place: its mobile overview is small, but one clear Read Card action restores legible source content. The specific remaining phone problems are at the boundaries of the usable content area: a restored heading under the sticky toolbar and the final card lines under fixed navigation.

The two whiteboard menu scopes cost one exploratory open/close for someone seeking export. The short-screen toolbar cost is ongoing: fewer lines fit in every reading frame. These are specific costs; the review does not recommend adding explanatory rows or tutorial panels.

## Transferability: useful as an autonomous design-engineer skill?

**Yes. The current productive-ui skill is useful for a person who can describe a goal but has no design background.** I read its current instructions only after freezing the product verdict, followed by its current frontend-engineering, interaction and evaluation chapters.

The strongest part of the skill is its ownership model. It makes the agent choose type, composition, palette and interaction, then operate the resulting task. Its brief—person and goal, first useful action, completed result, device and what must survive—can drive a real product decision without asking the user for design vocabulary. The explicit local-fix path also keeps an isolated defect from becoming a broad redesign.

The two operated products supply concrete evidence that this approach can produce useful working surfaces:

- Atlas gives an active workout the strongest compositional position; repeated set entry has a readable active row; historical recovery links carry the selected date into sleep and back.
- Kanso gives documents a comfortable reading measure, uses an outline for deep content, and preserves an actual content location through different widths.
- Its canvas treats source cards as linked working objects. Read Card, Fit, manual zoom/pan, source editing and return coexist without losing authored work.
- Both products retained exact entered text and values through several neighboring states. This is the skill's most convincing engineering contribution in the operated scope.

These results align closely with the current frontend and interaction chapters: give each value one owner, bind selection to destinations, capture outgoing reading position before layout changes, preserve deliberate canvas transforms, and tie saved state to the actual storage boundary. These instructions are transferable to document tools, operational dashboards, investigation interfaces and other repeated-work applications because they name user state and transition rules rather than a fixed visual template.

The remaining defects expose where the method still needs sharper execution. Atlas's failure occurs before the storage mutation, when a lazily loaded action module is unavailable. The current text thoroughly covers failed writes; the replay must also include resources required to reach the write. A “retry” affordance earns its place only when the exact failed operation succeeds after the recoverable condition changes. The useful next gain is a working first offline action and real reconnect recovery.

Kanso shows the other recurring seam: preserving a content anchor must account for the unobstructed viewport after sticky controls settle. Capturing the right section is a strong result. Positioning its heading beneath the toolbar still costs orientation. The same geometric principle applies to Read Card on a short phone: card content, controls and fixed navigation must share one definition of the visible area.

### Strength of the transferability conclusion

This review supplies direct applied-product evidence from two existing products and a current-instruction assessment. It supports using the skill as an autonomous workflow and shows specific mechanisms worth transferring. Attribution to the skill is medium-confidence because this review observes finished iteration 15/13 products and their current instruction set.

A numerical claim about novice uplift would use the evaluation chapter's declared-condition experiment: fresh ordinary-language briefs, the same model and budget, a no-skill baseline and relevant competing skills, independently selected tasks and references, and all attempts retained. No such numerical uplift is assigned here. The useful conclusion from this run is operational: the skill describes a coherent way to make decisions for a non-designer, and the products exhibit real continuity and task completion consistent with that method.

## Evidence handling and final review status

- First verdict, criterion ledger and provenance remain frozen. Follow-up fixes receive new iteration evidence and do not rewrite this assessment.
- 82 screenshots and 52 recorded action batches were captured, plus raw text snapshots, actual clipboard scene exports and two browser traces.
- Trace publication removed private authentication material; private setup and browser storage-state files were not copied into the review.
- The native Save-to-file path did not produce a Playwright download event. The scene's normal Copy command successfully produced the actual `excalidraw/clipboard` data. This is recorded as a harness limitation, with no product export-failure deduction.
- An apparent workout count discrepancy was traced to my locator choosing a repeated “記錄第 3 組” label on another exercise. The correct bench-edit action was “儲存第 3 組修改”; using it persisted 6 repetitions. No data duplication claim is made.
- No prior review scores or reports were read during the full review. Current skill references were the only post-freeze documentation inspected.
- Product implementations remained unchanged throughout this review. The later authorized Atlas iteration16 and Kanso iteration14 work begins after this report is completed.
