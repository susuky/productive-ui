# Kanso 406 fresh — 完整交付

## 結果

這份 candidate 已完成、凍結，並保留全部工作資料。改進集中在每日反覆發生的「找一段內容、原位修改、查另一篇、回來接著寫」：返回與重載保留目前段落；新增的筆記內尋找可以巡覽每個出現位置，關閉後直接接著編輯。手機工具列也騰出更多標題空間。

完整交付檔：

`/home/nvidia/ping/productive-ui/evidence/v08/novice-builder-406-fresh/natives/final-complete-workspace.zip`

檔案大小為 **900101 bytes**，包含 38 篇筆記、147 個版本、25 個附件、一份完整未送出的草稿與其原始附件，以及原有工作區、筆記本、關聯、別名與設定。

## 程式與啟動

- Source：`/home/nvidia/ping/productive-ui/.artifacts/novice-builder-406-fresh/candidate/source`
- Dist：`/home/nvidia/ping/productive-ui/.artifacts/novice-builder-406-fresh/candidate/dist`
- Source patch：`docs/reviews/v08/novice-builder-406-fresh/candidate.patch`
- 凍結紀錄：`docs/reviews/v08/novice-builder-406-fresh/candidate-freeze.json`
- 中立評閱入口：`docs/reviews/v08/novice-builder-406-fresh/REVIEWER-START.md`

在專案根目錄 `/home/nvidia/ping/productive-ui` 執行，將資料目錄設為這次使用的獨立位置：

```sh
KANSO_REVIEW_ROOT=/home/nvidia/ping/productive-ui/.artifacts/novice-builder-406-fresh \
DATA_DIR=/home/nvidia/ping/productive-ui/.artifacts/novice-builder-406-fresh-use/data \
node .artifacts/actual-refinement-392/frozen/tools/review-runtime.mjs . 27610
```

開啟 `http://127.0.0.1:27610/`，從「設定 → 匯入檔案」載入完整交付 ZIP，即可接續全部筆記。服務同時使用 27611。

若要帶到完全離線的環境，先使用「設定 → 離線下載 → 完整工作區 → 下載」，等到顯示「已下載」。本次完整冷啟動與離線匯出使用的就是這個產品內流程。

## 日常操作上的變化

### 查閱後回到正在寫的位置

原版實際旅程中，從搜尋結果進入長文、移到最後一段，再看另一篇並返回，位置會從 986 跳回 564。修正後，同一內容與旅程維持 986 → 986。兩次完整移轉與續寫後，長文返回及重載都維持 1142 → 1142，全文也完全一致。

### 在同一篇內巡覽所有結果

工具列的放大鏡或 Ctrl/Cmd+F 開啟筆記內尋找。畫面提供目前位置、總數、上一處、下一處與關閉；Enter 和 Shift+Enter 可逐處移動。其他結果用淡黃色標示，目前結果使用深綠色。關閉面板後，游標落在該段，可以直接修改。

我實際定位第三個「保養」，改成「保養與安全檢查」，比較完整正文，再用原生復原、重做與重載確認。快速搜尋後立即按 Escape 的操作也經過失敗、修正和同條件重播，最後離線回合能精確插入預期文字。

### 保留文件的閱讀感

沿用完整產品原本的深綠導覽、暖白紙面、大標題與閱讀寬度。新增操作放在既有工具列與暫時開啟的面板；手機上的格式、歷史入口使用清楚圖示與完整輔助名稱，讓目前筆記名稱有較多空間。

程式共修改六個檔案：App.tsx、NoteSurface.tsx、DocumentFind.tsx、DocumentFind.css、既有翻譯目錄，以及隔離建置使用的 Vite cache 路徑。

## 完整資料的保留結果

固定的完整延續 input 是 860894 bytes，含 36 篇筆記、139 個版本、25 個附件與一份草稿。更早的完整原檔也獨立保留：846048 bytes，35 篇筆記、136 個版本。

最終比較逐筆檢查全部 native 欄位與原始檔案內容：

