# 首次失敗與後續操作

[時鐘與首次交付原文摘錄](timing-and-retries.json)保留 36 筆時間與輸出檔名。下表列出在首次交付 output/ 下看到的失敗及後續紀錄。交付前的開發測試、匿名評審與封存後的追加操作分開處理。

| 首次交付 | 原始觀察 | 後續證據 |
| --- | --- | --- |
| r08 | first-check.log 嘗試點第六個圖元逾時 | final-check.log 以實際選取、排除及反算走完 |
| r09 | a1.log、a2.log 的 axe 執行上下文錯誤，journey-first.log 圖層文字被控制項擋住，x1.log 等待失敗提示按鈕 | final-audit.log、final-journey.log、final-extra.log |
| r11 | journey-first.log 等候 C114 報到控制項逾時 | journey.log 重做名單編輯、復原及原版接手 |
| r12 | first-create.log 兩個座標預期值差異，first-roundtrip.log 圖層選取逾時，inertia-roundtrip.log 中心在慣性後有微小差，first-resize.log 捕捉到重新置中的差異 | create.cjs 以原生點擊事件讀值，create-final.log、roundtrip-final.log 保留新增、重開、手機修改及回傳的結果。first-touch.log 與 touch.log 另見 [八次複驗](rapid-selection.json) |
| r13 | first-log.txt 等待取代控制項，retest-log.txt 等待名稱欄位 | final-log.txt 保留觸控、編輯和資料驗收 |
| r18 | extra.log 輸入法結束後仍顯示舊查詢 | extra-fixed.log 組字中保留舊查詢，結束後更新 |
| r19 | trial-flow.log 等待第六個量測欄位逾時 | final-flow.log 保存重新接收、匯回與窄螢幕修改結果 |
| r20 | flows.log 連續鍵盤動作後焦點停在核取欄，預期為 p009 的開啟入口 | flows2.log、verified-flows.log 鍵盤動作與原版往返通過 |
| r21 | flow-first.txt 等候圖層選擇，input-final.txt 等候重試按鈕，input-last.txt 全館操作首輪仍停於前一筆中心 | flow-confirm.txt、input-confirm.txt、inputs-replay.txt 顯示全館中心 [300,450] 及完成後續操作 |
| r32 | first.log 等候儲存重試逾時 | final.log 重試後仍保留同一筆，完成實際下載與手機往返 |

評審的 V07、V30、V32 初次判讀與獨立操作保存在 [匿名觀察](anonymous-observations.md)。r12 另以兩組間隔與縮放對照保留初次失敗及實際儲存選取。首次交付和判決均未改寫。
