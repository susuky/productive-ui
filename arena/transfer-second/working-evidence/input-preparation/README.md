# 泳賽、貼紙與 GraphvizOnline 的前期輸入研究

已讀回原版 GraphvizOnline 的獨立 SVG、219 × 179 PNG 與操作觀察。390 px 手機實測原頁面使用 980 px 版面，分享入口位於畫面外。貼紙交換記錄、泳賽原始輸入及 SVG 候選來源也保留。

[原始工作封存](original-work.tar.xz)共 1,023 項、3,248,216 bytes，還原至 `.artifacts/joint-iteration/transfer-next-inputs`。原始摘錄、相依位置及實際讀回紀錄見 [storage.json](storage.json)。

## 還原

在倉庫根目錄執行，使用保有原始資料的工作副本。

~~~sh
tar -xJf arena/transfer-second/working-evidence/input-preparation/original-work.tar.xz
~~~

保留上游來源、授權與原始版本資訊，略過內嵌 Git 中繼資料和 Angular 快取。第二輪公開重播器使用原評審版本 `805f1c487506a0766f51c0a46e928c739f74dec0`。

## 公開重播

下列準備器已實際執行。重播時指定尚未建立的輸出目錄。

~~~sh
python3 arena/transfer-second/prepare-replay.py graph-notes --output .artifacts/replay-transfer-next-inputs-1
~~~
