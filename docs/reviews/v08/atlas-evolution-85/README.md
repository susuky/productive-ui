# Atlas evolution 85 — 修正交付與實際證據

## 結果

四項修正已完成，候選以最後實測建置封存。最短兩種螢幕在真正 2× 文字下，第一組重量與次數完整露出於底部導覽上方；營養頁教練入口移入既有工具列；完整備份還原先呈現「已還原 12 筆紀錄。」；CSV 的完整按鈕文字在原有容器內換行。

原生中段編輯、Undo / Redo、明確 Save、reload、43 個餐點表單欄位、全欄位備份往返與整個瀏覽器關閉後離線首次導航皆有實際執行證據。最後一份建置的入口為 **/assets/index-D_M9mHdo.js**。

| 交付物 | 位置 |
|---|---|
| 唯一封存建置 | /home/nvidia/ping/productive-ui/.artifacts/atlas-evolution-85/dist-frozen |
| 精確 10 檔前端 manifest | [frontend-manifest.json](frontend-manifest.json) |
| 完整變更 patch | [source.patch](source.patch) |
| 所有完整修改前檔案 | /home/nvidia/ping/productive-ui/.artifacts/atlas-evolution-85/source-before |
| 所有完整修改後檔案 | /home/nvidia/ping/productive-ui/.artifacts/atlas-evolution-85/source-after |
| 交付時 actual 的完整 10 檔快照 | /home/nvidia/ping/productive-ui/.artifacts/atlas-evolution-85/actual-at-handoff |
| 建置檔案清單 | [frozen-build-manifest.json](frozen-build-manifest.json) |
| 機器可讀結果 | [checks.json](checks.json) |
| 同內容前後圖 | [comparison.html](comparison.html) |
| 重播方法與原始批次 | [REPRODUCE.md](REPRODUCE.md) |

封存時間、來源完整路徑、檔案大小與所有檢查結果均保存於上述 manifest。建置共 3,000 個檔案，其中 2,658 個靜態媒體沿用既有 hardlink；最後實測 dist 直接 rename 為 dist-frozen。[封存及清理原始結果](../../../../evidence/v08/atlas-evolution-85/08b-worker-output.log)

### 整合時的當前來源差異

交付前唯讀比對 10 份 actual 檔案，9 份仍等於本輪完整 preimage。**App.tsx 已有同期 signedOut、startup session 與 logout 更新**，完整差異保存於 [actual-drift.patch](actual-drift.patch)。本輪對 App.tsx 的改動只有在既有 topbar-actions 插入 nutrition-shell-coach-anchor 的一個 hunk；整合時採用 source.patch 的該 hunk，保留現有登入／登出更新。

同次比對也記錄了 9 個本輪 patch 以外的同期 actual 更新：ActivityController.tsx、GalaxyWatchConnection.tsx、TodayOverview.tsx、app-release.ts、daily-health.ts、health-provenance.ts、presentation.ts、wellness.ts、Wellness.tsx。它們的候選來源維持薄候選建立時的內容。完整 370 檔比對清單及上述差異見 [08-current-source-comparison.json](../../../../evidence/v08/atlas-evolution-85/08-current-source-comparison.json)。

actual 的 source、DB、backend、config、Git 與部署寫入數為 0。cold82 的封存檔及分數維持原樣；下一輪品質判定交由 fresh reviewer。

## 1. 訓練首屏：把日期與狀態放回既有指令區

日期、儲存狀態與恢復入口原先分散在標題下方和指令區，真 2× 文字時增加了重複垂直資訊。現在日期與既有儲存動作共享 workout-command-bar；手機的重複狀態保留可存取文字，畫面仍有全域同步入口。存在待存修改時，原生「儲存修改」按鈕保持可見，原有 handler、data-ux-action 與狀態焦點位置保留。

恢復入口使用 44 px 的既有 details / summary 控件，關閉時呈現圖示，開啟後呈現完整標題、現有恢復資料與操作。筆記保留明確 aria-label、title 與原生開啟動作。SessionTitle 的原有完整名稱、展開／收合功能與作者內容保留；兩種短螢幕均實際操作完整標題展開及長筆記 Save。

