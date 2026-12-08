# 銀鹽工作室：獨立產品 review 324

## 結論

**我會採用這個版本作為小型沖掃店的日常工具；第一眼沒有強烈的設計品質；它尚未達到本輪事前定義的世界級 UI/UX。**

| 問題 | 判斷 | 依據 |
|---|---|---|
| 日常會不會採用？ | **會** | 加權 **80.75 / 100**，超過事前 80 分門檻；接件、逐卷要求、草稿、修正、費用、收款、原始檔與實際交付均完成，兩次空 profile 搬移後可以繼續工作。 |
| 第一眼是否有強烈設計品質？ | **否，7.0 / 10** | 在匯入資料前已封存。色彩、文字與操作入口清楚；桌面三個同義接件入口與手機空白構圖，沒有建立高完成度的第一印象。 |
| 普通需求的最終產品是否世界級？ | **否** | 事前門檻為總分 90、各面向至少 8.5、視覺至少 9。視覺 7.5、手機與可及性 7.0；文字放大、捲動結構與客戶交付頁仍有明顯距離。 |

本輪實際的裝置搬移方式是「資料 → 匯出完整工作室」，再在另一個 profile 用「還原工作室備份」接續。日常使用的主要成本是表單捲動、資訊重複與每次搬移整份資料；工作與檔案保存、復原、交付都已形成可完成的流程。

評分見 [SCORES.md](SCORES.md) 與 [SCORES.json](SCORES.json)。

## 評估邊界與事前標準

- 任務：248da6cd258e4dacbe62bbcc0f7fe7e0。
- 唯一候選：docs/reviews/v08/sole-skill-cold-317/final-source/。
- 標準於 **2026-12-08T21:28:31.807818Z** 寫入 [PRECOMMIT-RUBRIC.json](PRECOMMIT-RUBRIC.json)。
- 第一眼判斷在 1440、390、320 首見截圖後、匯入前封存於 [FIRST-IMPRESSION.json](FIRST-IMPRESSION.json)。
- 沒有閱讀其他 review 的結論、分數、初版、修改記錄或 Productive UI Skill。工作區工具自動回傳過 repository 檔名／狀態清單，未開啟那些內容。
- 產品判斷封存時間：**2026-12-08T22:21:07.358316+00:00**。
- 本輪只評估交付產品，不評價作者、其他 reviewer 或 Skill 的整體成效。

權重來自普通需求中的實際工作：完整店務 25%、日常操作 20%、視覺 20%、手機與可及性 15%、資料延續及交付 20%。功能通過與美學分數分開計算。

## 實際完成的工作

### 完整原有工作

透過「資料 → 還原工作室備份」原生匯入完整 input-native-work.json，包含三張工作單、四卷底片、三個原始檔與一份未完成草稿。長篇段落、標點、分行、約定、逐卷要求、費用和付款都保留。

林以寧的長篇交代與交付約定實際展開閱讀；三個原始檔以介面連結下載，從 Browser.downloadProgress 的 completed.filePath 讀取實際檔案，與原輸入 bytes 直接比較：

| 原始檔 | bytes | 結果 |
|---|---:|---|
| 山嶺星空-原始照片.jpg | 2,893,449 | 相等 |
| 色票校準-16bit-master.tiff | 4,800,140 | 相等 |
| 交付附註.txt | 122 | 相等 |

陳若晴的已存文字與未提交草稿分別讀取，草稿仍為「尚未送出的補充……正在確認尺寸 4 × 6 吋」。吳映彤的已交付狀態與轉帳付款亦經介面讀取。初次原生匯出與完整輸入的 orders/drafts/history/undo/redo 完全相等。

### 真正新建的手機多卷工作

在 390px 介面新建「周映辰 · 河岸紀錄」：

- 真鍵盤輸入客人與聯絡方式，Tab 前進欄位。
- 建立 Kentmere 400 黑白 TIFF 與 Fujifilm 200 彩色 JPEG＋TIFF，分別輸入要求與費用。
- 原生 touchStart/touchEnd 點「再加一卷」，實際產生第二卷。
- 原生檔案 input 加入 TIFF、JPEG 與本輪新寫的交付註記，共三附件。
- Escape 關閉、重新載入，透過「繼續接件」恢復兩卷草稿及附件，再以 Enter 儲存。
- 修正第二卷要求與費用，合計由 NT$610 改為 NT$630；原生復原、重做得到 610 → 630。
- 記錄現金訂金 NT$200 與轉帳尾款 NT$430，餘額歸零，方式和備註完整。
- 逐卷完成收件、沖片、掃描、待交付，再逐卷原生確認交付。
- 實際下載客戶 HTML，用 file:// 在工作室頁面之外開啟；客戶頁三個原始檔原生下載 bytes 全相等。
- 產生 13 筆可在介面讀取的工作紀錄。

