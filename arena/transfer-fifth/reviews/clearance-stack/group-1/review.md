# 組裝間隙工具 · 第 1 組匿名審查

**明天我會接著用 Z32。** 在 320 × 480 上試改第 4 件時，編號 w-32、單位 µm、試算區間、極限值各增加 0.065 mm 和套用按鈕都看得見。換機時選 Project JSON 能帶走兩個版本，接收端可還原原件，再按 Undo 回到新版。

四份都完成 12 項核心操作，共 48 項通過、0 項失敗、0 項受阻、0 項未觀察。**差距最大的是換機後按 Compare 時用哪份資料作基準。** 另外測試的含版本檔與兩檔重建路徑，獨立記在各產品的 additionalTransfer。

| 面向 | 第 1 | 第 2 | 第 3 | 第 4 | 已比較配對 |
|---|---|---|---|---|---|
| 視覺 | Z32 | Z13 | Z05 | Z06 | 6/6 |
| 容易度 | Z32 | Z13 | Z06 | Z05 | 6/6 |
| 隔天續用 | Z32 | Z06 | Z13 | Z05 | 6/6 |

三項均無平手。每欄位置由左到右對應 3 勝 0 敗、2 勝 1 敗、1 勝 2 敗、0 勝 3 敗。逐對理由見 visual.json 和 rankings.json。先依 Z05、Z06、Z13、Z32 查看三尺寸各六張畫面，共 72 張，並開啟實際入口核對版面。視覺結果已於 2026-12-13 16:07:02 UTC 獨立寫入，之後才讀操作題與對照值。Z05 是第一次操作這組題目，後三份沿用已熟悉的題目與資料。

## 初次使用與讀取既有圖面

| 產品 | 從空白開始 | 讀入既有圖面 | 第一次看見的重點 |
|---|---|---|---|
| Z05 | New → Create，改掉 New part，再加第二件 | 桌面 Import，手機 Open → Import JSON | 三個間隙值等大，負值和干涉段用紅色。手機先看到排行，390 首屏只到 Dimensions 標題。 |
| Z06 | Assemblies → New assembly → Create，直接進第一件表單 | Import 選檔即載入 | 兩端極限最大，名義值在機械圖下。桌面 Actual limits 方便回查圖面，手機收合排行仍讀得到長套筒全名。 |
| Z13 | New → Create assembly，從空表加兩列 | Import → JSON file → Import JSON，可先讀件數和區間 | 桌面用橫向量尺和行內占比，390 首屏可讀第一件三個數字。320 專案名稱靠近編輯鈕，窄結果條保有單位。 |
| Z32 | File → New assembly，再逐件填入並套用 | 桌面 Import，手機 File → Import JSON，選檔後 Open assembly | 桌面五件與貢獻均在首屏，長套筒名折行。零點虛線明顯，其他刻度沒有數字。手機編輯窗有即時差值。 |

## 核心操作紀錄

四份都得出下表數值。三數依序為名義、最小、最大間隙，單位 mm。各次實際截圖、欄位值和操作路徑由 results.json 逐題連到原始紀錄。

