# Training Atlas 381 — 獨立產品驗收

## 判斷

**綜合 8.19／10。我願意每天用它記錄英文或繁中訓練；固定候選未達世界級 UIUX 門檻。**

產品已形成清楚、可辨認的訓練工具：森林綠與萊姆色的主視覺、強烈的標題字體、實際重量優先的記錄表格，以及能跨離線、全關閉、完整備份和新帳號延續的資料體驗。最需要補齊的是精細互動、窄螢幕大字選單與語系完成度。完整資料保留是本次最強項。

候選固定為 .artifacts/actual-refinement-369/after；本次只操作自己的 candidate 副本、全新 profiles、本機帳號及 runtime。候選來源未修改，正式 Training Atlas／Kanso 唯讀。沒有讀作者 DELIVERY、COMPARISON、其他 reviewer 分數或對比診斷來決定評分。Skill 採用本身由另一位操作者評估。

## 預先封存門檻與分數

00-precommitted-rubric.json 在 UI 使用前封存：綜合至少 9.0、每一軸至少 8.5、零 critical failure 才稱世界級。最終數字封存於 10-final-scores-sealed.json。

| 項目 | 權重 | 分數 | 判斷依據 |
|---|---:|---:|---|
| 視覺完成度 | 20% | 8.3 | 主視覺有識別度、重量階層清楚；繁中側欄、320px 換行及局部留白仍有明顯粗糙處 |
| 日常訓練體驗 | 25% | 8.4 | 從既有模板記錄、歷次數值、Finish、Notes、Analysis 與九堂計畫都完成；多週安排的重複編輯仍費力 |
| 互動與控制 | 20% | 7.8 | 鍵盤、觸控、保存與回讀可靠；連續輸入的原生 Undo 分組造成可感知摩擦 |
| 適應性與包容性 | 15% | 7.0 | 兩種大字主表單可用；320/root200 開啟動作選單後文字裁切，日語健康頁大量英文，320 Analysis 標籤碎裂 |
| 資料延續與掌握 | 20% | 9.1 | 真正 whole cold、離線新增工作、兩次原生空白還原、全部 record/header/media bytes 比較通過 |
| **加權結果** | **100%** | **8.19** | 世界級門檻未達 |

第一眼原始分數永久保留：

| 狀態 | 原始分數 |
|---|---:|
| 空白工作區 | 8.0 |
| 完整資料 1440px | 8.6 |
| 完整資料 390px | 8.2 |
| 完整資料 320px | 7.9 |
| 完整資料第一眼綜合視覺 | 8.3 |

01-empty-first-impression.json、04-full-first-impression.json 保留最初文字、分數及截圖。空白介面初次載入時短暫出現的稀疏 shell 也保留，沒有用後來穩定畫面覆蓋。

## 具體扣分

### 1. 320px、root 200% 的動作選單確實裁切

以鍵盤 Enter 開啟 Barbell Squat 的 More actions，再執行完整 root200 量測。字級與數值行高完整放大兩倍，五個選項的實際矩形均為 x = -175.796875、width = 407、right = 231.203125。選單左半超出畫面，Move down、Images and videos、Change exercise、Pair in a superset、Delete exercise 的文字被裁切。

這是本次最明確的大字適應性失敗。一般 workout 主表單及 Session More 沒有同樣的溢出；動作選單需要單獨修正寬度與定位。原始閉合選單的尺寸旗標先保留，最後以真正開啟後的畫面確認，未把它直接當成量測誤報。

證據：screens/73-exercise-menu-root200-320.png、exercise-menu-root200-320.json；對照 open-menu-root200-320.json。

### 2. 長 Notes 的原生 Undo 分組不自然

同一 Chrome、同樣的連續鍵盤輸入，產品 Notes 第一次 Undo 留下新增段落開頭，第二次單行輸入試次只刪掉最後一個句號；空白原生 textarea 對照能一次撤銷整句。Redo 能精確恢復全文，保存與 reload 也保持完整。

單次 insertText 的整段輸入在兩種文字放大、Chrome200 與真離線狀態都能精確 Undo／Redo。因此觀察指向連續輸入的 Undo 分組摩擦，沒有觀察到文字遺失。長文使用者會反覆碰到這個控制成本。

證據：notes-native-undo-redo.json、notes-native-undo-redo-second.json、native-textarea-control.json、05-notes-undo-observation.json。最初把它歸因於換行分組的解釋也保留，後來的對照結果已在封存文件中更正。

### 3. 日語健康介面的語系完成度不足

