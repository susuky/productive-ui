# Training Atlas — Phase 1 獨立產品評測

封存時間：2026-12-09T07:11:49.692Z  
Reviewer：atlas-cold-364  
Webcodex task：791615b6346f4f04bb071db0cb73ef18  
候選：`.artifacts/actual-refinement-358/after/` 固定產品；完整原生輸入 `inputs/final-workspace.atlas`。  
自有副本、runtime 與 browser profiles：`.artifacts/atlas-cold-364/`。  
證據根目錄：`evidence/v08/atlas-cold-364/`。本文下列證據路徑均相對此根目錄。

## 結論

**88 / 100。願意每日用來記錄訓練；尚未達到無設計背景使用者可直接獲得的世界級體驗。**

空白產品的第一眼清楚、安靜、有質感。完整資料的第一眼更強：進行中訓練的 lime 區塊、Continue workout、兩欄記錄與進度，以及大字重點數值，讓我立刻知道接下來做什麼。我在開始探索前封存的用語是 **quietly impressive**，未到驚豔。這個判斷保留於 `docs/reviews/v08/atlas-cold-364/first-impression-blank.md` 與 `first-impression-complete.md`，圖為 `screens/003-first-blank-product.png`、`004-first-complete-data.png`。

日常使用意願來自實際完成的工作：兩場各十組訓練、不同小數重量與 RPE、兩篇完整長筆記、未送出的草稿及兩個新附件，都經跨頁、重載、冷啟動、同步和兩次空白帳號還原。內容連續性是本版最強的部分。原始 215 筆資料、五份草稿和四個附件的原值皆保留。

阻擋世界級評價的具體問題是：手機文字 200% 下日期與儲存狀態重疊；系統 Chrome 152 重啟 profile 後下載會崩潰；英文偏好下 Health 的大量中文標籤；以及只閱讀既有計畫便產生新的未完成草稿。這些都要求使用者額外理解產品狀態或恢復流程。

## 評分方法與每項扣分

標準與權重於 **2026-12-09 06:00:43 UTC、開啟產品前** 封存於 `docs/reviews/v08/atlas-cold-364/criteria-sealed.json`。每項從權重上限扣除實際觀察到的問題；沒有預設及格分或滿分。

| 原始標準 | 權重 | 得分 | 扣分 |
|---|---:|---:|---:|
| Immediate clarity and visual quality | 15 | 14 | 1 |
| Daily task fluency | 25 | 23 | 2 |
| Content fidelity and continuity | 25 | 24 | 1 |
| Responsive and accessible interaction | 20 | 16 | 4 |
| Feedback, recovery and product finish | 15 | 11 | 4 |
| **總分** | **100** | **88** | **12** |

### 1. 第一眼清晰度與視覺品質：14 / 15

扣 1 分：空白首頁的兩個直接入口和大標題非常有效，但通用運動照片與大幅空白使它停在精緻歡迎頁。完整資料填入後，資訊層級和個性才充分出現。這一分是對第一眼視覺個性的主觀評判；原始感受已在探索前寫定。

證據：兩份 first-impression 文件；`screens/003-first-blank-product.png`、`004-first-complete-data.png`。

### 2. 日常操作流暢度：23 / 25

扣 1 分：Finish workout 直接返回歷史列表。完成後想補寫當場總結，需要重新找到訓練、進入詳情、再開 Notes。實測 upper session 在完成後發生這個轉場，我重新開啟該場才接續長筆記。這個轉場增加了收尾的操作成本。

證據：`screens/021-after-finish-observed.png`；`actions.jsonl` 的 `upper-note-draft-undo-media`、`upper-note-draft-media-after-reopen` 與後續 `upper-draft-and-media-continue`。

扣 1 分：首次進入 Analysis 時顯示六個月，完整輸入的訓練集中於十二月，曲線因此壓在圖的最右側，大部分圖表區沒有資料。期間選擇器可用；使用者需要主動縮短期間才得到更有用的比較密度。

證據：`screens/046-analysis.png`、`secondary-pages-ui.json`。

二十組訓練的重量、次數與 RPE 可直接編輯；390 px 下以實際 touch/tap 完成整場 lower 訓練。這個核心流程的表格與標籤清楚，完成狀態容易辨認。

### 3. 內容保真與連續性：24 / 25

扣 1 分：對三個既有 plan 按 Edit plan，展開 Rest and notes，讀到全文末尾後 Close，未改內容，原生匯出卻從五份 draft 變成八份。閱讀被記成未完成工作，增加了使用者需判斷的狀態。

