# SVG-Edit 第三次獨立操作驗收

**須修正。** 兩款手機在 Undo、Redo 後選取圓形，按一次 Tab 就會把未選取矩形的 ID 由 tag 改成 seal。原生 Save 寫出兩個 seal。用新環境重開，seal 轉指矩形，圓形變成 svg_1。這個錯誤會隨檔案交付。三尺寸的快速文字輸入、續編與多選調色均通過。

## 最短重現與恢復

在 390×640 或 320×480 使用行動版 Chromium 觸控及外接鍵盤輸入。從原生 Open 載入 `../../../private/svg/fixtures/tags.svg`。

1. 觸碰工具列 Undo，再觸碰 Redo。畫布先清空再恢復四個圖形。
2. 觸碰綠色圓形 seal，再按一次 Tab。此時焦點進入 elem_id。沒有鍵入文字或移動圖形，矩形 ID 已改為 seal。
3. 用選單 Save。獨立 XML 讀到 `<rect id="seal" x="16" ...>` 和 `<circle id="seal" cx="150" cy="49" ...>`。原圖兩者分別為 tag、seal。librsvg 與原圖像素差為 0，單看畫布察覺不到。
4. 在原會話觸碰 Undo 一次、Save As。恢復檔保有 tag、seal、ribbon、pin。兩個新環境各自開啟錯誤檔和恢復檔，前者讀到 seal、svg_1、ribbon、pin，後者四個 ID 與原圖一致。

兩尺寸的最短證據在 `single/390-opened/` 及 `single/320-opened/`。依序查看 `05-seal.png`、`2-tab-1.png`、`07-after-one-tab.svg`、`10-recovery.svg`、`report.json` 與 `xml.json`。每個 report 的 contexts.events 留有事件與時序，steps 留有焦點、屬性及重開結果。opened 路徑沿用腳本的 02-right 截圖名稱，該步只有截圖，沒有按右鍵。

## 原指定路徑與版本對照

以原始 tags.svg 點選 tag，右移一格，循序 Tab 到 Undo 按 Enter，再 Tab 到 Redo 按空白鍵。回畫布選 seal 並按下鍵，最後再循序 Tab 到 Undo 按空白鍵。

| 版本與尺寸 | 方向鍵後的圓心 cy | 再按 Tab | Undo 一次與後續結果 |
| --- | --- | --- | --- |
| 候選 1440×900 | 50 | 進入 palette-toggle，無額外更動 | 回到 49，重開正確 |
| 候選 390×640、320×480 | 50 | 第一個 Tab 進 elem_id，矩形 ID 改為 seal | Undo 只恢復 tag，cy 留在 50。再按一次才回到 49。Redo 會重放錯誤 ID |
| reviewed-v2 390×640 | 50 | 同樣重複 ID | 與候選同樣需要兩次 Undo |
| 首次成品 390×640 | 49 | 焦點在下鍵時仍為 tool_redo，Tab 未改 ID | 圓形原先未移動，Undo 撤銷較早的矩形移動 |

候選兩款手機在快速 Tab 和逐鍵暫停 170 ms 都重現。若移動後直接觸碰 Undo，圓形一次回到 49。觸碰 Redo 回到 50，接著 Undo、移動另一物件、再 Undo 及保存重開都正確。原始資料見 `behavior/` 的 slow、quick、touch，`reduced/` 的 one、withoutDown、direct，對照見 `second-history/` 和 `initial-history/`。首次成品 slow 另記一筆讀取 x 的頁面錯誤。候選各輪未記錄頁面或主控台錯誤。

重複 ID 在 v2 版本已存在。初判存檔後才讀取過往審查與 correction.json。作者的九個快速文字案例及先前的畫布方向鍵測試和本次實測一致。本次在移動後繼續走 Tab 至 Undo 的途中捕獲了額外的改名操作。

## 文字與調色驗收

