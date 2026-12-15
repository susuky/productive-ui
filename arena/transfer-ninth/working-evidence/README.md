# 第九輪原始工作檔

原工作位於 `.artifacts/joint-iteration/transfer-ninth`。[原始工作封存](original-work.tar.xz) 共 4,915,240 bytes，含 4,155 份一般檔案、2,463 個目錄和 14,878 條指向公開原件的硬連結。原始工作資料、建構者交付、匿名評測、失敗與修正過程均保留。已公開的首件、原判、採用決策與另行發布的六件修正仍由[研究入口](../README.md)提供。

## 還原

在保有 Git 版本 `8425ec740a23d3c25d4dce9ebad323ea03badbaa` 第九輪公開原件的倉庫根目錄執行。`arena` 與還原目的地需在同一個檔案系統，直接使用倉庫原件。完整還原會展開原始工作目錄。請另建副本編輯，改寫共用的工作檔會連帶修改公開原件。

~~~sh
tar -xJf arena/transfer-ninth/working-evidence/original-work.tar.xz
~~~

硬連結指向 `arena/transfer-ninth/` 的下列目錄。可用 tar 列出每一個工作路徑及對應的公開原件。

| 原件目錄 | 工作路徑數 |
| --- | ---: |
| firsts | 3,987 |
| guides | 228 |
| inputs | 269 |
| judging | 814 |
| method-review | 15 |
| publication | 249 |
| review-dispatch | 31 |
| reviews | 9,285 |

~~~sh
LC_ALL=C tar -tvJf arena/transfer-ninth/working-evidence/original-work.tar.xz | grep ' link to '
~~~

套件目錄與 Python 快取依慣例略過。ASCIIFlow 編譯套件見[固定版本與建置方式](../publication/public-rebuild/README.md)。原工作區保留 `inputs/svg/inputs/asciiflow-deps`，供第十輪六個工作區共用。翻譯第二組的兩個原始相對路徑見[公開路徑對照](../publication/evidence-paths.json)。原採用審查的 [source-observations.py](../adoption-review/source-observations.py) 仍可直接讀取 36 份交付、36 份 TASK.md 與 27 份 SKILL.md。

## 重播與讀回

從倉庫根目錄指定新的輸出路徑。第一個命令重建原判工作區，第二個命令另外準備經獨立審查的修正原始碼。

~~~sh
python3 arena/transfer-ninth/prepare-replay.py svg --group 1 --output .artifacts/replay-ninth-svg-1
python3 arena/transfer-ninth/prepare-corrected.py j12 --output .artifacts/replay-ninth-corrected-j12
~~~

已從封存讀回 36 份首次交付、432 項核心與 1,296 筆尺寸觀察，抽讀織造 PDF、翻譯 JSON 與繪圖 SVG 原生檔。Z24 的 S02、S10，Z02 和 Z34 的 S02 皆保留初次失敗。[採用審查](../adoption-review/review.md)記錄的 Z32 匯出後 Alt+6 失效仍是拒絕採用的原因。九組公開重播共準備 36 個原始產品入口，六個修正也分別成功展開來源與套用原補丁。實際執行與原始摘錄見 [storage.json](storage.json)。
