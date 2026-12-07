# Kanso — Phase 1 獨立產品評審（cold-169）

封存時間：2026-12-07T08:35:55.301Z  
受審 build：`/home/nvidia/ping/productive-ui/.artifacts/release-integration-168/dist-integrated-actual`  
WebCodex ll1 task：`3f79bdc9a63b482e8cec418793c199e7`  
預先 rubric 封存時間：2026-12-07T07:40:18.196409+00:00；第一次 UI 接觸：07:45:52 UTC。

## 結論

**90.0 / 100。第一眼美學與長文閱讀表現成熟；完整資料遷移與真正冷啟離線工作表現很強。世界級門檻未過，日常主筆記本採用門檻也未過。**

決定日常採用的缺陷是 **全選內文後刪除，編輯器會產生一個空目標的「未命名頁面」連結**。重新起草後，這個非使用者建立的區塊仍留在文章中；Save、Reload 及備份都保留它。這是普通寫作動作，應先修正，再把 Kanso 當成每天的主筆記本。此問題在第二個全新還原環境，以單行普通文字再次重現。[原生刪除結果](../../../../evidence/v08/kanso-cold-169/063-native-clear-all-result.png)、[重新起草](../../../../evidence/v08/kanso-cold-169/064-native-rewrite-result.png)、[重新整理後](../../../../evidence/v08/kanso-cold-169/065-native-clear-bug-persists.png)。

第一次沒有設計背景的使用者，能從「第一篇筆記／開始書寫」與明確的「新增筆記」完成基本建立、寫作、搜尋和快速記錄。奶油色畫布、深綠主動作、襯線標題和規律的內文行距，讓文件有安定的閱讀節奏。桌面側欄和手機底部四個主要入口也容易理解。版本、關係與檔案插入的探索成本較高；工具對話框、關係標籤和離線狀態文案的細節，仍有日常使用會反覆碰到的粗糙處。[空白首頁](../../../../evidence/v08/kanso-cold-169/002-empty-ready-1440.png)、[完整長文](../../../../evidence/v08/kanso-cold-169/024-normal-1440-article.png)、[手機文章](../../../../evidence/v08/kanso-cold-169/028-normal-390-article.png)。

## 不變的計分與決策門檻

| 項目 | 得分 | 預先分配的子項得分 | 判斷 |
|---|---:|---|---|
| 第一眼與閱讀品質 | 17 / 18 | 階層 6/6；美學一致性 5.5/6；長文閱讀 5.5/6 | 建立入口清楚、閱讀舒適；部分次要介面細節較粗 |
| 寫作與修訂 | **15.5 / 20** | 首次插入與選取 5/5；持續編輯 3/6；Undo/Redo/Save/Reload 4/5；版本 3.5/4 | F1 全選刪除會添加錯誤區塊；F2 離線保存狀態造成疑慮 |
| 組織與找回 | 12.5 / 14 | nested notebooks 4.5/5；搜尋 4/4；links/aliases/context 4/5 | 階層、移動、搜尋及捷徑成功；自動關係標籤混入低資訊字詞 |
| 快速記錄與來源材料 | 10.5 / 12 | 發現與低摩擦 3/4；未完成草稿 5/5；media 2.5/3 | 草稿保存完整；帶附件的 capture 在離線時不能完成儲存，檔案插入流程較繞 |
| 鍵盤、手機與放大文字 | 12.5 / 14 | 鍵盤 3/4；手機 4.5/5；真 2× 5/5 | 搜尋快捷鍵有效；Escape 後焦點落到 BODY；窄螢幕與放大控制可達 |
| 資料延續、遷移、冷啟離線 | **22 / 22** | 全記錄 roundtrip 8/8；original media bytes 4/4；真正 cold 7/7；cold fresh restore 3/3 | 所需資料鏈完整完成，所有差異逐欄保存 |
| **總分** | **90.0 / 100** | | |

世界級預設為 ≥92、每項 ≥80%、硬門檻全部通過，而且主要流程沒有重大未解決缺陷。本次總分 90.0、寫作項 77.5%，且有 F1，**未通過**。

日常採用預設為 ≥80、寫作 ≥16/20、資料 ≥18/22、硬門檻全部通過，主要寫作流程不需持續排錯。本次寫作 15.5/20，**未通過**。高資料分數反映實際完成的完整備份與冷啟鏈；日常採用依照事前設定的寫作門檻判定。[原封存 rubric](rubric-sealed.md)。

## 真正完成的工作量

這是一個虛構的社區修繕工作筆記本。所有使用者資料都經產品的鍵盤、滑鼠、原生檔案選擇與下載建立。