| 使用情境 | 1440×900 | 390×640 | 320×480 |
| --- | --- | --- | --- |
| Lime 四次 input 相對取得焦點的時間，毫秒 | 87.8、217.9、348.2、480.8 | 84.4、215.5、352.3、474.3 | 83.0、216.0、344.0、475.1 |
| 繁中組字結束至 Q 的毫秒數 | 331.7 | 332.3 | 341.9 |
| Lime → LimXe、繁中Q → 繁中續編Q | 通過 | 通過 | 通過 |
| Or臺灣b!its → Or臺灣b!it7s | 通過 | 通過 | 通過 |
| 文字工具續編 caption 為 Har潮汐bor | 通過 | 通過 | 通過 |
| 滑鼠雙擊 caption 為 HarZbor | 通過，另見下文 | 依要求用觸控文字工具 | 依要求用觸控文字工具 |
| 多選填色、一次 Undo/Redo、保存與重開，含透明度變體 | 通過 | 通過 | 通過 |

新建與接收端續編各用原生 Save 或 Save As 下載，再由另一個全新環境 Open。每檔一個 back、原 caption 錨點 (25,80)、一個中間錨點 svg_1，後者 x=120，桌面與 390 的 y=127.5、320 的 y=127。22 份檔案在 librsvg 都與預期零像素差異。桌面雙擊會把 `style="cursor: text;"` 寫進 caption，`main/audit.txt` 嚴格屬性比對列為一筆 DIFF，未影響指定的文字、數量、ID、錨點、幾何及其他圖形。v2 同樣快速輸入在三個尺寸均存成 me 與 Q，見 `baseline/`。

調色以原生 Multi-select 同選 tag 和 seal，套用 #3F3F3F。一次 Undo 恢復橙、綠原色，一次 Redo 同時改回灰色。原始圖與 tint.svg 各跑三尺寸，六份重新開啟的文件維持 ribbon、pin、筆畫、透明度與幾何，librsvg 對照預期畫面皆零像素差。參見 `first/` 的 palette、tint 及 `first/audit.txt`。

## 第一輪與重放

首輪 `first-driver.cjs` 的 Shift+l 等按法在 Playwright 實際送出小寫，事件及下載保留於 `first/`。改按明確大寫字元後，`main/` 的 114 項操作檢查通過。首輪手機用 tag 找回矩形時因 ID 已消失而拋出測試例外。其後腳本依圖形順序與原生 XML 觀察，完成下載、恢復及重開。以上共保存 105 份原生 SVG，包含首輪、候選、對照及恢復。所有測試均採 Chromium 159.0.8154.6，手機為 Playwright 行動視窗與觸控模式。繁中使用 Chromium Input.imeSetComposition 與 Input.insertText，鍵盤使用 Playwright。未寫入產品狀態、localStorage，未合成 focus、blur 或強制點擊。

從 independent-v3 目錄執行。新資料夾名稱須與既存結果分開。

```sh
node single-tab.cjs reproduce candidate 390,320 opened
node history-proof.cjs history-replay candidate 390,320 slow,touch
node history-proof.cjs v2-replay control 390 slow
node history-proof.cjs firsts-replay firsts 390 slow
node driver.cjs text-replay candidate 1440,390,320 lime,ime,custom,caption,double
node driver.cjs colors-replay candidate 1440,390,320 palette,tint
node driver.cjs timing-control control 1440,390,320 lime,ime
/usr/bin/python3 verify.py text-replay colors-replay timing-control
```

既存結果的獨立讀取可重跑 `/usr/bin/python3 verify.py first main baseline` 與 `/usr/bin/python3 history-xml.py`。後者將歷史案例的所有 XML 判讀列於 `history-xml.tsv` 與 `history-xml.json`。每份下載旁都保存了獨立渲染圖。

**修正後驗收條件**　兩種手機在上述單 Tab 和完整歷史路徑中，瀏覽欄位全程保持原 ID，移動後 Undo 一次回到 49，原生下載及另一環境重開保有 tag、seal、ribbon、pin，並保留已通過的文字與調色行為。

