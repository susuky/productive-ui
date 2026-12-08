# Independent actual product review — 236

評估日期：2026-12-08。評估者：actual_cold_236。

## 結論

**Training Atlas：85 / 100，願意日用：Yes，世界級：No。**

它已是我願意用來記錄個人訓練的產品。首屏把繼續訓練放在正確位置，重量、次數、RPE 的同列輸入有效率，前次工作組能在原頁展開。這次完整離線冷啟與原生移轉也讓我願意把完整紀錄放進去。最需要改善的是計畫進度的表達，以及輔助資訊與操作細節的視覺清晰度。

**Kanso：84 / 100，願意日用：Yes，世界級：No。**

我願意用它保存與接續長篇工作筆記。文字閱讀舒服，新增、歸檔、收藏和自動保存順暢，原始附件、版本與未完成草稿可以完整帶走。日用時我會把清單排序設成「最近更新」，並使用本輪已驗證的一次 Shift+Tab 進入正文。清單密度與正向鍵盤路徑仍會反覆增加找內容的成本。

兩者完成本輪所有核心工作。世界級門檻依原協定為總分至少 90、視覺與日常互動各至少 9；兩者在這兩項都尚未達到該水準。離線與資料保存的高完成度已反映在「工作延續」分數，視覺分數依實際畫面獨立判斷。

## 封存 rubric 與分數

| 維度 | 權重 | Atlas / 10 | Kanso / 10 |
| --- | ---: | ---: | ---: |
| 第一眼與視覺品質 | 25 | 8.2 | 8.5 |
| 日常任務與互動品質 | 30 | 8.4 | 8.3 |
| 資訊理解與資料組織 | 15 | 8.1 | 8.2 |
| 不同視窗與鍵盤使用 | 15 | 8.6 | 7.8 |
| 工作延續與資料搬移 | 15 | 9.5 | 9.5 |
| 加權結果 | 100 | **85.0 → 85** | **84.4 → 84** |

權重、共同錨點與任務成功條件均在接觸畫面及資料前封存。先完成第一眼和兩項普通工作，再做視窗、鍵盤、附件、離線及移轉。沒有讀取歷史 review、競品、設計 skills、repo README 或他人評分；使用的是中性原生資料與私有 runtime。第一輪文件原樣保留，後續更正在本文與 CORRECTIONS.md。

[原封存協定](sandbox:/home/nvidia/ping/productive-ui/docs/reviews/v08/actual-cold-236/PROTOCOL.md) · [第一眼原始觀察](sandbox:/home/nvidia/ping/productive-ui/docs/reviews/v08/actual-cold-236/FIRST_LOOK.md) · [普通工作原始觀察](sandbox:/home/nvidia/ping/productive-ui/docs/reviews/v08/actual-cold-236/DAILY_USE.md)

版本：Atlas /assets/index-BgvJsR9x.js；Kanso /assets/index-LizwbGVh.js。兩個 frozen dist 都複製到評估者私有目錄。所有產品操作限於自己的 state、profile 與 loopback ports。

## Training Atlas：使用價值與評分依據

### 第一眼與日常實用性

首頁有明確的進行中訓練卡與 Continue workout；我不需要先選資料類型或尋找今天的工作。訓練頁的數值表格排列有秩序，修改已填欄位很直接。最有價值的細節是前次工作組就在正在填的運動下方：我能比較 12 月 1 日的 60 kg × 5、RPE 7／7.5／8，再補上自己的回顧，不必離開目前訓練。這些決定支持日常互動 8.4 分。

暗色背景與亮青色形成清楚主次，數字層級也有辨識度。輔助字、細線與較小的次要入口偏輕；首頁的寬幅構圖和訓練頁較窄的置中內容有明顯差距。畫面有效、整齊，但微小操作與狀態的處理還沒有達到每處都自然的程度，因此視覺為 8.2。

[載入資料後首頁](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/actual-cold-236/atlas-07-loaded-first-look.png) · [前次工作組](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/actual-cold-236/atlas-11-ta2-previous.png)

### 自選的兩項普通工作

| 工作 | 實際完成內容 | 結果 |
| --- | --- | --- |
| TA-1：接續訓練、記錄並更正結果 | Today → Continue workout → New sets；新增 62.5 kg × 5、RPE 7，Record set 2 → Save workout；更正成 65 kg，再離開返回 | 欄位、日期與完成狀態可辨識，修正有保留 |
| TA-2：回顧近期訓練、補充下一步 | 展開前次六組，讀取暖身與三組工作組；Workout notes 追加回顧及下次進場確認事項，Save 後重新開啟 | 原始長筆記與新增文字均保留 |

後續跨條件編輯沿用同一筆新增組：320px 改 67.5 kg、文字放大改 6 reps、冷啟離線改 70 kg，空帳戶還原後改 72.5 kg。最終原生再次匯出顯示只有該組的 weight、revision、updatedAt 隨最後修改更新。這條連續工作鏈支持工作延續 9.5 分。

