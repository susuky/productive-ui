# MEND、Frame Studio 與 Work 的三項修正初審

已還原當時的 MEND、Frame Studio 及 Work。MEND 雙分頁初判中，便箋與班次先後修改後，四種重開順序各遺失一份草稿，原本已儲存資料均保留。另保留 Frame Studio 的原生報價、Work 第一次等待下載逾時與修正測具後的觀察。

[原始工作封存](original-work.tar.xz)共 387 項、5,000,092 bytes，還原至 `.artifacts/joint-iteration/review-three-repairs`。原始摘錄、相依位置及實際讀回紀錄見 [storage.json](storage.json)。

## 還原

在倉庫根目錄執行，使用保有原始資料的工作副本。

~~~sh
tar -xJf research/publication/joint-release/working-evidence/three-repairs/original-work.tar.xz
bash .artifacts/joint-iteration/review-three-repairs/freeze.sh
~~~

`product/` 為測試時由 freeze.sh 產生的 Git 副本。第二行指令從 `3c5585b2fb0c8ea07716371d4b299e4a91db8aab` 重建三個實際產品與測試所需預覽。首次判斷、失敗、原生輸出和歷史操作程式收在封存中。
