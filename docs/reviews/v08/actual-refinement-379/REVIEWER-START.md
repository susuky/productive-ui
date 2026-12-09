# Kanso 379

## 候選

完整候選位於 `.artifacts/actual-refinement-379/frozen/`，包括 `candidate/source`、`candidate/dist`、`tools` 與 `design-skill`。請使用自己的 runtime 資料目錄與瀏覽器 profile。

在 repo 根目錄啟動，將 DATA_DIR 與 port 換成這次檢閱的配置：

```bash
KANSO_REVIEW_ROOT=/home/nvidia/ping/productive-ui/.artifacts/actual-refinement-379 DATA_DIR=/path/to/reviewer-owned/data node .artifacts/actual-refinement-379/frozen/tools/review-runtime.mjs frozen 27320
```

開啟 http://127.0.0.1:27320；預覽服務使用下一個 port。啟動器會使用提供的 DATA_DIR。空資料目錄只有內建收件匣。

## 工作材料

- 完整工作區：`.artifacts/actual-refinement-379/frozen/inputs/final-native-output.zip`
- 較早的完整工作材料：`.artifacts/actual-refinement-379/frozen/inputs/original-complete.zip`

先匯出空工作區，再由「設定 → 匯入檔案」選擇 final-native-output.zip。匯出入口是「設定 → 匯出工作空間」。完整材料包含筆記、筆記本、關係、版本、原始附件與待續草稿。

請透過產品本身閱讀、搜尋、修改、版本歷史、附件、快速記錄與移轉。離線下載入口為「設定 → 離線下載」；選擇完整工作區並等待畫面中的完成狀態。

依賴可使用此機器既有的唯讀 node_modules。正式 `/home/nvidia/ping/kanso` 保持唯讀；需要重建時，使用自己的候選副本、輸出與 cache，並使用候選中的 `vite-owned.config.mts`。

## 關閉與空間

向啟動器送出 Ctrl+C，等待 REVIEW_RUNTIME_CLOSED。正常關閉自己的瀏覽器並收齊退出狀態。每輪完成後移除可重建的 profile、cache 與重複副本，保留唯一候選、完整原生輸入輸出、實際前後畫面及必要操作記錄；不另外複製整個 repo 或建立重複大型 archive。
