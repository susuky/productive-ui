# 三項修正獨立實測

**需修正 MEND 再交付。P0 0 項、P1 1 項、P2 1 項。** Frame Studio 與 Work 通過。

受測版本 `3c5585b2fb0c8ea07716371d4b299e4a91db8aab`。以 git archive 固定頁面，在無頭 Chromium 實際觸控、關頁、重啟及下載。先保存 [盲測判斷](first-judgment.json)，讀取產品碼後再加測雙分頁，發現下列 P1。

## P1　兩個分頁的不同草稿互相覆蓋

**4/4 次各遺失一份，原六筆紀錄與復原歷史 4/4 保留。** 先開兩個 320 × 568 分頁。便箋寫在 Toasters & kettles，班次改 Bikes 的結束時間為 12:23。完成兩次修改後關頁，再開新分頁只顯示「1 draft」。

| 情境 | 先操作便箋 | 先操作班次 |
| --- | --- | --- |
| 本版兩個分頁，依序輸入即關頁 | [只剩班次](mend-two-tabs/live-note-first-after.json) | [只剩便箋](mend-two-tabs/live-shift-first-after.json) |
| 模擬兩個舊分頁，各自保有工作階段草稿，依序重載 | [只剩便箋](mend-two-tabs/upgrade-note-first-after.json) | [只剩班次](mend-two-tabs/upgrade-shift-first-after.json) |

本版兩組全程使用 UI。升級兩組把 UI 產生的草稿陣列放回各分頁的 sessionStorage 再重載。[逐步儲存內容與狀態](mend-two-tabs/result.json) · [便箋先寫、班次後寫的重開畫面](mend-two-tabs/live-note-first-after.jpg)

`docs/apps/mend/assets/app.js` 第 165–168 行會用目前分頁的兩份陣列整批覆寫其他分頁的草稿。第 128–132 行遇到已存在的本機鍵值（含空陣列）便跳過匯入並刪除分頁資料。建議只更新當筆變更，升級時保留不同班次的草稿。以上四條路徑重開均應看見 2 drafts。

## P2　班次沒有直接捨棄入口

手機與桌面各測 Close、×、Escape，6/6 會保留班次草稿。手動改回原值再關閉可清除。便箋的 Cancel 可直接捨棄。班次編輯器可沿用同一操作，保留 × 供稍後續編。[按鍵結果](mend-discard/result.json) · [完整欄位](mend-discard/320x480-expanded.jpg) · [改回原值後的匯出](mend/07-revert-shift.json)

## 通過的流程

| 產品 | 結果與證據 |
| --- | --- |
| MEND | [單一工作分頁 71/71 個比對通過](mend/result.json)。便箋與班次分別關頁、新開、同設定檔重啟，三個不同瀏覽器程序均正確接續。單一舊分頁的兩種草稿升級、[匯出](mend/04-transfer.json)、[全新 320 × 480 接手](mend/08-import.jpg)、再開、儲存、兩次 Undo 及[原有 Undo](mend/09-original-undo.json) 皆正確。 |
| Frame Studio | [雙語共 10/10 組](frame/result.json) 均在[首屏](frames-all.jpg)看到相機及 44px 高選圖按鈕，頁面水平溢位 0px。實際選圖、替換、儲存、[關頁再開](frames-reopen.jpg)後，10 份 JSON 與 10 份[瀏覽器開啟的報價](frame/en-320x480-rendered-quote.jpg)都保留第二張 120 × 90 原圖。 |
| Work | [四尺寸 4/4](work/result.json) 在 Files 貼底時[向上開啟](work-open.jpg)。選單最後一項與標題相隔 25px，五個連結及兩個產品入口 28/28 均命中。外站四個連結共 16 次記錄點按發出的 GitHub 目的 URL，於瀏覽器攔截。實際[下載並解析 Sample](work/320x480-match.json) 4/4、[產品開啟](work/320x480-openAppTap.jpg) 8/8。鍵盤 Escape 回焦、搜尋與篩選、前進返回及重載均通過。 |

手機為 390 × 844、320 × 568、390 × 640、320 × 480。Frame Studio 另測 1440 × 900，英文與繁體中文各五組。

## 重播

在含此版本與 Playwright Chromium 的專案內執行 `bash .artifacts/joint-iteration/review-three-repairs/replay.sh`。結果另存於同目錄的 `replay-*`。單獨重現跨頁問題可在此目錄執行 `OUT=recheck node multi.cjs`。

保留[首次等待 Sample 換頁逾時](work-navigation-attempt/result.json)與[改接下載後 390 × 844 返回時尚未捲到 Files 的畫面](work-after-download-attempt/390x844-stop.jpg)。最終腳本接收實際下載，等圖片和字型排定再量測，每次點擊前均確認 Files 底緣距螢幕底部小於 1px。
