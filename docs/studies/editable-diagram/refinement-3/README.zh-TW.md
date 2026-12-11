# 文件讀取系統架構圖 — refinement 3

[English](README.md)

**候選：** http://127.0.0.1:5840/studies/editable-diagram/refinement-3/output/  
**凍結的 refinement 2：** http://127.0.0.1:5840/studies/editable-diagram/refinement-2/output/

第二段既有標題加入 **same API, web app & index**，說明重複繪製的是同一組服務。Ask 路徑會與 ingestion API 一起淡化 Requests 箭頭。

原有 Excalidraw 入口改為選單，提供 **Download file** 與 **Open editor ↗**。Escape 關閉並還回焦點，點擊外部也能關閉；沒有新增永久教學列。79 個 native 元素、14 個節點實例、14 條箭頭與 14 個綁定標籤保留。

## 真正原生保存與重開

從候選 UI 下載並開啟官方 https://excalidraw.com/，透過官方檔案選擇器匯入後：

1. Worker 改為 **PDF extractor**。
2. Google 向右 80 px、向上 20 px；群組文字跟著移動，箭頭保持連接。
3. 官方 Save to file 下載，再用新的瀏覽器工作階段開啟。

| 檔案 | 結果 |
| --- | --- |
| SVG | 19,336 bytes，1000 × 1180 |
| Native 下載 | 77,682 bytes，79 個元素 |
| 編輯後保存檔 | 85,054 bytes，79 個元素 |
| 重新開啟 | 改字、位置與連線保留 |

- [SVG](output/document-reader.svg)
- [原生檔](output/document-reader.excalidraw)
- [實際保存檔](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/editable-diagram-refinement-3/native-edited.excalidraw)
- [重開截圖](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/editable-diagram-refinement-3/native-reopened.png)
- [逐元素變化](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/editable-diagram-refinement-3/native-roundtrip-changes.json)

實際下載 SVG 以相對路徑嵌入 680 px README；[Before](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/editable-diagram-refinement-3/readme-680-before.png) 與 [After](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/editable-diagram-refinement-3/readme-680-after.png) 使用相同視窗。

390 × 844、320 × 568、390 × 480 均完成正常與真正 2 倍文字操作。先記錄所有 computed font size，再各自設定原值 ×2 的絕對 px。入口為 163.72 × 57 px，選單連結各為 207.66 × 63 px，均 25/25 命中點且無水平溢位。三種尺寸都下載 SVG 與 native，320 px 另完成官方編輯器交接。

桌面亦完成 Enter、Tab、Escape 焦點返回與點擊外部關閉。[鍵盤紀錄](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/editable-diagram-refinement-3/keyboard-results.json) 保留結果。

## 來源與重建

[source.patch](source.patch) 記錄對 refinement 2 的修改。於 repo 根目錄執行：

    python3 docs/studies/editable-diagram/refinement-3/source/build-diagram.py

原有 composition 與文字尺寸資料產出所有靜態交付；Python 與 JavaScript 語法檢查通過。原始 96/100 及已操作範圍內世界級判斷保持凍結，本候選交由新 reviewer 評估。[provenance.json](provenance.json) 與 [verification.json](verification.json) 記錄來源及範圍。
