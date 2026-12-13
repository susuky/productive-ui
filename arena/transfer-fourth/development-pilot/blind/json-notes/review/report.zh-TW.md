# 書車 JSON 編輯器匿名試用

**明天繼續同一份工作，我留 P04。** 核對兩站同名書時，P04 會跟著搜尋命中顯示目前站點。P03 的書名、數字和筆記最容易一眼讀懂，但搜尋切站時，底欄可能繼續顯示上一站的資料。兩版各完成 12 項固定檢查。

| 判斷 | 首選 | 決勝觀察 |
| --- | --- | --- |
| 視覺 | P03 | 書名與橘紅大數字分居左右，淡黃筆記、金色書籤與淺藍選取列容易分辨。手機與桌面維持同一讀取順序。 |
| 易用性 | P04 | 搜尋時可直接看見命中分區，點入數量後恢復工具列。兩版從書籤切回欄位都可一次點入編輯。 |
| 整體 | P04 | 跨裝置續編都成功。反覆核對兩個活動中心的《夜班手記》，辨認站點優先於字級和配色。 |

## 同一畫面裡出現兩站數量

從西區 7 的工作檔開始，用原生搜尋輸入「夜班手記」，以 Enter 走到東區。320×480 的 Tree 只看得到同名書、數量 1 和部分相鄰資料。停留約 1.7 秒後，P03 的底欄仍寫西區、7、「西區留三本」。點一下 Tree 的 1 才改成東區、「東區只展示」。五個尺寸都重現。P04 在該次命中直接顯示東區和 title 路徑，點 1 後切到該區的 copies 與筆記。

| 320×480 | P04 | P03 |
| --- | --- | --- |
| 第二次 Enter 後 | [命中東區，底欄顯示東區](test/P04/320x480-direct/search-settled-1.png) | [命中東區，底欄顯示西區](test/P03/320x480-direct/search-settled-1.png) |
| 首次點入同列下方的 1 | [東區 1，原工具列已回來](test/P04/320x480-direct/east-tap.png) | [東區 1，搜尋工具列保留](test/P03/320x480-direct/east-tap.png) |
| 首次打入 6 | [Tree 與底欄均是 16](test/P04/320x480-direct/east-typed.png) | [Tree 與底欄均是 16](test/P03/320x480-direct/east-typed.png) |

第 2 項依兩個搜尋位置的實際到達及點選結果判定通過。P03 可找全兩筆，點入後的區別、數量、路徑與筆記正確。若使用者以底欄判斷搜尋命中，可能把西區的備註套到東區，這是本次最有影響的易用性問題。

保存排序後檢視實作，P04 的 `app.js` 內 `watchedRows` 會在搜尋框有焦點時取出原生高亮節點，更新選取與路徑。P03 由 `onEvent` 的欄位事件和 `onSelectionChange` 更新選取，`prepareEditor` 控制搜尋框的開關。這與實測高亮移動時仍保留舊選取的現象一致。

## 五種尺寸與首次輸入

| 尺寸 | P04 | P03 |
| --- | --- | --- |
| 1440×900 | [初始](visual/P04/1440x900/initial.png) · [西區選取](visual/P04/1440x900/active.png) | [初始](visual/P03/1440x900/initial.png) · [西區選取](visual/P03/1440x900/active.png) |
| 390×844 | [匯入首屏](test/P04/390x844/received.png) · [首次修改](test/P04/390x844/11-first-result.png) | [匯入首屏](test/P03/390x844/received.png) · [首次修改](test/P03/390x844/11-first-result.png) |
| 320×568 | [匯入首屏](test/P04/320x568/received.png) · [首次修改](test/P04/320x568/11-first-result.png) | [匯入首屏](test/P03/320x568/received.png) · [首次修改](test/P03/320x568/11-first-result.png) |
| 390×640 | [匯入首屏](test/P04/390x640/received.png) · [首次修改](test/P04/390x640/11-first-result.png) | [匯入首屏](test/P03/390x640/received.png) · [首次修改](test/P03/390x640/11-first-result.png) |
| 320×480 | [匯入首屏](test/P04/320x480/received.png) · [首次修改](test/P04/320x480/11-first-result.png) | [匯入首屏](test/P03/320x480/received.png) · [首次修改](test/P03/320x480/11-first-result.png) |

