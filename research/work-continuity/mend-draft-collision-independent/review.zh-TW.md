# MEND 獨立審查　來源覆核與補充重播

固定版本 `a0386a5e6f8831c294352233bbe2528e7772838d`。原始首輪紀錄保留在 first-judgment.json、first-review.zh-TW.md，以下為封存後的獨立追查。**結論為需修正。** 兩條已重現的路徑會讓班次編輯器覆寫其他分頁剛存好的便箋。另有 320 px 寬提示文字重疊。

## 1　重新進入班次時，舊的便箋草稿會蓋掉新便箋

- 先開 A、B 兩頁。B 編輯 s4 開始時間為 12:38 後按 ×。A 以便箋編輯器輸入「HOLD / 保留在便箋編輯器」，B 點 Resume 進入班次。
- A 把便箋改為「FINAL 只提交正式便箋」後 Save note。B 僅改開始時間為 12:41，未碰便箋。此時 C 新頁下載含正式便箋 FINAL 和 12:30，草稿卻有 12:41 和舊 HOLD。見 upgrade/delayed-after-note.json。
- B 按 Save 後，A 下載、C 重新載入都顯示 12:41 和舊 HOLD。見 upgrade/delayed-after-shift.json、delayed-before-save.png、delayed-published.png。第一次 Undo 回到 12:30 與 FINAL，第二次回到原先的 12:30 與 Elliot 便箋。
- 在 `assets/app.js` 第 199–204 行，開啟班次會把獨立便箋草稿帶入表單，但比對基準仍是原正式便箋。第 187–195 行將這個未動過的欄位視為班次修改，並移除獨立便箋。第 252 行的班次 Discard 也會明確刪除兩類草稿。第 257–259 行讀了最新正式資料再套用整份差異，讓舊草稿覆蓋後來的正式便箋。
- 最小修正方向為讓班次編輯器只套入自己的欄位，並限定班次 Discard 只清自己的草稿。另需保留使用者主動在班次詳情改便箋的能力。

## 2　未編輯的多行便箋因自動去空白而覆蓋新版

- 以獨立便箋把 s4 儲存為 `"  取件說明\n請保留\n"`。B 開班次，僅把開始時間改為 12:38。A 另存「最新取件說明」。
- 此時 A 的下載顯示新便箋，班次草稿僅有開始時間。B 再存班次，新頁下載的時間正確，便箋卻退回 `"取件說明\n請保留"`。Undo 後「最新取件說明」才重新出現。見 whitespace/padded-stale-original.json、padded-stale-current.json、padded-stale-updated.json、padded-stale-undo.json。
- 無須第二次修改便箋，純改時間也會刪去原便箋首尾的空白和換行。見 whitespace/padded-original.json、padded-updated.json。
- `assets/app.js` 第 313–317 行的獨立便箋保留原文。第 256 行的班次儲存對所有文字欄位先做 `.trim()`，再與基準比較。可保留 notes 原文，或先辨認實際修改的欄位，再只處理已修改的值。

## 3　窄螢幕時間欄

`index.html` 第 98 行把移動班次建議和開始標籤放在左邊時間欄。`assets/style.css` 第 269–272 行的按鈕文字不換行。320 寬時文字右界 169.0625，結束標籤左界 165。建議在窄寬度讓建議文字換行並維持左右輸入框對齊。量測與實際截圖見 final/move-*-metrics.json、final/phone-short-time.png、final/phone-320-time.png、final/phone-390-time.png。

## 升級、文件與重播

安裝前兩個舊頁各有自己的 sessionStorage。第 139–147 行讀取、合併、清除舊鍵。補測使用本版 UI 在兩個隔離環境輸入後原樣讀回現有草稿陣列。兩個同源頁先各載入 Guide，再將這兩份實際陣列分別放入對應頁的 sessionStorage，當時共用 localStorage 為空。兩頁先後進入本版產品，自此皆由產品完成升級、下載與續寫。正序、逆序、同一班次分別補開始和結束欄位共 113 項檢查通過。輸入見 upgrade/*-initial-tabs.json，升級前後見 upgrade/*-only-one-upgraded.json、*-after-both.json、*-third.json 及 *-after-open.json。

`README.md` 第 19–21 行說明兩種編輯器、Discard、×、Escape、JSON 與 Undo 操作。第 29 行的同設定檔續寫與原網址恢復視圖符合實測。班次編輯器碰到獨立便箋時的覆寫與刪除行為和分開操作兩份草稿的期待相違。此審查僅覆核封存的本機網站與 Chromium 觸控模式。沒有更動產品。

在此資料夾執行 `node replay.cjs rerun` 做首輪重播，執行 `node upgrade.cjs rerun-upgrade extra` 做兩個舊分頁升級與第一條正式覆蓋路徑，執行 `node notes.cjs rerun-notes extra` 做前後空白案例。每次請使用新的輸出目錄。結果檔為各輸出資料夾的 results.json、events.jsonl、原始下載與 PNG。任一差異使該腳本以非零狀態結束。
