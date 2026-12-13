# 首次失敗與重測

判決與原始下載保留在首次目錄。後續改動集中於本組的測試腳本。

| 首次紀錄 | 觀察與修正 | 重測 |
|---|---|---|
| `flow/Q21/failure-1.txt`、`flow-original.cjs` | SVG 已繪出，程式隨後找 HTML body 取可及性樹而逾時。 | 第一次修正改用全頁截圖，記在下一列。 |
| `session-first-repair/Q21/failure-1.txt`、`flow-fullpage.cjs` | SVG 全頁截圖等候逾時。兩次皆停止相應腳本，後續的 page closed 是終止時留下的訊息。 | `flow.cjs` 用 820×1150 獨立分頁擷取整張 A4。原先兩批下載另用 `early.cjs`、`early.py` 重開，見 `early-inspection.json`。 |
| `touch-before-reopen-fix/Q21/actions.json`、`gesture-first.cjs` | 關頁後腳本沿用舊頁物件取圖。 | `gesture.cjs` 改讀新開分頁。四款重開與欄位匯出符合預期。 |
| `cases/Q21/results.json` | 新專案出現後原定位器仍以 Open studio 文字搜尋，畫面已換成 New print run。 | 重測改由鍵盤選到專案選單的 summary。 |
| `cases/Q02/results.json`、`five/Q02/1440x900-failure.txt` | Tab 途經 SVG，innerText 讀取非 HTML 節點而中斷。 | `menu-initial.cjs` 保留舊邏輯。`menu.cjs` 直接判斷 summary 是否取得鍵盤焦點。見 `five-recheck/Q02/` 與 `recovery/Q02/`。 |
| `cases/Q01/results.json` | 改日期後自動巡覽在 56 次內未停到 Undo。先前修改文字、座標、旋轉與重疊的 Undo 按鈕均操作成功。 | `ui-initial.cjs` 留存舊上限。重測鍵盤用原本支援的 Ctrl+Z，日期復原後再儲存。四款都在 `recovery/` 重走這一段。 |
| `session/代號/print-inspection.json` 和 `print-recheck.json` | 前兩次以接近底色的全頁像素估算邊界，Info 底色與其他深色字及圖案的反鋸齒像素接近，導致誤計。初次 135.68 mm 與第二次 83.82 mm 為量測器錯誤。 | `print-check.py` 對 Info 色塊先去掉細碎像素，再量實心色塊。原 PDF 全數保留。最終數據見 `print-measurements.json` 和原始轉圖。 |

執行環境同時工作數達上限，三次命令在啟動前退回。首次時間為 Unix 1797125714.0052211，工作編號 64733e38ea6c48d79f8635ff3f001be8。兩次接觸表命令退回的時間為 1797125804.7569683 和 1797125820.339803。首判直接逐張查看全尺寸原圖，各次皆只執行一個本組程序。

正式重播以修正後的定位器與獨立輸出目錄進行。資料核對以原始專案套用明確的測試修改，再逐欄比較實際下載的 JSON。SVG 另以 XML 讀取各圖層的變換、文字、填色和圖案形狀。手機座標操作以點按選欄、送入數值和 Enter 提交，拖動用觸控起點、連續移動與放開事件。原始使用體驗、角點不起作用和提交後離開畫面的結果均保留。

