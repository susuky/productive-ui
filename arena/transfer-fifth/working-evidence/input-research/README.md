# 第五輪輸入與原版操作研究

已讀回第五輪方法修訂建議、SVG-Edit 的上游來源記錄、港灣 SVG 與中斷移交的測試檔。原版在新增命名色票前的操作紀錄及素材均保留。

[原始工作封存](original-work.tar.xz)共 1,692 項、4,346,396 bytes，還原至 `.artifacts/joint-iteration/v5-input-research`。原始摘錄、相依位置及實際讀回紀錄見 [storage.json](storage.json)。

## 還原

在倉庫根目錄執行，使用保有原始資料的工作副本。

~~~sh
tar -xJf arena/transfer-fifth/working-evidence/input-research/original-work.tar.xz
~~~

原工作先前已收起建置複本 `svg-edit/prepared/build/dist/`，原版可由 `arena/transfer-fifth/inputs/svg-palettes/app/dist/editor/` 開啟。保留 `svg-edit/prepared/private-review/fixtures/` 供既有測具讀取，套件可依原建置說明安裝。公開重播器從 `923d17b23fbb2fec69b2c13743cabe8c9f2b72cd` 展開原評審。

## 公開重播

下列準備器已實際執行。重播時指定尚未建立的輸出目錄。

~~~sh
python3 arena/transfer-fifth/prepare-replay.py svg-palettes --group 3 --output .artifacts/replay-v5-input-research-1
~~~