證據：`actions.jsonl` action **plan-long-notes-ui-readback**，06:15:03–06:15:11 UTC；`downloads/main-restored.atlas`、`downloads/main-before-transfer.atlas`、`main-after-readback-compare.json`。三份 plan readback：

- `ui-readback/plan-8398e13c-7fcc-4a80-ab07-9780fe2eafbe.json`
- `ui-readback/plan-c08a3c4f-48d7-4c65-a5af-0141d45b175f.json`
- `ui-readback/plan-eeddc40d-d6ca-43f4-bf05-dfcfa9caf623.json`

所有原始值仍在。最終工作區有 249 records、6 media assets、10 drafts；新增的三份未編輯 plan drafts 也保留下來，沒有清除來美化結果。

### 4. 響應式與可及性：16 / 20

扣 4 分：**320 與 390 px、兩種文字 200% 模式**皆可看到訓練頁 command bar 的日期向左裁切，日期與 Sets saved 重疊；390 px 還與 Notes 重疊。這是關鍵狀態與入口列的可讀性缺陷。缺陷位於狀態列內部；整頁寬度量測仍未溢出，截圖則清楚呈現重疊。

證據：

- `screens/text200-320-root-detail.png`
- `screens/text200-320-body-detail.png`
- `screens/text200-390-root-detail.png`
- `screens/text200-390-body-detail.png`
- `text200/320-root-detail-measurements.json` 等六組完整 measurements
- `text200/summary.json`
- `actions.jsonl` action **two-text200-modes**

頁面：`#/train?session=be30ecb9-b640-476b-9df2-a280d8f63e6a`。涉及 `.workout-command-bar`、`.session-date-summary`、`time.training-date`、`.training-date-compact`、`.session-date-status`、`.session-save-state`。

兩種模式都先一次擷取所有 Element 的原始 computed font-size 與數值 line-height，再各自放大到兩倍；一種包括 HTML root，一種保持 root 不變。每個 detail/modal 狀態都保存所有量測，六組 complete 均為 true。這個 complete 值表示文字放大確實完整施加；可讀性判斷由實圖與操作給出。

正常文字下 320/390/1440 可讀可操作。長筆記在放大後仍能讀到末尾、保存草稿、關閉；完整標題可用展開按鈕閱讀。鍵盤的 weight → reps → RPE → Edit set 順序合理，焦點環清楚，Escape 返回原 Notes 按鈕。Reduce motion 生效，CSS animation/transition 皆降為 0.00001 秒。

### 5. 回饋、恢復與產品完成度：11 / 15

扣 3 分：系統 **Google Chrome 152.0.7977.82** 在 profile 完整關閉再啟動後，三次離線 native download 及一次上線完整 backup download 都使整個 browser 關閉。debug 輸出確認 **SIGSEGV**。沿相同 profile 改用現成的 **Google Chrome for Testing 159.0.8154.6** 後，所有原生匯出、離線下載和同步通過。

扣分依據是這次交付環境中的使用者流程反覆中斷。SIGSEGV 的根因需從瀏覽器層排查；本報告保留原始退出原因、版本、所有首次失敗與完成後的完整資料。

證據：`cold-chrome-crash-observation.json`、`cold-first-attempt-events.json`、`online-after-cold-crash-events.json`、`browser-versions.json`、`first-failures.json`。debug persistent process：`1125e3e594d142f4bca3afc7a32b536a`，**實際退出時間 2026-12-09T06:40:41.229Z**；browser PID 2040763，signal SIGSEGV。

扣 1 分：還原的 English 偏好正常作用於 Today、Workouts、Data 等頁，Health 的日期、健康監測、睡眠分期、壓力、活動與多個操作仍為中文。頁面呈現已經等到載入完成。

證據：`screens/048-health-settled.png`、`health-settled-ui.txt`。

錯誤與空白狀態的成功項目：無效重量有可見驗證訊息；無搜尋結果提供建立及回到全部項目的入口；無效 .atlas 檔顯示「這份檔案不是完整媒體備份」，之後可以直接選擇正確檔案完成還原。證據：`screens/017-invalid-weight-first-pass.png`、`042-exercise-empty-search.png`、`053-invalid-import-error.png`、`invalid-import-ui.txt`。

## 完整內容與工作量

原始輸入：215 records，包含 12 exercises、13 sessions、47 blocks、127 sets、3 plans、3 plan_versions、1 training_block、1 preference、4 media_assets、4 media_links；另有 1 plan draft 與 4 session-note drafts。

