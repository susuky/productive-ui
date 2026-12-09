# Productive UI 359：獨立 Phase 2 評估

## 結論

我會把 Productive UI 359 作為一般產品工作的主用 Skill。採用評分為 **86/100**。我以唯一 359 Skill 完成的普通任務成品 **Soundings 為 91/100**；先前 Training Atlas 固定 358 候選的 Phase 1 **88/100 維持不變**。

Soundings 第一眼安靜、清楚，讓我願意使用；驚豔程度尚未到頂。它已能支持完整的觀測筆記與下一班交接。我願意日常使用，對「沒有設計背景的人，是否已得到世界級體驗」的答案是 **未達**。主要差距是長文返回位置、接手草稿的狀態與放大文字後的操作效率。

我會保留這份 Skill 作為預設產品工作方式，並按任務採用平台與專門工具。九個官方專案的現況讓「唯一安裝」缺乏吸引力：瀏覽器平台選擇、Stitch 轉換、Apple HIG 與可出版圖表，都有非常明確的專用入口。

**100,000 stars：有這個量級的市場與潛力。當前最有力的主張，是把普通需求做成完整可用、能延續真實工作的產品。要讓我預期它能到 100,000，還需要更容易辨識的成品、很短的首次成功路徑，以及可以迅速看懂的公開示範。**

本報告的成品評分、第一眼與剩餘扣分，已於讀取競品前封存於 phase2-product-seal.json。後面的官方來源比較用來決定採用位置，沒有改寫產品分數。

## 評估順序與既定標準

2026-12-09 07:16:05.718 UTC，我先封存 phase2-criteria-sealed.json，再閱讀唯一授權的 359 Skill。產品權重為第一眼與視覺 15、日常流暢 25、內容與工作延續 25、響應與無障礙 20、回饋與恢復 15。Skill 採用權重為自主選題與完整交付 30、普通成品質量 25、跨風格可轉用性 20、指引與驗證成本 15、安裝與日常可用性 10。

成品於 **07:56:18.436 UTC 封存 91 分**，封存物記錄 competitorSourcesRead:false；隨後直接開啟九個指定官方 GitHub repository。比較依據是官方公開的操作範圍、安裝方式與具體工具，再配上我本次使用 359 的實作與操作結果。未採用作者 benchmark 或其他 reviewer 的評分。

Skill 完整來源是 docs/reviews/v08/skill-refinement-359/after/，60 個檔案，合計 711,863 bytes；核心 SKILL.md 為 15,290 bytes。本輪實際按任務讀核心及 art-direction、interaction、frontend-engineering、measure、layout、typography、charts、accessibility 等相關指引，使用其文字放大、介面稽核及 workspace 量測工具。所有工作在自有副本與 runtime 進行，固定 Atlas 候選及兩個正式專案維持原狀。

## 普通任務與實際交付

任務是替港區觀測人員完成一個「讀整天觀測、補寫交班、交給下一班」的工具。提供資料包含三筆觀測、雙語長文、較早筆記與尚未完成的晚間草稿。我先把完整原始值、段落、換行、紀錄關係與待續文字納入工作，再決定畫面。

成品使用左右帳簿構圖：左側三筆實際水位可以直接比較，右側完整閱讀與編輯選定筆記。手機則保留清楚的日誌與單筆閱讀路徑。三個離散讀值保持獨立，沒有補造連續潮汐曲線。完整輸入沒有實際媒體檔案，因此本輪保留原文內的照片敘述與來源關係，沒有產生虛構附件。

我用相同完整資料實作兩個有實質差異的構圖：上方三張讀值卡的 sheet，以及側邊比較欄的 ledger。Ledger 讓原始完整筆記在桌面第一個 900px 高度內閱讀，並保留觀測身份；sheet 當時需要約 1,227px。選擇依據是閱讀和修訂工作，兩個版本的畫面都保留。

已完成的功能包括完整筆記與歷史、可恢復工作草稿、已儲存修訂的 Undo/Redo、重新整理後續作、兩個獨立使用端的修訂衝突處理、失敗後保留輸入與重試、完整 native JSON 下載，以及在真正空白的新 runtime/profile 中透過 UI 匯入、完整匯出、接續下一班的新工作。

完整交付目錄：

`/home/nvidia/ping/productive-ui/.artifacts/atlas-cold-364/phase2/deliverable/`

