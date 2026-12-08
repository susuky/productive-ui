# 五個產品的普通使用者獨立評估

**我願意日常採用五者；留白、Morrow Press、慢日 MANRI 達到我事先設定的世界級門檻。** 留白最適合直接成為每天打開的工作台；Morrow 的產品性格最鮮明；慢日把作品瀏覽與攝影師追蹤接得相當完整。Stillwork 的長文件導覽和頁邊的桌面書籍詳情，需要實際修整。

評分決策封存於 **2026-12-08 03:16:08 UTC**。封存時未讀 Productive UI Skill、產品實作、README、其他 reviewer 的評估、歷史分數、競品或 git history。原始分數與扣分帳見 [scorecard-sealed.json](sandbox:/home/nvidia/ping/productive-ui/docs/reviews/v08/ordinary-cold-242/scorecard-sealed.json)；本報告闡述相同決策。

| 產品 | 美學與性格 25% | 日常效率 30% | 工作延續 20% | 操作細節 15% | 手機／鍵盤 10% | 總分 /100 | 願意日用 | 世界級 |
|---|---:|---:|---:|---:|---:|---:|---|---|
| Stillwork | 8.5 | 8.5 | 10 | 9 | 9 | **89.25** | 是 | 未達 |
| 頁邊 | 8 | 9 | 10 | 8.5 | 9.5 | **89.25** | 是 | 未達 |
| 慢日 MANRI | 9 | 9 | 10 | 9 | 10 | **93.00** | 是 | 達標 |
| Morrow Press | 9.5 | 9 | 10 | 9.5 | 9 | **94.00** | 是 | 達標 |
| 留白 Frame Studio | 9.5 | 9.5 | 10 | 10 | 10 | **97.25** | 是 | 達標 |

分項是 0–10 分，乘固定權重計算。10 的定義是「本次實際任務中沒有值得扣分之處」；8 是成熟但有明顯改善空間。世界級需總分至少 90、各項至少 8、沒有關鍵流程失敗或資料遺失，並具有一致產品性格、清楚狀態、自然的密集工作與窄螢幕操作。日用採用另以任務可完成、可接續、主要畫面清楚、手機主要路徑可用、摩擦可接受判斷。完整預先規則見 [protocol.md](sandbox:/home/nvidia/ping/productive-ui/docs/reviews/v08/ordinary-cold-242/protocol.md)。

## 實際怎麼使用

我先保存規則、原始任務與輸入，再看五個 1440×960 首屏，留下 [第一眼紀錄](sandbox:/home/nvidia/ping/productive-ui/docs/reviews/v08/ordinary-cold-242/first-impressions.md)。之後從可見介面找到入口，輸入完整資料、保存、修正、下載，再以同 origin、同私人 profile 關閉重開瀏覽器。窄螢幕固定使用 390×844。

所有點擊、鍵盤、檔案選擇與下載由我寫出的 Playwright 腳本完成。root 按原腳本機械執行並回傳 stdout、錯誤與原圖；畫面、判斷、追加流程與評分由我自己決定。產品來自自己的完整凍結來源，使用各自的私人 profile 和 24910–24914 loopback port。沒有修改產品，也沒有用 storage 注入或 DOM 寫入製造完成狀態。

原始情境有兩處在看見產品定位後調整，已先記入第一眼紀錄：Stillwork 的「對話」依畫面作為聯絡人來訊與回覆紀錄；Morrow 依兩色、A4／A5、單雙面的介面，改做 A5 導覽單。原始長文件、姓名、聯絡資料與備註仍使用預先保存的輸入。

