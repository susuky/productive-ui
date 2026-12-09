# Skill374 — 完整候選與可用成品

## 交付

唯一候選是 after/ 的完整 60 檔 Skill；成品是 .artifacts/skill-refinement-374/after/，包含完整 app、字體、原始輸入、final native 與相符 runtime。中立入口為 [NEUTRAL-ENTRY.md](NEUTRAL-ENTRY.md)。

本輪採用 Folio。獨立視覺 review377 的原判斷完整保留：Folio 7.6，Instrument 7.4；Folio first look 8.4、active composition 8.0。這是早期選向評分。後續修正記錄實際差異，沒有另造分數。來源為 ../soundings-visual-cold-377/report.md。

所有改動都在 Skill374 的三個指定目錄；shipping、git 與其他人的封存結果維持原樣。

## Skill 實際改了什麼

| 檔案 | 359 bytes | 374 bytes |
|---|---:|---:|
| SKILL.md | 15290 | 13545 |
| references/art-direction.md | 16184 | 9237 |
| references/frontend-engineering.md | 24053 | 24229 |
| references/interaction.md | 20341 | 20963 |
| references/reference-examples.md | 8627 | 6604 |
| references/typography.md | 7102 | 7735 |

其餘 54 檔逐檔與 before 完全相同。before 的 60 檔與指定的 Skill359 after 完全相同。核心縮短 1745 bytes（11.4%）。完整檔案對照在 evidence/v08/skill-refinement-374/skill-file-comparison.json。

### 參考選擇與視覺決策

核心、art-direction 和 reference-examples 改成按決策選來源：行為參考解決選擇、修改、返回與交接；craft 參考須有出色的實際工作畫面、主體或字體關係。領域來源負責數值與圖義，另外選能提高視覺標準的來源。核心要求先看相同完整內容的 read/edit 兩方向，再擴大矩陣。

art-direction 刪掉重複的暖紙書架／登記桌示例，以可轉用的工作物件構圖取代：測量比較、選中記錄、文件、發票與時間安排。修正直接進入原欄位、原記錄和原儲存流程。沒有新增獨立的品牌橫幅或次要工具列。

本輪來源保留了實際操作：Minutes 的引用與前後文、Vesper 的注意項目篩選，以及 Pulse 的跑步工作明細。IBM Plex 提供正式字體檔及授權。Pulse 是後續 craft 校準；沒有把它寫成早期選向前已完成的操作。Dispatch 的初始工作畫面已保留，Python 按鈕的工具逾時也保留，報告沒有把該切換算成完成。

字體指引現在要求使用真實檔案與支援的字重，等待載入後查看實際 rendered fonts，包含 mixed-script 與原生輸入框的文字。成品載入 Plex Sans Regular/Medium、Sans Condensed Semibold、Mono，保留 OFL。CDP 在標題、讀值、筆記及 textarea 的 UA shadow 中證明實際使用 Plex；中文實際使用 Noto Sans CJK TC 系統 fallback。證據：actual-painted-fonts.json、font-assets.json。

### 361／364 採用扣分對照

| 原觀察 | 374 的具體位置與改動 | 保留的範圍 |
|---|---|---|
| 361 coherence/adoption cost 12/15；364 指引與驗證成本 10/15 | 核心與兩份構圖／參考指引刪重；核心明確按當前決策開 reference，先用早期工作畫面選向 | 完整 60 檔的專門能力仍保留，工具 API 未重造 |
| 361 craft 16/20、first look 7.5；364 視覺語言熟悉 | 行為與 craft 來源分工、實際載入與 paint 的字體、主體進入 active editor；完成兩個不同構圖 | 361 的90分、364的91分與各自採用分數完全保留；374尚無新的產品總分 |
| 361 native Undo、延遲回覆、放大控制項需要實作者判斷 | interaction 與核心改為提交物件／全文快照、保留較新文字、實際 paint；本輪真實延遲服務重播 | 仍由實作者檢視圖像與輸入行為，沒有新增通用驗證層 |
| 364 閱讀返回歸零、接手多一步、完成後舊 copy 仍 Review | 既有 select/stash/restoreRead、Continue draft、source-copy completion 和 History；兩次真空接手實際操作 | 完整來源文字留在 native 與 History，並保留另外一端 pending |
| 361／364 都願主用但保留 Impeccable／Jakub | 改的是此輪實際缺口：工作畫面的 craft、字體與採用閱讀成本 | 兩位原本的採用選擇不改寫。平台、專門輸出與公開安裝流程由既有能力／其他工作負責 |

兩位原報告都已判定本次任務不需要人類設計師介入；本輪保留這個已通過判斷。361 的 autonomy 16/20 指向實作者判斷與未達其 world-class 門檻，沒有改寫成需要人類接手。

