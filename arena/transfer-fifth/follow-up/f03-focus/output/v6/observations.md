# SVG 工具列與欄位的作者觀察

獨立審查另由新 Reviewer 執行。完整來源差異在 ../../toolbar-gestures-v6.patch，這輪四檔差異在 v5-to-v6.patch。站點是 ../../app/dist/editor/。固定的 v5 由 ../../reviewed-v5/site/ 提供，完全複製於編輯前。原始審查保留在 ../../independent-v5/。重播可由修正根目錄執行下列指令。

```sh
bash reviewed-v5/replay/replay.sh gesture
bash output/v6/replay.sh
bash output/v6/draw.sh
```

三個入口都另建輸出目錄。v5 的 replay 副本只調整網站和 helper 路徑。實際重播在 ../../reviewed-v5/replay/replay-fcGIdc/，XML 再現 390 寬複製、320 寬刪除、輸入後誤寫入複本或變更堆疊。v6 使用同一份 bay.svg，原手勢為 12 步瀏覽器觸控移動，間隔 16 ms，停 150 ms 後放開。手機啟用 Chromium 觸控及行動模式。

## 修正過程

- v5 同時將 click 和 touchend 交給編輯命令，橫滑放開也會改變圖形。v6 直接用瀏覽器判斷點擊。觸控、滑鼠、鍵盤觸發一次命令各有原生存檔。
- 第一次嘗試保留選取工具列的顯示並預留歷史鈕寬度。兩手機輸入松灣5 後仍完全離開可視區。見 attempt-1/、probe-1.log。改名先清除再重選，清除當下的空選取事件讓屬性列短暫收合。
- 第二次用原生 clearSelection(true) 保持選取更新連續，再由 addToSelection 發送新選取並保留 elementRenamed。輸入後維持原捲動。手動把欄位滑走後再續打，僅有 48/82 px 可見，見 attempt-2/、probe-2.log。
- 第三次讓工具列在欄位取得焦點、按鍵和輸入時帶回實際欄位，捲動邊界留出 82 px 歷史鈕與 2 px 焦點框。允許使用者主動滑開，繼續編輯時帶回。見 attempt-3/、probe-3.log。操作測具未代為捲動定位。驗收欄位可見性以自然 Tab 和實際輸入為主，另有點選欄位的獨立流程。
- 原生畫線測具第一次在指標放開後兩幀內提早讀取歷史，三張原生 SVG 均已有線。保留 drawing-RUz0YT/ 和 draw-run.log。修正測具為等 Create line 進入歷史再核對，產品未再修改。見 drawing-8WX4Ye/、draw-final.log。

## 操作結果

checks-3/ 是首次完整主流程輸出，replay-LHbIX2/ 是新目錄再跑，皆有 verification.json、xml.json、SVG、事件與截圖。每輪 41 條路徑、130 份原生 SVG，兩輪分開計算。逐檔使用 ElementTree 讀取 ID、物件數、順序和屬性，並用 librsvg 繪製。另有 3 條原生畫線及 9 份用 ElementTree 解析的 SVG，見 drawing-8WX4Ye/native-drawing.json。

| 尺寸 | 主流程 | 手機滑動 | 單選與兩欄同步觀察 | ID／class 可見觀察 | 主流程下載 |
|---|---:|---:|---:|---:|---:|
| 1440×900 | 13 | — | 221 | 64 | 42 |
| 390×640 | 14 | 8 | 165 | 67 | 44 |
| 320×480 | 14 | 12 | 176 | 67 | 44 |

每個可見觀察均以 Shadow DOM 實際輸入框幾何與逐像素點擊命中量測。手動滑動中和滑動前的觀察分列在事件中。主流程各輪 20 次觸控橫滑後，只有捲動位置變化，物件、順序、焦點、選取、歷史深度和下一個復原動作維持一致。390 原始滑動 0 → 174，320 兩次 0 → 104 → 208。實際點按複製、刪除、移到最上層各新增一筆歷史，下載分別為五件、三件、四件且矩形最後。Undo 後回到原四件順序，Redo 後重現。D 快捷鍵同樣只新增一件。畫線的水平及垂直位移為 40、20，Undo 移除，Redo 還原。

輸入松灣5 後，390／320 寬的捲動分別維持 438／473。手動滑開、按 End 再輸入 r，兩手機實際輸入框約在 x=209–291，固定歷史工具右界為 187。原生存檔依序為松灣5r、lagoon、estuary、pier，Undo 回到松灣5，Redo 後重開可選取松灣5r。class 手動滑開後直接輸入得到晴灣 松林遠，Shift+Tab 後改的是原矩形。鍵盤歷史動作與圓心移動順序為 146 → 147 → 146 → 147。文字得到 D6灣澳 和 Harb泉水or，重開續打後為 Harb泉水ori。多選配色後兩件原生透明度為 0.65 和 0.8，另一路徑的 class 為 deltav。

已知上游觀察沿用 ../../independent-v5/review.md 與其上游對照。既有文字改動未形成單獨復原動作，Open → Undo → Save 可能出現空白畫布與下載內容差異。此次修改限於工具命令、改名選取通知和焦點可見性。
