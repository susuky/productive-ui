# 圖稿匯出器獨立審查

**建議先修正同名品牌檔遭覆寫，再合併這次變更。** 寬圖輸出的 PNG 會裁掉關鍵參與者，原版已有相同行為，可另案處理。

## 這次變更造成的回歸

### 高優先 · 品牌檔與輸出同名時，匯出會改寫原稿，重跑會套用舊版面

在交付目錄放入自製品牌檔 `styles.css`，把該檔指定為 `--css`，以 1000 px 匯出一次，再改為 1280 px 匯出到同一目錄。兩次命令均成功，第二次 PNG 寬度為 2560 實體像素，但畫面兩側各多了 140 CSS px 空白。

| 觀察 | 變更前 HEAD | 受審版本 |
| --- | --- | --- |
| 原始品牌檔 | 兩次匯出後仍與 475 字元原稿相同 | 先增至 3057 字元，再增至 5639 字元 |
| 第二次正文寬度 | 1280 px | 1000 px |
| 第二次 CSS 的 `main` 最大寬度 | 由這次匯出設定決定 | 文件中先出現 1280，再出現 1000，後者生效 |

`skills/productive-ui/scripts/export-diagram.mjs` 第 23、45、46 行依序讀品牌檔、把它接在預設 CSS 後面、寫入固定的 `styles.css`。當輸入和輸出同檔，下一次讀回的品牌內容就含上一次產生的整份預設規則。第 47、57 行也固定使用該名稱。

建議在首次寫檔前處理這個明確的同檔情境。可以改用另一個輸出樣式檔名，並讓 HTML 和清單共用該名稱。若交付格式必須固定為 `styles.css`，就保留原檔、清楚告知使用不同輸出目錄。測試需以同一個品牌檔重跑兩個寬度，核對原稿原文與第二次實際版寬。

- 原稿為 [inputs/brand.css](inputs/brand.css)。兩次輸出可對照 [第一次的樣式](first-export/styles.css)、[第二次的樣式](deliveries/repeat/styles.css)。
- [原版 1280 px](before/repeat.png) 與 [受審版本 1280 px](screens/repeat-1280.png) 顯示實際差距。數值可查 [原版檢查](before/checks.json) 與 [受審版本檢查](checks.json) 的 `repeat`。

## 既有成品問題

### 中優先 · 寬圖匯成靜態 PNG 時，最右一位參與者及訊息終點被裁掉

將 1180 px 原圖以文件示例寬度 1000 px 匯出。第 45 行的左右內距各 36 px，圖稿容器只剩 928 px。HTML 能向右捲動 252 px。第 56 行的整頁截圖只擷取容器當下可見區，導致 PNG 上方缺少「館際調閱中心」整欄及箭頭終點。附在下方的文字流程仍然完整。HEAD 原版實測相同。

- 比較 [原圖](screens/rendered-original.png)、[實際 PNG](deliveries/rendered/figure.png)、[HTML 捲到右側](screens/rendered-1000-right.png)。
- 此例把匯出寬度調成 1280 px 後，三欄都可見，見 [對照畫面](screens/plain-1280.png)。若希望遵守固定成品寬度，可單獨在製作 PNG 時等比例縮小超寬圖稿，保留 HTML 的原尺寸捲動。驗收需查看最右欄名稱與箭頭。

## 通過的操作

自製「預約館藏與跨館調閱」時序圖有三位參與者、四則訊息、巢狀可選步驟與兩條件分支，合計九筆事件。輸入分別為含 810 px 原圖的 [native.json](inputs/native.json)，以及指向 1180 px SVG 的 [rendered.json](inputs/rendered.json)。採用繁中品牌字體、底色、箭頭色、手機專用標題色及多行訊息。

| 操作 | 實測 |
| --- | --- |
| 以本機檔案開啟 | 兩種來源都可直接開啟 HTML，能收合後展開流程，並由圖說點開原始 SVG。 |
| 保留原稿 | 直接按 UTF-8 原文字比較兩種 SVG，含 CRLF 與檔尾換行，完全相同。 |
| 桌面及 320 px | 9 筆事件屬性順序、7 個可見訊息或分支標題、4 組完整路徑皆吻合。手機文字優先，沒有水平溢出。 |
| 樣式 | 使用獨立品牌檔時，標題色在桌面與手機依規則切換。省略 `--css` 時，使用預設配色。 |
| 交付清單 | 標準輸出與 `delivery.json` 相同。`outputs` 列出 HTML、CSS、SVG、PNG，加上清單本身即為交付目錄中的五個檔案。說明文件第 131 行相符。 |
| 實體大小 | 匯出寬度 320、1000、1280 對應 PNG 寬 640、2000、2560 px。 |

可直接查看 [桌面 1000 px](screens/native-1000.png)、[手機 320 px](screens/native-320.png)、[另一種 SVG 來源的手機畫面](screens/rendered-320.png)、[以 320 px 直接輸出的 PNG](deliveries/mobile/figure.png)。

## 變更與測試覆蓋

檢查工作目錄相對 HEAD 的差異，主要變更為把內嵌樣式改為獨立檔、用相對連結載入，並更新清單與文件。事件投影、圖稿尺寸、頁面截圖方式都沿用舊版。`package.json` 第 14 行在兩個 Python 測試後串接 `node scripts/export-diagram.test.mjs`。審查時該測試檔在工作目錄尚未納入 Git 追蹤，交付時應一併帶上。

先完成 [獨立判斷](first-observations.md) 再讀取既有測試。將受審腳本與既有測試原樣複製到獨立子目錄執行，兩種來源均通過，詳見 [既有測試執行紀錄](existing-test-run.json)。第 14–25 行將品牌來源和交付目錄分開，固定 480 px 圖搭配 800 px 畫面。第 57–62 行檢查手機區塊顯示及 PNG 能否解碼。這些條件會漏掉同檔覆寫、二次匯出版寬錯誤，以及固定成品內容被裁掉。

## 重播

在專案根目錄用 Node v24.15.0、Playwright 1.65.2、Chromium 159.0.8154.6 執行。腳本僅寫入本審查目錄，使用背景瀏覽器與本機檔案，執行後關閉瀏覽器。

```sh
work=.artifacts/joint-iteration/export-diagram-review/independent
node "$work/replay.mjs"
sh "$work/compare.sh"
sh "$work/existing-test.sh"
```

[匯出指令](commands.txt) 逐一列出實際參數。[重播程式](replay.mjs) 會重建自製輸入、匯出、操作畫面與 [檢查結果](checks.json)。[原版比較](compare.sh) 使用執行當下的 HEAD，審查當時使用的原版腳本留在 [before](before/export-diagram.mjs)。[既有測試重播](existing-test.sh) 將測試建立的暫存目錄限定於此處。

