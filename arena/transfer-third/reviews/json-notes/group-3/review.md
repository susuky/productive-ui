# 書車資料的欄位書籤｜第 3 組匿名實測

**明天我會留下 V01。** 這份工作最常做的是核對兩個同名書目、改一個數量、順手改筆記。V01 在桌面把分區、書名和數量排在一起，手機從書籤回到西區後，一次點按就能改數量，接著可直接改筆記。320×480 的 Tree 只有約三行空間，但正好能同看書名、數量和架位。這一版在最小畫面上，從接收工作到原生復原、重做和搜尋，全程都沒有因為焦點或遮擋而重試。

| 判斷 | 第 1 | 第 2 | 第 3 | 第 4 |
| --- | --- | --- | --- | --- |
| 視覺 | V19 | V08 | V01 | V07 |
| 易用 | V01 | V08 | V07 | V19 |
| 整體 | V01 | V08 | V19 | V07 |

四版固定檢查都是 **12/12 通過**。決定順序的差異在於回到欄位時能多快辨認書籍、開始輸入，以及縮小畫面後要多做幾次操作。視覺名次先記在 [visual-first.json](visual-first.json)，操作後的原判決見 [first-judgments.json](first-judgments.json)。逐項的預期、實際結果和證據見 [functions.json](functions.json)。

## 第一次打開與完成同一份短編輯

依 V01、V07、V19、V08 的順序，在各尺寸的新 Chromium 環境離線開啟 index.html。每次皆保留預設樣本畫面，接著用檔案選擇器載入 judging-input.json，再於 Tree 改西區數量、於 Code 改路線、建立兩筆書籤、回到西區修改筆記。在編輯器自然停留的位置取圖。桌面以鍵盤操作，手機用觸控選擇、鍵入文字。五個尺寸各有三種狀態，共 60 張原圖。

| 版本 | 打開與載入 | 改完筆記時 | 對照畫面 |
| --- | --- | --- | --- |
| V01 | 樣本先顯示同名欄位，換檔後選中根節點。搜尋入口有中文提示。 | 書名最大，橙色數字與淡黃筆記分工明確。手機搜尋另占一列，320×480 可看的 Tree 行數最少。 | [預設](sheets/V01-open.png) · [桌面](sheets/V01-pc.png) · [手機](sheets/V01-phones.png) |
| V07 | 載入後明確提示在 Tree 點欄位，尚未選取時停用新增書籤。 | 手機上方先讀到數量和筆記。桌面兩個書籤第一行都從 copies 開始，要往下看站名。 | [預設](sheets/V07-open.png) · [桌面](sheets/V07-pc.png) · [手機](sheets/V07-phones.png) |
| V19 | Tree 在陣列索引旁列出分區、站名與書名。範例另列其他站的同名書。 | 路徑的索引加粗、數字靠右，手機搜尋與模式同列。最容易在兩個活動中心間辨認正在處理的那一本。 | [預設](sheets/V19-open.png) · [桌面](sheets/V19-pc.png) · [手機](sheets/V19-phones.png) |
| V08 | 手機四個檔案動作都在第一列，320 寬時未顯示檔名。 | 橙色書籤旗和綠底選取列對得上。Tree 留下較多行，切換檔案與工作檔入口直接。 | [預設](sheets/V08-open.png) · [桌面](sheets/V08-pc.png) · [手機](sheets/V08-phones.png) |

桌面對照為 1440×900，上為載入、下為已編輯。手機對照從左到右為 390×844、320×568、390×640、320×480。原圖在 [visual](visual/)，檔名末尾 open、initial、active 依序對應預設、載入和已編輯狀態。

## 資料、修改和復原

1. 以原始樣本為基準，將 onDuty 設為詠芯，extraStops 改成含 open 為 true、name 為書店、copies 為 1.25 的單筆陣列。載入後立即下載，四份都與這份輸入逐值相同。
2. 原生搜尋「夜班手記」顯示兩筆。用 Enter 逐一切換，觀察 [西區 4](sheets/search-1.png) 與 [東區 1](sheets/search-2.png) 的作用中搜尋結果。西區架位字串為「4」，東區為「04」。
3. 在西區 branches[1].stops[1].books[0].copies 依序操作 4 → 7 → 復原 4 → 重做 7。每一步擷取的 Tree 文字均保留東區 1。Code 將 route 改成「冬日巡迴 📚」，回 Tree 後仍為西區 7。
4. 從選取行建立「西區留兩本」與「東區只展示」。來回點書籤時，Tree 隨之移到正確數量列。西區更新成「西區留三本」，刪東區時清單只剩這筆，重建東區後兩筆都在。刪除後與重建後下載的原始文件一致。
5. 最後建立的是東區，匯出前重選西區。四份工作檔都記下正確文件、兩條路徑、兩筆筆記及西區選取位置。V01 的選取鍵為 selected，V07 和 V19 為 selectedPath，V08 為 selection。