- 四篇完整長文：「春季修繕課程｜六月工作方案」、「第一次訪談：物件與記憶」、「課後復盤與下次調整」、「如何留下可用的工作筆記｜現場版」。
- 四個自行建立的 notebooks：青杉工作室 → 春季修繕課程 → 現場筆記，以及閱讀與方法；export 另有產品自建的收件匣，合計五筆 notebook records。
- 三筆有方向的知識關係、原生建立並改名的「修繕方案」捷徑、九筆保存在 export 的標題 aliases。捷徑保存在 settings.workspaceTreeShortcuts，標題 aliases 是獨立資料。
- 原生改標題、選取段落、將 16:30 改為 16:45、Undo、Redo、Ctrl+S、Reload；手動建立版本、預覽舊版、還原舊版，再還原完整版本。完整 archive 有十二筆版本。
- PNG 場地圖、CSV 材料預算；另有 TXT 附件留在未完成 capture 中。
- Capture 的文字刻意停在「我想補問的問題是：」，destination 為青杉工作室 / 春季修繕課程 / 現場筆記。整個評審沒有按下這份草稿的儲存按鈕。
- Ctrl+K 搜尋、無結果搜尋、Enter 開啟、Escape 關閉；390×480 原生修改標題、Save、Reload；三種手機尺寸下的文章、導覽與 capture 操作。

完整文章原稿、工作量與附件保存在 [workload-sealed.md](workload-sealed.md)、[workload-articles.json](workload-articles.json)、[original-media](original-media)。實際輸入、每次原生動作、read-only DOM、結果及錯誤保存在 [events.jsonl](../../../../evidence/v08/kanso-cold-169/events.jsonl)。

## 主要產品發現

### F1 — 高優先：全選刪除會插入無效頁面連結

在全新還原環境建立「空白重寫的操作檢查」，輸入「這段文字寫完後，我想選取全部再重新起草。」，接著於內文按 Ctrl+A、Backspace。結果是「未命名頁面」，其 href 為 `/?note=`，完整 export 中的 pageLink 也沒有目標 noteId。再輸入普通的新段落，錯誤連結留在段落之前。Save、Reload 後仍存在。[E063](../../../../evidence/v08/kanso-cold-169/063-native-clear-all-result.png)、[E064](../../../../evidence/v08/kanso-cold-169/064-native-rewrite-result.png)、[E065](../../../../evidence/v08/kanso-cold-169/065-native-clear-bug-persists.png)、[原始重現完整 ZIP](../../../../evidence/v08/kanso-cold-169/native-clear-reproduction-full.zip)。

此重現只用一行文字與標準選取／刪除按鍵。第一次長文中的同一異常也保留在 baseline archive。修正版的驗收結果應是空白可編輯段落；重新輸入不產生額外 link，Save/Reload 與 Undo/Redo 保持一致。

### F2 — 中優先：預期中的離線狀態會變成紅色「同步失敗」

真正 cold offline 開啟後，最初狀態顯示「已存本機・待同步」。原生修改、保存及 Reload 成功，完整原文與新增段落都在，但工具列轉為紅色「已存本機・同步失敗」。對每天離線寫作的人，這會反覆製造需要處理問題的感覺。產品應持續區分「已存本機、等待連線」與需要介入的失敗。[保存畫面](../../../../evidence/v08/kanso-cold-169/055-cold-offline-native-edit-save.png)、[Reload 後狀態](../../../../evidence/v08/kanso-cold-169/056-cold-offline-reloaded.png)。

### F3 — 中優先：帶附件的快速記錄離線時不能完成儲存

Cold offline 的 capture 保留全文、TXT 附件與 destination，顯示「連線後即可儲存附件」，儲存按鈕 disabled。這份未完成資料在冷啟 export 與 fresh restore 中完整保留；使用者若想當下把它整理成筆記，會停在這一步。[離線 capture](../../../../evidence/v08/kanso-cold-169/057-cold-unfinished-capture.png)、[fresh restore capture](../../../../evidence/v08/kanso-cold-169/062-cold-restored-unfinished-capture.png)。

### F4 — 低優先：深層工具的語言與動作還不夠直接

關係面板出現「相關 · 相關：六月、修繕、這份」與「相關 · 相關：工作、出現、的修繕」，可操作但缺少精準的閱讀價值。原生圖片選擇後直接進文章；CSV 上傳後則留在「編輯媒體」，還要再按「插入」。這些細節增加第一次使用的探索成本。[關係面板](../../../../evidence/v08/kanso-cold-169/050-restored-links-settled.png)、[媒體對話框](../../../../evidence/v08/kanso-cold-169/018-attachment-upload-result.png)。

