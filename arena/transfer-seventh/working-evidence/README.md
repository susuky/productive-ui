# 第七輪原始工作檔

原路徑為 .artifacts/joint-iteration/transfer-seventh。私有原始資料、腳本、操作與失敗紀錄收在 [original-work.tar.xz](original-work.tar.xz)，共 8,985 項，21,508,936 bytes。原工作中與公開歷史原件共用同一份檔案的 6,237 個路徑，採用 tar 原生硬連結。相依的完整倉庫版本為 1b39d4bd29a4ef37ca1935b6475add057b302dcc。

## 還原

在具有下列歷史原件的倉庫根目錄執行。還原的工作目錄與 arena 原件須在同一個檔案系統。原環境位於 /home/nvidia/ping/productive-ui，保留了 0 個指向此位置的絕對符號連結。

~~~sh
tar -xJf arena/transfer-seventh/working-evidence/original-work.tar.xz
~~~

硬連結使用下列已追蹤原件。執行下方命令可讀取各工作路徑及其對應的確切檔案名稱。

- `arena/transfer-seventh/guides/`　68 個工作檔
- `arena/transfer-seventh/inputs/`　343 個工作檔
- `arena/transfer-seventh/judging/`　8 個工作檔
- `arena/transfer-seventh/method-review/`　90 個工作檔
- `arena/transfer-seventh/publication/`　3 個工作檔
- `arena/transfer-seventh/reviews/`　2985 個工作檔
- `arena/transfer-seventh/visual/`　2740 個工作檔

~~~sh
LC_ALL=C tar -tvJf arena/transfer-seventh/working-evidence/original-work.tar.xz | grep ' link to '
~~~

封存內另有原始符號連結指向 `arena/transfer-seventh/firsts/`、`arena/transfer-seventh/inputs/`、`arena/transfer-sixth/guides/`。依賴、Git 中繼資料及 Python 快取依原有慣例省略。首次作者較大的 output 先前已分別存檔，需查看該目錄時，在同一份歷史工作副本中展開相應 ID 的作者封存。以 h01 為例。

~~~sh
(cd arena/transfer-seventh/firsts/h01 && tar -xJf author-output.tar.xz)
~~~

已發表的首次作者資料由各自的 author-output.tar.xz 保留。原有指南連結亦使用第六輪公開指南。

## 公開重播

使用尚未建立的輸出目錄，避免原地修改歷史檔案。公開入口可直接重建本組工作區。

~~~sh
python3 arena/transfer-seventh/prepare-replay.py payment-match --group 2 --output .artifacts/replay-seventh-payment-match
~~~

已在原倉庫依上述還原命令讀回 h01 的交付資料與 blind/sound-regions/host-visual/W10/capture-first-failure.json。封存項數、原始摘錄、相依檔案位置及保留路徑記在 [storage.json](storage.json)。
