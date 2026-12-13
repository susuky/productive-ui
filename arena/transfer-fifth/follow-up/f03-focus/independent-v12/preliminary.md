# v12 原生獨立初判　FAIL

目標為 reviewed-v12/site 的 document-history-v12。此檔在閱讀產品原始碼、上游操作、作者驗收或舊結論前固定。材料僅含 REVIEW-v12.md、版本資料、凍結入口、共用啟動／下載 helper 和我自建的 jewel.svg、port.svg、Harbor 色盤。實測 CSS 1440×900、390×640、320×480，桌面滑鼠、手機 Chromium 原生觸控、鍵盤與 CDP 輸入法合成。未寫入編輯器狀態。實際下載使用 Python ElementTree 解析，在獨立 Chromium context 載入原檔，另存渲染與屬性讀值。

## 阻斷項目

在乾淨的 jewel.svg 選取 lark，寬 44 高 28。寬度 Ctrl+A 逐字輸入 42px，輸入框顯示 42px，按 Enter 回到 44，Undo 增量 0，Save As 下載與渲染寬度 44。三種尺寸結果相同。獨立測試 fourth-pass/*-units.json 也捕捉到高度 0.25in 後 Tab、X 35mm 後 Enter、Y 0.5cm 點到路徑、寬 27pt 後 Tab、高 2pc 後 Enter 全數維持舊值。對照寬度 039 能變為 39 且多一筆歷史。這項試驗確定具有單位的合法值不生效。就 REVIEW-v12.md 的單位操作規格，判 FAIL。歸因需看上游對照。

## 已完成的正向操作

- first 色盤三尺寸新增、排序、刪色、改名、按群組子物件與 tspan 進出多選、移除路徑、只對留下物件上色、一次復原／重做、刪色盤、跨尺寸匯入和重新開啟 SVG 續改成功。
- third-pass 以實際元素作 Shift 滑鼠多選與排除、文字欄重新取得焦點後每個 Ctrl／Meta 歷史組合、中文連續提交與取消、新舊文字、tspan、相對 dy 與逐字清單純導航／編輯／復原／重開皆通過。手機的觸控多選使用畫面上的 Multi-select。
- fourth-pass 欄位合法 ID 與 class、重複 ID、數字逐鍵修改的一次歷史、Escape、向上鍵、旋轉、工具列 Undo／Redo 回到畫布、重新選取後移動與手機橫滑均通過。數值欄中的單位問題如上。
- sixth-pass 所有尺寸空白／A／B 文件切換、取消檔案、New 取消及確認、另存與儲存檔名／尺寸／圖層／實際內容、重開續改、圖層繪圖與旋轉、逐字 x/y 陣列方向鍵／拖曳／屬性／復原／重做／保存／重開均通過。

## 最先出現的失敗

保留 first 的 Shift 失敗，使用 SVG 內容包圍框作原點導致點位偏移，改為原生滑鼠指向目標節點後通過。second-pass 有測試程式的未定義變數、群組 transform 未計入、Undo 後未重新選取的錯誤預期，以及首次單位失敗。third-pass 讀取文字局部座標忽略了矩陣，且有一次桌面點在尚未關閉的選單上。第五輪 desktop 開檔取消呼叫遇到選單未收起後等不到檔案選擇器，保留 fifth-pass 手機原始紀錄。改以可見互動目標、含 transform 的畫布座標與實際選取狀態後再驗。所有試驗目錄保留，完整整合重播正在 acceptance 中寫入獨立輸出。
