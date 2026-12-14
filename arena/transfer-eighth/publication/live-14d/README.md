# 第八輪正式網站驗收

**14d7da68dfd489e9eccc379dd8e37a5b93cb491e 已正式發布，公開入口及獨立操作驗收完成。** 第八輪的候選採用結論保持原判。

| 發布與入口 | 實際結果 | 證據 |
| --- | --- | --- |
| Pages | 49317054496 成功，build 與 deploy 指向 14d7da68dfd | [發布回執](pages-receipt.json) · [GitHub Actions](https://github.com/susuky/productive-ui/actions/runs/49317054496) |
| 發布容量 | 51,888 檔，929,520,532 bytes；低於 1 GB | [建置原報告](build-reports.json) |
| 第八輪 36 件 | 36 成品入口、36 公開紀錄及 308 執行資源回應 200；紀錄原圖 URL 均固定到此次版本 | [實際 URL](public-urls.json) · [執行程式](check-public.py) |
| 產品辨識與爬取 | 首頁及 Arena canonical 正確，主頁 index／follow，成品預覽 noindex／follow | [公開 HTML 實讀](crawl-policy.json) |

project 路徑與 host 根的 robots.txt 探查皆為 404，原始觀察留存。此網站以頁面 robots metadata 區分主入口與研究成品；這兩個探查位置未被列成產品使用入口。

## 新的獨立操作

[獨立原判](independent/review.md)於實際 HTTPS 使用 Chromium 159.0.8154.6、Playwright 1.65.2、en-US、倍率 1，桌面 1440×900、手機 390×640、短手機 320×480，手機採觸控。49 筆導覽回應 200；三尺寸各開三題，12 次四條件命令複製一致，3 次返回焦點正確，3 個環境的匿名選票保存後重整可匯出。有效歷程可讀，空歷程不呈現。

i24 與 i21 在同一來源交替開啟，各自保有不同的資料庫標記、未執行草稿及雙行筆記。兩份 SQL 與兩份完整工作區實際下載，兩個新接收端均能載入後續查詢。390 的 Tool 部分歸還與 320 的 Cue 叫號也在關頁重開後保留。原始 69 張畫面、操作時間、下載及首次失敗均留存。

原生選單快速輸字、命名對話框、變動按鍵與同名工具定位的首次操作失敗逐筆說明。匿名選票須按 Reveal runs 才保存，首次未保存即重整的空輸出照實保留。首次 CSS／圖片未完成載入的數值與實際穩定畫面分開。未將這些公開抽測標成整個 432 項核心的重跑。

## 來源與完整檢查範圍

cb4ce6382f 的完整 Check 49310110947 成功，見[回執](../validation/ci-cb4.json)。較晚的 50 個必要 SQLite 執行檔納入、空歷程修正與等待值補記，另由全新 Reviewer 從乾淨 Git 完成 51 次啟動、四條原生交接和公開準備流程，見[發布驗收索引](../release-acceptance.md)。此處再記錄 14d 的實際 Pages 產出與 HTTPS 使用；各項證據保留各自受測版本。