原始十三場 session 的整篇筆記、四份 session drafts、原始 plan draft、三個 plans 與其版本的長文、program note、兩個 media annotations，均經原生 UI 讀取完整值；長文同時留下 top/end 截圖。既有 plan draft 做了原生鍵盤 Undo/Redo，最後還原原文。所有長字串欄位另列於 `original-long-text-inventory.json`；每份全文與對照結果位於 `ui-readback/`。

四個原始附件分別在它們原有的 session/block/set 關係中顯示，逐張原生下載，直接比較全部 bytes。四個 assets 包含兩份相同檔名的 bench diagram；以各自 media ID 與所在訓練分別操作。原始媒體為 1200×800，35551、37775、34982、34982 bytes。證據：`media-native-readback.jsonl` 和 `downloads/media-*.png`。

兩次空白還原之間完成：

| 新訓練 | 組數 | 操作 | 筆記與附件 |
|---|---:|---|---|
| Window bench — precise upper · 364 | 10 | 1440 px；每組不同 decimal weight/RPE，逐組 Log | saved note 1423 字元、持續草稿、upper-bench-364.png |
| Rack three — calm lower · 364 | 10 | 390 px 真實 tap；逐組記錄 | saved note 1430 字元、持續草稿、lower-rack-364.png |

逐組值、完成狀態、原生重匯出的完整比對：`new-set-entry.jsonl`、`two-workouts-native-values-position.json`。第一次比較誤用 order 欄位的結果留在 `two-workouts-native-values-first.json`，修正使用原生 position 後兩場二十組全等。原始資料未被新資料取代。

新增草稿經原生 Undo/Redo、跨頁和 reload。離線時將新 upper 第一組由 44.5 kg / RPE 7.5 改為 45.5 kg / RPE 8，並追加完整段落；下次冷啟動又在 lower 草稿追加器材回顧。最終 upper/lower 草稿為 2082/2049 字元；兩篇 saved notes 與之前草稿內容都包含在全文中。

## 兩個真正空白環境

| 檢查 | 第一次 | 第二次 |
|---|---|---|
| runtime / profile | runtime-transfer1 / profile-transfer1 | runtime-transfer2 / profile-transfer2 |
| 本機帳號 | reviewer364-transfer1 | reviewer364-transfer2 |
| port | 27021 | 27022 |
| native 空白匯出 | transfer1-empty.atlas | transfer2-empty.atlas |
| 空白證明 | transfer1-empty-proof.json | transfer2-empty-proof.json |
| 空白結果 | entities 0、media 0、各 draft list 0 | entities 0、media 0、各 draft list 0 |
| UI restore 後完整 re-export | transfer1-restored.atlas | transfer2-restored.atlas |
| 完整比對 | transfer1-full-compare.json，215 records，pass | transfer2-full-compare.json，249 records，pass |

第二組 runtime/profile 建立前不存在，證據為 `transfer2-new-roots-proof.json`。第二次還原後，十五場完整筆記/草稿再次由 UI 讀回，15/15 exact；六圖再逐張顯示、原生下載、全部 bytes 相同。證據：`transfer2-ui-readback/`、`transfer2-media-readback.jsonl`、`transfer2-complete-trace.zip`。

## 嚴格冷啟動離線與同步

第一輪使用系統 Chrome 152：整個 controller/browser 與 server 都關閉，15 個記錄的自有 PID 均消失，27020/27021 均 ECONNREFUSED。空白頁先 offline，首次導航 response 200 / fromServiceWorker true。十三個原始加兩個新增 session 的全文在離線 UI 全部讀回；六圖正常顯示。下載發生 SIGSEGV，該輪所有結果保留。

第二輪使用相同 profile 的 Chrome for Testing 159：

