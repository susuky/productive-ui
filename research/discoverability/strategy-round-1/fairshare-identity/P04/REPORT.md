# Fairshare 入口改善與查帳實測

2026-12-12 UTC。從[新版入口](site/productive-ui/apps/fairshare/index.html)點 **Try Sunday noodles** 即可拆帳。點 **Check the split** 可核對金額並下載第二張桌費範例。[英文說明](site/productive-ui/apps/fairshare/README.md)和[逐項計算](site/productive-ui/apps/fairshare/evidence.md)共用這兩組帳單。

## 為什麼先改入口

[品牌與任務搜尋](checks/search.json)分別查詢同名產品、英文聚餐分帳及中文共同費用。檢視的是 ChatGPT 網頁搜尋樣本。公開[應用](https://susuky.github.io/productive-ui/apps/fairshare/)和[原始碼目錄](https://github.com/susuky/productive-ui/tree/main/docs/apps/fairshare)皆回傳 404，[專案](https://github.com/susuky/productive-ui)回傳 200。此版在指定快照完成，保留預定 canonical，待共同發布。[公開 HTTP](checks/public.json)與[瀏覽器觀察](checks/public-rendered.json)分開保存。搜尋排序、收錄和 AI 引用尚無發布後樣本。

| 讀者從哪裡進來 | 看到的內容與操作 | 採取的改動 |
| --- | --- | --- |
| 同名 [FairShare](https://fairshareapp.co.in/) | 首屏主打掃描帳單，下載連結指向 [Debayan Samajpati 的 App](https://apps.apple.com/us/app/fairshare-ai-bill-splitter/id6767465050)。[另一個同名網站](https://tryfairshare.app/)主打家務分工 | 標題、分享預覽和首屏把 susuky、Productive UI、瀏覽器按品項分帳連在一起，連回 GitHub 專案 |
| [BuddyPay 逐項分帳教學](https://www.buddypay.app/guides/split-restaurant-bill) | 先交代共享餐點、折扣適用範圍，再給三人帳單 | 在範例旁列出三人應付金額，說明整單折扣和單品折扣的輸入方式 |
| [編織日和](https://tools.knittinghiyori.com/bill-split-calculator/) | 可切換宴會範例、服務費與折價券。以 USD、服務費率 0%、Jo 點 20、Ash 點 10、另加全桌共享桌費 10、折扣 8、印單 32 實測，雙方均算出 20 和 12。[實測紀錄](checks/competitor.json) | 相同總額最容易漏看分法。桌費平分為 5 和 5，折扣按小計 25 比 15 分為 5 和 3。提供[輸入](site/productive-ui/apps/fairshare/table-fee.json)及[逐項輸出](site/productive-ui/apps/fairshare/table-fee.csv)供重算 |

## 同一路徑重播

| 觀察 | 修改前 | 修改後 |
| --- | --- | --- |
| 首頁開啟 JS | 首屏只有範例總額，0 個可見連結 | 顯示作者、三人應付額和兩個原始範例檔連結，展開可再取桌費範例及計算源碼 |
| 關閉 JS | 僅有原 JSON，無 Jo 應付金額或 CSV | 可展開查帳，兩份 JSON、兩份 CSV 都成功下載。四組首頁文字、連結、檔案內容比對均通過 |
| 320 × 568 | 畫面完整容納 3 列品項 | 完整容納 4 列，三人範例金額在首屏 |
| 從手機 Totals 斷網重整 | 兩種手機在 #totals 均出現 ERR_INTERNET_DISCONNECTED，直接重開根路徑正常 | 導覽快取比對忽略片段，兩種手機均讀回 $32.00 |
| 計算結果 | $43.50 − $3 = $40.50 | 維持 Jo $13.87、Ash $12.88、Kai $13.75。改成 12.50% 後為 $38.06，差 $2.44 時停用 CSV，復原後可匯出 |

[原版](checks/before-browser.json)與[新版](checks/after-browser.json)使用同一路徑。測試 Chromium 159，桌機 1440 × 900、觸控 390 × 844 與 320 × 568。包含從頭輸入桌費案例、點選明細、下載、全新工作階段重新匯入以及離線重開。Python Decimal 逐列與逐欄檢查 [17 份下載與匯出檔](checks/decimal.json)，涵蓋兩張帳單的多次重播。原有計算、範例與授權檔均保留。

重播指令為 `bash checks/run.sh after`，從此目錄以 site/ 為 HTTP 根目錄啟動本機預覽，結束即停止。[修改前手機畫面](checks/before-320x568-entry.png) · [修改後手機畫面](checks/after-320x568-entry.png) · [桌機](checks/after-1440x900-entry.png)
