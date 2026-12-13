# Productive UI 歷史比較圖發布獨立審查

**發布容量與原圖遷移通過，互動驗收有兩項未修。** 比較把手到達端點時在窄視窗超出邊界，切換模式時分隔線的 ARIA 文字沒有同步。兩項都出現在本次部署前已存在、此版未變更的比較器程式。

本輪檢查 [正式站](https://susuky.github.io/productive-ui/cases/) 的 f7205c2e2b0a597d02d4397ae769b8fdf5b838bf，[Pages 49062886816](https://github.com/susuky/productive-ui/actions/runs/49062886816)。起始 checkout e046efe356970a5e1ef8c92989c3127876bbaef4 的 docs、建置器、比較測試與發布版相同。先完成[獨立首判](first-findings.md)，再核對作者證據。回看最初保留的端點截圖時察覺把手越界，另做邊界量測，將首判「無水平溢位」的適用範圍限於三模式的預設位置。首判原文保留。

## 尚未修復

### 1. 320 與 390 px 視窗的分隔把手越界

在 [Silver Room 窄版](https://susuky.github.io/productive-ui/cases/?case=silver-room&view=narrow&mode=compare) 用 320 × 568，在 [Atlas HRV](https://susuky.github.io/productive-ui/cases/?case=atlas&view=hrv-phone-12&mode=compare) 用 390 × 844。聚焦 Compare 的分隔滑桿，先按 End 再按 Home。

| 輸入 | 預期 | Chrome 152 實測 |
| --- | --- | --- |
| 置中 | 頁面符合視窗寬 | 寬 320、390，皆無橫向捲動 |
| End | 分界到最右，完整把手和焦點環留在畫面 | 桌面窄窗 scrollWidth 為 327、397，均可向右捲 7 px。模擬手機時 innerWidth 增至 327、397 |
| Home | 分界到最左，把手保持可見 | 兩個寬度的把手範圍皆為 x = −7 到 39 px，左側被裁切 |
| 1440 × 900 對照 | 全區間無溢位 | Home、End 均在視窗內，最大水平捲動為 0 |

[桌面窄窗數據](edges-desktop.json) · [模擬手機數據](edges.json) · [320 Home](edge-desktop-320-Home.png) · [320 End](edge-desktop-320-End.png) · [390 End](edge-desktop-390-End.png)

根因在 `docs/cases/viewer.css` 第 22–25 行。46 px 寬的把手以分隔線為中心，兩側各伸出 23 px，手機頁邊距僅 16 px。把手與外側焦點環受裁切，窄視窗多出水平捲動。修正時讓把手含焦點外框保持在可見區內，分界線及圖片裁切維持真實的 0% 與 100%。重驗要比對指定的視窗寬度及把手實際左右界。

### 2. 分隔線重設時保留上次的 ARIA 文字

在 [Atlas HRV](https://susuky.github.io/productive-ui/cases/?case=atlas&view=hrv-phone-12&mode=compare) 將焦點移到 `#reveal-position`，按 End，依序選 Before、Compare，再次聚焦滑桿。第 1、392、783 組在 1440、390、320 px 都重現。

| 狀態 | 實際 value 與 CSS | 實際 aria-valuetext |
| --- | --- | --- |
| [初始](compare-initial.png) | 50 與 50% | Half before, half after |
| [按 End](compare-end.png) | 100 與 100% | 100 percent before, 0 percent after |
| [切回 Compare](compare-reset.png) | 50 與 50% | 100 percent before, 0 percent after |
| [重整](compare-reopen.png) | 50 與 50% | Half before, half after |

預期切回時文字也恢復對半。390 寬時分隔線 x 由 194 移至 373 再回 194，文字仍描述全為 Before。採用該文字屬性的輔具可能取得過時比例。[Chrome 152](aria-tree.json) 與 [Chromium 159](aria-chromium-tree.json) 的無障礙樹均回報數值 50，未做實機語音測試。[DOM、位置及畫面紀錄](aria-links.json)

`docs/cases/products.js` 第 68–69 行重設數值與 CSS，第 121–124 行僅在 input 事件更新文字。重設與拖曳可共用同一個更新函式，重驗應核對三項狀態相符。

## 容量、路徑及操作覆蓋

| 項目 | 預期 | 獨立結果 |
| --- | --- | --- |
| 發布容量 | 小於 1,000,000,000 bytes | 29,750 檔逐檔加總 796,472,369 bytes，與建置輸出、正式部署紀錄一致，距上限 203,527,631 bytes |
| Checkout、維護檔及根分割區 | 至多 32 GiB、僅排除 .git 與 node_modules 後至多 8 GiB、根分割區小於 80% | 保留建置時 16,666,050,560、6,986,997,760 bytes、72%。刪除重建站點後為 15,792,586,752、6,113,533,952 bytes、72% |
| 歷史原圖 | Git 版本保有原檔，發布版保留非點陣資料 | 2,254 個產品點陣檔共 185,921,215 bytes 在版本庫且未重複發布，1,509 個非點陣檔保留 |
| 全量比對 | 產品、順序、每組前後 URL、尺寸與資料一致 | 7 產品 783 組共 1,566 欄相符。1,204 欄連到固定版本的 1,177 個相異原圖路徑，362 欄留在共用 assets。Pillow 逐欄載入本機原圖像素，包含 4 組前後高度不同的畫面 |
| 正式站模組 | 瀏覽器實際使用版本與獨立重建一致 | product-data.js?v=456 回傳 1,114,322 bytes，逐字相同。跨 31 個發布檔核對 1,457 筆改寫紀錄，均在該檔找到應指向的固定版本 URL |
| 來源及下載 | 原始報告、下載與研究入口可用 | 542 個相異目標中 111 個按發布包與 Git 核對，431 個按指定 Git 版本核對。另 10 個正式請求均 HTTP 200，涵蓋 Markword 來源 JSON 和 patch、Atlas 與 Kanso 說明、書店離線 ZIP（13 個項目含 index.html）、研究圖庫與原圖、來源重播及 Atlas 原圖 |
| 瀏覽器必要檔 | JS、樣式、字型、圖標及圖表可用 | 品牌標誌 150 × 150，Manrope 已載入。首頁、Work、Kanso 和 Atlas 介紹頁在 320 和 1440 px 解碼 14 個圖片實例。Atlas 圖表頁載入 charts.js 並呈現 3 個圖表 |
| 實際操作 | 產品與畫面可選，三模式、前後尺寸、入口、重開均正確 | Chrome 152 桌面 1440 × 900 測 8 組、手機 390 × 844 測 11 組、320 × 568 測 9 組。7 產品各涵蓋三寬。共 28 個相異畫面、56 個相異圖址、84 個模式狀態、17 次新分頁重開及 9 次完整原圖點擊均符合預期。額外端點與重設問題見上文 |

執行專案原生命令 `python3 -B scripts/test-build-pages.py --browser`。標準發布測試 10 項，另由 `--browser` 驗證 5 項，涵蓋同一預覽的分頁通知、重載後不同預覽資料隔離、AudioMass 屬性偏好、Cache 清理範圍及 IndexedDB 草稿隔離。共 15 項通過。

[建置結果](build.json) · [容量量測](capacity.json) · [15 項 fixture](fixture.json) · [逐產品統計](static.json) · [公開站操作紀錄](public.json) · [下載及研究抽查](linked.json)

按 product-data.js 的產品與畫面原始順序，從 1 起算。第 187 組覆蓋前後高度差，306、617、655 覆蓋共用圖，392、425、593、717、759 與 783 涵蓋清單中段及末段。實際點擊 Before、After 圖及 Compare 內 Open image，並在新分頁檢查原始尺寸。初始窄螢幕載入有兩次 1440 px 預設圖請求取消，最後顯示正確手機圖。該預設原圖另以 HTTP 200 取得及解碼為 1440 × 900。未出現 JavaScript 例外。

[第 1 組桌面](live-1440-1.png) · [第 392 組手機](live-390-392.png) · [第 783 組窄版](live-320-783.png)

## 首判後核對作者紀錄

作者在 `research/publication/joint-release/case-archive/` 保留首次對共用圖網址判定錯誤的失敗紀錄、短版號 4fb7f5859 的 1,566 次圖片載入，以及補正 SVG MIME 後的 21 個畫面。短版建置的 796,274,217 bytes 加上 6,392 條網址各增加 31 個字元，正好等於完整版本的 796,472,369 bytes。

正式站原測試逐筆核對 1,566 個目的地，21 次公開操作採每產品第一個 view 乘三寬，對應 7 個相異畫面。其腳本點擊模式並核對連結屬性，重整後檢查 Compare。此輪以另外 21 個相異畫面擴大抽樣，實際開啟原圖並核對按鈕選取、可見圖層、分隔位置與文字。作者原測試未涵蓋分隔線端點及模式重設後的 ARIA 文字。[覆蓋差異](coverage.json)

本輪保留上述兩個未修問題。可重建站點已刪除，測試瀏覽器及臨時伺服器均已結束。實際 tokens 與 cost 均為 null。

