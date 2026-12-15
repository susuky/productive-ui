# 第五輪原始工作檔

原路徑為 .artifacts/joint-iteration/transfer-fifth。私有原始資料、腳本、操作與失敗紀錄收在 [original-work.tar.xz](original-work.tar.xz)，共 15,812 項，16,595,876 bytes。原工作中與公開歷史原件共用同一份檔案的 10,276 個路徑，採用 tar 原生硬連結。相依的完整倉庫版本為 1b39d4bd29a4ef37ca1935b6475add057b302dcc。

## 還原

在具有下列歷史原件的倉庫根目錄執行。還原的工作目錄與 arena 原件須在同一個檔案系統。原環境位於 /home/nvidia/ping/productive-ui，保留了 32 個指向此位置的絕對符號連結。

~~~sh
tar -xJf arena/transfer-fifth/working-evidence/original-work.tar.xz
~~~

硬連結使用下列已追蹤原件。執行下方命令可讀取各工作路徑及其對應的確切檔案名稱。

- `arena/transfer-fifth/capture/`　131 個工作檔
- `arena/transfer-fifth/follow-up/`　10050 個工作檔
- `arena/transfer-fifth/inputs/`　11 個工作檔
- `arena/transfer-fifth/judging/`　84 個工作檔

~~~sh
LC_ALL=C tar -tvJf arena/transfer-fifth/working-evidence/original-work.tar.xz | grep ' link to '
~~~

封存內另有原始符號連結指向 `arena/transfer-fifth/capture/`、`arena/transfer-fifth/firsts/`、`arena/transfer-fifth/follow-up/`、`arena/transfer-fifth/inputs/`、`arena/transfer-fifth/judging/`、`arena/transfer-fifth/reviews/`、`arena/transfer-fifth/visual/`。依賴、Git 中繼資料及 Python 快取依原有慣例省略。首次作者較大的 output 先前已分別存檔，需查看該目錄時，在同一份歷史工作副本中展開相應 ID 的作者封存。以 f01 為例。

~~~sh
(cd arena/transfer-fifth/firsts/f01 && tar -xJf author-output.tar.xz)
~~~

第五輪保留量測腳本所讀的兩份 Pages 紀錄、匿名 Z 入口與 SVG 原版入口、舊擷取用的三個輸入、空白 capture 目錄及 f03 的 v21、v22 讀取來源。歷史修正版由 arena/transfer-fifth/follow-up/f03-focus/prepare-replay.py 配合公開快照展開。原工作中五個已停止的 Chromium SingletonSocket 是暫時通訊端。

## 公開重播

使用尚未建立的輸出目錄，避免原地修改歷史檔案。公開入口可直接重建本組工作區。

~~~sh
python3 arena/transfer-fifth/prepare-replay.py clearance-stack --group 1 --output .artifacts/replay-fifth-clearance-stack
~~~

已在原倉庫依上述還原命令讀回 f01 的交付資料與 publication-checks/pages-first-deploy-failure.log。封存項數、原始摘錄、相依檔案位置及保留路徑記在 [storage.json](storage.json)。