## 成品與 matched benchmark

Instrument 使用深色的三筆同尺度水尺比較；Folio 使用選中觀測帶、放大的實際讀值與開放筆記區。最早的兩方向各有 1440、390、320 的 read/edit 畫面，使用相同完整原文。三筆觀測保持離散，沒有補曲線或數據。

選向後修正了 320px 的讀值／標題寬度、編輯區的剩餘視窗分配，以及 Download 的位置與文字。Download day 收進既有 ⋯；主要 Edit/Save 使用清楚的動作色。清單的短比較線仍以共同 0–4m 尺度表達三個原值。

| 普通編輯 | 364 before 編輯區高度 | 374 after 編輯區高度 | after Save 底緣 |
|---|---:|---:|---:|
| 1440px | 352.00px | 530.73px | 882px |
| 390px | 288.00px | 614.00px | 832px |
| 320px | 288.00px | 514.50px | 728px |

以上以完全相同 native、視窗、選中觀測、正常字級比對。輸入證據：matched-inputs.json；36個 read/edit 對照的原始量測及畫面在 matched-matrix/。手機清單的針對性重播在 final-replay/。

手機讀到 400px，回清單再回同筆：before 400→0；after 400→400。證據：mobile-400-reading-return.json。

兩種文字 200% 保留完整原始樣式量測，包含 root 與 body 模式。after 的 320×740 Save 底緣為728，390×844為832，1440×900為882。首輪文字折斷與清單重疊的圖均保留，修復後清單沒有橫向溢出。

原生 Chrome 200% 由 Xvfb374 的實際 Ctrl+ 加號啟動：1440×900 / DPR1 變為720×450 / DPR2，visualViewport scale和CSS zoom都是1。首輪編輯區53.62px、文件高515px；短視窗編輯收起既有總覽後，編輯區260px、文件高450px，Save底緣432px。原生 Tab→Read→Save→Enter 成功，未改內容保存的完整 native 前後相同，焦點回 Edit。完整瀏覽器畫面：screens/native-chrome200-final-browser.png。

list、read、edit、history 的 axe 最終重播為0 violations。該輪工具另指出返回連結觸控區22.5px，已將原連結高度改為44px；最後可見狀態的重播另存 final-visible-check.json。短手機390×480的筆記末端與Read/Save也實際操作並保留畫面。

## 完整工作與資料

已經實際完成：

- 未修改保存、修改後復原、原生文字 Undo/Redo。
- 保存修訂→Undo→修改另一筆→回來Redo。
- 兩個獨立 browser client 各自保留 pending，並收到另一端已保存全文。
- 同欄競爭修改，完整保留本端文字與另一端已保存版本，再保存合併內容。
- 暫停自有服務5秒：保存回覆到達後保留同欄較新文字；切到另一筆後保留另一個editor及其新全文。
- 實際移開自有runtime目錄造成寫入503；原輸入與Save入口保留，恢復目錄後同入口重試成功。
- 兩個真正空白runtime/profile，兩次UI匯入後的完整native匯出逐值相同；中間加入並保存新的工作。
- 完成接手後，來源copy仍保留全文，History標示完成，主動作回到Edit note；第二端另外留下新待續全文。
- 三筆完整read/editor/history讀回；原始8檔直接byte比對相同，原始note、history、workingCopies與actionHistory均保留。

首輪完整native匯入為 144098 bytes，原本互動 fetch 的 keepalive 導致請求在到達服務前失敗。已用普通互動請求處理完整匯入／保存；首個失敗輸入、空白runtime、原碼和畫面留在 first-failures/。frontend-engineering 的原有整庫轉移段落補入此具體傳輸限制。

原始輸入包含三筆文字觀測、歷史及未完成筆記，沒有附加圖片／音訊／二進位媒體檔。照片相關描述完整保留在原文中。新加入的四份字體檔與授權是實際可用資產。

完整資料證據：complete-ui-readback.json、complete-value-retention-final.json、two-empty-restores.json、downloads/ 內每次實際輸出。最終 native 與 runtime 逐值一致。

## Whole-cold 與封裝

先正常關閉全部 browser contexts、完整瀏覽器、自有day servers及Xvfb，保存所有退出碼；再用相同完整profile重啟瀏覽器與本機day service。外網HTTP(S)代理在首次導航前就指向不可連線端點，實際IBM公開頁請求得到ERR_PROXY_CONNECTION_FAILED；loopback保留給本機服務。

Chrome for Testing 159 相容流程的冷啟第一份完整native與關閉前逐值相同，另一端完整pending可讀。接著在中午筆記新增雙語續作、Save、reload、完整匯出，全部相符；原有workingCopies逐值不變。字體與app資產從本機服務載入。這個app的離線路徑就是本機服務重啟後的工作路徑。

