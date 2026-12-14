# SVG-Edit 第 24 版獨立驗收

**結論為阻擋。桌面雙擊可見單字會改到其他字。** 以原上游下載的三行 SVG 操作，第二行雙擊 Moss，文字欄反白「ss G」，鍵入 Fern 後實際下載為「MoFernlow」。手機雙觸未觸發雙擊選字，獨立列為手勢限制。手機拖曳可精確選取。

受驗凍結時間為 2026-12-14T03:58:25.956960+00:00。受驗入口為 ../reviewed-v24/site/index.html。初判先存於 preliminary.md，之後查閱固定版來源。採 Chromium、1440×900 滑鼠和鍵盤、390×640 與 320×480 真實 CSS 視窗加觸控事件。所有圖形、文字與歷史均從畫面操作。授權 helper 只負責靜態檔、開檔與下載等瀏覽器操作，未注入產品狀態、未強制點擊。每個測試關閉自建瀏覽器。靜態檔走 Playwright 路由，未啟動 HTTP 伺服器。

## 直接重現與對照

1. 從原上游 arena/transfer-fifth/inputs/svg-palettes/app/dist/editor/index.html 開啟 Pine-海灣.svg，點 Save。上游建議檔名 untitled.svg，實際保存為 upstream-round.svg。檔中三行為 Rose Quiet、Moss Glow、Tree Fox，x 分別 16、25、13，第二行 dy 為 1.42em，第三行 dy 為 25。來源內含換行及縮排。direct.svg 為本版同圖原生下載。
2. 本版開啟 upstream-round.svg，選左側文字工具，在第三行第二字進入編輯。相隔 540 毫秒以分離手勢，在第二行第一個 s 的字寬 26% 處雙擊。這段間隔只分開手勢，快速鍵入測試沒有加延遲。
3. 桌面指標在 (674.34, 499.86) 命中 pine2，pointerdown 相隔 70.2 毫秒，收到可信任 click(1)、click(2)、dblclick(2)。文字欄為「   Rose Quiet   Moss Glow   Tree Fox  」，應選 [16,20) 的 Moss，實選 [18,22) 的「ss G」。輸入 Fern、Ctrl+Z、Ctrl+Y，下載 events-candidate-1440-replacement.svg。檔內為 MoFernlow，Undo 曾還原三個 tspan。第一行 Quiet 也從應有的 [8,13) 偏到 [9,14)。桌面本版緊湊檔雙擊 Moss 則選取 QuietMoss，跨越兩個實際分行的 tspan。
4. 390、320 的兩次 touchstart 分別相隔 118.0、105.1 毫秒，均命中 pine2，收到 pointerdown/up 及 touchstart/end，兩組均未產生 click 或 dblclick。文字欄保留 [18,18)，實際下載為 MoFernss Glow。原上游同一檔同程序亦未出現畫布 dblclick，手勢未進入選字；原上游桌面收到 dblclick 後停在 [38,38)，並報 getStartPositionOfChar 越界。新版桌面問題可在收到 dblclick 後直接確認，手機記錄指向手勢入口。
5. 完整順序見 events.cjs、events-{candidate,vendor}-*.jsonl，附 choice、after、undo 三階段 PNG。初次連續手勢見 glyphs.log 與 double.log，間隔分離後見 word.log。手機及桌面同列拖曳均選到「oss」[17,20)，反向跨列拖曳選到「Glow   Tre」[21,31)，實際反白分兩段。單點三行共六個字形左右側的位置皆符合欄位，見 glyph-*.jsonl 與 glyph-*-cross.png。

**來源定位**　../reviewed-v24/source/packages/svgcanvas/core/text-actions.js 第 214–218 行先將字形位置映回 #inputOffsets。第 593–609 行映射基準為 #textinput.value。第 338–343 行卻依 #curtext.textContent 計算字詞起訖，再將結果套回單行輸入框。第二行前多出的兩個換行，正好解釋兩格偏差。緊湊檔相鄰行間沒有空格，英數字掃描也會跨行。第 561–562 行綁定 dblclick。修正驗收以同一輸入欄索引與實際分行界線選出完整 Moss，替換後為 Fern Glow，其餘詞保持原值。觸控應分開核對實際發出的原生事件。

## 十項驗收

