# Phase 2 — actual operations and native continuity

本階段接續已封存的 FIRST_LOOK.md 與 DAILY_USE.md。沒有讀取其他 review、競品或產品設計 skills。所有畫面為私有 runtime 的實際 Chrome 畫面，代表圖以 WebCodex view_image 親看。

## 測試條件

- Atlas 主帳戶 24680，新空帳戶 24681；Kanso 主服務 24690／24691，新空帳戶 24692／24693。
- frontend entries：Atlas index-BgvJsR9x.js；Kanso index-LizwbGVh.js。
- exact Chrome：/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome。
- 主 profile 與還原 profile 均在 .artifacts/actual-cold-236 內。
- Desktop 1440 × 900、DPR=1；narrow 320 × 800、DPR=1。
- 不修改產品；樣式放大只用於測量自己的測試頁面。

## 320px

Atlas：窄螢幕保持重量、次數、RPE 可見，底部導覽重排。Save 在較下方，捲動後可達；改第二組為 67.5 kg 保存成功。Kanso：側欄收合，正文可讀、可輸入；追加「手機補記：延長線帶兩條。」並重載保留。兩者 document.scrollWidth 與 viewport 都為 320。

代表證據：atlas-20-narrow.png、atlas-21-narrow-save-reachable.png、kanso-20-narrow.png、kanso-21-narrow-edited.png。

## 原生 Chrome 200%

以自己小型 MV3 extension 調用 chrome.tabs.setZoom，並讀 chrome.tabs.getZoom。200% 時實體 viewport 為 1440 × 900，頁面 innerWidth=720、DPR=2。這個原生數值與 CSS 文字測量分開保存。

最初 Kanso per-tab zoom 在 reload 後回到 1；改用原生 per-origin scope 後，重新載入仍為 2。有效的重新載入代表圖是 kanso-24-native200-reloaded.png。Atlas 原生放大下 Notes 可操作；最終重測保存前後完整 textarea 字串相同，reload 後讀到「Native 200% confirmed: rack note reviewed.」。

代表證據：atlas-22-native200.png、atlas-36-native200-persisted.png、kanso-22-native200.png、kanso-24-native200-reloaded.png。

## 另做文字 200%

此項採 computed font-size 與 line-height 的兩倍，保留原 viewport 與 native zoom=1。不是 CSS transform，也不以這組結果冒充原生瀏覽器 zoom。

| 量測對象 | 原值 | 放大後 |
| --- | --- | --- |
| Atlas 表單字級／行高 | 16px / 25.6px | 32px / 51.2px |
| Atlas H1 | 24px / 36px | 48px / 72px |
| Kanso 正文字級／行高 | 17px / 29.75px | 34px / 59.5px |
| Kanso 標題 | 35.2px / 44.352px | 70.4px / 88.704px |

首次直接 inline style 被 Kanso editor 重繪回 17px；補測以測量用 stylesheet 針對 .bn-inline-content 固定到 34px／59.5px，等待後再次量測並親看。有效的 Kanso 正文 200% 圖是 kanso-29-text200-prose-steady.png。兩產品均能完成編輯、保存與重載。Atlas reps 改成 6；Kanso 標題改「（備妥）」並追加「已點交」。

代表證據：text200-measurements.json、atlas-25-text200-all-text.png、atlas-26-text200-saved.png、kanso-29-text200-prose-steady.png，以及 interaction-log.jsonl 的 steady prose 量測。

## 鍵盤

Atlas 從 reload 後一般焦點開始，Tab 到 skip link、Enter 進主要內容，Tab 到 Notes。對話框有清楚青色焦點；短間隔連續 Tab 曾在 Close 與 BODY 間回跳。等待內容穩定後可到 textarea，鍵盤追加「Keyboard 236: saved through Tab and Enter.」，Tab 到 Save、Enter 保存，焦點返回 Notes。後續 UI 與原生備份皆確認文字留存。

Kanso 搜尋 Enter 後，焦點在 BODY。13 篇時正向 Tab 91 次才到標題，再 14 次到正文；途中經過多個導覽控制、各列選取／圖示／開啟／更多操作。完成標題與正文純鍵盤追加並重載保留。

為釐清過場影響，14 篇時再等搜尋關閉 650ms、每次 Tab 間隔 100ms，結果仍要 95 次到標題。再從相同 BODY 狀態按一次 Shift+Tab，直接到正文。原始長路徑與快速逆向路徑都保留。評價為一般程度的正向焦點順序摩擦，沒有鍵盤阻斷。

代表證據：atlas-27-keyboard-focus.png、atlas-29-keyboard-settled.png、kanso-31-keyboard-editor-focus.png、kanso-32-keyboard-edited.png、keyboard-settled-path.json。

## 原始附件與未完成記錄

Atlas 3 張原圖分別掛在 workout、exercise block、set。實際用 Workout images and videos、Images and videos for Bench Press、Images and videos for set 1 開啟，再用 Download original 下載；三份都與來源直接 bytes 相同，圖上的槓架、臥推腳位、10m 搬運路線及相關註記可讀。

