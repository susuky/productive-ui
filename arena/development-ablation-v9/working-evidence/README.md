# 第九輪開發消融原始工作檔

已讀回六份首次交付及開發准入判定。p05 實際用時 636.154 秒，超出軟目標 36.154 秒。叫號工作台缺少可歸因於候選的獨有實驗，原審查結論維持。

[原始工作封存](original-work.tar.xz)共 7,998 項、853,028 bytes，還原至 `.artifacts/joint-iteration/development-ablation-v9`。原始摘錄、相依位置及實際讀回紀錄見 [storage.json](storage.json)。

## 還原

在倉庫根目錄執行，使用保有原始資料的工作副本。

~~~sh
tar -xJf arena/development-ablation-v9/working-evidence/original-work.tar.xz
~~~

這批開發比較涵蓋叫號、工具借還與 SQL 工作區。正式第九輪的獨立題目、首次作答與採用結論另見[正式研究](../../transfer-ninth/README.md)。

相依的公開原件位於 Git 版本 `8425ec740a23d3c25d4dce9ebad323ea03badbaa`。

共 6,767 個工作檔以硬連結指向公開原件。`arena` 與還原目錄需在同一檔案系統。另建副本進行編輯，直接改寫硬連結會改動公開原件。以下命令可列出每個對應路徑。

~~~sh
LC_ALL=C tar -tvJf arena/development-ablation-v9/working-evidence/original-work.tar.xz | grep ' link to '
~~~

## 公開重播

下列準備器已實際執行。重播時指定尚未建立的輸出目錄。

~~~sh
python3 arena/development-ablation-v9/prepare-replay.py cue-desk --output .artifacts/replay-development-ablation-v9-1
python3 arena/development-ablation-v9/prepare-replay.py tool-loans --output .artifacts/replay-development-ablation-v9-2
python3 arena/development-ablation-v9/prepare-replay.py sql-workspaces --output .artifacts/replay-development-ablation-v9-3
~~~
