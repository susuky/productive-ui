# Phase 1 — Daily use (frozen)

本檔在 320px、200% zoom、鍵盤專項、完整關閉離線及完整匯出匯入測試之前寫入。各種遠端操作等待與工具定位修正未計作產品使用者耗時；下列保留實際流程與停止點。

## 原生資料載入

- Atlas：登入私有帳戶 Reviewer 236 → 首頁「匯入既有紀錄」→ 資料與設定 →「從完整備份還原」→ 選擇 atlas.atlas → 預覽 91 筆紀錄與 3 個附件 → 確認還原 → Today。來源偏好把介面切換為 English。
- Kanso：設定 → 匯入檔案 → 選擇 kanso.zip → 顯示已匯入 12 篇筆記並直接打開第一篇。原生包清單有 6 個 notebooks、12 notes、3 links、20 aliases、18 versions、10 attachments、1 captureDraft。

## TA-1：接續並記錄一次訓練 — 完成

1. Today 首屏發現進行中訓練與 Continue workout。
2. 進入既有低槓深蹲紀錄。日期為 2026-12-07；頁面顯示計畫 3 × 60 kg × 5 reps，已有 100 kg × 5 reps、RPE 8。
3. 點 New sets，新列沿用前一列重量與次數。
4. 輸入第 2 組 62.5 kg、5 reps、RPE 7，點 Record set 2，再 Save workout。
5. 把第 2 組重量更正為 65 kg，再 Save workout。
6. 回 Today、Continue workout，確認第 2 組為 65 kg、5 reps、RPE 7；畫面顯示 Saved locally，側欄為 Synced。

優點：入口明顯；原表格直接修改，保存回饋明確；重新進入後內容正確。數值、單位和主動作都在同一工作區。
摩擦：計畫三組與 2 / 2 Set 的分母意義需要讀者自行對照。完成一組要點組號，本次可從列首狀態辨認，但文字標籤只在可及性名稱中出現。
證據：atlas-08-continue-workout.png、atlas-09-new-sets.png、atlas-10-ta1-returned.png、atlas-11-ta2-previous.png。

## TA-2：回顧並補充既有紀錄 — 完成

1. 原記錄下方展開 View 6 previous sets，讀到 2026-12-01 的暖身與三組工作組。
2. 上次工作組為 60 kg × 5 reps，RPE 7、7.5、8；本次最新新增記錄為 65 kg × 5、RPE 7。日期、重量、次數與類型可以原頁對照。
3. 進入 Workout notes；保留原來的長篇筆記，在文末新增 Review 236 的回顧與下一次進場確認項目。
4. Save → Today → Continue workout → Notes，原文字完整保留，新增內容也存在。

優點：前次記錄可展開於同頁，不必離開正在記錄的訓練；長筆記可直接補充；回到同一內容的路徑短。
摩擦：主列 1RM 數字和首頁 Estimated 1RM 使用情境尚未由第一眼說明，若要解讀運動表現需多讀一層。此階段未把數值定義不清判成計算錯誤。
證據：atlas-11-ta2-previous.png、atlas-12-ta2-notes.png、atlas-13-ta2-reopened.png；interaction-log.jsonl 有保留原文與追加保存結果。

## K-1：建立並整理新筆記 — 完成，保留一個編輯異常觀察

1. 新增筆記，標題「十二月工具借用安排」。
2. 輸入兩句內容，追加送達時間的更正。
3. 頂端「…」→ 移至… → 十二月工作坊。
4. 所有筆記 → 開啟另一篇 → 重新開啟新筆記。
5. 再次補入 Mei 清點的句子，切換內容、重載工作區後，標題、三句內容與筆記本歸屬都正確。

優點：點新增便能開始編輯；移動對話框直接列出層級；清單容易找到剛建立的筆記。
摩擦：頂端「…」的可及性快照沒有名稱；清單項目太高，掃讀速度慢。

編輯異常原樣保留：最初以 contenteditable fill 一次輸入含換行的兩句內容，緊接 Ctrl+End、Enter 追加更正後，畫面只留下第一句與更正句，第二句消失。之後以逐字鍵入補入第二句並保存成功。這個初次觀察含自動化填入動作，接下來會以普通鍵入／貼上重現，區分實際編輯問題與輸入工具行為；目前不據此直接判定資料遺失缺陷。

證據：kanso-04-new-note.png、kanso-05-created-note.png、kanso-07-move-dialog.png、kanso-08-overview.png、kanso-09-k1-resaved.png、kanso-14-k1-final.png。

## K-2：接續既有工作與找回 — 完成

1. 從所有筆記打開「河岸修繕工作坊｜十二月計畫」。
2. 理解下一步是確認延長線與印製桌牌；在文末追加「12/8 追蹤：Mei 已確認延長線長度，下一步印製十二張桌牌。」
3. 透過「…」收藏筆記。
4. 切換新筆記，再到收藏找到原篇；重新載入頁面，新增追蹤內容仍存在。
5. 原始內文完整保留。

優點：閱讀和編輯在同一頁；收藏形成一個能重新找到的重要工作入口；自動保存不打斷工作。
摩擦：編輯後列表時間仍是 01:34，最近工作的新鮮度訊號偏弱；「…」選單涵蓋多種功能，移動與收藏需要多一步探索。
證據：kanso-10-existing-work.png、kanso-11-k2-updated.png、kanso-12b-favorites.png、kanso-13-k2-reopened.png。

## 工具操作失敗與修正紀錄

- 首次 worker 使用絕對 cwd，被工具拒絕；改用 project-relative cwd=. 成功。沒有程序在失敗呼叫中啟動。
- 初判 atlas.atlas 為 JSON，UTF-8 解碼失敗；實際為有原生 header 的二進位 bundle。UI 正常接受原檔。
- 一次 JavaScript 經 Python 傳遞時換行轉義錯誤，未執行任何 UI 動作；改用 raw string。
- Atlas「匯入既有紀錄」實為 link，最初 button 定位未命中；按實際可及性樹修正。
- Atlas「View 6 previous sets」與日期同屬同一 summary；用部分文字定位後正常展開。
- Kanso 收藏後，筆記按鈕名稱會含「已收藏」；第一次以舊名稱定位失敗，改用實際名稱。
- Kanso 頂部「…」沒有 button 名稱；從實際截圖點其可見位置，正常打開選單。
- 初期少數截圖捕捉到 Atlas 淡入過程；已另存穩定畫面。
