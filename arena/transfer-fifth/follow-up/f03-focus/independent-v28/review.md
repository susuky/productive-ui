# SVG-Edit v28 獨立驗收

**需修正手機的文字手勢。** 單點文字後已按過方向鍵或工具列，再單點同一字形會誤入文字編輯。兩種手機尺寸的 14 組中斷案例全數重現，桌面 7 組維持 Select。普通連續雙點、Text 選取、原生另存與調色盤歷史在本次資料上符合契約。

## 最短重現與恢復

在 390×640 或 320×480 開 Wren.svg，用 Select 觸碰第一行 moon 的第 4 個字，隨即觸碰左上 Select，再觸碰同一字。畫面出現文字游標。另一條路徑是點文字、按 →、點同一字、再按 →。第一次方向鍵移動圖形，第二次只移動文字游標，歷史停在 2。用工具列回到 Select，再從文字較遠的字形選取可繼續移動物件。直接從 Select 拖動字形也能移動。

- 320 的 stale-tool-320.events.json 在 1143、1219、1236 ms 分別記錄 plain、tool_select、plain 的可信 touchstart，1236 ms 多出產品合成的 dblclick。390 同一案例為 1075、1140、1223 ms。
- keybreak-plain-390.events.json 顯示 1090 ms 觸碰、1113 ms 方向鍵、1142 ms 再觸碰、1143 ms 合成 dblclick、1151 ms 的方向鍵改由 text 接收。同行也以明確 y 的第二行與相對 dy 的第二行核對。桌面 3 組在兩次按鍵後歷史皆從 2 到 3。
- 第三條路徑是點文字、→、工具列 Undo、Redo、點同字。在兩個手機上各測普通文字、tspan 和逐字座標 3 組。選取後拖曳因此變成文字選取，第一次發現保留在 chars-320.json 與 chars-320.events.json。stale-plain-320-one.png、stale-root-390-one.png、keybreak-off-320-retap.png 可直接查看。
- 初判保存後閱讀 reviewed-v28/source/packages/svgcanvas/core/touch.js 第 45–59、78–85 行。Select 會沿用 350 ms、8 CSS px 內相同文字節點的前次觸碰。監聽限於 svgroot，鍵盤清除記錄只設在 textedit 分支。建議外部觸碰及鍵盤動作清除前次 Select 觸碰，保留真正相鄰的雙點、Text 選字及拖選。

## 操作和證據

受測入口固定 reviewed-v28/site/index.html。上游對照由 arena/transfer-fifth/inputs/svg-palettes/app/dist/editor/index.html 實際開啟 Wren.svg 後原生另存，取得含縮排的 up-test-1440-native.svg。本版對照 first-寬度-instant.svg 由 Open 後直接 Save As 產生。所有素材與紀錄位於本目錄。未使用作者報告或舊審查紀錄。

Playwright Chromium，1440×900 滑鼠和鍵盤，390×640、320×480 均 isMobile、hasTouch、裝置倍率 1，頁面內記錄 innerWidth 和 innerHeight。用 tap、touchscreen、CDP 觸控拖曳、原生選檔、實際下載、鍵盤、原生組字與 Ctrl+C／V。每個獨立情境開新 context。lab.cjs 利用已提供的靜態檔 helper，從實際字形範圍換算點位，記錄畫面、DOM、文件歷史、事件與焦點。沒有呼叫產品寫入 API。*.events.json 欄位依序為毫秒、類型、isTrusted、外層目標、內層目標、按鍵／組字／次數、inputType、Ctrl、Shift、值、選取起點、終點、方向、x、y。紀錄中的合成 dblclick 由產品把觸控轉成滑鼠事件。

