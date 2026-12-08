# Productive UI 冷使用與採用評估 317

## 結論

**我會採用 Productive UI 作為這類營運工具的主力設計流程，但不會卸載所有其他 UI/UX skills，只留下它。** 我的預設組合會保留 Modern Web Guidance、Jakub Krehel 的精工／viewport 工具，以及 Impeccable 的獨立設計評審；其餘六個從這類 web 工具的預設配置移除。

**它在這次實作中確實自主改善了產品體驗。** 同一份完整資料下，修改一卷要求的桌機操作由5次降到3次，手機由6次降到3次，暴露欄位由17個降到1個，第一個底片動作移入首屏。原始長文、檔案、關聯、草稿及歷史均保留。

**沒有設計背景的人，能用這份普通需求得到完整、有辨識度的工作工具；這次結果沒有達到我認定的世界級 UI/UX。** 依事前封存標準，我給 **80.25 / 100，四捨五入80分**。視覺工藝7.5/10，初版7/10的第一印象原封保留。最高價值的後續改變是手機與筆電的日常工作接續，其次才是批次生產操作。

## 評估順序與範圍

評估標準在2026-12-08 19:59 UTC、任何產品實作之前封存。產品只使用 `docs/reviews/v08/skill-evolution-321/after/` 的59檔完整凍結包，沒有讀取其他 Productive UI 舊報告、舊分數或案例。新設計由本次 builder 自行決定。

第一個可用來源、完整原生輸入、原始照片／TIFF／文字、第一次桌機與手機畫面、初始失敗均保留。最終產品來源於21:01 UTC凍結；完整原生還原鏈完成後，先寫入 [product-observations-frozen.md](product-observations-frozen.md)，九個官方 repo 的第一批讀取才於21:08 UTC開始。官方來源只用於採用判斷，沒有拿來改建本產品。

這份報告是 builder 的獨立使用判斷。後續新 reviewer 只接收普通 brief、中性入口、凍結產品與完整輸入；本報告的分數與診斷不提供給它。

## 實際交付：銀鹽工作室

銀鹽是一個不需建置的 HTML/CSS/JavaScript 工作室，具有 IndexedDB 工作資料與 Service Worker 離線外殼。它支援客人接件、多卷底片關聯、每卷要求、約定完成時間、取件安排、原始檔案、費用、分次收款、生產進度、保留草稿、復原／重做，以及可給客人的完整 HTML 交付包。交付包內有原始檔案下載、完整交代與費用紀錄。

資料入口採原生 JSON 備份。匯出包含工作單、每卷關聯、歷史、Undo/Redo、視圖、未完成草稿與原始媒體。這次把工作室完整搬入兩個從未建立過的空白瀏覽器 profile，並在第一次還原後完成真正的新工作，再搬到第二個空白 profile。

中性啟動入口：[reviewer-entry.md](reviewer-entry.md)。最終來源：[final-source/index.html](final-source/index.html)。首次可用來源：[first-source/index.html](first-source/index.html)。

## 事前標準下的評分

| 面向 | 權重 | 分數 /10 | 加權分 | 主要理由 |
|---|---:|---:|---:|---|
| 普通工作完成 |25|8.5|21.25|接件至交付完整；跨裝置接續要手動搬整份工作室。|
| 每日操作 |20|8.0|16.0|常見修正、草稿、真鍵盤、觸控、Undo/Redo有效；完整接件仍是長表單，生產操作逐卷進行。|
| 視覺與資訊工藝 |20|7.5|15.0|綠色帳冊、暖紙、客人標題、底片序號一致；首屏已能做事，整體辨識度與完成度良好。|
| 韌性與資料掌握 |20|7.5|15.0|離線讀寫與兩次完整原生搬移通過；Chrome152的大型下載退出問題未解。|
| 包容使用 |10|8.5|8.5|320×568、兩種200%文字放大、真Chrome200% zoom、鍵盤及觸控完成；短螢幕編輯要實際捲動內部表單。|
| 自主改善 |5|9.0|4.5|自行找出高頻修正成本、實作不同表現、同資料比較，且保留完整工作。|
| **合計** |**100**||**80.25**||

世界級門檻事先訂為90分以上、必要旅程無失敗、使用中畫面有說服力，以及相對優秀參考有實際優勢。這次結果離門檻有明確距離。

## 自主改善的證據

