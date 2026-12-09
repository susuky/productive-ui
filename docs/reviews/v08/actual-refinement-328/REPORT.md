# Kanso 328 — 建造結果

## 交付

候選採用 A 方向：深綠索引區、連續紙面、較鮮明的標題層級。手機「格式」「版本」沿用既有頂部操作列，Undo／Redo 直接並列。完整 source、dist、啟動工具與原生輸入已封存，中立入口為 [REVIEWER-START.md](REVIEWER-START.md)。

施工基底為完整 frozen Kanso 323；設計與驗收採固定 Skill321 的 59 檔版本。原始 14 篇筆記、6 個筆記本、3 個關聯、26 個版本、10 個附件、未完成草稿及草稿原檔在新工作與離線流程後均保留。完整比較見 [原始資料延續](../../../../evidence/v08/actual-refinement-328/original-to-offline-export1.json)。

最後工作區包含 16 篇筆記、37 個版本、12 個附件與原草稿。第二個空白環境還原後，17 個業務區段的所有欄位相同，66 份文件 CRDT、版本、附件及草稿載荷直接 byte 比較相同。[完整比較](../../../../evidence/v08/actual-refinement-328/empty-two-full-equality.json)

## 方向選擇與介面

A 與 B 都是可運作的完整 workspace，皆透過真實 UI 匯入同一份完整原生 ZIP，操作原文、附件、版本與兩種主題；比較畫面涵蓋 1440、390、320×568。

A 保留筆記本與清單的連續導覽，深綠索引區形成清楚的產品辨識，正文保持安靜且有完整的閱讀寬度。B 將索引上下堆疊、正文置於居中的紙頁框內；桌面較像目錄與單頁，筆記本的可見範圍縮小，手機額外頁框消耗正文寬度。A 在長文、編輯、版本與原檔之間的連續性較好，因此先封存 A 的選擇，再完善其操作。[方向判斷](DIRECTION-DECISION.md) · [A/B 與前後畫面](BEFORE-AFTER.md)

