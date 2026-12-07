# AI Discoverability

**給 coding agent 一個網址，讓它直接改善網站、改好程式，並拿正式網站的實際結果驗收。**

傳統 SEO · GEO · LLMO · AI 回答引用

[English](README.md) · [Skill](skills/ai-discoverability/SKILL.md) · [前後實測](examples/fixture-benchmark/README.md) · [獨立新手操作](examples/novice-run/cold-20261204/README.md) · [官方來源](skills/ai-discoverability/references/sources.md)

## 開始使用

透過 [Skills CLI](https://github.com/vercel-labs/skills) 安裝：

```bash
npx skills add susuky/ai-discoverability --skill ai-discoverability
```

接著對 coding agent 說：

> 用 $ai-discoverability 改善 https://example.com 和這個 repo，讓使用者更容易從 Google 與 AI 搜尋找到產品。先記錄現況，直接實作最有效的修改，部署後檢查正式網站，交付前後證據。

也可以直接指定驗收條件：

> 以英文介面、台灣地區，在 Google 搜尋未加引號的「my-product」。目標是官網或 GitHub repo 的自然搜尋第一名。改善網站後，用完全相同條件重測，保留完整結果。

Skill 會讀取公開網站、檢查專案、選擇修改、驗證部署，再重做原本的測量。日常實作細節由 agent 依專案決定。

## 交付內容

| 工作 | 實際產物 |
| --- | --- |
| 發現性基線 | HTTP、索引控制、canonical、公開文字、產品身分、連結、sitemap、JSON-LD |
| 直接改善 | 對應實際缺口與使用者任務的程式修改 |
| 值得引用的內容 | 安裝方法、操作範例、比較與可查驗的原始證據 |
| 正式網站驗證 | 相同網址與範圍的重測、瀏覽器任務檢查 |
| 搜尋觀察 | 搜尋引擎、完整查詢、地區、自然結果順序、名次、時間與證據 |
| AI 引用觀察 | 服務與提示詞、搜尋模式、回答、引用網址、來源能否支持相關主張 |

搜尋結果依觀察記錄。遇到驗證畫面記為 blocked；指定網址未出現時記錄檢查了幾筆；尚未實測的欄位保留 unobserved。

## 直接執行檢查器

需要 Python 3.10 以上，使用標準函式庫。

```bash
git clone https://github.com/susuky/ai-discoverability.git
cd ai-discoverability
python3 skills/ai-discoverability/scripts/audit.py https://example.com/product/ --max-pages 20 --output before.json --markdown before.md
```

部署後以相同條件重跑：

```bash
python3 skills/ai-discoverability/scripts/audit.py https://example.com/product/ --max-pages 20 --output after.json --markdown after.md
```

| 選項 | 用途 |
| --- | --- |
| --max-pages 20 | 最多檢查幾個文件網址，範圍 1–200 |
| --scope /product/ | 指定網址路徑範圍，預設為起始頁所在目錄 |
| --sitemap URL | 指定同來源 sitemap |
| --timeout 10 | 每次請求的逾時秒數 |
| --output report.json | 儲存詳細證據，預設輸出至終端機 |
| --markdown report.md | 另存可讀報告 |

檢查器會分別判讀 Google 與 Bing 的索引及摘要控制，包含各自的 meta tag 與 HTTP header。[Bing 控制回歸案例](examples/bing-controls/README.md)保留原始 3 個失敗與完整通過測試。

檢查器會讀取範圍內文件連結、最多三份 sitemap，以及來源根目錄的 robots.txt；保留 HTTP headers、redirects 與尚未檢查的網址。初始 HTML 與實際渲染畫面由不同步驟觀察，agent 會用瀏覽器檢查互動與主要操作。

成功產出可連線頁面的報告時 exit code 為 0；參數錯誤或起始頁無法取得時為 2。報告中的 error、fix、review 是處理優先順序，判斷時一起看頁面用途與實際證據。

## 看前後差異

範例使用虛構產品，透過真正的本機 HTTP server 執行。原始首頁有 Google 專用 noindex header、錯誤 JSON-LD、缺少 title/canonical，以及失效文件連結。修改後提供清楚產品身分、正確 metadata、可用導覽與公開內容。

| 本機控制範例 | 修改前 | 修改後 |
| --- | ---: | ---: |
| Error | 2 | 0 |
| Fix | 4 | 0 |
| Review | 4 | 0 |
| Google 自然排名 | 尚未觀察 | 尚未觀察 |
| AI 引用 | 尚未觀察 | 尚未觀察 |

[原始報告與重現方式](examples/fixture-benchmark/README.md)

[Productive UI 正式網站案例](examples/productive-ui/README.md)保留基線與每輪觀察。[最新公開紀錄](examples/productive-ui/publication-114/README.md)實測21條正式canonical路徑、436組產品對照；相同12頁範圍得到0項finding，發現162個文件網址、150個未訪問，8個精確版本replay／報告來源公開可讀，三項網站CI均成功。最近一次成功讀取的Google結果含8筆自然搜尋、目標未出現，後續查詢顯示驗證頁。[前一輪公開紀錄與通知回執](examples/productive-ui/publication-91/README.md)完整保留。

## 獨立新手操作

一位未帶入先前分析的操作 agent，先只讀任務、提供的 Skill 與兩份 HTML，完成操作後才檢查正式測試。第一份結果在 **353 秒**後固定，時間包含閱讀、實作、HTTP／瀏覽器檢查與失敗追查。實際修正文件入口、metadata、結構化資料與手機版面；保留四項 review，也明確記錄安裝任務尚未完成，因為原始內容沒有套件來源或安裝命令。

[完整操作紀錄](examples/novice-run/cold-20261204/README.md)保留原始輸入、程式差異、HTTP 回應、桌面／手機截圖、瀏覽器快取失敗及修正後的觀察、真實起訖時間與採用判斷。Google 排名與 AI 引用保持未觀察。

## 工作流程

1. **觀察現況：**記錄 HTTP、內容與原本的搜尋／引用任務。
2. **判斷缺口：**依存取、產品身分、缺少的答案與證據，選出少量最有價值的修改。
3. **實作：**直接修改現有專案，執行相關建置與檢查。
4. **驗證部署：**確認正式回應與使用者主要操作。
5. **重新測量：**以原本的查詢／提示詞重測，再依證據決定下一步。

核心 Skill 保持精簡，實作、服務差異與測量方法放在需要時才讀取的 references。附帶 CLI 讓 HTTP 觀察可以重現。

## 官方依據

參考資料連結至 Google、Bing、OpenAI、Anthropic、IndexNow 與 llms.txt 提案，研究日期為 **2026 年 12 月 5 日（Asia/Taipei）**。執行任務時會重新查閱相關官方設定。

工作流程會保留既有訓練偏好、檢查搜尋存取；有帳號存取時，讀取目前 AI 納入設定。可選的 agent 導覽檔依實際使用情境測量效果。[服務差異](skills/ai-discoverability/references/providers.md)

## 通知搜尋引擎頁面更新

Skill 內含 IndexNow 提交工具。將實際新增、修改或移除的網址放入 changed-urls.txt，每行一個；key-location 使用已部署在網站授權路徑內的金鑰檔：

    python3 skills/ai-discoverability/scripts/submit_indexnow.py --key-location https://example.com/product/KEY.txt --urls-file changed-urls.txt --output indexnow-response.json

回應紀錄將 HTTP 200 記為已接收、HTTP 202 記為已接收且等待所有權驗證。加上 --dry-run 可以檢查提交範圍。[部署與範圍說明](skills/ai-discoverability/references/providers.md)與[最新實際回執](examples/productive-ui/publication-91/release/indexnow-response.json)可直接檢查；原始 13 個 URL 的 202 回應及之後每輪回應都保留在案例紀錄。

## 開發與重現

```bash
python3 -m unittest discover -s tests -v
python3 tests/run_fixture_benchmark.py
```

測試透過本機 HTTP server 重現具體錯誤。benchmark 會把前後報告與比較結果寫入 examples/fixture-benchmark/。

提交改善時，附上實際錯誤、小型重現案例、修改與證據；服務規則請連結至目前的第一手文件。

## 授權

[MIT](LICENSE) · Copyright 2026 susuky

## 真實網站發布紀錄

原始案例保留相同 12 頁預算下由 15 項降至 5 項的稽核結果、完整涵蓋範圍，以及兩個固定查詢各 8 筆自然搜尋結果的歷史觀察。

## 先前第40輪公開案例

[先前18頁公開案例](examples/productive-ui/publication-40/README.md)記錄第 40 輪的公開部署、12 頁爬取的 0 項 finding、六個實際變更網址的 IndexNow HTTP 200 回執，以及與原始基線相同的英文／台灣 Google 品牌查詢。查詢出現流量驗證頁，第一名驗收尚未達成。案例另保留後續獨立評審發現的首次新增文件問題及實際修復證據。[前輪實作](examples/productive-ui/publication-24/README.md)保留本機圖片連結 1→0、完整前後 HTML、16 項通過測試與當時的七網址回執。
