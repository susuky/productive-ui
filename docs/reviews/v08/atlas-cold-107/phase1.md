# Training Atlas — atlas-cold-107 Phase 1

**88.5 / 100；World-class：No。**

完成第一堂、下一堂、舊筆記中段修改、原生 Undo/Redo、完整備份還原及真正離線冷啟動後，產品的訓練輸入與資料移轉表現成熟。主要否決點是 **筆記按下「儲存」後立刻重新載入，剛保存的修改會退回前版**，已重現兩次，符合預先登記的資料遺失 blocker。

- Task：`fc88bc4d59774f0fbddcd10591b5dae7`
- 開始：2026-12-06T19:31:26.468Z
- Rubric 登記：2026-12-06T19:32:07.973Z，早於第一次 UI 開啟。
- Phase 1 封存：2026-12-06T19:58:49.375Z
- Runtime：獨立 dist-integrated-actual；自己的 24210 runtime 與 24211 空白還原 runtime。
- 本階段只看原生 UI、自己的原生匯出內容與指定 launcher。沒有讀產品實作、bundle 實作、產品 skill、其他評審或 builder 報告。

## 事先規則與固定評分

原始 rubric 保留於 [preregistered-rubric.json](preregistered-rubric.json)，完整封存結果在 [phase1-frozen.json](phase1-frozen.json)。

World-class 門檻預先固定為總分 ≥92、每個面向 ≥80%、全部 critical gate 完成且通過，以及沒有 blocker。封存後不調整權重、門檻或已觀測的失敗。

| 面向 | 權重 | 實得 | 具體扣分 |
|---|---:|---:|---|
| 首屏美學 | 15 | 14 | 桌面記組表頭為 12px／19.2px 行高，與主要數值的視覺強度落差偏大；掃讀欄位較吃力。 |
| 資訊層級與密度 | 15 | 13.5 | 預設首頁保留未使用的臥推、硬舉空格；已記錄的肩推沒有對應進展摘要。 |
| 每日工作流程 | 20 | 18 | 筆記儲存後立即 reload 會回退，使用者完成儲存的結果不可靠。 |
| 手機、文字放大與操作可達性 | 20 | 20 | 代表尺寸的主要控件皆可達；原生 SELECT 的精確行高例外另列。 |
| 無設計背景使用者的理解 | 10 | 9 | 第一次「保存為模板」的主按鈕寫「儲存新版本」，首次建立也採用版本語言。 |
| 原生資料保留與可靠性 | 20 | 14 | 已確認的筆記保存回退，造成剛輸入的中段內容遺失。 |
| **合計** | **100** | **88.5** | **World-class：No** |

判定同時未通過總分、native_data 最低比例與 blocker 條件。美學和手機適配的肯定不抵銷保存失敗。

## Blocker：儲存關閉編輯器後，立即 reload 會遺失修改

### 原生重現方式

1. 從訓練列表打開舊訓練「基礎力量 A · Squat / Press — cold107」。
2. 點「筆記」，進入當日筆記。
3. 用原生鍵盤修改第九段中段文字，保留其餘整篇內容。
4. 點「儲存」。
5. 立即重新載入頁面，再打開當日筆記。
6. 筆記內容回到前一次保存的版本。

第一次執行中段修改 → Ctrl+Z → Ctrl+Shift+Z 時，編輯、Undo、Redo 的整篇字串比對都為 true。儲存後立即 reload，整篇內容則等於原文，修改消失。

第二次隔離測試省略所有尺寸測試與 Undo/Redo，將中段改為另一段文字，儲存後立即 reload，仍退回前版。這次的原始結果為：

```text
IMMEDIATE_BEFORE_SAVE True
IMMEDIATE_RELOAD_EXACT False
reverted_to_previous True
```

同樣的中段修改，保存後等候 700ms 再重新開啟與 reload，完整字串一致。觀測證據支持「保存後立即重新載入」的時序問題；本階段沒有讀取實作推定內部原因。

證據：

- [immediate-reload-isolation.json](../../../../evidence/v08/atlas-cold-107/immediate-reload-isolation.json)：第二次最短重現的完整 expected／actual。
- [note-reload-differences.json](../../../../evidence/v08/atlas-cold-107/note-reload-differences.json)：第一次失敗的逐字差異。
- [observed-note-after-reload.txt](../../../../evidence/v08/atlas-cold-107/observed-note-after-reload.txt)：第一次 reload 後的完整實際筆記。
- [raw-results.txt](../../../../evidence/v08/atlas-cold-107/raw-results.txt)：步驟 25–29，含通過與失敗，均保留。
- [ui-replay.jsonl](../../../../evidence/v08/atlas-cold-107/ui-replay.jsonl)：原始可重播 UI 命令。

## 實際完成的工作流程與 fixture

所有 fixture 都經 UI 建立。沒有直接寫入 DB、內部 storage 或透過 API 種資料。

