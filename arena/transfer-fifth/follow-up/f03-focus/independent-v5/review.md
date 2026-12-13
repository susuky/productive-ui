# SVG-Edit 第五版獨立驗收

**整體阻擋。循環選取的欄位同步修正通過。** 手機頂列橫滑會執行滑動起點的工具，實測造成複製、刪除、改變堆疊。尋找已捲出視窗的 ID 欄時，下一字可能寫入意外產生的複本。固定 v4 也會發生。

## 手機阻斷與恢復

用 bay.svg，原始繪製順序為矩形 teak、圓形 lagoon、路徑 estuary、文字 pier。以下座標採 CSS px。起點落在工具列按鈕上，12 次等距觸控移動，每次間隔 16 ms，停 150 ms 再放開。全程無額外手指點按。

| 操作 | 390×640 | 320×480 |
|---|---|---|
| 最短路徑 | Open、點 teak，從 (381,21) 左滑到 (192,21) 一次 | Open、點 teak，從 (311,21) 左滑到 (192,21) 兩次 |
| 歷史及保存 | tool_clone 新增 svg_1，原生 SVG 變五件 | 第二次從 tool_delete 起滑，矩形被刪，原生 SVG 只剩三件 |
| 恢復 | 一次 Undo，四件順序及畫面還原 | 一次 Undo，四件順序及畫面還原 |

**原需求中的輸入路徑** 依序 Open、Undo、Redo、點 lagoon、按 Tab，焦點進入矩形 teak 的 ID。Ctrl+A 後用一次文字輸入替換成「松灣5」，等 550 ms。此時 390 寬的輸入框在 x=685–767，320 寬在 x=635–717，完全離開可視區。Tab 後再 Shift+Tab，兩尺寸的輸入框都落在 x=105–187，上方固定控制項遮住了幾乎整個欄位。僅以焦點值檢查會漏掉這個問題。

另從輸入「松灣5」後直接左滑，沿用表中座標和次數找回欄位，再按 End、r、Tab 並原生保存。

- 390 寬第一滑觸發 Clone Elements。新矩形位於 (36,32)，原矩形仍在 (16,12)。焦點留在 ID，選取已變為 svg_1。真正寫入的是複本 svg_1r，原矩形保持松灣5。
- 320 寬第二滑觸發 Move rect to top。下載順序變成 lagoon、estuary、pier、松灣5r。四件沒有重疊，這次繪圖像素完全相同，XML 順序與歷史紀錄揭露了堆疊異動。
- 兩者均經兩次 Undo，先撤銷字尾 r，再復原誤觸。原生保存後用全新瀏覽器環境重開，恢復松灣5、lagoon、estuary、pier 順序以及原圖。這條路徑與最短路徑均在 v4、v5 重現。

**驗收條件** 手指橫移頂列後只改變捲動位置，保留原選取、物件、順序及歷史深度。真正單擊工具仍生效。Tab、Shift+Tab、續打及替換 ID/class 時，實際輸入框和游標留在已扣除固定工具列的可見區。再次執行上述流程後，原生檔應為松灣5r、lagoon、estuary、pier 四件。

證據在 captures/v5 與 captures/v4 下的 390、320 子目錄。gesture/ 為最短路徑，gesture-id/ 為輸入路徑，內有 events.json、before-swipe.png、gesture-1.png、必要時 gesture-2.png、swipe.svg、undo-gesture.svg。visible/ 留有欄位遮擋的量測和畫面。swipe/ 是原先嘗試滑回欄位時發現異動的首輪紀錄，其 recovered.svg 名稱來自當時的測具，內容仍含誤觸。實際救回的檔案為 gesture-id/undo-gesture.svg。

## 主流程驗收

三尺寸均實際操作。v5 的 42 條記錄無瀏覽器錯誤，528 個單選觀察點的物件 ID、class 均與欄位元件及內部輸入值一致。手機誤觸複製時，欄位跟著選取切到複本，這解釋了為何值都同步卻會改錯物件。

