# Training Atlas — Cold Review 100 / Phase 1

## 結論

**92.75 / 100。依看產品前固定的 rubric，達到本輪 world-class 門檻。** 主要優勢是安定而明確的首屏、完整的訓練資料表達，以及實際通過的保存、離線延續與跨帳號完整移轉。改善優先順序是：今日時間的語意、完成訓練後的下一個主要入口、窄螢幕大字組表的對齊。

Phase 1 已凍結。凍結時間：2026-12-06 18:14:14 UTC。本輪只使用 frozen dist 的實際畫面與 reviewer 原生建立的資料；未讀產品實作、productive-ui skill、舊評分、舊 review、patch rationale 或競品。允許的 thin runtime launcher 是唯一既有環境 helper。工具操作 skill 為 c4/webcodex-tasks。

## 事前固定 rubric

完整原文在 [rubric.md](rubric.md)。每軸 0–10 分，依權重換算為 100 分。世界級條件事先定為總分至少 90、每軸至少 8、核心流程無阻斷、已確認保存的資料無遺失。扣分以觀察到的影響與最小重現為依據。

| 評估軸 | 權重 | 分數 | 加權 |
|---|---:|---:|---:|
| 第一眼美學 | 15 | 9.5 | 14.25 |
| 直覺層級 | 15 | 9.0 | 13.50 |
| 日常訓練與生活紀錄 | 25 | 9.0 | 22.50 |
| 完整資料保存與延續 | 20 | 10.0 | 20.00 |
| 手機與大字操作 | 15 | 9.0 | 13.50 |
| 非設計背景易用性 | 10 | 9.0 | 9.00 |
| **合計** | **100** |  | **92.75** |

### 第一眼美學：9.5

空白帳號的桌面與手機首頁都能立即辨識「開始訓練」。深綠背景、淡色主卡、有限的綠色強調、細線分隔與一致圓角形成明確視覺語言。手機版沒有把桌面側欄縮成一個需要先學習的大選單；主要分區直接放在底部。

扣 0.5：有資料後，同一堂已完成訓練同時佔據大型主卡、今日紀錄與最近訓練。當只有一堂時，畫面重複呈現同一個名稱與五組摘要，視覺份量高於它新增的資訊。最小重現：建立並完成一堂訓練，回到今日；比對主卡、今日紀錄、最近訓練。證據：10-complete-today-desktop.png。

### 直覺層級：9.0

建立第一堂的主路徑直接；訓練、飲食、體感均能從今日或主要導覽找到。資料與設定的匯入、備份、還原也以普通語言命名。

扣 1.0：完成一堂後，首頁主要按鈕只剩「查看訓練」，當前畫面沒有「開始訓練」按鈕。要新增同日第二堂，需進入訓練列表再新增。最小重現：完成一堂→今日；此時可見主要動作為查看既有訓練，開始訓練按鈕數為 0。影響是當日接續工作需要再找一次入口。證據：events.jsonl 的 completed_home_primary_actions、10-complete-today-desktop.png。

### 日常訓練與生活紀錄：9.0

原生完成一堂 55 分鐘、兩動作五組訓練，包含小數重量、半階 RPE、自訂動作與完成狀態。自訂「單手重量」會反映到輸入標籤。3975 字元的中英日筆記，在正文 46% 位置插入 30 字元後，原生 Undo、Redo、保存與 reload 均逐字相符。離線追加文字後為 4025 字元，移轉後仍完整。

扣 1.0：今日列表對訓練顯示的是最近修改時間。只修改備註後，畫面從凌晨 1:55 改為凌晨 2:03，訓練在今日紀錄的相對位置也改變。原生資料中的 recordedAt 仍為 2026-12-06T17:55:00.237Z；updatedAt 改為 18:03:51.946Z。飲食列同時顯示的是攝取時間 19:30，這讓同一列表的時間語意不一致。最小重現：完成一堂→回今日記下時間→稍後只修改當日筆記→回今日，訓練列時間變為修改時間。實際影響是回顧一天的先後順序時，補寫文字會改動視覺時序。證據：native-before-records.json、native-final-source-records.json、16-restored-home.png、events.jsonl 的 session_time_comparison。