## 螢幕與真 2× 字級／行高

所有必要尺寸均使用 root 16px、CSS zoom 1、visualViewport scale 1。放大規則只加在 head stylesheet，逐元素將字級與數值行高設為基準的兩倍；React-owned DOM 沒有被更動。computed line-height 為 normal 的元素保留 normal，隨兩倍字級自然排版。所有數值 px 行高實測為兩倍。所有最終 settled cases 的字級不一致數及數值行高不一致數均為 0；頁面 scrollWidth 等於 viewport width。[完整量測](../../../../evidence/v08/kanso-cold-169/text-scale-matrix-final.json)。

| Viewport | 已實際看的 normal | 已實際看的 2× | 原生結果 |
|---|---|---|---|
| 1440×960 | E024 文章、E026 capture | E053 文章、E066 capture | 長文、目的地、附件、儲存／關閉可達 |
| 390×844 | E028 文章、E030 導覽、E032 capture | E029 文章、E031 導覽、E033 capture | 導覽內捷徑可原生開啟目標文章；capture 可操作 |
| 320×568 | E034 文章、E036 capture | E035 文章、E037 capture | 文章可垂直閱讀；capture 目的地與儲存仍可達 |
| 390×480 | E038 文章、E040 capture | E039 文章、E041 capture | 原生改標題、Save、Reload 完成；短視窗 capture 可操作 |

2× 下長文需要更多捲動；手機 capture 的固定高度文字區只能同時呈現少數幾行，但文字區可捲動，目的地、附件與儲存沒有被推到不可達的位置。早期 E025/E027 的 computed-font 量測處於 CSS transition 中，有 26 個尚未抵達目標值的元素；原始資料保留，E053/E066 使用 settled 量測完成確認。

共擷取 **66 張**，**實際觀看 55 張**。完整逐張清單：[screenshot-ledger.md](screenshot-ledger.md)。未觀看的 11 張為 E003、E006、E009、E013、E017、E021、E022、E023、E049、E051、E060；未用於美學評價。E043 名稱雖含 ready，畫面實際是下載中；完整下載完成證據為 E052。

## 完整原生 archive 比較

兩輪都從產品「設定 → 匯出工作空間」取得 ZIP，於全新空 data directory 與全新 profile 的空白首頁，經「設定 → 匯入檔案」還原，再經原生 UI 重匯出。每份 24 個 ZIP entries，包含 workspace.json、4 個 current documents、12 個 versions、4 篇 Markdown、2 份已存附件及 1 份 capture draft 附件。[空白第一次 restore](../../../../evidence/v08/kanso-cold-169/044-fresh-restore-empty.png)、[空白 cold restore](../../../../evidence/v08/kanso-cold-169/059-cold-fresh-restore-empty.png)。

| 原始檔 | Bytes | 用途 |
|---|---:|---|
| baseline-native-full.zip | 123986 | 完整線上工作量 |
| restored-native-full.zip | 124033 | 第一次空白環境重匯出 |
| cold-offline-native-full.zip | 124440 | 新 Chrome、服務關閉、離線編輯後匯出 |
| cold-restored-native-full.zip | 124486 | 第二次空白環境重匯出 |

比較保留所有 manifest 欄位、陣列順序、IDs、position、parent relations、全文 blocks、versions、settings、capture 與其他頂層資料，沒有刪除欄位再宣稱 equal。四份完整 current/version Yjs 資料均完整解碼；64 個解碼項目及完整 XML、節點、屬性、文字均保留。所有原始不同 byte 的位置與前後值、Markdown 完整差異也另存。**四份 ZIP 的 raw bytes 並不相等。**

### 第一次 baseline → restored 的完整差異

workspace.json 恰有 4 個欄位差異：

| 欄位 | Before | After |
|---|---|---|
| attachments[0].path | af89bdf8-3403-4f2b-9dc3-87855d200e89.png | 671362a3-c16f-4c7c-b968-9139a3effafc.png |
| attachments[1].path | cb23084c-1ab9-49c4-be19-1acdff686fe9.csv | 73c3e6a3-a2c4-4d7a-a85b-8936761adcd1.csv |
| exported_at | 2026-12-07T08:08:20.471Z | 2026-12-07T08:13:41.908Z |
| sourceOrigins[0] | http://127.0.0.1:24360 | http://127.0.0.1:24362 |

