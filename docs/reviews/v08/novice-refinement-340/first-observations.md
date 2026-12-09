# 340 · First observations retained

## 原始產品觀察

來源為 frozen336 的實際評估與本次 copied329 baseline，所有來源評分及報告維持原狀。

| Observation | Original evidence / retained state | Resolution evidence |
|---|---|---|
| Undo 後同一資料對話框的 Redo 持續 disabled | 336 report；before-source/app.js | undo-redo-complete-native-states.json、undo-same-dialog-redo-enabled.png |
| 手機付款與交付在所有卷、全文、原始檔後 | before-measurements.json；before-initial-390/320.png | final-text-and-responsive.json；final-initial-390/320.png |
| 一份未完成接件取代新接件動作 | 329 原始程式與336觀察 | new-work-intake-full-values.json；multi-intake-before/after-reload.json |
| 零／負值仍說未收，費用400仍在草稿、40收款已提交 | input/completed-336-native.json | qualified-336-payment-390.png；complete-native-comparisons.json |
| 文字200%姓名窄、工作下移；320表單雙重捲動 | before-first-text200.json與原始截圖 | frozen-source-text200-qualification.json；final-form-320.png |
| 交付文字比作品更突出 | 同一新客人完整資料由before329輸出的customer-before圖及HTML | customer-final-1440/390/320.png與實際原檔下載 |

## 本次第一個失敗／觀察與有界修正

原始工具輸入與結果保留在 .artifacts/novice-refinement-340/ops。下列紀錄同時保留原始觀察與後續確認，沒有把第一次失敗改寫成成功。

1. 產生 handoff.js 時，工具端巢狀 template literal 曾先出現語法錯誤，未執行到遠端程式。後續以精確檔案內容寫入。first-tool-failures.json 保留首筆。
2. 啟動51MB級原生資料的服務時，controller 的400ms等待太短，第一個導覽得到 ERR_CONNECTION_REFUSED。檢查同一個已啟動服務後繼續；controller 改成等待自己的 TCP listener。沒有重複啟動未知狀態命令。
3. 客戶通知收集第一次的 notice selector 同時命中背景與對話框。付款、Undo、Redo、交付都已完成；後續只從當前對話框繼續複製與輸出。
4. 手機第一次 tap 後立即截圖帶著原生 tap highlight。首圖保留；同狀態等待450ms的 qualified-336-payment-390.png 另存。
5. 第一次200%表單可看到 datetime-local 尾端裁切。first-enlargement-source/、final-form-fixed-root-390.png 等首圖保留；改原生日期／時間後重新檢查。資料未變更的儲存前後完整 state 相同。
6. 正常字級稽核初見10.56／11.2／11.68px次要字，調整至少12px。final-rendered-audits.json 的1440／390／320無 findings。最終源碼再以 frozen-source-text200-qualification.json 確認兩種200%與原生表單。
7. 第一個A構圖 root-growing200%快照遇到同步狀態的兩個 DOM節點更新，complete=false，原始資料保留。最終兩種200%均 complete=true、零新增／脫離與字級 mismatch。
8. 原生Chrome200% Escape 後立即讀 focus 曾得到 BODY。等待產品既有 requestAnimationFrame 後，焦點確實回到「修改要求 · 第1卷」，3px可見外框，另存 native-zoom200-focus-qualified.json。
9. start.sh 一次內容寫入出現多餘反斜線，在執行前即修正；shell語法檢查及實際 portable startup 均通過。
10. 第二次接件資料建立後的 collector 太早讀取 debounced IndexedDB，拿不到客人 key；同一個現有接件在自動保存後繼續。下一步 collector 對原生 select 用 fill，立即收到型別錯誤；改用該控制項的既有 selectOption，未建立重複客人。ops020、021、022保留。
11. B 封存前的第一次 export 恰好早於最後一次遠端 Redo 在記憶體完成套用，輸出仍是待交付／redo1；完全關閉後離線開啟保存了後來已落地的已交付／redo0。全部差異保留在 complete-native-comparisons.json。以 B 穩定的離線原生輸出為基準，再完整關閉 controller 並離線首次導覽，逐值及19檔完整 bytes 全相同。這次有界確認沒有重跑新工作或客戶交付。
12. 一次只讀 rg 命令受 Runner 路徑檢查拒絕；同一絕對檔案由 Python讀取完成。沒有改權限或繞過審核。
13. baseline 收集曾用 DOM click 重設隱藏桌面 back 的選擇，僅用於採集視圖。實際接件、編輯、儲存、收款、交付、衝突解決、原生匯出／匯入與下載均經可見控制項、原生檔案輸入或鍵盤。原始操作碼保留於 ops007。

同一資料對話框的 Undo→Redo 後，全 business values、草稿、undo/redo stack回到原值。歷史事件新增 reversed:false，完整差異明列；實際失敗寫入恢復的進度事件亦如此。
