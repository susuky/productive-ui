# v14 實測初判 · FAIL

截至此處僅讀 REVIEW-v14、固定入口、允許的 Playwright helper 與本次另建的資料、紀錄。未讀產品 source 或作者結果。用新的 Pebble、Beat、Echo、Canvas 四張圖，Violet Tide／Fog & Fern 色盤，Chromium en-US、DPR 1，實際 1440×900、390×640、320×480。手機使用 touch，鍵盤經原生事件，合成經 Input.imeSetComposition 與 Input.insertText。

- 阻擋問題。多選、Shift 多選與觸控模式命中 tspan 都會選到 text，排除後不誤染。重新選入有明確子節點 fill 的文字與群組，再一起填色。群組子圖形與文字內繼承色的字會更新，自有 fill 的字仍保持原色。三尺寸共六組 Echo 對照，原生檔、新 context 重開、重做、續編均重現。phaseE/320/tspanMulti/colored.svg 裡的 Echo 保留 #FC4400，librsvg 獨立渲染實心橘色 113 像素，目標藍色 0 像素。Luna 則有 103 個藍色像素，兩個矩形各 2405。phaseD 的 Pebble 與 Joey 是獨立的首次發現。
- 附加可用性問題。桌面 Open 完立即連點主選單，四次第一下都未打開，第二下可用，手機兩尺寸四次都能一次打開。見 phaseH/1440/fastMenu。手機以文字工具點字可即時輸入，兩次相鄰 tap 在這個環境只會選取。
- 主流程通過。新建／既有快速輸入、游標、注音取消與連續提交、文字及畫布 Ctrl/Meta 歷史、逐字 x/y 清單與兩種多行、ID/class、合法單位三種輸入方式、數字增減、工具列鍵盤及滑動、空白與多圖層 Open Undo Redo、兩種原生下載、新環境續編、群組／旋轉／矩形／直線、色票維護與 11 步交錯歷史。所有 63 個單位輸入均從實際下載重新開啟並續編。連同前期嘗試的 249 份下載 SVG 已由 XML 與 librsvg 解析，無重複 ID、異常數值或渲染錯誤。
- 首次與驅動問題保留在 early、first、phaseB、phaseE、phaseF。字形初次只讀局部座標，修正為含變換的畫布位置。單位箭頭使用換算後的 1px。圖形重疊改點仍可見部分，水平線零高改畫斜線，按鈕 ID 取自畫面，另存後重新選組。詳見後續完整報告。