| 項目 | 結果 | 證據及觀察 |
| --- | --- | --- |
| 1. 命名色票與跨環境使用 | 通過 | Lichen 改名烏梅，三色增改、換序、刪色。匯出兩色 #297562、#26A9B7。同名匯入加 (2)，同瀏覽器重開保留名稱。全新瀏覽器匯入實際 JSON，套色 lake，再下載 pal-*-imported.svg。 |
| 2. 色票與原生歷史 | 通過 | 建立、填色、改名、右移、改色、排序、填色、移除色、匯入、刪除共十次，整列 Undo 後逐次 Redo，位置 16.28→17.28、填色和色序隨各步返回。無修改保存歷史留在第 9 步。見 pal-*.jsonl。 |
| 3. 多選、群組與文字顏色 | 通過 | Multi-select 點群組子物件、路徑及 tspan 加減，排除群組和文字後上色不影響兩者。Shift 加滑鼠或觸控選齊 fin、fir、twin、verse，三行不同的明確及繼承填色同時變紅，Undo 復原原色、Redo 重做，描邊與字位保留。見 multi-*.jsonl、multi-*-multi-fill.svg。 |
| 4. 原繪圖與屬性 | 通過 | 三尺寸實畫矩形與線，新增 Hazel、向左插 3、Undo/Redo 為 Hazel/Haze3l，開啟圖層工具，載入命名圖層及群組。32.59° 旋轉復原重做，沒有無效屬性。見 draw-*-drawn.svg、iso-num-*-num32.svg。 |
| 5. 數值、透明度及圓角 | 通過 | 每尺寸 33 組原顯示單位及 6 組 mm 顯示單位。逐字、整段 insertText、空白頁 Ctrl+C 回編輯器 Ctrl+V，覆蓋 px/mm/cm/in/pt/pc/%、Tab、Enter、切換物件、Escape、按鈕與鍵盤。3.81% 圓角以寬 236 計得 8.9916；0.49 寬度向下保留草稿，98.4 不透明度向上保存 0.984，負座標連續增減。117 份下載與重開均符合原生兩位小數精度，100% 使用 SVG 預設值 1。見 numeric-readback.json。 |
| 6. 焦點、ID、class 及工具列 | 通過，記錄一次異常 | 重複 lake 保留 fir，合法 fir247、color789、座標經 Tab/Enter 後其他物件可移動。Tab 到 Undo，Enter、Tab、Space 後焦點分別保留在 Undo、Redo，Escape 退出。手機滑動工具列歷史停在 7。首次 320 觸控重入 ID 後得到 fir247fir，改由 Shift+Tab 回 ID 後整段替換成功。保留 pos-320.jsonl 及 mobile-*.jsonl。 |
| 7. Open、Save、Save As 與檔名 | 通過 | 空白 640×480、Hill 77 236×242、Moon 87 177×131 依序開啟及復原重做，下載建議依序為 untitled.svg、Pine-海灣.svg、Clover-46.svg。取消選檔保留 B 與其歷史，未報錯。見 desktopMenu-1440.jsonl、files-{390,320}.jsonl。 |
| 8. 文字輸入、組字和選區歷史 | 通過 | 快速重複字、中段插刪、正逆向選區、剪貼、捨棄 redo 分支、注音取消後逆向 [10,12) 及直接續打、雨和花連續提交。Ctrl/Meta+Z、Y、Shift+Z，工具列與重入後續編，其他物件 Undo 保留游標。三行文字選區取消組字與提交後 Undo 回原排版。見 compose-*.jsonl、compose-*-composed.svg。 |
| 9. 逐字 x/y、移位、復原與重開 | 通過 | FAWN 原始 x=22 47 81 104、y=203 214 199 209，方向鍵與拖曳後矩陣位移 (17,-13)，屬性改 x=37.45 62.45 96.45 119.45。全新開啟後選中首字向下移，Undo/Redo 深度 1→2→1→2，另存位移 (17,-12)。見 last-*-continued.svg。 |
| 10. 上游多行檔直接選字及續編 | **阻擋** | 上述桌面雙擊會改錯字，手機雙觸未啟動選字。單擊、正反拖曳、跨行反白、Home/End/方向鍵不新增歷史、Undo 復原三行均通過。實際修改沿用展為單行的流程，復原重建原 tspan。 |

## 證據範圍與首次異常

- rendered.json 列所有圖稿、原生下載建議檔名、圖層、尺寸、文字、獨立 PNG 路徑。262 份 SVG 原生下載包含首次與對照留檔，另有 4 份自製輸入。266 份均經 XML 解析、Rsvg/Cairo 96 dpi 外部渲染，無重複 ID、負寬高或解析失敗。3 份 JSON 實際讀回見 palette-readback.json。
- quant-fresh-*.jsonl 與 reread-fresh-*.jsonl 共 163 份開檔，使用新啟動 Chromium，每份獨立 context。新文字、圖形、選區和實際下載另附原始步驟。未把所有同一圖稿的中途另存副本計入重開數。
- 第一個未標明 layer 的外層群組整組被選，改以原生 layer 逐物件驗收。上游 Open 後選單及建議名稱行為與本版不同。首次桌面連續開選單遇到選單已收起，按畫面返回物件後完成後續 Save，見 files.log、desktop.log 及 desktopMenu.log。最初文字工具退出後仍在文字工具，切回選取工具再做其他物件移動，保留 typing.log。首輪連續把矩形高度改成零後不可點取，隔離每例並 Undo 原幾何後繼續。首次剪貼簿 API 因測試來源為 HTTP 無法寫入，改用同一瀏覽器實際複製與貼上。原上游 2.41mm 圓角存 2、0.173px 高度存 0，對照詳 quantities.log。
- 手機工具列滑動後緊接著點 Undo，首次歷史深度未變。重開相同檔案後以確認命中首字的操作重驗 Undo/Redo，三尺寸皆逐步生效。桌面首次重開點第二字後未移動，保留 reread-pos-1440-positioned.svg 和 last-1440-continued.svg 供對照。這些紀錄保留首輪操作與後續有確認命中的結果。