| 產品 | 任務一：實際完成 | 任務二：實際完成 | 延續、手機與鍵盤 |
|---|---|---|---|
| Stillwork | 保存「冬季書展提案」、林以安與來訊；Ctrl+Enter 保存後續回覆，狀態變 Waiting | 自寫 11 標題長文件，Save／Read／Edit，修改人數，桌面大綱跳段 | 關閉重開保留；手機改預算文字、儲存、Read；實際用手機 Outline 跳「預算」；桌面主要焦點順序可見 |
| 頁邊 | 選《沿著河，慢慢走》，完成 YB-0001／360 元／12 月 12 日取書 | 取書台搜尋、下載預留單、記已取書、從已取列表找回 | 手機完成第二筆 YB-0002／380 元／12 月 13 日；重開待取1、已取1正確；手機狀態篩選與對話框鍵盤可用 |
| 慢日 | 看家庭作品與方案，保存完整三人家庭詢問，取得 txt 與 eml 草稿 | 工作室收進草稿，更新已聯繫、12 月 9 日追蹤、追蹤備註 | 關閉重開保留；手機再補備註、保存、reload，歷程增加為2；主要表單鍵盤可達 |
| Morrow | 新建 MP-1043，上傳原創 SVG，A5 雙面300份，Chalk／Forest／Coral，總價96 | 比較數量、改350份、Ready，列表與總價104同步 | 關閉重開保留原圖與設定；手機改備註後重開仍在；比較窗 Tab／Escape 可用 |
| 留白 | 新建 F-0107「海邊散步」，原創 SVG、許若青、30×40、交期與聯絡備註 | 木框一般玻璃1134改低反光1230，下載並實際打開報價HTML，確認並製作 | 未完成草稿與完成案件皆可接續；手機補簡訊備註後關閉重開保留；主要表單鍵盤可達 |

慢日此次取得的是可交付詢問文字與郵件草稿，寄送彈窗明確安排使用者在郵件程式確認後送出；我沒有寄送真實郵件。下載成果可直接檢視：[攝影詢問文字](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/ordinary-cold-242/photography-inquiry.txt)、[攝影郵件草稿](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/ordinary-cold-242/photography-inquiry.eml)、[書店預留單](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/ordinary-cold-242/bookshop-reservation.txt)、[裱框報價](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/ordinary-cold-242/frame-quote.html)。

## 1. Stillwork — 89.25，願意採用

### 第一眼與美學判斷

第一眼是安靜、乾淨的書寫工具：大 serif 標題、紙色主區與簡單側欄。建立第一筆紀錄後，深綠側欄、選中對話、主要內容形成更有性格的三欄工作台。它給文字足夠空間，閱讀舒適，保存回覆的提示也直接。[初次畫面](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/ordinary-cold-242/stillwork-01-first-look.jpg)、[保存回覆後](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/ordinary-cold-242/stillwork-06-reply-keyboard-saved.jpg)

長文件的主閱讀區很舒服，但導航的空間分配沒有跟上內容長度。只有一篇筆記時，筆記列表仍佔去大半側欄，真正要使用的段落大綱被擠在底部。這是我的主要扣分；它影響每天讀改文件的節奏。[桌面長文件閱讀](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/ordinary-cold-242/stillwork-10-read-document.jpg)

### 完成結果與採用理由

姓名、Email、來訊、回覆與狀態都有保存；Ctrl+Enter 能直接完成回覆。長文件從每場二十人改十八人，關閉瀏覽器重開後仍然正確。手機再把「十五千元」改成「一萬五千元」，Read 顯示完整內容；手機大綱也實際跳到「預算」，跳轉後選單收起。[桌面跳段](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/ordinary-cold-242/stillwork-12-outline-jump.jpg)、[手機保存編修](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/ordinary-cold-242/stillwork-16-mobile-saved-edit.jpg)、[手機跳到預算](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/ordinary-cold-242/stillwork-19-mobile-outline-jump.jpg)

我願意用它記聯絡內容、回覆與提案。世界級判斷被長文導覽的配置和層次拉住；資料保存本身在這些工作中表現很好。

### 所有扣分與重現方式

**S1：桌面大綱被空白筆記區壓縮。視覺 −1、日常效率 −1。**  
前置：1440×960，只有這份帶11個標題的文件。操作：Save → Read，查看 On this page，再找「成效觀察」。上方筆記列表留下大片空白，大綱約在側欄底部三分之一，11個標題需再捲該區。使用者為了切換章節，要在小範圍找項目；主要導航得到的空間少於空白列表。畫面：[S1 初始大綱](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/ordinary-cold-242/stillwork-10-read-document.jpg)、[S1 捲動後大綱](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/ordinary-cold-242/stillwork-12-outline-jump.jpg)。

**S2：原稿標題層級被壓平。視覺 −0.5、操作細節 −0.5。**  
前置：使用原始文件中的「# 冬季書展提案」與「## 活動目標」。操作：Save → Read。兩種層級在閱讀版呈現相同標題樣式，ARIA 也同為 level 2，大綱沒有層次縮排。主題與章節的關係需要由讀者自己記住。畫面：[S2 相同標題層次](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/ordinary-cold-242/stillwork-10-read-document.jpg)；原始輸入保存於 .artifacts/ordinary-cold-242/inputs.json，同名畫面JSON保存閱讀層級。重複標題是我原稿自己包含，沒有因為文字重複扣分。