| 檢查 | 實際動作與觀察 |
|---|---|
| C01 | 建 Pilot bore 正向 10、0、+0.003 mm，首件名義 10.000。再扣 Shoulder 10000、−6、0 µm。結果 0.000 / 0.000 / 0.009，可剛好接觸。 |
| C02 | 匯入 j-17 五件，讀到 0.075 / −0.049 / 0.134，跨度 0.183，同時存在干涉及正間隙組合。 |
| C03 | s-1 改為扣除，得到 −0.025 / −0.153 / 0.030，Undo 回原件。offset 為 0.000 / −0.070 / −0.030，任何合法組合都干涉。 |
| C04 | 貢獻由大到小為 br-2 70、cs-1 50、w-31 35、w-32 20、s-1 8 µm。br-2 下上偏差改為 −0.005、+0.010 mm 後剩 15 µm，間隙 0.075 / −0.004 / 0.124。下一件優先縮小 cs-1。 |
| C05 | 找同名墊圈中的第四件 w-32，換成 0.255、−0.008、+0.012 mm，切回 255、−8、+12 µm。w-31 保持 220、−10、+25 µm。兩次皆為原間隙。 |
| C06 | w-32 改 190，先撤回，再改一次。Original 對 Current 三值均增加 0.065，成為 0.140 / 0.016 / 0.199，跨度仍為 0.183。Undo 回原件，Redo 回新版，另存 Revised。 |
| C07 | 正向 Trial spacer 60、−3、+4 µm 加入後六件，0.135 / 0.008 / 0.198。移除回原件。再刪 w-32 後四件，0.330 / 0.218 / 0.381。Undo 後下載圖面順序為 cs-1、br-2、w-31、w-32、s-1，與原始五件相符。 |
| C08 | invalid.json 下偏差 +0.040 超過上偏差 −0.005，四份均拒絕且原件仍在。手改 cs-1 下偏差為 +0.040，超出上偏差 +0.020，再修回 −0.030，下載圖面與原件相符。 |
| C09 | 都能關頁後重開新版。Z05 和 Z13 經 Open 選 Revised。Z06 走 Assemblies → 2 versions → Revised 的 Restore。Z32 以 File 重開 j-17，Compare 的 Revised 與 Current 差值均為 0。 |
| C10 | 各尺寸下載真實 CSV，五列都保有 j-17、原名稱、方向、單位、偏差、跨度和新版三值。滑軌, "東側" 及兩筆墊圈, "A" 均正確分欄。 |
| C11 | 另取一般圖面 JSON，開全新 context 接收。原順序、ID、名稱、單位和數值完整。w-32 改回 255 並提交，極限回到 −0.049…0.134。Undo 復至 190 後重下兩檔，存 Reopened 並關頁重開，極限仍為 0.016…0.199。 |
| C12 | 三尺寸皆完成 C06 及接收端操作，能區分 br-2、w-31 與 w-32。輸入 190、255 時焦點均留在指定欄位，中心可見。詳見下表及手機原圖。 |

Z05、Z06、Z13 在 C06 先存 Original，第一次試改後用 Undo 放棄。Z32 在匯入時自動建立 Original，先用 Cancel 放棄試算。Z06 比較要點 Original 旁的 Compare，再展開 1 changed part。其他三份直接在比較窗顯示零件差異。

錯誤狀態也影響續編。Z05 用 Check values 和破折號撤下數值，Z06 明列 Draft saved 及 Escape 或 Undo，Z13 用 Check dimensions、Gap range unavailable 中止計算。Z32 在錯值時標出 Current gap，按 Apply 仍留在原表單，修正後才可提交。

## 鍵盤與觸控

| 產品 | 桌面向前 Tab 次數 | 390、320 各至比較的 tap 次數 | 各至保存的 tap 次數 | 320 焦點欄寬 | 實際比較所需動作 |
|---|---:|---:|---:|---:|---|
| Z05 | 279 | 11 | 17 | 92 px | 上滑 46 px 讀 Δ，固定結果欄可同時看三數。 |
| Z06 | 225 | 11 | 18 | 87 px | 展開 1 changed part、向上滑，可見 w-32 由 255 到 190。 |
| Z13 | 184 | 12 | 18 | 90 px | 比較窗可捲 188 px，到底可讀零件變動與 Open A。 |
| Z32 | 58 | 11 | 17 | 277 px | 比較內容可捲 211 px，兩個版本並排標出第 4 件的上下偏差。 |

計數從 C06 的新頁到第一次開比較、完成 Undo 與 Redo 後保存 Revised。桌面以向前 Tab 尋找每個指定控制項、Enter 啟動，觀測的是這條路徑的焦點順序，快捷鍵或反向移動會改變次數。手機計算可見控制項和文字欄位的 tap，不含檔案選取視窗內動作、文字字元和後續補測的滑動。首輪沒有點錯件、失去輸入焦點或整頁橫向捲動。

