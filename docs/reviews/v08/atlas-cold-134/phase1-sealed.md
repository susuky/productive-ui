# Atlas cold review 134 — Phase 1 UI 結論封存

**總分：93 / 100。Daily adoption：NO。World-class：NO。**

本次從全新空白帳號開始，獨立創造完整虛構資料並操作產品。記組、長筆記編輯、複製重用、課表關係、原生跨帳號移轉、真正離線冷啟動與離線儲存都完成。唯一扣分是**離線時無法帶走包含筆記、RPE、計畫及關係的完整原生備份**；完成離線修改後，完整備份要求先同步，實際沒有下載檔案。這項 S3 使原先預註冊的必要流程門檻未通過。

評分依據為操作前的 [preregistration.md](preregistration.md)，原始標準、扣分尺度及判定規則保持不變。自訂的兩份完整筆記及所有初始值保存在 [workload.json](workload.json)。本報告是原始 UI 評分，沒有參考其他 review、builder 報告、競品資料、git history、產品或產品 Skill 原始碼。

## 1. 分數與判定

| 原預註冊維度 | 滿分 | 得分 | 扣分 |
|---|---:|---:|---|
| First use and finding work | 12 | 12 | 0 |
| Training entry and completion | 23 | 23 | 0 |
| Narrative and keyboard editing | 15 | 15 | 0 |
| Durability, offline and transfer | 22 | 15 | S3，−7 |
| Daily return, relations and reuse | 13 | 13 | 0 |
| Responsive layout and text access | 15 | 15 | 0 |
| **合計** | **100** | **93** | **−7** |

原尺度：S0＝0；S1＝−1；S2＝−3；S3＝−7；S4＝扣除整個主要維度。一項獨立問題只扣一個主要維度，次生影響不重複扣分。

Daily adoption 的分數門檻為 80，另要求沒有 S4、沒有阻塞記錄／儲存／重開／離線連續性的 S3，且所有必要流程有實際可完成結果。本次分數通過，完整離線原生匯出流程失敗，因此答案為 **NO**。實際離線記錄連續性通過：兩份筆記、全部訓練值與計畫關係能讀回，離線修改能 Save／Reload。

World-class 的分數門檻為 92，另要求沒有 S3／S4、沒有原生移轉未解決的遺失或靜默欄位改動，及必要鍵盤、小視窗、雙倍文字、冷離線流程全部成功。本次仍有一項 S3，因此答案為 **NO**。93 分與兩個 NO 都直接依照事前規則得出。

## 2. 唯一扣分：離線完整原生備份被同步條件擋住

**Finding A134-01｜S3 major｜Durability, offline and transfer｜−7**

完成真正冷離線啟動後，我先讀回完整資料，再離線追加一段筆記、把前蹲第三組重量由 107.5 改成 108.75 kg，實際儲存並 Reload。接著在「資料與設定 → 匯入與備份 → 完整備份」點擊「建立備份」。UI 顯示「請先完成同步並處理衝突，再備份。」下載事件為 0。

初始失敗保存在 [46-offline-native-backup-initial-failure.json](../../../../evidence/v08/atlas-cold-134/46-offline-native-backup-initial-failure.json) 與[截圖](../../../../evidence/v08/atlas-cold-134/46-offline-native-backup-initial-failure.png)。我重新載入頁面，以相同的原生入口再次操作，得到相同結果；[47-offline-backup-clean-repro.json](../../../../evidence/v08/atlas-cold-134/47-offline-backup-clean-repro.json) 與[乾淨重現截圖](../../../../evidence/v08/atlas-cold-134/47-offline-backup-clean-repro.png) 保留完整結果。

重現條件如下：

- Playwright persistent browser 的 offline=True，navigator.onLine=false。
- 兩個原始 owned runtime 都已 exit 0，24268／24269 均關閉。
- 臨時雙倍文字樣式已清除，重現時為 0。
- 同步頁顯示沒有同步衝突。
- 使用可見、啟用中的原生「建立備份」按鈕；兩次皆無下載檔案。

原生 Strength Level CSV 可以離線下載，保存為 [offline-training-atlas-strength-level.csv](../../../../evidence/v08/atlas-cold-134/offline-training-atlas-strength-level.csv)，共 535 bytes、9 個完成組，包含修正後的 108.75 kg。[48-offline-native-csv-result.json](../../../../evidence/v08/atlas-cold-134/48-offline-native-csv-result.json) 記錄 UI 對欄位差異的說明。CSV 欄位包含日期、動作、重量、次數等；兩份長筆記、RPE、原始 IDs、計畫與關係未包含於檔案。完整紀錄的可攜流程因此仍需恢復連線及同步。