附件實體 entry 路徑隨上述 path 改名；attachment record IDs 保持原值。工作方案的 Markdown 兩個相對附件連結相應改寫，其他全文不變。該篇 current document binary 從 15196 bytes 變成 15192 bytes；完整解碼後 XML 與所有節點／屬性／文字完全一致。其餘三個 current document binaries 與十二個 version binaries bytes 全部相同。資料陣列與 position 順序相同；ZIP entry 名稱序列因附件改名而不同。容器 metadata 差異共 30 項，完整前後值在原始差異檔。[完整 diff](../../../../evidence/v08/kanso-cold-169/baseline-to-restored-full-diff.json)。

### Cold → fresh restored 的完整差異

workspace.json 也恰有 4 個欄位差異：

| 欄位 | Before | After |
|---|---|---|
| attachments[0].path | af89bdf8-3403-4f2b-9dc3-87855d200e89.png | b11e722c-dd05-4a87-813f-27187f09aed5.png |
| attachments[1].path | cb23084c-1ab9-49c4-be19-1acdff686fe9.csv | a122a019-3135-4681-a395-84e070ccb12a.csv |
| exported_at | 2026-12-07T08:16:57.800Z | 2026-12-07T08:17:53.943Z |
| sourceOrigins[0] | http://127.0.0.1:24360 | http://127.0.0.1:24362 |

Markdown 的同兩個附件連結相應改名；工作方案 current binary 同樣 15196→15192，完整 decoded document 相同。其餘 current binaries 與全部十二個 versions 的 bytes 相同。所有記錄、IDs、陣列順序、全文、版本、capture 與設定相同。ZIP 容器 metadata 差異共 35 項。[完整 diff](../../../../evidence/v08/kanso-cold-169/cold-to-fresh-restored-full-diff.json)。

Baseline → cold 的 manifest 差異另有 6 項：exported_at、第四篇 title、updated_at、list_updated_at、新增 title alias、追加的一個 paragraph block。它們與原生離線改標題／追加段落一致；第四篇 Markdown entry 隨標題更名、內容追加該段，current document 相應更新；其他記錄及既有版本保留。[完整 baseline → cold diff](../../../../evidence/v08/kanso-cold-169/baseline-to-cold-full-diff.json)。

### 全部 original media bytes

| 原始檔 | Bytes | Baseline | Restore | Cold export | Cold restore |
|---|---:|---|---|---|---|
| workshop-layout.png | 25034 | 完全相同 | 完全相同 | 完全相同 | 完全相同 |
| material-budget.csv | 309 | 完全相同 | 完全相同 | 完全相同 | 完全相同 |
| capture-doorway.txt | 287 | 完全相同 | 完全相同 | 完全相同 | 完全相同 |

PNG 在兩個還原環境與離線 UI 均可讀，naturalWidth 1000、naturalHeight 700。TXT 在 capture-drafts 原始 entry，草稿文字與目的地也逐欄一致。[還原圖片](../../../../evidence/v08/kanso-cold-169/048-restored-original-image.png)、[離線圖片](../../../../evidence/v08/kanso-cold-169/058-cold-original-image.png)。

完整資料證據：

- [完整 records、IDs、順序 inventory](../../../../evidence/v08/kanso-cold-169/complete-record-inventory.json)
- [完整 decoded current documents 與 versions](../../../../evidence/v08/kanso-cold-169/decoded-complete-documents-and-versions.json)
- [完整 decoded、逐 byte 與 Markdown 差異](../../../../evidence/v08/kanso-cold-169/complete-decoded-and-byte-differences.json)

## 真正 cold offline 的實際順序

1. 原生「離線下載 → 完整工作區 → 下載」，畫面顯示 4 篇、47.4 MB、已下載。[E052](../../../../evidence/v08/kanso-cold-169/052-offline-completion-settled.png)
2. 關閉整個自有 Chrome。當時 9 個自有 Chrome PID 全部消失，接著關閉主 runtime PID 2750503 與其 process group。24360–24363 全部 connection refused；shared 19544 可連且 PID3307356 存活。[關閉證據](../../../../evidence/v08/kanso-cold-169/cold-before-first-navigation.json)
3. 同一 profile-main 啟動全新的 Chrome process，主 PID 2814664，初始 about:blank；先 ctx.set_offline(true)，再第一次導覽到原本 24360。服務保持關閉。[原始事件順序](../../../../evidence/v08/kanso-cold-169/events.jsonl)
4. 完整文章開啟。原生把第四篇標題加上「・離線補記」，在文末新增西側門與推車測量段落，Ctrl+S、Reload；navigator.onLine 為 false，原文 1750 個可見字元完整保留，包含補記後 1805 字元。[E054](../../../../evidence/v08/kanso-cold-169/054-cold-offline-first-navigation.png)、[E055](../../../../evidence/v08/kanso-cold-169/055-cold-offline-native-edit-save.png)、[E056](../../../../evidence/v08/kanso-cold-169/056-cold-offline-reloaded.png)
5. 原生打開 capture、捷徑與原圖，完成完整離線 ZIP export。
6. 關閉該整個 Chrome；另一個全新 profile-cold-restore、空 data-cold-restore runtime 原生 import，再原生 export。搜尋開啟離線修改文章，新增段落與未完成 capture 都存在。[E061](../../../../evidence/v08/kanso-cold-169/061-cold-restored-offline-append.png)、[E062](../../../../evidence/v08/kanso-cold-169/062-cold-restored-unfinished-capture.png)

