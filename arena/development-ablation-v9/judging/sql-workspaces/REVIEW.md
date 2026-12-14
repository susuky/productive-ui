# 匿名 SQL 局部改善審查

本階段只有在前兩題開發消融達到預設進階條件後才能執行。先讀 TASK.md、visual-steps.md、comparison.json 及本文件，不讀其他題、舊原判、指南或作者過程。順序 G18→G61。original/ 是兩份改善的共同完整起點。

先以普通可見操作走四個指定視覺狀態，每件三種尺寸1440×900、390×640、320×480，共24景，en-US、scale1、手機isMobile/hasTouch。以鍵盤及真實觸控操作。先保存 visual.json 的分層偏好與理由、時間和原始畫面，才讀 judging/。受阻就保留原始受阻原因及畫面。

之後兩件各12項核心均實走三尺寸，合計24核心、72指定尺寸觀察。使用真實原生下載、獨立解析SQLite與SQL全文、乾淨環境匯入續編。results.json 按review-format.json，viewport:[w,h]，包含各尺寸status、observation、evidence。先前原生功能、檔案及資料均要保留。SW04改名及復原時按原操作核對筆記，不重填。禁止注入產品狀態、修改DOM字或固定產品。可唯讀DOM與實際下載。

額外從 visual step 3 的同一狀態走兩條分支：Attendance — 木刻目前SQL改成workshop_id = 12但未執行，note仍為Morning roster；剛從Unpaid seats切回Attendance — 木刻。每條從產品自然留下的焦點及捲動開始，先320觸控，再桌面鍵盤。第一條直接原生Run，應得到person_id 3、4、8，各paid_twd 1250。第二條以正常UI重建同一狀態，將名稱改成Attendance — 木刻, evening，再Undo；原名、Morning roster、workshop_id = 12的未執行SQL都應保留。分開記錄誤認、回看、重新開啟和焦點繞路，不納入原24核心分母。

保存 ease/overall 匿名分層排序、具體取捨及原生能力變化到rankings.json，以繁中review.md說明隔日續用選擇。原始失敗與後續恢復分開，未觀察不填pass。先完成所有盲判，再由主代理另看過程證據。所有輸出只寫review/，結束寫FINAL並關閉自己的程序。Actual model/effort/tokens/cost沒有Hostreceipt維持null，自述另列。
