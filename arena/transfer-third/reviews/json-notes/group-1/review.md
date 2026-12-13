# JSON 欄位書籤｜第三輪第 1 組盲審

**明天接手我選 V17。** 兩筆都叫「活動中心／夜班手記」，最容易抄錯的是區別和冊數。V17 將區名放在書名上方，冊數固定靠右放大，路徑中的陣列索引另外加色。讀完筆記可以直接對照 Tree 選取列。V25 用起來最快，搜尋框在手機常駐，模式和復原按鈕也留在同一列。

| 判斷 | 第 1 | 第 2 | 第 3 | 第 4 |
|---|---|---|---|---|
| 視覺 | V17 | V25 | V29 | V28 |
| 操作 | V25 | V17 | V29 | V28 |
| 整體留用 | V17 | V25 | V29 | V28 |

| 版本 | 核心檢查 | 第一次使用與編輯 | 接手時最重要的差異 |
|---|---|---|---|
| V25 | 12/12 | 桌面空清單提示選取欄位，手機先呈現目前欄位。搜尋、模式切換同列。 | 綠色選取列和筆記同色。書籤先讀到相同的 copies，須往下看區名。 |
| V29 | 12/12 | 目前欄位旁的同名欄位頁籤列出七筆 copies，適合查其他站點。 | 手機工作檔入口醒目。320 寬路徑折行，Code 返回按鈕被連結部分蓋住。 |
| V17 | 12/12 | 深藍工具列、金色加入書籤和 Tree 標記容易連起來。手機先點放大鏡展開搜尋。 | 由上而下讀到區名、書名、索引與筆記，大字數量適合反覆比對。 |
| V28 | 11/12 | 載入後直接選 onDuty，初次看到具體欄位。樹中物件另有站名或書名。 | 第一眼接手和資料往返都通過。320×480 的搜尋列蓋住模式、復原和重做，第 12 項失敗。 |

## 同一狀態的五種尺寸

每次以離線、全新瀏覽器環境開啟匿名入口。依 V25、V29、V17、V28 順序比較。初始畫面已載入 judging-input.json。編輯後畫面已將西區改為 7、路線改為冬日巡迴 📚、依序建立西區和東區書籤，回到西區將筆記改為西區留三本。保留當下焦點和捲動位置。視覺先寫入 [visual-first.json](visual-first.json)，完成交接後再保存 [first-judgments.json](first-judgments.json)，之後才讀取兩版的相關樣式。

桌面合圖依左上、右上、左下、右下排列，手機均由左至右。各版本資料夾內有各自的原尺寸畫面。

| 視窗 | 載入 | 編輯後 | 接收當下 |
|---|---|---|---|
| 1440×900 | [初始](1440x900-initial.jpg) | [西區 7](1440x900-active.jpg) | [V17 回桌面，西區 8](V17/1440x900-received-first.png) |
| 390×844 | [初始](390x844-initial.png) | [西區 7](390x844-active.png) | [匯入首屏](390x844-received-first.png) |
| 320×568 | [初始](320x568-initial.png) | [西區 7](320x568-active.png) | [匯入首屏](320x568-received-first.png) |
| 390×640 | [初始](390x640-initial.png) | [西區 7](390x640-active.png) | [匯入首屏](390x640-received-first.png) |
| 320×480 | [初始](320x480-initial.png) | [西區 7](320x480-active.png) | [匯入首屏](320x480-received-first.png) |

## 修改、復原和檔案

在原生 Tree 搜尋「夜班手記」，等匹配後按 Enter 兩次，深黃標記由[西區](search-1.jpg)移到[東區](search-2.jpg)。西區是 branches[1].stops[1].books[0].copies，東區是 branches[0].stops[0].books[1].copies。編輯西區後，四版的 Tree 全部冊數依序為 3、1、6、5、7、2、1.25。按原生復原只有第五筆回到 4，按重做又回到 7。相鄰的 shelf 是字串 "4"。再從 Code 改第三行 route，切回 Tree 仍為西區 7。

