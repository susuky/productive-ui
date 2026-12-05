# 土間 · 陶藝課程

給陶藝老師使用的課程與報名管理網站。

[開啟網站](app/index.html) · [English](README.md)

目前入口：http://127.0.0.1:5840/studies/plain-brief-pottery/initial/app/

## 開始使用

1. 點選一堂課，查看正取名單與候補順序。
2. 按 **新增報名**，填入學員後儲存。額滿時會排入候補，送出前就能看到候補順位。
3. 從學員右側 **⋯** 編輯或取消報名。有空位時，第一位候補旁會出現 **遞補正取**。
4. 按 **撤銷** 可回復上一個操作。取消的報名也會留在當堂課的取消紀錄，可再恢復。
5. 按 **新增課程** 建立課表；課程自己的 **⋯** 提供編輯、匯出本堂名單與刪除。

右上角資料選單可 **清空示範資料**，開始建立自己的課程，也能 **下載資料備份** 與 **匯入課程資料**。匯入會先顯示課程與報名筆數，確認後取代此裝置的資料；完成後可撤銷。

搜尋涵蓋課程、學員姓名、電話與備註；篩選可查看有空位或有候補的課。手機點 **課程** 返回時，保留原本搜尋與清單位置。

## 資料與執行方式

每次操作儲存在此瀏覽器，儲存鍵為 `tujian-pottery-classes-v1`。換裝置時，使用 JSON 備份與匯入功能移轉資料。**匯出本堂名單** 會下載 CSV，含正取／候補／取消狀態、候補順位、姓名、電話與備註。

初始 6 堂課與學員均為原創虛構示範資料。第一次開啟的新瀏覽器會顯示示範。實測使用隔離的瀏覽器環境，未寫入使用者的瀏覽器設定檔。

網站由 [index.html](app/index.html)、[styles.css](app/styles.css)、[app.js](app/app.js) 組成，使用原生 HTML 控制項與瀏覽器儲存，不需建置或下載外部資產。已實測直接開啟 `app/index.html`，離線新增資料並重新載入。既有 5840 連接埠保留，未新增常駐服務。

## 畫面選擇

桌面把依日期排列的課程放左側，當堂名單放右側，方便連續處理報名與取消。手機分成課程清單與當堂名單，讓每一筆資料有足夠寬度。大日期、襯線課名、礦綠選取狀態與陶土色主要按鈕，形成安靜的工作室風格。

實作前已做出並操作兩個版本：[A 日期清單](evidence/composition-a.png)、[B 週曆列](evidence/composition-b.png)。選擇 A，因為桌面首屏能同時看到 6 位正取與 2 位候補；B 把候補推到首屏下方。正常尺寸比較先於實作；[縮圖對照](evidence/composition-thumbnails.png) 在最後整理文件時再次核對。

外部參考為 [Acuity 官方行事曆截圖](https://help.acuityscheduling.com/hc/article_attachments/29759290673549)，參考日期與數量控制的緊湊安排。原始截圖保存在 [輸入資料](run-input/reference/acuity-calendar.png)。網站的圖示為原創 SVG，字體使用系統 CJK 字體。

## 實測結果

最後完整流程 **20 項通過**，另有 **5 項重點檢查通過**。最後 9 個畫面狀態的介面檢查均無回報問題，瀏覽器無紀錄到 console error。

完整功能驗證完成於 **2026-12-05 05:19:01.587 UTC**；最終凍結時間與總耗時記錄在 `run-log/completion.json`。

| 實際證據 | 內容 |
| --- | --- |
| [桌面首屏](evidence/final-desktop.png) | 1440 × 900，同時顯示正取與候補 |
| [手機首屏](evidence/final-mobile.png) | 390 × 844，首屏有 5 筆完整課程 |
| [手機名單](evidence/final-mobile-detail.png) | 當堂資訊、報名按鈕與候補入口 |
| [手機報名](evidence/final-mobile-registration.png) | 可見欄位與送出按鈕 |
| [手機新增課程](evidence/final-mobile-class.png) | 時間欄位完整可讀 |
| [200% 文字](evidence/final-mobile-200-class.png) | 表單改為單欄、底部操作可用 |
| [取消與遞補](evidence/verified-desktop-cancel-promote.png) | 空位及第一位候補的遞補操作 |
| [實際下載 CSV](evidence/downloads/class-roster.csv) | 9 欄、9 筆報名紀錄 |
| [實際下載 JSON](evidence/downloads/all-data.json) | 已經由可見選單匯入並撤銷 |

另已檢查 320 px 窄螢幕、360 × 480 矮表單、1024 × 640 桌面、長姓名、多行備註、草稿保留、輸入法 Enter、儲存失敗、空清單、搜尋、瀏覽器前進／返回，以及離線檔案開啟與重載。

可從儲存庫根目錄執行：

```sh
node docs/studies/plain-brief-pottery/initial/run-log/verify.mjs
node docs/studies/plain-brief-pottery/initial/run-log/follow-up-checks.mjs
node docs/studies/plain-brief-pottery/initial/run-log/final-render.mjs
```

測試會寫入本目錄的證據檔。此交付版本已凍結，要保留原始紀錄時請在複本執行。

[驗證彙整](run-log/verification-summary.json) · [完整流程](run-log/browser-verification.json) · [重點檢查](run-log/follow-up-verification.json) · [最終畫面](run-log/final-render-verification.json)

## 來源與修正紀錄

[來源歷程](run-log/provenance.json) 記錄實際讀取的檔案、凍結技能、外部下載、失敗與修正；[工作說明](run-log/working-brief.md) 記錄原始問題及版面選擇。使用的 Productive UI 完整複本位於 [run-input/skill](run-input/skill/SKILL.md)。

本次修正包括候補文字對比、重複欄位標頭占用高度、200% 日期與序號擠壓、手機時間欄位截字，以及對話框 Tab 焦點循環。修正前截圖與早期失敗測試均保留；兩個過早讀取非同步結果的測試已調整等待時機，最後完整重跑通過。

外部網站的 404 與 403 原始回應保留為文字檔，官方截圖成功下載。網站未使用外部原始碼。

[儲存庫與 JavaScript 檢查](run-log/repository-gates.json)：`python3 scripts/check.py` 與 `node --check app/app.js` 均以 0 結束。

所有檔案變更均位於本目錄，未進行 Git commit 或發布。
