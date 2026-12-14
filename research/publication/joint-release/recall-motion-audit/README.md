# Recall 答案動畫的量測時點修正

**原 CI 在150 ms淡入途中讀到低對比；改為等這次真實動畫完成，再執行相同的可讀性、axe與畫面檢查。** 產品的動畫、顏色與操作不變。

原 [Check 49406852131](https://github.com/susuky/productive-ui/actions/runs/49406852131/job/152071232210) 在 a0c3a94 的 review-390 失敗，第一份完整輸出保留於該工作流程，錯誤段落見 first-ci-failure.txt。原腳本開啟證據截圖時會使用 animations disabled，未設定 RECALL_EVIDENCE_DIR 的 CI 沒有這一步，存在取樣時點差異。

獨立取樣原頁的同一次答案顯示，僅等待兩次瀏覽器影格，再以同一 axe color-contrast 規則量測。三尺寸1440、390、320各在約16.7ms、opacity約0.178時得到1.43:1並失敗；等待該動畫自然完成後，opacity1且三次均通過。詳細原生讀數與色彩在 motion-probe.json。最初0ms取樣時節點完全透明而被axe略過，attempt1原檔保留。

修正只在 scripts/verify-recall.mjs 的 audit 開頭等待 `.meaning` 上目前動畫的 finished Promise。沒有固定sleep、關閉動畫或略過規則。未啟用證據截圖時，完整 Recall 檢查已通過，包括兩裝置續編、衝突與失敗保存、13種viewport、200%文字、離線重開及匯出，見 fixed-local.log。[新的獨立審查](../../../../arena/transfer-ninth/publication-live/recall-audit-review.md)通過：一般動態與減少動態兩種模式，axe均確實檢查答案，13.91:1對原4.5:1門檻；[完整CI收據](ci-914a9f27.json)記錄914a9f27的Check 49415438982成功，完成時間為2026-12-14 23:32:37 UTC。

從repo根目錄可執行 `node research/publication/joint-release/recall-motion-audit/probe.mjs` 重做同一次動畫前後對照；原始讀數另寫 .artifacts/joint-iteration/recall-ci/motion-probe.json，不覆寫本頁封存檔。
