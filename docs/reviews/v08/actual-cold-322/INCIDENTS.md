# 原始失敗與恢復帳本

本檔保留採集器錯誤、產品中實際遇到的操作摩擦及後續恢復。原始首見檔與分數均未改寫。完整錯誤 stack 在 [raw-command-failures.json](../../../../evidence/v08/actual-cold-322/raw-command-failures.json)，每個命令與時間在 [events.jsonl](../../../../evidence/v08/actual-cold-322/events.jsonl)。

## 已記錄的 commandFailure

| 原始 command id | 原始失敗 | 後續動作與證據 |
|---|---|---|
| seal-kanso-atlas-restore | Atlas 匯入恢復英文偏好後，採集器仍尋找中文「今日」 | 讀取實際 UI，使用 Today；108/108、3/3、1/1 成功摘要與第一印象封存均保留。atlas-restore-first-result.* |
| version-dialog | 把「版本歷史」當成 menuitem | 改用實際 button；後續所有版本透過 UI 逐頁閱讀。kanso-all-versions-all-pages.json |
| kanso-history-inspect | 把版本側欄當成 dialog | 依可見 complementary「版本歷史」操作。原始 timeout 與後續 panel snapshot 均保留。 |
| kanso-read-first7-atlas-edit | 複合採集中仍對版本視圖使用 dialog 假設 | 重新讀取面板、續讀第一批筆記，沒有丟掉原紀錄。kanso-ui-all-notes.json |
| read-first7-recovery | 版本按鈕文字的換行／空白假設不符合 accessible name | 依實際版本按鈕操作，26 版本／43 頁全數讀完。 |
| templates-and-touch | 原 program 說明 dialog 尚未關閉，遮住 Week 2 | 關閉可見 dialog，再查看 Week 2、Week 3。atlas-original-Week-2.*、atlas-original-Week-3.* |
| atlas-create-kanso-touch-history | Kanso 手機 Undo 後更多格式選單自動關閉，原先的 Redo 目標不存在 | 再開更多格式，touch Redo 成功；kanso-touch-undoredo.json 的 undoRemoved、redoRestored 均 true。 |
| finish-atlas-kanso-native-zoom | 對當時 UI 的 More actions 存在／狀態做了錯誤假設 | 按實際錄入／提交狀態續作；native200 首次失敗和後續成功分開保存。 |
| native-save-recovery-offline-complete | 選單狀態變化後找不到預期 Workout notes | 讀取 aria-expanded 與可見選單，完成原生 200% 的 Notes 輸入、Save。atlas-native200-320-notes-recovery.json |
| offline-work-all-originals | 修改已記錄組的次數後，採集器期待全域 Save changes | 使用該組的 Record set 3。初次 reload 仍為 10 的結果保留；明確提交後 reload 11。atlas-cold-reps-correction-investigation.json、atlas-cold-reps-recorded-reloaded.json |
| native-export1-both | Atlas Create backup 直接開始下載，採集器卻等新 backup 卡片而 timeout | 找回既有 Browser.downloadProgress completed.filePath、讀回 223,894 bytes，作為真正 export1；native-export1-receipts.json。錯誤 helper 和修正 helper 都保留。 |
| restore1-native-import-select | 新空白 Atlas 的設定入口是 link「資料與設定」，採集器預期「匯入既有紀錄」button | 透過實際 link → 選擇完整備份 → 確認原生還原，123 records 完整恢復。 |
| restore1-confirm-and-plan | Kanso 檔案處理結果側欄已自動消失，延遲讀取 timeout | 檢視實際 15 篇筆記與完成後工作內容；後續 native export2 完整比較通過。 |
| restore2-originals-and-new-attachment | 點擊圖片只開啟插入圖片 dialog，沒有立即 filechooser | 保留最初畫面及 timeout；完成兩產品 restore2 原檔開啟下載後，另續作圖片對話框。 |

## 其他原始採集結果與恢復