切換日語並保存後，穩定畫面仍顯示 Health monitor、Vitals、Stress monitor、Sleep stages、Energy、Stress distribution、Health sections 等英文；握力表單標題是 Log grip strength，內部日期／單位／左右手欄位則為日文。繁中握力表單的對應內容完整可讀。資料中的健康空白值沒有被當成產品失敗。

證據：screens/41-health-japanese-settled.png、42-health-japanese-grip.png、38-health-zh-grip.png 及完整 aria。

### 4. 局部排版還沒達到一致的精細度

320px Analysis 的 Barbell Squat 系列標籤被拆成單詞碎片；空白繁中側欄的「課表」在仍有側欄空間時垂直堆疊。390／320 Today 的進行中課程卡明確突出主工作，但長名稱、右側重量與趨勢控制之間的配置還不夠從容。離線時 Coach reviews 的整塊紅色訊息也讓正常離線狀態顯得過度緊張。

證據：screens/29-analysis-320-viewport.png、03-empty-settled-1440.png、14-full-first-today-390.png、15-full-first-today-320.png、47-whole-cold-first-page.png。

## 完成的實際成果

### 線上新訓練：Cedar morning — deliberate lower practice · 381

48 分鐘、十組，實際填入重量／次數／RPE 並按各組 Log、觸控 Finish，重新載入後三十個欄位逐值一致。

| 動作 | 組數 | 重量 | 次數 |
|---|---:|---:|---:|
| Barbell Squat | 3 | 62.5 kg | 5 |
| Romanian Deadlift | 3 | 52.5 kg | 8 |
| Dumbbell Rear Lunge | 2 | 每手 12 kg | 8 |
| Dumbbell Standing Calf Raise | 2 | 每手 10 kg | 12 |

長 Notes 保存動作觀察、器材設定、節奏、休息與下次到場的具體提示。完整原始文字、新增段落與每一次 Undo／Redo 的完整值都保留在證據中。

Analysis 使用了原生鍵盤 metric 選擇、期間選擇與 Values 展開。新 squat 訓練在表中顯示三組、十五次與四捨五入後 938 kg·reps。Plans 實際閱讀既有週次與日期；Health 實際切換日期及英／繁中／日語表單。

### 真正離線新訓練：Cedar field — offline upper return · 381

先關閉整個 Chrome、server wrapper／Node 與 Xvfb，確認已列出的所有 PID 消失及 27220／27221 關閉。再啟動新的 Chrome process，初始 URL 為 about:blank，離線在第一次 app 導航之前生效；server 全程關閉。

離線完成 36 分鐘、十組上肢記錄：Bench Press 三組 37.5kg×8，Dumbbell Incline Row 三組每手17.5kg×10，Shoulder Press 兩組每手10kg×8，Face Pull 兩組12.5kg×12。完整 Notes 原生 Undo／Redo、reload、觸控 Finish、所有三十個欄位回讀及原生完整匯出均成功。

證據：whole-cold-all-closed.json、whole-cold-crashpad-check.json、whole-cold-before-first-navigation.json、offline-notes-native-history-reload.json、offline-workout-full-readback.json。

### 兩次還原間的新成果

新建 Cedar December — consistent mornings · 381：2026-12-14 起三週，每週三堂，共九堂已排日期的課程。每堂兩個動作，每個動作三組，包含實際重量與次數，完整計畫 Notes 亦以 UI 讀回。

把這份新課表的原始參考圖附在本次下肢課程，檔案原始 76,269 bytes 與原生備份內 bytes 完全相同。另新增一段尚未提交的下一次訓練 Notes，關閉與 reload 後全文一致，第二次還原後也以 UI 實際讀回。

證據：between-restores-program-expected.json、screens/60-new-three-week-plan-reloaded.png、new-reference-original-bytes-proof.json、between-restores-unsaved-note-reload.json、second-restore-new-draft-ui-readback.json。

## 原生資料全量結果

| 階段 | Records | 附件 | 草稿 |
|---|---:|---:|---:|
| 原始完整候選輸入 | 233 | 4 | 7 |
| 新線上下肢工作後 | 248 | 4 | 7 |
| 新真離線上肢工作後 | 263 | 4 | 8 |
| 第一個真正空白 recipient | 0 | 0 | 0 |
| 第一次還原後 | 263 | 4 | 8 |
| 三週課表、參考圖及新草稿後 | 284 | 5 | 9 |
| 第二個真正空白 recipient | 0 | 0 | 0 |
| 第二次還原後 | 284 | 5 | 9 |

