# 第八輪公開介面獨立驗收

**六條產品交接與 20 份真檔讀回全部通過。中央 Arena 有四項需要修正，優先處理 Run 自動更換比較版本。** 本輪記錄推送前固定版本的公開介面，沿用原研究的評分。詳細觀察見 [results.json](results.json)，四項問題的首筆事件和原圖位置見 [site-findings.json](events/site-findings.json)。

## 使用者會遇到的問題

### U1　Run 切換任務時改了比較版本

從 i02 結果 `?view=results&run=eighth-i02` 選 Run，只把 Task 由 Tool lending 改為 Sqlime workspaces，保持 Skill 顯示 Productive UI，再選 Results。畫面從 **i02 release 變成 i03 candidate**。反向切回 Tool lending，i03 candidate 又變成 i02 release。桌機和兩個手機尺寸皆重現。首次鍵盤紀錄見 [central-1440-c.jsonl](events/central-1440-c.jsonl) 的事件 57、65、90、98。

[原結果](screens/discover-320-e-loan-release.png) · [只改 Task](screens/discover-320-e-sql-same-skill.png) · [新結果](screens/discover-320-e-sql-candidate.png)

研究表和中央結果表列出 No additional skill、Productive UI · release、Productive UI · candidate、Oil UI。Run 的 Skill 只提供一個 Productive UI。按相同 Skill 跨題比較時，會拿到各題先出現的版本。建議 Run 顯示版本，切換任務時保留原版本及可用試次，分享連結也能回到相同選擇。測試從 i02 切到 SQL 應看到 release，從 i03 切到 Tool lending 應看到 candidate。

### U2　從結果底部返回，焦點留在視窗外

在研究表進入 Trial 3，從卡片底部選 Open isolated preview，使用瀏覽器上一頁。9 組都保留原試次，但畫面停在底部，鍵盤焦點在上方的 `#run-select`。從同區 Task prompt 返回也有 9 組重現。首次觀察見 [deep-1440-a.jsonl](events/deep-1440-a.jsonl) 事件 13。另開 i25 重測，返回後額外等 1.4 秒，焦點仍離開畫面。桌機再按 Tab 會跳到頂端產品標題。

| 回到 i25 | 1440 × 900 | 390 × 640 | 320 × 480 |
| --- | ---: | ---: | ---: |
| 選單頂端相對視窗的 Y 座標 | [−1148 px](screens/deep-1440-b-back-cue-desk.png) | [−1921 px](screens/deep-390-b-back-cue-desk.png) | [−1967 px](screens/deep-320-b-back-cue-desk.png) |

[下一次 Tab 的落點](screens/focus-1440-c-next-tab.png)。從結果標題開啟產品的對照組 9 次返回，選單均在 Y = 64 px。建議瀏覽器返回時恢復啟動連結的焦點，下一次 Tab 能接續閱讀鄰近入口。

### U3　盲評狀態與尺寸無法由網址重現

三個任務各測三種尺寸。從 Trial 3 切 Blind review，選 In progress 和 Short phone，配對的兩張圖都載入 320 × 480 動作後畫面。經 Run 再回來的 9 組都保留選項。重新整理及在乾淨環境開同一網址時，9 組都回到 First look 和 Desktop，任務保留，畫面重新配對。以 i25 為例，網址一直是 `?view=blind&run=eighth-i25`。

[選取後](screens/blind-320-c-blind-chosen-cue-desk.png) · [重新整理後](screens/blind-320-c-blind-reload-cue-desk.png) · [桌機事件 18、27、32](events/blind-1440-c.jsonl)。建議網址記住 State 和 View，重新配對時保留觀察條件。

### U4　用研究頁原名搜尋，找不到對應技能

在 Skills 的 Find a skill 搜尋。各組文字在三種尺寸結果相同。測試名稱取自研究頁、任務頁和 Arena 清單。

| 研究與任務頁標題 | 符合技能數 | 可找到的搜尋字 | 符合技能 |
| --- | ---: | --- | --- |
| Cue Desk | 0 | Rehearsal cues | Oil UI、Productive UI |
| Tool Loans | 0 | Tool lending | Oil UI、Productive UI |
| SQL Workspaces | 0 | Sqlime | Oil UI、Productive UI |

[首次查詢畫面](screens/discover-320-d-search-cue-desk.png) · [六次輸入與實際結果](events/discover-320-e.jsonl)。建議查詢文字納入三個正式任務標題。鍵盤使用者從預設 Results 開始按 Tab，抵達中央 i01、i02、i03 分別要 114、130、146 次。更快的入口是 Results 頂端第一個研究連結 Cues, tool lending and Sqlime。

## 通過範圍