**S3：已存回覆沒有自身可見時間。日常效率 −0.5、操作細節 −0.5。**  
前置：保存一筆對話。操作：輸入追蹤文字，按Ctrl+Enter。保存的回覆顯示句子與下載圖示；原訊息上方有 Just now，這則回覆旁沒有自己的時間。回來檢視聯絡進度時，無法直接從主畫面讀出這次跟進何時發生。畫面：[S3 回覆紀錄](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/ordinary-cold-242/stillwork-06-reply-keyboard-saved.jpg)。

**S4：手機大綱與多個低優先控制共用選單。手機／鍵盤 −1。**  
前置：390×844、文件Read模式。操作：開Document actions → Outline。大綱要與New、停用的格式工具列、Delete、字數與重複Saved狀態分享同一個彈出區，約六個標題後就要另捲大綱。這增加長文移動時的操作與視覺負擔。段落跳轉成功。畫面：[S4 動作選單](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/ordinary-cold-242/stillwork-17-mobile-document-actions.jpg)、[S4 展開大綱](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/ordinary-cold-242/stillwork-18-mobile-outline.jpg)、[S4 成功跳轉](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/ordinary-cold-242/stillwork-19-mobile-outline-jump.jpg)。

## 2. 頁邊 — 89.25，願意採用

### 第一眼與美學判斷

頁邊讓逛書變得直覺：紙色、深綠與少量紅色標記一致，推薦書有明顯權重，其餘書封仍保有各自顏色。分類、搜尋、單書預留與待預留袋，都在該出現的位置。手機版保留推薦書與兩欄書架，不會把逛書變成單調長表單。[桌面第一眼](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/ordinary-cold-242/bookshop-01-first-look.jpg)、[手機逛書](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/ordinary-cold-242/bookshop-13-mobile-shop.jpg)

最破壞完成感的是桌面書籍詳情。從列表已看清楚的封面，進入詳情後只剩細直線，大片區域留白。這個問題位於從「想看這本」走到「決定預留」的核心畫面，所以對視覺與操作品質的評分都有明顯影響。[桌面詳情的封面顯示](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/ordinary-cold-242/bookshop-03-detail-settled.jpg)

### 完成結果與採用理由

兩筆預留都保存正確書名、日期、金額、聯絡資料與備註。YB-0001可在取書台搜尋、下載、記已取；手機另外完成YB-0002，重開後待取1與已取1正確。成功頁把編號、取書日期、地點、書籍與金額排得很清楚，手機取書台也有合理密度。[取書台](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/ordinary-cold-242/bookshop-09-pickup-desk.jpg)、[手機預留成功](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/ordinary-cold-242/bookshop-16-mobile-success.jpg)、[手機重開取書台](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/ordinary-cold-242/bookshop-18-mobile-reopened-desk.jpg)、[手機已取列表](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/ordinary-cold-242/bookshop-19-mobile-reopened-collected.jpg)

我願意讓小書店用它做預留與取書；讀者和店員兩側的完成結果可靠。桌面詳情封面需要修好，才能把它評為世界級。

### 所有扣分與重現方式

**B1：桌面詳情的封面變成細直線。視覺 −1.5、日常效率 −1、操作細節 −1.5。**  
前置：1440×960。操作：逛書 → 開《沿著河，慢慢走》詳情，等待畫面穩定。列表仍能看到完整封面，詳情內只有細直線和大面積空白；等待後結果相同。使用者失去原本用來辨認、評估這本書的圖像，想再次看封面要關閉詳情回列表。畫面：[B1 首次詳情](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/ordinary-cold-242/bookshop-02-book-detail.jpg)、[B1 等待後詳情](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/ordinary-cold-242/bookshop-03-detail-settled.jpg)。

**B2：手機詳情的書目與封面之間留白過大。視覺 −0.5、手機／鍵盤 −0.5。**  
前置：390×844。操作：搜尋「把日子」→ 開《把日子摺成一頁》。作者／價格與可見封面之間有一百多像素空白。封面正常，但第一屏的高度花在這段空白，使圖像和介紹的閱讀密度偏低。畫面：[B2 手機詳情](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/ordinary-cold-242/bookshop-14-mobile-detail.jpg)。

