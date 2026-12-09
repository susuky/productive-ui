# 411 — 實測、原始失敗與交接

## 固定成果

候選：`docs/reviews/v08/actual-refinement-411/candidate/`。A／B 原構圖完整保留。來源 402、407 已封存的產品判決與資料、固定 405 Skill，以及正式 Atlas／Kanso 均未修改。

最終可接續完整工作：

- `evidence/v08/actual-refinement-411/downloads/59-final-complete-work-for-handoff.json`
- `evidence/v08/actual-refinement-411/downloads/56-final-complete-handoff.md`
- 真正空首頁開始的新工作另外完整保存在 `downloads/19-final-first-complete-work-pending.json`：河岸晨場，1 場、2 提示、3 歷史、1 草稿。其完整建立與續寫過程保留在 16–19 的 native 檔案。

主工作為 10 場、31 提示、118 歷史、4 草稿。原 407 的 109 筆歷史與 3 份草稿完整保留。411 的明確動作新增 8 筆排序／還原／取消／恢復歷史，以及 1 筆完整 LX 41 備註儲存；新增的第 4 份草稿保留下一班的待續寫內容。LX 41 儲存備註從原完整 750 字元增加為 833 字元。

## 比對方法

透過產品「資料」原生匯入與下載，再以完整 object 深度逐值比較。比較包含所有原始欄位、IDs、全文、媒體／檔名引用、提示次序、歷史、草稿、Undo／Redo 與 view。沒有加入摘要、雜湊或指紋機制。

原始 primary 為 `evidence/v08/cue-cold-407/downloads/29-recipient-b-final-whole-work.json`；原始 alternate 為 `evidence/v08/actual-refinement-402/alternate-original-complete.json`。411 的 `inputs/` 保留兩份完整副本，runtime 已與上述來源完整逐值比較。

## 完成的具體檢查

| 工作與風險 | 實際結果與證據 |
| --- | --- |
| A、B 與固定 402 使用同資料 | baseline／A／B × primary／alternate 共六份初次原生下載，全部與各自完整來源逐值相等。03–14 原圖為相同資料、相同視窗的前後比較。 |
| 空首頁真實第一份工作 | 在空白 origin 填完整場次與兩個完整提示。建立前草稿重載、建立後所有欄位、第二個提示的未完成草稿重載都逐值核對。16–19 原生檔與原圖保留。 |
| 320px 長備註原生編輯 | 原完整 623 字元輸入 Unicode 多段文字與末行；Ctrl+Z、Ctrl+Shift+Z 都比較完整值。還原後按儲存，完整 native object 與操作前相同。20–23。 |
| 排序、應用程式 Undo／Redo、取消／恢復 | 從提示開頭操作；展開的完整閱讀保留。排序後原列的視窗位置保持。完整 IDs、欄位、原歷史前綴、原草稿都核對。25–28 native 檔。 |
| 桌面完整 LX 41 編輯與待續寫 | 原生追加、Undo／Redo、關閉再續寫、重載待續寫、儲存皆操作完成。最後在 390px 選取 151–180 的非空白範圍，關閉／開啟後選取與 bodyScroll 149 保持；原圖 34。29–34 native 檔。 |
| 原生 Chrome 200% | X411 上以 Chrome 原生 Ctrl+0／Ctrl++ 調整，實際 CSS 720×450、DPR 2。原生完整編輯與還原後逐值一致。最終 painted OS 原圖：50-final、51-baseline。 |
| 兩種文字 200% | 320×568。包含根字級：root 16→32px、body 16→32px；固定 root 的模式：root 16px、body 16→32px。兩者 textarea 32px、line-height 59.2px。原生完整 Undo／Redo、末行可見、還原後完整 native equality 均通過。48／49 完整測量、原圖、原生檔保留。 |
| 最終 alternate | 完整匯入／下載與原始 alternate 逐值相同。show-1／t6 的完整 686 字元備註做原生 Unicode 追加、Undo／Redo、還原後儲存；整份工作與操作前相同。52–54。 |
| 最終交接 | 放大前完整 checkpoint → 原生匯入 → 重載 → 原生下載，全部逐值相同。交班單核對 353 個完整場次、提示、歷史與草稿文字項目。55–59。 |
| 可讀性與控制元件 | 預設頁、活動編輯器及 320px 已開啟目前提示選單，實際 rendered audit 與 axe 最終均無 findings／violations。39／40／58 完整報告保留。 |