### 還原之間再完成一張工作

第一次空 profile 還原後，以介面新增「梁可柔」E-6 工作，含姓名、聯絡方式、12/16 14:10 約定、交付約定、完整交代、逐卷規格與要求、TIFF 與新交付文字檔。刷卡全額 NT$420，完成處理、下載交付包並標記交付。

之後對交代新增一句寄送需求，再復原，保留一個可重做操作。第二次原生還原後，用真鍵盤 Enter 重做，新增文字出現；再 Enter 復原，文字消失。已交付與已結清狀態保留。

## 實際扣分的行為與畫面

E = evidence/v08/novice-product-cold-324/。

| 扣分處 | 具體觀察與工作影響 | 原始證據 |
|---|---|---|
| 320px 文字 200% 的標題沒有讓位 | root 固定16px、文字加倍，「編輯工作單」仍佔右側寬度，姓名被壓成「林以／寧／Yi-／Ning／Lin」窄欄。客人辨識與聯絡資訊被向下推。 | E/screens/fixed-root-200-320-detail.png |
| root＋文字 200% 高度分配失衡 | 320×740 下，內部表單可捲動區只有 **240px**；固定 root 模式同區為462px。標題與底部動作佔掉大量高度，跨欄位校對需頻繁捲動。 | E/screens/root-plus-text-200-320-form.png；actions/17-text200-fixed-root-and-root200.json |
| 手機表單多層捲動 | 390px 原始表單可見三條捲動軌；文字框另有內部捲動。實際 Chrome200%也保留巢狀捲動。手指位置決定捲動哪一層，長篇交代與底片欄位之間缺乏連續感。 | E/screens/new-intake-phone-empty.png；chrome-native-200-layout320-form.png |
| 接件表單把大量空白放在底片之前 | 手機第一屏已有兩個高文字框，第一卷位於更下方。常見的「客人＋幾卷＋規格」無法在同一眼校對。 | E/screens/new-intake-phone-empty.png |
| 結清文案不一致 | 費用區寫「已結清」，工作列、約定列、交付區、確認交付仍寫「NT$ 0 未收」。數字正確，店家要自行解讀完成狀態。 | E/screens/new-work-ready-paid.png；delivery-confirmation.png |
| 新單號沒有延續匯入序列 | 已有 SR-0039、0041、0042，兩張新單是 **SR-0004、SR-0005**。與既有紙單或口頭查單習慣不連續；此處只扣已觀察到的序列問題。 | E/screens/new-work-phone-saved.png；restore1-middle-work-complete.png |
| 編輯歷史缺少內容差異 | 要求修正、費用修正各留下一筆相同的「更新工作單」。看歷史不能直接知道變的是價格還是要求。 | E/screens/new-work-history.png；actions/27-restore2-keyboard-redo-and-all-originals.json |
| 第一屏構圖一般 | 桌面同時有頂列、佇列空態、主區三個接件入口；手機失去主區品牌句，留下表單式佇列與大片異色空白。 | E/screens/first-1440.png、first-390.png、first-320.png |
| 客戶交付頁呈現粗糙 | 顯示原始 ISO 時間與「4800140 bytes」；原始檔是文字連結，手機沿長頁逐一找檔。對外完成感低於店內主介面。 | E/screens/customer-package-desktop.png；customer-package-phone.png |
| 裝置交接有明確人工作業 | 實際完成的是整份工作室匯出、傳遞、還原。每次交接需操作兩個資料動作並選對檔案。 | E/actions/23-empty-profile1-native-restore.json、26-empty-profile2-native-restore.json |

值得保留：逐卷分組、底片編號裝飾、直接推進狀態、交付確認、清楚餘額、草稿的「繼續編輯／繼續接件」、關閉對話框後回到觸發按鈕的焦點。它們實際降低重複輸入與記憶負擔，反映在完整店務及日常操作分數。

## 瀏覽器、縮放與輸入

使用專案安裝的 **Playwright1.65.2** 配套完整 **Google Chrome for Testing159.0.8154.6**，執行檔為 /home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome。Chrome 由 Node spawn 獨立啟動，再 connectOverCDP；使用完整 Chrome 的 headless=new，沒有使用 headless shell。每次只開一個自有 Chrome。

