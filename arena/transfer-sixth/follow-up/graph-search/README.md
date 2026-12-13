# GraphvizOnline 搜尋焦點：修正與獨立驗收

**修正版通過三尺寸的 30 次搜尋、六種原生格式、九次全新瀏覽器交接與跨尺寸接續。** 原工具列搜尋的延遲焦點會把輸入寫進 DOT；修正讓 Ace 的搜尋命令自行處理焦點。

本項修正源於第六輪 g12 首次交付。修改只有 `review.js` 搜尋命令前的一次 `editor.focus()`，見 [來源差異](source.patch)。[首次成品](../../firsts/g12/site/)與[固定修正版](reviewed-v1/site/)各自保留；首次成績和匿名比較仍使用原稿。

## 實際結果

| 工作流程 | 獨立結果 |
| --- | --- |
| 原版工具列慢速輸入 | 1440、390、320 px 均重現只收到首字、其餘改寫 DOT |
| 工具列及 Ctrl+F 搜尋 | 兩種輸入速度、三種編輯狀態與零結果搜尋，共 30 次保留源文 |
| 編輯、復原與重做 | 原生下載逐字比對正確 |
| 同名節點與筆記 | ID、入邊與出邊分離，兩份中英多行筆記保留 |
| 圖形輸出 | SVG、PNG、JSON、xdot、plain、PostScript 實際下載並讀回 |
| 檔案、Review link、Graph only | 三尺寸各三次全新 context 交接；各入口攜帶其應有內容 |
| 跨尺寸接續 | 1440→320、320→390、390→1440，接收端新增第四行筆記後下載正確 |
| 原宿主 | 396 個上游檔案、380 個 Ace 檔案與七份第三方授權保留 |

先完成[獨立初判](independent/preliminary.md)，之後才閱讀作者結論及差異。完整[審查](independent/review.md)、[結果](independent/results.json)、原生輸出與首次測具失敗皆保留。原版快速輸入偶爾能完整進入搜尋框；慢速重現和全部原判保留，不改寫失敗樣本。

## 從公開來源重播

於已安裝本專案 Playwright 依賴的 repository 根目錄執行：

```bash
python3 arena/transfer-sixth/follow-up/graph-search/prepare-replay.py --output .artifacts/graph-search-public-replay
node .artifacts/graph-search-public-replay/independent/search.cjs
node .artifacts/graph-search-public-replay/independent/search.cjs old
node .artifacts/graph-search-public-replay/independent/typing.cjs old original-62
node .artifacts/graph-search-public-replay/independent/typing.cjs fixed candidate-62
node .artifacts/graph-search-public-replay/independent/handoff.cjs
python3 .artifacts/graph-search-public-replay/independent/parse.py
node .artifacts/graph-search-public-replay/independent/cross.cjs
```

準備程式將固定原稿、修正版及原始審查程式放入全新目錄，只調整重播副本的相對來源路徑。新輸出不覆寫原始證據。Chromium 路徑沿用此次執行環境；其他主機可在副本的 `local.cjs` 指定已安裝的瀏覽器。服務與瀏覽器在每支腳本結束時關閉。

公開準備器已在新目錄實際重播，修正版 165／165 項通過，原版三尺寸慢速搜尋再次失敗。新輸出、命令與讀回見 [重播證據](replay-check/readback.json)。

## 公開路徑與共用執行檔

修正版入口準備於 `docs/arena/candidates/sixth-g12-corrected/index.html`。完整原始版本保留；公開預覽把相同的 Ace 與 Graphviz 執行檔指向同源共用目錄，動態模組仍從 Ace 原始載入規則取得。

以此公開目錄結構完成三尺寸搜尋、慢速鍵入、設定、Undo／Redo、六種圖形呈現與交接測試，165／165 項通過，90 份原生下載保留並獨立解析。首次交接測具因輸出檔名前綴不同而停止，原腳本與日誌保留；修正副本改用本次 UI 實際產生的檔案後通過。見 [公開目錄操作與讀回](publication-check/readback-all-formats.json)。實際網站發布後另核對部署入口。
