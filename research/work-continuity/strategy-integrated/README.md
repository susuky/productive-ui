# 交班與報價的產品整合實測

2026-12-12 UTC 以 Productive UI 的 `docs/` 啟動本機 HTTP，在 `/productive-ui/` 下操作維護中的產品。先比對現行版本與第二輪盲評起點。Court 和 MEND 的產品檔與起點相同。留白的 `app.js` 和 `sw.js` 已有手機報價修正，合併時保留原圖欄位的自然高度，更新離線快取。盲評原件與首次判決保留在 [strategy-round-2](../../discoverability/strategy-round-2/)。

| 產品 | 採用的原件及判決 | 在維護版完成的工作 |
|---|---|---|
| [Court Score](../../../docs/apps/court-score/) | [U01](../../discoverability/strategy-round-2/court-launch/review/first-judgments.json) | 保留真實比賽，分開試打 53 球的決勝局。採用 U08 的飛航模式重開步驟與 U09 的球數、末球得主，在試打按鈕旁直接核對。 |
| [MEND](../../../docs/apps/mend/) | [U02](../../discoverability/strategy-round-2/mend-handoff/review/first-judgments.json) | 選檔先看檔名、場次、覆蓋人數、衝突、草稿及將取代的歷史。直接續寫篩選外的草稿，關閉後保留志工和撞期篩選。 |
| [留白 Frame Studio](../../../docs/studies/frame-studio/) | [U06](../../discoverability/strategy-round-2/frame-studio-quote/review/first-judgments.json) | 英文首頁與[繁中工作台](../../../docs/studies/frame-studio/zh.html)共用案件。單案交接保留原圖、已存版本及草稿。匯入副本預覽顯示新編號，清單與詳情也顯示編號。 |

## 留白匯入衝突

用 390 × 844 的繁中工作台把 F-0101 的客戶改成「接手工作室舊客」、寬度改成 39，再匯入 [P-3040 範例](../../../docs/studies/frame-studio/quote/pine-ridge.json)與[評審當時下載的單案](../../discoverability/strategy-round-2/frame-studio-quote/review/trial/U06/390/07-single.json)。把單案的接手人草稿改為 35 cm，回到清單，再匯入同一檔，重載後匯出全部。最後開新案查看編號。

| 觀察 | [原件重現](frame/conflict-before.json) | [維護版重測](frame/conflict-after.json) |
|---|---|---|
| 35 cm 本機草稿 | F-0107 | F-0107 |
| 20 cm 接收副本 | F-0107 | F-0108 |
| 再開一件 | F-3041 | F-0109 |
| F-0101 的已存修改 | 39 cm | 39 cm |

原件建立副本時只換了內部 ID，編號計算又把 P-3040 的數字算進 F 系列。修改後，開案與匯入副本都從現存案件及草稿的 F 系列最大號碼取下一號，同一副本的已存版本和草稿沿用同一組 ID 與編號。[失敗原始匯出](frame/duplicate-codes.json)與[修正後匯出](frame/distinct-codes.json)可在不同的全新瀏覽器環境中分別開啟。

## 實際操作與下載

使用 Chrome 152.0.7977.82、Playwright 觸控模擬與獨立瀏覽器環境。來源與接手視窗依次為 320 × 568 → 390 × 844、390 × 844 → 320 × 568、1440 × 900 → 390 × 844。從瀏覽器下載並使用檔案選擇器匯入。下列範例保留 320 起步的下載，完整結果列於[計分與排程](court-mend-transfers.json)及[報價](frame/transfers.json)。

### Court Score

1. 在第七桌新建比賽，雙方各得一分。離線重開後點 **Try 10–10**，給 Maya 一分。介面顯示 54 球、Maya Chen 得最後一分、Maya 發球。實際[交班下載](court/court-320-handoff.json)與[產品內的 11–10 樣本](../../../docs/apps/court-score/handoff.json)全欄相符。
2. 另一個瀏覽器用 **Open** 開檔，離線重載後 **Undo**，回到 [53 球、10–10](court/court-320-undo.json)，Léo 發球。再給 Maya 兩分，三局 12–10、0–11、12–10，[結束畫面](court/court-320-final.jpg)與[完整紀錄](court/court-320-final.json)一致。
3. 來源端用 **Back to match** 返回並重開。[試打前](court/court-320-live.json)和[返回後](court/court-320-returned.json)都是第七桌 1–1。[既有流程](court/checks.json)也重測 100–100、改名、跨局復原、鍵盤及整張記分卡觸控。

### MEND

