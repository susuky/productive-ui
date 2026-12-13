# 手機入口擷取修正

桌面首次六狀態已完成。手機初次沿用桌面 Import 選擇器，該按鈕在窄螢幕收進 Open → Import JSON；擷取器等待不存在的直接入口而逾時。改走可見 Open 與 Import JSON，未改產品。原始畫面保留 phone-menu-first-Z05。工具 waitForEvent 與按鈕動作改用 Promise.all，以在錯誤時正常保存 blocked 畫面。
