# Actual cold 244 — 封存獨立評測

封存時間：2026-12-08 03:56:33 UTC  
評測者：actual-cold-244  
任務：2cc10551613844a4b163c156b28c9704

## 判決

| 產品 | 視覺 | 任務 | 綜合 | 每日採用 | 世界級 |
| --- | ---: | ---: | ---: | --- | --- |
| Training Atlas | **8.1 / 10** | **8.7 / 10** | **8.4 / 10** | **會**，用於本次實際操作的力量訓練記錄、修正及歷史查閱 | **否** |
| Kanso | **8.8 / 10** | **8.3 / 10** | **8.5 / 10** | **有條件**：短篇工作筆記、清單與連續寫作時段；長文中斷後續讀須先修復冷開啟閱讀位置 | **否** |

Atlas 已有我願意每天使用的記錄流程。主要改善空間是畫面比例、手機首屏的資訊排序，以及分析頁的資料呈現。Kanso 的文字閱讀氣質更完整，搜尋與寫作也順暢；最後的完整重啟測試暴露了實際的續讀失敗，直接影響此次「持續閱讀／寫作」的採用判決。

評分沿用事前封存規則：每日採用要求視覺至少 7、任務至少 8，且主要任務成功；世界級要求視覺與任務均至少 9，並有跨日常狀態的突出品質。綜合分採視覺 45%、任務 55%，使用未四捨五入的分項計算。原始規則見 [00-sealed-protocol.md](00-sealed-protocol.md)。

## 評測邊界與執行方式

第一印象與任務在操作前已記錄於 [01-first-impressions-and-tasks.md](01-first-impressions-and-tasks.md)。本評測在封存前只讀取自己的協定、runner、原始 DOM／可及性紀錄與截圖；未讀產品實作、其他評測、既有產品分數或產品技能。執行由協作者機械性運行本人撰寫的 runner，判讀由本人完成。

測試使用各自獨立的資料與持久瀏覽器 profile：Atlas 25010；Kanso 25012／25013。原生資料經原生匯入流程進入產品。後續記錄、修訂、搜尋、切換、完成訓練都經可見控制。畫面尺寸為 1440 × 960、390 × 844 與 390 × 667；手機證據是 Chromium 的窄視窗，並包含鍵盤操作與焦點觀察。

各輪結束時會完整關閉該產品的 Chromium 持久瀏覽器及私有 server，再於下一輪重新啟動。保留 profile 與私有資料。最後的 Kanso 08 輪只重新開啟 app 根網址、等待、擷取畫面及 DOM 位置，沒有導航至指定段落或手動捲動。重啟層級是完整瀏覽器程序與所屬 server，使用中的資料延續於同一私有 profile。

所有 01–08 原始紀錄及失敗截圖保留於 `evidence/v08/actual-cold-244/`。

## Training Atlas

### 第一印象

Today 畫面能迅速辨識主要行動：一個進行中的訓練與明顯的 Continue workout。左側導覽、深灰背景、青色重點、細邊框與數字層級一致。初始畫面的留白及大型主卡也使入口容易掃讀。訓練圖表和卡片較接近成熟工具的常見表現；後續記錄畫面延續了這份清楚與秩序。

證據：[初始桌面截圖](../../../../evidence/v08/actual-cold-244/01-atlas-first-desktop.png)。

### 普通任務及結果

