# SVG-Edit v29 獨立操作驗收

**通過。** 新色票完成建立、編輯、移轉、批次套色與文件歷史整合。三尺寸中斷後的單點移動與真正連續雙點編輯均正確。保留一項上游已有的選單時序問題，觸發時再點一次 SVG-Edit 可繼續儲存。

固定入口為 reviewed-v29/site/index.html，上游為 arena/transfer-fifth/inputs/svg-palettes/app/dist/editor/index.html。先操作、保存事件及 preliminary.json，之後查看 reviewed-v29/source。未改產品、原始研究資料或原上游。1440×900 是滑鼠與鍵盤，390×640、320×480 是行動裝置視窗及真實觸控事件。未改寫產品狀態，未強制點擊。

## 首次受阻及恢復

- input/1440-files.json 和 320-files.json 中，開檔立即另存及 Undo / Redo 成功。下一次點 SVG-Edit，選單還在展開時按 Escape，隨即點同一位置，Save 不可見。actions/*-menu0 至 menu2 三尺寸共 9 次重現，上游 actions/*-up-menu 共 3 次同樣重現。事件順序為 popupToggle、Escape、MenuButton，接下來再次點選單可下載。保留 blocked 截圖及 retry.svg。這是原有時序問題，未造成內容遺失。
- 選單項目首次可見時按 Escape 再立即重開，在 matched/*-timed.json 中三尺寸均已關閉、立即重開且可下載，上游 matched/*-before.json 結果相同。從 Escape 到下次 click 分別為 57、42、68 毫秒。桌面上游在初次開檔後，第一次按選單另需再點一次。finish/*-match 的早期腳本在選單動畫完成前檢查可見性，曾多點一次，不作判定。sePlainMenuButton.js 停用執行選單命令後的閃爍延遲。上述極快 Escape 發生在選單項目收到焦點前，與執行後閃爍的階段不同。
- 初始 numeric 的剪貼簿來源頁自動焦點偶爾晚於第一個字，beforeinput 已記錄貼入的缺字，早期版本也誤將步進 Shadow DOM 的宿主 ID 當成 class。values 以明確點入來源欄、Ctrl+C 到系統剪貼簿、Ctrl+V，以及實際按鈕重做。小尺寸草稿遇到原生 disabled 按鈕，Playwright 的高階 click 會停止，actions/*-boundary 使用普通指標點擊相同座標後立即檢查，合法草稿已進入文件。第一輪繪圖腳本誤判群組鈕 ID 並自動取消系統 prompt，已在 finish/*-draw 和 matched/*-layer 透過實際按鈕及原生對話框完成。secure、gtk 保存 Xvfb 的初次對話框焦點與視窗標題辨識問題，filesystem 和 filesystem-open 使用真正的 GTK 選檔及另存。

## 原生操作結果

| 實際操作 | 三尺寸觀察與證據 |
|---|---|
| Select 單點、雙點、中斷與拖曳 | finish/*-clicks 在普通文字、第二行 tspan、逐字座標各經鍵盤、Undo / Redo、色盤開關中斷，27 次回原位置單點後方向鍵都移動物件。9 次真正雙點後輸入 V 直接寫入對應文字。input/*-gesture-* 保留拖曳、長按、遠點、文字工具與另存後續編。 |
| 游標與組字 | input/*-letters、multi、new 與 actions/*-history 覆蓋重複字、中段增刪、反向選區、剪貼、Ctrl 與 Meta 操作、工具列、復原後分支。以 Chromium 原生 IME 提交雨、荷及冬、至，取消前後反向選區與字形位置相同，連續提交每次只復原一項。移動和色票命令在文字編輯中復原也保留選取。 |
| 多行檔與逐字位置 | docs/*-up-legacy.svg 由原上游真實下載，縮排空白保留。docs/*-legacy-*、input/*-tight-*、native-* 以實際字形位置選字、跨行拖選、雙點、三點、Home / End、方向鍵、插入、復原後重開。每次復原字形位置回到原值。逐字清單 ZINCS 經方向鍵與拖移保留相對間距，再改首 x 為 27.5、首 y 為 191，五個座標同步平移，矩陣和間距均保留。 |
| 色票與混合歷史 | paints/*-palette 的 Fogbank 新增、填色、移動、改名、改色、排序、移除色塊、刪除色票，連續 8 次 Undo 和 8 次 Redo 依序回復。無修改保存不增歷史。重名匯入為 Fogbank II (2)，新分頁可讀兩份。新 context 匯入真實 JSON，再以 Multi-select 與 Shift 加入及排除群組、命中子節點的文字、路徑、矩形。被排除物件未變，描邊、原有明確及繼承字色可一步還原，重做與重開一致。 |
| 屬性、數值和工具列 | values/*-ids 連續重進 ID 與 class 並全選取代，重複 ID 保留 boxIris，合法 StarLake90 及 dawn-eleven 進入 XML。values/*-units、round、base 逐字、整段及剪貼簿測 px、mm、cm、in、pt、pc、百分比，含圓角、負座標、小數、零、小於一像素、旋轉、min/max、離開欄位、Escape、按鈕及方向鍵。以 96 px/in、222×254 畫布及 mm 顯示單位核對。原生另存採兩位小數，0.425 px 另存為 0.42，原生檔重開幾何誤差在 0.0051 px 內。actions/*-focus 鍵盤 Tab 到 Undo，Enter 和 Space 連續操作保留焦點，Tab 到 Redo，Escape 退出。手機橫滑不改歷史。 |
| 真實檔案和圖層 | docs/*-files、filesystem/*-native、filesystem-open/*-native 共用安全來源回環 HTTP 與下載式入口兩種流程。Xvfb 獨立桌面用 xdotool 在實際 GTK 對話框 Open、Save As、Save、取消。新檔→Orchid→Lagoon 另存、矩形 x 從 20 到 21 寫回、Opal 另開及歷史切換，檔名與畫布一致。全新瀏覽器開 Lagoon 在第二行加入 sky，再另存 Return，立即復原重做正確。finish/*-draw 新畫矩形和直線、群組移動與解組，matched/*-layer 增加 Tidepool 圖層並下載。 |

## 獨立解析與實作對照

renders/summary.json 及 elements.json 收錄 407 份實際輸出，含上游對照及重試。XML 解析及 librsvg 渲染全數完成，無重複 ID 或負尺寸。三份 JSON 讀回 Fogbank II、#9615B2、#2B81CF。多選和 Shift 的六張獨立渲染均有 33,340 個不透明的 #9615B2 像素。audit.json 核對跨行復原、逐字位置、色票顯色和描邊、數值步進與歷史、資料重開及中斷手勢。

- packages/svgcanvas/core/touch.js 第 13–16、42–85 行在畫布外按下、鍵盤、移動或取消時清除上次點選記錄。真正連續點相同文字須落在 350 毫秒及 8 像素範圍內。文字編輯模式亦比較插入位置。
- src/editor/EditorStartup.js 第 280–360 行在 beforeinput 保存方向與選區，組字只在完成時入歷史，取消還原原節點。鍵盤命令用編輯器歷史，仍存在的文字恢復原位置。
- src/editor/panels/PaletteLibrary.js 第 294–373 行持久化色票、將變更加入同一份文件歷史、處理重名和原生下載。src/editor/components/seSpinInput.js 處理數值草稿和方向鍵。src/editor/extensions/ext-opensave/ext-opensave.js 第 179–204、228–290 行處理檔案名稱、檔案控制代碼、取消、下載及文字選區恢復。

## 重播

在倉庫根目錄執行 bash "$A/replay.sh" "$PWD" "$A/../reviewed-v29/site/index.html" "$A/new-run"，A 為本目錄。第三個參數指定全新輸出目錄。保留原始嘗試、故障截圖和原生檔。自啟瀏覽器、HTTP 及 Xvfb 均已停止。

要求的模型為 gpt-6.3-astra/max。actualTokens、costUSD 均為 null。