我將這個「必要完整離線匯出結果失敗」判為 S3。提示要求處理衝突與實際無衝突狀態的落差，是同一流程的次生影響，沒有額外扣分。離線 CSV 成功也完整保留於結論。

## 3. 實際使用的完整資料與日常流程

使用者為虛構的 Maya Lin 134。初次帳號首頁、開始訓練、搜尋無結果、空課表庫都有可用的下一步。從 UI 我自然選擇開始一堂訓練，輸入長中英標題、日期、時間與時長，再加入前蹲、暫停臥推、坐姿滑輪划船。英文 front squat 搜尋可找到前蹲；不存在的動作搜尋有清楚空結果。

完成訓練 A 日期為 2026-12-04，最後設定為 Asia/Taipei 18:40、64.5 分鐘。原生資料保存 startAt=2026-12-04T10:40:00.000Z、durationSeconds=3870，狀態 completed。

| 動作 | 第 1 組：kg × reps／RPE | 第 2 組 | 第 3 組 |
|---|---|---|---|
| 前蹲 | 62.5 × 8／6.5 | 112.5 × 5／8.5 | 107.5 × 6／8 |
| 暫停臥推 | 72.5 × 10／7.5 | 77.5 × 8／8 | 77.5 × 7／9 |
| 坐姿滑輪划船 | 52.5 × 12／7 | 57.5 × 12／8.5 | 57.5 × 10／9 |

三個動作、九組均實際記錄完成。完成後回到列表、再次打開，內容保留；上下移動動作、Reload、再移回也成功。離線階段刻意把前蹲第三組改為 108.75 kg，其餘資料保持原值。

「重用與更多操作 → 複製這次訓練」建立訓練 B，日期 2026-12-08，Asia/Taipei 12:45、60 分鐘。複製結果保留三動作與九組結構，狀態 active、0/9，並保留來源 session 的 copiedFrom 關係。RPE 在新訓練中作為計畫參照，實際 RPE 尚未記錄；未把原來的完成狀態直接帶入下一次訓練。

我保存原訓練為「Friday three-lift foundation／週五三動作參考」，再建立 2026-12-07 至 2026-12-20 的兩週課表「December consistency — Tuesday and Friday／十二月穩定練習」，將模板排到 2026-12-11。日曆呈現待訓練狀態、母課表名稱及「課表內容 · 版本 1」，展開後能看到有順序的三動作、九組及 RPE。這些關係在全新帳號移轉及離線冷啟動後仍可讀取。

關鍵證據：[03 空白首頁](../../../../evidence/v08/atlas-cold-134/03-empty-home.png)、[06 搜尋空結果](../../../../evidence/v08/atlas-cold-134/06-empty-exercise-search.png)、[10 九組完成](../../../../evidence/v08/atlas-cold-134/10-nine-sets-after-complete.json)、[11 完成後列表](../../../../evidence/v08/atlas-cold-134/11-completed-list.png)、[16 複製訓練](../../../../evidence/v08/atlas-cold-134/16-copied-tuesday.json)、[29 日曆](../../../../evidence/v08/atlas-cold-134/29-plan-calendar-mobile.json)、[45 離線課表關係](../../../../evidence/v08/atlas-cold-134/45-offline-planned-relation.json)。更細的排序、設定與過程結果保存在持續的 [driver.jsonl](../../../../evidence/v08/atlas-cold-134/driver.jsonl)。

## 4. 長筆記、完整鍵盤編輯與重開

兩份筆記是我在操作前自行撰寫的完整中英敘事，涵蓋當次感受、各動作決策、器材準備及下次安排，原始長度分別 1,770 與 2,006 個字元。長標題也以完整中英語意撰寫。

筆記 A 在全文中段，把 “I rushed the transition from bench to row.” 改成 “I prepared the row handle before the final bench set.”；筆記 B 把中段時間 12:15 改成 12:45。兩次都經過實際鍵盤定位、選取、輸入、Undo、Redo、Save 與完整 Reload。保存結果對整個字串做相等比較，A 為 1,781 字元、B 為 2,006 字元，全部相等。不是抽樣比對片段。