這次 cold 成功發生在第一次離線導覽；過程沒有先在線暖機，沒有以同一 browser context 重開代替 whole-browser cold。

## 硬門檻結果

| 預先門檻 | 結果與證據 |
|---|---|
| Native create/edit/save/reload 保留完整工作內容 | 通過：完整長文、選取替換、Undo/Redo、標題及內文 Save/Reload 完成。F1 是額外的重大清空重寫缺陷，反映在寫作分與日常採用判定 |
| 完整原生 export/import/re-export | 通過：完整資料與全文／版本／IDs／順序保留；所有封裝與 metadata 差異完整列出 |
| 真正未完成 capture | 通過：全文＋附件 bytes＋destination 經離開、Reload、兩輪 fresh restore 保留 |
| Whole-browser/server cold offline 與後續 fresh restore | 通過：新 process、offline before navigation、native edit/save/reload/export/restore 全鏈完成 |
| 必要手機尺寸與真 2× 控制可達 | 通過：最終 settled 字級與數值行高 2×、root16/zoom1，文章及 capture/導航操作完成 |

## 原始失敗與判讀紀錄

[完整原始 failure ledger](../../../../evidence/v08/kanso-cold-169/raw-failure-ledger.json) 保留 8 次工具／選擇器失敗，連同之前的原生命令與 traceback；原始 events、screenshots 及 ZIP 均保留。

- 初次 pipe driver 遇 stdin EOF，改用 PTY 延續；第一張 loading 畫面保留。
- 07:50:40 nested notebook option 的 accessible name 含上層名稱，exact selector timeout；按實際 option 名稱完成。
- 07:54:37 對已關閉的 dialog 讀取 timeout。
- 07:55:29 日期 regex selector 的斜線格式錯誤。
- 07:56:22 版本還原關閉了面板，緊接著的版本 button detached；重新開啟面板完成。
- 07:59:36 CSV 上傳後等待 dialog 自動關閉 timeout；畫面需要按「插入」，原生按下後完成。
- 08:12:22 fresh runtime 未 ready 時第一次 navigation connection refused；KANSO_READY 後開啟空白首頁。這發生在線上 restore setup，正式 cold 的首次離線 navigation 成功。
- 08:13:27 import 直接完成並關閉 dialog，讀取已關閉 dialog timeout。
- 08:18:23 搜尋 Enter 後立即讀到舊頁／element detached；等待目標 URL 後，離線補記的全文出現。
- CDP insert_text 直接含換行時先只留下首行；分類為輸入驅動方式差異，逐段 Enter 輸入完整文章。一般系統剪貼簿貼上未測。
- 08:18 的額外 connector exec 被 “Too many running processes” 拒絕；使用既有 driver 執行同一個唯讀 archive parser，exit0。
- 初期兩個 1440 字級量測遇 CSS transition；原檔保留，settled E053/E066 完成精確量測。

## 範圍、封存與清理

評價依據為實際 UI、原生操作、read-only DOM 與完整 export。沒有讀 Productive UI Skill、README、builder report、其他 review、舊分數或 application implementation source。完整 Yjs export 解碼使用共享 read-only dependency `/home/nvidia/ping/kanso/node_modules/yjs`。未直接注入使用者資料或 storage，未用 application API 代替原生 UI，未新增 hash/checksum/fingerprint。

所有自有 Chrome、runtime、profiles 與 runtime data 已清除。24360–24363 全部關閉，shared19544/PID3307356 保持，根分割區使用率 **71.882%**。[最終清理證據](../../../../evidence/v08/kanso-cold-169/cleanup-final.json)。完整 evidence、原始附件、reviewer driver 與解析腳本留存。

**Phase 1 已封存。Phase 2 等待 revision 指令。**