## 3. 慢日 MANRI — 93，願意採用，達到世界級門檻

### 第一眼與美學判斷

慢日有五者中最鮮明的地方氣氛：大字、街巷照片、棕色線條、米白底與留白形成完整攝影品牌。作品分類、作品大圖、方案和詢問彼此可接續；從公開網站進工作室追蹤，字體、色彩與控制風格仍一致。[首頁](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/ordinary-cold-242/photography-01-first-look.jpg)、[作品詳情](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/ordinary-cold-242/photography-03-work-detail.jpg)、[工作室追蹤](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/ordinary-cold-242/photography-10-tracked-draft.jpg)

我的家庭攝影需求讓我對第一張大圖比較挑剔：它對街巷環境的說明很強，人物表情和家庭互動很小。後兩張家庭作品才更直接回答我要不要找它拍一家三口。這影響了視覺內容選擇的一分，沒有改變整個網站的成熟度。[家庭作品分類](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/ordinary-cold-242/photography-02-family-works.jpg)

### 完成結果與採用理由

家庭方案、人數3、2027年1月、週末、用途、需求、姓名與聯絡方式都保存完整。txt和eml有實際產物；重新開啟後，入口改為「繼續詢問」，符合已存草稿的狀態。工作室收進草稿後，可以直接設定已聯繫、下次追蹤日與備註，並保存歷程。

手機版追蹤尤其有效：客戶、進度、日期、備註、原始需求各自清楚，沒有多餘框卡或說明段。補寫客戶已回覆週末上午可行後，重開仍在，歷程增加為2。[重新開啟追蹤](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/ordinary-cold-242/photography-13-reopened-tracking.jpg)、[手機追蹤](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/ordinary-cold-242/photography-14-mobile-tracking.jpg)、[手機保存](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/ordinary-cold-242/photography-15-mobile-saved-tracking.jpg)。

我願意採用，攝影師側已具備明天就想繼續用的工作節奏。客戶側寄送彈窗的主次動作是下一個最值得調整的點。

### 所有扣分與重現方式

**P1：領頭家庭作品以街景為主，人像資訊弱。視覺 −1。**  
前置：以家庭攝影顧客身分進入。操作：看首頁 → 家庭分類 →「巷口的日常」。最大的主圖重點是街巷，人物在畫面中很小。對本次要拍兩位大人與孩子的決定，需要再查看較近的家庭作品，才能判斷人物效果。畫面：[P1 首頁主圖](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/ordinary-cold-242/photography-01-first-look.jpg)、[P1 家庭作品](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/ordinary-cold-242/photography-02-family-works.jpg)、[P1 領頭作品詳情](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/ordinary-cold-242/photography-03-work-detail.jpg)。

**P2：寄送詢問把.eml下載作為最強主動作。日常效率 −1、操作細節 −1。**  
前置：完整填好家庭詢問並保存。操作：點「寄送詢問」。彈窗主按鈕是「下載郵件.eml」，「開啟郵件程式」為次要外框按鈕。使用者要先決定怎麼處理郵件檔或郵件程式，而最強的視覺導向是下載檔案。這使送出意圖多了一層工具選擇。畫面：[P2 寄送彈窗](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/ordinary-cold-242/photography-07-send-inquiry.jpg)。彈窗有清楚說明要在郵件程式確認後送出，保存與下載本身都成功。

## 4. Morrow Press — 94，願意採用，達到世界級門檻

### 第一眼與美學判斷

Morrow最有專屬產品性格。深紫工作列表、紙張色背景、大幅印刷成品與兩條墨色色帶，在同一張工作單上說明了「這是什麼工作」。畫面沒有被通用儀表板卡片占滿；主要物件就是作品與規格，估價是明顯結果。[第一眼](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/ordinary-cold-242/morrow-01-first-look.jpg)、[自己建立的印刷工作](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/ordinary-cold-242/morrow-05-saved-job.jpg)

我上傳自己的兩色作品後，這個構圖仍成立。它不是只靠漂亮預設稿撐住畫面。較弱之處也來自同一個選擇：作品佔很大，而反覆編輯的規格集中在右邊窄欄，備註與價格明細要捲動。

### 完成結果與採用理由

