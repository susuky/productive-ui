# 第四輪發布前驗收與中繼資料修正

已從原紀錄讀回發布前的兩次 npm run check:local。第一次在 740.75 秒後以狀態 1 結束，修正中繼資料後的重驗在 1,459.404 秒後以狀態 0 完成。兩份原始輸出與修正期間的畫面、建置及實際網站觀察均保存。

[原始工作封存](original-work.tar.xz)共 43 項、4,840,432 bytes，還原至 `.artifacts/joint-iteration/final-validation`。原始摘錄、相依位置及實際讀回紀錄見 [storage.json](storage.json)。

## 還原

在倉庫根目錄執行，使用保有原始資料的工作副本。

~~~sh
tar -xJf research/publication/joint-release/working-evidence/validation/original-work.tar.xz
~~~

驗收當時的版本與變更清單分別見 `check-local-20261213.json`、`check-local-20261213-repaired.json`。
