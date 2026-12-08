# Independent cold UI/UX verdict — actual-cold-252

## 結論

| 產品 | 分數 | Daily use | World class | 決定性理由 |
|---|---:|---|---|---|
| Training Atlas | **81 / 100** | **No** | **No** | 「Saved locally」已顯示後立即重新整理，兩次失去剛儲存的 workout note。等待儲存穩定後可以保留，但使用者無法從當下提示判斷何時可以安全離開。 |
| Kanso | **93 / 100** | **Yes** | **Yes** | 長文編輯、第二篇筆記、Undo、未送出草稿、完整冷啟動、離線續寫、原生匯出與全新還原後下一次編輯形成完整可用流程；原始附件與草稿一起保存。 |

評分依操作前封存的五項權重與門檻執行。Daily use 需至少 80 分、一般流程完成，且沒有缺乏原生復原方法的重要資料遺失；World class 需至少 92 分、Daily use 通過、日常操作沒有持續性的重大阻力，並維持桌面與手機控制品質。Atlas 達到數值門檻，仍因儲存承諾失真觸發資料保存門檻。

這是一份首次接觸指定 frozen build 的獨立判斷。封存前沒有閱讀產品實作、產品 Skill、builder 報告、前次評分或其他審查結果。僅讀取任務要求的 WebCodex 操作技能與兩個啟動輔助程式。先在 1440 × 900 和 390 × 844 擷取並親自查看初見畫面，再進行長流程。所有產品資料異動均來自可見 UI 或原生匯入；測試以原有紀錄與供給的未完成內容進行。

## 分數分解

| 評分面向 | 上限 | Atlas | Kanso |
|---|---:|---:|---:|
| 任務完成與可恢復的正確性 | 30 | 27 | 29 |
| 導覽、尋找與資訊層級 | 20 | 17 | 18 |
| 編輯效率與回饋 | 20 | 14 | 17 |
| 保存、離線、備份與還原 | 20 | 14 | 20 |
| 響應式與鍵盤操作 | 10 | 9 | 9 |
| **合計** | **100** | **81** | **93** |

### Atlas 的分數代表什麼

主要訓練流程容易理解。Continue workout、進度與紀錄內容形成清楚的優先順序；set 的數值驗證、刪除確認與 Undo delete 可正常完成。修改第一筆紀錄後，能找到第二個未完成課表、保留未執行的 planned sets，並編輯其長備註。390 與 320 的實際重量、次數、RPE、Notes 控制仍可用。

它的最大缺口是回饋的可信度。使用者已按 Save，對話框關閉，畫面明確顯示 Saved locally，這一刻的承諾應足以讓人離開或重新整理。本次兩個獨立的立即重新整理嘗試都讓新增文字消失；後續等畫面穩定、再次開啟仍沒有該段。相同流程多等待約 900 ms 後再重新整理則保留成功。這個差異直接影響日常使用判斷。

手機 Today 的 active workout 卡片占據較多第一屏空間；Today's log 既有標題的加號，又有獨立 Log your day 一列。第二個入口占用垂直空間，讓下方內容較晚出現。Workout、exercise、set 三種附件層級能維持語義，但第一次找原件時需要切換入口理解附件歸屬。這些是層級與空間分配的改善機會。

### Kanso 的分數代表什麼

Kanso 在日常寫作範圍內達到世界級門檻。桌面側欄與頂部工具列很克制，正文保有充足寬度；總覽用預覽文字幫助辨認筆記，搜尋位於自然的位置。手機底部導覽、快速記錄與既有筆記的編輯關係清楚。長文、圖片與檔案能在同一份筆記中閱讀和取用，沒有為了說明介面而擠壓正文。

最有價值的完成度出現在生命週期：未送出草稿保持未送出狀態，連同附件經過完整瀏覽器與伺服器冷啟動、原生匯出、全新還原，最後才透過儲存按鈕成為第 13 篇筆記；接著編輯這篇筆記，重新整理後仍保留。兩篇既有長文的原始全文前綴、審閱修改與離線續寫也在全新還原後確認存在。

扣分集中在回饋與次要操作的發現成本。文件切換與重新整理初期曾短暫取得先前的文字狀態，等待實際內容完成載入後才呈現最新內容；原生匯出檔始終包含正確修改。這需要更清楚的載入或同步狀態，減少「是不是退回舊版本」的疑惑。圖片下載須先選中圖片才顯示工具列；多個次要功能使用圖示入口，需要首次探索。320 與 2× 文字的快速記錄仍能輸入、Undo、選目的地與儲存，但長附件名稱截斷，完整識別成本略高。

## 關鍵問題：Atlas 儲存提示早於資料可重新載入

**嚴重度：High。影響 Daily use gate。**

重現使用原生備份還原後的既有課表 **Lower A — leave this plan unfinished**：

