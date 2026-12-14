# 第三輪陌生任務：跨裝置接續工作

本輪已在產生任何成品之前固定 [protocol.json](protocol.json)、[原始需求與輸入](inputs/)、[四個條件的指令快照](guides/)及 [工作規範](RUN.md)。三個領域為備餐購物清單、巡房交班，以及 JSONEditor 欄位書籤；四個條件各做三次，共 36 份首次交付。

候選為 candidate-pui-v3；正式版及 Oil UI 版本沿用第二輪。三類新任務的所有條件均使用 gpt-6.3-astra/max、相同工具與 900 秒工作軟目標。新一輪使用新的任務、建構者與評審，候選修訂針對選取目標在不同尺寸接收畫面中的可讀性。

功能採用條件已逐項固定：每個領域的每個核心檢查，候選三次的通過數均須至少達到正式版。匿名視覺對 Oil UI 至少 6/9 勝，整體對正式版至少 6/9 勝且每領域至少一勝。Host 實際 Token 與費用維持 null。

**36 份首次交付與九組匿名審查已完成，候選未獲採用。** 原始判決固定後才揭露身分與計算勝率，獨立審查重算採用條件。第二輪拒絕採用的完整結果見 [前輪研究](../transfer-second/README.md)。

## 在新 checkout 重播

[完整原始評審與逐步截圖](https://github.com/susuky/productive-ui/tree/805f1c487506a0766f51c0a46e928c739f74dec0/arena/transfer-third/reviews)保留各組首次失敗、重試與修正。`prepare-replay.py` 使用 `git archive` 從本機歷史取回指定任務的完整評審，放入新建的重播目錄。若使用淺層複製，先在專案根目錄取得該版。

```bash
git fetch --depth=1 origin 805f1c487506a0766f51c0a46e928c739f74dec0
```

全部匿名判決固定、身分公開後，使用 `prepare-replay.py TASK --output NEW_DIRECTORY` 建立新的重播目錄，再依各組 `review.md` 或 `replay.sh` 執行。輸出目錄請放在已安裝本專案依賴的 checkout 內，原始下載、判決與直接引用的截圖保留於 `reviews/`。

準備器只在新副本調整三支早期審查腳本的 ll1 專用 Playwright／Chrome 路徑，使用目前安裝的 Playwright 與預設 Chromium；指定瀏覽器的變數列於下方。原始審查腳本保持不變。三條路徑皆已在新副本操作匯入及原生下載，另重播備餐完整手機接續流程，見獨立重播紀錄。

每組的重播命令位於新目錄的 `review/group-N/review.md`；終端列出的 `replay.sh` 是該組提供單一腳本時的捷徑。備餐第三組的原始 downloads、operations 與 parsed.json 會在新副本移至 `recorded/`，新的執行從空白輸出開始，解析時使用本次下載。原公開證據維持原位置。

## 採用決定與後續研究

九組匿名判決已揭露。[獨立審查](adoption-review/review.md) 決定保留正式版：候選對 Oil UI 視覺 6/9，對正式版整體 3/9。兩版各通過 108/108 固定核心檢查。[重算資料](results.json) 保留分題、平手與實際分母。

[後續因果研究](follow-up/report.zh-TW.md) 另在兩份候選重現快速重試造成 JSON 欄位名稱損毀，未回寫原九組判決。[獨立重播](adoption-review/replay.md) 保存 14 份新下載與其核對結果。

指定自備 Chromium 時，JSON group-2 副本使用環境變數 CHROMIUM；JSON group-1 與 Room Ledger group-1 副本使用 CHROMIUM_PATH。未指定時使用 Playwright 預設安裝的 Chromium。

最終採用決策將已獨立解析的後續損毀納入資料正確性門檻並標記失敗；[原獨立判定](adoption-review/decision.json) 仍保留只針對九組固定流程的分項範圍與後續風險紀錄。

## 公開研究入口驗收

[新代理獨立驗收](publication-review/review.md)完成 36 份首次成品、216 張預覽、九組判斷、432 項固定檢查與四次實際重播。兩個手機可讀性問題已修正並複驗；local release gate passed，部署後依報告列出的入口抽測。

[正式網址重驗](publication-live/README.md)已完成；部署版本 d0585005d、Pages 執行 49085827435，保留原始否決結果與可用比較入口。

## 作者輸出封存

每份首次交付的較大 `output/` 已收進同層標準 `author-output.tar.xz`，可展開恢復原路徑；產品與評測保持原樣。[封存與原始版本](../author-output-archives.md)。

本次將 1,714 張未直接用於文件的逐步畫面移出目前 checkout；[檔案清單](historical-screens.json)記錄既有保存版本。上述重播命令會還原原始畫面，判決、原生下載、腳本及文件使用的圖片保留。