## 隔天換機的實際差異

- **Z32** 的 Project JSON 含 Original 與 Revised。接收後 Compare 預選 Revised 對 Current，顯示三個 0.000。把 From 改為 Original，三項變成 +0.065，Restore “From” 後 Undo 成功。能從比較畫面核對原件、版本、位置和偏差。
- **Z06** 的 Assembly with versions 同樣帶走兩版。接收時可依兩個版本各自的區間選 Original，Compare 能重現 +0.065，Restore 後 Undo 成功。跨機保留版本使它在續用排序超過 Z13。
- **Z13** 與 **Z05** 帶一般新版 JSON 到乾淨環境，立刻按 Compare 會把先前的 Rotor cover 範例放在左邊。兩者最小值都由 0.115 對到 0.016，差 −0.099。Z13 明細寫出 ac-42 → j-17 和九項變動。Z05 在 320 上只露出 Before last…，更容易把範例當前版。兩者都實測可先匯入原檔、存 Original、再匯入新版，便得到 +0.065。Z13 用 Open A，Z05 由 Open 選原版，再按 Undo 均回到 190。

換機第一個比較畫面與原始值在 continuation/各代號/versions.png 和同名 JSON。後續動作保存在 history/各代號/，包含 first-choice、versus-original、restored、undo。這項延伸觀察影響續用選擇，C10、C11 分別依標準 CSV 和一般圖面 JSON 判分。

## 重放與證據

在本目錄執行以下指令即可產生全新一批紀錄。指定尚未使用的輸出目錄，可保留首次觀察。程式使用相對路徑找到匿名成品與共同輸入，環境變數 CHROME 可指定 Chromium 執行檔。

```sh
node run.cjs replay-core
python3 read_ui.py replay-core
node followup.cjs replay-continuation
node history.cjs replay-continuation replay-history
```

- Chromium 159.0.8154.6，離線 file 協定，英文、Asia/Taipei、DPR 1。桌面 1440 × 900 的 C06、C09、C10、C11 以鍵盤執行，C01 至 C05、C07、C08 使用桌面一般控制項。手機 390 × 640、320 × 480 為 Chromium mobile 與 touch 模擬，先 tap 欄位、再填字，檔案選擇視窗交付實體檔案。未顯示系統虛擬鍵盤。
- original-Z05 等四個首輪目錄下，各有空白建件、數值、版本、刪除、錯誤輸入及兩種手機紀錄。run.json 逐次保留控制項、Tab 順序、下載原名及瀏覽器錯誤。各狀態 PNG 是原始視窗畫面，同名 JSON 記錄文案、欄位、焦點與捲動。
- 每個版本流程的 sent.json、sent.csv 為發送檔，after-undo.json、after-undo.csv 為接收端操作後的重下檔。每一組均用共同 judging/verify.py 的 clearance 命令核對，結果分別在 sent.txt、after-undo.txt。共 24 份 CSV 與 24 份標準 JSON 通過。兩次額外驗證圖面放在 restored.json 與 corrected.json。
- visual-check.cjs 記錄各匿名入口與 72 張共同畫面的排列。layout.json 是各入口的實際寬度、字級及位置。phone-05.png 等四張為本組手機焦點、比較及保存實測畫面。version-views.png 左列是 320 上滑後的差異，右列是接收後首次比較。
- 首次啟動測具少寫 chrome-linux64 目錄，原稿 first.cjs 和 initial-Z05.log 保留，修正後由 run.cjs 執行。補測整理工具初版預期比較均有 modal，Z06 使用內嵌面板，首個錯誤存於 version-report-first.log。修正為讀取 Comparison 區域，沿用同批觀察產出 version-report.log。核心流程無選擇器重試、無瀏覽器錯誤。
