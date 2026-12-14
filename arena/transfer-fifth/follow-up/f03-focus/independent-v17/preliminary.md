# v17 獨立實測初判

**未通過。** 固定入口為 ../reviewed-v17/site/index.html。實際 CSS 1440×900、390×640、320×480，共用 Chromium 原生 input、觸控、鍵盤、選檔和下載。讀取初判前僅檢查需求、操作契約、原始上游材料、共用啟動 helper、已載入畫面與本次自有輸出。初判由實際操作判定。

## 首次失敗

在 coast.svg 的 quay，輸入合法圓角 999.62px，按上按鈕。三個尺寸均回到 4，歷史未增加，Undo 會撤銷前一項寬度調整。raw/probe*/steps.jsonl。排除狹窄矩形干擾後，原尺寸重現於 raw/corners*/first.svg 和 raw/edges*/radmax.svg。最短對照是 7px + Tab，raw/oldEdges*/px.svg 上游為 7，raw/edges*/px.svg v17 為 4。單位輸入失效也發生在一般 Enter、Tab、點其他物件及接近上下限的鍵盤與按鈕步進。單純小數、零圓角允許省略屬性、一般寬高及負座標、角度與描邊邊界皆另測。

## 第二個失敗

文字 Coast 結尾組字追加海，Ctrl+Z 後，點文字工具重選 Coast，End，Ctrl+Y，直接輸入 17。此時焦點 text、模式 textedit，輸入欄 Coast海17、游標 8，畫布仍 Coast海，歷史未更新。下載檔和重開均遺失 17。Control 或 Meta 搭配 Y 或 Shift+Z，三個尺寸共十二次均重現。raw/after*/steps.jsonl、raw/after*/Control_y.svg、raw/resume*/resume.svg。正常開檔重選後直接打 17 可正確顯示。

## 其他原生觀察

- 既有及新文字快速輸入、游標、注音提交與取消、連續提交、工具列與鍵盤逐次復原重做、舊版與本版匯出重開純導航通過。多行及相對 dy 文字實際改字會改成單一文字內容，Undo 恢復完整 tspan 與位置。逐字清單移動、拖曳、屬性調整保留相對位置。raw/words*、raw/redo*、raw/position*、raw/resume*。
- 兩份文件及空白間操作、取消選檔、兩種原生保存與重開，ID 與 class、鍵盤、觸控及工具列焦點轉移、圖層、群組、畫線與矩形可用。raw/open*、raw/keyboard*、raw/drawing*。
- 自有調色盤與原始 12 項案例的主要操作已實測。多選和 Shift 加入及排除群組、文字及路徑，實際顏色與原生匯出一致。調色盤與繪圖歷史按操作順序，重名、錯誤 JSON、修改與重開均有直接紀錄。raw/pal*、raw/mixed*、raw/harbor*、raw/provided*。
- 像素、英制、公制、印刷單位、百分比、整段與系統剪貼簿分別測試。raw/units*、raw/edges*，raw/oldEdges* 及 raw/upstream* 為原上游對照。
- render.py 已以 ElementTree、librsvg 與 Cairo 檢查 194 份實際下載檔，包含各項探索及上游對照。未見重複 ID 或解析與繪製錯誤，取樣與兩種透明度圖一致。raw/rendered.json 和對應的 .rsvg.png。
- 探索時使用無 layer 類別的群組、遮住的圖形、相同 ID 的 shadow 元件、錯誤選擇器、未計矩陣之座標以及尚開啟的選單，均在重播套件修正操作方式後另存完整結果；探索紀錄保留。
