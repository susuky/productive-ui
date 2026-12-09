# Cue 388 — neutral replay

Candidate: /home/nvidia/ping/productive-ui/docs/reviews/v08/skill-cold-380/after/
Evidence root: /home/nvidia/ping/productive-ui/evidence/v08/cue-cold-388/
Frozen score and rubric: score-sealed.json and criteria-sealed.md in this directory.

Use an isolated browser profile. Serve the frozen directory without changing files. Import native JSON through 資料 → 在這台電腦接續 → 匯入這份資料. Export through 資料 → 下載全部資料. No storage injection is part of this replay.

## Readable completion action

Import 01-original-native-input.json. It preserves selected show 晨光讀詩・城市小廳午場. Inspect at 1440×900, 390×844, 320×568. Locate 檢視完整流程 in the completed card. Actual foreground/background are 241,245,232 / 246,245,238, yielding 1.013064:1. Expected: readable action text.

## Empty versus finished

Create a new show with a title and save before creating any task. Observe 0/0 alongside 本場準備完成 and 每一項都已確認. Expected: an empty-work state with the existing add-work action prominent.

## Today priority

Import 03-online-ready.json. At 390×844, return with ← 場次. The added 12/09 夜航 show follows six future shows (12/10 through 12/26). Expected: today's show is readily visible on the first list segment.

## Mobile query through long material

Import 03-online-ready.json, select 夜航, 390×844. Open 搜尋提示 and type 雨聲已進. SND 16 matches, but the nonmatching LX 41 long cue remains above it. The matched summary is near y=1743.81. Expected: relevant results lead the query state.

## New task draft after interruption

With the same native, open 新增工作 to find the preserved 交接草稿. Close using the keep-draft X, reload. The exterior add action still says 新增工作; reopening reveals all fields. Expected: existing entry conveys a draft is waiting.

## Desktop long-cue primary action

Use 03-online-ready.json at 1440×900. LX 41 is next. The main 完成，下一項 button is near y=1556. Task-row checkbox remains available. Expected: primary cue action stays near the identifying cue content.

## Original keyboard and ordering

Import the complete original native into a separate profile. Ctrl+Z changes the selected completed task to pending; Ctrl+Shift+Z restores it. On 河岸聲景, expand t6 開場 cue 與延後方案確認, move it up, use Undo and Redo, and move it ahead of t4/t5. Restore original t1…t8 before exporting. Keep original drafts untouched.

## Version restore

Use 02-online-before-history.json, select 夜航, open 版本, expand 儲存工作：LX 41…. Read full before/after values. Restore the earlier short note, then Keyboard Undo to recover the full long note. Compare both full fields with history-restore-and-recovery.json.

## Whole-profile offline restart

Use the same whole profile containing 04-online-before-shutdown.json-equivalent work and an installed service worker. Close the entire browser and server. Start the same profile at about:blank, set offline before first app navigation, keep server stopped, and navigate to the previously served URL. Export full native before editing. The original review obtained a byte-identical 43,831-byte export, then added useful battery instructions and reopened a preparation task entirely offline.

## Two empty recipients

For each fresh profile, open the app and export native before importing. Both native empties must have zero shows/tasks/drafts/history. Recipient 1 imports 06-offline-work-output.json (46,610 bytes); its pristine export must compare fully. Add the documented radio battery report through UI, producing 09-recipient1-work-output.json (51,206 bytes). Recipient 2 independently exports empty data, imports that file, and exports identically before adding the documented closing handoff.

## Complete supplied final branch

Import 13-supplied-final-input.json (the supplied 49,499-byte native). Open all four drafts without saving/discarding; compare full fields. Read the existing history. On 冬日小劇場 add the documented 13:40 dark-mark rehearsal check. Final 15-supplied-final-continued-output.json has 7 shows, 26 tasks, 4 drafts, 52 history entries; all supplied original record values and histories remain.

## 200% evidence boundaries

Valid native Chrome captures have -valid in the phone filenames; native-chrome200-desktop is valid separately. Native keyboard zoom changed DPR 1→2 with CSS widths 1440→720, 390→195, 320→160. Original phone captures without -valid retained desktop viewport and are explicitly excluded. Root/fixed200 captures separately test 32px root and doubled computed text/line height. fixed-text200-320-original-long-draft-bottom.png visually reaches the long original draft's final Cue 07 / é / μ lines.

Original failure receipts remain in original-controller-failure-receipts.json and native-phone-original-attempt-invalid.json. Do not replace them with successful replay results.
