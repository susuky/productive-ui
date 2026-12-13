# Graph notes 匿名審查 · 第 1 組

**明天接續工作，我留 Q32。** 在同一瀏覽器從原入口重新打開，兩則備註、Copy review、選中的 review_access 和 164% 縮放都還在。手機誤改備註，可以直接點旁邊的復原鍵。若工作重心是用短螢幕快速瀏覽和交檔，Q27 最順手。

| 首判 | 由高至低，等號為同名次 |
| --- | --- |
| 畫面 | Q27 ＞ Q32 ＞ Q22 ＞ Q12 |
| 操作 | Q27 ＞ Q32 ＝ Q22 ＞ Q12 |
| 整體 | Q32 ＞ Q27 ＞ Q22 ＞ Q12 |

首判與功能審查分開保存。原始排序見 [visual-first.json](visual-first.json) 和 [first-judgments.json](first-judgments.json)。**更正一項畫面觀察**。我在並排圖誤讀了 Q32 的短螢幕標題，重新打開 [320×480 單張原圖](first/Q32-320x480-edited.png) 和 [相同操作重測](matrix/Q32-320x480/c-saved.png) 後確認，捲出的是方向標題，review_design 清楚留在原位。保留首判檔與原排序，功能第 12 項依單張原圖判為通過。

## 實際接續工作

| 產品 | 通過 | 首次使用、修正與交接 |
| --- | ---: | --- |
| Q12 | 10/12 | 開場同時列出兩個 Review 的 ID，先點清單才看到進出端。分享裡可開檔、存檔。乾淨開檔、同入口重開和原網址均能恢復選定位置。在已經自動還原相同資料的頁面，重複匯入同檔會把 1.4641 倍縮放重設為 1。 |
| Q27 | 12/12 | 路徑顏色和跳數易讀，短螢幕仍能核對節點。Full review 說明資料範圍，開檔入口明確。關閉後直接重訪無參數首頁，會見到 Notes 0。保留完整網址、頁面重載或開工作檔可接續。 |
| Q22 | 9/12 | 桌面把備註放在進出端之間，標題同列群組與 ID。開檔藏在 Share 內。完整網址及工作檔可續讀，裸入口重開回到範例。引擎切換、簡報和最短畫面有可重現的缺失。 |
| Q32 | 12/12 | 直接關係、revise、Loop 及定位原碼的入口易辨。開工作檔時可先核對筆記數與 ID 再確認覆蓋。[手機改動](first/work/Q32/12-edited.png) 後點 Undo note change 即可[復原](first/work/Q32/13-restored.png)。短螢幕匯入放大後的圖，可能需點節點標題才能看清圖中標籤。 |

[逐項結果及證據](functions.json) 依既定順序保留 48 筆。四份都能從 Draft 讀到設計審查，再沿 Print queue 與 revise 走回原節點，連續兩輪都維持正確方向。將第一則筆記改回指定文字、保留第二則，關頁再讀後，雙語文字與換行均逐字相符。只改設計節點的 label 為 Copy review，Access 的 Review 不變。刻意輸入錯誤的 DOT，四份都顯示第 2 行語法錯誤，修回有效 DOT 後兩則原文都還在。

## 五個畫面尺寸

依 Q12、Q27、Q22、Q32 順序。每次從全新瀏覽器環境已載入的 exhibit 開始，功能階段另外用 Ace 輸入原始檔並比對全文。桌面使用鍵盤聚焦與啟用，手機使用 Chrome 觸控模擬，文字由輸入法事件寫入。手機截圖未模擬系統軟鍵盤。等待字型與自動儲存穩定後，維持焦點、捲動及鏡頭原位。已檢視 40 張初始和短編輯畫面。以下並排圖由左至右為上述匿名順序。

| 尺寸 | 輸入後與接續觀察 |
| --- | --- |
| 1440×900 | 四份均可同時看見原始碼、圖和筆記。Q27 的傳遞距離最易掃視，Q32 的直接回圈最明顯。 |
| 390×844 | [桌面交給手機](touch/full.png) 後四份都保留選定節點、關係和筆記。Q12、Q27 將圖縮得較小，細節面板較易讀。 |
| 320×568 | Q27、Q22、Q32 均留有 ID。Q12 的標題上緣已碰到面板邊界，Q32 的第二個回圈標記被裁切。 |
| 390×640 | [匯入兩則備註](workflow/incoming.png) 後，Q22 的圖和文字最好讀。Q32 保留桌面鏡頭比例，顯示 411%，圖中標籤受縮放列遮擋，點標題[立即置中](workflow/Q32/08-centered.png)。 |
| 320×480 | [自然停留位置](matrix/post.png) 中 Q27、Q32 的 ID 與下一步仍可辨識。Q12 的 ID 與方向說明被捲走，兩個 Print queue 無從分辨方向。Q22 的 ID、進出標題都捲出，圖中群組名也被工具列遮住。 |