其中 app/ 是最終原始碼；original-full-day-with-pending.json 是完整未改來源；final-day.json 是實際下一班完成工作的原生檔案；runtime/day.json 是可直接啟動的最終工作狀態；README.md 記錄操作方式。

從交付目錄啟動：

```sh
python3 app/server.py --port 27023 --state runtime/day.json
```

開啟 http://127.0.0.1:27023/ 。空白接手端可用：

```sh
python3 app/server.py --port 27024 --state recipient/day.json --empty
```

成品只需 Python 3 標準函式庫。完整資料透過 Day options → Open day file 匯入。封存時已關閉自有瀏覽器、兩個 server 與 Xvfb；runtime-closed.json 證明其 PID 消失、27023/27024 沒有 listener。持續 controller 僅用來完成報告封存。

## 91 分的每項依據

| 項目 | 得分 | 具體判斷與扣分 |
|---|---:|---|
| 第一眼與視覺 | 13/15 | 深綠、暖紙色、清楚的讀值與長文階層令人願意閱讀。紙本帳簿語言熟悉，尚未形成足夠強的獨有視覺記憶，扣 2。 |
| 日常流暢 | 22/25 | 編輯、儲存、切換與下載能完成。閱讀捲到 400px 後切換再返回會變 0px，扣 1；接手未完成文字需要 Review draft 再 Continue，扣 1；手機比較兩段完整筆記要分次開啟，扣 1。 |
| 內容與工作延續 | 25/25 | 原始 headers、三筆非筆記值、全部原文、既有歷史、原始草稿完整保留；真正空白接手端的完整匯出逐值相同，接著新增工作並 reload 成功。 |
| 響應與無障礙 | 18/20 | 320/390/1440、兩種文字 200%、原生 Chrome 200%、鍵盤與觸控都能完成。root 文字 200% 的身份資訊與編輯區仍花較多垂直空間，頁面加原生 textarea 形成兩層捲動，扣 2。 |
| 回饋、恢復與收尾 | 13/15 | 失敗儲存與衝突可續作。真正空白工作區仍顯示預設 9 December 日期，扣 1；接手者儲存後，舊工作副本仍可能呈現 Review draft，歸屬與完成狀態不夠清楚，扣 1。 |
| **合計** | **91/100** | 第一眼安靜精確，日常使用願意，世界級判準未達。 |

直接畫面為 evidence/v08/atlas-cold-364/phase2/screens/025-final-desktop.png 與 024-final-phone-reading.png。閱讀位置扣分有 reading-return-position.json；空白與接手後狀態是 018-recipient-empty.png 與 021-recipient-completed.png。評分表與原始封存完全一致。

## Skill 有沒有促成自主改善？

**有，而且最明顯的增益落在完整操作中。** 我先把使用者、工作、對象、完成結果與會留下來的內容寫進 brief，再選構圖、實作與操作。這讓原始長文、尚未完成的文字與下一班接手成為核心工作，而非最後補上的測試項目。

實際操作發現並修好的問題如下。首輪失敗全部保留；精確修復後只重播相應風險與必要矩陣。

| 首輪問題 | 操作證據 | 最終處理 |
|---|---|---|
| Edit → Read → 立即 Download 時，畫面文字完整，下載卻漏掉尚在 debounce 的草稿 | immediate-pending-first.json：visible exact 為真、export pending exact 為假 | 匯出前完成 pending flush；immediate-pending-after.json 為真 |
| Undo 後立即 reload，原先 accepted 操作被等待草稿流程中斷 | two-client-first-failure.json、008 的首輪截圖 | 用已捕捉的 record ID 完成儲存操作與進度回饋；跨其他筆修改後 Redo 仍正確 |
| 真正中斷儲存時顯示 Failed to fetch | failure-recovery-first.json | 清楚說明連線中斷及保留內容，沿既有 Save 重試；failure-recovery-after.json 成功 |
| 320 root 200% 將身份擠成單字垂直欄；390 body 200% 出現時間與姓名重疊 | visual-findings-first.json、matrix-320-root-list.png、matrix-390-body-list.png | 以內在寬度與 flex wrap 重組時間、身份、讀值；矩陣及實圖修復 |
| 編輯時 saved footer 因 CSS 覆蓋 hidden 再次出現 | 首輪 source 與 actions | 統一 hidden 行為，避免重複操作區 |
| 手機清單缺少可見 H1；unfinished 標籤低於此次字級目標 | axe-list-first.json、首輪矩陣 | 保持原有外觀建立 heading、提高標籤字級；最終三個頁面 axe 0 violations |
| 編輯標頭太高；後來加入 sticky footer 又遮住 textarea 的部分位置 | active-final/ 的第一輪與首輪截圖 | 將返回整合到既有標頭、保留必要身份、縮短操作文案；最後移除 sticky 行為 |

