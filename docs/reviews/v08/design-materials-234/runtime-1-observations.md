# 首輪結果與第二輪修正

首輪原始輸出：`evidence/v08/design-materials-234/runtime/`。
執行時完整 source/intent/runner/patch：同目錄 `source/`，共 15 份文字檔。
第二輪輸出設定為 `runtime-2/`，保留首輪原檔。

## 已觀察

- 三份含 intent 的 materialize 與舊用法均執行完成；陶室、對帳在 1440×1000 與 390×640 的儲存、失敗、重試、reload、第二內容及原檢查皆完成。
- 兒牙在兩個 viewport 停於一次性儲存失敗斷言，截圖顯示新增已成功。原生 textarea blur/change 先觸發草稿保存，消耗第一個失敗；接續 submit 成功。第二輪讓整個使用者儲存嘗試期間保持寫入失敗，觀察 dialog、完整內容與錯誤，再明確恢復寫入後重試。
- 陶室主 CTA 的文字對比為 2.24，原因是 `.pui-root a` 的 specificity 高於 `.pui-button`。修為 `.pui-root :where(a)`，保留其餘連結規則。
- root 的 source 檢閱發現兒牙全部醫師 option 閉合後缺新的陳醫師 option opening。修正 HTML，新增實際 select 陳／許／全部、各 3／3／6 筆的操作斷言。
- root 的 source 檢閱發現對帳撤回重新生成 reason，丟失原始說明。Undo 現在保存並恢復原 reason，保留此次已存備註與 reference，新增完整原字串驗證。
- 390px 兒牙首屏的醫師／搜尋 filter 意外換成兩列，第一筆資料被推到折線附近。局部兩欄 grid 使兩個 filter 同列。
- 陶室 200% 畫面顯示「對已聚焦元素再次 focus」沒有引發重新進焦與捲動。第二輪使用 blur→原生 focus，記錄 activeElement 矩形並要求完整控制項可到達。

## 視覺方向選擇

陶室的真實手作近景與大標題建立主題，主動作在圖像前已可見。對帳的 split 構圖讓選中交易與原因同時可讀；stack 候選把原因推到清單下方，採用 split。診所以當日名單與空檔維持工作焦點，手機優先縮短篩選區高度。

此記錄是 builder 的修正依據。採用評分由新 shipping 的 fresh reviewer 處理。