1. 從 [Guide](../../../docs/apps/mend/handover.html) 開啟 **Fix overlaps**。分別保留 Priya 在 Toasters、Elliot 在 Chairs，撞期 2 → 1 → 0，六場都有志工。編輯 Chairs 的備註並儲存，為 Last fixes 留一則草稿，啟用 Overlaps 後[下載工作區](mend/mend-320-handover.json)。
2. 從指南的 **Open Files in MEND** 用另一個瀏覽器開啟。先取消一次，原排程完整。再確認，重載並重新匯出，六場、完整復原紀錄、草稿和檢視狀態都相同。[匯入預覽](mend/mend-390-preview.jpg)列出將被取代的資料。在[零撞期的空清單](mend/mend-filter.jpg)按 **1 draft** 可直接[接回未寫完的備註](mend/mend-editor.jpg)。
3. 補上「Box checked.」並儲存。重新開啟[已完成工作區](mend/mend-320-completed.json)，[CSV](mend/mend-320-rota.csv) 和[離線 HTML](mend/mend-320-rota.html) 均列出六場與完整備註。[復原後](mend/mend-320-undo.json)回到接手前的已存場次和歷史。
4. [既有移時測試](mend/checks.json)把 Toasters 移至 11:30–12:45，留下 Clothes 的草稿。接手後把志工設成 Priya 並只看撞期，從頁首先接回被篩掉的備註。關閉後兩個篩選仍在。再從場次開啟、儲存、復原兩次，比對[原始](mend/320-original.json)、[交班](mend/320-edited.json)、[復原](mend/320-restored.json)三份工作區的場次與歷史。

### 留白 Frame Studio

1. 在 [30 × 40 cm 範例](../../../docs/studies/frame-studio/quote/)檢查四價為 NT$1,134、1,230、1,050、1,146。用 **Try Pine Ridge** 或 **繁中試算** 建立副本，改成 20 × 30 cm 鋁框、低反光玻璃。框料 360、玻璃 96、工資 450。[畫面](frame/frame-320-quoted.jpg)、[下載 HTML](frame/frame-320-quote.html)、[列印 PDF](frame/frame-320-quote.pdf) 都是 NT$906。
2. 離線開啟獨立 HTML，點[下載原圖](frame/frame-320-quote.jpg)取得[原始 SVG](frame/frame-320-original.svg)。三個尺寸都核對點擊中央命中原圖連結，並比對原始內容。[既有手機檢查](frame/quote-checks.json)另外用 F-0101 的 NT$1,134 報價測原圖。
3. [完整七案](frame/frame-320-all.json)在新環境匯入後離線重開，[再匯出](frame/frame-320-restored.json)保留六件原案、圖片和一件新作。新作換木框後[總額 NT$966](frame/frame-320-updated.json)，復原回 906，重做回 966。
4. 另一間工作室先匯入[單案](frame/frame-320-single.json)，把本機草稿改成 35 cm，再匯入[附有 25 cm 草稿的同案](frame/frame-320-saved-and-draft.json)。[匯入後工作區](frame/frame-320-merged.json)保留工作室名稱「渡口裝裱」、兩筆 20 cm 已存版本，以及 F-0107 的 35 cm 與 F-0108 的 25 cm 草稿。

## 本機重播

在儲存庫根目錄執行前三項可重做既有流程。第四項啟動靜態站，開啟 `http://127.0.0.1:24440/` 下的 `apps/court-score/`、`apps/mend/` 與 `studies/frame-studio/`，按上面的步驟重做跨環境測量。

```sh
node scripts/work-products/court-test.mjs
node scripts/work-products/mend-test.mjs
node scripts/work-products/frame-quote-test.mjs
python3 -m http.server 24440 --bind 127.0.0.1 --directory docs
```

[六個頁面](entries.json)記錄本機 HTTP 回應、停用 JavaScript 的可見內容、正式網址與分享圖，包含 59 次同站目標讀取，均回 200。[48 個畫面](viewports.json)涵蓋三種標準視窗及 320 × 480 短畫面，逐頁計算文件寬減去視窗寬，結果均為 0。短畫面原先在決勝局下緣裁到返回按鈕，調整留白後按鈕為 44 px 高，底端在 476 px。可直接查看 [Court](court-320x568.jpg)、[MEND](mend-320x568.jpg)、[英文工作台](frame-320x568.jpg)、[繁中工作台](zh-320x568.jpg)、[計價頁](quote-320x568.jpg)。

首次測試腳本有兩處需要調整。[MEND 紀錄](diagnostics/transfer-first.txt)在跨頁導覽尚未完成時讀布局，改成等指南內容出現。[留白紀錄](diagnostics/frame-first.txt)在手機案件畫面找清單頁的設定，改為先核對匯入選擇，再返回清單開設定。紀錄已去除本機目錄前綴。