其中最有資訊量的發現是：**自動稽核回報零項，實圖仍有單字直排與重疊。** Skill 的量測工具讓問題能被記錄，但我仍須對完整姓名是否好讀、活動編輯區是否被壓縮作實際判斷。這是採用成本與世界級判準的扣分來源。

這個版本提供很好的「做到完成」方向；最終仍保留閱讀位置與舊草稿狀態問題。它的自主改善有實證，完成門檻還有提高空間。

## 完整性與實際操作證據

原始三筆全文、兩份較早筆記與晚間草稿，在自有修改前都透過 UI 完整讀回。原始文字的開頭換行、中文段落及各筆記關係保留。未修改就儲存、編輯後回復、native Undo/Redo 都有原生完整檔案逐值比較。

我在上午與中午筆記加入實際雙語交班修訂，切換紀錄與 reload；另一個獨立 profile 在 390px 觸控環境修訂中午紀錄，第一端保留自己的 pending 並看到雙方完整文字。接著運作已儲存修訂的 Undo、在另一筆內容新增工作、再 Redo，保留另一筆的新內容與草稿。原始晚間草稿的文字編輯、native Undo/Redo/Undo 也回到原值。

真正空白接手 runtime 的原生 day 值為 null，Download disabled；不合格式的檔案有清楚錯誤。匯入 final-day-before-transfer.json 後立刻完整下載，recipient-restored-day.json 逐值相同，包含 workingCopies 與 actionHistory。接手者再從 UI 繼續完整 pending、加入下一班雙語檢查結果、Save、reload，最後 native 匯出 recipient-final-day.json。

recipient-completed-retention.json 記錄 headers、所有三筆非筆記欄位、原始 note 與 history、原始 drafts、pending resumed exact、next-shift reload exact 均為真。final-complete-ui-readback.json 保存最終三筆 current/history/working copy 的實際 UI 文字與完整比對值。

響應檢查包括 320、390、1440，normal、root 文字 200%、body 文字 200%，清單與編輯共 18 個狀態；最終 matrix-verified/ 為零頁面橫向溢出、零量測身份/讀值重疊、零該工具回報問題。另做六個活動編輯狀態、390×480 短手機的文字末端、Read/Save 及 history 開關的鍵盤焦點。

原生 Chrome 200% 使用瀏覽器 Ctrl 加號，1440×900 / DPR 1 變成 720×450 / DPR 2，visualViewport scale 與 CSS zoom 都為 1；真正瀏覽器畫面保存在 017-native-chrome200-browser.png。Playwright 的同次截圖上方出現空白帶，原始截圖與實際 Xvfb 瀏覽器截圖一併保留。

移除 sticky footer 後，最終 textarea 可見部分的 25 個 hit points 皆可命中，Read/Save 可見且可操作。自動捲動後 textarea 底緣有約 1.11px 在 viewport 外，fullyWithinClip 為 false；沒有把這個欄位改寫成 true。長 textarea 保持原生內部捲動，這項使用成本已列入 18/20。

清單、editor、history 的最終 axe 結果為零 violations。reduced-motion 媒體查詢成立且當時沒有進行中的動畫，browser-events.json 沒有 page errors。空白、錯誤、衝突、失敗保存與恢復均有操作記錄。

## Skill 採用評分：86/100