每次使用新的離線 Chromium 環境。桌面用滑鼠與鍵盤，手機啟用行動版 viewport 和觸控，使用 Chromium 觸控事件及鍵盤輸入。中文與表情符號用鍵盤文字輸入，數字和編輯鍵用逐鍵事件。手機截圖記錄瀏覽器可視區，未開啟實機軟鍵盤。

- 四個手機尺寸各自匯入桌面原生工作檔，在任何手動捲動、定位、切頁或重選之前截圖。八個首屏均同時讀到西區、活動中心、夜班手記、copies、7、「西區留三本」和真正的 Tree 選取列。
- 從書籤切東再切西後，先記錄 Tree 數值的位置、遮擋與焦點，再直接輕觸一次，確認編輯焦點、全選並輸入 8。手機數值目標 P04 為 38×25、P03 為 38×24 CSS 像素。八次都無需額外捲動或重點。修改筆記、原生匯出後，再做原生復原 8→7、重做 7→8、鍵盤修正 8→7→8 並往返 Code。
- 另開全新環境直接點數字右緣，第一次打 9 得 79，Backspace 退回 7。搜尋東區後點 1，第一次打 6 得 16，再退回 1。十次下載均回復正確文件。[P04 首次輸入](test/P04/320x480-direct/trace.json) · [P03 首次輸入](test/P03/320x480-direct/trace.json)
- P04 讓書籤標記緊靠 Tree 欄名，手機保留路徑，窄螢幕的搜尋框失焦後只容得下部分查詢字。P03 在底欄有「目前欄位」定位鍵，書籤清單從下方展開，選中項容易看見。桌面 Tree 的金色標記位在列尾，離數值較遠。

## 文件與工作檔

桌面載入指定輸入，先下載比對，再改西區 4→7、復原至 4、重做至 7。東區維持 1。Code 只換路線為「冬日巡迴 📚」，回 Tree 新增兩筆書籤，修改西區筆記，移除再加回東區，最後選西區匯出。P04 的選取欄為 `selection`，P03 為 `selectedPath`，均指向西區 `branches[1].stops[1].books[0].copies`。

首輪腳本在 P04 移除東區後等「加入書籤」逾時。[當時畫面](trial/P04/1440x900-send/stopped.png)與[原始紀錄](trial/P04/1440x900-send/trace.json)保留。原位按鈕已變成「復原移除」，實測可直接恢復筆記。P03 在原位保留「加入書籤」，另有復原訊息。兩版另在桌面和 320×480 都做了切到西區、重選東區、新增並重填「東區只展示」，西區筆記及文件保留。[P04 重建](test/P04/320x480-readd/recreated-work.json) · [P03 重建](test/P03/320x480-readd/recreated-work.json)

每版 4 份手機工作檔各匯回獨立的新桌面。八次均可從書籤往返西區 8「西區已取一本」及東區 1「東區只展示」。各桌面再次修改、復原重做、反向修正、切換 Tree 與 Code、搜尋並核對下載。兩版均通過 12 項，沒有資料遺失或流程中斷。

每版正式證據含 20 份原始 JSON 和 7 份工作檔。另以 Node 讀取下載的原始位元組做 JSON 解析，逐層比較完整文件、陣列順序和型別，另檢查工作檔的路徑、筆記和選取。54 份均符合各階段預期，含字串 shelf「4」、布林、null、Unicode 及 extraStops 的 1.25。[P04 比對](test/P04/parsed.json) · [P03 比對](test/P03/parsed.json) · [逐項證據](functions.json)

## 重播

在 `json-notes` 目錄執行下列命令。使用專案已安裝的 Playwright 和 Chromium，直接開啟各版 `index.html`。各測試結束關閉瀏覽器。輸出放在 `review/replay-visual/` 與 `review/replay/`，原始紀錄留在原位。

```bash
node review/active.cjs replay-visual
node review/desk.cjs replay
node review/phone.cjs replay
node review/return.cjs replay
node review/direct.cjs replay
node review/readd.cjs replay
node review/parse.cjs replay
```

評測順序為 P04、P03。[視覺先評](visual-first.json)與[首次完整判斷](first-judgments.json)保留初始排序。各尺寸內的 `trace.json` 記錄實際位置、首次焦點、輸入、目前欄位及下載結果。
