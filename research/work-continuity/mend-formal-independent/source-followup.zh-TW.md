# 首判後的程式碼對照與補測

**P0。** 兩個已開頁面會使用不同版本的班表與歷史。一個分頁儲存後，另一頁若只按一次 Undo，還可能撤回原始班表中早已指派給別人的班次。

## 補測

固定 1b0055f1dd81199885d01ebc66526004ba8fe4cd。首判檔與繁中審查已保存後，再只讀取本版本 MEND 實作及文件。Node v24.15.0。以 `node extra.cjs` 重播。

- A、B 先開啟，B 把 Bikes back on the road 的工作站改成 Courtyard gate B 並儲存。A 只按一次 Undo。新頁中工作站回復原值，但原來已排 Elliot 的第 4 班也變成 Needs a volunteer，便箋退回更舊版本。畫面由 6/6 covered 變 5/6，Undo 按鈕停用，歷史變為 0。見 screens/older-undo-reader.png、raw/older-undo-B-saved.json、raw/older-undo-reader.json。
- A 儲存便箋後等 750 毫秒，B 才點開班次編輯器並存入新工作站。新頁再次只見 B 的改動。見 raw/older-open-result.json。即使兩個編輯器的開啟時間完全錯開也會重現。

## 對照

- assets/app.js 第 8–9、21 行在啟動頁面時讀取班表，存檔會把該頁整份 sessions 與 history 一併寫回。第 171–184 行會讀取並按 id 合併草稿，storage 事件僅處理兩個草稿鍵。正式班表的更新沒有進入另一頁的 sessions 與 history。
- 班次儲存在第 251 行，便箋儲存在第 300–308 行，Undo 在第 252–259 行，三者都使用該頁已有的正式資料。第 429–430 行匯出時只重讀草稿，導致同一份下載檔混合新草稿與舊正式班表。
- index.html 第 104、111 行，班次用 Discard，便箋用 Cancel。assets/app.js 第 286–294 行僅 Cancel 會刪掉該便箋。README.md 第 19 行、handover.html 第 38 行有寫明兩者差異。文件與現有行為相符，操作介面本身仍未明示棄稿。
- 第十面向追加結論為 P0。跨頁寫入正式資料、撤銷與匯出共用過期狀態。公開部署與安裝仍未覆核。

## 修正驗收點

以最新正式班表及其歷史套用選定紀錄的修改，將這次儲存前的完整狀態加入歷史。各頁 Undo 及 JSON 匯出讀取同一份最新班表。其他分頁的編輯器保持當前輸入。再執行 tabs.cjs、stale.cjs 與 extra.cjs，確認四組雙頁儲存、一次 Undo、舊頁匯出都能保留預期內容。便箋棄稿按鈕與班次一致明示 Discard，文件同步。