書籤由[西區](jump-west.jpg)切到[東區](jump-east.jpg)，原生列跟著移動。更新西區筆記後移除東區，下載核對文件不變，再把東區加回，最後重選西區匯出。V25、V17 的 selectedPath 和 V29、V28 的 selection 都指向西區。每版另存首次載入、移除東區後、重選西區後、手機回傳後的四份純 JSON。以 JSON.parse 和逐層型別比對核對完整文件，四版均保留詠芯、書店、數字 1.25、shelf 字串、布林、null、Unicode 和原陣列順序，純 JSON 無書籤附加資料。

## 手機接手與回桌面

四版各在四個新環境匯入，等待顯示穩定，先拍 received-first，再進行任何其他操作。16 次首屏都能讀到西區、活動中心、夜班手記、原生數字 7 與可編輯的「西區留三本」。320×480 的原生列頂端依序約為 369、208、174、195 CSS px。四尺寸均可[選東區 1](320x480-phone-east.png)、[回到西區 7](320x480-phone-west.png)、[點原生數字改成 8 並記下西區已取一本](320x480-phone-edit.png)。16 份新工作檔均逐一核對文件、兩筆書籤、筆記和路徑。每版取最小尺寸的工作檔送回新桌面，再依序選東區、西區並下載。

| 原始下載 | 電腦工作檔 | 320×480 工作檔 | 回桌面純 JSON |
|---|---|---|---|
| V25 | [7](V25/1440x900-work-desktop.json) | [8](V25/320x480-work-phone.json) | [文件](V25/1440x900-return-raw.json) |
| V29 | [7](V29/1440x900-work-desktop.json) | [8](V29/320x480-work-phone.json) | [文件](V29/1440x900-return-raw.json) |
| V17 | [7](V17/1440x900-work-desktop.json) | [8](V17/320x480-work-phone.json) | [文件](V17/1440x900-return-raw.json) |
| V28 | [7](V28/1440x900-work-desktop.json) | [8](V28/320x480-work-phone.json) | [文件](V28/1440x900-return-raw.json) |

### 第 12 項的觸控判定

手機輸出工作檔後，另用原生[復原](phone-undo.png)、[重做](phone-redo.png)與[搜尋](phone-search-1.png)確認能繼續編輯。判定依實際能否觸控完成原生操作，兩個遮擋均列為產品問題。

- **V29 通過，切回 Tree 容易誤按。** 在 320×480、320×568 點 Tree ▾，Code 選項內偏移 (15,10) 進入。按 Code ▾ 中央時 [powered by ace 連結攔截點按](V29/320x480-error-1797136833474.png)。34px 高的按鈕[僅下緣 y=86–89 可點](V29/320x480-hit.json)。用按鈕內偏移 (20,27)，加上透明邊框後約為螢幕 (275,88)，再點 Tree 選項內偏移 (15,10)，[實際觸控返回](V29/320x480-return-touch.png)。原生復原、重做均可直接觸控，確認 8→7→8。
- **V28 失敗，320×480 無可見的模式與復原入口。** 該尺寸搜尋框佔滿整列，Tree、展開、復原與重做只剩 [y=72 一行](V28/320x480-hit.json)。[復原點按失敗](V28/320x480-phone-undo-blocked.png)，接著重做維持停用。先前為比對相同畫面，該尺寸用鍵盤啟動展開及模式，資料列、筆記和交接皆用觸控。320×568 可[正常展開模式選單](V28/320x568-toolbar-menu.png)及觸控復原、重做。V28/bookmarks.css 第 278–308 行在高度 480 以下把搜尋框移回第一列，保留窄螢幕的全寬設定。

## 可重播資料

[functions.json](functions.json) 依凍結順序列出 48 筆結果與證據。[observations.json](observations.json) 收錄逐狀態讀值、原生列位置與各工作檔解析。[adapters.md](adapters.md) 記錄第一次定位失敗和修正。採 Playwright Chromium、file URL、offline 模式，未啟動伺服器。每個情境與瀏覽器執行結束均關閉。Token 與費用均為 null。

以下指令在本審查目錄執行，重播時會重新產生同名操作證據。使用相同相對位置的副本可保留首次畫面。

```bash
SIZES=0,1,2,3,4 node active.cjs
TEST=desktop node desktop.cjs
TEST=phone SIZES=1,2,3,4 node phone.cjs
TEST=return node return.cjs
node parse.cjs
IDS=V29,V28 SIZES=2,4 node specific.cjs
```

