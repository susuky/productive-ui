# Arena 結果定位獨立審查

**指定結果、未發表狀態、正常總覽與可複製命令都通過。切回 Run 與返回準備比較有兩處操作障礙。** 使用者從已發表結果回到 Run 必須穿越很長的頁面。從未發表狀態點入 Prepare a comparison，手機首屏又看不到完整的比較選擇。

## 兩個影響下一步的缺陷

### 1. 已發表結果和 Run 距離太遠

在 /arena/?view=results&run=seventh-h32 開啟的首屏，三尺寸都直接看到選中的 ID、Productive UI · candidate、12 / 12 與可開啟的候選預覽。結果卡未顯示 Recording regions，亦缺少就近回到 Run 的操作。換到 miniPaint comparison 或 SVG Palettes，卡片標題和分數相同，只靠 ID 辨識任務容易弄錯。

| 首屏 | 結果區捲動位置 | 本次從 h32 到 Run | 再由 h03 到 Run |
| --- | --- | --- | --- |
| [1440 × 900](pass01/1440-history.png) | 7392 px | 28 次 Tab | 27 次 Tab |
| [390 × 640](pass01/390-history.png) | 15014 px | 7 次快速滑動 | 5 次快速滑動 |
| [320 × 480](pass01/320-history.png) | 16812 px | 8 次快速滑動 | 6 次快速滑動 |

這是本次實際操作次數，手勢慣性會影響次數。建議在同一列的 Run 選擇器或結果標題加入目前任務與準備比較入口。預期從目前結果直接到相應的 Task／Skill，保留該次選擇。

### 2. 從未發表狀態返回時，準備比較欄位在手機首屏之外

先將 Task 改為 miniPaint comparison，Skill 改為 Interface Design，再回 Results。三尺寸都立即顯示完整未發表名稱與 Prepare a comparison。點擊後，網址保留 task 和 arm，Run 也還原正確選擇，但頁面回到最上方。

| 返回後穩定畫面 | Task 頂端 | Skill 頂端 | 首屏情況 |
| --- | --- | --- | --- |
| [1440 × 900](return01/1440-1500ms.png) | 307 | 361 | 可見兩欄 |
| [390 × 640](return01/390-1500ms.png) | 598 | 652 | Task 貼齊底部，Skill 在畫面外 |
| [320 × 480](return01/320-1500ms.png) | 722 | 776 | 兩欄都在畫面外 |

保留首次載入中的畫面，另用全新工作階段在 200、500、1500 ms 記錄。200 ms 時文件還在 loading，畫面曾呈現 Skills。500 和 1500 ms 都顯示 Run，選擇器位置相同。建議 Prepare a comparison 直接定位 Task，讓兩欄與可複製命令自然進入畫面。純 Run 仍可從完整說明開頭閱讀。

## 通過的實際路徑

| 操作 | 三個尺寸的結果 |
| --- | --- |
| 指定歷史 ID seventh-h32，重新整理 | Run 選擇器與結果標題立即可見，切到 Run 為 Recording regions / Productive UI |
| 改 Task 為 seventh-image-compare | 保留 productive-ui，網址改為 seventh-h03 |
| 改 Skill 為 interface-design 再回 Results | 移除舊 run 參數，無選中舊紀錄，立即出現明確未發表狀態與下一步 |
| 重新整理與新工作階段 | 未發表組合與已發表 seventh-h03 皆正確還原 |
| 返回準備比較，再換 productive-ui | 指向 seventh-h03，結果為 12 / 12，焦點在 Run 選擇器 |
| 換較早輪次 svg-palettes | 指向 fifth-f03，結果為 12 / 12 |
| 純 /arena/?view=results | 三尺寸都從 scrollY=0 的總覽開始 |

兩個 miniPaint 組合及 SVG Palettes 各在三個尺寸啟動 Copy，9 次剪貼簿文字都與頁面命令一致。檢查了 --task、--arm、--id、--cohort 與 Task brief 的連結。沒有執行複製的準備命令。

[320 未發表](pass01/320-unpublished.png) · [390 未發表](pass01/390-unpublished.png) · [小螢幕新工作階段](pass01/320-image-new.png) · [較早輪次](pass01/320-older-result.png) · [純 Results](pass01/320-overview.png)

## 本機與公開站點

完整 docs HTTP 根目錄中，Arena 首頁、h32 JSON、候選頁及 1440 初始畫面都存在。2026-12-14 09:04:51–52 UTC 對公開站點逐一以 HEAD 觀察，[Arena 首頁](https://susuky.github.io/productive-ui/arena/) 回傳 200，h32 JSON、候選頁、桌面證據圖各為 404。這批新內容待發布。逐項網址與時間在 [public-status.json](public-status.json)。

## 原因與重播

先保存 [preliminary.json](preliminary.json)，再對照 docs/arena/arena.js。第 158–166 行在 Results 具有明確上下文時安排 Run 選擇器聚焦和捲入畫面，純總覽留在頁首。第 187–199 行負責重算命令、同步網址與清除不適用的 run。第 83 行的空結果連結保留原始條件，返回條件頁時沿用一般頁首位置。第 107–108 行的已發表標題呈現候選名稱、ID 與分數，附近沒有指向該次比較的入口。

主試驗為 Chromium 159.0.8154.6，en-US，deviceScaleFactor 1。實際 CSS 視窗與指定尺寸相同。首次觀察前未使用 locator 點擊或捲動，先讀視窗、選擇器與可見元素，再截取畫面。桌面以鍵盤操作。手機以 Chromium touchscreen.tap 與 touchStart、touchMove、touchEnd 觸控操作頁面。原生下拉浮窗由觸控展開，再以按鍵選擇列。初次量測程式誤用變數，改讀 devicePixelRatio 後重新擷取。

[結果](results.json) · [60 個狀態的原始觀察與剪貼簿](pass01/observations.json) · [返回時序](return01/320.json)

在儲存庫根目錄執行，主流程需 Node 與 Playwright Chromium。前兩支腳本接受完整靜態根目錄與選填的輸出目錄。預設另建重播目錄，並在結束時關閉瀏覽器與服務。

~~~sh
A=.artifacts/joint-iteration/arena-results-position-independent
node "$A/replay.cjs" docs
node "$A/return.cjs" docs
python3 "$A/public-status.py"
~~~

三尺寸平行主試驗耗時 33.877 秒，其他觀察時間列於 results.json。Host 請求 gpt-6.3-astra / max。模型自述為 Codex，GPT-6 系列。實際 token 與成本均未回報，記為 null。
