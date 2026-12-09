# 328 首次失敗、收集問題與恢復

本檔保留原始觀察順序。每次失敗的 screenshot、JSON、trace、原生下載紀錄仍在 evidence/v08/actual-refinement-328；沒有用後續結果覆寫先前紀錄。完整命令與失敗堆疊見 events.jsonl，工具層錯誤保存在同一 durable task 4060d65338c54f909ea816700e887c1b。

## 產品與操作問題

| 首次觀察 | 原始證據 | 處理與後續證據 |
|---|---|---|
| 基底手機格式工具列在未進入編輯時不可見 | baseline-native-identity-recovery commandFailure；baseline-original-390/320.png | 候選在既有 header 提供「格式」；final-edit390.png |
| 基底 Undo 後須重新展開選單才能 Redo | baseline-action-counts.json | 直接並列 Undo/Redo；direction-interaction-comparison.json 記錄4→2次觸控 |
| 新增版本入口的 aria-controls 在面板關閉時指向不存在節點 | final-audit-*.audit.json | 僅於面板開啟時提供 controls target；validated-audit-* 工作區 axe=0 |
| 第一輪 200% 文字放大裁切格式入口約12.19px | final-text200-*.audit.json | intrinsic width 與工具列換行；validated-text200-*、text200-native-edit.json |
| 第一輪原生200%：極窄 header 重疊，Redo/More 被擠出 | native200-first-*；native200-first-pass.json | <=240 CSS viewport精確尺寸與兩列工具列；native200-validated-*保留中間結果 |
| 第二輪極窄選擇器被原先較高 specificity 覆蓋 | native200-validated.json與screenshots | 修正實際 selector；native200-final-interaction-*記錄真正操作 |
| 鍵盤開啟新「格式」入口後，Tab跳回內文 | format-native-keyboard-first-observed.json | 開啟時將焦點放到既有格式 trigger；format-native-keyboard-complete.json為「斜體」 |

## 離線版本缺陷的完整歷程

1. 第一輪未建立完整離線包。整個 Chrome/server 關閉後，同 profile 離線冷啟能開啟長文及已讀資料；新近自動版本顯示「這篇筆記尚未下載至此裝置」。已讀的手動快照可開，草稿與原圖可開，離線新增文字、Undo/Redo與reload成功。原生匯出提示「請連線並下載完整工作區」。保留：

   - whole-cold-shutdown.json、whole-cold-offline-proof.json
   - cold-first-version-failure.png / -ui.txt
   - cold-first-complete-work.json：完整長文、手動版本、草稿原文、離線新增結果
   - downloads/018-cold-first-native-export/failure.json：沒有完成下載事件
   - native-offline-full-workspace-before.png / .txt：當時下載清單為空

2. 從原生 UI 選擇完整工作區並完成下載，畫面顯示15篇、已下載。再次完整關閉及冷啟，新版本仍不可讀。保留：

   - native-offline-full-workspace-complete.png / .txt
   - native-offline-preparation.json
   - prepared-whole-cold-shutdown.json、prepared-whole-cold-offline-proof.json
   - prepared-cold-version-failure.png / -ui.txt
   - prepared-cold-native-complete-work commandFailure

3. 實際原因：server/search-workflows.mjs 的 offlineManifest 收錄筆記、CRDT、backlinks及附件，未收錄 /versions 清單與逐版內容。328自有source修正為每篇筆記加入版本清單、逐版內容、版本內的歷史附件與其內容 byte 估計。其餘持久化、匯入、匯出、版本內容與CRDT格式沿用原實作。完整差異見 IMPLEMENTATION.patch。

4. 修正後的下載第一次收集，沿用「更新下載」舊按鈕作等待條件，太早返回。fixed-native-offline-full-workspace-complete.txt原值為「下載中1/894」。這是收集等待條件錯誤，保留該檔。重新從原生下載入口繼續，等待下載按鈕恢復可用、progress消失且顯示「已下載」：

   - fixed-offline-resume-observed.png / .txt
   - fixed-native-offline-ready.png / -ui.txt

5. 修正後真正全關閉cold，所有9個新版本共16頁可讀，並在server持續關閉下完成新增段落、觸控Undo/Redo、reload和原生export1：

   - fixed-whole-cold-shutdown.json、fixed-whole-cold-offline-proof.json
   - fixed-cold-latest-version.png、fixed-cold-oldest-version.png
   - fixed-cold-version-values.json：9個版本的完整內容
   - fixed-cold-complete-work.json：完整新文及原生收據
   - downloads/022-fixed-cold-native-export1/receipt.json
   - fixed-whole-cold-offline-trace.zip

## 收集與工具層問題

| 問題 | 保留與恢復 |
|---|---|
| 首次baseline選到另一篇筆記 | baseline-first1440保留；baseline-original-*才是同原文的匹配畫面 |
| 基底筆記按鈕名稱預期不符 | baseline-original-matched-views失敗；依原生note ID進入後完成 |
| native summary被錯用button role查找 | baseline-actions-before失敗；使用真實summary節點完成版本操作 |
| A/B首輪TypeScript仍引用MoreHorizontal | 原始build失敗保留於durable jobs；修正Type icon引用後build成功 |
| 嘗試用過長工具參數保存build log | 原始工具validation failure保留；後續build輸出直接寫自有log |
| 關聯建立成功後又切換面板，將它關閉 | new-work-native-relation收集timeout；重新開啟既有關聯確認，未重複建立 |
| 初次鍵盤測試受到已開關聯面板覆蓋 | format-entry-native-keyboard-focus失敗；先用UI關閉面板再操作 |
| 開關分頁popover後編輯工具列失去焦點 | native200-complete.json保留Workspace is not visible；按實際使用順序開格式重新取得焦點，再量測／操作 |
| 續接時cwd誤傳absolute path、task_get多傳request_id | 工具拒絕，沒有檔案或程序變更；改用正確同task相對cwd與原工具schema |
| 第二還原的draftValues太早讀到空陣列 | restore-two-ui-and-originals.json與restore-two-original-bytes-readback.json保留原值。實際附件已開啟並下載、native manifest草稿相同；用同profile正常重開，等待真實textarea就緒後補讀，restore-two-draft-readiness-recovery.json的兩欄位與原始值完全相同 |

## 保留的量測差異與觀察

在320 physical、160 CSS、DPR2的原生200% zoom，measureWorkspace的祖先裁切計算將Undo/Redo/Format trigger各44px高算成14.08px可見。native200-final-interaction-format-320.png與edit320.png呈現完整工具列；實際Undo/Redo成功，5×5可達測點為100%。metrics.json同時保存原始geometry false及實際操作結果，沒有把這一輪寫成全部幾何通過。

完整頁面axe仍列label-content-name-mismatch（既有workspace search可見文字／accessible name）及page-has-heading-one（標題input、目前內容heading2）。正文工作區的最後三尺寸axe為0。所有原始audit檔均保留。

所有native download成功收據都讀回真實filePath。ZIP的exported_at/sourceOrigins更新另列；比較的業務欄位與document/version/attachment/draft bytes均保留完整值，未新增hash/checksum機制。
