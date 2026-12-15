# Markdown 編輯器版本擴充原始工作檔

已讀回 12 份首次交付。u05 在 Browser Save 對話框未關閉時嘗試進入 Versions，六個相鄰操作測試均在拖放前受阻。原測具、畫面、修訂後的操作與產品修正分別保留。

[原始工作封存](original-work.tar.xz)共 2,014 項、7,514,408 bytes，還原至 `.artifacts/joint-iteration/mature-extension`。原始摘錄、相依位置及實際讀回紀錄見 [storage.json](storage.json)。

## 還原

在倉庫根目錄執行，使用保有原始資料的工作副本。

~~~sh
tar -xJf arena/mature-extension/working-evidence/original-work.tar.xz
~~~

保留 `publish.py` 和 `u05-drop-repair/site/`，分別供歷史發布修正及獨立產品重驗讀取。原工作在 `/home/nvidia/ping/productive-ui` 建立，14 條絕對符號連結使用該目錄。跨機重播請執行下列公開準備器。

相依的公開原件位於 Git 版本 `8425ec740a23d3c25d4dce9ebad323ea03badbaa`。

## 公開重播

下列準備器已實際執行。重播時指定尚未建立的輸出目錄。

~~~sh
python3 arena/mature-extension/prepare-replay.py editor-versions --output .artifacts/replay-mature-extension-1
~~~
