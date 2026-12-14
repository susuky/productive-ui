# Area Studio 獨立相鄰流程審查

## 判定

**需修正兩項 P2 互動狀態殘留。三題各自保存、重載、跨分頁保存、JSON 轉移及短手機接續操作通過。**

本輪從 AGENTS.md 與 docs/apps/area-studio/README.md 的學生切割、重組、解釋面積用途出發，獨立選擇操作情境。閱讀產品 HTML、app.js、model.js、styles.css 與共用瀏覽器 helper；未閱讀作者／其他審查者報告、既有 support-c 證據或維護測試。使用 Chrome、獨立 context 與動態 localhost。

- 桌面實測：1440 × 900。
- 短手機實測：390 × 568，maxTouchPoints = 1。
- 所有檔案只寫入本目錄；產品、README、既有測試及公開頁面未修改。
- 本輪已解除 freeze；瀏覽器與 server 已關閉。

## P2 — A2-RESET-PENDING：空白筆記的 Reset 保留未完成切點

### 具體操作

1. 全新 context 開啟 Parallelogram。
2. 單點棋盤 (4, 2)。
3. 按 Reset。
4. 單點 (4, 7)。

### 實際結果

Reset 後，(4, 2) 的端點仍可見，提示仍是「From (4, 2) · Choose the other end of the cut.」。My steps 仍為 0。

下一次單點 (4, 7) 直接把圖形切成 A、B，記錄「Cut (4, 2) to (4, 7)」並顯示 Saved locally。使用者以為已開始新嘗試，實際卻完成了 Reset 之前的切線。

### 預期

Reset 應清除未完成的切點，下一次單點只設定新切線起點，不增加已保存步驟。

### UI 與保存差異

- Reset 本身沒有寫入 localStorage；舊端點只留在當前畫面。
- Reset 後的下一次單點會將舊切點和新點組成一個真正已保存的 construction step。

### 證據與來源

- [Reset 後仍顯示舊端點](reset-still-pending.jpg)
- [下一次單點完成舊切線](reset-next-tap-completes-stale-cut.jpg)
- [原始狀態](observations.json)：Fresh shape after first cut endpoint / Reset after first cut endpoint / First board tap after Reset。
- app.js 的 reset handler 在 actions、guess、note 皆為空時直接 return；尚未完成的 first / drag 狀態沒有被清除。

## P2 — A2-ENTER-RELEASE：按住拖切時以 Enter 完成，放開後留下新端點

### 具體操作

1. 全新 Parallelogram，按住滑鼠從 (4, 2) 拖至 (4, 7)。
2. 保持滑鼠按住，按 Enter。
3. 在 (4, 7) 放開滑鼠。

### 實際結果

Enter 立即完成切線，記錄第 1 步，選中 Move 與 B。放開滑鼠後，(4, 7) 又出現待完成端點，提示變成「From (4, 7) · Choose the other end of the cut.」。

畫面同時要求移動 B、選擇另一個切點：Move 已選中、方向鈕可見，但切線狀態仍留在棋盤。直接接續拖動 B 七格向右仍可完成矩形。

### 預期

Enter 成功完成當前切線後，該指標手勢應結束或由鍵盤動作接管。放開滑鼠應維持可移動 B 的一致狀態，不生成新的切線端點。

### UI 與保存差異

- Enter 前後的保存結果正確，只有一筆 Cut (4, 2) to (4, 7)。
- 放開滑鼠後仍只有那一筆已保存步驟，兩塊圖形座標也相同；新增端點及錯誤提示屬於未保存的畫面殘留。
- 同一組另有相鄰觀察：已切出 B 後，按住 B 往下一格、再按 ArrowDown，會先保存 Move B 1 down，但仍存在的 drag 又將畫面預覽移至兩格下。Escape 後顯示已保存的一格下。此觀察保留在原始資料，作為同一鍵盤／指標生命週期問題的修復參考，不另計第三個 finding。

### 證據與來源

