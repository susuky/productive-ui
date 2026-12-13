# v13 獨立操作初判

凍結於 2026-12-13T23:06:01.440832+00:00 的 reviewed-v13/site/index.html。初判 FAIL。以下內容在閱讀完整來源或任何舊結論前固定，依據為三個尺寸的黑箱操作與原生檔案。

- 依 REVIEW-v13.md 的「移除、Undo」及「同樣檢查 Shift 多選」採嚴格範圍。刪除整份色盤後工具列 Undo 回到空白文件，刪除的色盤沒有恢復。三尺寸都能重現。check-12.cjs 的 run-VWgXFL/*-palDelete。原始 TASK.md 直接要求的多選上色一鍵 Undo／Redo 本身通過。
- 觸控裝置按住 Shift 再點群組子物件只選群組。390、320 的 run-VWgXFL/*-touchshift 與帶 Shift modifier 的 CDP run-kESyjB/*-shift 同樣重現。各尺寸使用滑鼠 Shift＋點擊均通過 run-2FcrjV。手機使用色票 Multi-select 觸控也都通過 run-dbdYr0/*-multi。
- 無 rx/ry 的矩形旋轉 27 度後 Undo 再 Redo，三尺寸各產生兩筆 SVG 長度為空的 console error。見 run-fTDwz5/*-angle。原生另存的 XML 旋轉及半徑有效，渲染成功。
- 7.7mm 草稿按上鍵得到 30.1，再按下鍵得到 29。另測 30.1px 下鍵為 29.1，無單位 30.1 為 29。見 run-t3oxmW/*-spin 與 run-VWgXFL/*-step。需對照既有數值元件的步進規則判斷差異來源。
- 三尺寸焦點與 99 組實際輸入、原生下載再開皆通過 run-mVvw7Y 及 run-mlNSiX。IME、Ctrl/Meta、連續提交、游標見 run-EfZaY8/*-ime。多行 tspan、座標清單、相對 dy 的位移、拖曳、屬性、歷史、重開後導覽及修改見 run-INh1La/*-{beacon,skiff,wave}，共 225 項通過。文件切換及取消見 run-t3oxmW/*-docs。基本繪圖 run-XW5DLO/*-draw、圖層 run-kESyjB/*-layers，群組與文字及路徑一起上色 run-fTDwz5/*-included 都通過。
- 保留首次執行失敗，包括首次點擊被選單攔下、歷史清除選取後未重選、文字 Undo 後讀失焦欄、未確認刪除、局部座標未乘矩陣、誤用群組快捷鍵。完整輸出皆在獨立 run-* 或 discover-01 下。
