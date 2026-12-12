# Fairshare 品項分帳 · 2026-12-12

**先讓人看懂同一張收據加收服務費後，為何每人的應付額變動不同。** 英文入口直接標出 susuky、逐品項分帳和三人金額。點開 Check the math 可取得兩組輸入與 CSV，編輯中的折扣列也列出該人的實際算式。使用原路徑及演算法，保留四道菜、原資料、翻譯與授權。

## 入口取捨

| 觀察到的入口 | 採取的做法 |
|---|---|
| 同名 [App Store](https://apps.apple.com/tw/app/fairshare-bill-splitter/id6757470477?platform=ipad) 開發者為 Manoj Ahirwar；[SHADER7](https://www.shader7.com/fairshare/) 也宣傳按權重分帳，入口以每人已付金額為起點 | 標題、作者、GitHub 連結與結構化資料指向 susuky 的 Productive UI，示範每道菜個別設定份數。 |
| [TuttoKit](https://tuttokit.com/calculators/bill-splitter) 明列服務費按消費比、外送費均分。[J寶箱](https://aiwitheveryone.com/tools/split-bill/index.html) 把服務費率和折扣放在餐點後面。 | 正面說明整筆服務費以獨立品項輸入。$6 以 1、1、1 或 2、1、0 分別得到 $2、$2、$2 或 $4、$2、$0。 |
| [SplitMyExpenses](https://www.splitmyexpenses.com/articles/receipt-discounts-launched) 官方示例以負數品項指定折扣對象。 | 在折扣輸入處說明 Fairshare 填正數，按含費用的小計比例分配。用同一張帳單變更一項費用重算。 |

以上為產品入口及官方說明觀察。操作測試使用本機 Fairshare。

## 前後實測

| 項目 | 原版 | 修改後 |
|---|---|---|
| 初始 HTML | 作者在 JSON-LD，畫面只寫 $40.50 | 可見作者、計算規則、三人明細及兩組下載。關閉 JavaScript 仍可展開與下載 |
| 320 × 568 範例按鈕底部 | 605 px | 450 px |
| $3 折扣，四道菜 | $40.50 | Jo $13.87、Ash $12.88、Kai $13.75，合計 $40.50 |
| 加收 $6 服務費 | $46.50 | Jo $15.88、Ash $14.87、Kai $15.75。折扣依序變動 −$0.01、+$0.01、$0 |
| 公開入口 | 404 | 404，待聯合發布 |
| 三組搜尋各前五筆包含目標網址 | 0/3 | 0/3，公開內容未變更 |

Chromium 159 桌機 1440 × 900、手機 390 × 844 與 320 × 568 均完成四道菜、分攤、折扣、印刷額不符鎖定 CSV、匯出、復原與離線載入。新版另從空白建立，試 12.50% 後得 $38.06，再匯入五品項範例。前後共 12 筆 CSV 匯出，Python Decimal 逐列及逐欄核對 90 筆金額列。原始輸出與程式在 [.work/discoverability](.work/discoverability/)。

[前測](.work/discoverability/search.json) 和 [複測](.work/discoverability/postsearch.json) 記錄 OpenAI 搜尋連線回傳順序，品牌、英文類別、繁中需求各一題。未觀測 Google 排名、索引或 AI 推薦。公開主站 sitemap 回傳 200，尚無該路徑。聯合發布時應將此 canonical 納入既有 sitemap，重查正式頁、GitHub 子目錄及範例下載。