| 採用標準 | 得分 | 得分與扣分理由 |
|---|---:|---|
| 自主選題與完整交付 | 27/30 | 普通 brief 足以推進到實際保存、跨端衝突、完整接手；自行發現並修好匯出與 Undo 的時序問題。返回閱讀位置與已接手草稿狀態仍留下 3 分差距。 |
| 普通成品質量 | 23/25 | 最終清楚、完整、可用，成品按既定權重 91 分。視覺語言仍熟悉，尚未形成強烈獨有記憶。 |
| 跨風格可轉用性 | 17/20 | 能從同一工作產生實質不同構圖，涵蓋內容、互動、響應、狀態與交接。平台與專用輸出已有更直接的官方來源；本輪最強實證集中於資料與長文工作。 |
| 指引與驗證成本 | 10/15 | 核心與多份相關指引提供很多可用細節；閱讀、選擇檢查順序與整理證據的成本偏高。兩個實際文字問題沒有被介面工具報出，量測也要求先正確捲到可見位置。 |
| 安裝與日常可用性 | 9/10 | 完整資料夾可在自有工作區直接採用，沒有額外設計服務帳號需求。此輪已驗證資料夾使用；首次採用的 CLI／多 harness 安裝旅程未成為本輪操作路徑，保留 1 分。 |
| **合計** | **86/100** | **主用：是。唯一安裝：否。** |

我會讓這份 Skill 負責普通產品的預設工作順序：先理解完整工作，再選布局、製作成品、使用、修復、交付。它把容易散落在不同專長中的內容延續、視覺與操作檢查放進同一條路徑，這是我願意持續開著它的原因。

## 九個官方專案的實際比較

以下是 2026-12-09 直接讀取的官方 repository。比較位置由我判斷；公開功能來自各列的連結。Soundings 分數在這些來源讀取前已封存。

