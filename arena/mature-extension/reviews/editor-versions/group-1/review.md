# 具名版本編輯器 · 第一組獨立盲評

**明天續作我會保留 X06。** 打開清單即可用首行分出兩份同名核准稿，最新一份還會標出是否與草稿相符。核對時間更改時直接看到變動的分鐘數，回看第二稿也能看出最後加了換行。若優先考慮最短手機上的連續操作，我選 X03。它在輸入整串版名、點 Undo、再點 Redo 時都更容易讀清按鈕與文字。

| 原始判斷 | 第 1 | 第 2 | 第 3 | 第 4 |
|---|---|---|---|---|
| 視覺 | X06 | X03 | X08 | X11 |
| 操作便利 | X03 | X06 | X08 | X11 |
| 整體續作 | X06 | X03 | X08 | X11 |

2026-12-13 13:07:44 UTC 先封存 [視覺判斷](visual-first.json)，13:14:01 UTC 完成 [續作判斷](first-judgments.json)，之後才讀產品程式。四款各通過 12 項核心檢查，48 項實測詳見 [functions.json](functions.json)。實際 token 與成本均為 null。

## 第一次打開與跨裝置接手

固定順序 X06、X11、X08、X03，每一尺寸與產品使用獨立 Chromium 情境。用原 Open 載入公告，再從 Versions 的 Import JSON 匯入指定範例。接受取代後直接拍攝第一畫面，隨後才打開版本清單，選擇建立時間最早的版本。四款在五種尺寸都能直接讀到 Boardwalk 週報、進度更新、17:45 🚢，並有匯入兩份版本的提示。

下表的手機圖由左到右依固定順序排列，上、中、下依次為公告、剛接受移交及第一份版本比較。60 張單張原圖列於視覺判斷，另保留匯入確認和實際選擇畫面。

| 尺寸 | 實際停留位置與讀稿結果 |
|---|---|
| [1440×900](matched/X06/1440x900/active.png) | 四款同時顯示 Markdown 與預覽。比較時 X06、X03 的同名清單露出 Harbor 和 Boardwalk，並標出字內差異。X08 有編輯行號及版本總數，X11 的工具文字最完整。 |
| [390×844](sheets/matched-390x844.png) | 四款都能在第一眼讀完公告，也能一次看到四組差異。X08 將還原固定在底邊。 |
| [320×568](sheets/matched-320x568.png) | 四款都能讀到兩個時間。X06 的長版名末字獨占一行，X08 標題截尾，X03 完整換行，X11 的還原靠近選單。 |
| [390×640](sheets/matched-390x640.png) | 四款比較都能讀到時間。X06 原文能讀完公告尾註，X11 和 X03 下方還有內容。 |
| [320×480](sheets/matched-320x480.png) | X08 已露出兩個時間，X03 的 17:45 只露出一部分，X06 和 X11 要往下讀。[一次觸控上滑](sheets/workflow-320x480.png) 後四款都能完整看到末行。 |

## 實際修改、反向操作與輸出

- **X06** 的首行與相符提示讓我能分出已儲存稿。長版名把 320×480 還原提示上的 Undo 折成兩行，點按仍然有效，再按 Redo 可回到還原版本。閱讀模式在此高度能看到 Notes 內文和程式區。
- **X03** 把較多寬度留給輸入欄，第一次輸入「手機確認稿・晚場 19:15」就能讀到整串。還原提示簡短，Undo、Redo 都可按。第二稿比較用刪、增兩個 17:45 和 No final newline 說明末尾差異。
- **X08** 的短機比較能保留時間，還原在底部，存好新版可直接匯出。兩份同名稿在清單只差編號，選擇前得記得內容。還原後有觸控 Undo，完成後未顯示 Redo。
- **X11** 的選擇、命名及比較在同一頁，切版很快。短機畫面上方的固定控制使最後一組差異下移。實測觸控開啟原生選單，以 End、Enter 選 V1。還原提示給 Ctrl+Z，實測點入編輯器後使用鍵盤復原。

[最短手機的操作過程](sheets/first-ops-320x480.png) 與 [第二稿比較](sheets/reverse-320x480.png) 保留選擇、還原、編輯、命名與重新開啟的情況。按下 X06、X03 的觸控 Redo 後再用一次編輯器 Undo，原生下載的 Markdown 仍與原草稿相同。

[首次桌面及最短手機](first-ops-data.json) 和 [完整五尺寸](workflow-data.json) 分開記錄。普通點入後以鍵盤送出含中文、空白行與 🌿 的指定追加內容，首次命名均正確，未用填值補救。20 條完整流程均取得回傳 JSON，接收端為全新情境。三個版本的 ID、名稱、內容與次序逐一相同。重載後的 Markdown 逐字吻合，HTML 獨立解析後保有標題、四個清單項、粗體、換行及追加段落。

## 兩份同名核准稿與 Browser Save

所有產品都另行以鍵盤建立指定 A、B。先存 Browser Save baseline，再建立兩份完全同名「編輯確認稿・西港社區電子報」。A 的時間為 17:00 且結尾換行，B 為 17:45 且末尾無換行。兩稿中「給船長」後的兩個空格、重複 Tide、空白行及 🚢 全部留在 UTF-8 下載。