1. 開啟 Notes，在原有文字末尾加入審閱文字。
2. 按下 Save。
3. 對話框關閉後，讀到畫面的 **Active / Saved locally / 0 sets recorded**。
4. 立即重新整理頁面。
5. 等畫面載入完成，再開啟 Notes。新增文字消失。
6. 再等更久、再次開啟，仍然消失。
7. 相同編輯先等待約 900 ms，再重新整理，該次文字保留。

兩個立即重新整理的嘗試均失敗。成功的等待版本與失敗版本使用同一個私人還原環境、同一筆既有課表。測試新增的是明確標註審閱用途的備註行，沒有新增訓練量或虛構健康紀錄。

證據：

- [atlas-rapid-save-observation.json](../../../../evidence/v08/actual-cold-252/atlas-rapid-save-observation.json) 記錄當下 Saved locally、兩次失敗與等待版本成功。
- [fresh-restore-results.json](../../../../evidence/v08/actual-cold-252/fresh-restore-results.json) 保留原始觀察與後續結果。
- [034-next-edit-after-restore.py](034-next-edit-after-restore.py)、[035-next-edit-timing-and-created-draft.py](035-next-edit-timing-and-created-draft.py)、[036-restore-full-text-and-save-acknowledgement.py](036-restore-full-text-and-save-acknowledgement.py)、[037-settled-restore-observation.py](037-settled-restore-observation.py) 保存原始操作順序。
- 畫面 066、068、069 保存失敗與等待後成功的狀態。

改善優先順序是讓 Saved locally 僅在可重新載入的保存完成後顯示。修正驗收應包含「按 Save、看到確認、立刻重新整理、內容存在」以及「隨後完整關閉瀏覽器與私人伺服器再開啟」。這次審查沒有改動產品程式。

## 完整使用旅程

| 旅程 | Atlas | Kanso | 主要證據 |
|---|---|---|---|
| 空白私人環境原生匯入 | 91 records / 3 originals | 12 notes / 10 attachments / 1 unsent draft | 011–014、005–010、input inventory |
| 第一筆既有長內容 | 原始長 workout note 保留；既有100 kg ×5 set 可編輯 | 第一篇原有訪談長文保留，新增審閱行 | 017–021、original-before 文字檔 |
| 第二筆既有紀錄 | 未完成 Lower A，0 performed sets，planned sets 維持原狀 | 第二篇既有工作筆記可接續編輯 | 023、031–035 |
| 錯誤、更正、Undo | 無效 weight 會阻擋；改正可存；刪 set 後 Undo delete 恢復100 kg | 原文追加錯字後原生 Undo 撤回；空搜尋可清除篩選 | 020–021、029–030、071 |
| 未完成工作 | 原有未完成課表及備註保持可續寫 | 供給的未送出文字與原始附件保持草稿 | 025、032、049–051 |
| 同 profile 全冷啟動 | Browser.close、私人伺服器停止與重啟後內容保留 | 同樣完整冷啟動後草稿文字及附件保留 | cold-cycle.json、cold-results.json |
| 離線續寫與重新載入 | 離線儲存及離線 reload 後內容保留，回線後可繼續 | 離線續寫、reload 與回線後保存通過 | 052–057、offline-results.json |
| 原生匯出與全新狀態還原 | 91 / 3，第一與第二紀錄、Undo set、離線備註保留 | 12 / 10 / 1，兩篇長文、編輯與未送出草稿保留 | 058–065、native exports |
| 還原後下一次編輯 | 等保存穩定可保留；立即 refresh 暴露 High 問題 | 已還原原文可編輯；原草稿儲存為第13篇後再編輯可保留 | 066–074 |
| 原始附件 | 三張原圖皆以 native UI 開啟及下載，1200 ×800 | 原圖、CSV、原草稿附件從 restored UI 下載；原10附件metadata仍在 | 046、075、077–079、native-output-observations.json |
| 320 與2×文字實際控制 | Notes 輸入、Undo、Save 可用；320 workout controls可用 | 快速記錄輸入、Undo、目的地、Save 可用 | 028、034、036、041 |

2× 文字檢查是在指定對話框的實際文字控制上將 computed font size 放大兩倍，完成輸入與 Undo 後恢復樣式。它的範圍是所測對話框；沒有把它描述成全站瀏覽器縮放或完整 WCAG 認證。

### 原件與最終產物

Atlas 最終原生備份仍有 **91 records、3 media**。三張圖的原生下載尺寸都是 **1200 ×800**，檔名與位元組數分別為：

- squat-setup-205.png：35,551 bytes，workout session 附件。
- bench-setup-avery.png：34,982 bytes，Bench Press exercise 附件。
- hotel-carry-route-avery.png：37,775 bytes，Farmers Walk set 附件。

