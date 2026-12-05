# 既有 draw.io → 文件與簡報

從原始兩頁 draw.io 擷取內容，再依文件與 16:9 簡報重新構圖；節點、關係、箭頭與群組內容全部保留。

[開啟文件](./index.html) · [原始可編輯檔](./source/workshop.drawio) · [擷取結果](./extracted/all.json) · [內容變更紀錄](./content-changes.json) · [English](./README.md)

## 實際交付

原始內容是修繕工作坊的收件與取件交接。兩頁合計 11 個工作節點、11 條有向關係與 4 個責任群組。第一頁保留資料不足的補件迴路，第二頁保留發現問題後返回修繕的迴路。

| 原始頁 | 文件 SVG | 16:9 SVG | PNG |
| --- | --- | --- | --- |
| 0 · Workshop intake · `intake` | [文件](./document/intake.svg) | [投影片](./slides/intake.svg) | [1600×900](./slides/intake.png) |
| 1 · Collection & recovery · `collection` | [文件](./document/collection.svg) | [投影片](./slides/collection.svg) | [1600×900](./slides/collection.png) |

Renderer 從擷取 JSON 讀取標籤與關係，以這份來源專用的座標配置產生輸出；SVG 保留 source ID。原始檔完整保留於 `source/workshop.drawio`。

`content-changes.json` 記錄了座標、閱讀順序、連線路徑、換行、色彩與 Repair Room 標題的變化。節點及群組標籤、連線標籤、端點、歸屬與頁面內容均未刪改。

## 可重跑的命令

```sh
python3 skills/productive-ui/scripts/read-diagram.py docs/studies/source-import/source/workshop.drawio --list
python3 skills/productive-ui/scripts/read-diagram.py docs/studies/source-import/source/workshop.drawio --page id:intake --output intake.json
python3 skills/productive-ui/scripts/read-diagram.py docs/studies/source-import/source/workshop.drawio.svg --page all --output all-pages.json
```

安裝包 extractor 僅使用 Python 標準函式庫，已用 `/usr/bin/python3` 執行成功。Study replay 使用環境既有 Playwright 與 Pillow 產圖與建立 PNG metadata fixture：

```sh
/home/nvidia/miniforge3/bin/python docs/studies/source-import/replay.py
/home/nvidia/miniforge3/bin/python docs/studies/source-import/native-replay.py
```

## 實際檢查

18 個 CLI 案例涵蓋明確選頁、頁面順序、普通／壓縮 mxfile、單頁 mxGraphModel、SVG content、PNG tEXt／zTXt／iTXt、物件屬性、HTML 標籤、附屬連線標籤、巢狀與隱藏群組、自由端點與失效端點。模糊頁名、缺少頁面、壓縮錯誤及無來源 metadata 的圖片都有保留實際錯誤。

文件以 800px 圖寬檢視，兩張投影片以 1600×900 檢視。第一版投影片的 Read request 標籤與回流線相交，已調整位置；前版截圖仍保留。

格式 fixture 的 embedded SVG／PNG 顯示重排後的收件預覽，metadata 保留的是兩頁原始圖及原始座標；文件與投影片 SVG 則是新的構圖。這個差異已寫入內容紀錄。

## 原生編輯器結果

本次主機與 Chromium 對官方 `embed.diagrams.net` 回傳 HTTP 403，沒有 init／load 事件；標準 `app.diagrams.net` 也回傳 HTTP 403。原生編輯 → Undo → Save 未執行。

實際請求、回應與截圖保留在 evidence。可重跑的 `native-editor.html` 使用官方 load/save protocol，Save 會下載另一份 native copy；原始可編輯檔可直接下載。

## 證據與來源

原始證據位於 `evidence/v08/capabilities-17/source-import/`，包含 `tests.json`、`visual-corrections.json`、文件截圖、native HTTP 診斷與 `native-operation.json`。

格式依據為官方 [draw.io file format](https://www.drawio.com/docs/reference/file-format/)、[diagram generation](https://www.drawio.com/docs/reference/diagram-generation/)、[embed protocol](https://www.drawio.com/docs/reference/embed-mode/) 與 [Pillow PNG 文件](https://pillow.readthedocs.io/en/stable/handbook/image-file-formats.html#png)。Extractor 與 replay 為這次工作自行撰寫。

工作使用獨立 WebCodex task `8a5a9998107d4a47ba81199ade7ee247`；舊 review 與產品檔案未修改。