兩個 recipient 在匯入前都先使用原生完整備份匯出，檔案各 851 bytes，解碼為零 record、零媒體及空草稿。第一輪與第二輪都以新 profile、新本機帳號、新 runtime 執行。

兩次嚴格比較的所有 record 完整值、header 完整值、媒體原始 bytes 和 record 集合均一致。跨帳號 owner 轉換明列，轉換前的全部欄位差異亦保存。manifest 的匯出時間、識別值與既有格式欄位差異沒有刪掉。

從最初 233 筆到最終 284 筆，零原始 record 刪除。原始三份 plan drafts 與四份 session note drafts 的每個完整值均保留；新增兩份 session note drafts 後共九份。原始四個附件逐 byte 一致，新增參考圖也逐 byte 一致。

原始 preferences 有兩個明列差異：revision 1→4、updatedAt 改為三次語系保存後時間。語系最終回到 English，其餘原始 record 完整值在明列帳號轉換後相同。所有原始與新增記錄、草稿及媒體解碼材料都保存在 decoded/。

最終原生檔：downloads/07-recipient2-restored-full.atlas，488,555 bytes。資料比較：restore1-every-value.json、restore2-every-value.json、original-to-final-all-fields.json、original-and-new-full-retention.json。

## 尺寸、文字與輸入覆蓋

Workout 與長 Notes 各完成 1440×900、390×844、320×740，配合 normal、root200、body200-fixed-root，共十八個狀態。每個狀態保留全元素字級／數值行高／appearance 的原值、要求值與實值、完整控制項矩形、viewport/full screenshots、aria。

首次放大量測沒有字級、行高或 appearance mismatch；CSS zoom 全程為1。編輯後新增的 Saved status 節點曾讓 observe 報 incomplete，原始報告保留；再次穩定量測另有完整收據，沒有把原始 false 改寫為 true。真正開啟後的 exercise menu 裁切則列為產品失敗。

Chrome 原生 Ctrl+plus 到200%：DPR2、root字級16px、CSS zoom1，實際CSS viewport720×450；Notes 原生 Undo／Redo、鍵盤保存及回讀成功。改變 outer window 的其他試次仍為720 CSS px，原始命名保留，06-measurement-corrections.json 明列正確尺寸。

觸控使用 Chrome touch events，包含手機 Notes 保存及 Finish；鍵盤包含原生文字歷史、選單 Enter、Analysis 下拉選項及 Save notes。沒有用 CSS zoom 假裝文字放大。

## 原始失敗與工具更正

所有第一次失敗都保留在 actions.jsonl、原步驟程式與原截圖。主要工具更正如下：

- 首次等 Playwright download 事件逾時：實際是原生 showSaveFilePicker；沿同一個 OS dialog 完成保存，沒有重複匯出。
- 匯入後仍使用繁中 locator：匯入設定已切為英文，實際還原完成。
- 首次文字 helper 在 Node context 呼叫：window undefined，改成 page.evaluate，前次錯誤保留。
- 還原成功狀態 exact locator 少句號：唯讀確認100%完成後繼續，沒有重做 import。
- 附件預覽的 decorative img 無 accessible img role：實際有具名 Preview attachment button，檔案已存在；按具名入口後完整圖片可讀。
- Program notes 在 dialog 外層，原先只查 main 的文字：以真正 Program notes dialog 完整讀回更正。
- 相同 URL 導航保留了附件 dialog；原生關閉 preview，再關閉 attachments，繼續選單檢查。
- 閉合選單的量測旗標最終以真開啟確認，exercise menu 真失敗、Session More 無溢出。

產品的 Undo 分組、日語混雜、窄螢幕圖表標籤與 root200 動作選單裁切沒有被歸類成工具錯誤。

## 重跑與封存

REPLAY.md 提供完整入口、三種全新 workspace 模式、原生檔、全值比較命令、原始逐步路線及證據索引。replay-launch.mjs 以單一 controller 擁有自己的 server／browser／Xvfb，正常退出時保存 trace 及關閉收據。語法檢查與實際重跑結果保存在 replay-syntax-check.json、replay-execution-proof.json。

原始大 trace：main-online-trace.zip、whole-cold-offline-trace.zip、restore1-and-new-plan-trace.zip、restore2-final-trace.zip。完整 screenshot／aria、所有原生下載、原始歷史、所有草稿、新增媒體以及當時 profile/runtime 都保留。

最終程序清理證據在 final-owned-processes-closed.json；controller drain 與退出在 controller-exit.json。原分數、失敗、原始大 trace 與未完成草稿均不會因後續作者修正而覆寫。