| 流程 | 三尺寸實測結果 |
|---|---|
| Select 直接雙點 | 3 份檔 × 5 個落點 × 3 尺寸，共 45 組。普通文字與兩組 tspan 的各行都進入正確插入點。快速 Qa、左移、橋與日兩次組字提交、Ctrl+Z、Y、Shift+Z、反向選取、取消注音組字、立即替換、原生下載和保存後續編全符位置與歷史。每輪各自的實際與預期字串在 preliminary.json。 |
| Text 單、雙、三點和拖曳 | 27 組。左右字形落點、中段選 noon 或 dune、三點全選、跨行正反拖曳、剪貼、Undo 還原方向與替換分支均符合。純 Home、End、左右鍵不增加歷史。text-native-off-320-drag.png 可見跨兩行反白。跨行剪下再貼上採文字剪貼簿，原字串回來時 tspan 分配會改變，連續復原兩步還原原行。 |
| 文字持續編輯 | continued、afterhistory、cut-fresh、restore 另測另存後新環境續編、Undo 後離開再進入 Redo 並直接打字、取消後提交、重複字元取代與工具列。復原其他圖形時選取 16–17 保持，文字框焦點仍在。新文字 Trip漁U 包含 IME 及鍵盤復原重做。鍵盤採 Linux Ctrl。 |
| 選取對照 | gestures 測單點、同列遠距、不同文字、610 ms 長按及拖曳，均維持原用途。move-clean 直接拖動 Drift 產生 (11,−16)，復原移除矩陣，重做還原。逐字 x 從 17 48 67 99 132 改為 21.36 52.36 71.36 103.36 136.36，y 清單保留。chars-fresh 重開後仍可移動。 |
| 色盤與圖形歷史 | palette 從 Harbor 3 新增三色，群組填色、改名 Brine & Berry、改色排序移除、重開不修改、移動文字、群組與多行文字套色、刪除、匯入。逐步 Undo 7 次及 Redo 7 次，三尺寸 42 個返回狀態的顏色、圖形屬性、位置與色盤均一致，未修改的存檔不增加一步。重名匯入為 Brine & Berry (2)。JSON 實檔見 palette-320-hand.json。 |
| 多選與可見顏色 | Multi-select 命中 hazel 時加入上層 colony，移除後只保留 rows。命中 tspan 可加減整段文字。pathclean 排除 cove 後原路徑保持 #804fab。新環境 import 從原生檔加載，Shift 加入路徑、群組與文字再排除群組，匯入實際 JSON 後 rows 及其兩個子節點與 cove 為 #C4595F，hazel 保留 #2D9C94，描邊及字形內容保留。單色 Undo 還原明確與繼承的不同原色。 |
| 數值／單位 | 每尺寸 42 個情境，逐字、整段插入、Ctrl+C／V，Enter、Tab、換圖形、按鍵與按鈕。按 96 px/in、25.4 mm/in、72 pt/in、16 px/pc、225×315 計算。3.25% 圓角得 7.3125，2.65mm 加一步得 11.015748，0.12mm 減一步受限仍存 0.453543，負座標 −6.9 下鍵到 −7.9。0 與小數尺寸可提交，負尺寸退回。mm 顯示下裸值 1.7 得 6.4252 px。42 組之值及歷史見 results.json，5 個下載節點按原生兩位小數精度核對。 |
| 焦點與原有工具 | ID 依次 dock-37、Harbor93，class 依次 wren、dusk R7，重新觸碰後 Ctrl+A 更換。重複 hazel 保留 Harbor93。換選 fern 可 → 移動。Tab 到 Undo，Enter 與 Space 連按，Tab 到 Redo 同樣連按，焦點停在按鈕，Escape 回畫布。手機滑動工具列未改歷史。實作畫線、矩形、旋轉、群組、加 Seashell 圖層並復原重做。 |
| 兩文件歷史 | Wren.svg 225×315／Ink Wren 與 Lime.svg 193×228／Ocean、Drum。空白與 A、編輯後 A 與 B 的 Open、Undo、Redo、保存及取消選檔保持名稱、尺寸、圖層和內容。ab-*.json 同時列出瀏覽器建議檔名，實檔保留在 ab-*.svg。 |

## 原生選檔、儲存與首輪中斷

native5.cjs 在獨立 Xvfb 與有視窗 Chromium 從 http://localhost 供應同一固定產品。檔案選擇器在該隔離顯示器內由 xdotool 輸入本目錄檔名，沒有替換瀏覽器 API。三種尺寸均實際開 Island.svg 立刻另存 Atlas.svg，Undo 回空白、Redo 回 Atlas.svg，fern 的 x 由 83 到 84，Save 寫回同一檔，Undo 回 83、Redo 回 84，取消後保持 84。secure5-寬度/native.json 保留視窗、檔案狀態及事件，open.png 和 save.png 是原生選檔器。saved-fresh 另開該檔直接雙點相對 dy 第二行續編。secure 至 secure4 保留原始選檔焦點、授權畫面、測試操作中斷及另存視窗標題未匹配的紀錄。最終依實際視窗標題操作。

**選單判斷已按實測修正。** folders、escapeas、escapesave 最初直接在點擊主按鈕後送 Escape，部分流程在第二次觸碰時關了選單而沒有下載。menuState.cjs 的 state-direct 顯示當下 opened=false 且 Save 還不可見，上游亦有同現象。state-item 與 state-escape 等到選項首次可見才按 Escape，再立即開啟和另存，6/6 通過。Open 後直接 Save 或 Save As 也通過。此處保留首次失敗與選單顯示時序，排除為本版新退步。state-upitem 桌面保留上游首次打開後未顯示的紀錄。

其他首次腳本中斷保留在 results.json 的 initialInterruptions。初次 draw 的落點碰到矩形縮放把手，改用 retestdrawing 的空白位置畫線與矩形；圖層使用瀏覽器原生 prompt，layerdialog 實際接受輸入，群組由 button 點原按鈕。multi 在 Undo 已清空後多排除一次使色票停用，multi2、pathclean 以實際選取集合重走。fields 輸入零寬後隨 Redo 清掉選取，該物件沒有可點擊寬度，剩餘情境由 otherfields 與 afterfields 重新開檔。320 首次剪貼 −3.25mm 有 paste 而無 input，三尺寸分開執行 space 皆取得正確原生剪貼與座標。首次數值紀錄未覆蓋。

## 文件核對與重現

/usr/bin/python3 render.py 用 ElementTree 及 Rsvg 各自解析與繪製共 301 份 SVG（含原始樣本、另存和中途副本），全部可讀、有實際像素且 ID 無重複。逐檔結果見 render.json，實際渲染見 rsvg/。例如 import-320-more.svg 有 2,209 個高不透明度 #C4595F 像素和 2,139 個 #2D9C94 像素。另檢視過編輯器、反白、誤觸、圖層、原生取消與獨立渲染畫面。

在獨立副本由 Node 執行 lab.cjs、probe2.cjs 取得本版與上游素材。主要腳本依序為 letters.cjs、swatches.cjs、fields.cjs、more.cjs、target.cjs、interruption.cjs、layers.cjs、panel.cjs、menuState.cjs 與 keybreak.cjs。原生選檔以 xvfb-run -a --server-args='-screen 0 1620x1100x24' node native5.cjs 產出，再執行 menuState.cjs 的重開段。measure.cjs 寫入初判，render.py 和 collect.cjs 統整核對。只需重現手機中斷時，在具備 Wren.svg 的獨立輸出目錄執行 W=320 node keybreak.cjs 與 W=320 node interruption.cjs 即可。