正常 desktop / phone 構圖先與 exact78 baseline 配對截圖，再調整指令排列和短屏間距。文字的變化只有 metadata 從既有短屏 11 px 回到 12 px；作者標題、筆記與核心輸入字級沒有縮小。[修改前後原始 patch](source.patch)

### 首組實際幾何位置

下表是相同 cold82 紀錄、展開相同兩個動作、fresh navigation 後的 DOM 量測。單位為 CSS px；數值四捨五入至小數點後兩位。

| Viewport | 文字 | Baseline 重量欄頂端 | Candidate 重量欄頂端 | Candidate 重量欄底端 | 底部導覽頂端／內容下界 |
|---|---:|---:|---:|---:|---:|
| 1440×960 | 1× | 291.13 | 271.16 | 315.16 | 960.00 |
| 1440×960 | 2× | 416.75 | 371.19 | 436.39 | 960.00 |
| 390×844 | 1× | 322.89 | 315.39 | 359.39 | 778.81 |
| 390×844 | 2× | 455.03 | 360.63 | 425.83 | 759.59 |
| 320×568 | 1× | 337.77 | 287.39 | 331.39 | 502.81 |
| 320×568 | 2× | 488.63 | 399.03 | 464.23 | 483.59 |
| 390×480 | 1× | 299.39 | 279.39 | 323.39 | 414.81 |
| 390×480 | 2× | 409.58 | 310.39 | 375.59 | 395.59 |

320×568 的 2× 重量欄上移 89.59 px，390×480 上移 99.19 px；重量與次數均完整位於導覽上方。兩個短屏的 RPE 按原有卡片流向排列在下一行，位置分別為 y=514.33–573.33 與 y=425.69–484.69，使用原生垂直捲動操作。正常尺寸的三個欄位在同一列。最後建置再次驗證兩個短屏的重量與次數位置。[完整配對矩陣](../../../../evidence/v08/atlas-evolution-85/04-matrix-result.json) · [精修後 16 格矩陣](../../../../evidence/v08/atlas-evolution-85/04c-matrix-result.json) · [最後建置短屏重播](../../../../evidence/v08/atlas-evolution-85/05f-settings-matrix-result.json)

## 2. 營養教練：使用既有工具列

desktop 入口放入營養標題的既有 actions；760 px 以下放入已存在的 shell topbar-actions。空 anchor 不占空間，入口沒有額外建立整列。PageCoach 同步監聽既有 lazy route DOM 與 viewport media query；resize 時選擇對應位置。

四種 viewport、正常／2× 共 8 格營養候選量測，入口與主要內容控制項的交集數皆為 0。1440×960 使用 page-coach-anchor，三種手機尺寸使用 nutrition-shell-coach-anchor。另實際在 desktop、正常 phone、兩個短屏 2× 開啟及關閉教練入口，原有開啟動作均完成。最後建置再跑兩個短屏 2×，同樣無量測到的內容遮擋。[矩陣與 anchor](../../../../evidence/v08/atlas-evolution-85/04c-matrix-result.json) · [已完成的入口操作紀錄](../../../../evidence/v08/atlas-evolution-85/05-semantics-result.json)

本輪的隔離 runtime 使用 CODEX_ENABLED=false；入口與 modal 操作有執行，模型生成回應未列入測試結果。

## 3. 還原完成：先呈現恢復的紀錄

成功還原後，在使用者剛操作的還原區域顯示 **「已還原 12 筆紀錄。」**。有附件時加入實際附件數，0 附件時省去該項。原生「還原詳情」保留備份日期、已驗證區塊，以及實際有附件時的附件進度；列表的 0 附件摘要也省去。選檔階段仍提供原有選取備份資訊。

