# 第六輪原始工作檔

已讀回 36 份首次交付、G11 的十一件初判與十二件統一裁定。原 Share 流程八件通過、四件失敗。Graphviz 工具列搜尋後錯把輸入寫入 DOT 的初次問題與修正紀錄仍在。

[原始工作封存](original-work.tar.xz)共 3,498 項、16,993,844 bytes，還原至 `.artifacts/joint-iteration/transfer-sixth`。原始摘錄、相依位置及實際讀回紀錄見 [storage.json](storage.json)。

## 還原

在倉庫根目錄執行，使用保有原始資料的工作副本。

~~~sh
tar -xJf arena/transfer-sixth/working-evidence/original-work.tar.xz
~~~

原始評審的完整歷史畫面由公開重播器自版本 `e4a3fd6b4e2bb5f73abb999010e5389eddfe32df` 展開。建構者較大的輸出已各自封存。需要時可在相應目錄執行 `(cd arena/transfer-sixth/firsts/g01 && tar -xJf author-output.tar.xz)`。提交、推送和預備提交的暫存輸出已略過。

相依的公開原件位於 Git 版本 `8425ec740a23d3c25d4dce9ebad323ea03badbaa`。

共 1,223 個工作檔以硬連結指向公開原件。`arena` 與還原目錄需在同一檔案系統。另建副本進行編輯，直接改寫硬連結會改動公開原件。以下命令可列出每個對應路徑。

~~~sh
LC_ALL=C tar -tvJf arena/transfer-sixth/working-evidence/original-work.tar.xz | grep ' link to '
~~~

## 公開重播

下列準備器已實際執行。重播時指定尚未建立的輸出目錄。

~~~sh
python3 arena/transfer-sixth/prepare-replay.py graph-notes --group 1 --output .artifacts/replay-transfer-sixth-1
python3 arena/transfer-sixth/adjudication/G11/prepare-replay.py --output .artifacts/replay-transfer-sixth-2
python3 arena/transfer-sixth/follow-up/graph-search/prepare-replay.py --output .artifacts/replay-transfer-sixth-3
~~~
