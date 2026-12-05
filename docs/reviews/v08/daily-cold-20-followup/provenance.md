# Follow-up provenance

## 時序

| UTC | 事件 |
|---|---|
| 2026-12-05 10:45:15.317560 | 獨立rubric與protocol先於第一眼UI |
| 10:45:18.995096 | 原始cold UI開啟 |
| 11:07:32.857312 | 原first-verdict／rubric／criterion-ledger／provenance凍結 |
| 11:08:36.662586 | 父工作者授權的post-freeze follow-up開始；原evidence事件流停止寫入 |
| 11:11:31.358367 | 未修改資料邏輯的Atlas20正常click→keyboard快速輸入 |
| 11:12:29.087044 | fresh登入讀回24×6/RPE9 |
| 11:12:29.166844 | 事件證據歸因：背景inert欄位沒有重量／次數input |
| 11:16:46.870522 | 原目錄post-freeze-correction及指定8個證據檔固定 |
| 11:45:35.999093 | Atlas21最終fresh登入讀回快速輸入、離線組與Undo新組 |
| 11:47:42.037303 | Kanso native Undo／Redo、原生下載重開及PNG完成 |
| 11:52:10.603000 | Kanso原生font browser regression final通過 |
| 11:53:29.674226 | 主worker驗證完成；之後關閉10個contexts與自有fixtures |
| 11:53:48.504111 | 主worker已exit0/drained，自有三ports關閉，共享七ports仍活 |
| 11:59:08.125295 | Kanso隔離候選指定note／canvas／export驗證通過 |
| 11:59:08.312476 | 隔離候選contexts／fixtures關閉，共享七ports仍活 |
| 12:02:46.046777 | 正式Atlas21／Kanso20 metadata與neutral fixture setup寫入 |
| 見freeze.json | 全部follow-up文件與manifest凍結 |

所有app source閱讀與修正都在原始first-verdict凍結之後。完整事件時序保存在 events.jsonl 與 isolated-build-events.jsonl；修正script、輸入失敗、測試失敗、原始下載、normal/2× screenshot與raw字體樣本都保留。

## 資料與輸入來源

原始日常內容是獨立自創長CJK／English訓練名稱、訓練note、原生白板文字／形狀／箭頭及長note。只在私人fictional帳號／workspace操作。Atlas使用真實local backend與private SQLite，Kanso使用真實backend的私人fixture資料目錄。

功能操作使用既有UI。白板初始化及下載重開使用真實native File import；原始中性setup允許的camera只套用初建白板一次。後續沒有注入app state完成日常工作。文字放大只調整測試用CSS。

Atlas獨立context未帶storage_state，以可見帳號／密碼表單登入同一fictional帳號。Kanso fixture沒有登入表單，新context直接連到同一私人workspace。所有auth material留在私人目錄。

## 原始分數與修正關係

原始Atlas20為75、adoption No、非設計背景世界級成果No；原始Kanso19為85、adoption Yes、世界級成果No。Atlas資料損失歸因已撤回；原分數與原決策保留為原始評分紀錄，受影響項目在post-freeze-correction明列。此次修正後沒有新分數或新採用評分。

## 共同source與建置隔離

初始dirty source按實際讀入時保存，後續patch只呈現擁有的修改。Kanso App.tsx中同時出現的expense變更沒有被反向覆寫。公開App source-after使用source-before加一行owned修正；混合完整source與未篩選diff留在私人artifacts，不列入stage manifest。

Kanso正式候選從隔離副本建置。隔離版與先前通過的note/canvas/export owned source相同，另針對正式候選重跑真實UI確認。初版隔離helper的測量錯誤與缺少建置來源依賴皆留在紀錄。

## 工具與清理

WebCodex ll1 task：93271a1c897a4fa6bebd2d3a83538cd5。

原主worker process：14301aa375194a8a8ba30ec4cca17e66，exit0，has_more=false。原私人ports38723／52173／50425已關閉；隔離成功輪34055／35609也已關閉。共享3001／3015／4310／5840／5944／5954／5964保持運作。

此子工作沒有stage、commit、push、修改Skill或接管共享服務。父工作者使用正式候選完成正常服務前端部署。
