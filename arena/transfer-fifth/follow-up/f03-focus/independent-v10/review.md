# SVG-Edit v10 獨立實測

**判定為 FAIL。** 三個畫面尺寸均有四條可重現的資料或復原問題。關鍵是逐字指定座標的文字移動後按 Undo 竟直接退回空白文件，以及已儲存的多行文字在純游標操作後被壓成單行。命名色票、多選套色與一次復原通過。

## 失敗與重現

每列都在桌面 1440×900 與觸控 390×640、320×480 重現。以下以資料夾尾碼 320 示範。各案例保留操作前後 PNG、trace.jsonl、原生下載及 case.json。results.json 另收兩種移動的完整錯誤堆疊、文件歷史、End 前後原始值及注音提交後的鍵盤歷史。

| 步驟 | 實際結果 | 證據 |
| --- | --- | --- |
| 開 Cove.svg，選 PIER，按 ArrowRight 或拖曳 11、7，再按原生 Undo | 移動成功，執行期間拋出 t.substr is not a function，Undo 筆數維持 1，下一筆仍為 Change Source。Undo 回到 untitled.svg、640×480、Layer 1。Redo 回來是移動後版本。普通分行與相對 dy 的移動可正常復原 | confirm-listNudge-320、confirm-listDrag-320 的 move.png、actual-undo.png、redone.svg。對照 confirm-spanNudge-320、confirm-dyNudge-320 |
| 選同物件，在屬性欄將 X、Y 各一次輸入 32、153，存檔重開 | 原 x 為 13、36、55、82，y 為 142、144、140、143。平移後應為 32、55、74、101 與 153、155、151、154。下載只剩單一 x=32、y=153，字距與高低差消失。一次插入一欄共需兩次 Undo 可復原，逐字輸入共需四次。相同清單改放 tspan 則正確 | measured-input-320/moved.svg、layout3-dock-320/translated.svg、after-nested-320/child.svg |
| 改 Low/Tide 或 Ship/Bell 的位置，Save As，新環境開啟下載，選文字工具點第一行，按 End 並改用選取工具，全程不輸入文字 | 兩個 tspan 被換成單行。獨立渲染相較操作前各差 524、684 像素。在重開的稿件移游標再打一字需兩次 Undo 才還原原始換行，此時與變更前渲染差 0。直接在緊湊原稿改一字後第一次 Undo 可復原兩行 | layout2-tide-320/translated.svg、values-tide-320/no-change.svg、values-bell-320/no-change.svg、again-tide-320/restored.svg、again-bell-320/restored.svg |
| 文字工具編輯 Bay 7 或新建 Buoy，移到結尾，依次組 ㄓ、ㄓㄡ，提交舟。保持編輯焦點，按 Ctrl+Z、Ctrl+Y、Ctrl+Z，退出文字後另存 | Ctrl+Z 回到未提交的 ㄓㄡ，Ctrl+Y 回到舟。下載留下 Bay 7ㄓㄡ 或 Buoyㄓㄡ。使用工具列 Undo，或先回到選取工具再按 Ctrl+Z，會回到組字前原文 | confirm-imeOpen-320、confirm-imeNew-320 內 after-keyboard-undo.svg。對照 ty-existing-320、ty-create-320、after2-quickIMEUndo-320 |

### 純導覽造成的原始差異

| 聚焦時 | input.value 長度 | SVG textContent 長度 | getNumberOfChars() | 第一個錯誤索引 | End 前後 tspan 數 |
| --- | ---: | ---: | ---: | ---: | ---: |
| Low/Tide | 15 | 18 | 8 | 8 | 2 → 0 |
| Ship/Bell | 16 | 19 | 9 | 9 | 2 → 0 |

聚焦時 SVG 含三個換行，單行輸入框移除了換行，瀏覽器在 SVG 排版時又合併空白。按 End 後第一段的 textContent 長度變 15、第二段為 16。values-tide-320/values.json、values-bell-320/values.json 有完整字串、XML、逐步堆疊。每次導覽第一次錯誤發生在進入編輯模式，Editor.js 40678 行第 21 欄。第二次出現在按鍵後回寫。

### 來源對照

- packages/svgcanvas/core/recalculate.js 第 427 行先把多值清單作單值轉換，units.js 第 219–222 行產生 NaN。recalculate.js 第 441 行再次呼叫 convertToNum，units.js 第 205 行對此數值呼叫 substr 拋錯。執行檔為 Editor.js 41213 行呼叫 37211 行。位置轉換已寫入，歷史尚未建立。
- packages/svgcanvas/core/undo.js 第 188–225 行只取首項計算位移，第 209 行會覆寫整個父節點屬性，第 219–224 行的逐項平移僅涵蓋子層 tspan。補測 Jetty.svg 將清單放至 tspan，三尺寸的位置、復原、重做、重開與方向鍵均正確。
- packages/svgcanvas/core/svg-exec.js 第 340–353、374–378 行在元素間加入縮排與換行。text-actions.js 第 560–583 行依 textContent.length 讀取畫面字元位置。src/editor/EditorStartup.js 第 299–301 行處理 keyup、input，連游標鍵也呼叫 elem-get-set.js 第 987–990 行。undo.js 第 195 行寫入純文字時移除子節點。history.js 保存原節點，所以第二次復原可還原原始結構。
- src/editor/EditorStartup.js 第 277–302 行將 composition 暫存預覽與編輯器歷史分開。文字框持有焦點時，原生 Ctrl+Z 讓暫存注音再成為 input 值，後續回寫並新增歷史。離開文字編輯模式後操作文件歷史的結果正確。
- 固定來源含 MIT 授權、AUTHORS、licenseInfo.json、packages/svgcanvas/core、完整 src/editor 與 12 個擴充目錄。檢視 reviewed-v10/version.json、v9-to-v10.patch 和來源，核對 independent-v9/review.md 及 output/v10/native/accepted-readback.json。檔案樹保有上游編輯器與授權，原生操作涵蓋下表功能。