| 產品 | A、B 的建立順序 ID | 比較與草稿一致時 | 真實匯出 |
|---|---|---|---|
| X06 | v1、v2 | Matches current draft | [JSON](core/X06/1440x900/downloads/outgoing/draft-and-versions.json) |
| X11 | v1797167738222、v1797167740423 | Matches current draft | [JSON](core/X11/1440x900/downloads/outgoing/markdown-versions.json) |
| X08 | v1、v2 | No changes，附版本符合草稿的說明 | [JSON](core/X08/1440x900/downloads/outgoing/markdown-versions.json) |
| X03 | v1、v2 | Matches current draft | [JSON](core/X03/1440x900/downloads/outgoing/draft-and-versions.json) |

A 對草稿移除 Harbor、Rope、17:00，新增 Boardwalk、進度更新、Light、17:45。B 對草稿加入進度更新與最後換行。X03 以相鄰兩行標明原本少了末尾換行，其餘三款以新增末行表示。從比較列分別還原左右原文，兩種對齊都正確。[相同狀態與 B 差異](sheets/core-match-B-compare-B.jpg) 可交叉檢視。

還原 A、B 都在 CodeMirror 內完成。每次僅按一次 Ctrl+Z 即精確回到先前草稿，標題和預覽跟隨變動。正常重載回 Browser-saved baseline，兩個版本的 ID 和順序不變。各產品 core 目錄的 events.json 有讀取的編輯值、預覽、標題、Browser Save 及各次下載路徑。

接收端另以正常匯入預置 keep-local。取消與載入缺少 versions 的檔案後，三份匯出都保有當地原稿及 Other browser。[取代確認與錯誤畫面](sheets/cross-actual-cancelled-confirm-invalid.jpg) 顯示四款都交代會取代草稿與版本。真實匯出及獨立範例各用新的接收情境，接受後只剩檔內兩版，範例 ID 為 case-Q17、case-A03，重載時恢復既存 baseline。

## 原版對照與首次失敗

[原始來源位置](source-lineage.json) 列出原版路徑、入口模組及對應函式。四款各保留原版 933 個路徑、18 個入口腳本和原 ISC 著作權文字。X06 把 Open 與拖放移入 versions.js。另在原版與四產品測試 Ctrl+B、Undo、清單續行、閱讀、夜間與拼字切換、儲存及覆寫取消。外部請求統一攔截，拼字檢查依按鈕狀態和標記顯示判定。[手機模式畫面](sheets/modes-320x480.png) 有切換後的狀態。原生分享地址在同一次測試的全新情境開啟，原公告及另加中文和 🌿 的 Markdown 都正確。

原版四種窄窗以固定 CSS 尺寸量測，編輯模式的兩個下載項目中心都命中編輯區，切到 Reading Mode 才命中選單。四產品在編輯模式都能直接取得兩個原生下載。可比對 [原版 320×480](original-narrow/original/app/320x480/events.json) 與 [四款實際選單](sheets/workflow-320x480.png)。

1. 探路時將 Tab 當成跳出編輯器的操作，CodeMirror 接收為縮排，影響桌面標題和比較。保留 [X06 初次紀錄](probe-select/X06/1440x900/events.json) 及其餘同目錄紀錄。正式桌面操作改由定位器聚焦工具再按 Enter，對話框內用 Tab 和 Enter，輔助記在各 events.json。手機使用螢幕上的實際按鈕中心觸控。
2. X08 桌面匯入後按鈕加上版本數，最初用完整名稱 Versions 尋找失敗。[失敗畫面](probe-select/X08/1440x900/problem.png) 顯示 Versions 2。依可見名稱前綴定位後正常。
3. 上游有兩個同 ID 的分享元素，首輪選取發生歧義。[初次紀錄](routes/original/app/1440x900/events.json) 和 [改選可見入口](routes-visible/original/app/1440x900/events.json) 分開保留。

## 重播

以下由評審資料夾啟動。腳本使用現有 Playwright 和指定 Chromium，在本機隨機埠提供靜態產品，每次結束關閉瀏覽器與伺服器。重播會重寫同名測試輸出，原始兩份判決不由腳本產生。保留本次原件時，可在相同目錄深度的獨立評審副本執行。

```sh
node probe.cjs
node probe-panel.cjs
node probe-import.cjs
node probe-select.cjs
node matched.cjs
node sheet.cjs
node first-ops.cjs 4 0
node touchflow.cjs 4 1 2 3 0
node modes.cjs
node reverse.cjs
node sheet.cjs first-ops choices,restore-A-first,first-append,phone-saved,reopened-list 4
node sheet.cjs workflow last-change,undo-A,phone-first-name,post-save-md-menu 4
node sheet.cjs modes reading,night-state,spell-state,share 4
node sheet.cjs reverse compare-second,compare-second-last 4
python3 workcheck.py first-ops
python3 workcheck.py workflow
node core.cjs
node cross.cjs
node original.cjs
node upstream-visible.cjs routes-visible original/app
python3 lineage.py
node desktop-sheets.cjs
python3 results.py
```

原生下載置於各次操作目錄內的 downloads，保留最初檔名。matched 為原始視覺證據，first-ops、workflow、reverse 為實際續作，core 為同名建立、比較、還原與重載，cross-actual、cross-fixture 為有本地資料的接收者，routes、share-reopen、share-unicode 為原版功能核對。