| 凍結的工作目標 | 實際結果 | 主要證據 |
| --- | --- | --- |
| 繼續已有深蹲課程，新增 80 × 5／RPE 7 與 82.5 × 5／RPE 7，將後者更正為 80 kg | 完成。原有第 1 組維持 100 × 5／RPE 8；本人新增的第 2、3 組最後均為 80 × 5／RPE 7 | [05 冷重開更正結果](../../../../evidence/v08/actual-cold-244/05-atlas-cold-correction.png)、[05 raw log](../../../../evidence/v08/actual-cold-244/05-continue-after-save.log) |
| 新增簡短訓練筆記，完成訓練，再重新開啟確認 | 完成。新增「睡眠正常，最後一組動作穩定。」保留；課程狀態為 Logged，三組值仍正確 | [07 完成課程重開](../../../../evidence/v08/actual-cold-244/07-atlas-completed-reopened.png)、[07 筆記重開](../../../../evidence/v08/actual-cold-244/07-atlas-notes-cold-reopened.png) |
| 查找先前深蹲記錄並理解實際表現 | 完成。12 月 1 日可讀到暖身 20 × 8、40 × 5、50 × 3；工作組 60 × 5 三組，RPE 7、7.5、8。當前課程也可直接展開這六組 | [先前六組](../../../../evidence/v08/actual-cold-244/06-atlas-previous-sets.png)、[先前完成課程](../../../../evidence/v08/actual-cold-244/07-atlas-prior-completed-workout.png) |
| 進入相關進度／分析 | 完成。從動作標題開啟分析，看到兩次訓練、九組，以及逐次重量／次數明細 | [分析頁](../../../../evidence/v08/actual-cold-244/07-atlas-squat-analysis.png)、[分析 raw](../../../../evidence/v08/actual-cold-244/07-atlas-squat-analysis.json) |
| 窄畫面與鍵盤使用 | 重量、次數、RPE 在 390 寬度保持一列；欄位高度 44 px。Tab 依序移到次數、RPE、Edit set；RPE 有清楚青色焦點 | [手機](../../../../evidence/v08/actual-cold-244/06-atlas-recording-phone.png)、[短手機](../../../../evidence/v08/actual-cold-244/06-atlas-recording-short-phone.png)、[焦點](../../../../evidence/v08/actual-cold-244/06-atlas-keyboard-rpe.png)、[焦點 raw](../../../../evidence/v08/actual-cold-244/06-atlas-keyboard-focus.json) |

儲存延續是這次最強的部分。未完成草稿、已登錄組數、更正值、訓練筆記及完成狀態都經過不同輪次的完整關閉／重啟。完成動作有明確 Workout completed 回饋，並回到歷史清單。[06 完成畫面](../../../../evidence/v08/actual-cold-244/06-atlas-finish-workout.png) 與 [07 raw log](../../../../evidence/v08/actual-cold-244/07-history-and-reading-position.log) 記錄了這段流程。

### 評分

| 視覺分項 | 權重 | 分數 | 判斷 |
| --- | ---: | ---: | --- |
| 構圖與層級 | 30% | 8.0 | 行動主次清楚；記錄表單與分析圖的橫向、縱向比例仍有可改善空間 |
| 字體與閱讀 | 25% | 8.4 | 重量、次數、標題與次要內容易讀，數字掃描穩定 |
| 一致性與細節 | 25% | 8.0 | 控制一致、配色節制；重複外框與大面積表單使畫面略顯機械 |
| 響應式構圖 | 20% | 7.8 | 核心欄位保留，長標題有收合；手機記錄首屏的上方資訊占比偏大 |

視覺加權原分 **8.06**，呈現為 **8.1**。

| 任務分項 | 權重 | 分數 | 判斷 |
| --- | ---: | ---: | --- |
| 發現與意圖到行動距離 | 30% | 8.8 | Continue、New sets、Notes、歷史清單皆直接；分析藏在可點的動作標題中 |
| 記錄／編輯／資訊閱讀 | 30% | 8.4 | 逐組輸入和更正流暢；分析預設範圍與 1RM 語義增加理解負擔 |
| 儲存與重新開啟 | 25% | 9.3 | 多種記錄狀態及更正經完整重啟後仍保留，狀態易辨識 |
| 鍵盤與窄畫面 | 15% | 8.2 | Tab 次序與焦點清楚；手機完成訓練需越過記錄卡後的內容 |

任務加權原分 **8.715**，呈現為 **8.7**。

### 主要扣分與重現方式