Kanso 還原前原生匯出含 **12 notes、10 attachments、1 captureDraft**。最終匯出含 **13 notes、11 attachments、0 captureDrafts**：原草稿經 UI 儲存為筆記，86-byte 的 original-unsaved-draft-attachment.txt 成為第11個附件。原10個附件的名稱、類型與大小均仍存在於最終原生檔。完整原長文前綴在 settled UI 逐篇確認通過。workshop-layout.png（25,034 bytes）與 material-budget.csv（309 bytes）在還原前後皆經原生控制下載。

原生檔保存在 [native](../../../../evidence/v08/actual-cold-252/native)，包括輸入檔副本、還原前匯出與還原後下一次編輯的匯出。沒有新增雜湊、校驗碼或指紋機制；原生產品格式既有欄位未被改寫。

## 初見與畫面索引

操作前的 [FROZEN-RUBRIC.md](FROZEN-RUBRIC.md) 與 extended journey 前的 [FIRST-IMPRESSIONS.md](FIRST-IMPRESSIONS.md) 保持原樣。

建議直接查看原始 PNG：

- **Atlas desktop / mobile**：013、014；**Kanso overview desktop / mobile**：009、010。
- **Atlas error / delete Undo**：021、029、030。
- **320 controls**：028、034；**2× text**：036、041。
- **cold reopen**：048–051；**offline**：052–057。
- **fresh restore and next edit**：063–074。
- **restored originals**：075、077、078、079。

各 PNG 旁都有同一畫面的 body text。截圖保持原始 native capture，沒有拼接或加工。可直接從 evidence 目錄依編號開啟。

## Runner 失敗與產品問題分開記錄

所有嘗試保留，沒有刪除失敗腳本或改寫原始 false 觀察。

- 匯入後 Atlas 語言變為 English，先前使用中文 Today 的 selector 失效；改用畫面實際名稱後繼續。
- CDP 重新連線的 viewport 變化、隱藏 coach 的 Close 名稱、重複 Save changes、Delete set / Delete set 1、Undo / Undo delete，以及再次點擊已展開選單造成收合，均屬 runner selector 或時序失誤。
- 一次 offline screenshot 超過 8 秒；已完成的 mutation 沒有重做，接續觀察同一狀態。
- Atlas Create backup 會自動下載。第一次 runner 隨後按到舊備份列的 Download，舊檔保留為 atlas-backup-list-download.atlas；改以 expect_download 包住 Create backup 後得到正確 atlas-after-review.atlas。
- Kanso 在文件 hydration 初期讀到舊文字，原始 false 結果保留。原生匯出已含所有修改；等待具識別性的實際內容後，兩篇原長文前綴、離線行與還原後下一次編輯全部通過。這與 Atlas 等待後仍缺失的立即儲存問題有不同的觀察結果。
- 圖片工具的 absolute path 讀取被 workspace path 規則拒絕；使用 task-relative path 後成功查看。這沒有影響 native browser capture。

## 執行環境與範圍紀錄

任務：45efb99b7fee4d32920174779a623de8。專用狀態、DB、media、backup、export、browser profiles 與執行紀錄均位於 Productive UI 的 actual-cold-252 私人目錄。原生瀏覽器使用25133及25137；私人產品服務使用25130–25136範圍內分配的埠。沒有使用共享19544、PID3307356，或176/177任務與程序。

Frozen UIs 來自 actual-refinement-248/atlas-dist 與 kanso-dist，沒有複製大型 dist。最後原生 inventory 時磁碟使用率65.72%。

啟動輔助程式的 source linkage 必須記錄：Atlas helper 以 /home/nvidia/ping/training-atlas 為 cwd 啟動 scripts/local-server.ts；Kanso wrapper import /home/nvidia/ping/kanso/server/index.mjs。兩者讀取實際來源，環境變數與啟動參數將所有產品資料指向本次私人狀態。審查命令沒有改寫實際 repo 程式、Git、config、env、DB 或依賴，也沒有啟停實際產品服務。

收到獨立 demo/test copy 的範圍更正後，未再次啟動來源相連的 runtime。兩組私人 runtime 將在本次封存後關閉；關閉結果另存 cleanup.json。保留的啟動腳本是本次執行歷史，後續重跑需先由擁有者提供獨立 backend copies，再改 private launch root；read-only node_modules 共用可保留。此環境範圍紀錄不改變以上產品評分。

## 重現與交付

001–040 Python 腳本保留原始 UI 操作順序；041 是原生輸出 metadata inventory。它們使用 native Chromium + Python Playwright CDP，不直接寫入 app store。重新操作需要指定自己的私人伺服器、profile與可用埠；不能把歷史啟動腳本直接指向實際產品 repo 重跑。

本目錄的 verdict.json 是機器可讀封存評分。附件歸檔包含本報告、原始腳本、截圖、文字快照、觀察 JSON 與原生輸出；私人 access-private.json、資料庫、browser profile與cache不納入交付。後續修正應另建任務與證據，保留本次封存結果。

Sealed at UTC: 2026-12-08T05:22:01.899920+00:00

Completion and exact control-label correction: see COMPLETION.md and REPRO-ATLAS.md.