| 訓練 | 日期 | 動作 | 原生完成組數：重量 × 次數 @ RPE |
|---|---|---|---|
| 基礎力量 A | 2026-12-05 | 槓鈴深蹲 | 60 × 8 @ 6；70 × 6 @ 7.5；72.5 × 5 @ 8.5 |
| 基礎力量 A | 2026-12-05 | 槓鈴肩推 | 30 × 8 @ 6.5；35 × 6 @ 8 |
| 下一堂 B | 2026-12-07 | 槓鈴深蹲 | 62.5 × 8 @ 6.5；72.5 × 6 @ 8；75 × 5 @ 9 |
| 下一堂 B | 2026-12-07 | 槓鈴肩推 | 32.5 × 8 @ 7；37.5 × 5 @ 8.5 |

第一篇包含 18 段繁中／英文內容、中段標記、連續長字串及末尾 emoji。原始 7,572 Unicode codepoints，成功保存的中段修訂版為 7,574。第二篇有 12 段繁中／英文內容，共 4,189 codepoints。完整 expected 內容保存在 [expected-fixtures.json](../../../../evidence/v08/atlas-cold-107/expected-fixtures.json)。

第一堂完成後，從原生「保存為模板」建立「基礎力量循環 A → 下一次冷啟動 cold107」。再從首頁開始下一堂，選擇該模板，逐組輸入新負荷與 RPE，完成第二堂。第二堂的實際記組在 390×844 進行。

成功的部分很具體：

- 首頁「開始訓練」容易發現，完整新建流程不需外部操作說明。
- 前次紀錄、原生模板與逐組負荷連結正常。
- 手機記組的重量、次數、RPE 分配緊湊；完成狀態與下一組清楚。
- 舊筆記可編輯中段，原生鍵盤 Undo／Redo 對完整字串都有效。
- 長訓練名稱有明確展開入口。320px 寬度實際展開後，可讀取完整名稱。
- 長筆記可以原生鍵盤與捲動到全文末尾；末行與長字串都保留。

[authored-set-values.json](../../../../evidence/v08/atlas-cold-107/authored-set-values.json) 對上表全部輸入值逐一比較，兩堂結果均一致。

## 完整原生 export → 空白 runtime import → re-export

UI 路徑為「資料與設定 → 匯入與備份 → 完整備份 → 建立備份 → 下載」。第一份原生檔案為 [native-source.atlas](../../../../evidence/v08/atlas-cold-107/native-source.atlas)，56,730 bytes。

還原使用另外初始化的 runtime、資料庫與 browser profile。新帳號訓練列表先顯示「尚無訓練紀錄」，證據為 [39-empty-account-before-restore.png](../../../../evidence/v08/atlas-cold-107/39-empty-account-before-restore.png)。接著透過「從完整備份還原 → 選擇完整備份 → 確認還原或接續」，UI 回報已還原 20 筆紀錄。還原後兩篇完整筆記皆透過 UI 比對一致。

重新由原生 UI 建立並下載 [native-restored.atlas](../../../../evidence/v08/atlas-cold-107/native-restored.atlas)，再比較全部內容。

| 項目 | 結果 |
|---|---|
| 紀錄數 | 20 → 20 |
| 種類 | exercises 2、sessions 2、blocks 4、sets 10、plans 1、plan_versions 1 |
| 所有 record IDs | 完全一致 |
| 全部 data payload | 完全一致，包括完整筆記與所有巢狀欄位 |
| 匯出紀錄順序 | 完全一致 |
| 動作、組數、模板 target／setPrescriptions 順序 | 完全一致 |
| 原生關係 | 48 條參照一致，目標紀錄全部存在 |
| 紀錄 createdAt／updatedAt／recordedAt 等時間戳 | 沒有差異 |
| 完整 record object | 20 筆 userId 映射，因此完整 object 比對為 false |

實際 owner 映射：

```text
ed40ff14-1b52-41de-969a-f7c4965961dd
→ 4e5e258d-8eb8-4742-ae75-36c73b1b3312
```

備份封套本身的差異也逐一保留：

| 封套欄位 | 原生來源 | 還原後新備份 |
|---|---|---|
| createdAt | 2026-12-06T19:45:53.956Z | 2026-12-06T19:49:44.226Z |
| id | 44c3230b-0909-48d8-9509-cf374fdf115b | f80e330c-f1e0-4a42-a74e-519986214048 |
| ownerId | ed40ff14-1b52-41de-969a-f7c4965961dd | 4e5e258d-8eb8-4742-ae75-36c73b1b3312 |
| snapshotRevision | 33 | 20 |

全部逐值、順序及關係比較在 [native-value-order-relationship-comparison.json](../../../../evidence/v08/atlas-cold-107/native-value-order-relationship-comparison.json)。完整解碼內容也保留於 native-source-records.json 與 native-restored-records.json。比較程式讀取原生封套與紀錄 frame，沒有新增任何 digest 或完整性驗證機制。

## 真正關閉 browser／runtime 後的離線冷啟動

測試順序：

1. 關閉整個第一個 persistent browser。
2. 停止自己的 24210 runtime，確認該 port 已關閉。
3. 用相同 profile 重新啟動全新 browser，啟動時已設定 offline=True。
4. 從原生 UI 開啟兩堂訓練及當日筆記。

