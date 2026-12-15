# MEND 獨立重驗後的原始重播

依原始公開快照還原 MEND 的原版、候選與獨立審查。既有 validate.py 重讀 116 對 JSON 與 CSV、6,496 個 CSV 儲存格及 3,984 個介面欄位。另一次重播讀回 4 對、224 格與 72 欄，兩次差異均為零。原手機定位器初次失敗與後續修正仍在歷史原件。

[原始工作封存](original-work.tar.xz)共 56 項、1,221,748 bytes，還原至 `.artifacts/replays/mend-final-lx5jp5px`。原始摘錄、相依位置及實際讀回紀錄見 [storage.json](storage.json)。

## 還原

在倉庫根目錄執行，使用保有原始資料的工作副本。

~~~sh
mkdir -p .artifacts/replays/mend-final-lx5jp5px
git archive 31eb921ed50032f54441390a8bd523306a701524:research/work-continuity/mend-final-independent baseline candidate review source.json | tar -xf - -C .artifacts/replays/mend-final-lx5jp5px
tar -xJf research/work-continuity/mend-final-independent/working-evidence/original-work.tar.xz
~~~

[原重播程式](../replay-public.py)會複製 baseline、candidate、review 和 source.json，再建立新的重播目錄。上方的 Git 命令以當時的完整原件重建複本，含後來移入歷史版本的畫面。封存補上這次執行獨有的 `review/replay-fl35eo5c/`。還原後可執行 `python3 .artifacts/replays/mend-final-lx5jp5px/review/replay-fl35eo5c/validate.py readback.json` 讀回下載內容。
