# SVG-Edit v11 獨立驗收

**退回修正。三個尺寸都重現兩個影響結果的錯誤。** 文字復原後，快捷鍵重做會把整份剛開啟的文件撤掉。色票多選時，使用者再次點擊的群組仍留在選取內，導致兩個子物件一起被改色。

本次測試只操作 reviewed-v11/site。preliminary.md 已在閱讀固定版實作前寫入。本報告的原因判讀來自初判完成後的 reviewed-v11/source。全程僅寫入 independent-v11，未變更產品或任何舊測試產物。

## 1　一次重做撤掉開檔

1. 新瀏覽環境 Open data/Quill.svg。文件為 Garden 圖層、240×160。點文字工具，再點 Lark，按 End。
2. 透過 Chromium 原生組字事件提交「坡」。文字為 Lark坡，焦點在文字欄，Undo/Redo 為 2/0。
3. Ctrl+Z 撤銷這一個字，文字回到 Lark，焦點回到 body，Undo/Redo 為 1/1。
4. 直接按 Ctrl+Shift+Z，畫布退到 640×480 空白、Layer 1、0/2。Save As 的建議檔名為 untitled.svg。XML 只剩空圖層。第一次連續兩個字的測試也顯示同一錯向，輸入「海風」後重做會再撤回「海」。

| 操作順序 | 在三個尺寸觀察到的結果 | 原生下載範例 |
| --- | --- | --- |
| Ctrl+Z → Ctrl+Shift+Z | 空白文件，0/2 | native/r1-shift-1440-result.svg |
| Ctrl+Z → Ctrl+Y | Lark雪，2/0 | native/r1-ctrlY-320-redo.svg |
| Meta+Z → Meta+Shift+Z | 停在 Lark，1/1 | native/r1-mac-390-result.svg |
| Meta+Z → Meta+Y | 停在 Lark，1/1 | native/r1-macY-320-result.svg |
| Ctrl+Z → 再點入文字 → Ctrl+Shift+Z | Lark坡，2/0 | native/r1-again-320-result.svg |
| Meta+Z → 再點入文字 → Meta+Y | Lark坡，2/0 | native/r1-againM-390-result.svg |
| Meta+Z → 再點入文字 → Meta+Shift+Z | Lark雪，2/0 | native/r1-insideMetaShift-1440-redo.svg |
| 工具列 Undo → Redo | Lark坡，2/0 | native/r1-board-1440-result.svg |

Meta 案例由 Linux Chromium 送出 Meta 修飾鍵。實際焦點、文字、歷史與建議檔名在 results.json 的 signals 與 checks/r1-shift-1440.json。第一次連續組字結果保留在 checks/r1-ctrl-1440.json、checks/r1-meta-1440.json。這兩次串接測試中，後續工具列檢查繼承已錯向的歷史，單獨工具列操作已另測通過。

固定版來源中，src/editor/EditorStartup.js 第 308–316 行在文字欄有處理 Ctrl/Meta 和 Shift。src/editor/panels/TopPanel.js 第 517–525 行撤銷後清除文字編輯。焦點退回 body，src/editor/components/seButton.js 第 230–238 行比對快捷鍵忽略 Shift，src/editor/panels/TopPanel.html 第 12–13 行只列出 ctrl+Z 與 ctrl+Y。於是 Ctrl+Shift+Z 落入相同的 Undo，Meta 組合則沒有匹配到這兩個控制。修正後應讓三組重做鍵在退出以及重新進入文字欄時都重做一次，並保留原檔名與畫布。

## 2　多選重點群組，仍會改到群組子物件

在 Quill.svg 開啟 Palettes 的 Multi-select，點 brick，點 twins 左側子矩形 flag，再點同一個 flag。第二次點之前的實際命中為 flag，父層為 twins。三尺寸的 CSS 座標分別為 (788, 377.5)、(263, 201.5) 和 (228, 121)。普通圓形 button 重點可移除，重點群組子物件後卻仍顯示兩個選取，選取清單為 brick 和 twins。按黑色色票再另存。