初版完整客人長文放在底片前，第一個生產動作在桌機 y1241.66、手機 y1772.78。修改一卷要求要開17欄的完整接件表單。這些是操作後自行選定的改善目標。

我保留綠色帳冊與底片序號，把完整客人交代與取件約定放入可展開的區域，把底片動作放在媒體前，並使用同一個 draft/save owner 實作單欄要求編輯。另一個候選把完整客人筆記放到並排面板；它在手機把動作推到 y1170.25，因此沒有選它。

| 同資料、同選取、同捲動起點 | 初版 | 改善版 |
|---|---:|---:|
| 桌機1440×1000修正操作 |5|3|
| 手機390×844修正操作 |6|3|
| 當次暴露欄位 |17|1|
| 桌機第一個底片動作 y |1241.66|520.61|
| 手機第一個底片動作 y |1772.78|521.81|

操作數包含真正的捲動、開啟、輸入及儲存；沒有宣稱未量測的秒數提升。完整修正結果另從原生下載資料讀回。證據是 `evidence/v08/sole-skill-cold-317/benchmark.json`、四份 benchmark 原生下載、對應桌機／手機初始與編輯中截圖及 traces。

實際操作的外部參考是 [Vesper live](https://oil-ui-gallery.vercel.app/works/vesper/live/index.html)，其 Needs attention 篩選後的三筆 invoice 畫面保存在 benchmark 裡。我選擇保留底片工作室的帳冊語言，但沒有把這次成果評成優於該參考的世界級視覺。

## 完整工作、離線與搬移結果

新建的許承恩工作保有完整241字客人交代、兩卷、JPEG與TIFF、720元轉帳，以及完整沖掃至交付流程。接件中途關閉、重新載入、恢復草稿後才正式儲存。客戶 HTML 包真正下載、獨立開啟，原始照片再次原生下載並直接比較 bytes 相同；鄰近客人的未送出草稿仍在。

冷啟時，所有自有 app server 與之前的整個 Chrome 都已關閉，普通 HTTP cache 也先清除。新 Chrome 在 about:blank、首次導航之前以原生 CDP 設為 offline，讀到 `navigator.onLine=false`。App 由 SW回應200；完整 state 相同；修改與新接件草稿附檔都能保存、reload並恢復。同頁使用 bypassSW、停用普通 cache、全新 URL 與 `cache:no-store`，得到 `Failed to fetch`。Chrome152 在導航後把 navigator 旗標回報為true，這個實值及最初因旗標而中止的 controller結果都保留。

原生搬移鏈使用已安裝的 **Google Chrome for Testing159.0.8154.6**：

| 階段 | 真正結果 |
|---|---|
| 原始 profile 匯出離線工作 |20,540,857 bytes；原生 completed事件與實際檔案。|
| 空白 profile1 匯入前 |work0、files0、cookies0；profile路徑事先不存在。|
| profile1匯入後立即再匯出 |完整state、6個原始file objects及所有bytes相同。|
| profile1真正新工作 |完成原離線草稿，再從UI新建江子維兩卷工作、收款、全流程交付。|
| profile1新匯出 |30,813,519 bytes；原生completed事件與實際檔案。|
| 空白 profile2匯入前 |work0、files0、cookies0；profile路徑事先不存在。|
| profile2匯入／匯出 |完整state、8個file objects、6工作單、27歷史、鄰居draft全部相同。|
| profile2再次下載原始TIFF |4,800,140 bytes，直接與原檔相同。|

所有檔案比較直接使用完整資料與bytes，沒有新增hash、checksum或fingerprint。證據是 `cold-transfer-results.json`、`runtime-events.jsonl`、`downloads/`、`native-downloads/` 與兩個空白profile traces。

另做了真正的 IndexedDB native invalidation：編輯時資料庫連線關閉，Save得到實際失敗；完整草稿留在畫面，產品沒有報已儲存。透過產品原生匯出保留記憶體工作，reload→原生匯入→恢復草稿→明確Save→reload後完整文字與原檔保留。此前未成功誘發失敗的quota與儲存process測試也留存。

## Chrome152失敗的判讀

系統 Google Chrome152.0.7977.82 在大型下載時多次SIGSEGV／SIGTRAP退出，已有一次中途成功，後續仍重現。改變下載目錄與data URL候選都沒有解決。候選來源保留，產品恢復原本的Blob下載實作。

曾觀察到inotify的Too many open files，並記錄128的使用者上限與122個可見descriptor。協調其他測試Chrome關閉後，這個啟動錯誤消失，Chrome152仍退出。因此我沒有將inotify寫成已證實的下載根因。

同source、同persisted state，在同一個獨占時段改用已安裝且與Playwright匹配的Chrome for Testing159，整條搬移鏈及全部原生下載完成。**Chrome159的完整鏈已過關；Chrome152的相容問題仍未過關。** 兩種結果都影響上面的韌性分數。一般瀏覽器升級後的成功沒有覆蓋原始失敗。

## 九個官方 repo：我的採用與卸載判斷

以下判斷的範圍是我日後製作這類有真實工作資料、長文、媒體、手機／桌機操作的web工具時，哪些skill值得留在預設工作環境。每項判斷都由官方來源的具體機制與銀鹽的實作證據連結而來。

| 官方 repo | 我的決定 | 具體判斷 |
|---|---|---|
| googlechrome/modern-web-guidance |**保留**|提供持續維護的原生web能力、相容策略與具體實作查詢。銀鹽使用native dialog、焦點、離線與原生下載；實際瀏覽器版本差異已成為交付問題。|
| google-labs-code/stitch-skills |**卸載此預設配置**|強項是Stitch MCP的設計資產／Canvas／design tokens與React同步。銀鹽的有效改善來自操作完整工作資料，當前沒有Stitch資產管線。|
| jakubkrehel/skills |**保留，按需選用**|精細surface/motion規則與依breakpoint掃描的viewport audit值得作第二套校對。銀鹽320放大曾暴露首屏編輯問題，視覺分也只到7.5。|
| Leonxlnx/taste-skill |**卸載此預設配置**|當前版本以公司／品牌網站為核心，含每屏一section、強制hero/moments、照片與caption規則。銀鹽必須呈現完整要求、檔名與多卷工作，採用其硬性構圖會增加日常操作負擔。|
| pbakaus/impeccable |**保留，作獨立評審／局部精修**|Operate模式及設計判斷／detector隔離評估有具體價值。銀鹽最終audits為0，工藝仍只有7.5，正需要獨立的人因／視覺判斷。|
| nextlevelbuilder/ui-ux-pro-max-skill |**卸載此預設配置**|可搜尋樣式、產業palette、stack與tokens很完整；銀鹽最重要的修正是操作表現與資料接續，現有問題沒有要求再加一個設計規則資料庫。|
| Nutlope/hallmark |**卸載此預設配置**|它有真正的App screens分支，包含density、狀態與URLstate。我更偏好Productive UI按工作內容決定表現；Hallmark的全域Floor與隨機theme程序對此帳冊增加規範重疊。|
| cathrynlavery/diagram-design |**卸載此預設配置**|其專長是54類語意圖、來源diagram抽取、SVG幾何與HTML/SVG/PNG/PDF輸出。銀鹽交付的是可操作工作室與原始媒體；本次沒有diagram交付需求。|
| dickwu/apple-design-skill |**卸載此預設配置**|適合Apple原生／跨平台HIG審查。銀鹽現在是web工具；它的通用基礎與本案已有檢查重疊。製作原生iOS/macOS介面時會重新選用。|

### 1. Modern Web Guidance — 保留

官方入口的流程是先搜尋單一平台能力、讀完整guide，再檢查實作；相容策略以Baseline及使用者的browser policy為準。[官方SKILL](https://github.com/googlechrome/modern-web-guidance/blob/main/skills/modern-web-guidance/SKILL.md)

我另讀了[官方dialog guide](https://github.com/googlechrome/modern-web-guidance/blob/main/skills/modern-web-guidance/guides/ui-components/dialog.md)：它清楚分流阻擋式dialog、非阻擋面板與popover，說明原生焦點、dismissal、scroll containment與fallback。銀鹽的一欄修正、接件、收款都使用native dialog，且真實放大與focus return確實是成本來源。維護中的平台參照值得保留。Chrome152/159差異是這個判斷的具體背景，我沒有宣稱該guide已修好下載崩潰。

### 2. Stitch Skills — 卸載此預設配置

[generate-design](https://github.com/google-labs-code/stitch-skills/blob/main/plugins/stitch-design/skills/generate-design/SKILL.md) 明確處理MCP V1/V2、Canvas、DESIGN.md、生成／編輯／variants、下載產物。[react-components](https://github.com/google-labs-code/stitch-skills/blob/main/plugins/stitch-build/skills/react-components/SKILL.md) 則處理經認證取得的設計資產、style-guide同步、模組與AST驗證。

銀鹽已從普通brief自行組成兩種實際工作版面，使用完整原生內容比較，再實作較佳修正流程。當前沒有現成Stitch設計資產要同步；引入該管線對5→3／6→3的關鍵改善沒有具體收益。我會在要接續Stitch專案時重新選用它，平常不常駐。

### 3. Jakub Krehel — 保留

[better-ui](https://github.com/jakubkrehel/skills/blob/main/skills/better-ui/SKILL.md) 先要求互動正確，再給surface、image outline、hover能力與overlay捲動的精細規則。[better-motion](https://github.com/jakubkrehel/skills/blob/main/skills/better-motion/SKILL.md) 以頻率決定是否移動，讓高頻動作立即或短暫反應。[viewport-audit](https://github.com/jakubkrehel/skills/blob/main/skills/viewport-audit/SKILL.md) 從專案breakpoints兩側與container crossings取樣，40px掃描，再看實際圖與active狀態。

銀鹽曾在320px／200%文字遇到標題占滿編輯面的問題，最後透過較短標題、保留完整film legend與實際捲動操作修正。這是精確viewport校對能帶來價值的具體例子。我會保留這類專項工具，選一個明確問題使用，避免把整套規則同時疊在每次修改上。

### 4. Taste Skill — 卸載此預設配置

[官方2.5入口](https://github.com/Leonxlnx/taste-skill/blob/main/skills/taste-skill/SKILL.md) 把公司網站作為主要成品，強制每屏一個section、hero入口、每頁dealt moments、依商業類型配置照片與特效，並禁止visual下的caption。這是一套很具體的品牌網站生成方法。

銀鹽照片下方的原始檔名、大小與下載路徑都是必要工作內容；每卷要求與生產動作需要緊密相鄰。把它改成整屏展示節奏會重新引入初版「先看長內容，之後才找到動作」的成本。我會卸載這套預設網站編排，保留Productive UI從工作物件決定資訊密度的做法。

### 5. Impeccable — 保留

[官方入口](https://github.com/pbakaus/impeccable/blob/main/.agents/skills/impeccable/SKILL.md) 把surface分成Persuade、Operate、Read、Experience。[Operate](https://github.com/pbakaus/impeccable/blob/main/.agents/skills/impeccable/reference/operate.md) 以熟悉度、一致性、精確控制與密度為優先，反對高頻介面的裝飾性編排。[critique](https://github.com/pbakaus/impeccable/blob/main/.agents/skills/impeccable/reference/critique.md) 分開設計評審與detector/browser證據，再合成判斷。

銀鹽最終default/active的兩套自動檢查都是0；我仍只給視覺工藝7.5，並指出跨裝置接續的使用負擔。這正是獨立設計評審的適用點。保留Impeccable作局部critique或精修，而不是讓兩個總導演同時替同一個畫面決策。

### 6. UI UX Pro Max — 卸載此預設配置

[官方入口](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/blob/main/.claude/skills/ui-ux-pro-max/SKILL.md) 提供設計系統／domain／stack查詢、產品與樣式推理、DTCG/CSS tokens及density/motion/variance調整，並要求確認查詢結果適用性。

銀鹽的綠色帳冊、階層、對比與控制尺寸已經形成一致系統。此次最大的收益來自把17欄修正縮成1欄、把底片動作提到首屏、保留draft與原檔，以及驗證真實搬移。下一個高價值問題是兩台裝置如何接續工作。我會省掉另一個常駐樣式／規則查詢層；跨技術stack的設計系統工作再重新評估它。

### 7. Hallmark — 卸載此預設配置

[官方入口](https://github.com/Nutlope/hallmark/blob/main/skills/hallmark/SKILL.md) 有theme、Floor/Reflex/Finish gates與fresh-context review。[App screens分支](https://github.com/Nutlope/hallmark/blob/main/skills/hallmark/references/flow.md#app-screens) 為工具取消hero、字數預算與section節奏，改用密度、四種載入狀態、URL中的filters/tabs，以及工具自己的signature。

這些App規則與銀鹽相容的部分很多；我卸載的理由是常駐規範的邊際效益低。它仍保留全域禁止eyebrow、tracked-caps label、middle-dot meta等Floor，以及theme選擇程序。銀鹽的工作編號、卷數與底片規格是實際辨識資訊；我偏好逐項判斷其用途。Productive UI已讓我實際改好首屏與修正操作，也保住原始內容，這裡不需要第二套總體樣式gate。

### 8. Diagram Design — 卸載此預設配置

[官方入口](https://github.com/cathrynlavery/diagram-design/blob/main/skills/diagram-design/SKILL.md) 有54種visual types、semantic pattern先行的選型、draw.io/Mermaid/Excalidraw/PlantUML來源抽取、明確fidelity ledger、SVG connector幾何檢查，以及HTML/SVG/PNG/PDF輸出。

這次實際交付包含6張可操作工作單、關聯底片、原始媒體和可攜備份；沒有需要重新繪製或輸出的diagram。我會將這個專用產圖流程從營運web工具的預設配置移除。接到架構圖、服務藍圖或既有diagram重繪時，這些具體輸出能力才有直接價值。

### 9. Apple Design Skill — 卸載此預設配置

[官方入口](https://github.com/dickwu/apple-design-skill/blob/main/SKILL.md) 以HIG頁面、平台元件、跨framework翻譯、accessibility與craft分層審查；web介面採其principles/foundations，Apple平台conventions則由平台決定。

銀鹽本次交付是瀏覽器工具，實際通過的是web keyboard/touch、200% text/native zoom、native HTML控制與原生備份。將Apple的tab bars、menu bar、sheet等平台檢查常駐在此配置，收益不如平台通用指引與專項viewport校對。若產品選擇做原生iOS/macOS客戶端，我會重新安裝它並以原生平台資料與實際裝置驗證。

## 三個問題的最終回答

### 是否願意卸載其他skills，只裝Productive UI？

**不願意。** 我會採用它作為主力流程，並保留Modern Web Guidance、Jakub的精工工具與Impeccable的獨立評審。我的理由是具體分工：目前平台語義、細節校對、未受detector結果錨定的產品判斷，都仍有明確價值。這個選擇不需要把九套skills同時載入。

### 是否確實能自主進化產品體驗？

**這次確實做到。** 它把我的工作推到完成普通旅程、保留初始失敗、選出最常見修正、比較替代表現、實作並取得同資料before/after證據。改善由builder自己決定，使用者沒有提供版面、設計診斷或修改指令。其最有價值的機制是把「完成一個畫面」往後推到「完成工作後還要找下一個有意義的改善」。凍結SKILL的 Compose / Use the product / Verify and deliver，及refinement裡按頻率、後果、證據選機會的流程，和這次結果一致。

### 沒有設計背景的人能否只靠它得到世界級UI/UX？

**我對這次結果的答案是否。** 非設計背景的人已經得到能實際接件、沖掃、收款、保留原檔與交付的完整產品，設計也有統一語言；80分與世界級之間的差距，集中在日常跨裝置接續、繁忙店務的吞吐，以及更高的使用中工藝。Chrome152的大型原生備份問題也必須列入日常採用決策。

下一個最值得產品化的機會已經很明確：讓手機接到的工作在筆電繼續時，店主不需要手動搬30MB工作室備份、判斷哪台資料最新。原始檔與draft全部保住的前提已經實測成立，接著應把接續操作本身設計好。

## 證據入口

- 事前標準：[criteria-frozen.md](criteria-frozen.md)
- 原始第一印象：[first-impression-frozen.md](first-impression-frozen.md)
- 官方來源前的產品觀察與分數：[product-observations-frozen.md](product-observations-frozen.md)
- 新reviewer中性入口：[reviewer-entry.md](reviewer-entry.md)
- source：[first-source/](first-source/) 與 [final-source/](final-source/)
- 所有原始與最終證據：`/home/nvidia/ping/productive-ui/evidence/v08/sole-skill-cold-317/`
- 官方來源完整下載、URL、路徑與讀取時間：上述evidence的 `official-sources/`，包含 `index.json`、`entry-index.json`、`reference-index.json`

沒有commit或push；本次交付交由root整合。所有評分與採用決定由本次冷使用自行作出。