### 完整資料保存與延續：10.0

本輪建立的全部資料，在新 owner、全新 browser profile、第二空 runtime 經原生完整備份還原後，12 筆 record 的 ID 集合、匯出順序、全部 payload、7 個 position 與所有 session/block/exercise 關係完全一致。共逐值比較 1004 個 payload leaf 值；完整 record 唯一差異為 userId 的原生 owner remap。

完整關閉 Chrome 後，第一次導航就以 offline=true 啟動；首頁、五組訓練、自訂動作、完整筆記、身體日記與飲食皆可讀。離線修改筆記並等到「已存本機」後 reload，文字仍逐字相符；恢復連線後再次出現「已同步」。本軸無扣分。

### 手機與大字操作：9.0

1440×960、390×844、320×568、390×480 的 normal 與 true 2×，共八條「今日→體感→改備註→保存→重開」流程全部完成，重開文字逐字相符。沒有觀察到主畫面或該編輯流程的水平溢出；桌面帳號名稱的省略號屬預期截短。窄螢幕訓練表中的 62.5 kg 與 RPE 也可完整讀取；完整訓練名稱可按標題右側箭頭展開。

扣 0.6：320×568、2× 字體的組表中，「總重量 kg」標籤變成兩行，「次數」仍為一行，因此同組重量與次數輸入框上下差 33.59 px。最小重現：開啟本輪訓練→320×568→true 2×→展開已記錄組數→看第二組。影響是橫向掃讀 kg/reps 時，眼睛需沿不齊的欄位移動。證據：18-training-320-2x-values.png、training-320-2x.json。

扣 0.4：390×480、2× 的今日首屏，已完成訓練的大標題佔滿底部導覽上方的主要空間，查看訓練與日常輸入需往下捲動。最小重現：有本輪長訓練名稱的今日→390×480→true 2×→回頂端。可完成操作，但短視窗中的主要工作入口需要較多捲動。證據：390x480-2x-top.png。

### 非設計背景易用性：9.0

主要建立與保存按鈕均有直接文字，正常手機的底部導覽可直接理解，資料移轉流程也提供紀錄數與附件數預覽。

扣 0.5：手機訓練頁的筆記入口只顯示鉛筆圖示，與常見的「編輯本頁」圖示相似；第一次使用需點開才知道是當日筆記。最小重現：320×568 開啟一堂訓練，查看日期右側的鉛筆。證據：17-training-320-2x-top.png；原生 accessible name 為「當日筆記」。

扣 0.5：完成組別會自動收起較早的組，只留下最後一組，展開入口是「3 / 3 已記錄」這個看起來像狀態的按鈕。最小重現：連續記錄三組完成→只顯示最後一組→點 3/3 才展開前兩組。影響是第一次回顧整堂時，要先發現狀態計數也有展開功能。證據：06-three-bench-sets.png、offline-results.json 的完整展開結果。

## 原生建立的資料

| 項目 | 內容 |
|---|---|
| 帳號一 | atlas-cold-100，空 runtime 與 profile1 |
| 帳號二 | atlas-cold-100-restored，另一空 runtime 與 profile2 |
| 訓練 | 週一重訓・上肢回復 / Monday return；2026-12-07；55 分鐘；完成 |
| 槓鈴臥推 | 60 kg × 8 @7；62.5 kg × 6 @8；65 kg × 5 @8.5 |
| 自訂動作 | 半跪單手地雷管推舉・左側；槓鈴；肩；單手重量 |
| 自訂動作兩組 | 17.5 kg × 10 @6.5；20 kg × 8 @7.5 |
| 長備註 | 原稿3975字元；正文位置1830插入30字元；離線追加後4025字元 |
| 日記 | 精神7、疲勞4、壓力3、左肩輕微緊繃、完整中英日備註 |
| 飲食 | 雞肉飯、青菜與湯 / Dinner；晚餐；19:30 Asia/Taipei；已攝取；680 kcal / 蛋白質42g / 碳水78g / 脂肪22g |

### 完整移轉結果

原生下載格式是 .atlas，不是 ZIP。source 的最終備份本身可在空帳號還原，selfContained=true；它的原生 mode 標為 incremental。target 重新匯出的 mode 為 full。