Kanso 在筆記中看到 1000 × 700 場地配置圖；選取圖片後工具列可下載原圖。材料表透過原生下載取得 CSV，內容包含物料、數量、單價、負責人。TXT 原生開啟成瀏覽器文字頁，可讀 Mei／Noah 的工具清單，再由筆記下載。所有已下載格式直接 bytes 相同。

快速記錄保留「還沒整理完的想法」兩行文字、現場筆記的目的地及 original-unsaved-draft-attachment.txt。查看後關閉，不提交或移除草稿。

代表證據：atlas-32-original-preview.png、atlas-34-bench-original.png、atlas-35-carry-original.png、kanso-37-original-image.png、kanso-38-original-text.png、kanso-40-unfinished-capture.png。

## 全程序關閉與離線冷啟

1. Kanso 設定 → 離線下載 → 完整工作區 → 下載，等待顯示 14 篇、48.2 MB「已下載」。兩產品 service worker 均為 activated 且控制頁面。Atlas 已打開三張原圖、完成同步。
2. 完整關閉主 persistent Chrome context；記錄原 Chrome 子程序 PID 全部退出。
3. 結束自己的 Atlas launcher／backend 與 Kanso runtime，等待退出。原服務 PID 全退出；24680、24690、24691 全部無 listener。
4. 同一 main-profile 重新啟動新 Chrome，在 navigation 前 setOffline(true)。兩頁 navigator.onLine=false。直接載入 Atlas 現有 session URL 與 Kanso 現有 note URL 成功。
5. Atlas 第二組改 70 kg、Save、reload；Kanso 文末追加「Cold offline 236：完整重開後補記，工具先點交。」，blur、reload。兩者留存。
6. Atlas 深蹲原圖可開與下載、bytes 相同。Kanso 配置圖 complete=true、naturalWidth=1000、naturalHeight=700；CSV 可下載且 bytes 相同；原未完成草稿與附件仍在。
7. 全段離線編輯時三個服務 port 維持關閉。最後重開同一私有 state 的服務、恢復 online、完成同步與 native export。

這是瀏覽器與服務全程序關閉後的新程序冷啟。不是單純 setOffline 後保留原頁。PID、時間及 port 結果見 cold-lifecycle.json。

代表證據：kanso-43-offline-download-complete.png、atlas-37-cold-offline.png、atlas-38-cold-offline-saved.png、atlas-39-cold-original.png、kanso-44-cold-offline.png、kanso-45-cold-offline-saved.png、kanso-46-cold-draft.png、kanso-47-cold-original.png。

## 完整 native roundtrip

使用 UI 原生完整匯出，原檔直接匯入全新 state。新帳戶畫面先保存為 atlas-40-empty-account.png 與 kanso-48-empty-account.png。Atlas 透過完整備份還原的預覽與確認按鈕；Kanso 透過設定的匯入檔案。沒有資料庫複製或 API 寫入。

| 內容 | 匯出前 | 空帳戶匯入後原生重匯出 |
| --- | ---: | ---: |
| Atlas records | 92 | 92，同 IDs、data、revision、日期與關係；userId 轉為新帳戶 |
| Atlas originals | 3 | 3，全部 bytes 相同 |
| Kanso notes | 14 | 14，全部內容相同 |
| Kanso notebooks / links | 6 / 3 | 6 / 3，內容相同 |
| Kanso aliases / versions | 26 / 27 | 26 / 27，內容相同 |
| Kanso attachments | 10 | 10，IDs 與 note IDs 保留，全部 bytes 相同 |
| Kanso captureDrafts | 1 | 1，文字、目的地與檔案 metadata 相同，86-byte 附件相同 |

Kanso origin 由主帳戶 port 24690 改為新帳戶 port 24692；附件 storage path 重新配置。其餘比較結果逐欄位保存在 native-roundtrip-comparison.json。來源 20 aliases、18 versions、3 links、6 notebooks 全部原值保留。

還原後 Atlas 將 70 kg 改為 72.5 kg，Save、離開返回、reload，重新開啟原圖並下載。Kanso 在原有河岸工作坊筆記追加 Restored 236 句子，reload 後原文與新增句都在；草稿仍保持未完成。再次從 UI 開啟 PNG、CSV、TXT、版本面板。最後原生匯出確認 Atlas weight=72.5，Kanso 新句及第 28 個版本存在。

代表證據：atlas-41-native-restored.png、atlas-44-restored-edited-settled.png、atlas-43-restored-original.png、kanso-49-native-restored.png、kanso-50-restored-draft.png、kanso-51-restored-edited-saved.png、kanso-52-restored-original-image.png、kanso-53-restored-original-text.png、kanso-55-restored-version-history.png。

## 檔案與處理方式

原生輸出共有每產品三份：native-before-restore、native-after-restore、native-after-edit。全部為產品直接下載，未修改其內容。清單、欄位比對與直接 bytes 比較另存 JSON，沒有產生額外 hash／checksum／fingerprint。

interaction-log.jsonl 保留實際 JS 步驟、回應、錯誤與時間。FIRST_LOOK.md、DAILY_USE.md 原文不覆寫；後續判斷修正在 CORRECTIONS.md。cleanup.json 記錄本評估者所有瀏覽器、服務與 driver 的收尾結果。
