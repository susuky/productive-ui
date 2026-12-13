# 第 2 組匿名審查｜Markdown 具名版本

**隔天接手這份公告，我選 X01。** 四份產品都通過 12 項核心檢查。實際決策點在兩份「編輯確認稿・西港社區電子報」並列時，哪份讓我一眼認出核准稿。X01 在清單直接顯示 Harbor 港口與 Boardwalk 週報，重新開啟也能靠內容選。X10 的寫作和差異畫面最清楚，手機首屏可直接讀完整段修改。

| 判斷 | 第一 | 第二 | 第三 | 第四 |
|---|---|---|---|---|
| 視覺 | X10 | X01 | X12 | X04 |
| 操作容易度 | X01 | X10 | X12 | X04 |
| 隔天只留一份 | X01 | X10 | X12 | X04 |

審查順序為 X12、X04、X10、X01。視覺判斷於 2026-12-13 13:43:22 UTC 封存於 [visual-first.json](visual-first.json)，實際接續後於 13:50:11 UTC 封存 [first-judgments.json](first-judgments.json)。兩次判斷都先於產品原碼檢查。[functions.json](functions.json) 依凍結的 12 項原序列出 48 個結果與各自證據。[size-observations.json](size-observations.json) 列出 40 個尺寸、來源組合的首次輸入、觸控、讀回與原始下載路徑。

## 最影響續作的三個操作

1. **重新找稿。** [320×480 版本清單](switch-list.png) 從左至右依匿名順序排列。X12 和 X04 的兩項預覽都是「- Tide」。X10 顯示 v1、v2 和同名標題，需憑版號或打開查看。X01 的桌面清單也保留稿件標題。選 v1 之後，X12 可直接在比較內按向右、向左，各按一次便完成 1 → 2 → 1。其餘三份每次經清單切換。關閉比較後，四份實際下載都保留原稿及原快照。
2. **確認時間與換行。** [第二份比較](switch-second.png) 中，X12、X10 用 No final newline 標記原末行，連同新增「進度更新」合計刪 1 加 2。X04、X01 以 ↵ 標出新增末尾換行，合計刪 0 加 2。兩種表示都能對回原文。X12 更能聚焦「00」改成「45」的變字，還原鍵上直接寫版號。X10 把版本名、v1 → Current draft 與還原放在兩列內，短螢幕亦能看全時間。
3. **再寫一句並交件。** 四份都在還原後提供[可點按的 Undo](phone-restore-first.png)，一次回到 17:45 的草稿。加入 `手機確認：19:15，請帶「新版」 🌿` 後，X01 讓完整版本名在 320 寬輸入框內可見，存好直接返回寫作頁，更多選單也有 Undo 和 Redo。若下一步要馬上匯出，另三份留在清單可少開一次面板。X10 有 Alt+V，X04 和 X10 的一般下載選單同時提供 JSON。X04 的底部還原按鈕寬且固定，切換同名稿和看完時刻要多做一步。

[首次輸入版本名](phone-name-phone.png) · [存好後](phone-saved-phone.png) · [再次開啟](phone-reopened.png) · [手機編完的草稿](phone-edited-first.png) · [還原再撤銷](phone-undo-first.png)

## 五尺寸實測

Chromium 159.0.8154.6，DPR 1。桌面使用鍵盤輸入、快捷鍵與原控制，手機使用觸控點按及滑動，中文與 emoji 經鍵盤輸入事件送入實際欄位。以獨立情境使用原 Open 開啟 announcement.md，另開情境確認匯入 review-fixture.json，直接保留 received-first，再選第一個同名版本拍 active。共 60 張配對原圖，位於 matched/產品/尺寸/，檔案依序為 open/initial.png、import/received-first.png、import/active.png。截圖保留自然焦點、選取和捲動位置。

| 視窗 | 看到的工作狀態 |
|---|---|
| 1440×900 | 四份完整呈現左右編輯、預覽與桌面差異。X10 保有行號，X01 清單可讀兩份不同標題。 |
| 390×844 | 四份都能讀完首份時間差異，原公告與腳註能看全。 |
| 320×568 | X10 的公告標題以一行呈現，其他三份自然換行。四份比較首屏都能讀到 17:45，X12 接近畫面下緣。 |
| 390×640 | 四份收件首屏顯示完整短稿、版本數提示及入口。比較首屏可讀完整時間差異。 |
| 320×480 | 四份皆能讀到草稿及兩份版本的匯入通知。X10、X01 在首屏看全時間，X12、X04 [向上滑一次](phone-time.png) 就能看到，還原鍵仍可操作。 |

完整桌面實檔轉至四個觸控尺寸的接續圖依序為 [X12](real-X12.png)、[X04](real-X04.png)、[X10](real-X10.png)、[X01](real-X01-view.png)。各列順序同上表的手機尺寸，從左至右為收件、選稿、還原、撤銷、編輯、命名、再次開啟。