參照 Minutes 的 [來源頁](https://ui.oiloil.org/en/works/minutes/)，並在其 [可操作範例](https://oil-ui-gallery.vercel.app/works/minutes/live/index.html) 實際操作，點開文字所連結的原始來源，觀察主文與來源如何保持上下文。相應原始截圖為 reference-minutes-*；採用的是「閱讀時容易回到原始內容」這個互動原則。

| 操作 | 基底觀察 | 候選實際操作 |
|---|---:|---:|
| 手機 Undo → Redo | 4 次觸控，需重開選單 | 2 次觸控，Redo 持續可見 |
| 開啟版本 | 2 次操作 | 1 次操作 |
| 手機開啟完整格式選單 | 需先發現編輯工具列 | 頂列 1 次觸控 |
| 鍵盤開啟格式後按 Tab | 首次候選跳回內文 | 修正後進入第一個格式命令「斜體」 |
| 次要功能的獨立新列 | — | 0；入口留在既有操作列 |

依據：[基底操作計數](../../../../evidence/v08/actual-refinement-328/baseline-action-counts.json)、[兩方向操作結果](../../../../evidence/v08/actual-refinement-328/direction-interaction-comparison.json)、[鍵盤焦點](../../../../evidence/v08/actual-refinement-328/format-native-keyboard-complete.json)。

## 完整內容與日常工作

原有 14 篇完整內文以 UI 逐篇閱讀、捲動至末端；26 個版本共 38 頁均實際開啟。10 個原始附件透過原生下載取得，保留 Browser.downloadProgress 的 completed.filePath 並讀回實際檔案。未完成草稿的完整文字與原始附件也經 UI 開啟。[完整閱讀紀錄](../../../../evidence/v08/actual-refinement-328/original-ui-complete-reading.json) · [原檔 bytes](../../../../evidence/v08/actual-refinement-328/original-download-bytes.json)

第一篇新工作「工具保養夜｜場地、教學與交接安排」包含 1,312 字原稿、原生貼上與鍵盤修訂、標題格式、原圖、手動版本、版本還原，以及指向原始場地計畫的關聯。再以手機觸控完成 Undo／Redo，重新載入確認完整值。[新長文](../../../../evidence/v08/actual-refinement-328/new-long-native-keyboard.json) · [觸控與版本還原](../../../../evidence/v08/actual-refinement-328/new-touch-version-restore.json)

第一個空白環境匯入後，另完成 1,144 字「工具保養夜｜第一場回顧與下一場決策」，加入完整後續安排、原圖與新版本，實際操作鍵盤和觸控 Undo／Redo，再匯出。第二個空白環境實際閱讀長文、兩個新版本、開圖與下載原檔，原草稿的完整 UI 值也相同。[空白1新工作](../../../../evidence/v08/actual-refinement-328/restore-one-complete-new-work.json) · [空白2閱讀](../../../../evidence/v08/actual-refinement-328/restore-two-ui-and-originals.json) · [草稿完整值](../../../../evidence/v08/actual-refinement-328/restore-two-draft-readiness-recovery.json)

## 放大、鍵盤與可讀性

兩種文字放大模式均在 320×568 實際輸入、觸控 Undo／Redo，並回到操作前的完整文字；分別涵蓋 root 字級一起放大與 root 保持原值。[文字200%操作](../../../../evidence/v08/actual-refinement-328/text200-native-edit.json)

原生縮放經 chrome://settings/appearance 的 Page zoom 選擇 200%，保留設定頁畫面。1440×900 對應 720×450 CSS；390×844 對應 195×422 CSS；320×568 對應 160×284 CSS，DPR 為 2。後兩者 Chrome 回報 outerWidth=500，Browser window bounds 與截圖／screen 分別為 390／320；所有原值完整記錄。[1440結果](../../../../evidence/v08/actual-refinement-328/native200-validated.json) · [390/320最後操作](../../../../evidence/v08/actual-refinement-328/native200-final-interaction.json)

原生 200% 下可開分頁、格式、版本；320 的真實輸入、Undo、Redo 成功。320 的幾何量測將三個浮動工具列按鈕算為祖先裁切，記錄 44px 中 14.08px 可見；原生截圖呈現完整工具列，實際 Undo／Redo 可完成。保留這個量測與繪製差異，沒有把它寫成全幾何通過。

修改後的正文工作區 axe audit 在三種尺寸均為 0 findings。完整頁面仍有兩類既存觀察：搜尋按鈕的可見文字與 accessible name 不一致，以及目前筆記頁缺少 h1（標題是 input，新文的第一節採 heading2）。完整 light/dark audit 均保存於 final-full-*-axe.json。

## 離線缺陷、修正與冷啟

首次冷啟時沒有建立完整離線包：長文、已讀版本與原圖可用，但未讀過的新自動版本不可開啟，原生離線匯出提示先下載完整工作區。原始失敗、完整新文值、版本值、草稿值與下載失敗收據均保留。

接著透過原生「離線下載 → 完整工作區 → 下載」，畫面顯示 15 篇、已下載。整個 Chrome 與 server 關閉後再冷啟，未讀過的版本仍無法開啟。定位到離線 manifest 沒有列出版本清單與逐版內容端點，遂在自有 server/search-workflows.mjs 加入版本清單、逐版內容、版本引用的歷史附件與估計 byte 數。這是本輪唯一資料流程修正。[兩次失敗與恢復](INCIDENTS.md)

修正後再次用原生入口完成完整下載，正常關閉 Chrome 與 server，確認 PID 不存在、app／preview／CDP 端口關閉。相同 profile 在 about:blank、第一次導覽前設為 offline；後端維持關閉，重新開啟完整新文，9 個版本共 16 頁全部可讀。繞過 Service Worker、停用 cache 的同頁 unique no-store 請求實際得到 net::ERR_INTERNET_DISCONNECTED。[冷啟證據](../../../../evidence/v08/actual-refinement-328/fixed-whole-cold-offline-proof.json)

navigator.onLine 保留原值：about:blank 為 false，導覽後回報 true，實際探測仍失敗。離線再完成新段落、Undo／Redo、reload，原生匯出1為 342,628 bytes。[離線完整工作](../../../../evidence/v08/actual-refinement-328/fixed-cold-complete-work.json)

日常離線準備步驟：完成工作後開啟「離線下載」，選「完整工作區」，按「下載」或「更新下載」，等到「已下載」再離線。版本與附件隨這次下載保存至本機。

## 兩次真正空白還原

兩個 state/profile 在開始前均不存在。原生空白匯出各為 673 bytes，包含預設收件匣；notes、versions、attachments、drafts 均為 0。

| 階段 | 原生輸入 → 輸出 | 完整比較 |
|---|---|---|
| 空白1還原 | 342,628 → 342,651 bytes | 17 業務區段相同；62 載荷逐 byte 相同 |
| 空白1完成另一篇新工作 | 15 → 16 篇；35 → 37 版本 | 所有既有資料與62載荷維持相同 |
| 空白2還原 | 380,336 → 380,354 bytes | 17 業務區段相同；66 載荷逐 byte 相同 |

ZIP 中的 exported_at 與 sourceOrigins 依匯出時間與私有 origin 更新，另列於比較檔。原檔與 CRDT／版本 bytes、全文、關聯、別名、設定、草稿逐項比較。[空白1](../../../../evidence/v08/actual-refinement-328/empty-one-full-equality.json) · [新工作延續](../../../../evidence/v08/actual-refinement-328/restore-one-new-work-preservation.json) · [空白2](../../../../evidence/v08/actual-refinement-328/empty-two-full-equality.json)

29 次完成的原生下載均有 completed.filePath 收據與實際檔案讀回；未準備完整離線包的那次匯出失敗也保留。第二還原的原圖為 25,034 bytes、草稿附件為 86 bytes，均與原始檔直接相同。

## 建置、封存與交接

7 個檔案有產品實作變更，完整差異見 [IMPLEMENTATION.patch](IMPLEMENTATION.patch)。Vite 使用 --configLoader native，自有 root/dist/cache；TypeScript 與最終前端 build 成功，離線 manifest 額外以 Node syntax check 與真實完整下載／cold 驗證。正式 apps 保持唯讀。

封存 archive 為 49,719,610 bytes，含 1,401 個 entries：kanso-source、kanso-dist、review-tools、portable Vite config。原始 native input 269,689 bytes 與 frozen323 輸入直接相同。另保存本輪最終完整工作區 kanso328-complete-workspace.zip，供接續工作。

[全部證據索引](EVIDENCE-INDEX.md) · [結構化 metrics](../../../../evidence/v08/actual-refinement-328/metrics.json) · [首次失敗與恢復](INCIDENTS.md) · [清理](CLEANUP.md)
