# 第八輪原始工作檔

原路徑為 .artifacts/joint-iteration/transfer-eighth。私有原始資料、腳本、操作與失敗紀錄收在 [original-work.tar.xz](original-work.tar.xz)，共 6,433 項，690,468 bytes。原工作中與公開歷史原件共用同一份檔案的 5,198 個路徑，採用 tar 原生硬連結。相依的完整倉庫版本為 1b39d4bd29a4ef37ca1935b6475add057b302dcc。

## 還原

在具有下列歷史原件的倉庫根目錄執行。還原的工作目錄與 arena 原件須在同一個檔案系統。原環境位於 /home/nvidia/ping/productive-ui，保留了 47 個指向此位置的絕對符號連結。

~~~sh
tar -xJf arena/transfer-eighth/working-evidence/original-work.tar.xz
~~~

硬連結使用下列已追蹤原件。執行下方命令可讀取各工作路徑及其對應的確切檔案名稱。

- `arena/transfer-eighth/firsts/`　838 個工作檔
- `arena/transfer-eighth/guides/`　224 個工作檔
- `arena/transfer-eighth/inputs/`　70 個工作檔
- `arena/transfer-eighth/judging/`　19 個工作檔
- `arena/transfer-eighth/method-review/`　20 個工作檔
- `arena/transfer-eighth/reviews/`　4027 個工作檔

~~~sh
LC_ALL=C tar -tvJf arena/transfer-eighth/working-evidence/original-work.tar.xz | grep ' link to '
~~~

封存內另有原始符號連結指向 `arena/transfer-eighth/firsts/`。依賴、Git 中繼資料及 Python 快取依原有慣例省略。首次作者較大的 output 先前已分別存檔，需查看該目錄時，在同一份歷史工作副本中展開相應 ID 的作者封存。以 i01 為例。

~~~sh
(cd arena/transfer-eighth/firsts/i01 && tar -xJf author-output.tar.xz)
~~~

第十輪使用的 tool-loans 原版位於 arena/transfer-eighth/inputs/tool-loans/，可直接使用。

## 公開重播

使用尚未建立的輸出目錄，避免原地修改歷史檔案。公開入口可直接重建本組工作區。

~~~sh
python3 arena/transfer-eighth/prepare-replay.py sql-workspaces --group 3 --output .artifacts/replay-eighth-sql-workspaces
~~~

已在原倉庫依上述還原命令讀回 i01 的交付資料與 blind/sql-workspaces/review/group-3/first-attempts/Y03/1440x900/actions.json。封存項數、原始摘錄、相依檔案位置及保留路徑記在 [storage.json](storage.json)。
