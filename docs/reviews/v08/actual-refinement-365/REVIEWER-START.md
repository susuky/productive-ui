# Kanso 365

## 開啟候選

候選程式碼與已建置輸出：

- `.artifacts/actual-refinement-365/route-a/candidate/source`
- `.artifacts/actual-refinement-365/route-a/candidate/dist`
- 啟動器：`.artifacts/actual-refinement-365/tools/review-runtime.mjs`

請為本次檢閱指定自己的資料目錄與瀏覽器 profile。啟動器會使用提供的 `DATA_DIR`；空資料目錄只建立預設收件匣。

在專案根目錄執行，將路徑與 port 換成分配給這次檢閱的值：

```bash
KANSO_REVIEW_ROOT=/home/nvidia/ping/productive-ui/.artifacts/actual-refinement-365 DATA_DIR=/path/to/reviewer-owned/data node .artifacts/actual-refinement-365/tools/review-runtime.mjs route-a 27054
```

開啟 `http://127.0.0.1:27054`。預覽服務使用下一個 port。

## 原生資料

- 預設載入的完整工作區：`.artifacts/actual-refinement-365/frozen/native/final-native-output.zip`（24 notes、83 versions、18 attachments）。
- 原始工作區材料：`.artifacts/actual-refinement-365/original-native-input.zip`。

先匯出空工作區，再由「設定 → 匯入檔案」選取預設的 final-native-output.zip。匯出入口為「設定 → 匯出工作空間」。

閱讀、修改、附件、版本歷史與快速記錄均由產品入口操作。離線工作由「設定 → 離線下載」選擇範圍並等待「已下載」。

## 可攜材料

`.artifacts/actual-refinement-365/kanso365-portable-review.tar.gz` 包含完整候選、原始版本、另一個版面、資料 archives、工具與此次使用的 Skill 檔案。解開後保持目錄相對位置。包內的 `kanso365-review/` 對應本專案的 `.artifacts/actual-refinement-365/`；檢閱文件位於包內 `docs/`，證據位於 `evidence/`。在解開的 `kanso365-review/` 內，可執行 `DATA_DIR=/path/to/reviewer-owned/data node tools/review-runtime.mjs route-a 27054`。

依賴位置可使用本機唯讀的 `node_modules`。在另一台機器需要安裝依賴時，將 npm cache 與安裝位置設在檢閱者自己的副本。候選的 `vite-owned.config.mts` 將 build cache 與輸出放在 candidate 內。

## 關閉

向啟動器送出 Ctrl+C，等待 `REVIEW_RUNTIME_CLOSED`。關閉本次檢閱使用的瀏覽器與 profile。
