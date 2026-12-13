# Productive UI 比較頁發布容量調整獨立首判

審查固定在 f7205c2e2b0a597d02d4397ae769b8fdf5b838bf 的正式站。起始 checkout 為 e046efe356970a5e1ef8c92989c3127876bbaef4，docs 及建置器相對部署版無差異。先由發布腳本、維護中的產品資料與正式站獨立核對，尚未參閱作者歸檔報告。

**結論**　容量、來源、圖檔、互動與替代入口符合目標。另有一項既有 ARIA 屬性錯置，未修，保留原始重現紀錄。修復後需另行驗證。

- 建置預期低於十進位 1,000,000,000 bytes。實測 29,750 檔、796,472,369 bytes，與逐檔加總一致。15 個 fixture 通過。保有建置輸出時 checkout 16,666,050,560 bytes，僅排除 .git / node_modules 為 6,986,997,760 bytes，根分割區 72%。
- 7 產品 783 組 1,566 欄皆按原始資料推算目的地，核對發布模組與正式站。1,204 欄固定在部署版的 1,177 條 Git 路徑。362 個共用資產留在 Pages。1,566 次本機像素解碼均符合前後各自尺寸，包括 4 組不同高度。2,254 個產品點陣檔（185,921,215 bytes）保留於 Git，1,509 個非點陣檔仍發布。比對 31 檔 1,457 個改寫位置，全部找到應指向的版本網址。
- 542 個相異報告與證據目標按指定 Git 版本或本機發布包逐一查路徑。另取正式 10 個資源，包含來源、patch、說明、研究、圖與 ZIP，均 HTTP 200。首頁、Work、兩個產品介紹頁在寬 320 及 1440 解碼共 14 個跨頁圖片實例，互動圖表頁出現 3 張圖。
- Chrome 152 公開站 1440 × 900、390 × 844、320 × 568，共 28 組實例、84 個模式狀態、56 個相異圖片 URL、17 次全新分頁重開與 9 次完整圖片入口。無水平溢位。品牌標誌、Manrope、模組、樣式載入正常。兩次窄螢幕初始 1440 圖請求被瀏覽器取消，最後 390 圖正確，該 1440 原圖另取得 HTTP 200 並解碼。
- 尚未修復。第 1、392、783 組分別於 1440、390、320 寬，在 Compare 將 #reveal-position 按 End 後切 Before 再切 Compare。預期 value、CSS 位置及 aria-valuetext 指向相同比例。實測 value 50、CSS 50%，aria-valuetext 仍為 100 percent before, 0 percent after。390 實例的分隔線 x 從 194 到 373 又回 194，重整後 aria-valuetext 才回 Half before, half after。Chrome 152 及 Chromium 159 無障礙樹在切回後均顯示數值 50，風險在讀取文字屬性的輔具。docs/cases/products.js 第 68–69 行只重設 value 與 CSS，第 121–124 行僅在 input 事件更新文字。該程式相對部署版的上一版無改動。
- 重現網址 https://susuky.github.io/productive-ui/cases/?case=atlas&view=hrv-phone-12&mode=compare 。保留 public.json、aria-links.json、aria-tree.json、aria-chromium-tree.json、compare-*.png 及 live-*.png。

實際 tokens 及 cost 為 null。
