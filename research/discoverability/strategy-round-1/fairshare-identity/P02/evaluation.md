# Fairshare by susuky｜聚餐品項分帳

**優先讓讀者從搜尋結果辨認產品，再用一張能重算的帳單說明費用分配。** 2026-12-12 UTC 實測 [正式入口](https://susuky.github.io/productive-ui/apps/fairshare/) 與 [原始碼目錄](https://github.com/susuky/productive-ui/tree/main/docs/apps/fairshare) 均回傳 HTTP 404。本次交付為本機快照，公開收錄、排名與點擊尚無發布後資料。

## 入口研究與選擇

當日以「fairshare split restaurant bill by item receipt shared dish discount fairshare app」與「itemized split restaurant bill by item shared dishes tip discounts CSV online calculator」搜尋。觀察產品自有頁面的標題、入口和計算說明。

| 入口 | 實際觀察 | 採取的做法 |
| --- | --- | --- |
| [FairShare](https://fairshareapp.app/) | Get the app 引向應用程式，主打群組記帳與掃描，稅費依比例分 | 同名且都能按品項分帳，首頁與標題直接帶作者 susuky，突出手動指定份數與 CSV |
| [The Living Suite 的 FairShare](https://lazydevstd.online/apps/cost-splitter/) | 同為免費網頁分帳，說明把全桌共同費用與折扣均分 | 用例子對照平均分的服務費和按小計分的折扣，避免只寫「公平」 |
| [SplitMyExpenses](https://www.splitmyexpenses.com/split-bill-calculator) | 首屏能選 Split by item，折扣用負價品項，勾選受益人 | 把真實操作寫清楚，服務費填正額品項，全單折扣在 Discount 填正數 |
| [SplitWithUs](https://splitwithus.net/restaurant-bill) | 餐廳專頁說明費用順序及收據核對，可切換均分或按比例 | 新增可直達的餐費範例，列出基數、尾差與逐人明細，另附 JSON 輸入和 CSV 輸出 |

FairShare App 與 SplitMyExpenses 直接讀取回傳 200。The Living Suite 和 SplitWithUs 依搜尋工具當日讀到的官方頁面快照，主機直連回傳 403。原始記錄見 [entries.json](checks/entries.json)。

原本標題已有品牌與品項分帳，JSON-LD 已列作者，計算模型和原始範例都能對帳。問題集中在初次進站，訪客先看到 Who had what?，共同費用辦法留在 README，CSV 要進入帳單才能取得。保留現有模型、範例與操作，改首頁、說明入口與實例。若只重寫中繼資料，訪客仍得自己猜服務費怎麼填。若增加自動稅率，會改變原有計算規則。

## 可重播結果

在此目錄依序執行 `node checks/observe.cjs`、`node checks/replay.cjs > checks/results.json`、`python3 checks/check.py`。測試在暫時的本機 HTTP 連線使用 Chromium，公開網站未變更。

| 觀察 | 原始 | 本次 |
| --- | --- | --- |
| 停用 JavaScript 的首頁 | 只有 sample.json 連結 | 顯示作者及聚餐用途，直接連範例說明、原始輸入與 CSV |
| 320 × 568 首頁 | 試用按鈕底緣 605 px | 514 px，完整露出 |
| Sunday noodles | 三人 13.87、12.88、13.75 美元 | CSV 完全相同，仍合計 40.50 |
| 從空白開始的共同費用案例 | 原本沒有這份可下載案例 | 三人分 3 元服務費，31.55 打九折，全單扣 3.16。Jo 11.70、Ash 6.30、Kai 10.39 |
| 僅兩人支付服務費 | 同一張新範例的對照操作 | Jo 12.15、Ash 6.75、Kai 9.49。兩種分法總和都是 28.39，查分配要點開姓名 |

印刷總額填 28.39 時，折扣前多 3.16，CSV 停用。輸入 10% 或固定 3.16 後都能對帳。Decimal 核算匯出檔各列、各欄及說明頁明細，離線重開、復原和新瀏覽器匯入 JSON 均得到 28.39。320、390、768、1024、1440 px 的首頁與說明頁在原字級與 200% 字級均無整頁橫向溢出。

[修改前](checks/before.json) · [修改後](checks/after.json) · [實際操作](checks/results.json) · [獨立核算](checks/reconciliation.txt) · [手機首頁](checks/home320.jpg) · [手機範例](checks/guide320.jpg)

聯合發布後優先確認首頁、範例頁與下載連結都回傳 200，再分別查看品牌加作者、聚餐品項分帳、服務費與折扣等查詢帶到哪一頁及點擊情形。