原生 200% 下，402 textarea 自身 scrollHeight 965／clientHeight 254，外層也可捲；411 textarea scrollHeight 與 clientHeight 相同、scrollTop 0，只有既有 editor-body 捲動。文字 200% 的短畫面狀態訊息會換行，編輯區約 241px；最後一行、游標和底部動作均可讀、可操作，完整原圖 48／49 可直接檢視。

407 所做的整個 browser／server 關閉後 offline 首次導航與兩個真正空白接收端測試，仍記錄在 407 原來源。411 的檢查聚焦此次畫面、捲動、排序、原生輸入與資料保存的變更。

## 所有原始失敗

`runtime-failures.json` 保留 runtime 原始失敗；`00-file-preparation.json` 和準備文件保留 file-only 階段的工具結果。下列失敗均保留原檔，修正後另建新證據。

| 原始失敗 | 原檔與處置 |
| --- | --- |
| file-only 讀取 linked alternate 被工具拒絕 | 使用完整 407 副本準備；runtime 再與 canonical alternate 全值比對相同。 |
| file-only queued 回傳尚未完成即取值 | 原 TypeError 保留，等待相同 job 完成。 |
| 未執行的 controller 初稿有初始頁關閉順序問題 | 原 controller.cjs 保留；真正執行 controller-v2.cjs。 |
| 原型草稿狀態增加 footer 高度，末行被遮住 | 10-a／10-b 原圖、完整 native 輸入記錄保留。草稿狀態改入既有標頭，底部高度固定；22 等新圖驗證。 |
| 工具 runtime 被替換；巢狀 template literal 造成 SyntaxError | 原結果保留；錯誤在遠端寫入前發生，恢復同一 managed process，未另開 exec。 |
| 首次排序預期只列 explicit order 的兩個 IDs | 實際 renderer 還會附加第三個未列 ID。原 assertion 保留，預期改按完整顯示順序，再完成核對。 |
| 排序後原展開提示的標題離開視窗 | 原圖 25 保留；加入原列視窗位置維持，28 新圖驗證。 |
| 目前提示選單繼承淺字色，對比約 1.04:1 | 原圖 28／35、原 axe 35 保留。修正 light popover 文字色，36 及最後 58 驗證。 |
| 序號未包含在選單 accessible name | axe 35／36 保留。名稱加入可見序號，最終 39／58 驗證。 |
| 新側欄場次計數對比 4.49:1 | 原 37 報告保留，調整計數文字色，39 驗證。 |
| 標頭草稿狀態為 11px | 原 38 報告保留，改為 12px，40 驗證。 |
| 文字 200% Redo 後末行在 footer 下方 | 原圖 46、完整文字及測量保留。原生輸入版面完成後，既有 body 跟隨長欄位末端；48／49 與 native 200% 50 驗證。 |
| 部分 OS 截圖早於末端完成繪製；baseline 實體視窗殘留窄寬 | 原 43、50-baseline 保留。等待實際繪製並調整自有 Chrome 視窗後，51-baseline 完整原圖驗證。 |

## Runtime 與封存

同一 task：`bea3803ddac2424e9e8fa69160502fb4`。

唯一 managed process：`d33013a395d74508acb55f8694e4d8a7`，OS PID 2217362。19:21:45.873 UTC 開始，deadline 22:21:45.873 UTC。四個同程序 HTTP servers 使用 27780–27783，一個 headful persistent Chrome context，X411。

既有 controller 的 `close()` 會依序關閉 Chrome、HTTP servers、X411。排空與 exit code 證據另存 `05-close-handoff.md` 和 `evidence/.../close-report.json`。關閉後僅清除自己可重建的 runtime/profile；所有 source、native 檔、原圖、失敗、controller 與 replay 均保留。工作期間根分區為 75%，封存及關閉時為 76%；全程未搬往 /mnt。
