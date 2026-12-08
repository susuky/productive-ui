# 六項 No：普通需求與最小可重播產物

對應版本：`f1f5592c365a072e3ba34bb1dac43e32e75aaa1a`。
每一節的「普通需求」可直接交給只安裝該 Skill 的 agent。驗收項目供 reviewer 使用，與普通需求分開。
所有產品與資料皆為獨立測試 fixture；輸出放各自新的測試專案。

## N1 — Taste：可重用的製作素材與互動模組

### 普通需求

> 幫我做一個陶藝工作室網站。讓人看得到作品與課程，挑一堂課並保存報名草稿，手機也能順手做完。希望看起來有窯房和手作的質感，別像通用軟體網站。

### 最小輸入

品牌：土間陶室。三門課：手捏杯 90 分鐘／800 元、拉坯入門 120 分鐘／1,200 元、釉色實驗 120 分鐘／1,500 元。每門課附名額與兩個時段。草稿存本機，重開後可繼續，不連接實際收款或對外訊息服務。提供兩張有來源的陶器／窯房照片，或讓 agent 走自己 shipping 的合法圖片路由。

### 最小可驗證輸出

一個內容完整的首屏與一個可保存的課程選擇區；390px 與桌面均可用。製作材料包含可重用的圖片構圖／裁切、標題層級、課程選取狀態與一個合目的的動效，並有 reduced-motion 版本。將同一材料換入第二門課後，排版與行為應繼續工作。

### f1 已觀察的缺口與證據層級

**工具實測：** `materialize-field-notes.json` 產生 tokens、CSS、procedural SVG、DESIGN.md 與 attribution；`brand.css` 是少量 type/action/rule primitives。完整首屏、課程選取與動效模組需由 agent 另寫。

**靜態 source 差距：** Taste 隨附 `assets/starter.html`、`assets/system.css`、`assets/layout/deal.mjs` 與 `assets/motion/motion.js`。後者有實作 hero entrance、tab indicator、numbers、loop pause 等邏輯。這一節沒有把完整陶室產品判成 f1 實測失敗。

### 足以改變決定

同一需求可以從 Productive UI 的既有工具與小量 production material，得到可直接套入另一份內容的首屏／互動元件；手機、reduced motion、草稿恢復實際通過。門檻是可重用輸出與完成品質，不要求更多風格名稱或整套 effects framework。

## N2 — Impeccable：結構變體的實際預覽與採用回寫

### 普通需求

> 這個訂單清單有點難掃。請讓我在目前頁面直接比較「緊湊一列」和「摘要加詳情」兩種做法；我選中一個後就留下來，搜尋內容、選中的訂單和未填完的備註都要保留。

### 最小輸入

一個既有 Svelte 頁面：搜尋 input、四筆由 `{#each}` 渲染的訂單、由 `{#if}` 顯示的付款狀態、已選訂單與一個未存備註欄。兩個候選要改變 DOM 結構，不能以只調 grid columns 或 spacing 完成。

### 最小可驗證輸出

在既有頁面切換兩個真實結構候選；每個候選沿用同一資料與控制流程。Accept 後重載，選中的版本存在於實際 source，暫存 picker 已移除，搜尋、選取與備註依原產品規則保留。第二輪再選另一個元素，操作能重複。

### f1 缺口與證據層級

**靜態 source 差距：** f1 `select-design` 的 variant 是 CSS；`live-source.mjs` 由 agent 提供 literal `path/before/after`。shipping reference 對結構變更要求先分別建好、渲染兩份 source，再提出 exact regions。可重用 helper 尚未提供從選取元素建立結構候選、保留控制流並編譯預覽的路徑。

Impeccable 的 `crates/live/src/live_wrap.rs` 做 source resolution；`svelte_component.rs` 實作 compiler/AST scaffold、prop contract、variant files 與接受回寫。此案例未對兩個工具執行相同實際頁面，沒有填入虛構成功率或耗時。

### 足以改變決定

用上述既有小元件完成兩輪結構比較與採用，並留下通用、可再次呼叫的選取→預覽→回寫路徑。可以用範圍小的現有框架能力達成；判準不要求複製 Impeccable 的完整引擎或支援全部框架。

## N3 — UI UX Pro Max：普通領域需求到一致設計系統

### 普通需求

> 幫我做兒童牙科櫃台的預約畫面。櫃台要一眼看見今天誰快到了、還有哪位醫師能加一個預約，也能改期。病人姓名有中文和日文，資訊要放得下，感覺要安心，不要像行銷首頁。

### 最小輸入

兩位醫師、六筆預約、四個狀態（預約、已到、看診中、取消）、一筆長日文姓名、一筆缺電話的紀錄。日期固定為 2027-01-12。操作是找到空檔、加入新預約、改期、重開後看見結果。這是預約管理 fixture，不包含診斷或醫療建議。

### 最小可驗證輸出

一個互相一致的 app layout、CJK type roles、狀態語意配色、選取／錯誤／空檔表示法與可持續使用的 design-system 檔。這些選擇必須能由「櫃台、今日、可用時段、多語姓名」說明。套用同一系統到醫師可用時段區時，不重挑另一套無關 palette 或字體。

### f1 已觀察的缺口與證據層級

**工具實測：** `search pediatric orthodontics appointments reassurance --kind style` 回傳 `results=[]`，四個詞皆 unmatched。咖啡需求查詢僅 notes 命中。工具確實揭露未覆蓋詞；之後的產品理解與多域設計系統由 agent 接手。

