# Recall 動畫完成時點的獨立審查

**通過。** 新增的等待使實際答案在顯示完成後接受完整檢查。390 × 844 實測 axe 仍檢查到 `.meaning`，讀得 13.91∶1，適用門檻為 4.5∶1，頁面違規 0 項。

## 變更與實測

1. 先檢查 `git diff -- scripts/verify-recall.mjs`。相對 a0c3a94 僅在 audit 開頭追加三行，等待當前答案節點的瀏覽器動畫完成。頁面樣式在一般動態設定下以 150 ms 淡入答案並向上移動。偏好減少動態時，該節點沒有動畫，等待直接結束。未調整 axe 規則或排除節點。畫面審查仍使用最小文字 14 px、點擊目標 24 px、溢位容差 1 px，且兩種違規清單均須為空。
2. Node 24.15.0、Playwright 1.65.2、Chromium 159.0.8154.6。兩個截圖環境變數皆未設定，執行 `node --check scripts/verify-recall.mjs` 及 `node scripts/verify-recall.mjs` 均以 0 結束。[執行輸出](recall-verifier.log)含 13 個視窗尺寸的流程、字級放大、衝突、離線重開和匯出。
3. 另從本機實際 Recall 頁以 390 × 844 觸控開啟範例，連續三次顯示答案並選擇已會，顯示第四個答案後重新載入。核對 `a clearing in the woods`。一般動態設定在首筆讀值時 opacity 為 0，動畫實際執行中。等待 finished 後文字可見、opacity 1、位移歸零，分析結束再讀仍相同。偏好減少動態時，起始和結束均為 opacity 1。兩種模式的 22.74 px 文字前景 #0d1b36、背景 #ffe6a0，依 RGB 重算為 13.917∶1，axe 的 color-contrast 通過節點均明列 `.meaning`。見[獨立讀值](recall-observed.json)。

## 與首次失敗對照

最後才比對 [CI 49406852131 錯誤片段](../../../research/publication/joint-release/recall-motion-audit/first-ci-failure.txt) 及[原始動畫量測](../../../research/publication/joint-release/recall-motion-audit/motion-probe.json)。CI 指定的失敗項是 review-390、color-contrast、`.meaning`。同一頁的作者對照在 390 寬約 16.74 ms、opacity 0.1783 讀得 1.43∶1，動畫結束後通過。1440 與 320 也有相同時點差異。CI 片段未列出該次透明度，淡入時點是由對照實驗支持的歸因。以上判定針對測量時點及本機完整檢查，與第九輪產品驗收分開保存。
