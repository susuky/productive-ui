# Work 的資料延續與實際操作審查

八個產品經新代理以桌面 1440 × 900、觸控模擬 390 × 844 與 320 × 568 操作，完成 24 條核心流程。審查先使用實際產品與輸入，再讀作者說明。兩個首次體驗問題及後續下載問題均保留原始結果。

## 可重現的產品結果

| 產品 | 操作與產出 | 原始證據 |
|---|---|---|
| Scope | USD 4,500 新增 USD 450 項目成為 USD 4,950；原版、修訂版分別保存、列印和轉移 | [版本檔案與 PDF](first/scope/) |
| Recall | 兩張法文卡片學習後重新匯入修正內容；卡片、排程、到期日與複習佇列保留 | [匯入、衝突與排程](first/recall/) |
| Loomlet | Desert Bloom 從第 54 列改第 34 列，剩餘數從 407 變 627；復原回 407，離線重開與轉移可繼續復原 | [列數與剩餘珠子](first/fieldwork/) |
| Release Queue | 選取範圍批次指派與復原，保留未選項目、原負責人與篩選；實際下載 CSV | [批次結果與匯出](first/release-queue/) |
| Stillwork | #1041 草稿跨工作區及重開保留，回覆、封存與復原後可移轉 | [對話與下載](first/stillwork/) |
| Subtitle Studio | 修正時間後下載 WebVTT，交由另一個原生影片播放器讀入四條字幕 | [字幕與播放](first/subtitle-studio/) |
| Fairshare | 分別操作品項、折扣與分配，下載 CSV 後使用 Python Decimal 核對總額與各人金額 | [金額與明細](first/fairshare/) |
| Area Studio | 三種圖形切拼得到 35、24、24 平方單位，保存、復原、轉移，分別列印題目與解答 | [圖形與 PDF](first/area-studio/) |

## 失敗與修正

1. Area Studio 最初在答題前直接顯示面積等式。修改為先顯示拼合完成，答對後才顯示算式。第二位 reviewer 在三種尺寸以錯誤答案、正確答案、清空、重開和復原獨立重驗。
2. Stillwork 原本缺少公開的 #1041 示範輸入。Transfer 與 Work 現在提供原有範例 JSON；第一次 Work 連結開成原文頁，修正為直接下載。
3. 第三位 reviewer 實際下載六份 JSON，比對原始欄位後完成匯入，並檢查篩選、返回與鍵盤流程。另記錄 320 px 手機選單超出可視區的情況；後續修改讓選單在下方空間不足時向上展開。

[第一輪完整審查](first/review.md) · [第二輪獨立重驗](second/review.md) · [第三輪下載與觸控複核](third/review.md)

## 重跑目前產品

在 Repository 根目錄安裝相依套件與 Playwright Chrome 後：

```bash
npm run test:work
```

此命令重播保存、修改、復原、重新開啟、跨瀏覽器環境移轉與實際匯出。輸出放在 `.artifacts/`；原始研究資料留在此目錄。

若要執行原審查代理的腳本，先將對應資料夾複製到新的 `.artifacts/replays/` 子目錄，再從 Repository 根目錄執行。原腳本會將操作結果寫在自己所在的資料夾，因此請保留此處的首次觀測。

```bash
mkdir -p .artifacts/replays
cp -R research/work-continuity/first .artifacts/replays/work-first
node .artifacts/replays/work-first/run.cjs initial scope recall fieldwork release-queue stillwork subtitle-studio fairshare area-studio work
```

原腳本採 Chrome 152 無頭瀏覽器、Playwright 與 pdftotext。審查的桌面與手機為軟體模擬，輸入檔、逐步截圖、下載檔、PDF、命令與判斷均保存在各輪資料夾。

## 其他完整產品流程

[九個既有產品的 27 條瀏覽器流程](remaining/README.md)涵蓋資料保存、跨裝置轉移與實際下載。MEND 新增可延續草稿、篩選與復原歷史的工作區。另有 [Court Score](court-development/) 的完整比賽、復原、離線與檔案轉移紀錄，以及 [Fairshare 定位頁的離線修正](offline-navigation/README.md)。這些資料保留主代理操作與首次失敗，獨立審查另列於各輪結果。

- [字幕首次選檔與獨立播放器重播](subtitle-player/README.md)

- [曝光研究整合與產品重驗](strategy-integration/README.md)

- [Frame Studio 匯出報價的手機原圖下載修正](frame-quote/README.md)

## MEND 兩分頁編輯與草稿撤回

最終版本 `c6c76f51b` 通過[新的八項獨立驗收](mend-final-independent/)及[三尺寸完整回歸](mend-final-regression/run.json)。相同場次的不同欄位、不同場次、兩種備註、雙頁同時儲存、撤回沿用草稿、立即關頁或重載後 Undo、舊版升級及全新瀏覽器交接均完成實際操作。維護中的回歸測試歷時 680.795 秒，1440、390、320 px 全數通過。

[修正研究與可重播版本](mend-inherited-editor-repair/repair.md)保留先前失敗的欄位合併、跨程序快取及復原後匯出測試。最終方案以一個瀏覽器資料庫交易保存工作區與歷史，續接表單只提交仍有效的欄位。獨立審查另保存原版與候選、240 張截圖及 116 組實際下載。公開重播入口會建立新暫存目錄，保留原始研究。

## 原始逐步畫面

2,204 張未直接用於文件的逐步截圖保留在[既有完整版本](https://github.com/susuky/productive-ui/tree/005b94ad05a31d491f6941c19df33a5647913b56/research/work-continuity)；[清單](historical-screens.json)記錄原始路徑。原始下載檔、觀察、判決及重播腳本留在目前版本。需要舊畫面時，可對該版本的個別案例使用 git archive 還原到新的暫存目錄，再依原案例說明查看。