- 從 Arena 首頁經 Results、研究頁、三個 Original brief、Run this task、Results，逐題核對任務、指令、試次與產品。9 組的預設 Productive UI 結果依序是 i04、i02、i03。原始產品標題入口、另列的 Open isolated preview、Task prompt 都可實際開啟。從任務頁回研究頁再回 Arena 也可操作。
- 三個領域在研究與中央結果表各呈現四條件、每條件三個試次。從研究表打開 i25、i26、i30，經產品返回、Run 重整、切回 Results、複製網址到乾淨環境，保留原試次。從結果下拉改選 i04，分享與重新載入都保留。未動 Task 時，候選版與正式版由試次連結正確區分。
- [桌機中央四條件](screens/central-1440-c-cue-table-cue-desk.png)、[390 研究表](screens/discover-390-e-first-table.png)、[320 研究表](screens/discover-320-e-first-table.png) 和 [320 任務](screens/journey-320-b-task-sql-workspaces.png) 可閱讀。320 的研究表將三個 Trial 分行顯示。結果下拉的長字樣可見至「eighth-i02 · Productive U」，下方卡片完整顯示版本。未見整頁水平溢出。固定版卡片的 Model 與 Original source 標籤見原圖與連結紀錄，對應來源交由資料審查核對。
- 36 個產品由公開研究頁列出的試次與公開 run 資料取得路徑，各自於三種尺寸的全新瀏覽器環境載入。[108 次首屏](events/products.jsonl) 皆 HTTP 200、有可見內容、頁寬等於視窗，開啟觀察期間無資源載入失敗或 pageerror。[216 個不同預覽](events/previews.jsonl) 逐一開啟，兩種狀態乘三種尺寸，Chromium 解碼成功且原圖尺寸相符。

## 六條交接與獨立讀回

所有流程均從原樣本開始。先完成編輯和 Undo，再讓應用程式儲存，關閉分頁後以一般入口重開。從產品下載真檔，關閉原瀏覽器環境，在全新環境開啟產品，從檔案選擇器接收剛下載的 JSON，再次編輯並匯出。檔案原件放在 [downloads](downloads/)，下載時的建議檔名、每次按鍵與觸控、傳入檔名及前後內容在以下原始紀錄。

| 題目 | 1440 鍵盤 | 320 觸控 | 真檔結果 |
| --- | --- | --- | --- |
| Cue Desk | [i01](events/i01-a.jsonl) | [i25](events/i25-a.jsonl) | C-001 加入多行筆記，GO、Undo、再 GO，重開停在 C-002。匯入後 Undo 還原 C-001，增加 Second desk，連叫兩次到 C-003。兩組 CSV 均有原順序 24 列，其他欄位保持。 |
| Tool Loans | [i02](events/i02-a.jsonl) | [i26](events/i26-a.jsonl) | L-008 先歸還 T-016，Undo、再歸還。接收端 Undo 後改還 T-020，T-016 保持外借。兩組保留 8 筆借單、12 名會員、24 件資產，CSV 各 11 列，日期、換行與備註逐列相符。 |
| Sqlime | [i03](events/i03-a.jsonl) | [i30](events/i30-a.jsonl) | 在原生 SQL 編輯器更新 person_id=8，執行查詢再移除並復原草稿。重開和接收後查得 Guest i03 或 Guest i30。接收端新增第 4 個查詢 Receiver count，兩次均得到 1。 |

Sqlime 先由 `#fixtures/workshop.sqlite` 載入原生資料庫，重開使用 `index.html`。桌面用 Ctrl+Enter，手機點 Run。每組保留工作區和再次編輯後的 JSON、兩份實際 .sql。以 Python sqlite3 3.51.1 將 JSON 中的資料庫直接載入記憶體，讀出 3 張表、confirmed_roster 檢視及實際資料，執行下載的 .sql。讀回現用查詢、全部草稿、多行筆記和修改後的第 8 筆姓名。其餘資料符合樣本。[讀回程式](readback.py) · [完整結果](events/readback.json) · [桌面接收端](screens/i03-a-receiver-ran.png) · [手機第 4 個查詢](screens/i30-a-receiver-edited.png)。

## 證據與測試中斷

- 測試使用 Chromium 159.0.8154.6，en-US、deviceScaleFactor 1。本機 HTTP 唯讀映射至 `/productive-ui/arena/`。1440 × 900 使用 Tab、Shift+Tab、Enter、原生快捷鍵。390 × 640 與 320 × 480 設 isMobile、hasTouch，按鈕及編輯欄以觸控操作，文字透過瀏覽器文字輸入，網站原生下拉選單以點按開啟、方向鍵或 End 與 Enter 選擇，另用滑動閱讀研究表。實際下載與接收未改寫頁面狀態、樣式或儲存空間。
- 六條產品交接均在第一次執行完成。[網站測試原始中斷](events/exceptions.jsonl) 共八次。[腳本修正對照](events/script-corrections.json) 保留每次原記錄、截圖與後續重測檔。第一批四次在連結換頁時讀取已卸載的 DOM，一次在 Arena 完成初始化前讀到預設 Queue。改成等目標網址和 load，再讀取已顯示的值。另三次搜尋有結果時 Clear filters 隱藏，改由首頁開啟下一筆查詢。這些定位中斷與 U1 至 U4 分開記錄。
- 原始流程依序查閱 `events/journey-*-b.jsonl`、`deep-*-b.jsonl`、`central-*-c.jsonl`、`focus-*-c.jsonl`、`blind-*-c.jsonl`、`discover-*-e.jsonl`。首次 a、d 紀錄及唯一畫面保留。程式為 [open.mjs](open.mjs)、[flows.mjs](flows.mjs)、[web.mjs](web.mjs)，互動與伺服器共用 [hands.mjs](hands.mjs)、[common.mjs](common.mjs)。未錄影，無常駐瀏覽器設定檔、伺服器或網站複本。
- 獨立操作結束後才讀作者 `publication/validation/source-checks.json`，其中列出的程式檢查均通過。派工指定 gpt-6.3-astra、max、fork_turns=none。實際模型、推理等級、tokens、成本欄位皆為 null，自述另列於 results.json。
