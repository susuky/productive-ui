# SVG-Edit 焦點修正獨立複驗

**指定的指標操作已修好。鍵盤啟用 Undo 或 Redo 再點畫布仍會失去方向鍵操作，判定 FAIL。** 這一項可在首次成品重現。測試中未觀察到本輪修正新增的退步。

## 操作與結果

| 觀察 | 1440 × 900 | 390 × 640 | 320 × 480 | 對照與判據 |
| --- | --- | --- | --- | --- |
| 開圖、選 tag、右鍵移動、點 Undo、點 seal、右鍵移動、點 Undo 與 Redo 各一次 | PASS | PASS | PASS | tag 左緣 16 → 17 → 16。seal 左緣 117 → 118 → 117 → 118。每次只走一步，移動新圖形後舊 Redo 清空。 |
| 自然 Tab 到兩個歷史按鈕，以 Enter、Space 各啟用一次並保留按鈕焦點 | PASS | — | — | 第 9 個 Tab 到 Undo。Enter 復原、Tab 再 Space 重做、Shift+Tab 再 Space 復原、Tab 再 Enter 重做。tag 的 x 為 17 → 16 → 17 → 16 → 17。焦點和可見焦點狀態跟隨按鈕。首次成品相同，上游連續 65 個 Tab 未進兩鍵。 |
| 鍵盤啟用歷史按鈕後重新點圖，再按方向鍵 | **FAIL** | — | — | Enter 啟用 Undo 與 Redo 兩條路徑都重現。選取已改成 seal，焦點卻停留在 tool_undo 或 tool_redo。按右鍵仍為 x 117，歷史筆數也未變，Undo 路徑下載的 cx 仍為 150。首次成品相同。 |
| 原生文字工具與字內左右鍵 | PASS | PASS | PASS | 輸入 AB、左鍵、臺、右鍵、灣、End、Z，依序為 AB、A臺B、A臺B灣、A臺B灣Z。焦點是文字輸入框。鍵盤輸入英文，繁中以瀏覽器 insertText 輸入。 |
| 原生 Save As、全新瀏覽器情境再 Open、原文字與其他物件可續改存回 | PASS | PASS | PASS | 桌面在同一文字末尾追加 Q。兩手機重開後移動原文字與 seal，再存檔。XML 保留 A臺B灣Z、原文字的平移矩陣 (1 0 0 1 1 0) 和 seal 的 cx 151。 |
| 重開後雙擊或連點兩下，直接修改原文字內容 | PASS | **FAIL** | **FAIL** | 桌面重存為同一個 svg_1，內容 A臺B灣ZQ。兩手機連點只選取，Q 未寫入原文；改用文字工具點原文會新增 svg_2。首次成品兩手機相同，上游 390 亦未寫入，320 的屬性列會擋住觸點。 |
| 新增 Harbor 色盤、套色、各一步原生 Undo 與 Redo、存回 | PASS | PASS | PASS | tag 填色 #E87439 → #9648D2 → #E87439 → #9648D2。形狀、線色和線寬、tag 整體／填色／描邊透明度 0.8／0.55／0.9、seal 填色透明度 0.4 及另兩個物件不變。首次成品相同。 |

## 失敗定位

- 首次成品三尺寸以滑鼠或觸控點 Undo 後，焦點留在 tool_undo，seal 右移失敗。再點 Undo 退到開檔前。上游桌面操作正常，上游兩手機點一次 Undo 後歷史直接從 2/0 變成 0/2，開啟的圖一起消失。待審版三尺寸修好了這條路徑。
- 鍵盤轉畫布的最短重現為開 tags.svg、點 tag、ArrowRight、Tab 九次、Enter、點 seal、ArrowRight。預期 seal 的 cx 是 151，實際 150。按鈕取得焦點後，按鍵操作期間應繼續保留焦點；使用者明確點回畫布時才把方向鍵交回畫布。
- 手機雙點續寫屬既有問題。兩種手機在同一座標連續觸控也沒有進入字內編輯。桌面與手機重開、移動物件或續改文字的實際結果分列於表中。
- 色盤首輪測試腳本重複開啟選單而未進入色盤操作，已保留 palette-test-1440/run-error.txt。重試直接以一次原生開檔載入 translucent.svg。該檔只改動測試圖的透明度屬性。

## 證據

先記下 preliminary.md，再讀作者 correction.json，作者所報的指標操作和鍵盤焦點保留與本次觀察相符。另列鍵盤轉畫布、手機直接續寫兩條失敗路徑。test 表示待審版，first 表示首次成品，base 表示上游。每個目錄的 trace.json 保留操作前後焦點、選取物、幾何、樣式、文字、歷史和瀏覽器錯誤，並附實際畫面與下載。待審版未記錄瀏覽器錯誤。

- [桌面 Undo 之後的失敗畫面](key-undo-test-1440/arrow-right.png) · [下載的原檔](key-undo-test-1440/after-arrow.svg) · [操作順序與焦點](key-undo-test-1440/trace.json) · [Redo 路徑](tab-test-1440/trace.json)
- [觸控復原與重做](move-test-320/trace.json) · [首次成品對照](move-first-320/trace.json) · [上游對照](move-base-320/trace.json)
- [桌面再編輯](text-test-1440/second.svg) · [手機雙點首輪](text-test-390/second.svg) · [文字工具重試](touch-edit-test-390/retry.svg) · [手機重開移動後再存](touch-continue-test-320/continued.svg)
- [色盤測試圖](translucent.svg) · [套色與復原過程](palette-again-test-320/trace.json) · [套色後下載](palette-again-test-320/colored.svg)
- [獨立 XML 解析](read-svg.py) 使用 Python ElementTree 讀取 36 份原生下載，含待審版 14 份。詳見 [物件與屬性](xml-observations.json)。

測試採背景 Chromium、獨立情境、原生檔案選擇與下載。手機以 hasTouch 與 isMobile 觸控操作。由專案根目錄以 Node 執行本目錄下 move.cjs、tab.cjs、text.cjs、replay.cjs、touch-continue.cjs、palette-again.cjs 可重現，後兩個觸控重播使用文字首輪下載的 SVG。