## 存檔、復原與移轉

- **兩份同名稿。** 先用 Browser Save 存基準，再鍵入 A、保存、換成 B、再下載核對 A。相同名稱保存 B 後，X12、X10、X01 這次都生成 v1 和 v2，X04 為 vmxlwe3q3、vmxlwe6d6。匯出順序都是 A 在前、B 在後。獨立資料的 case-Q17、case-A03 在兩輪交接後也逐字保留。 
- **比較與復原。** [A 對草稿](desk-compare-A.png) 的刪 3 加 4 包含標題、繩索改為燈光、出發時刻及「進度更新」，中間兩列 Tide 仍在原順序。[B 對草稿](desk-compare-B.png) 標示多出一列更新和末尾換行。[相同原文](desk-equal.png) 四份均顯示 Matches current draft。分別還原 A 和 B 時核對頁籤標題、預覽和原生 Markdown，點回 CodeMirror 後按一次 Ctrl+Z，原草稿連尾空格和結尾換行都回來。重載後一般草稿回到 Browser-saved baseline，兩份快照與 ID 維持原樣。
- **另一台裝置的舊稿。** 先保存基準，匯入含 Other browser 草稿與 keep-local 版本的工作。在確認畫面取消，再開啟缺少 versions 的無效資料。前、中、後三份實際 JSON 完全相符。另以兩個新情境各自接受產品實檔及獨立測資，兩份版本取代當地單一版本，普通重載恢復原 Browser Save。
- **40 次續作。** 每案五個尺寸各跑兩條路徑，一條由獨立測資開始，另一條由該案桌面原生下載開始。兩條都接續編輯，保存「手機確認稿・晚場 19:15」，匯出到另一個全新桌面情境，再實際匯出並比較。40 次首次欄位輸入及追加文字均正確，手機觸控皆命中，沒用定位器補填。每份 Markdown 按 UTF-8 讀取，保留空白行、給船長後兩個空格、🚢、🌿 與結尾換行。HTML 另頁載入，核對標題、兩個 Tide、Light、強調文字、換行及新段落。三筆快照的名稱、ID、原文與順序逐項相合。

## 上游整合與首次失敗

[來源定位](source-observations.json) 記錄 933 個原版檔案路徑、上游 ISC、CodeMirror、Markdown 渲染及各版本操作位置。四份都沿用編輯器的 change 更新，X12、X04 由 replaceRange 置換，X10、X01 由 setValue 置換。四份均以獨立的 markdown-editor.versions 儲存快照，Browser Save 繼續使用 content。原 Open、快捷粗體、清單續行、Ctrl+S 的覆寫取消、瀏覽器存檔、[本機分享另開](modes-received-first.png)、[閱讀](modes-read.png)、[夜間](modes-night.png)、[拼字](modes-spell.png) 和兩種原下載均實測。外部請求一致攔截，原版字典請求在 upstream/original/events.json，四份產品均有本機字典。

原版在 390×844 及 320×480 使用對應 CSS 視窗重新測試，[編輯模式](upstream/original/320x480/edit-menu.png) 的兩個下載目標都命中編輯器，[閱讀模式](upstream/original/320x480/read-menu.png) 則可點到並下載。四份產品的編輯模式都能直接點到兩個下載目標。

| 原始事件 | 更正與對判斷的影響 |
|---|---|
| attempts/desktop-tab/ | 原編輯區接收 Tab 並插入縮排。用工具列或 X10 的 Alt+V 進入，面板內用鍵盤。以同一份未被縮排的原始資料完成匹配。 |
| attempts/X01-no-innertext/ | 第一次依顯示字串定位未選到 X01 的 v1，改用 Compare v1 按鈕的無障礙名稱。 |
| resume/X12/1440x900/ | X12 的原版式下載文字未進入 Tab 順序，Tab 回到編輯器造成縮排。保留首次下載，改按原選項所得檔案在 corrections/download/X12/1440x900/。鍵盤切換成本已列入操作判斷。 |
| transfer/X12/native/ 與 transfer/X01/native/ | 首輪在無效檔提示仍開啟時嘗試匯出。按畫面上的 Close 再匯出可行，完整重測在 corrections/close/。 |

## 重播與證據

於本目錄執行 `bash replay.sh`，會在新的 replay-時間 目錄重做配對、續作、原版控制及逐項報告。視覺與續作的原始人工判決保留在本目錄。各情境的 events.json 記錄初次點按、輸入、焦點、確認及下載檔位置，files/ 保留原件。history/ 為桌面同名稿，resume/ 為獨立測資續作，bridge/ 為桌面實檔往返，transfer/ 為已有舊稿的移轉，upstream/ 為原控制。實際 token 與費用欄均為 null。