[普通流程紀錄](sandbox:/home/nvidia/ping/productive-ui/docs/reviews/v08/actual-cold-236/DAILY_USE.md) · [還原後穩定畫面](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/actual-cold-236/atlas-44-restored-edited-settled.png) · [原生直接比對](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/actual-cold-236/native-roundtrip-comparison.json)

### 成立的卡點

**計畫三組與「2 / 2 Set」的分母需要自行解讀。** 重現路徑是打開目前低槓深蹲，新增並完成第二列；頁面同時顯示 Plan · 3 × 60 kg · 5 reps 與 2 / 2 Set。後者描述現有列的完成比例，容易在快速掃視時被讀成整份計畫已完成。這是一般程度的資訊摩擦，影響記錄當下對剩餘工作的判斷。

**組別完成動作需要學一次。** 數字列首兼作完成／編輯入口，完整動作名稱出現在可及性名稱及展開內容中；初次使用時，我需要辨認列首狀態，再理解 Record set 與 Save workout 的關係。學會之後路徑可重複且保存正確。

**Notes 對話框在快速過場操作時焦點曾回跳。** 最初連續 Tab 在 Close 與 BODY 間交替；待畫面穩定並以較正常間隔操作後，可以到正文、Save，且關閉後焦點回到 Notes。列為輕微互動摩擦，完整鍵盤任務已完成。第一遍 200% 筆記追加未取得保存成功的完整證據；重測明確記下輸入值、保存值與重載值，內容相同。詳細更正保留於 CORRECTIONS.md。

## Kanso：使用價值與評分依據

### 第一眼與日常實用性

襯線標題、細綠線和正文空間組成了舒服的閱讀頁。新增筆記後可以立即寫作，工具列在內容附近；移動對話框把父層和筆記本放在同一列，較容易選對歸屬。收藏與自動保存讓我能接續原工作，新增句子後不必再處理一套保存表單。這些是願意日用的主要原因。

清單展開時，左側導覽與清單合計約 540px，普通清單項目仍有很高的留白；13 篇筆記的工作區，首屏清單大約只看得到 4–5 篇。長標題完整展開時，佔用更多垂直空間。內容頁成熟，清單掃讀速度較弱，因此視覺是 8.5、日常互動是 8.3。

[建立後的閱讀畫面](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/actual-cold-236/kanso-14-k1-final.png) · [完整冷啟後的同一篇筆記](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/actual-cold-236/kanso-44-cold-offline.png)

### 自選的兩項普通工作

| 工作 | 實際完成內容 | 結果 |
| --- | --- | --- |
| K-1：建立近期要處理的工作並歸檔 | 新增「十二月工具借用安排」，輸入工具運送與清點事項，追加時間更正；移至十二月工作坊，切換、返回與重載 | 標題、內容、筆記本歸屬保留 |
| K-2：接續既有工作與整理位置 | 開啟河岸修繕工作坊十二月計畫，追加 Mei 已確認延長線及印桌牌的追蹤，收藏，再從收藏找回 | 原長文完整保留，新增文字及收藏狀態保留 |

初次 contenteditable.fill 含兩行文字後立即追加的異常有保留。後續用真實剪貼簿 Ctrl+V 貼兩行，立即 Ctrl+End、Enter 輸入第三行，保存與重載後三行完整。一般鍵入、窄螢幕追加、200% 下追加、純鍵盤追加、冷啟離線追加與新帳戶追加也均留存。最終沒有把最初的自動化填入異常列成已確認的普通編輯資料遺失。

[原始普通流程](sandbox:/home/nvidia/ping/productive-ui/docs/reviews/v08/actual-cold-236/DAILY_USE.md) · [真實貼上後重載](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/actual-cold-236/kanso-41-native-paste-reloaded.png) · [還原後追加並保存](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/actual-cold-236/kanso-51-restored-edited-saved.png)

### 成立的卡點與有效路徑

**清單密度是最穩定的日用摩擦。** 全部筆記的每列同時配置選取、圖示、開啟與更多操作，卡面高度偏大。長標題、手機文字與桌面放大都能重排，但清單可同時掃讀的內容減少。對頻繁找既有筆記的人，這會反覆帶來捲動成本。

**搜尋開啟後，正向 Tab 的順序很長。** 初測 13 篇筆記時，搜尋 Enter 後需 91 次 Tab 到標題，再 14 次到正文。為排除過場影響，另在搜尋關閉後等待 650ms、每次 Tab 間隔 100ms 重測；14 篇時仍需 95 次到標題。路徑實際經過導覽、各清單列的多個控制項及頁首工具。

同一焦點狀態下，**一次 Shift+Tab 可直接到正文**。這條快速路徑已實測。問題集中在正向順序及新使用者的可發現性，沒有把它列成鍵盤阻斷。320px 和原生 200% 的主要編輯流程可完成，鍵盤整體仍低於視窗重排的完成度，因此此維度為 7.8。

[鍵盤完整路徑](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/actual-cold-236/keyboard-settled-path.json) · [鍵盤修改的畫面](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/actual-cold-236/kanso-32-keyboard-edited.png)

