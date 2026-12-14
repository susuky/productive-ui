# SVG-Edit v19 獨立驗收　FAIL

唯一阻擋為**文字中段在 Undo／Redo 後跳到字尾**。使用者接著打的字寫錯位置，原生 SVG 保存了錯字序。桌面與兩種觸控尺寸都可重現。凍結版本為 2026-12-14T01:45:02.913985Z 的 reviewed-v19/site/index.html。採計 61 組操作紀錄，51 組通過，10 組因同一游標回歸失敗。完整執行結果見 results.json，首次判斷見 preliminary.md。

## 可直接重現

1. 開啟 repeat.svg。桌面雙擊 Soooa，手機以文字工具點選它。
2. 按 Home、Right、Right，接著輸入 o。原先位於第二個字元後，插入後應在第三個字元後。
3. Ctrl+Z、Ctrl+Y，直接打 2。按選取工具結束文字編輯，以 Save As 下載。
4. 獨立解析 simple 後，v19 得 Sooooa2，上游得 Soo2ooa。兩者在插入前後的游標相同，差異始於復原。

| 階段 | 正確位置與上游行為 | v19 三尺寸 | v19 畫布游標 x1 |
| --- | --- | --- | --- |
| 導覽 | [2,2] | [2,2] | 113.453125 |
| 插入 o | [3,3] | [3,3] | 124.578125 |
| Undo | [2,2] | [5,5] | 146.84375 |
| Redo | [3,3] | [6,6] | 157.96875 |
| 輸入 2 | [4,4] | [7,7] | 169.078125 |

桌面原上游採同樣雙擊、相同輸入與同一份檔案。traces/up-repeat-1440.json、traces/v19-repeat-1440.json、traces/v19-repeat-390.json、traces/v19-repeat-320.json 記錄 selectionStart、selectionEnd、原文、每字終點與 text_cursor 線的位置，同名前綴 PNG 是實際畫面。native 內的 repeated.svg 檔尾為下載結果，render 內的對應 PNG 為獨立渲染。 

| 另一次操作 | 預期 | v19 原生檔 |
| --- | --- | --- |
| Soda 的 S 後組字「如」，Ctrl+Z，2 | S2oda | Soda2 |
| 同位置組字，復原再重做，2 | S如2oda | S如oda2 |
| 同位置輸入 w，復原再重做，2 | Sw2oda | Swoda2 |
| IceTea 的 I 後輸入 w，復原再重做，2 | Iw2ceTea | IwceTea2 |

上述三尺寸的單步對照見 traces/attempt8-caret-*，Meta 路徑見 traces/attempt7-meta-*。桌面雙擊同操作見 traces/up-middle-1440.json 與 traces/v19-middle-1440.json。上游組字時 Ctrl+Z 可能停在 ㄖㄨ，Ctrl+Y 仍回原字後。純拉丁字母與重複字元皆排除組字差異的影響。字尾的 Undo／Redo 與立即續打通過。

## 初判後的來源說明

固定來源 src/editor/EditorStartup.js 第 308 至 323 行在文字輸入欄攔截快捷鍵，執行文件歷史，再將文字回寫到 textInput.value 並重新啟動編輯。packages/svgcanvas/core/text-actions.js 第 380 至 382 行呼叫無座標的 toEditMode，第 471 至 472 行執行無參數的 setCursor，第 87 至 105 行取當下 selectionEnd。改寫欄位內容已使 selectionEnd 落到字尾。這與實測的 DOM 選取和 SVG 游標吻合。

重驗時應讓每個文字歷史項目保存修改前後的選取範圍，復原時取修改前資料、重做時取修改後資料，再更新畫布游標。例如 Soooa 內連續的 o 會讓相同字串對應多個可能的插入位置，實際選取資訊能區分它們。此輪固定版本維持原狀。

## 其餘契約與證據