1. **手機記錄首屏的控制密度。** 在已記錄三組的課程設定 390 × 667，第一個重量欄位從 y≈349 才開始。上方包含全域列、日期／狀態／Notes 列、課程標題、動作標題與計畫資訊。三組值仍完整可讀，Finish workout 位於下方，需要繼續捲動。這是反覆記錄時的版面成本。重現：Continue workout → 三組記錄狀態 → 390 × 667。[證據](../../../../evidence/v08/actual-cold-244/06-atlas-recording-short-phone.png)

2. **桌面數字欄位的比例偏寬。** 在 1440 × 960 的單一動作課程，重量與次數欄位各寬約 428.5 px，只呈現 2–3 位數值，目光在欄位間的移動距離較大。重現：重開本次完成課程。[畫面](../../../../evidence/v08/actual-cold-244/07-atlas-completed-reopened.png)、[欄位座標](../../../../evidence/v08/actual-cold-244/07-atlas-completed-reopened.json)

3. **分析預設範圍未配合這份歷史的分布。** 從 12 月 1 日課程點 Barbell Squat，預設顯示 Last 6 months，實際兩個日期都擠在圖表最右側。這份資料的主要變化可透過較短範圍更快讀懂。重現：Workouts → 12 月 1 日課程 → Barbell Squat。[證據](../../../../evidence/v08/actual-cold-244/07-atlas-squat-analysis.png)

4. **1RM 第一眼的計算基準不夠明確。** 完成課程的收合列顯示「1RM 99.31 kg」，分析頁預設 Brzycki 顯示 112.5 kg。收合列未在當前可見文字中說明其基準；使用者跨頁比較時要再辨識兩個數字的語義。此項記錄為資訊解讀負擔；本次保留所見的兩個值。[課程](../../../../evidence/v08/actual-cold-244/07-atlas-completed-reopened.png)、[分析](../../../../evidence/v08/actual-cold-244/07-atlas-squat-analysis.png)

### 採用理由與值得保留的設計

我會每天用它記錄已知動作的訓練。當前數值可直接編輯、上一回的實際組數留在記錄上下文中、保存與完成狀態清楚，這些都是會持續減少操作負擔的設計。改進畫面密度時應保留 44 px 欄位高度、逐組的可直接更正，以及同處可查的前次資料。

世界級判決為否：本次普通工作完成度高，視覺與分析閱讀仍落在強而成熟的工具水準，未跨過協定的 9／9 門檻。

## Kanso

### 第一印象

中文襯線標題、深綠重點與白色閱讀面具有清楚的性格。桌面內文約 732 px 寬，行距舒適，側欄與頂部工具列節制。長文的作者原始段落仍維持其格式；我以產品的文字呈現、排版與工作控制作判斷。手機也保留明確的正文欄位，已完成清單的綠色勾選與刪除線很容易辨識。

證據：[初始桌面](../../../../evidence/v08/actual-cold-244/01-kanso-first-desktop.png)、[長文手機](../../../../evidence/v08/actual-cold-244/06-kanso-long-note-phone.png)、[手機重開清單](../../../../evidence/v08/actual-cold-244/07-kanso-phone-created-note-reopened.png)。

### 普通任務及結果