| 物件 | 事前顏色 | 想排除群組後應得 | 實際下載重繪 |
| --- | --- | --- | --- |
| brick | #116855 | #000000 | #000000 |
| button | #90AABB | #90AABB | #90AABB |
| flag | #7DC19E | #7DC19E | #000000 |
| dart | #384947 | #384947 | #000000 |

圖層內的原始子物件、真實點擊與渲染結果分別見 data/Quill.svg、checks/r1-groupColor-320.json、screens/r1-groupColor-320-before.png、screens/r1-groupColor-320-after.png、native/r1-groupColor-320-unexpected.svg、renders/r1-groupColor-320-unexpected.png。三尺寸結果一致。套色後一次 Undo 可以回復全部原色。checks/r1-toggle-390.json 有一般圖形與群組的對照，checks/r1-drawing-390.json 保留第一次意外含有三個選取的記錄。

src/editor/panels/PaletteLibrary.js 第 140–142 行開啟 additiveSelection。packages/svgcanvas/core/event.js 第 1104、1152–1163 行依 getMouseTarget 取到可選整組，packages/svgcanvas/core/selection.js 第 230–238 行會往上尋至目前層或群組。然而 event.js 第 745–751 行在滑鼠放開時將原始 evt.target 交給 removeFromSelection。這裡指定 flag，而已加入清單的物件是 twins。修正後加入與移除應使用同一個實際可選物件，重點後清單僅剩 brick 再套色，flag、dart 應保有原色。

## 3　其他觀察

- **重複 ID**　逐鍵把 redleaf 改成已存在的 button，再按 Tab，實際保存成最後一個可用前綴 butto。XML 中沒有重複 ID。原始下載 native/r1-focus-320-dupe.svg。src/editor/components/seInput.js 第 182–192 行在每次 input 和 change 都發布 change，TopPanel.js 第 1086–1110 行接到屬性更新。
- **鍵入多位數**　父層文字的 x 從「17 38 58 84」逐鍵輸入 36，再 Enter 變成「36 57 77 103」。第一次 Undo 退到「3 24 44 70」，第二次才回原始值，重做兩次可完整還原。單次插入一個完整數值，一次 Undo 即可還原。見 native/r1-numeric-1440-undo1.svg 與 checks/r1-numeric-1440.json。
- **多行真編輯**　純導航會保留 tspan 和歷史。真正輸入 J 後，兩行 tspan 會攤平成文字，例如 CedarLeafJ，局部色彩與 dy 隨之消失。Undo 可完整回到原排版。見 native/r1-relativeNav-320-modified.svg 和 native/r1-relativeNav-320-restored.svg。
- **手機文字入口**　兩次 tap 保持選取。使用左側文字工具點字就能進入文字模式。桌面使用 dblclick 或文字工具都可進入。見 checks/explore.log。

## 4　已通過的原始能力與回歸

