沿用三尺寸原生操作；第七版首輪跨文件測試在第二次 Open 出現既有確認窗而未按 Ok，filechooser 等待失敗。保留原始 candidate-first，這次測具只增加點擊實際確認窗；產品固定建置未由測具更動。

首輪桌面第二次 Open 的確認窗尚未附加到 DOM，測具立即 count() 因而漏按；兩個手機均已完成。保留 replay-first.cjs 與 candidate-first，桌面重播明確等待第二次 Open 的 Ok 按鈕。

第二次桌面重播仍失敗；事件紀錄修正了前一假設：Save As 後 86ms 立即點主選單落在尚在關閉的 popup backdrop，該點關閉選單，Open 並未被按到。保留 replay-confirm-retry.cjs 及事件。測具現在於原生 Save As 後等待該選單項目實際 hidden，產品無改動，再重播。
