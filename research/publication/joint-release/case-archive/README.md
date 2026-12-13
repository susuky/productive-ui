# 歷史產品比較圖片與發布容量

將 `docs/cases/products/` 的歷史點陣截圖連到確切 Git 版本原檔，延續 Arena 的既有發布方式。原始圖片、前後比較資料及控制功能留在版本庫；共用品牌圖、字型和瀏覽器必需資產留在發布包。

## 實際結果

- 發布內容由 982,053,043 bytes 降至 **796,274,217 bytes**，29,750 個檔案。完整路徑及容量見 [建置報告](build-capacity.json)。
- 固定版本 `4fb7f5859` 的 **783 組前後圖片、1,566 次實際載入**全部解碼，來源網址與原始寬高吻合；[逐張結果](images/results.json)保留每個 URL。
- 七個產品在 1440、390、320 px 共 **21 種畫面**通過選項、Before／After／Compare 切換、重新開啟與無橫向溢出；[最新畫面與結果](viewer/results.json)包含實際品牌圖載入。
- 10 項發布建置 fixture 通過，涵蓋固定版本連結、保留原檔、瀏覽器相依資產與實際容量。[測試輸出](build-tests.log)。
- 783 個畫面的完整控制操作已有[正式網站驗收](../public-work/README.md)；本次針對變更的圖片來源及保留的控制功能重驗。

## 保留的測試錯誤

[第一次測試](attempt-1/)把所有比較圖片都當成 `cases/products/` 的歷史檔案，遇到仍由本地 `assets/` 提供的共用圖片後停止。修正測試的路徑分類後，全部 1,566 張原圖通過。

圖片批次的測試伺服器缺少 SVG MIME 類型，畫面中的品牌圖未解碼；原始畫面保留於 `images/`。補齊測試伺服器的 `image/svg+xml` 後，另重跑 21 種畫面，品牌圖與產品前後圖片均正常。產品 HTML 及品牌原檔未因這兩次測試修正而更動。

## 重播

```bash
python3 scripts/build-pages.py --destination .artifacts/pages-case-archive --revision 4fb7f5859
node research/publication/joint-release/case-archive/verify-images.cjs
python3 scripts/test-build-pages.py
```

`CASE_ARCHIVE_CHECK=views` 可只執行 21 種控制畫面，`CASE_ARCHIVE_OUTPUT` 指定新的輸出目錄。正式部署後另核對實際公開版本及圖片目的地。

## 正式公開驗證

[f7205c2e2 的 Pages 部署](https://github.com/susuky/productive-ui/actions/runs/49062886816)成功。GitHub 實際建置為 **796,472,369 bytes**、29,750 個檔案；較本地短版本號的數字增加 198,152 bytes，來自完整版本號的連結文字。原始截圖保留容量為 373,619,141 bytes。[部署紀錄](live/deployment.json)。

公開站的 1,566 個圖片目的地全部對上此完整版本或保留的共用資產路徑。七個產品在三個尺寸的 21 次實際載入、原圖寬高、完整圖片入口、模式切換、重新開啟及品牌圖均通過，無橫向溢出或 JavaScript 例外。[完整公開結果與畫面](live/result.json) · [重播腳本](verify-live.cjs)。