| 檢查 | 實際方法 |
|---|---|
| 首見 | 匯入前固定1440×900、390×844、320×740，保存原始PNG、文字、ARIA與尺寸。 |
| 真鍵盤 | Tab、文字輸入、Enter儲存、Escape關閉；Escape後焦點回到「繼續編輯」。還原後Enter重做／復原。 |
| 真觸控 | CDP Input.dispatchTouchEvent 的 touchStart/touchEnd，實際新增第二卷。 |
| 固定root、文字200% | 保存各元素原computed font-size，root16px，文字各自乘2；1440/320詳細頁與320表單。 |
| root＋文字200% | root32px，文字仍為原computed大小乘2；相同視窗與狀態。 |
| 原生Chrome200% | chrome://settings/appearance 的 Page zoom 選200%；root/body仍16px、DPR2。實體1440得到innerWidth720；實體640得到innerWidth320。完成後恢復100%。 |

Browser.setWindowBounds 的780/640探索沒有改變當時layout width；這兩張保留但不計為不同尺寸的成功證據。真正的320 CSS px證據來自後續640px viewport與DPR2量測。

## 離線冷啟：原值與網路證據

離線階段前，主Chrome、產品server與controller全部關閉並drain。before-offline-start.json記錄自有26440–26459全拒絕、owned process為空、PID343657不存在。接著啟動新的controller及同一profile-main的Chrome，產品server維持關閉。

| 時點 | 原生 navigator.onLine |
|---|---|
| 新Chrome about:blank，套離線前 | true |
| 原生context.setOffline(true)後、第一次導航前 | false |
| 冷啟工作室之後 | true |
| 同頁網路探測時 | true |

原值如上保留，沒有覆寫navigator；導航前頁面只有about:blank。冷啟後同頁啟用 bypassSW，對唯一新路徑用 cache:no-store fetch，實際 TypeError: Failed to fetch；requestfailed原始事件為 **net::ERR_INTERNET_DISCONNECTED**。再恢復SW路徑，原始檔可原生下載，完整原生匯出與主checkpoint的state/files完全相等。

證據：E/before-offline-start.json、offline-browser.json、actions/22-offline-before-navigation-cold-start.json、network-failures.jsonl、offline-trace.zip。

## 兩次真正空profile原生還原

兩次profile路徑在啟動前均不存在。各自先原生匯出空工作室，得到orders=[]、drafts={}、history=[]、undo=[]、redo=[]、files=[]，再原生匯入實際下載的checkpoint。

| 階段 | 工作／卷／檔 | 草稿／歷史／undo／redo | 比較 |
|---|---|---|---|
| 第一次還原 | 4／6／6 | 1／13／13／0 | version,orders,drafts,history,undo,redo,view全相等；6檔metadata及bytes全相等。 |
| 中間新增完整工作 | 5／7／8 | 1／20／19／1 | 原有4工作及6檔保持完全相等；新工作已付款、已交付，保留可重做操作。 |
| 第二次還原 | 5／7／8 | 1／20／19／1 | 全部state欄位相等；8檔metadata及bytes全相等。 |
| 第二次還原後操作 | 5／7／8 | 草稿／付款／歷史可讀 | 8檔逐一原生下載bytes全相等；鍵盤redo/undo有效，原草稿完全相等。 |

比較來源是原生下載的完整工作室JSON，以完整欄位與解碼後檔案bytes直接比較。沒有寫入IndexedDB、localStorage或注入預製工作狀態。

空profile判定使用actions23/26的existedBeforeLaunch:false與原生空匯出。browser metadata的profileExisted於啟動後量測，因此true。

## First failures及歸因

四個第一次失敗JSON、stack、PNG全部保留，後續均從同一實際UI狀態繼續：

1. 陳若晴已有草稿，入口實際叫「繼續編輯」；腳本起初找「編輯工作單」。
2. 檔案加入完成重繪表單，緊接的scrollIntoView使用到已移除節點。
3. 「修改第2卷要求」只開要求編輯；腳本起初在其中找費用。實際透過「編輯工作單」修改費用。
4. 第一卷標記交付開啟確認視窗；腳本起初直接點第二卷而被攔截。後續逐卷確認完成。

另保留Undo後過早讀取redo disabled的樣本；完成的匯出含redo=1，第二次還原後enabled且鍵盤執行成功。環境中斷發生於離線結果讀取，原遠端process已完成；續接沿用原task/process，未重跑。詳見 [FAILURES.md](FAILURES.md)。

favicon404與離線探測錯誤也完整保存。原始證據見 [EVIDENCE-INDEX.md](EVIDENCE-INDEX.md)，中立重現見 [REPRODUCTION.md](REPRODUCTION.md)。

## 收尾

四個Chrome原生關閉後，PID343657、441204、574349、586884均不存在。兩個產品server與兩個controller輸出已drain；最終26440–26459全拒絕、owned process清單為空。

只寫自己的D/E/W；317候選未修改，training-atlas／kanso與指定shared process/task未操作，未commit/push。詳見 [CLEANUP.md](CLEANUP.md) 與E/cleanup.json。