1. 完整關閉自有 controller/browser 與 server，11 個所屬 PID 全消失；27020/27021 不可連線。證據 `cold-cft-before-shutdown.json`、`cold-cft-shutdown-proof.json`。
2. 伺服器仍關閉，browser 在 **about:blank / navigator.onLine=false**。第一次導航即 response **200 / fromServiceWorker=true**，導航後仍 onLine=false。證據 `cold-cft-first-navigation.json`、`screens/049-cold-cft-first-navigation.png`。
3. 原生完整 export 與關閉前的 **249 records、完整 native headers、10 drafts、6 media** 全部相同。證據 `cold-cft-all-values.json`、`downloads/cold-cft-before-edit.atlas`。
4. 六圖逐張 UI 顯示並原生下載，全部 bytes 相同。證據 `cold-cft-media-readback.jsonl`、`downloads/cold-cft-media-*.png`。
5. 真正離線追加 lower 長草稿，原生 Undo/Redo 與 reload 後全文相同；再次原生完整 export。證據 `cold-cft-note-edit.json`、`downloads/cold-cft-after-edit.atlas`。
6. 啟動同一自有 server，setOffline(false)，等待原生 Synced，再完整 export；所有 records、headers 與六圖相同。證據 `cold-cft-complete-sync.json`、`downloads/final-before-transfer2.atlas`。
7. 全程錄製：`cold-cft-complete-trace.zip`。

## 響應式與互動矩陣

| 情境 | 實際操作與結果 | 主要證據 |
|---|---|---|
| 1440 | 完成 upper 十組與長文/媒體 | 016–021 screenshots、new-set-entry.jsonl |
| 390 | touch 建立/完成 lower 十組、草稿與附件 | 022–026 screenshots |
| 320 | 展開訓練、讀全文末尾、觸控 Notes/Close；正常文字無整頁橫向溢出 | 033/034、layout-320.json |
| text 200% root included | 320/390/1440 detail與notes；每個 Element font/line-height 量測 | text200/*-root-*.json/png |
| text 200% root unchanged | 320/390/1440 detail與notes；相同完整量測 | text200/*-body-*.json/png |
| 真正 Chrome 200% | 清除 device metrics override，xdotool Ctrl+0，再 Ctrl+plus 五次；Notes 可開閉 | native-chrome200.json、035–037 screenshots |
| 真正 zoom 證明 | 1440×900 / DPR1 → 720×450 / DPR2；visualViewport.scale=1，CSS zoom=1；Chrome UI 顯示200% | 036-native-chrome200-browser.png |
| 鍵盤 | Enter開Notes、Tab巡覽、可見焦點、Escape返回Notes、重量→次數→RPE | keyboard-navigation.json、038 |
| Reduced motion | media query為true，animation/transition=0.00001s，modal操作成功 | reduced-motion.json、040 |
| error / empty | 無效重量、無搜尋結果、無效backup，接續操作成功 | 017、042、053、invalid-import-ui.txt |

## 最終原生工作區與 header 範圍

最終完整可還原檔：

`/home/nvidia/ping/productive-ui/evidence/v08/atlas-cold-364/downloads/phase1-final-workspace.atlas`

最終空白帳號還原與所有 UI readback 後，原生資料未再改變：`phase1-final-unchanged.json` pass。相對原始完整輸入的所有既有 entity、native workspace header 與媒體亦保留：`phase1-original-retention.json` pass。完整逐值與原媒體比較使用提供的 native 格式讀回工具，媒體直接比全部 bytes。

Native workspace header 的 schemaVersion、ownerId、planDrafts、trainingDrafts、sessionNoteDrafts 全數列入比較；跨帳號只做明示的 owner 映射。外層備份封套的 id、createdAt、ownerId 與帳號本地 snapshotRevision 隨新匯出/新 runtime 改變；例如第二次 restore 前 revision273，fresh account為249。format、schemaVersion2、privacyEpoch0、full/selfContained、249 records、完整 entries、檔名、媒體型別及 byteLength 保留。所有原生封套欄位留於 `native-header-inventory.json`，原始封套也在各 .atlas 檔內。

## 首次失敗與執行紀錄

`actions.jsonl` 為逐次追加的原始 UI 操作、時間、程式與結果；`first-failures.json` 保存其中 16 個首次失敗，不覆寫。它們包含：

- UI locator 的 role、語言變更、modal 關閉時機與 Filters summary 修正。
- readFileSync/Promise API、重複 product 路徑、decoded輸出名稱等工具腳本錯誤。
- Chrome 152 的四次下載中斷。
- 最早 headful browser 的 Xvfb生命週期問題、runner process上限與一次connector連線中斷另列於 runtime-failures.json；沒有對未知mutation直接重送。
- 新set驗證第一次用了錯誤排序欄位，原結果保留，依position重做完整數值比較。

所有候選操作都在自有 copies/runtime。正式 training-atlas/kanso source、dist、config、cache、deps、data 沒有寫入，也沒有部署、重啟、stage或commit。依賴僅從既有位置唯讀使用。

本 Phase 1 到此封存。評分基於此固定候選的自有原始觀察；Phase 2 Skill 尚未開啟。