| 凍結的工作目標 | 實際結果 | 主要證據 |
| --- | --- | --- |
| 建立「十二月工作坊｜收尾清單」，輸入段落與兩項待辦，完成第一項 | 完成。第一項「清點延長線與插座」勾選；第二項「寄出保養小卡」未完成 | [建立清單](../../../../evidence/v08/actual-cold-244/02-kanso-checklist-created.png) |
| 把「下一場的安排」改成「下一場的報到動線」，離開、搜尋、重開 | 完成。實際文字選取與修訂後，完整重啟及手機切換均保留段落及勾選狀態 | [修訂後](../../../../evidence/v08/actual-cold-244/06-kanso-corrected-note.png)、[手機重開](../../../../evidence/v08/actual-cold-244/07-kanso-phone-created-note-reopened.png)、[07 raw](../../../../evidence/v08/actual-cold-244/07-history-and-reading-position.log) |
| 以內文片語「逆光」找回原有長文，將開頭十五度改成二十度 | 完成。Ctrl+K 開啟搜尋，結果有文件名、命中摘錄與筆記本；開頭修訂在下一輪完整重啟後保留 | [搜尋](../../../../evidence/v08/actual-cold-244/03-kanso-search-results.png)、[已修訂長文](../../../../evidence/v08/actual-cold-244/06-kanso-long-note-edited.png) |
| 回到長文相關深段落 | 完成。搜尋「螺絲起子」選擇同一篇長文後，相關段落位於畫面 y≈523.5；內容準備完成觀測約 200 ms | [深搜尋](../../../../evidence/v08/actual-cold-244/07-kanso-deep-search-results.png)、[關閉前閱讀位置](../../../../evidence/v08/actual-cold-244/07-kanso-deep-reading-before-close.png) |
| 完整關閉後從 app 根網址恢復閱讀位置 | **失敗。** 同篇筆記與內容保留，閱讀位置歸零；原段落移到首屏下方 y≈1397.5 | [重開畫面](../../../../evidence/v08/actual-cold-244/08-kanso-cold-reading-resumed.png)、[前後位置 raw](../../../../evidence/v08/actual-cold-244/08-kanso-cold-reading-position.json)、[08 raw log](../../../../evidence/v08/actual-cold-244/08-cold-reading-resume.log) |

07 輪的手機搜尋切換觀測約 309 ms、桌面深搜尋切換約 200 ms，起點為按 Enter，終點為目標標題和目標正文已出現在 DOM；這兩個值描述本輪切換準備時間。390 × 844、390 × 667 的正文 DOM 寬度均為 390，所見畫面沒有橫向溢出。

### 閱讀位置失敗的確切重現

1. 由 Ctrl+K 搜尋「螺絲起子」，選擇「河岸修繕工作坊｜十二月計畫」。
2. 保留跳轉後位置。07 輪的頁籤捲動容器 scrollTop=874，高度 912、全文容器高度 1786；目標段落 y=523.515625。
3. 完整關閉持久 Chromium 與私有 server。
4. 以相同 profile／資料重新啟動，開啟 `http://127.0.0.1:25012/`，不指定 note 或 block。
5. 產品恢復同一 note，但位置回到頂部；沒有非零捲動容器，目標段落 y=1397.515625。前後差為 874 px。頁面上方仍可見已保存的「二十度」修訂。

這會讓每次中斷後的長文工作增加一次重新搜尋或捲動。它是本次持續閱讀任務中直接影響採用的失敗。

### 評分

| 視覺分項 | 權重 | 分數 | 判斷 |
| --- | ---: | ---: | --- |
| 構圖與層級 | 30% | 8.8 | 主工作面很清楚，導航和工具多收在緊湊位置 |
| 字體與閱讀 | 25% | 9.0 | 中文標題與正文關係鮮明，行長、行距適合持續閱讀 |
| 一致性與細節 | 25% | 8.7 | 綠色重點、邊線與控制一致；桌面多個小圖示仍需熟悉 |
| 響應式構圖 | 20% | 8.6 | 手機閱讀流暢；編輯中長標題、格式列占首屏比重較高 |

視覺加權原分 **8.785**，呈現為 **8.8**。

| 任務分項 | 權重 | 分數 | 判斷 |
| --- | ---: | ---: | --- |
| 發現與意圖到行動距離 | 30% | 9.0 | 新增與 Ctrl+K 明顯，搜尋結果提供足夠上下文 |
| 編輯／閱讀流程 | 30% | 8.7 | 原生清單、正文修訂與命中段落跳轉流暢 |
| 儲存與重新開啟 | 25% | 6.8 | 文字、勾選及當前文件保留；冷開啟丟失長文閱讀位置 |
| 鍵盤與窄畫面 | 15% | 8.5 | 搜尋及正文鍵盤編輯成功，手機短筆記簡潔；長文編輯首屏仍可更緊湊 |