- [Enter 完成後放開，Move 模式仍有切點](enter-cut-leaves-phantom-endpoint.jpg)
- [ArrowDown 後 Escape 的已保存位置](arrow-during-drag-persists-after-escape.jpg)
- [原始狀態](observations.json)：Enter while held cut before mouse release / Enter-completed cut after mouse release / ArrowDown during held one-square-down move / Escape after ArrowDown in same held move。
- app.js 的 action 成功路徑清除 first，但保留 drag；隨後 pointerup 再進入 endCut，重新設定 first。

## 真實通過範圍

| 情境 | 觀察結果 |
| --- | --- |
| 按住切線時 Escape，放開後立刻再切 | 第一筆取消，下一筆正常保存一個 cut |
| 按住已切片拖移時 Escape | 還原拖移前圖形，既有 cut 保留 |
| 取消後下一次拖移 | B 七格向右，完成矩形、總步驟 2 |
| 按住拖移時 Ctrl+Z | 撤銷前一個已保存 move 一次，放開沒有重新提交 |
| Ctrl+Z 後下一次拖移 | 正常再次完成矩形 |
| 已完成矩形 Reset → Undo | 恢復兩步完整 construction |
| 平行四邊形 | 一次切線＋一次移動完成 7 × 5，Check 正確回覆 35 |
| 三角形 | 鍵盤選兩端點完成 cut，Turn 180°，拖移完成 8 × 3；3 步 |
| 梯形 | 兩次 cut、兩次 turn、六次方向鈕移動完成 6 × 4；10 步 |
| 三題獨立筆記 | 各自答案與說明、構圖、步數經切換與 reload 保留 |
| 不同題跨分頁保存 | 第二分頁更新 Triangle，第一分頁更新 Parallelogram，兩份說明均保留 |
| 匯出當前 Triangle JSON | 包含 task、3 筆 actions、答案 24、說明 |
| 取消替換既有 Triangle JSON | 當前 Parallelogram 與三份筆記保持原內容 |
| 全新 context 匯入並 reload | 三角形 3 步完整重播，答案與說明一致 |
| 短手機 390 × 568 | 棋盤、工具、筆記可讀；無水平溢出 |
| 短手機兩點觸控切下一題 | Parallelogram 正常產生 2 片、1 步，答案與說明為新題空白 |
| 短手機方向鈕跨重疊 | 七次右移累積成一個有效 move，矩形完成、總步驟 2 |
| 短手機 Undo、切回原題 | 撤銷移動保留 cut；Triangle 匯入結果仍完整 |
| 短手機修改說明後 reload | 新說明與完成圖形保留 |

直接查看的關鍵畫面：[桌面初始](desktop-initial.jpg)、上列兩個 finding 圖片、[實際短手機棋盤](phone-390x568-board.jpg)、[實際短手機筆記](phone-390x568-notebook.jpg)。手機畫面使用單欄，棋盤與筆記透過垂直捲動接續。

## 原始評測錯誤與更正

首輪 review.mjs 的 phone-transfer 呼叫漏傳 width / height，因而沿用 1440 × 900、hasTouch = false。該組前段完成 JSON 匯入與 reload，但 touchscreen.tap 報「hasTouch must be enabled」。

首輪 observations.json、review.mjs、錯誤截圖，以及錯標為 phone-restored-* 的桌面截圖原樣保留。首輪的「Short phone no horizontal overflow」記錄不計為手機證據。

只以 phone-corrected.mjs 補做原定 390 × 568 手機情境，沒有重跑桌面。更正記錄包含實際 innerWidth / innerHeight 與 maxTouchPoints，結果見 [phone-corrected-observations.json](phone-corrected-observations.json)。

## 程序與清理

| 程序 | process_id | exit | 最終狀態 |
| --- | --- | ---: | --- |
| 首輪獨立審查 | db2d0be7a7e44a96a202336dda049233 | 1 | 兩項有效 finding 與上述評測器錯誤均保留；所有輸出已讀完 |
| 原定短手機補正 | f2db25cb75564af1a0e339ef562cc34c | 0 | 全部手機操作通過；所有輸出已讀完 |

兩次 finally 均完成 helper 的 done 清理；browserConnected = false、serverListening = false。沒有保留常駐程序、沒有修改產品、沒有 commit 或 push。