| 領域 | 實際結果與對應 traces 檔名前綴 |
| --- | --- |
| 新增、儲存與移轉色盤 | attempt4-palette。Sage 427 建立後套色，改名 Cypress 41、移動物件、改色、換序、移除、刪除、匯入、再次匯入，十步逐一反向與正向還原。無修改儲存未增歷史。同名匯入產生 Cypress 41 (2)。同環境新分頁保留，新環境匯入實際 JSON 後得到 #C57B4F、#3A8AA9，套色另存與續編成功。 |
| 真實可見填色 | attempt4-pick。文字單選、Multi-select 及 Shift 配合滑鼠或觸控。點 wing 加入 bird、點 eye 退出，點 letter 加入 logo、點 end 退出。單一路徑可加入退出。排除後保留群組與原文字異色。全選後各 tspan、兩個群組子物件、矩形和路徑都是 #3A8AA9。描邊仍為 #332211 及 #23aa72，Undo 還原繼承色與明確異色。獨立 Rsvg 畫面中文字範圍有 16 個純目標色像素，各尺寸一致。 |
| 文字與組字 | attempt1-text、attempt11-newCJK、attempt3-multiword。原生 Chromium 組字預覽、取消、連續提交，既有及新文字字尾快速輸入、方向鍵、撤銷後續寫、重新進文字重做後續寫、工具列及 Ctrl／Meta 歷史均逐項生效。純中文新文字梅花復原成梅，重做打 3 得梅花3，新環境續打 L 得梅花3L。 |
| 多行與定位 | attempt5-motion、attempt11-explicit、attempt3-multiword。逐字 x 清單保持 92、114、136、158；方向鍵及拖曳後平移量為 18、12，調整 y 後保留 150.75、155.75、160.75、165.75。兩行絕對座標改至 131.35、154.35，dy 版本維持 23。純導覽保留子節點與歷史，實際改字會合併 tspan，上游同樣會合併，v19 可一步復原原結構與各色。 |
| 屬性、群組與圖層 | attempt5-focus、attempt9-draw。重複 ID kite 被拒，合法 ID tart2、class pumpkin 與位置值寫入。Tab 或 Enter 後選別物件、方向鍵移動及再次填值順利。36.5° 旋轉可復原重做，無無效屬性或瀏覽器錯誤。新矩形和線建立成功，群組、移動、解除群組與重新開啟後建立 Sprig 層、再畫線和矩形皆可操作。 |
| 工具列 | attempt5-toolbar。390 與 320 在 Undo 起滑後工具列捲動 76、83 CSS px，畫布及歷史不動。Tab 到 Undo、Enter 與 Space 兩次復原，Tab 到 Redo、Space 與 Enter 兩次重做，焦點留在按鈕；Escape 後重新選取與鍵移正常。滑鼠和觸控使用還原與重做後也可直接操作畫布。 |
| 文件與檔名 | attempt7-docs。空白為 untitled.svg、640×480、Layer 1，A 為 study.svg、212×192、Paper，B 為 guest.svg、173×111、Second。A 更改位置後取消選檔保留歷史。A→B、Undo、Redo 與空白→A 的畫布、名稱、尺寸、圖層、Save 與 Save As 皆一致，獨立重開 A、B 後繼續編輯另存。 |
| 單位及步進 | attempt3-units、attempt3-radius、attempt3-prefer，桌面 radius 與 prefer 採 attempt7。逐字、整段插入、實際 Ctrl+C 與 Ctrl+V、Enter、Tab、改選他物件、鍵盤上下及按鈕、Escape、一步 Undo／Redo 和對應下載重開。px、mm、cm、in、pt、pc、百分比及毫米偏好均吻合。例如圓角 6.22% 得 13.1864 px，2.405 mm 得 9.08976378 px。 |
| 上下限 | attempt10-limits、attempt11-bound。旋轉 178.63、−176.74 向外步進保留合法草稿，圓角 .088mm 向下與 999.56px 向上同樣提交。原寬高步進下限為 1，1.777 向下保留草稿，直接小於 1 與 0 的尺寸可用，負尺寸被拒。x 負數可連續步進。原上游把 2.624mm 圓角記成 2，.427 寬度向下得到 68；v19 分別得到 9.91748… 及 .427，詳見 original-baseline 與 attempt9-baseline。 |

## 方法、檔案與重播

- 使用獨立 Chromium、en-US、DPR 1，CSS viewport 為 1440×900、390×640、320×480，手機 maxTouchPoints 為 1。Web UI 使用 click、tap、鍵盤、原生剪貼簿快捷鍵、檔案選擇器和下載。觸控拖移透過 Chromium 開始、九次移動、結束，組字使用 Input.imeSetComposition 與 Input.insertText。DOM、目前選取及歷史觀察只讀。
- study.svg 提供矩形、群組、路徑、三段有繼承與明確填色的文字、dy 雙行文字、逐字 x/y 與一般文字。guest.svg 作切檔，lines.svg 是明確 y 版本，repeat.svg 是重複字母版本。
- 96 px 等於 1 in，1 pt 等於 4/3 px，1 pc 等於 16 px。百分比依 x、width、rx 用視口寬 212，y、height 用高 192。活值誤差小於 0.00001 px，原生檔預設取兩位小數，以 0.005001 px 為含浮點餘差的上限。歷史步數、字序、選取與色值逐項比較。
- 正式採計 168 份 SVG 與 3 份 JSON。連同首輪及原上游，首次 readback.json 共 205 份 SVG 全部經 ElementTree、Rsvg 96 DPI 與 Cairo 讀取，沒有重複 ID。first-attempts.md 列出所有換測法的原因，原始失敗、嘗試與診斷證據均保留。
- 在本目錄執行 `./replay.sh quick` 重現重複字與中段文字的上游對照。執行 `./replay.sh` 重跑完整契約。重播檔使用 replay 與 upReplay 前綴，清單分別寫入 quick-results.json 或 full-results.json。重播發現此錯位時結束碼為 1。原始 results.json 與初判固定保留。