## 通過與其他觀察

| 項目 | 結果與資料 |
| --- | --- |
| 色票與上色 | color-work-* 新建 Wharf 29，加三色、改名 Daybreak 29、修改、刪除單色及換序，同環境重新開啟仍在。兩個矩形套 #7134AD 一次復原回 #2188C4、#F8B025，再重做。JSON 原生匯出至新環境匯入，單選套 #F19438。畫面中心像素及獨立 SVG 渲染相符，見 pixels.json。draw2-remove-* 二次確認刪除色盤後回 Standard，工具列 Undo 回復文件，未恢復刪除的色盤 |
| 文字 | ty-existing-*、ty-create-*、ty-imeOnly-* 快速輸入、游標中插、連續注音、取消、工具列 Undo/Redo 及重開續編通過。after-immediate-* 點畫布後立刻鍵入 Drift，460 毫秒後 Undo 為 Drif，Redo 為 Drift。等待發生於輸入完成後 |
| 焦點與滑動 | focus-Tab-*、focus-Enter-* 分別由 ID、class、X、Y 經 Tab 或 Enter 改選、右移、再輸入 class。focus-tools-* 實際 Tab、Enter、Space 以及點擊或觸控 Undo/Redo 後回畫布移動。兩款手機在 Undo、Redo、Clone、Delete、Move to top 上橫滑不執行動作，後三者再點一次新增一筆命令並可復原。見 swiping-* |
| ID 與幾何 | 改為 mast、north，位置 19、21，58×32，旋轉 15 度，存檔重開仍可移動。focus-dupTab-*、focus-dupEnter-* 逐字把 drum 改為已存在的 bar 時，XML 中留下最後有效前綴 ba，不重複。draw2-draw-* 原生拖出矩形與線、框選群組、Undo/Redo、新增 Customs 圖層並繪製、匯出重開。native-group-* 解散既有群組後可復原重做 |
| 文件與下載 | doc3-files-1440、doc2-files-390、doc2-files-320。空白 640×480 → Cove.svg 208×192 Harbor，Undo/Redo。移動 bar 的 y 從 13 到 14，再開 Grove.svg 163×147 Market、Fruit，Undo 回改稿，Redo 回 Grove。各階段 Save、Save As 下載檔名與尺寸圖層吻合。原稿與對應下載渲染差 0。新環境載入下載後 box 可由 x=20 左移到 19。首次直接 Save 另見 after2-direct-*、last-directB-1440 |
| 取消與選單 | Playwright filechooser.setFiles([]) 模擬空選擇時畫布、歷史與檔名保留，console 出現 undefined.text。src/editor/extensions/ext-opensave/ext-opensave.js 第 184 行存取 blob.text()。桌面極快連續點主選單有時沒有展開，首輪 docs-files-1440 只收到 blank-save.svg，doc2-files-1440/first-error.png 留下第二次錯誤。觀察前次選單關閉並擷取畫面後，doc3-files-1440 完成所有下載 |

## 方法及首次失敗留存

只操作 ../reviewed-v10/site。透過 ../replay-support/editor.cjs 路由靜態檔及啟動 Chromium，實際 click、tap、鍵盤、原生 filechooser 和 download。手機視口使用行動觸控模擬，CDP Input.dispatchTouchEvent 拖曳，Input.imeSetComposition 與 Playwright keyboard.insertText 提交注音。讀取 DOM、焦點、XML、字形位置與歷史作觀察。使用新 BrowserContext 檢查移轉及重開。先保存 preliminary，才讀取來源、舊判定與作者結果，之後補跑 after*、swiping*、values*、last-directB。

- Quay.svg 普通 g 會被當成群組，Cove.svg、Grove.svg 以 class="layer" 測圖層。初次選取模式下手機連點未進入文字編輯，正式流程改用文字工具。首次側欄選擇器同時命中 host 和 shadow 內節點，工具群組選擇器改用 tool_group_elements。原探測及 native-draw-* 保留。
- layout、layout2 初次以 SVG 物件包圍盒定位 PIER，實際點到字外，layout3 改用 getScreenCTM。near-* 初次將局部字形位置當作畫面位置，measured-* 納入 transform 再驗，真正的 Undo 行為由 confirm-* 實按確認。measured-* 的零步 Undo 不計入通過。快速選單造成的失敗及部分下載也保留。
- /usr/bin/python3 以 ElementTree、gi/Rsvg 及 Cairo 單獨解析與渲染全部 168 個下載 SVG（含試跑）及 5 個輸入，173 份皆可解析、各份 ID 唯一。parsed.json、extra-xml.json 與 render/ 留原始結果。results.json 記錄逐案資料夾、原始堆疊及像素差。firsts、固定候選與上游未改動。
- 重放時在同層新目錄複製本審查的 .cjs 和輸入 SVG，保持 ../reviewed-v10/site、../replay-support/editor.cjs 的相對位置。node confirm.cjs 重現移動與注音，node measured.cjs 比較移動方式。node layout2.cjs 產生重開用的 translated.svg，再以 node values.cjs、node again.cjs 重現純導覽與恢復，node layout3.cjs 專測逐字定位。node type.cjs、node focus.cjs、node pal.cjs、node tools2.cjs、node swipe.cjs、node docs2.cjs、node docs3.cjs 覆蓋其餘原生流程。
