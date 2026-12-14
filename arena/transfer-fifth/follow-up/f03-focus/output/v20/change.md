# SVG-Edit v20 文字編輯與復原

## 固定產品與原始輸入

- 入口 `reviewed-v20/site/index.html`，完整來源 `reviewed-v20/source/` 共 678 檔。凍結時間及差異檔對應來源見 `reviewed-v20/version.json`。
- `upstream-to-v20.patch` 針對原始 SVG-Edit 7.5.0。 `first-to-v20.patch` 針對首次交付 f03。 `v19-to-v20.patch` 針對上一個固定版本。三份各自對相應來源執行 `patch --dry-run --batch -p1`，結果見 `patch-dry-run.log`。
- 以下檔案除特別註明外都以 `output/v20` 為基準。這是作者操作紀錄，獨立審查入口與門檻在修正目錄的 `REVIEW-v20.md`。

## 可觀察修正

v19 重播三個尺寸的 Soooa，Home、Right 兩次後鍵入 o。復原與重做分別跳到 [5,5] 及 [6,6]，續打 2 下載的字序是 Sooooa2。這三組和桌面另三種中段編輯合計四組全敗，見 `before/quick-results.json`。同桌面上游雙擊得到 Soo2ooa。

原語句把文件文字寫回文字欄，瀏覽器同步把選取移至尾端。現在由 beforeinput 或 compositionstart 取得實際選取起訖和方向，將修改前、修改後的範圍附在原本的批次命令。文字變更、復原管理器、工具列都回傳本次實際命令。文字編輯捷徑復原同一元素時套用命令的修改前範圍，重做套用修改後範圍，接著重繪畫布。其他元素或色票歷程沿用目前範圍。既有命令棧依舊負責順序與復原後的新分支。

固定版快速重播四組全過。三尺寸 Soooa 復原回 [2,2]，畫布 x=113.453125，重做回 [3,3]，x=124.578125，續打下載為 Soo2ooa。見 `frozen/quick-results.json`、`frozen/traces/`、`frozen/native/`。原始上游對照另外列在 original，其原生另存主控台訊息保留在 traces。

對 Miiixii 反向選取 [2,5] 的 iix，組字 ㄖ、ㄖㄨ 後取消。Chromium 送出空字串 compositionend 之前，deleteContentBackward 已刪掉預覽與原選區。v19 留下 Miii 及 [2,2]，歷史多一筆。v20 還原原節點、文字與反向範圍，歷史維持一筆 Open；續打 R 得 MiRii，復原回 [2,5] 的 Miiixii。比較 `selection/baseline/baseline-backward-320.json` 與 `selection/final/final-backward-320.json`，另有 390 和 1440 對應檔。steps 記錄原生事件的 isTrusted、inputType、data、欄位、選取及當時文件，states 保存取消前、後及真正的下一次輸入。

首輪多行截圖與量測發現第二行游標從 y=107 延伸到 158，實際第二行應是 138 至 158。第一行整行選取也會被第二行不同的 x 起點截短。現在依 SVG 每字位置與高度繪製游標及反白，滑鼠與完整觸控反向拖選也保存方向。見 `selection/geometryBefore/`、`selection/final/*linebox*.json` 及各自的 screens，另外以字形中心命中反白路徑、字形上下界與實際游標線座標核對。

## 作者驗收

Chromium 159.0.8154.6，en-US、DPR 1。桌面 1440×900，觸控 390×640 和 320×480。鍵盤直接輸入與 Chromium 原生 IME 事件，手機用 tap 或 touchStart、九次 touchMove 與 touchEnd。頁內讀取選取、文件與游標，編輯均由原生操作觸發。

| 契約 | 組數 | 成果及入口 |
| --- | --- | --- |
| v19 全套原期望重播 | 61/61 | `contract/full-results.json`。實際下載 168 SVG、3 JSON；含顏色、選取、圖層、開啟與存檔、焦點、單位與上下限、各種文字、定位及歷程。 |
| 位置、選取與輸入 | 30/30 | `selection/final/summary.json` 和 `selection/additional/summary.json`，合計 1113 項、36 SVG。反向選取、取消、剪下貼上、刪至空白、跨行、跨元素、工具列、分支、滑鼠與觸控拖選。 |
| v19 精度與非法草稿 | 3/3 | `precision/final/*/precision/record.json`，387 項、42 SVG。三尺寸均含精確單位步進、尺寸讀回、步進受限與非法草稿。 |
| 固定網站再驗 | 4/4 | `frozen/quick-results.json`，重複字元與中段編輯。這四組另列。 |

正式採計 94 組，246 份產品 SVG 經 ElementTree、Rsvg 96 DPI 和 Cairo 讀回，3 份 JSON 匯入。首輪、上游對照和固定版快速複驗均另外保存。讀回入口為 `contract/readback.json`、`extra-readback.json`、`native-renders/`、`accepted-readback.json`。額外手動檢閱三尺寸畫布及獨立渲染。每尺寸分支與色票移轉流程均關閉原 Chromium 並重新啟動程序，載入實際 SVG 與原生匯出的 Cypress 41 JSON，重開後再次套色、文字歷程與續打，另存得到 MiQZ如Xii 和 #3A8AA9。

## 建置與既有單元測試

六個修改檔的 node --check、npm run build --offline、npm run lint --offline 及專案 scripts/check.py 皆結束碼 0。Vite 提示未來預設載入器的設定相容性。專案檢查維護連結通過，另列既有凍結樣本的 623 個斷鏈。詳見 `validation.json` 與各自 log。

在 v19 凍結來源的獨立副本與 v20 同樣執行 `./node_modules/.bin/vitest run --maxWorkers 3`，均為 593/629，45/47 檔。36 項失敗的名稱與首行錯誤一一相同。32 項 text-actions 的模擬文字節點缺 getNumberOfChars，另 3 項讀取空字形的 x，1 項 se-spin-input 測具預期一次 17，收到 12 與 17。原生瀏覽器的數值按鈕、歷史步數及下載值另按契約實測。保留 `vitest-v19.log`、`vitest.log` 和 `unit-comparison.json`，原始測試與期望保持不變。

## 首次嘗試與重播

- 原生組字與刪除的最早事件流在 `before/events.log`。完整首輪在 `contract-first/`、`precision/accepted/`、`selection/first/`。新增分支測具在第一個新瀏覽器階段漏接 ime，保留 `selection/transitions-first.cjs` 和 first.log，補上參數後完整重播。多行顯示的首輪失敗與後續修正在 `selection/geometryBefore.log` 和 `selection/final.log`。
- 匯總器首次輸出 `read-extra-first.log` 在建立摘要時因覆用變數發生 KeyError，修正名稱後重新讀取相同下載物。其原始程式與重跑結果分別為 `read-extra-first.py` 和 `read-extra.log`。
- 以修正目錄為基準，將 `output/v20/frozen` 內的 replay.sh、review.cjs、readback.py、results.py 及根層 svg 測試輸入複製至同層新目錄，在該副本執行 `bash replay.sh quick` 或 `bash replay.sh full`。完整流程所用坐標、讀回規則和比較值均保留上一輪原契約。
- 在 `output/v20/selection` 使用未使用過的 RUN 名稱，例如 `SITE=../../../reviewed-v20/site RUN=again node follow.cjs`。全套執行會使用已保存的原生色票 JSON。所有操作與首次失敗樣本皆留在各自的輸出目錄。