**清單時間的疑問已釐清。** 原先顯示的是筆記日期。選擇「最近更新」後，列順序與時間正確呈現 09:34、09:27、08:49 等新時間。最終不列保存或排序故障。頂端「…」是具有 aria-label「筆記操作」的原生 SUMMARY，也可由鍵盤到達；第一輪以 button 類型查找造成的無名稱判斷已更正。

[最近更新排序](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/actual-cold-236/kanso-54-recent-update-sort.png) · [完整更正紀錄](sandbox:/home/nvidia/ping/productive-ui/docs/reviews/v08/actual-cold-236/CORRECTIONS.md)

## 視窗、離線與完整移轉

| 條件 | Atlas 實際結果 | Kanso 實際結果 |
| --- | --- | --- |
| 1440 × 900、100% | 完成兩項自選日常工作 | 完成兩項自選日常工作 |
| 320 × 800 | 表格重排，改重量、找到 Save 並保存；文件寬 320 | 編輯正文與標題，重載保留；文件寬 320 |
| 原生 Chrome 200% | getZoom=2、innerWidth=720、DPR=2；可讀、可改 Notes 並重載保留 | 相同原生量測；正文追加保存，重載仍保持 zoom=2 |
| 另做文字 200% | 輸入 16→32px，行高 25.6→51.2px，可改 reps 保存 | 正文 17→34px，行高 29.75→59.5px；標題 35.2→70.4px，可編輯保存 |
| 完整程序關閉後離線冷啟 | 原 Chrome 與 server 全退出、port 關閉；同 profile 新 Chrome 可載入並改 70 kg、重載保留 | 同條件可載入、追加離線句、重載保留，原圖、CSV、未完成草稿可用 |
| 完整原生匯出到空帳戶 | 92 筆紀錄、3 原始附件成功還原，再改 72.5 kg、離開返回及重載保存 | 14 notes、6 notebooks、3 links、26 aliases、27 versions、10 附件、1 captureDraft 成功還原，再追加新句、重載保存 |

文字 200% 是獨立的測量用樣式設定，逐項確認 computed font-size 與 line-height；原生瀏覽器縮放另以自有 Chrome extension 的 tabs.setZoom/getZoom 完成。兩項的證據分開記錄。

冷啟時三個原服務 port 24680、24690、24691 全部關閉，原 Chrome PID 與 server PID 都已退出。新 Chrome 在 navigation 前設定 offline，兩頁 navigator.onLine=false。整段離線修改與原始附件開啟期間服務保持關閉。詳細 lifecycle 包含舊、新 PID 與時間。

[完整 Phase 2 證據](sandbox:/home/nvidia/ping/productive-ui/docs/reviews/v08/actual-cold-236/PHASE2.md) · [完整關閉與冷啟紀錄](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/actual-cold-236/cold-lifecycle.json)

## 原生資料與原始附件的實際保留程度

Atlas 來源有 91 筆紀錄、3 張 PNG。本輪新增一組後原生匯出為 92 筆；新空帳戶重新匯出仍為同一組 92 個 record IDs，全部 data、revision、日期與關係相同，所有 userId 轉成新帳戶。三個原始 PNG 從來源到匯出、匯入後重匯出全部直接 bytes 相等。初始帳戶實際開啟三張圖與註記；冷啟與還原後也開啟、下載了深蹲原圖。

Kanso 匯出與空帳戶重匯出的 14 篇筆記、6 本筆記本、3 條關係、26 個別名、27 個版本、工作區、設定、未完成草稿內容相同。來源的 20 個別名與 18 個版本全部保留，新增數量來自本輪正常編輯。來源 origin 由 24690 轉為 24692，附件儲存檔名重新配置；附件 IDs 與所屬 note IDs 保留。10 個附件及 1 個草稿檔案逐一直接 bytes 相等。PNG、CSV、TXT 都透過產品原生入口開啟或下載；還原後也重新開啟這三種格式，並在版本面板看到原有歷史及本輪版本。

還原後再編輯的第二份原生輸出確認：Atlas 第二組為 72.5 kg；Kanso 新句在原筆記內容中，版本增至 28，未完成草稿保持不變。

[原生資料清單](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/actual-cold-236/native-input-inventory.json) · [逐欄位與 bytes 比對](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/actual-cold-236/native-roundtrip-comparison.json) · [還原後版本面板](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/actual-cold-236/kanso-55-restored-version-history.png)

## 評估範圍與收尾

本輪核心判斷以實際產品畫面和 UI 操作為主；資料結構只在第一輪封存後用來建立中性清單與比對原生輸出。沒有修改產品 source、實際資料庫、backend/config 或 Git；所有 fixture 操作與新帳戶均在自己的私有範圍。原始觀察、失敗及修正都有保留。

時間證據採 interaction-log 的執行序列；沒有把遠端工具等待換算成人類操作速度。使用效率的評價依入口、步驟、回退和焦點路徑。

[所有後續互動與失敗原紀錄](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/actual-cold-236/interaction-log.jsonl) · [自有程序清理結果](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/actual-cold-236/cleanup.json)

Final review sealed: 2026-12-08T01:54:55.048488+00:00。評分與結論至此封存；後續僅記錄自有程序清理狀態。