- 起始遠端命令使用不接受的絕對 cwd，connector 拒絕。改用同一專案的 cwd「.」後執行；候選未受修改。
- 三個初始圖片讀取請求早於 screenshot 檔案建立，回報檔案錯誤。正式第一張首見截圖完成後才讀取並封存；ATLAS-FIRST-SEALED.md 有原始紀錄。
- Kanso 歷史第一次只收集每個版本的第 1 頁，後來發現分頁，逐頁按下一頁，完成 26 個版本的 43 頁。先前部分採集檔未刪除；完整檔為 kanso-all-versions-all-pages.json。
- Atlas 第一次 touch 記錄組數時，目標在固定底部導覽下方，座標命中 Today。atlas-touch-log-pre-retry.* 保留錯誤結果；把目標捲入可見區並確認 elementFromPoint 後重試，atlas-touch-log-second-result.* 保留成功。
- Atlas 新工作備註曾關閉而保持「Draft retained · not submitted」。之後實際按 Save，原始與提交後畫面都保留；atlas-new-work-notes-submitted.* 為提交後依據。
- native200-interactions.json 保留 Atlas 桌面與 320 寬兩次 More actions disabled：該列仍有未提交編輯。先提交該列後，完成備註操作。後續選單狀態誤判亦另記，沒有覆蓋最初失敗。
- 原生 zoom 初次保留了裝置 viewport override 的量測；後來清除 override、讀實際 Chrome 設定與 CSS viewport。早期 desktop/narrow proof 保留；最後三個尺寸的 *-native-zoom200-proof.json 是正式 720/195/160 CSS 寬、DPR 2 證據。
- Kanso 工作區離線下載在重新開頁後暫停於 368/843，按「繼續下載」後完成。較早名稱包含 completed 的截圖仍反映當下暫停／進行中畫面；最後完成依據是 kanso-workspace-fully-downloaded.*。
- 冷啟後 Kanso 原始圖片 note3、note13 的第一次查詢早於編輯器圖片就緒，first attempt 被收為失敗。等待真正圖片載入後，naturalWidth/naturalHeight 與原生下載完成；cold-originals-image-recovery.json 保留後續，不改 cold-originals.json。
- restore1-new-work-complete.json 的 Atlas URL 抓取早於 detail 導覽完成，原始檔保留。restore1-new-work-detail.json 及 atlas-restore1-new-work-final-detail.* 為實際新訓練詳情。
- restore2 的 Kanso 最初「native-complete」採集仍看到進行中的匯入面板，原始檔保留。後續已完成匯入、16 篇工作資料與 native export3 直接比較，分別在 kanso-restore2-import-finished.*、restore2-complete-work-ui.json 及 kanso-export2-to-export3-direct.json。

## 原 controller exit 1 與同 profile 恢復

21:25–21:27 UTC 最後追加圖片期間，採集器再次把插入圖片 dialog 內透明 file input 的 role 當成可點擊選檔入口，filechooser 的 rejected Promise 沒有在等待 click 前接住，原 controller 退出碼為 1。原始終端錯誤完整保存於 [controller-original-terminal-error.txt](../../../../evidence/v08/actual-cold-322/controller-original-terminal-error.txt)。

同一時刻的兩個 restore2 Chrome / runtime 隨採集器退出；自有 PID 已不存在、26380–26399 全關閉的觀察在 [controller-recovery-incident.json](../../../../evidence/v08/actual-cold-322/controller-recovery-incident.json)。兩個 active restore2 trace 尚未 stop，沒有完成 ZIP；本輪沒有補造這兩份 trace。先前已保存的 UI 截圖、全文、download completed 收據、export1/2/3 與逐值／逐 bytes 比較全部仍在。

重新啟動 Kanso 原有隔離 state / profile，產品仍開啟完整交接文件。透過 dialog 的真正「選擇圖片」button 觸發原生 filechooser，完成上傳、重新載入、原生下載、手動版本與 export4。圖片為 1000×700、25,034 bytes，下載與原始 native 輸入逐位元組相同。

恢復 trace 為 kanso-restore2-attachment-recovery-trace.zip；恢復 Chrome PID335143、runtime PID335047 均 exit 0，controller 亦 exit 0 且輸出 drain。詳見 [final-recovery-exits.json](../../../../evidence/v08/actual-cold-322/final-recovery-exits.json) 與 [FINAL-CLEANUP.json](../../../../evidence/v08/actual-cold-322/FINAL-CLEANUP.json)。

## 產品判斷上的處理

Atlas 的提交層次、窄畫面固定導覽及 Kanso 手機 Undo / Redo、版本入口都是使用中實際遇到的摩擦，已反映在對應維度。錯誤角色、選擇器、時序與採集器崩潰照實標為收集問題。原始首見數字與文字維持原封存內容；沒有以恢復成功改寫先前觀察。

## Connector 原始錯誤補充

最後透過同一 durable job 重新讀回五筆 connector 失敗，完整結果保存在 [raw-connector-failures.json](../../../../evidence/v08/actual-cold-322/raw-connector-failures.json)。其中三筆為首見截圖產生前的 FileNotFoundError，一筆為起始絕對 cwd 被拒絕；另有一筆 20:42 UTC 的 atlas-new-work-finished390.png 讀圖目標當時不存在。該圖片請求沒有被當作有效視覺證據；後續新訓練、touch 與還原後工作均有獨立成功截圖與 UI 欄位紀錄。所有同 job 原始結果保留，沒有重送失敗動作來替換紀錄。