300份、A5、雙面、Chalk120gsm、Forest／Coral得到96；改350份與Ready後，列表、主頁、104總價與175張A4用紙一致。比較窗提供不同數量與單價，能幫我直接做數量決定。價格明細48＋24.50＋31.50＋0＝104，實際捲動後四列全部可讀。[數量比較](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/ordinary-cold-242/morrow-07-compare.jpg)、[350份與Ready](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/ordinary-cold-242/morrow-08-revised-ready.jpg)、[完整價格明細](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/ordinary-cold-242/morrow-17-desktop-visible-breakdown.jpg)

手機可修改備註、保存，關閉重開後新句仍在。它將作品縮成縮圖，保留規格控制的完整性；總價要往下捲到表單底部。[手機保存備註](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/ordinary-cold-242/morrow-12-mobile-saved.jpg)、[手機總價位置](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/ordinary-cold-242/morrow-16-mobile-total-after-scroll.jpg)

我願意每日用於這類兩色印刷工作單。視覺個性與真實工作物件連在一起，估價、比較與延續也完整。

### 所有扣分與重現方式

**M1：桌面作品與設定的空間比例偏向展示。視覺 −0.5、日常效率 −0.5。**  
前置：1440×960，開啟這張含自訂作品的工作單。操作：編修規格與Production notes。作品佔主要寬度，右側窄欄需獨立捲動才能看全備註與明細。成品呈現很漂亮，但反覆改規格時會多花捲動動作。畫面：[M1 初次配置](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/ordinary-cold-242/morrow-01-first-look.jpg)、[M1 編修後配置](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/ordinary-cold-242/morrow-08-revised-ready.jpg)。

**M2：展開價格明細後，數字仍在可見區外。日常效率 −0.5、操作細節 −0.5。**  
前置：桌面規格欄已到Price breakdown入口。操作：點展開。三角形變成展開，數字卻仍在固定總價區上緣以下的捲動區；再捲一次才看全四列。使用者的「看明細」動作沒有立即把需要的數字呈現出來。畫面：[M2 展開當下](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/ordinary-cold-242/morrow-08-revised-ready.jpg)、[M2 再捲後](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/ordinary-cold-242/morrow-17-desktop-visible-breakdown.jpg)。

**M3：手機固定保存按鈕與估價不總在同屏。手機／鍵盤 −1。**  
前置：390×844，從上方打開MP-1043。操作：查看／修改規格，再往下捲到總價。Save job固定在底部，Estimated total一開始在可見區外，捲下去才看到104。反覆確認價格與保存時需要額外移動視線與捲動。畫面：[M3 開啟工作單](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/ordinary-cold-242/morrow-11-mobile-job.jpg)、[M3 捲到估價](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/ordinary-cold-242/morrow-16-mobile-total-after-scroll.jpg)。

## 5. 留白 Frame Studio — 97.25，最願意作為每日工作台

### 第一眼與美學判斷

留白最有效地把美感轉成工作速度。列表中的作品、客戶、狀態、交期與金額可直接掃讀，右側把照片、尺寸、四種材料報價放在一起。深綠選中態、細線、紙色與serif標題有溫度，也保持明確層次。[第一眼](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/ordinary-cold-242/frame-01-first-look.jpg)

它最出色的地方是材料比較：四個選項直接顯示各自總價，我不必逐個切換、記住上一個數字再算差價。到手機上，這個關係仍成立；尺寸、選項、總價、備註、保存與下載，都在自然的閱讀順序裡。[材料與價格比較](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/ordinary-cold-242/frame-05-revised-quote.jpg)、[手機案件](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/ordinary-cold-242/frame-11-mobile-case.jpg)

### 完成結果與採用理由

新案件的未完成草稿先被保留，之後補好姓名、聯絡方式、交期、原創圖片、30×40尺寸與完整備註。從木框一般玻璃1134改為低反光1230，計價為框1.4m×420＝588、玻璃0.12m²×1600＝192、工費450，合計1230。報價HTML實際打開後，作品、客戶、尺寸、材料、交期、備註與總價都可讀。[新案草稿](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/ordinary-cold-242/frame-02-new-case.jpg)、[實際打開下載報價](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/ordinary-cold-242/frame-08-downloaded-quote.jpg)

確認並製作後，列表與案件都顯示製作中；重開仍正確。手機補上完成後先簡訊通知、保存，再次關閉重開仍保留。[製作中](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/ordinary-cold-242/frame-07-production.jpg)、[手機保存](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/ordinary-cold-242/frame-12-mobile-saved.jpg)、[手機編修後重新開啟](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/ordinary-cold-242/frame-13-mobile-edit-reopened.jpg)

