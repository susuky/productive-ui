# 第四輪前的接續操作研究

已讀回 JSON 筆記試作交付及四次重試紀錄。原評測觀察到 JSONEditor 第一次點按被原生選取狀態消耗、備餐反向操作被觸控區攔截。原型、修訂理由、候選獨立審查和操作證據保留。

[原始工作封存](original-work.tar.xz)共 872 項、8,057,400 bytes，還原至 `.artifacts/joint-iteration/fourth-research`。原始摘錄、相依位置及實際讀回紀錄見 [storage.json](storage.json)。

## 還原

在倉庫根目錄執行，使用保有原始資料的工作副本。

~~~sh
tar -xJf research/interaction-continuity/working-evidence/original-work.tar.xz
~~~

兩個公開準備器均重建輸入、P03 和 P04。原工作中的符號連結指向 `arena/transfer-fourth/development-pilot/`。

相依的公開原件位於 Git 版本 `8425ec740a23d3c25d4dce9ebad323ea03badbaa`。

## 公開重播

下列準備器已實際執行。重播時指定尚未建立的輸出目錄。

~~~sh
python3 arena/transfer-fourth/development-pilot/prepare-replay.py json-notes --output .artifacts/replay-fourth-research-1
python3 research/interaction-continuity/prepare-replay.py json-notes --output .artifacts/replay-fourth-research-2
~~~