baseline / candidate、四種 viewport、正常／2× 共 16 格完成狀態截圖保留；candidate 的詳情均實際開啟。最後建置再經一個全新空白帳號完整還原，在 390×480 真 2× 顯示上述紀錄數及可展開詳情，document 不橫向溢出。英文完成文案處理 record / records、attachment / attachments 的單複數。[最終還原截圖](../../../../evidence/v08/atlas-evolution-85/transfer-final-390x480-2x-restore.png) · [詳情截圖](../../../../evidence/v08/atlas-evolution-85/transfer-final-390x480-2x-restore-details.png) · [全欄位往返](../../../../evidence/v08/atlas-evolution-85/06-native-roundtrip-all-fields.json)

實際 UI 備份 fixture 為 12 筆、0 附件。原有 backup domain tests 包含媒體流程並通過；本輪 UI 證據的附件數為 0。

## 4. Settings CSV：保留完整文字，於原容器內換行

在還原檢查時實際發現 phone 真 2× 的 Settings document 寬度達 416 px；主要越界來源為「下載 Strength Level CSV」，WHOOP 按鈕也超出窄容器。取得範圍擴充後，Settings.css 在現有 settings-data-grid / button-row 的按鈕上設定 min-inline-size:0、max-inline-size:100%、white-space:normal、overflow-wrap:anywhere。既有按鈕群保留原位置及完整文字。

| Viewport / 文字 | Baseline document 寬 | Final document 寬 | Baseline CSV 按鈕寬 | Final CSV 按鈕寬 |
|---|---:|---:|---:|---:|
| 1440×960 / 1× | 1425 | 1425 | 220.55 | 220.55 |
| 1440×960 / 2× | 1425 | 1425 | 383.09 | 383.09 |
| 390×844 / 2× | 416 | 375 | 383.09 | 309 |
| 320×568 / 2× | 416 | 305 | 383.09 | 239 |
| 390×480 / 2× | 416 | 375 | 383.09 | 309 |

document 寬度中的 15 px 差額為此次 Chromium 的捲軸空間。最後建置的 8 格 Settings 候選全部通過：無 document 橫向溢位、CSV 按鈕在 viewport 內、完整 label、2× 字級與 native appearance 協定。390×480 真 2× 也實際點擊下載，產出 376 bytes 的 training-atlas-strength-level.csv。[最後矩陣](../../../../evidence/v08/atlas-evolution-85/05f-settings-matrix-result.json) · [實際 CSV](../../../../evidence/v08/atlas-evolution-85/native-strength-level-export.csv)

## 資料與原生操作

### 完整資料

沿用 cold82 自主建立的完整多語紀錄：2026-12-06 的訓練、2 個動作、2 個 block、6 組、1 筆全日飲食，共 12 筆紀錄；所有順序、ID、關聯、日期、時間、單位與自由文字均保留。

深蹲三組為 62.5×8 / RPE 7、65×7 / RPE 8、65×6 / RPE 8.5。臥推三組為 40×10 / RPE 7、42.5×8 / RPE 8、42.5×8 / RPE 8。餐點為 2,225 kcal、蛋白質 160 g、碳水 250 g、脂肪 65 g，含完整原生欄位及自由筆記。[原始 fixture](../../../../evidence/v08/atlas-evolution-85/replay-source/authored-fixture-v2.json) · [fixture state](../../../../evidence/v08/atlas-evolution-85/replay-source/fixture-state.json)

### 中段編輯、Save 與 reload

在原來 5,381 個 Unicode codepoints 的筆記中間，於「13. 晚餐」前插入 101 個 codepoints 的繁中／英文／日文段落。原生鍵盤 Undo 回到逐字相同的原文；Redo 回到逐字相同的 5,482 字元全文；再以原生 Save、重新載入確認全文一致。句尾、空行、符號、長 token 與原本內容全部保留。