| 檢查 | 獨立觀察與下載結果 | 證據目錄 |
|---|---|---|
| Open、Undo、Redo、切物件、Tab | 點 lagoon，Tab 循環選到 teak。桌面首個焦點為色票按鈕，繼續自然 Tab 到 ID。兩手機直接到 ID。未輸入保存四件不變。v4 錯顯 lagoon，End q 將矩形改成 lagoonq。v5 為 teakq，Undo 回 teak，Redo 回 teakq。 | noEdit、edit |
| Shift+Tab、焦點中切物件 | Shift+Tab 均循環至 estuary。桌面再 Tab 循環回 lagoon 後到 ID，輸入得 lagoonz。手機從 Redo 進 ID 得 estuaryz。ID 聚焦期間直接點路徑再續打得 estuaryv。 | reverse、switch |
| 連續替換與重開 | teakq 全選後逐鍵輸入 Elm，Tab 離開，Save 後 Undo 得 El，Redo 得 Elm。全新環境重開，續打 r 得 Elmr，復原、重做均正確。 | flow |
| 繁中 ID 和 class | 一次替換為松灣5 和海濱 雲朵。依序 Undo 可還原 warm 和 teak，Redo 可重做。全新環境續打 class 字尾 d 再 Undo、Redo，無關三件與原圖保持一致。 | attrs |
| 鍵盤歷史與方向鍵 | 自然 Tab 到 Undo 按 Enter、到 Redo 按 Space，歷史鈕保有焦點。點圓形焦點回 BODY，方向鍵右移。再用 Space 復原、Enter 重做。圓心 x 由 146 到 147，復原 146，重做 147。 | history |
| 新文字、組字、既有文字 | 立即輸入 N8，繁中組字得 N8沙洲。既有字 End 後左移兩次，組字得 Harb晴灣or，保存重開後續打得 Harb晴灣ori。新文字仍為 N8沙洲。 | text |
| 多選配色 | Multi-select 選矩形及圓形，套用 #3F3F3F，Undo 還原原色，Redo 重現配色。歷史動作清除選取後點路徑，只將 class 改為 deltav。保存重開後兩件填色透明度維持 0.65、0.8。獨立渲染內部像素為 (63,63,63,166)、(63,63,63,204)。 | color |

## 上游文字復原與輸出差異

既有文字用文字工具點入，End、左移一格、輸入 k，Harbor 成為 Harbokr。切回選取並等待 1.2 秒，下一個 Undo 是 Change Source。畫布上的四個物件全部消失，原生 Save 仍下載四件且文字是 Harbokr。Redo 讓畫布恢復修改後文字。再用文字工具 End、左移一格、Backspace，保存和重新開啟均還原 Harbor。v4、v5 三尺寸相同。

完整上游的文字工具單點會新建 k 並蓋住舊字，初次回復步驟被遮擋而中斷。三次中斷的原始紀錄留在 undo-run.log 和 captures/upstream/*/text-undo/。改用桌面選取工具雙擊舊字，三個版本都能進入同一編輯狀態，均重現修改未建立獨立歷史及保存差異，見各版 1440/double/。只做 Open、Undo、Save，三版三尺寸也都出現畫布空白而下載保留四件，見 openUndo/。上游對照有 22 筆瀏覽器紀錄，完整內容見 events.json。此項列為上游既有問題。

## 方法與重播

先寫 preliminary.md，再查閱 correction.json、selection-event-v5.patch 及 output/v5/native-readback.json。作者的三尺寸測試從舊值 sealk 改為 tagk，與獨立素材 lagoonq 改為 teakq 的結果一致。差異檔在循環選取後用當前選取陣列發出事件。獨立驗收也確認正向與反向循環仍可用。

用 ../../../private/svg/editor.cjs 啟動 Chromium，以 ../app/dist/editor、../reviewed-v4/site 及完整上游 arena/transfer-fifth/inputs/svg-palettes/app/dist/editor 各自為 HTTP 根。手機以觸控環境、瀏覽器觸控與鍵盤事件執行，組字使用 Chromium IME 事件。頁面讀取焦點、選取、幾何及歷史，沒有寫入應用狀態。所有下載由原生 Save 取得，用 Python ElementTree 與 librsvg 獨立解析和渲染。xml.json 共含 168 份原生下載和 1 份自製輸入，其中 v5 正式記錄 107 份、v4 45 份、上游 14 份、試行 2 份。

在本目錄執行 `bash replay.sh gesture` 即重播最短及含 ID 的兩條手勢。執行 `bash replay.sh all` 另跑主流程、可見性、初次滑動、文字及上游對照。重播另建目錄。原始探索程式 see.cjs、inspect.cjs、exercise.cjs、text-probe.cjs、text-delay.cjs、relabel.cjs 及其保留紀錄供查閱。最初連點未進入文字編輯，隨後以文字工具點入或桌面雙擊重做。confirm.py 對本次記錄逐項核對並產生 result.json。