任務加權原分 **8.285**，呈現為 **8.3**。

### 其他可重現的細節與優先次序

優先修復冷開啟閱讀位置，保留目前文字儲存與搜尋定位的行為。完成標準是以同一私有資料、相同視窗尺寸在完整關閉後從 app 根網址進入，原段落仍位於可見閱讀區。

其次是窄畫面編輯首屏的比例：390 × 667 時，這篇長標題折成兩行，格式工具列之後正文從 y≈229.7 開始；桌面則同時有全域圖示列與格式圖示列。最常見的編輯功能具有穩定位置，但整體的圖示辨識仍要學習。[短手機編輯畫面](../../../../evidence/v08/actual-cold-244/06-kanso-long-note-short-phone.png)

手機重開短筆記時，格式列會收起，正文從 y≈129.3 開始，這個比例更適合快速讀取及勾選。應保留此狀態的簡潔構圖。[證據](../../../../evidence/v08/actual-cold-244/07-kanso-phone-created-note-reopened.png)

### 採用理由

我會選它處理短篇工作筆記、清單與一次可完成的寫作時段。長文以中斷、重返為常態時，冷開啟的位置恢復是採用條件。因此本次「持續閱讀／寫作」的每日採用判決為有條件，世界級判決為否。值得保留的是文字氣質、安靜的閱讀面、搜尋結果的上下文、命中段落跳轉，以及資料在完整重啟後的保存。

## 失敗與異常的完整分類

| 輪次／證據 | 當時發生的事 | 最終分類與後續證據 |
| --- | --- | --- |
| 03 Kanso 修訂 | runner 點擊整個 contenteditable 的中心後按 Ctrl+Home、Shift+End，修訂句被追加在下方 | 自動化定位問題。05 的逐步 selection raw 證明直接點到原段落後，鍵盤能正確選取完整原句；06 完成替換並刪除多出的句子 |
| 04 Atlas | runner 嘗試點擊自動儲存轉換中消失的 Save changes，element detached 後 timeout | 自動化時序問題。05 完整重啟後讀到第 2、3 組重量均為 80；07 完成課程仍保留 |
| 05 Kanso | 以段落元素中心 triple-click 後選取為空，runner assertion 結束 | 自動化文字選取問題。06 以直接段落點擊及 Home／Shift+End 完成正確選取與修訂 |
| 06 Kanso 搜尋切換 | 500 ms 後擷取到暫時空白的正文區，稍後的 DOM 與編輯成功 | 已保留的切換中間畫面。07 額外觀察目標內容準備，讀到 309 ms 與 200 ms，正常內容可用 |
| 08 Kanso 續讀 | 完整重啟後原段落離開視窗，捲動位置歸零 | **實際產品行為失敗**；影響持續閱讀的採用條件與任務分數 |

原始證據：[03 runner log](../../../../evidence/v08/actual-cold-244/03-record-edit-search.log)、[04 runner log](../../../../evidence/v08/actual-cold-244/04-log-and-retrieve.log)、[05 selection raw](../../../../evidence/v08/actual-cold-244/05-kanso-keyboard-selection.json)、[05 runner log](../../../../evidence/v08/actual-cold-244/05-continue-after-save.log)、[06 runner log](../../../../evidence/v08/actual-cold-244/06-finish-work-and-phone.log)、[06 切換中間畫面](../../../../evidence/v08/actual-cold-244/06-kanso-search-target.png)。

## 封存與後續證據保管

本文件及 [04-sealed-scorecard.json](04-sealed-scorecard.json) 是本次封存結論。後續歸檔只複製本人的 runner 原文並建立證據索引；不重跑產品、不改分數、不修改任何既有 raw evidence。runner 原始工作區為 `.artifacts/actual-cold-244/`，歸檔位置為本目錄的 `runners/`。原圖、JSON、log 留在既有 evidence 目錄，失敗的 03／04／05 紀錄一併保留。