RPE 也透過原生控件從 7 改為 7.5，明確點擊可見 Save，reload 得到 7.5；之後還原為 7，再 Save / reload。餐點實際 Save 後的全部 43 個表單值與 Save 前逐項一致。兩種短屏真 2× 又完成完整標題、全文筆記與所有餐點欄位的原生 Save。[中段編輯／Undo／Redo](../../../../evidence/v08/atlas-evolution-85/05-native-middle-edit-undo-redo.json) · [筆記 Save／reload](../../../../evidence/v08/atlas-evolution-85/05-native-note-save-reload.json) · [43 欄 DOM 與值](../../../../evidence/v08/atlas-evolution-85/05g-dialog-inspection.json) · [短屏表單操作](../../../../evidence/v08/atlas-evolution-85/05h-semantics-result.json)

### 原生完整備份 → 空白帳號 → 原生再匯出

最後建置經 UI 建立並下載 .atlas，匯入新 runtime / 新帳號，再由 UI 建立並下載新的 .atlas。兩邊都保留原始檔與完整解析內容。

| 比較項 | 實際結果 |
|---|---:|
| Source / target 紀錄數 | 12 / 12 |
| Source / target scalar fields | 1,098 / 1,098 |
| 逐字 record 欄位差異 | 12 |
| 明確列出的新帳號 userId remap | 12 |
| 其他 record 欄位差異 | 0 |
| 使用者 data payload 差異 | 0 |
| Record IDs、關聯、陣列與紀錄順序 | 一致 |
| 比對排除欄位 | 0 |

原生封裝也完整比對，52 個差異逐項列出，包含新匯出識別、時間、owner、snapshot revision 與原生封裝中繼資料。source → target 的使用者資料差異為 0；original cold82 → 85 的使用者 payload 差異只有上述 101 字元中段新增。原生操作造成的 session、RPE 回復及 meal revision / updatedAt 變化同樣保存在 raw 結果。

[Source 原生檔](../../../../evidence/v08/atlas-evolution-85/native-export-candidate.atlas) · [Target 原生檔](../../../../evidence/v08/atlas-evolution-85/native-export-transfer.atlas) · [每個欄位與原生封裝差異](../../../../evidence/v08/atlas-evolution-85/06-native-roundtrip-all-fields.json)

### 整個瀏覽器關閉後，第一次導航前離線

先在線上暖機 final candidate 的訓練與營養頁，確認 Service Worker controller；追蹤該 profile 的 9 個 Chromium 程序後，關閉整個 persistent browser，確認 9 個 PID 全部結束、profile 程序數為 0。重新 launch 後，初始頁只有 about:blank，先設定 offline=true，才執行首次產品導航。

離線首次導航讀到全部 6 組數值與 5,482 字元完整筆記；透過原生導航進入營養、切換前一日空白狀態，再返回原日期餐點。共 62 個成功 response 由 Service Worker 提供，其中包含 final index-D_M9mHdo.js。4 個 config / auth 網路要求的 ERR_INTERNET_DISCONNECTED 留在原始記錄中。最後關閉後 profile 程序仍為 0。[完整離線流程、PID 與 responses](../../../../evidence/v08/atlas-evolution-85/07-whole-browser-cold-offline.json)

## 量測協定與執行範圍

Viewport 為 1440×960、390×844、320×568、390×480；每格正常或真 2× 前先 fresh navigation。真 2× 先讀取每個非 root DOM 元素的 computed fontSize 與 numeric lineHeight，再將它們逐一乘 2；root 維持 16 px、zoom 維持 1、native appearance 前後相同。每次先讀完所有原值再寫入，避免繼承加倍或重複倍增。原始逐元素紀錄與 screenshot JSON 保留於每格 evidence。[實際使用的 scale_text](../../../../evidence/v08/atlas-evolution-85/replay-source/harness85.py)

已執行的主要矩陣包含：首輪 baseline / candidate 訓練與營養 32 格、精修 candidate 16 格、baseline / candidate 還原 16 格、最後 build 的 baseline / candidate Settings 16 格、最後 build 兩個短屏的訓練與營養 4 格，以及完整表單與 cold offline 個別流程。最後兩個 source 改動為 Settings 按鈕換行及還原英文單複數，重跑範圍集中於實際影響頁面。