我最願意直接採用這一個。估價、材料、製作進度與手機操作彼此支援，主工作畫面幾乎沒有需要繞路之處。

### 所有扣分與重現方式

**F1：原始圖檔名的視覺份量偏高。視覺 −0.5。**  
前置：1440×960，開既有或自建作品。操作：看作品預覽下方。原始圖檔名與更換照片另外佔一列；作品名稱與預覽已提供辨識，原始檔名在現場估價的價值較低。這是一個可以更安靜、更緊湊的次要區域。畫面：[F1 預設案件](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/ordinary-cold-242/frame-01-first-look.jpg)、[F1 自建案件](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/ordinary-cold-242/frame-05-revised-quote.jpg)。

**F2：工作量與全部數量需要自行對照。日常效率 −0.5。**  
前置：首次進入。操作：看「手上的作品5件」，再看「全部6」與「已取件1」。標題與全部數量不同，需要由已取件數推論前者計算尚在處理中的案件。這讓我在第一眼停下來核對了一次。畫面：[F2 計數](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/ordinary-cold-242/frame-01-first-look.jpg)。用更準確的現有標籤即可減少這次停頓。

## 觀察如何影響判斷

**留白的高分來自關係安排。** 四個材料選項帶各自價格，減少記憶與反覆點擊；手機把同一個決策保留下來。Morrow有更強的作品展示，但為展示讓出部分規格操作空間。這兩者都成熟，適合的工作節奏稍有不同。

**Stillwork與頁邊的扣分集中在使用當下真正看的畫面。** Stillwork的文字、保存和手機跳段都正常，長文導航的空間優先順序卻不理想；頁邊預留與取書都可靠，但詳情頁丟失封面，削弱了逛書的核心體驗。這些差異直接影響我對完成度的感受。

**五者的工作延續在本次任務都沒有失分。** 草稿、已保存文字、數量、價格、圖片、狀態與手機補記都有實際的重新開啟證據。測試數量沒有額外加分；它們的可靠結果讓設計與日常效率成為最後的差異來源。

## 排除的錯誤與已解決疑點

- 慢日04腳本沿用「詢問拍攝」入口；保存草稿後介面已改為「繼續詢問」。後續按新入口成功。這是腳本假設。
- 頁邊06腳本在手機沿用桌面「已取1」按鈕；手機正確改用「預留狀態」下拉選單。07按實際手機控件成功。
- 慢日詢問入口的初次截圖在轉場途中；等待穩定後正確回到頁首。
- 原生日期欄位的分段Tab、對話框鍵盤紀錄中的BODY轉換，沒有被當成已證實的產品故障。
- Stillwork手機Outline存在，已實際點「預算」完成跳轉。
- Morrow展開明細後再捲動，全部價格列完整可讀；扣分是可見性與回應順序。
- Stillwork文件中的重複主題文字來自原稿，沒有扣產品分。

## 證據與可延續資料

原始規則、第一眼與中途觀察均保留：[protocol.md](sandbox:/home/nvidia/ping/productive-ui/docs/reviews/v08/ordinary-cold-242/protocol.md)、[first-impressions.md](sandbox:/home/nvidia/ping/productive-ui/docs/reviews/v08/ordinary-cold-242/first-impressions.md)、[observations-02.md](sandbox:/home/nvidia/ping/productive-ui/docs/reviews/v08/ordinary-cold-242/observations-02.md)、[observations-04.md](sandbox:/home/nvidia/ping/productive-ui/docs/reviews/v08/ordinary-cold-242/observations-04.md)、[observations-07.md](sandbox:/home/nvidia/ping/productive-ui/docs/reviews/v08/ordinary-cold-242/observations-07.md)。每張圖旁均有同名JSON，保存當時URL、viewport、可見文字與ARIA。所有runner及原始輸入在 .artifacts/ordinary-cold-242；原始stdout在 evidence/v08/ordinary-cold-242 的01–09日誌。

[封存分數JSON](sandbox:/home/nvidia/ping/productive-ui/docs/reviews/v08/ordinary-cold-242/scorecard-sealed.json) 包含每個扣分ID、分項扣分額、重現流程、直接觀察、使用者影響與原圖清單。後續Skill採用評估會另存文件，保留這份產品分數。