兩篇完整筆記與 expected 全文一致；第二堂全部重量、次數、RPE、完成狀態與前次訓練關係仍可讀。第一篇 7,574 字元、第二篇 4,189 字元。證據在 raw-results.txt 步驟 35–37，以及 [36-offline-cold-note.png](../../../../evidence/v08/atlas-cold-107/36-offline-cold-note.png)。

## 代表尺寸、真正文字兩倍、鍵盤與長字串

四個核心狀態為首頁、訓練輸入、長筆記編輯器、已完成訓練。各自完成以下 8 組條件，共 32 個核心 case：

| 視窗 | Normal | 實際文字 2× |
|---|---|---|
| 1440×960 | 已測 | 已測 |
| 390×844 | 已測 | 已測 |
| 320×568 | 已測 | 已測 |
| 390×480 | 已測 | 已測 |

文字 2× 是先讀取實際文字元素的 computed font-size／line-height，再對各元素套用兩倍的數值。所有 case 維持 root 16px、browser zoom 1、visual viewport scale 1。測到的文字字級比值為 2；有數值行高的元素行高比值為 2。

**原生 SELECT 的數值行高例外：** computed line-height 保持 `normal`、appearance 保持 `auto`。RPE 的字級可觀測為 16→32px，或目前活動組的 18→36px。精確行高比值沒有數值可量測，封存 JSON 對此是 null，沒有宣稱所有文字行高 gate 都是 true。

72 次重要控件量測包含重量、RPE、新增動作、筆記、儲存、更多操作、首頁新增／查看訓練；捲動到控件後全部位於 viewport，中心 hit-test 均命中自身或子元素。320×568／2× 還實際打開原生 RPE 選單、Escape 關閉，以及打開筆記。鍵盤焦點可見，儲存與設定的 outline 是 2px；Escape 可關閉筆記。

長筆記 390×480／2× 的文字、末行、儲存按鈕與設定按鈕可同時保留原生操作。初次只對已在末尾的 caret 再按 Ctrl+End，捲動位置停在較前段；Ctrl+Home → Ctrl+End，再使用原生 wheel，實際到達完整末行。初次與後續截圖都保留，沒有把「selection 在末尾」當成「畫面已看到末尾」。

- [22-training-320x568-text2.png](../../../../evidence/v08/atlas-cold-107/22-training-320x568-text2.png)
- [29-note-end-actually-visible.png](../../../../evidence/v08/atlas-cold-107/29-note-end-actually-visible.png)
- [30-home-320x568-text2.png](../../../../evidence/v08/atlas-cold-107/30-home-320x568-text2.png)
- [control-reachability.jsonl](../../../../evidence/v08/atlas-cold-107/control-reachability.jsonl)
- [display-matrix.jsonl](../../../../evidence/v08/atlas-cold-107/display-matrix.jsonl)

Raw probe 曾列出 1RM 表格格子的水平超出；後續 UI 可見性檢查顯示對應表格位於關閉的 details，checkVisibility=false。這些隱藏內容沒有被計為使用者看見的 overflow。

## 保留的操作失敗與未完成項目

全部失敗留在 raw-results 與 ui-replay。自動化觀察到的名稱差異、autosave 使按鈕消失、動作庫預設最近使用、原生 .atlas 為 binary container、LL1 程序容量，以及整理 df 時的本地 import 錯誤都有紀錄。這些沒有被混算成產品 blocker；產品 blocker 使用兩次實際資料回退證據。

未能數值化的項目是原生 SELECT 的精確 2× line-height。其餘指定的核心工作流程、尺寸、原生資料移轉、離線冷啟動都已執行。

## 重播與清理

可重播工具：

- [ui-worker.py](ui-worker.py)：持續的 Playwright／JSONL worker。
- [ui-probes.py](ui-probes.py)：文字實測、尺寸與控件 hit-test。
- [compare-native.py](compare-native.py)：兩份原生下載的完整值、ID、順序與關係比較。
- [ui-replay.jsonl](../../../../evidence/v08/atlas-cold-107/ui-replay.jsonl)：所有原始操作，包含失敗。

UI 重播先用指定中性 launcher 建立自己的 thin runtime，再以 markword venv Python 執行 ui-worker.py，將 ui-replay.jsonl 作為逐行標準輸入。腳本使用共享 Playwright／Chromium／媒體，沒有複製 repo。資料比較可直接對已保留的兩份原生下載執行：

```bash
/home/nvidia/ping/markword/.venv/bin/python \
  docs/reviews/v08/atlas-cold-107/compare-native.py \
  evidence/v08/atlas-cold-107/native-source.atlas \
  evidence/v08/atlas-cold-107/native-restored.atlas \
  evidence/v08/atlas-cold-107
```

兩個自己的 runtime、整個 browser、Playwright worker 均已停止，worker exit_code=0。自己的 runtime、runtime-empty、profile、profile-empty 已刪除。正式報告、原生下載、資料比較與必要證據保留。開始與結束根分割區均為 76%，/mnt/hdd 為 31%；[cleanup.json](../../../../evidence/v08/atlas-cold-107/cleanup.json) 記錄兩個 port 關閉與路徑清理。

**Phase 1 已封存。Phase 2 尚未開始。**