矩陣共 20 次，逐次完成選取、查關係、輸入、實際匯出、全新環境匯入並再修改。第 12 項也要求編輯後可辨識目前與下一步，故 Q12、Q22 未通過。兩則筆記的跨裝置測試另保留桌面放大位置。320×480 下，Q22 和 Q32 圖中的 Access 會落到面板後方，詳情仍可直接讀、編輯並沿關係前進，按 [Q22 定位鍵](touch-recheck/Q22/at-320x480-centered.png) 或 [Q32 節點標題](touch/Q32/at-320x480-centered.png) 即可置中。第 8 項依接收端可續讀與修正、鏡頭資料及內容完整判定通過，另列短螢幕限制。

## 編輯器、資料與輸出

- Ace 實按 Ctrl+Z、Ctrl+Shift+Z、Ctrl+F、Ctrl+H、Ctrl+,，執行替換及切換 Show Gutter。逐一操作原版十種引擎，nop 和 nop2 加入 pos，patchwork 與原版同樣不畫連線。Q22 從 patchwork 切回 dot 後，[畫面只剩局部](changes/Q22/dot-again.png)，實際用選單逐一切換重測仍重現，按 [Fit graph](changes/Q22/fit.png) 可恢復，故第 6 項未通過。
- 原始 exhibit.dot 沒有註解。更名時另加一行含繁中的 DOT 註解，從桌面匯出後在全新手機環境再匯出並獨立解析。接收端為 review_design 補上「已確認校樣。」，原文、註解、8 個節點、9 條邊與另一份筆記都保留。[下載內容觀察](download-observations.json) 記錄 54 份工作檔的逐檔解析。
- 四份都以原下載控制另存 [SVG](outputs/svg-panels.png) 和 [1128×256 PNG](outputs/png-panels.png)，各自在獨立頁開檔，SVG 的八個 ID 與九組有向端點均逐一吻合。Share 連結亦在新頁恢復內容。
- 依原版文件測試 `?presentation=editable,hide-options,show-download`，[原版](layouts/original/product/present3.png) 有編輯切換，[Q12](layouts/Q12/present3.png) 與 [Q22](layouts/Q22/present3.png) 都只留下載，單用 editable 可行。Q22 普通簡報另有九條線皆為 stroke:none 的問題，僅剩箭頭。第 11 項兩者未通過。四份在一般手機模式都可[開啟原始碼](matrix/editors.png)。

## 首次失敗與重播

1. Q32 有筆記後無障礙名稱加上 Has note，第一次精確比對未命中。修正選取名稱後，開檔另有 Open and replace current workspace 二次確認，第一次未完成覆蓋。原始記錄分別留在 capture.log、first/work/Q32-adapter、retry.log、first/work/Q32/11-imported.png 和 confirmed.log。已從原下載檔確認開啟後操作。
2. Q12 的關係列和圖形名稱相近，最初的排除規則誤排關係列。reopen.log 同時保留當時尚無 Q32 檔案的錯誤。修正後由關係列往返實測。Q27 接收時，Notes 對話框以 Design / 開頭，第一次點到後方圖形。保留 workflow/Q27/error.png，改用對話框內的選項，結果在 workflow-retry/Q27。
3. Q12、Q22 簡報入口失敗已用原版及三種組合逐一對照。Q12 鏡頭和 Q22 引擎異常分別在 camera/Q12 與 changes/Q22 重驗。所有產品與原始輸入都保持原狀。

於本目錄執行 `bash replay.sh`，使用專案既有 Node Playwright、Chrome 與本機暫時伺服器。結果另存於時間命名的子目錄，保留既有紀錄。快速測試 `bash replay.sh sample` 已驗證 Q12 在 320×480 能完成短編輯。完整各段腳本均已分別執行。伺服器與瀏覽器於各段結束關閉。實際 Token 與成本均為 null。