## 建置與測試

| 階段 | 實際執行 | 結果 |
|---|---|---|
| 03c | 6 個既有 affected test 檔 | 64 / 64 通過 |
| 03c | typecheck、build | exit 0 / 0 |
| 04b2 | 訓練階層與原生儲存相關測試 | 31 / 31 通過 |
| 04b2 | typecheck、build | exit 0 / 0 |
| 05i | backup polling UI test | 1 / 1 通過 |
| 05i | 最後 typecheck、最後 build | exit 0 / 0 |
| 05f | 最後 build 的 CSV + 兩個短屏關鍵流程 | 全部通過 |
| 06f | 原生全欄位 empty-runtime 往返 | exit 0 |
| 07b | whole-browser cold offline | exit 0 |
| 08b | source 交付快照、封存、owned cleanup | completed |

原有 training-mobile-hierarchy 測試有兩項在原始 preimage 即失敗：期待已不存在的 training-save-bar，以及期待按鈕可見文字為「儲存修改」，而目前原生按鈕以 aria-label 表達該名稱。薄候選中的測試改以現有 data-ux-action、ready fixture 與 accessible status 檢查相同語義；完整原測試、baseline 8/10 結果與 [測試適配 patch](affected-test-adaptation.patch) 均保存。frontend manifest 的 10 檔不含測試檔。[03c gate](../../../../evidence/v08/atlas-evolution-85/03c-build-result.json) · [04b gate](../../../../evidence/v08/atlas-evolution-85/04b-refinement-result.json) · [最後 gate](../../../../evidence/v08/atlas-evolution-85/05e-settings-build-result.json)

## 原始失敗與後續處理

| 原始紀錄 | 類別 | 實際失敗與接續方式 |
|---|---|---|
| 03 typecheck | Harness / 薄環境 | 部分 actual scripts 的型別檢查需要 readonly tests fixtures；補齊 context，保留原 log。 |
| 03b tests | 測試階層假設 | 原測試 61/64，含兩個 baseline 已失敗斷言及一個改版後 DOM 結構斷言；先比較 baseline，再適配既有語義。 |
| 04 第一版 UI | 產品候選未達目標 | 首組雖上移，但兩個短屏 2× 重量／次數仍低於導覽；精修重複狀態及間距後，04c 通過。原圖與量測保留。 |
| Settings 416 px | Baseline 產品問題 | 實際發現 CSV / WHOOP 文字越界；取得範圍擴充後完成換行修正，05f 對照通過。 |
| 05b | Harness locator | 餐點 button 的 accessible name 包含餐次與 kcal；exact name 導致 timeout。此前中段編輯、Undo / Redo、Save / reload、RPE 操作成功保留。 |
| 05c | Harness mount timing | 餐點 Save 已完成，立即重開後太早讀欄位，讀到 0；接續改為等待實際 controls mount。 |
| 05d | Harness DOM 假設 | input 預設 type property 為 text，但未寫 type attribute；input[type=text] timeout。05g 先讀真實 DOM，再核對完整 43 欄。 |
| 05g / 05h | 已知狀態接續 | 43 欄一致、兩個短屏完整表單 Save 通過；已完成的中段編輯沒有重複執行。 |

所有非 0 的 worker log、錯誤 JSON、部分成功輸出與原始截圖持續保留。未啟動草稿 04b、05、05e、06 到 06e、07、08 與實際執行的替代批次，在 REPRODUCE 的執行表明確區分。

## 清理

封存時已關閉本輪 baseline / candidate / transfer 三個 runtime，23385–23388 均未監聽；刪除三個 owned browser profiles、三個 owned runtime 工作區與本輪暫存。完整備份、所有 raw evidence、前後來源、薄候選 source 與唯一 frozen build 保留。preview 19544 清理前後均在服務。根檔案系統使用率為 **72.624%**。[08-cleanup.json](../../../../evidence/v08/atlas-evolution-85/08-cleanup.json)