| 範圍 | 三種視窗的觀察 | 代表紀錄或原生檔案 |
| --- | --- | --- |
| 色票 | 新增 Ocean Rose、改名 Garnet Pier、新增刪除與換序、保存後同機新頁可見、刪除整盤、JSON 匯出與全新環境匯入 | checks/r1-palette-320.json、native/r1-palette-320-swatches.json |
| 一般雙選 | 矩形與圓形一次變 #CD390B，原筆畫及其他物件不變。一次 Undo 兩者一起還原，一次 Redo 重套，重開後新環境單獨把圓改為 #707F30 | native/r1-palette-390-fill.svg、native/r1-palette-390-imported.svg |
| 原有繪製 | 實際拖曳矩形與直線、群組移動、新建與拆開群組、圖層新增與改名、新層畫線、另存重開 | native/r1-drawing-320-shapes.svg、native/r1-simple-390-pair.svg、native/r1-simple-390-separate.svg、native/r1-layers-1440-layers.svg |
| 屬性與焦點 | 逐鍵改 ID、class、x、y、寬、高、旋轉 17°，分別以 Tab、Enter 後換選圓形並向右移。再次進入文字可鍵入。滑鼠和觸控 Undo/Redo、實際 Tab 到 Undo 按 Enter、再 Tab 到 Redo 按 Space，均可回畫布繼續移動。兩種手機滑過可用 Undo 或可用 Redo 不會執行動作 | checks/r1-focus-390.json、checks/r1-keytools-320.json、checks/r1-toggle-320.json |
| 既有與新增文字 | 立即快速連打、游標插入、首尾編輯、刪字、注音取消、連續提交、重開續編成功。例為 FLarkspu70! 及 xZea3l島 | native/r1-typing-320-continued.svg、checks/r1-ctrl-390.json |
| 位置 | 逐字 x/y 清單、兩行絕對座標 tspan、相對 dy tspan，各測方向鍵、拖曳、單次位置欄輸入、逐次還原重做、另存重開續移。位置以根 SVG 座標系的每一個字形量測。矩陣位移 11,11，重開左移為 10,11。清單為 x「31 52 72 98」、y「77 79 81 78」 | checks/r2-explicit-390.json、native/r2-explicit-390-translated.svg、native/r2-explicit-390-further.svg、checks/r3-relative-1440.json |
| 舊檔相容 | 六份指定 v10 原生下載與新版三種排版重開後，Home、End、四方向鍵、實際存檔均未改字或新增歷史。四種多行另測真編輯、Undo 復原 tspan、Redo | native/r1-oldTide-1440-plain.svg、native/r1-oldBell-320-plain.svg、native/r1-newVerse-390-plain.svg、native/r1-newRelative-320-plain.svg、native/r1-plainList-390-plain.svg |
| 文件歷史 | 空白→A、改 A→B、回退及重做、New→B。A 下載名 Quill.svg、240×160、Garden、矩形 x=17。B 下載名 Air.svg、168×127、Air Blue 和 Flying 兩層。空白下載名 untitled.svg。實際走 Save 和 Save As。重開 B 修改橢圓 cy 至 59 | checks/r3-cycle-1440.json、checks/r3-blank-390.json、native/r3-cycle-320-backA.svg、native/r3-cycle-320-forthBsave.svg、native/r3-cycle-320-editB.svg |
| 取消開檔 | CDP 取消檔案對話框產生可信 cancel、空檔案清單。另測空 input/change。原修改 y=16 和歷史保留，可存檔且可再開 B，沒有頁面例外 | checks/r3-cancel-390.json、checks/r3-emptyChoice-390.json、native/r3-cancel-390-afterCancel.svg |

## 5　證據與測量方式

- Playwright 以共用 helper 的靜態路由向 Chromium 供應 reviewed-v11/site，在 1440×900 使用滑鼠，在 390×640 和 320×480 使用有觸控的手機環境。真實桌面鍵盤事件、觸控 tap、CDP Input.dispatchTouchEvent、Input.imeSetComposition 與 Input.insertText。快速鍵入沒有加固定等待。欄位以鍵盤逐字鍵入或單筆插入。讀取焦點、選取、歷史、文字、字形與 CSS 填色，不改內部狀態。
- 使用 data/Quill.svg、data/Air.svg、data/Group.svg 三份自製資料和指定的六份舊版 fixture。下載經原生選單或色票匯出觸發，保留下載原始位元資料。native/ 的名稱加入輪次、案例與寬度方便並存，瀏覽器的原始建議名稱在 results.json 的 cases/downloads。
- 共保存 134 份操作記錄，含探索、第一次失敗與補測。226 份原生下載包含 223 SVG 和 3 JSON。/usr/bin/python3 readback.py 透過 ElementTree 解析、Rsvg 與 Cairo 重繪至 renders/，從矩形、圓與群組兩子物件內部取樣。所有 SVG 均可解析及重繪，無重複 ID。147 個獨立下載內容斷言通過 135 個。12 個失敗為三尺寸各四條，分別是前述三種失敗重做路徑和群組選取後顏色。這組數字只計下載斷言。逐操作結果保存在 results.json、checks/，逐檔回讀在 readback.json。
- 第一次探索、命令環境、驅動誤用、逾時和修正詳見 driver.log。r1-layout 的局部字形座標漏計 transform，r2 以實際矩陣修正。重開後主選單遮罩尚在退場而吞掉座標點擊，checks/r2-relative-1440.json 有實際 elementFromPoint 命中。r3 改等中央遮罩退場，所有文件測試及該位移重測通過。原始檔全部留下。
