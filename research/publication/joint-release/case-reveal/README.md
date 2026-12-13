# 案例比較畫面的比例與窄螢幕修正

[新的獨立審查](../case-independent/review.md)在正式公開網站發現兩項問題：模式切換後螢幕閱讀器使用的比例文字未同步，以及 320／390 px 邊界操作時把手外框造成橫向溢出。原始失敗、畫面、程式與判斷完整保留。

## 修改與結果

切回 Compare 時，滑桿位置與 `aria-valuetext` 同時回到 50%。裁切位置與分隔線維持原比例，把手及焦點外框限制在畫面內。

`node research/publication/joint-release/case-reveal/verify.cjs` 在本機對三個案例、三種尺寸完成 18 次模式切換及 26 次 Home／End 邊界判斷。另含原問題 Silver Room 320 px 與 Atlas 390 px，各自以一般窄視窗及手機模式重播。

`local/result.json` 記錄實際寬度、滑動範圍、把手外框、比例文字及分隔線位置；全部通過。對應畫面保存在 `local/`。Chromium 159，2026-12-13 04:12 UTC。

公開重播使用同一腳本，設定 `PUBLIC_URL=https://susuky.github.io/productive-ui/` 與新的 `REVEAL_OUTPUT` 目錄。此處本機紀錄屬修正者驗證；公開重播及新代理的獨立判斷另行保存。

## 正式公開重播

公開部署 `39c6a5212`（[Pages run 49066035432](https://github.com/susuky/productive-ui/actions/runs/49066035432)）成功。相同腳本於 2026-12-13 04:24 UTC 對正式網址完成 18 次模式切換與 26 次邊界檢查，全部通過；結果、畫面、部署紀錄在 `public/`。GitHub 實際發布為 29,750 檔、796,472,564 bytes，原始圖檔仍保留。

## 新代理獨立驗收

[正式站獨立驗收](../case-public-recheck/review.md)通過：四組原圖、五種視窗設定、300 個狀態，另有 20 次重開比較及 16 次原圖分頁。320／390 px 最大橫向捲動均為 0，焦點外框距視窗至少 17 px；DOM 完整比例文字與 Chromium 可存取數值分別核對。原始指派網址筆誤及測試端對可存取樹的錯誤假設一併保留，產品缺陷 0 件。
