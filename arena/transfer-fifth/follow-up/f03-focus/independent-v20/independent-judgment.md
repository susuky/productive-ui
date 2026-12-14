# 完整實操後、閱讀原始碼前的獨立判斷

**FAIL**。本判斷先於閱讀固定產品 source、作者自評、其他審查或比對報告。

1. 三尺寸、Multi-select 與 Shift 選取 A B 再排除 A，畫布只選 B，750ms 後面板仍寫 2；只剩一件再排除，0 件仍顯示 1。連續選入群組、文字、路徑，再從另一子圖形及 tspan 排除前兩者，面板仍顯示 3。實際套色及另存只有預期的單件變色。見 selection.cjs、normal-320-one.png、normal-320-empty.png、mixed-320-after.svg、readback.json。
2. 在既有多行或相對 dy 文字中點第二行，輸入位置變到索引 5，焦點卻跳到 body。接著按 8，原生檔缺少該字，重開仍缺。普通單行對照保留焦點並輸入成功。三尺寸重現。上游也重現。見 hit.cjs、linehit-*、dyhit-*、wordhit-*、origin-linehit-1440.*。
3. 多行在鍵盤導覽、跨行反白及取消時維持原排版；鍵入後將各行合併，失去分色與定位，Undo 能還原。上游也有輸入後合併的行為，保留為可見的限制。見 nav-*、origin-origin-*、rows-*。原始契約對輸入後的明確門檻是可復原，故獨立列出。
4. 工具列 Undo/Redo 操作使原選取清空，Escape 或點擊後焦點回到 body；直接方向鍵無變化，重選後可移動。以依原生選取狀態重新選取的路徑可續編，記錄對直接移動的影響。見 tools-*、focus-*。
5. 其餘主要路徑已獨立操作。readback.json 收錄 216 個實際 SVG 與 6 個真實色票 JSON，XML 及 96 dpi Rsvg/Cairo 讀回皆完成，含自製輸入、首次失敗、早期及上游對照。後續檢查限於根因、範圍與證據整理。
