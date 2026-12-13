# 第三輪陌生任務：跨裝置接續工作

本輪已在產生任何成品之前固定 [protocol.json](protocol.json)、[原始需求與輸入](inputs/)、[四個條件的指令快照](guides/)及 [工作規範](RUN.md)。三個領域為備餐購物清單、巡房交班，以及 JSONEditor 欄位書籤；四個條件各做三次，共 36 份首次交付。

候選為 candidate-pui-v3；正式版及 Oil UI 版本沿用第二輪。三類新任務的所有條件均使用 gpt-6.3-astra/max、相同工具與 900 秒工作軟目標。新一輪使用新的任務、建構者與評審，候選修訂針對選取目標在不同尺寸接收畫面中的可讀性。

功能採用條件已逐項固定：每個領域的每個核心檢查，候選三次的通過數均須至少達到正式版。匿名視覺對 Oil UI 至少 6/9 勝，整體對正式版至少 6/9 勝且每領域至少一勝。Host 實際 Token 與費用維持 null。

**36 份首次交付已固定，匿名審查進行中。** 首次交付、匿名判決、身分揭露及採用決策依協議保存；九組判斷固定後才計算本輪勝率與採用結論。第二輪拒絕採用的完整結果見 [前輪研究](../transfer-second/README.md)。

## 在新 checkout 重播

全部匿名判決固定、身分公開後，使用 `prepare-replay.py TASK --output NEW_DIRECTORY` 建立新的重播目錄，再依各組 `review.md` 或 `replay.sh` 執行。輸出目錄請放在已安裝本專案依賴的 checkout 內，原始下載、截圖及判決保留於 `reviews/`。

準備器只在新副本調整兩支早期審查腳本的 ll1 專用 Playwright／Chrome 路徑，使用目前安裝的 Playwright 與預設 Chromium；需要指定瀏覽器時可設 `CHROMIUM_PATH`。原始審查腳本保持不變。這兩條重播路徑已在新目錄實際啟動瀏覽器並開啟 JSONEditor、巡房交班成品。
