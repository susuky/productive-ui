# Subtitle Studio 原文保存複驗

**通過。** 收件人實播可完整讀到 `票價 < $5。`、下一行 `Tickets < $5.`，以及教學字幕 `Type &lt; and &amp;.`。兩種輸入各走 VTT、SRT 三輪，合計 12 次重匯入及再下載。驗收涵蓋 31 個實際下載檔，234 項檢查通過，0 項差異，0 個執行例外。

測試入口為 `docs/apps/subtitle-studio/`，指定快照 `09d02f2f4fed1a488df492add46dafaf591eb0ea`。先依需求、原始舊專案、公開 README 與可見界面完成獨立操作，將結果寫入 [first-judgment.json](first-judgment.json) 後才讀取產品程式。完整觀察值與預期值記在 [checks.json](checks.json)。

## 收件人看到的內容

| 操作 | 接收端結果 | 可直接檢視的證據 |
| --- | --- | --- |
| 桌面 1440 × 900，逐字輸入雙語和實體名稱 | 第二段在 3.100–5.600 秒有兩行完整價格，第三段文字保留兩個 & 字元及分號 | [預覽](run3/typed-price-preview.jpg) · [第三輪原生播放](run3/typed-vtt-3-native-2.jpg) · [第三輪 VTT](run3/typed-vtt-3.vtt) |
| 390 × 844，觸控匯入自製 [prices.srt](prices.srt) | 同一批文字在附帶播放器及獨立播放器均完整。SRT 再下載後交由 FFmpeg 解碼，仍有相同換行與符號 | [預覽](run3/imported-lesson-preview.jpg) · [附帶播放器](run3/imported-vtt-3-bundled-3.jpg) · [第三輪 SRT](run3/imported-srt-3.srt) · [解碼文字](run3/imported-srt-3-decoded.ass) |
| SRT 實際畫面 | FFmpeg 以 libass 將下載的字幕畫在原片上，兩組原文清楚可讀 | [第 4 秒](run3/typed-srt-4.jpg) · [第 7 秒](run3/typed-srt-7.jpg) |
| 自製 [style.vtt](style.vtt)，按 ] 後改字再 Ctrl+Z | 從 3.100–5.600 移至 3.200–5.700。改字時只重寫該句，復原後原文、NOTE、STYLE、斜體、講者 May、識別碼 fare-zh-en 與定位全部回復 | [改字](run2/style-edited.vtt) · [復原匯出](run2/style-undo.vtt) · [綠色斜體播放畫面](run2/style-undo-bundled-2.jpg) |
| 乾淨環境 320 × 568 還原 [專案](run2/style-transfer.json)，重開同一影片，再重載頁面 | 原生播放器讀到講者 May、斜體中文、line 82%、position 50%、size 88%、align center。再次 Undo 回到 3.100–5.600 | [手機預覽](run2/style-restored-preview.jpg) · [接收端](run2/style-restored-native-2.jpg) · [復原後 VTT](run2/style-transfer-undo.vtt) |
| 320 × 480，開啟原始 [legacy-caption.json](../inputs/legacy-caption.json) | 重開影片前已有正確兩行。實播與兩種下載均正確。依序撤銷至原句 3.200、3.100、3.000 秒，第四步還原空專案 | [接收端](run3/legacy-native-2.jpg) · [專案歷史](run3/legacy-export.json) · [第四次復原](run3/legacy-undo-4.jpg) |
| 320 × 480，從本機開片，再離線關閉分頁並另開頁面 | 離線重開可播放、觸控向後移 100 ms、編輯教學字句並復原、下載 VTT 與 SRT。下載後在另一個環境播放 | [離線重開](run2/offline-reopen-preview.jpg) · [編輯](run2/offline-edit.jpg) · [VTT](run2/offline.vtt) · [SRT](run2/offline.srt) |

桌面使用鍵盤事件和中文逐字輸入。小螢幕採 Chromium 觸控模擬，以按鈕、觸控捲動、檔案選擇器及實際下載執行。跨環境轉移使用全新瀏覽器 context。離線測試在同一 context 保留站點資料，瀏覽器網路設為離線，關閉編輯頁後另開入口，檢查 `navigator.onLine` 為 false。測試程式未直接寫入 localStorage 或 IndexedDB。

## 判斷依據與資料路徑

VTT 由產品附帶播放器及 [獨立接收頁](native.html) 直接載入下載檔。兩者使用 Chromium 的原生字幕軌。獨立頁只將所選影片和 VTT 掛到 video 與 track。播放中檢查字幕軌的 showing 狀態、當前時間、activeCues 及字幕轉成的可見文字，再截取畫面。首輪與第三輪的兩個接收頁均完整，第一、第二次重匯另以獨立頁逐次驗證。SRT 每輪都對照下載文字和 FFmpeg 解碼結果。

寫下獨立判斷後檢視產品程式，原問題的關鍵在於 WebVTT 將裸露的 `<` 視為標記起點，亦會解讀字元參照。`model.js` 的 `parseSRT` 保留純文字，`parse` 為 VTT 同時保留可讀內容及原始標記。匯出時 `payload` 先核對兩者語意，文字有變動便先轉義 & 再轉義 <。因此輸入 `<` 會下載為 `&lt;`，輸入字面 `&lt;` 則下載為 `&amp;lt;`，播放器解讀一次後得到各自的輸入。SRT 直接寫入可讀文字。`restoreCue` 處理舊版的裸露比較符號，`app.js` 在專案還原時逐筆處理字幕。原文與樣式均符合這條資料路徑。

## 重播與初次失敗紀錄

在專案根目錄執行。環境使用 Node.js 24.15.0、Playwright 1.65.2、Chromium 159.0.8154.6、Python 3 與支援 subtitles 的 FFmpeg 6.1.1。可用 CHROME 環境變數指定相容瀏覽器。腳本啟動僅綁定本機的暫時 HTTP 服務，使用產品隨附 sundown.webm，每次建立獨立結果目錄。

```sh
node .artifacts/joint-iteration/final-product-review/subtitle-recheck/replay-v2.cjs
```

[便攜重播包](replay.tar.gz) 內含測試器、自製 SRT 與 VTT、獨立播放器和原始舊專案。解壓到有相同產品目錄及 Playwright 環境的專案根目錄後，執行 `node subtitle-recheck/replay-v2.cjs`。

- 初次探查用文字選中隱藏按鈕。改採可見按鈕的無障礙名稱後成功，保留 [首次紀錄](explore1.log) 與 [調整紀錄](explore2.log)。
- [run1](run1/checks.json) 的附帶播放器在取樣時只播放到約 0.19 秒，共 14 項過早取樣造成的差異。另有兩個測試器例外，分別是範例切換完成前取得上傳按鈕，以及以單頁模式開第二個分頁。[原程式](replay-v1.cjs) 和 [原始失敗輸出](run1.log) 留存。
- [修訂測試器](replay-v2.cjs) 改為連續播放至指定時間才讀取、等待編輯欄出現、明確建立多頁 context。[run2](run2/checks.json) 完成樣式與離線 79 項，[run3](run3/checks.json) 完成逐字輸入、SRT 匯入、舊專案 155 項。兩批使用同一版測試器，產品未更動。