[13-note-a-keyboard-full.json](../../../../evidence/v08/atlas-cold-134/13-note-a-keyboard-full.json) 與 [18-note-b-keyboard-full.json](../../../../evidence/v08/atlas-cold-134/18-note-b-keyboard-full.json) 留下整個前後字串及步驟結果。新帳號匯入後再次讀回全文；冷離線時再次讀回兩份全文。筆記 A 的離線附記保存後為 1,844 字元，Save／Reload 後全字串相等，見 [41-offline-note-a-full.json](../../../../evidence/v08/atlas-cold-134/41-offline-note-a-full.json)；B 見 [44-offline-note-b-full.json](../../../../evidence/v08/atlas-cold-134/44-offline-note-b-full.json)。

鍵盤 Tab 的 focus outline 可見，實測為 2px solid rgb(203, 232, 139)。筆記、設定、複製及更多功能均以實際 UI 控制項操作。

## 5. 四種視窗與真正 200% 文字

實際視窗包含 1440×960、390×844、320×568、390×480。每次雙倍文字前，先移除上次臨時樣式、完成 resize／settle，再收集每個 nonroot DOM 元素的原 computed font 與有限 line-height；設定 root=16px、zoom=1，個別乘以 2。normal／auto 沒有填造數值。儲存後重新開啟的筆記編輯器也重新收集原始尺寸，避免舊 DOM 放大結果被重複沿用。

| 狀態 | 視窗 | 原始元素數 | 未知 line-height 數 | 證據前綴 |
|---|---|---:|---:|---|
| 實際 active 記組 | 390×480 | 644 | 21 | 09 |
| A 長筆記編輯中 | 390×844 | 1,250 | 189 | 12 |
| A 保存並 Reload 後新 mount | 320×568 | 1,225 | 189 | 14 |
| 訓練設定 active | 1440×960 | 1,222 | 189 | 15 |
| B 長筆記 pending | 390×480 | 1,321 | 189 | 17 |
| 多位小數，乾淨重現 | 320×568 | 1,170 | 189 | 23／24 |
| 計畫 pending 與重量 active | 390×480 | 970 | 0 | 26／27 |

完整原始 computed 值與放大後幾何資料可從 [53-text200-measurement-index.json](../../../../evidence/v08/atlas-cold-134/53-text200-measurement-index.json) 找到八份逐元素紀錄；每份另有 JSON 快照和實際截圖。

我查看了關鍵截圖。320×568／200% 下，112.5 的 active 欄位完整可見，字體 32px、line-height 51.2px，欄寬約 175.42px，scrollWidth=clientWidth=169、scrollLeft=0。見 [24-clean-multidigit-focused-320x568-200.png](../../../../evidence/v08/atlas-cold-134/24-clean-multidigit-focused-320x568-200.png)。長筆記與儲存控制能透過正常捲動操作；長標題可以展開。這些實際工作狀態沒有重現可扣分的內容裁切或阻塞。

初次 21 截圖的焦點在 resize／文字 reflow 前設定，放大後焦點位置移出可視範圍。我保留 [21 初始畫面](../../../../evidence/v08/atlas-cold-134/21-multidigit-active-320x568-200.png)，從 Reload 的乾淨狀態依序重新放大、再點入真實欄位，得到 23／24 的正常結果；不把 harness 時序造成的畫面計為產品失敗。

## 6. 原生資料移轉：原檔、全新空白帳號、完整逐欄比對

先從原帳號下載完整原生檔案，再於另一個全新 runtime／全新 persistent profile 建立 Maya Transfer 134。空白首頁有圖，之後只用原生 importer 選擇原檔、預覽並確認還原，UI 顯示已還原 34 筆。沒有注入內部資料。

| 產物 | 完整原始檔 |
|---|---|
| 原始 native backup | [original-training-atlas-77e57960-6af2-45fc-9703-ba81410cf84c.atlas](../../../../evidence/v08/atlas-cold-134/original-training-atlas-77e57960-6af2-45fc-9703-ba81410cf84c.atlas) |
| 全新帳號匯入後再匯出 | [imported-training-atlas-acaac0c5-260b-4241-9bed-967e411ca46b.atlas](../../../../evidence/v08/atlas-cold-134/imported-training-atlas-acaac0c5-260b-4241-9bed-967e411ca46b.atlas) |
| 原檔全部欄位 | [original-native-all-fields.json](../../../../evidence/v08/atlas-cold-134/original-native-all-fields.json) |
| 匯入後全部欄位 | [imported-native-all-fields.json](../../../../evidence/v08/atlas-cold-134/imported-native-all-fields.json) |
| 所有原始差異 | [37-transfer-full-raw-differences.json](../../../../evidence/v08/atlas-cold-134/37-transfer-full-raw-differences.json) |