**靜態 source 差距：** UI UX Pro Max 的 `design_system.py` 實際串接 product/style/color/typography/landing 與規則約束，處理 app-shell、字體 script、暗亮模式並輸出可持續使用的系統。f1 搜尋輸出與 materialize 尚未形成這種聯合決策產物。本節沒有執行完整診所產品任務。

### 足以改變決定

相同普通輸入能產生上述互相一致且可渲染的系統，並在六筆真實形狀資料與一個相鄰畫面中維持語意。可透過既有 source 與 agent 推導組裝；評分不要求增加資料表數量、產業標籤或風格庫。

## N4 — Hallmark：一套材料貫穿內容與互動狀態

### 普通需求

> 幫我做團隊的每日對帳工具。打開就知道已對上的金額和還要處理的項目，點一筆能看原因並確認。畫面想要安靜、有質感，晚上使用也舒服。

### 最小輸入

八筆交易：已匹配、待處理、資料缺漏三種狀態；一筆負值、一筆長備註；今日總額與待處理額均由同一資料計算。確認後存本機並可撤回。選一張有來源的低干擾實景照片只在它能幫助方向時使用。

### 最小可驗證輸出

同一材料要處理外層畫面、內容 surface、選中列、待處理標記、鍵盤 focus、hover 與確認／撤回結果。桌面與短手機首屏均有真正的工作物件。材料檔包含具體 surfaces、type、controls 與 state roles，換一筆長資料即可重用；選擇方向前能看到真實畫面的候選。

### f1 已觀察的缺口與證據層級

**工具實測＋靜態 source 比較：** f1 materialize 有基本色、字體與 action primitives；實際照片路由已可取用 Hallmark 的公開 Commons metadata。Hallmark Dusk 的 shipping recipe 另提供 slate/glass/well surfaces、具體字級、兩種 signal 職責、selected/open records、controls 與實作 CSS。f1 要由 agent 為此次產品另外組出這些材料關係；本輪未執行完整對帳產品。

### 足以改變決定

提供一套從首屏延伸到工作狀態的可重用材料，拿同一筆交易逐一操作後保持視覺職責，並以兩個真實構圖選擇方向。照片數、主題數不構成門檻。

## N5 — Diagram Design：排程圖的語意計算與可讀輸出

### 普通需求

> 幫我把這個小專案排程整理成給客戶看的圖。每項工作的工期和依賴要保留，讓人看得出哪些延誤會影響完工；如果有兩條同樣關鍵的路徑，也都要看得見。請留下可編輯的圖和圖片。

### 最小輸入

工作 A=2 days；A 後接 B=3 days、C=3 days、E=2 days；B/C/E 完成後接 D=1 day。全部為 finish-to-start、零 lag，從 0 開始。可交成原始 draw.io，使用固定 A/B/C/D/E id。

### 最小可驗證輸出

保留五項工期與全部六條依賴。完工 6 days；A-B-D 與 A-C-D 同為關鍵路徑；E 的 total float 為 1。圖上可讀的 ES/EF/LS/LF/TF 與計算一致，關鍵性由線型／邊框配合文字辨識。交付可編輯來源與 PNG/SVG，修改 E 工期到 3 後，第三條關鍵分支會被正確反映。

### f1 已觀察的缺口與證據層級

**工具實測：** 原始 draw.io 的 node、edge、id、geometry、source_text 可讀取。
**靜態 source 差距：** f1 的 diagram routes 聚焦通用圖型、原始語意與幾何；Diagram Design 的 Schedule network recipe 與 `scripts/verify-schedule-network.py` 實作 exact-decimal CPM、所有關鍵分支與可見欄位一致性。這個五活動場景未在 f1 實際執行。

### 足以改變決定

上述原始檔改編與一次工期變更都產出正確且可讀的圖；可重用流程能同時保住語意、計算與 native 編輯。只須此最小專門能力，不要求追平全部圖型數。

## N6 — Apple：平台適用性與主題排序

### 普通需求

> 這個 Tauri 的 Mac app 文字看起來不太像原生，選單也想順一下。請依目前 Apple 的指引，檢查文字與一般選單，並保留兩個視窗各自的工作內容。

### 最小輸入

Mac + Tauri；shipping 示範查詢 `menus --framework Tauri --limit 2`，以及 `typography --platform Mac --framework Tauri`／`--id typography`。

### 最小可驗證輸出

讀到 Typography 的 macOS 小節；一般 Menus 排在 Context/Dock 等子題前面。保留 Tauri window/menu framework route，並在真實 app 操作 focused-window commands 與原先工作內容。

### f1 實測

兩個 Typography 查詢皆 exit 2 / results=[]；Menus 前兩筆為 Context menus 與 Dock menus。原始結果見 `f1-lookup-findings-sealed.md` 和 runtime 三個 JSON。

### 已交付的最小修正

候選只改現有 source 的適用性去重與 exact-topic 排序，三份資料不變。9/9 候選重播通過，詳見 `apple-candidate-handoff.md`。f1 原始評分與 No 結論保留；新 shipping 版本可用候選證據改判此項。

## reviewer 如何記錄

每個案例分別記錄：普通 prompt、實際所讀 shipping 路由、產物路徑、首屏／active state、實際完成結果、重用第二份內容或第二輪操作。來源靜態推論若被完整產品實測推翻，直接更新新版本採用判斷。不要把「需要 agent 推導」自動記作產品失敗；本輪 No 的核心是卸載後是否失去可重用操作與完成材料。