| 官方來源 | 本次讀到的具體能力 | 我的採用位置 |
|---|---|---|
| [GoogleChrome modern-web-guidance](https://github.com/googlechrome/modern-web-guidance) | 以相容性資料與定向查詢提供現代 web 平台選擇，含 legacy scan 與平台功能指引。 | 普通產品由 359 主導；選 API、CSS 功能與支援策略時保留此工具。平台資訊的維護來源很明確。 |
| [Google Labs Stitch skills](https://github.com/google-labs-code/stitch-skills) | 16 skills 分成設計、建置與 utilities；有 code-to-design、畫面生成與變體、React/React Native 轉換、多頁 build loop。Stitch 工作需 MCP 設定。 | 已經進入 Stitch 的設計與程式互轉時優先。Soundings 的獨立產品流程較適合 359。 |
| [Jakub Krehel skills](https://github.com/jakubkrehel/skills) | 精細的 interface/layout/type/accessibility 等技能，以及 viewport audit、break、state-machine、variant；AFK 明確自主蒐集證據、選改善、實作並操作。 | 很強的局部 craft 與既有產品自主改善選擇。我選 359 為普通新產品預設；自主性是兩者共有能力。 |
| [Taste Skill](https://github.com/Leonxlnx/taste-skill) | 當前套件有公司網站方向、實際資產、統一設計系統、真實 browser checker 與 finish gate，安裝有明確執行環境。 | 品牌或公司網站值得優先用其完整視覺流程；長文紀錄與工作狀態延續讓 359 更符合此次任務。 |
| [Impeccable](https://github.com/pbakaus/impeccable) | 24 commands、62 deterministic rules、編輯後 hooks、產品與設計文件、可接受變體並修改程式的 live overlay。 | 定向修改既有介面時很有吸引力。359 負責整段工作，Impeccable 可作高頻視覺調整工具。 |
| [UI UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | 設計系統 generator，搜尋產品、風格、色票、字體與 stack；README 列 194 類產品、80 可搜尋風格、22 stacks，也包含文字重排與表單恢復。 | 廣泛初始選型及跨 stack 查詢很實用。我的 359 採用理由是這次完成的工作流程與實際成品。 |
| [Hallmark](https://github.com/Nutlope/hallmark) | 50 種材質方向，依任務構圖、真實 browser lint、新 context reviewer、分層完成門檻；redesign 記錄既有內容與 wiring。 | 強烈視覺方向與 fresh review 的有力選擇。359 套件也保留 Hallmark 的授權來源；本輪增益在完整工作的整合。 |
| [Diagram Design](https://github.com/cathrynlavery/diagram-design) | 54 種圖型、HTML/SVG、語意關係匯入及 fidelity ledger、幾何檢查、CI 與 SVG/PNG/PDF 匯出。 | 做可出版圖表時保留這個直接入口。本輪未用 Soundings 去驗證 359 的圖表工具。 |
| [Apple Design Skill](https://github.com/dickwu/apple-design-skill) | 官方 repo 描述以 123 HIG 頁面作依據，提供跨 framework 術語、引用指引的 finding、平台慣例與 improvement mode。 | 需要 Apple 平台貼合度與 HIG 溯源時採用；359 保持一般產品流程的主用位置。 |

這輪最值得改變的認知是：競品已普遍將「看真實瀏覽器」「重視實際工作」「自主改善」包裝成可執行流程。359 的對外定位應聚焦它在完整普通任務中的具體優勢，例如長文不被摘要取代、待續工作能交給下一人、編輯與匯出順序可靠，以及不同畫面保持同一工作身份。

### 100,000 stars 的判斷

此次官方頁面顯示 Taste 約 **127.3k**、Impeccable 約 **124.3k**、UI UX Pro Max 約 **161.3k** stars。這個量級的設計工具需求已經存在，且能支撐不只一個專案。數字與抓取時間記錄於 official-source-notes.json。

我對 359 的機會判斷是：**有高上限，現階段最該投資的是讓價值在很短時間內可見。** 三個優先動作會提高我對 100k 的預期：

1. 首屏就讓人看到普通 brief、完整的原始工作、可用成品及下一班接手。示範一段別人容易漏掉、使用者確實在意的工作。
2. 讓安裝到首次成果只需一條清楚路徑。長指引留在按需引用；主入口幫 agent 選擇最少而足夠的動作。
3. 提升成品的獨有視覺記憶與日常細節。本輪 91 分已值得用，閱讀返回與草稿歸屬這類每天遇到的摩擦，直接影響人是否會分享與推薦。

「60 個檔案」對維護者有用；對第一次看到專案的人，真正有傳播力的是可直接操作的成果，以及自己願意照著做的一次成功體驗。

## 原始失敗與封存索引

完整原始操作在 product-actions-sealed.jsonl，第一輪失敗在 first-failures.json，主瀏覽器完整 trace 在 soundings-complete-trace.zip。首輪工具失敗亦保留，包括等待手機 detail 中已隱藏的 list、未先捲到可見控制項就量測、同文件導覽保留 History dialog、截圖失敗後提前要求讀圖，以及封存輸入超過工具長度限制。未知 mutation 沒有重送；確認原因後才執行具體後續動作。

核心交付與證據（以下路徑均相對 /home/nvidia/ping/productive-ui）：

| 內容 | 路徑 |
|---|---|
| 普通任務、既定標準 | docs/reviews/v08/atlas-cold-364/phase2-brief.md；phase2-criteria-sealed.json |
| 競品讀取前產品封存 | docs/reviews/v08/atlas-cold-364/phase2-product-seal.json |
| 最終採用分數及報告封存 | docs/reviews/v08/atlas-cold-364/phase2-final-score.json；phase2-final-seal.json |
| 完整可啟動成品 | .artifacts/atlas-cold-364/phase2/deliverable/ |
| 首輪完整原始碼 | .artifacts/atlas-cold-364/phase2/first-working-source/ |
| 完整最後 native 交接檔 | evidence/v08/atlas-cold-364/phase2/downloads/recipient-final-day.json |
| 空白接手與逐值完整回傳 | evidence/v08/atlas-cold-364/phase2/recipient-empty.json；recipient-transfer.json |
| 原始值與最後全文讀回 | evidence/v08/atlas-cold-364/phase2/recipient-completed-retention.json；final-complete-ui-readback.json |
| 第一輪及最終響應畫面 | evidence/v08/atlas-cold-364/phase2/screens/；matrix-verified/；active-final/ |
| 原生 Chrome 200% | evidence/v08/atlas-cold-364/phase2/native-chrome200.json；screens/017-native-chrome200-browser.png |
| 剩餘閱讀位置問題 | evidence/v08/atlas-cold-364/phase2/reading-return-position.json |
| 官方來源閱讀紀錄 | evidence/v08/atlas-cold-364/phase2/official-source-notes.json |
| 完整操作與失敗 | evidence/v08/atlas-cold-364/phase2/product-actions-sealed.jsonl；first-failures.json |
| 完整 trace／runtime 關閉 | evidence/v08/atlas-cold-364/phase2/soundings-complete-trace.zip；runtime-closed.json |

Phase 1 的六份封存 docs 與 phase1-actions.jsonl 維持原樣。root actions.jsonl 與持續 worker stdout 包含兩個階段，Phase 1 公開封包沿既定邊界排除它們。Phase 2 的產品與報告放在自己的目錄；本輪沒有改候選、正式 source、正式 runtime，也沒有 stage 或 commit。