## 換裝置的第一眼

16 次手機首次匯入都在完成選檔後立即保留畫面，拍攝前沒有再選欄位、捲動或置中。每張都看得到西區、活動中心、《夜班手記》、高亮的 Tree 數量 7 和「西區留三本」。四種尺寸都能接續，首次畫面依次見 [V01](sheets/V01-received-first-phones.png)、[V07](sheets/V07-received-first-phones.png)、[V19](sheets/V19-received-first-phones.png)、[V08](sheets/V08-received-first-phones.png)。

每版在四個尺寸都以書籤先跳東區 1「東區只展示」，再回西區把實際 Tree 改成 8，填入「西區已取一本」並匯出。各取最小手機 320×480 送回的工作檔，在全新桌面匯入，實測 [首次接收](sheets/return-received-first.png)、[點東區](sheets/return-jump-east.png) 和 [回西區](sheets/return-jump-west.png)。三張對照圖皆由上到下排列 V01、V07、V19、V08。

## 首次失敗和調整過的動作

| 版本 | 觀察到的現象 | 同一案例成功的操作 |
| --- | --- | --- |
| V07 | 320×480 從筆記回到工具列，第一次點復原後，筆記收起、數字仍為 8。測試立即點重做，遇到停用按鈕。 | 再點復原才退到 7，重做回到 8。先前腳本假定第一下已生效。見 [原始停點](receive/V07-320x480-stopped.png) 與 [四步對照](sheets/undo7.png)。 |
| V19 | 320 寬 Code 按鈕中央與 powered by ace 連結重疊。另在四個手機尺寸從書籤返回後，初點數量只有黃底，按 Home 或 End 會捲動畫面。直接點字元並全選時又選到整頁。 | 模式按鈕左側可正常切回 Tree。回書籤後再點同一數字，等藍色編輯框出現才改 8。Tab 移至架位後，由書籤回西區寫筆記。見 [遮擋](traces/V19-320x480-stopped.png)、[首次輸入](receive/V19-320x480-stopped.png)、[改按 End](sheets/retry19.png)、[點字元](sheets/digit.png)、[再點一次成功](sheets/taps.png)。 |
| V08 | 在 320×480 清空搜尋後，搜尋框保持焦點，展開範圍蓋住 Tree 按鈕。 | 點一下表頭空白，收回搜尋框再切 Code 和 Tree。見 [原始停點](receive/V08-320x480-stopped.png) 與 [收回前後](sheets/focus8.png)。 |

這幾處額外點按計入易用性。每一版都能經畫面上的控件完成指定工作。所有重試都保留第一輪原圖和紀錄，沒有修改受測產品。V19 的索引帶書名在每天反覆核書時很有用，因此整體排在 V07 前。

## 原始下載與重播

[downloads.json](downloads.json) 記錄獨立解析的 40 份原生下載，包含 18 份原始文件、22 份工作檔。原始文件與依各階段調整的樣本逐值比較，包含陣列次序、字串、數字、布林、null 和 Unicode。工作檔另核對選取路徑及兩筆書籤的值與筆記。手機送回的版本只有路線與西區數量相對於已載入資料改變，全部筆記留在工作檔內。

| 版本 | 桌面匯出 | 最小手機回傳 | 桌面最終 JSON |
| --- | --- | --- | --- |
| V01 | [工作檔](desktop/V01-1440x900-work.json) | [手機工作檔](receive/V01-320x480-back.json) | [文件](receive/V01-1440x900-raw-final.json) |
| V07 | [工作檔](desktop/V07-1440x900-work.json) | [手機工作檔](receive/V07-320x480-back.json) | [文件](receive/V07-1440x900-raw-final.json) |
| V19 | [工作檔](desktop/V19-1440x900-work.json) | [手機工作檔](tap2/V19-320x480-back.json) | [文件](tap2/V19-1440x900-raw-final.json) |
| V08 | [工作檔](desktop/V08-1440x900-work.json) | [手機工作檔](receive/V08-320x480-back.json) | [文件](receive/V08-1440x900-raw-final.json) |

於本目錄使用已安裝 Playwright、Chromium、Node.js 和 ImageMagick 的環境執行以下指令。可用 BROWSER_PATH 指定本機 Chromium。腳本會在本目錄建立按時間命名的重播目錄，原始評審紀錄保留。

```bash
bash replay.sh
```

[replay.sh](replay.sh) 列出所有執行指令。查閱時依序看 traces 內的初次操作、visual 的配對畫面、desktop 的初次匯出、receive 的首次匯入，再看 retry、digit 與 tap2 內的指定案例重試。實際下載由瀏覽器另存，原始建議檔名記在各自的 .log。分析下載的腳本是 [inspect.cjs](inspect.cjs)。手機尺寸使用 Chromium 觸控模擬，截圖呈現網頁可見區。實際 Token 與成本欄位均為 null。