每檔有 1 個 header 及 34 筆 record：3 exercises、2 sessions、6 blocks、18 sets、2 plans、2 plan_versions、1 training_blocks。每筆 ID 與欄位清單另列於 [51-native-record-inventory.json](../../../../evidence/v08/atlas-cold-134/51-native-record-inventory.json)。

比較遞迴檢查所有 keys、型別、完整值與陣列位置，沒有排序、刪除所有權欄位或 normalize。總共 **42 個原始差異**，逐項原值與新值都在差異檔：

| 差異範圍 | 數量 | 實際差異 |
|---|---:|---|
| manifest.id | 1 | 77e57960-6af2-45fc-9703-ba81410cf84c → acaac0c5-260b-4241-9bed-967e411ca46b |
| manifest.ownerId | 1 | a99459de-0db1-4638-8192-91cd57f64948 → d1d8494a-99c1-4a1f-b347-1885f9846658 |
| manifest.createdAt | 1 | 新原生匯出的建立時間，兩個完整值保留於差異檔 |
| manifest.snapshotRevision | 1 | 45 → 34 |
| manifest.entries[0].sha256 | 1 | 原生既有欄位值改變 |
| manifest.entries[0].chunks[0].sha256 | 1 | 原生既有欄位值改變 |
| manifest.checksum | 1 | 原生既有欄位值改變 |
| rows[0].value.ownerId | 1 | 同上列兩帳號的所有權差異 |
| rows[1] 至 rows[34] 的 value.userId | 34 | 每筆紀錄改屬新帳號，逐欄列於原始差異檔 |

**其餘欄位全部相等**：原始 record IDs、每筆 revision、createdAt／updatedAt／deletedAt、完整長標題及兩份長筆記、動作／組的 position、所有數字、日期／時間／時區、copiedFrom、planId／planVersionId／scheduleId、整個 targets 與 program 陣列及其順序均保留。所有權差異為明列結果，不把它們抹掉後宣稱檔案完全相同。產品原生已有的校驗欄位僅原樣列入比較，沒有新增或計算任何 hash／checksum／fingerprint。

操作證據：[31 新 runtime 空白頁](../../../../evidence/v08/atlas-cold-134/31-fresh-runtime-blank.png)、[32 原生預覽](../../../../evidence/v08/atlas-cold-134/32-native-import-preview.png)、[34 還原完成](../../../../evidence/v08/atlas-cold-134/34-native-import-settled.json)、[35 匯入後完整訓練欄位](../../../../evidence/v08/atlas-cold-134/35-imported-session-a-fields.json)。

## 7. 真正冷離線與修改後資料完整性

先關閉兩個 owned browser contexts 及 Playwright，終止兩個 owned runtime，確認兩個 process exit 0、兩 port 關閉、owned profile 的 browser process 清單為空。[38-cold-offline-lifecycle.json](../../../../evidence/v08/atlas-cold-134/38-cold-offline-lifecycle.json) 記錄這些實際狀態。

接著重新啟動一個 persistent browser，沿用原本資料 profile，啟動選項 offline=True；初始頁為 about:blank，第一次產品導航即離線。應用成功呈現紀錄、進行中訓練及進展資訊，見 [39 首次離線導航](../../../../evidence/v08/atlas-cold-134/39-cold-offline-first-navigation.png)。

完成的離線檢查如下：

- 三動作九組的重量、次數、RPE 與原有 UI 欄位逐一相等：[40-offline-full-training-fields.json](../../../../evidence/v08/atlas-cold-134/40-offline-full-training-fields.json)。
- 兩份筆記全文相等；A 的離線附記經 Save／Reload 後全文相等，B 未變。
- 重量 107.5 → 108.75，點擊「儲存修改」，Reload 後仍為 108.75：[43 保存重開](../../../../evidence/v08/atlas-cold-134/43-offline-training-saved-reloaded.png)。
- 2026-12-11 的待訓練計畫、母課表關係及版本內的全部組次可讀：[45 關係](../../../../evidence/v08/atlas-cold-134/45-offline-planned-relation.json)。
- 原生完整備份失敗，原生 CSV 成功，詳見唯一扣分。

保留全部離線失敗後，我只重啟 owned runtime A、恢復瀏覽器連線，透過 UI「立即同步」至「已同步」，再建立並下載原生備份，驗證離線修改的最終資料。