- 原有 36 篇筆記全部保留。35 篇的完整紀錄與 document binary 原封不動；主筆記只有本次實際寫入的內容和更新時間變更。
- 原有 139 個版本的全部欄位與 139 個版本 binary 檔都相同。
- 25 個原始附件逐 byte 相同，附件的完整 metadata 也保留。
- 草稿完整 216 字元、目的筆記本、附件 metadata 與原始附件 bytes 都相同。
- 原有 69 筆別名的完整內容與相對順序保留；兩份新筆記增加四筆別名。
- 主筆記的 43 個原始 block 都存在，42 個完整相同；一個 block 只修改文字，另增加三個這次實寫段落。

兩份原始 ZIP、各階段完整輸出、資料比較程式與完整比較結果都保留在證據目錄。較早原始 input 的 136 個版本與 25 個附件也另做了直接的最終比較。

## 冷啟動、離線與兩個空白接收端

最終冷啟動時，伺服器正常 exit 0，原本九個 Chrome PID 全部消失，來源 ports 沒有 listener。新的 persistent context 從 about:blank 開始就設定 offline，第一個網頁導覽前 navigator.onLine 已是 false。

全文逐字返回。搜尋後立即關閉並續寫、離線儲存、再次離線重載都保留完整結果。從這個離線環境產生的完整 ZIP 為 887384 bytes。

兩個接收端使用不同的新資料目錄與新瀏覽器 profile。各自先匯出真正空白的 native workspace，筆記、歷史、附件與草稿都是零，再透過產品介面匯入完整前一份輸出。

第一端寫成「十二月修繕｜回訪提問與承接名單」，第二端逐字接收這份新工作、補充交接內容，並寫成「十二月修繕｜週五回訪整理與下一場安排」。新文字在兩端都經過重載與完整 native 匯出。第一端也透過產品介面打開原始歷史版本，重新下載原 PNG 和 CSV，下載檔案 bytes 與原檔完全相同。

## 畫面與工程驗證

1440 × 1000、390 × 844、320 × 568、390 × 480 各自操作正常字級、root 200% 與 fixed-root 200% 字級，共 12 組。搜尋控制均能操作，沒有文件水平溢出；介面量測與獨立 axe 檢查均無新增面板違規。一般文件畫面的獨立 axe 檢查也沒有違規。

另測原生 Chrome 200% zoom，實際 CSS viewport 為 720 × 500、DPR 2，仍可巡覽結果。鍵盤、零結果、原生復原／重做、CDP 模擬觸控與中文組字事件都有紀錄。

最終 TypeScript check、production build 及專案 check.py 都完成 exit 0。原始輸出與建置既有警告保留於 logs；未調整門檻。實際畫面看到的手機標題擠壓、Escape、快速關閉游標問題，以及第一次尚未下載完整工作區的離線匯出失敗，都保留原始紀錄和修正後結果。

## 工作紀錄

| 文件 | 內容 |
| --- | --- |
| 00-task-understanding.md | 讀 Skill 與產品前封存的普通需求理解 |
| 01-sealed-criteria.md | 開啟產品前封存的採用條件 |
| 02-first-impressions.md | 實際使用完整產品後、讀 source 前的第一印象 |
| 03-design-decision.md | 自行選定的改善理由、實作取捨與實際修正 |
| 04-verification.md | 完整輸入／輸出、逐欄位及原檔比較、cold/offline、兩接收端與各項驗證 |
| completed-state.json | 完成狀態與 controller 的原生完成回報 |
| REVIEWER-START.md | 普通需求、實際啟動方式與完整 input 路徑 |

證據根目錄：

`/home/nvidia/ping/productive-ui/evidence/v08/novice-builder-406-fresh`

可直接查看的畫面包括 `final-default-at-start-desktop.jpg`、`final-default-at-start-mobile.jpg`、`final-find-mobile.jpg`、`final-main-return-position.jpg`，以及兩個接收端的新工作畫面。

## 收尾狀態

Source 在 2026-12-09 18:38:15 UTC 凍結。所有 20 個自有 child process 最後都正常 exit 0，瀏覽器程序與使用中的 listener 全數關閉。close/drain 後只清除了自己的可重建 runtime，155300 KiB；source、dist、完整 native 與前後／失敗證據都保留。

Controller `8c4615a7c0514dd8813343f71bf727c2` 已 EOF，最後 native read 回報 completed、exit 0、has_more false，cursor 465665。清理後根分區使用率為 75.87%。