第一個close等待25秒時，完整trace還在寫入；同一操作在31.702秒完成，隨後closed:true、Node正常exit0。沒有重送close。297MB完整工作trace保留；冷啟的完整操作碼、逐值輸出、各尺寸read/edit畫面與browser日誌保留於actions.jsonl、whole-cold-offline-result.json、screens/final-*及browser-cold159-controller.log。證據：whole-cold-closed.json、whole-cold-restarted.json、whole-cold-offline-result.json、cold-close-first-wait.txt。

本輪首錯索引位於 evidence/v08/skill-refinement-374/first-failures/index.md。最後自有程序的正常關閉與managed controller drain紀錄由 runtime-closed.json 和最終工具結果提供。

### 瀏覽器版本與保留的冷啟首錯

首輪完整關閉後，以 Google Chrome 152.0.7977.82 開啟相同 profile。頁面、API 與四份字體已從本機載入；10:09:43 UTC 在第一次 UI Download 交付檔案時，browser context 關閉，download.saveAs 回報 Target page, context or browser has been closed。事件、原始 controller/stderr 輸出和 profile-main 均保留。當時 runtime 與關閉前逐位元相同，尚未送出新工作。原控制器沒有輸出 Chrome 子程序退出碼；其 Node 控制器在已觀察 context 關閉後正常結束，exit 0。

依指定只做一次 Google Chrome for Testing 159.0.8154.6 相容流程：先正常結束首輪本機服務與 Xvfb，將同一完整 profile 複製到 profile-cold159，再重啟本機服務、Xvfb 和 159。外部 HTTP(S) 在首次導航前封鎖。本次 UI 下載、完整還原狀態、新工作保存、reload、再下載全部完成，6 個全文／全庫比對均為 true；159 的完整 browser stderr 與最終退出記錄另存。沒有更動成品下載實作，也沒有擴大崩潰測試。

來源：cold-browser152-failure.json、cold-first-download-state.json、browser-cold-controller.log、cold159-restarted.json、browser-cold159-controller.log、whole-cold-offline-result.json。152 的失敗與 159 的通過分開保留。

### 控制器傳輸與重播

既有 managed Python controller 持續使用同一 process。stdin 累計長度達上限時，WebCodex 回傳 ValueError / INVALID_ARGUMENT：Terminal command input exceeds 64 KiB；該命令沒有送達。後續以短檔名完成凍結與文件；連10字元入口也達到同一累計上限後，先正常EOF結束原controller，觀察exit 0且has_more=false，再啟動唯一有界收尾程序，完成既有資料包裝層比對及自有子程序關閉。完整拒絕收據保留在first-failures/stdin64k-rejection-final.json與stdin64k-ten-character-rejection.json；沒有使用stdin旁路。

## 檔案入口

| 內容 | Repo相對路徑 |
|---|---|
| 唯一完整 Skill | docs/reviews/v08/skill-refinement-374/after/ |
| 原始359完整 Skill | docs/reviews/v08/skill-refinement-374/before/ |
| 中立 reviewer entry | docs/reviews/v08/skill-refinement-374/NEUTRAL-ENTRY.md |
| 完整成品、輸入、native、runtime | .artifacts/skill-refinement-374/after/ |
| 原始364完整成品 | .artifacts/skill-refinement-374/before/ |
| 第一輪完整成品 | .artifacts/skill-refinement-374/first-working-source/ |
| 實際操作與建置步驟 | evidence/v08/skill-refinement-374/actions.jsonl；.artifacts/skill-refinement-374/steps/ |
| 完整操作輸出／trace／畫面 | evidence/v08/skill-refinement-374/ |


## 最終 runtime 映射與程序關閉

runtime 的頂層是 day、copies、actions。native day 的一般欄位取自 day，workingCopies 取自 copies，actionHistory 取自 actions。依原服務與既有freeze26的匯出關係逐值比對，一般欄位、workingCopies、actionHistory以及完整native四項都為true。最後附加的觀察曾把整個runtime容器、以及單獨day欄位拿來直接比較native，得到false；原結果和首次assert失敗保留。完整資料沒有改動。證據：final-runtime-shape.json、final-runtime-export-map.json、first-failures/runtime-closed-before-export-map.json。

原managed controller正常EOF後為exit 0、has_more=false；收尾程序看到自有Node、day server與Xvfb PID均已不存在，沒有再對它們送signal。它們的這次個別退出碼未由原controller收集；先前完整關閉的各程序退出碼仍保留。最後已觀察原Chrome PID與兩個自有profile的程序狀態，結果在runtime-closed.json。冷啟的完整操作碼、全文輸出、畫面與stderr均保留；最後沒有新增冷啟trace zip。