[postoffline-online-recovery-training-atlas-6acf1206-1fa2-488c-ae43-355834eb3b88.atlas](../../../../evidence/v08/atlas-cold-134/postoffline-online-recovery-training-atlas-6acf1206-1fa2-488c-ae43-355834eb3b88.atlas) 是**恢復連線後**下載的檔案。完整原始欄位在 [postoffline-online-recovery-native-all-fields.json](../../../../evidence/v08/atlas-cold-134/postoffline-online-recovery-native-all-fields.json)，與最初檔案的 [18 個逐欄差異](../../../../evidence/v08/atlas-cold-134/49-postoffline-online-recovery-full-raw-differences.json) 全部保留：

- 12 個 manifest 差異：id、createdAt、snapshotRevision 45→47、mode full→incremental、entries[0].byteLength、entries[0].sha256、entries[0].chunks[0].sha256、entries[0].chunks[0].byteLength、newBytes、totalBytes、checksum、新增 parent（含原生 id／checksum）。
- Session A 的 revision 4→5、updatedAt、完整 note 共 3 個差異。note 精確等於預期的 1,844 字元。
- 前蹲第三組的 revision 1→2、updatedAt、weight 107.5→108.75 共 3 個差異。
- 其餘所有 raw fields、IDs、陣列順序、關係、筆記 B、未編輯數值完全相等。

這份線上恢復檔仍包含 34 筆 records。它證實兩次離線編輯能完整同步，沒有改寫離線完整備份失敗的原始結論。

## 8. 保留的失敗與 harness 排除

所有原始 command、輸出、失敗與後續觀察保留於單一 [driver.jsonl](../../../../evidence/v08/atlas-cold-134/driver.jsonl)。五個 driver exception 另原樣保存為 [50-retained-driver-failures.json](../../../../evidence/v08/atlas-cold-134/50-retained-driver-failures.json)。

| 初始失敗 | 後續觀察與歸類 |
|---|---|
| 九組操作後等待不存在的「儲存」按鈕逾時 | 每組已實際記錄；完成／重開／原生資料確認九組全部保存。Harness 對自動提交的錯誤假設，S0。 |
| 完成訓練後立即尋找「當日筆記」逾時 | 完成操作導回列表；打開紀錄後筆記入口正常。Harness 對當前頁面的錯誤假設，S0。 |
| Mobile 尋找 accessible name「更多」逾時 | 真正 accessible name 為「更多功能」，UI 入口正常。Locator 不符，S0。 |
| 首次以 UTF-8 直接讀取 .atlas 產生 decode error | 原始 binary 檔已完整保存；依下載檔本身的容器結構讀出 manifest 與資料後，原生 importer 還原成功。分析工具錯誤，S0。 |
| 離線點擊訓練導覽後立即找 A 標題逾時 | 導覽會返回進行中 B；使用頁面可見「返回列表」再選 A 成功，冷離線完整資料可讀。Harness 未等待路由狀態，S0。 |
| 21 號放大截圖焦點移出視區 | 放大後從乾淨狀態點入實際欄位，24 號完整顯示 112.5。Reflow／focus 時序，S0。 |
| 匯入帳號首次建立備份後即導離，未觀察到 job | 保留原命令；回到 UI 確認無 pending job 後，再次明確建立、等到可下載才下載成功。沒有把不確定 mutation 逾時直接當成功。 |
| 離線完整備份 0 下載 | clean reload 後重現，屬唯一 S3 產品結果。 |

WebCodex 初始 absolute cwd 參數被拒絕、工具環境沒有 TextEncoder、一次 JSON packet 解析錯誤等操作準備結果保留於工具對話。它們沒有造成產品資料修改，也沒有計入產品扣分。所有後續 driver packets 均遵循 UTF-8 小於 3950 bytes，長 script 以新檔載入；WebCodex 延遲僅追蹤同一 process／job。

## 9. 封存與停止點

Phase 1 的結論於本檔建立時封存：**93／100、Daily adoption NO、World-class NO、唯一 A134-01 S3 −7**。沒有改寫事前 rubric，沒有重寫原始分數。

最終 [52-final-owned-environment-closed.json](../../../../evidence/v08/atlas-cold-134/52-final-owned-environment-closed.json) 確認原 runtime A／B 及恢復用 runtime A 全部 exit 0；24268／24269 關閉；owned browser process 清單為空。root filesystem df -P / 為 76%。單一 driver 已 completed／exit_code=0／has_more=false，完整工具回執保存於 [54-driver-completion.json](../../../../evidence/v08/atlas-cold-134/54-driver-completion.json)。

原始證據保留。未修改產品、未 stage／commit、未停止 shared19544、未操作 actual Atlas／Kanso 服務。Phase 2 未開始。