原生 envelope 的差異為備份 id、createdAt、ownerId、mode，以及帳號自身 snapshotRevision（23→12）。12 筆 record 的 createdAt、updatedAt、revision、kind、deletedAt、id 和全部 data 均保留；userId 明確改為 target owner。比較沒有略過未知 payload 欄位，也沒有用新增的雜湊或校驗機制代替逐欄比較。

完整結果：roundtrip-results.json。完整前後 payload：native-final-source-records.json、native-restored-records.json。原生檔案：native-final-source.atlas、native-restored.atlas。

## 大字量測與原始失敗

放大方式採 constructed CSSStyleSheet / adoptedStyleSheets，沒有加入 DOM style 元素或改寫節點 attribute。root 保持16px、zoom保持1，原生 appearance 前後相同。

首頁十個 SVG text 的原始 computed line-height 為 normal。先保留原始值，再以 font-size×1.2 建立數值化 line-height 基準；這十個節點的 baseline 外框均未變。其後每個 nonroot Element（包含 SVG）都設為各自基準 font-size 與 line-height 的 2 倍。主流程16個2×狀態共6680筆元素量測，有限數值、2×比例及 appearance 檢查均通過。各尺寸完整 rows 留在測量 JSON。

額外的320px組表檢查出五個原生 RPE select：font-size確實2×，appearance仍為auto，但 Chrome 的 computed line-height持續回傳normal。**這五筆嚴格數值量測列為失敗，沒有把它們記成line-height 2×通過。** 視覺截圖保留完整RPE值與原生下拉外觀。相關檔案：training-320-2x-strict-font.json、original-nonfinite-measurements.txt。

其餘原始操作／測量失敗亦保留：

1. 第一個命令使用絕對cwd被WebCodex拒絕；改用專案相對cwd後執行。
2. 三組完成時，自動保存先完成，顯式儲存按鈕卸載，造成一次locator timeout；後續reload與完整移轉確認資料保留。
3. 最初以ZIP解析原生.atlas檔失敗；依下載檔自身的格式標記與長度欄位讀取原生records，未讀產品原始碼。
4. 四個初始尺寸操作以exact「備註」label定位失敗，因既有textarea內容位於implicit label內。改用實際可見的textarea後八條流程通過；原始attempt1 JSON與截圖留存。
5. 建立第二份備份時，最新備份仍在等待，第一個可下載按鈕屬舊備份；保留native-stale-selection.atlas，等待原本的備份完成後下載正確snapshotRevision23。
6. 額外原生select量測暴露原validator未排除NaN；加入finite判定後回查主流程全部6680筆，仍為0失敗。兩份含NaN的原始測量文本保留，正式JSON以null呈現不可數值化值。

## 代表性證據與維運收尾

| 證據 | 用途 |
|---|---|
| 02-desktop-first.png / 03-mobile-first.png | 正常空白帳號第一眼 |
| 10-complete-today-desktop.png / 11-complete-today-mobile.png | 正常有資料首屏 |
| 07-note-middle-edit.png | 長文中段原生編輯 |
| 390x480-2x-top.png | 短視窗大字首屏 |
| 18-training-320-2x-values.png | 大字組表值與對齊 |
| 19-training-320-2x-title-expanded.png | 長訓練名可展開 |
| 13-offline-after-full-browser-restart.png | 完整關閉後offline-first |
| 15-native-restore-preview.png / 16-restored-home.png | 原生還原預覽與完成後畫面 |

證據根目錄：evidence/v08/atlas-cold-100/。完整尺寸資料在dimension-results.json、home-firstframes.json、strict-core-font-audit.json與逐尺寸JSON。

兩個runtime與Chrome均已關閉，browser driver exit 0。只刪除本輪自有profile、測試DB、runtime與登入碼；原生備份、測量、截圖與報告均保留。未接觸實際使用者DB/env/config，未執行git操作，未使用共享19544。根磁碟觀察為72.87%→72.95%，始終低於80%。

Phase 2尚未開始，以上分數與判斷不受後續技能或競品閱讀影響。
