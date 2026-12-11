# 可編輯文件閱讀器架構圖 — refinement 1

[English](README.md) · [瀏覽器預覽](output/index.html) · [Excalidraw](output/document-reader.excalidraw) · [README SVG](output/document-reader.svg) · [PNG](output/diagram.png)

**14 個箭頭標籤全部改用 Excalidraw 原生文字綁定。** 將 Worker 改名為 Parse worker，再將整組移動 +80、+30，相關箭頭與文字會隨原生路徑重新定位；實際下載、重開後仍保留。圖中也直接畫出引用頁面返回網頁閱讀器與原始 PDF 的關係。

本輪依據[凍結第 12 次評審](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/mature-and-diagram-cold-12/final-review.md)修正。[原始交付](../current-input/output/README.md)及 **91/100** 評分保持原樣。

## 交付與改變

原有 11 個實體、12 個關係均保留，新增引用頁面到 Web app、引用頁面到原始 PDF 的兩條返回線。原生檔共有 88 個元素、14 支箭頭、14 個附著於箭頭的文字物件。

每個標籤透過 `containerId` 與箭頭的 `boundElements` 綁定；多行文字是一個原生文字物件。預覽使用短句說明 API 的查詢／回答關係，Source pages 與 Original PDF 保持相同紙張符號。右側返回線保留足夠空間，移動 Worker 後仍能讀出關係。

SVG 為 1440 × 1140；箭頭標籤與節點說明為 18 px，在 900 px 的 README 圖寬下為 11.25 px。Search index 的 PDF passages／Page numbers 留在節點內，[14 行節點說明的實測寬度](evidence/node-text-fit.json)完整保留。

## 真實原生編輯

| 項目 | 編輯前 | 實際儲存、重開後 |
| --- | --- | --- |
| 標題 | Worker | Parse worker |
| Worker 座標 | 1010, 390 | 1090, 420 |
| 整組位移 | — | +80, +30 |
| 箭頭文字綁定 | 14 | 14 |

原生文字編輯器量到 Consume 標籤位移 +40.00、+15.01，Index text／by page 位移 +41.76、+15.00。Read PDF 的原有轉折點未變；三個標籤重開後的位置均與儲存前相同。

[結構化原生證據](evidence/native-edit-proof.json) · [原生文字位置](evidence/native-rendered-labels.json) · [真實編輯後下載](evidence/downloads/document-reader-native-edited.excalidraw) · [重開截圖](evidence/native-file-reopened-fit.png)

Headless context 在載入網站前省略 `showOpenFilePicker` 與 `showSaveFilePicker`，由 Excalidraw 使用既有的檔案輸入／下載流程。檔案開啟、文字編輯、拖移與儲存都經過原生介面。

## 圖片與窄螢幕

[900 px 原始 SVG](evidence/readme-before-900.png) · [900 px 修正版 SVG](evidence/readme-after-900.png)

五種視窗 1440 × 900、390 × 640、320 × 568、390 × 400、320 × 360 都完成前後比較；四種手機尺寸另以 Question 閱讀畫面的實際 200% 字體測試。段落字體 32 px、步驟標題 36 px，18 個紀錄均無水平溢出。手機頁面可往下捲動閱讀完整流程。

Overview、Upload PDF、Ask a question、鍵盤 Enter、Actual-size／Fit 與兩個下載入口均實際操作。[版面紀錄](evidence/preview-measurements.json)保留尺寸、字體與截圖。

## 重建與紀錄

從 repository 根目錄執行：

~~~sh
python3 docs/studies/editable-diagram/refinement-1/source/build-diagram.py
python3 -m http.server 5840 --directory docs
~~~

開啟 http://127.0.0.1:5840/studies/editable-diagram/refinement-1/output/ 。

[原始碼](source/build-diagram.py) · [語意模型](output/architecture.json) · [執行事件](evidence/raw-actions.ndjson) · [失敗與修正](evidence/failed-attempts.json) · [來源](evidence/provenance.json)

所有大型 trace 保留在 [evidence/v08/editable-diagram-refinement-1](https://github.com/susuky/productive-ui/tree/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/editable-diagram-refinement-1)。[移轉對照](evidence/trace-locations.json)記錄原路徑與目前位置；截圖、實際下載與事件繼續放在本資料夾。
