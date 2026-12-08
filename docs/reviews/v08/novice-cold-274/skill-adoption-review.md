# 274：獨立 Skill 採用評估

Sealed UTC: 2026-12-08T10:47:36.328841+00:00

**275 候選 Skill：86/100。足以擔任主要的自主產品設計工程師；目前的預設交付品質未達世界級；我暫不會卸載所有其他設計 Skill、只留下這一份。**

產品判斷已先封存：**88/100，願意日常採用，不評為世界級**。產品的 272 與這次閱讀的 275 分開計分。產品封存完成時間為 2026-12-08 10:25:38 UTC；開始閱讀 Skill 為 10:26:20 UTC。這份報告沒有回寫產品分數。

## 判斷與分數

| 預先定義的面向 | 分數 | 判斷依據 |
|---|---:|---|
| 自主發現、推理與持續演進 | 18/20 | 從普通需求推導工作物件、完整流程與視覺方向；要求實際渲染兩個不同構圖、自主選擇、保留既有優點，並在交付前再完成一次有價值的改善。成熟產品路線能說明要解決哪個反覆出現的工作成本。 |
| 視覺工藝、替代方案與適配 | 12/15 | 有主題、材料、排版、動態、外部參照與完整內容比較方法。實際修鞋產品形成一致的店舖氣質。內建 materialize 在這次完整長內容的 320px 預覽，把正文壓至 69–78px 寬，顯示材料的預設響應式安排仍會產生明顯不良結果。 |
| 互動、前端與失敗狀態 | 18/20 | saved/draft/view 責任、持久化確認、原生完整轉移、離線冷啟動、輸入歷史、焦點、IME、延遲回應與撤回都有具體操作要求。實際產品仍漏掉「無變更儲存會消滅狀態撤回」和關閉編輯後的焦點位置。 |
| 證據、重跑與失敗學習 | 13/15 | 能區分原生資料、可見控制值、實際文字放大、開啟/下載、fresh-profile 下一筆保存；要求保留第一次失敗與獨立冷評。新增的已使用瀏覽器/HTTP cache 更新路線切中真實發布條件。從指令到最後驗收的落實，還有普通操作交錯未被抓出的缺口。 |
| 對九個官方來源的實質涵蓋 | 13/15 | 已有設計材料、DTCG、live variants、Stitch、Apple 即時來源、原生圖表讀取與官方出版工具路線。各專門來源對平台查詢、動態細節、品牌材料、程式碼觸發規則仍更密集。 |
| 無設計背景使用者的啟動與執行負擔 | 12/15 | 不把字體、色票、風格和工具模式交回普通使用者決定；強調使用現有專案與工具。27KB 的入口與大量跨章操作對執行代理的注意力要求很高。材料預覽的 file URL 會讓互動模組被 Chrome 阻擋，HTTP 路線才正常，入口沒有把這個條件說清楚。 |
| **總分** | **86/100** | 按原 rubric 計算，沒有採用預定目標分數。 |

### 作為自主產品設計工程師：是

我看重的是它能自行完成幾個困難的決定：辨認使用者真正工作的物件，決定資訊先後，提出不同結構，保留內容與行為，實際操作後再選下一個改善。它沒有把「請使用者挑喜歡的版本」當成主要設計決策方式。

這些能力已能在修鞋產品上看到結果：原始長文字、原圖、兩筆 pending work、完整轉移和下一筆真實保存都能延續；手機的清單到單一工單流程清楚。它已能產出值得每天使用的小型工作產品。

### 沒有設計背景的工程師，靠它交付世界級 UI/UX：目前判否

本次具體結果是 88 分。世界級門檻未過的原因很集中：普通內容編輯會切斷狀態修正；重要顧客承諾離支配它的操作太遠；鍵盤返回位置不準確。Skill 自己已寫到其中一些要求，接下來要改善的是代理在結束工作前，如何真的執行並判讀這些路徑。

材料工具的 320px 案例又提供第二種證據：程式可以完整保留內容、沒有水平溢出，視覺閱讀仍然很差。下一版若把「真實長內容的可讀工作區」放在結束條件，而不是只看 overflow 或控制是否可按，會更接近世界級交付。

### 卸載其他 Skill，只保留它：目前不願意

我願意用它作為主要、預設啟用的 UI/UX Skill。全面只留下它的決定還差一輪品質收束：內建材料應先通過完整內容的窄幅檢查，重要工作流程應通過普通操作交錯，專門來源的判斷也應有更短、更明確的觸發路線。

我不會同時載入九份互相競爭的設計指令。實際做法是以 Productive UI 主導產品工作，依專案保留有具體增益的專門審查，例如 Modern Web Guidance 的精準平台查詢、Apple 的程式碼觸發審查，或 Jakub 的動態細節。選擇基於下表實際讀到的能力；沒有把其他 Skill 的效果假定為已在同一產品上勝出。

## 九個官方來源：實際閱讀後的比較

這次直接從官方 GitHub API 與 raw.githubusercontent.com 取得內容，共閱讀 20 個核心或相關參考檔。來源抓取時間約為 2026-12-08 10:28 UTC。完整來源副本、URL、HTTP 結果與時間保存在 official-sources/retrieval-manifest.json；未使用搜尋引擎、登入或 CAPTCHA。

| 官方來源與實際讀取範圍 | 有資訊增益的比較 |
|---|---|
| [GoogleChrome Modern Web Guidance](https://github.com/googlechrome/modern-web-guidance/blob/main/skills/modern-web-guidance/SKILL.md)：核心 | 它對 HTML/CSS/前端問題先跑短而精準的功能查詢，再檢查實際指南、相容性與保留舊寫法的條件。Productive UI 擅長把平台選擇放回完整工作流程；前者的維護中指南入口與明確查詢契約更集中。這個差異對需要新平台 API 的產品有實際價值。 |
| [Google Stitch Skills](https://github.com/google-labs-code/stitch-skills)：design-md、generate-design、react-components | Stitch 的設計系統提取、服務工具版本與會話續接十分具體；React 路線也規定元件、hooks、資料與 props 的組織。Productive UI 提供實際 DOM/樣式/素材擷取、Stitch 往返與回到現有架構的路線，對一般使用者少了工具選擇與不必要確認。Stitch 的特定服務契約仍值得按需讀取。 |
| [Jakub Krehel Skills](https://github.com/jakubkrehel/skills)：better-interface、better-motion、variant、state-machine | 精準的動態數值、反向中斷、慢速回放、狀態工作台與單一維度變體，是可直接操作的工藝知識。它的 variant 將最終選擇交回使用者；Productive UI 普通流程由代理比較並決定，更適合沒有設計背景的人。Productive UI 的 motion 原則很完整，細節處方比 Jakub 少。 |
| [Taste Skill](https://github.com/Leonxlnx/taste-skill/blob/main/skills/taste-skill/SKILL.md)：核心 | 現行核心是很強的公司網站製作系統，包含照片、視覺 kit、動態、構圖規則與多寬度 gate。它也有明顯固定美學偏好。Productive UI 對營運工具、成熟產品與內容延續更合適；Taste 的大量現成網站材料能提高品牌站的起點。 |
| [Impeccable](https://github.com/pbakaus/impeccable/blob/main/.agents/skills/impeccable/SKILL.md)：核心、craft-floor | Operate/Read/Persuade 等任務分類、維護中的來源 detector、hooks、設計上下文與精修命令很成熟。Productive UI 的 source-auditing 章提供直接使用維護中 CLI、保存原始 findings、對接真實 host event 的路線，無須安裝第二份 Skill。它在保存、草稿、原生匯出和返回工作方面的處方更深入。 |
| [UI UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/blob/main/.claude/skills/ui-ux-pro-max/SKILL.md)：核心、pro-rules | 大型可搜尋設計/平台資料庫、語意優先查詢、版本/RTL、master/page override、tokens 與 native app checklist 都有具體入口。Productive UI 的小型原創 catalog 加上 intent/materialize 把結構、狀態與素材連到同一條工作流程；資料廣度與多堆疊細節則以前者更密集。 |
| [Hallmark](https://github.com/Nutlope/hallmark/blob/main/skills/hallmark/SKILL.md)：核心、brand-truth | 品牌真實資料、material-first、首屏識別、可用主題、圖像與 render/review 是強項；一般入口仍會要求一組品牌偏好答案。Productive UI 自行推導選擇，且提供保留來源與 MIT notice 的 Hallmark Commons 集合路線，對普通工作工具更直接。 |
| [Diagram Design](https://github.com/cathrynlavery/diagram-design/blob/main/skills/diagram-design/SKILL.md)：核心、schedule-network | 54 類視覺語法、SVG 連線/幾何與出版規格非常具體。它的匯入偏向保留意義後重新編排；Productive UI 對原始 ID、完整文字、群組、綁定、原生重開和下一次編輯的保留更深入，並能按需取用官方出版檢查與匯出工具。這是具體能力整合。 |
| [Apple Design Skill](https://github.com/dickwu/apple-design-skill/blob/main/SKILL.md)：核心、code-audit、undo-and-redo | 五個審查視角、平台與跨平台映射、Apple Pay/材質等程式碼線索很密集；本地 HIG 內容方便定向閱讀。Productive UI 的 166 topic URL、18 個聚焦條目與 framework route 會即時讀官方原文；我實際用 CLI 讀到 Undo/Redo HTTP 200。對冷知識更新很有用，專門 code-audit 的觸發密度仍值得保留。 |

此表描述讀到的工作方法、工具契約與內容密度。這次實際運行的是被測修鞋產品，以及下面的 Productive UI 工具 probe。

## 候選工具的獨立實測

### Apple 來源查詢

使用 candidate-skill/scripts/apple-guidance.py，查詢 undo and redo，platform=iPhone，limit=1，article/json。工具回傳匹配條目、原始官方 URL、閱讀時間、HTTP 200，讀到 5,158 bytes 的目前官方 Markdown。實際原文包含可預測撤回結果、呈現撤回後內容與多次撤回等原則。

證據：skill-probes/apple-undo.txt、apple-undo.json。原始來源為 [Apple Undo and redo](https://developer.apple.com/design/human-interface-guidelines/undo-and-redo)。

### Catalog 與版本路線

shoe repair shop 的 style 查詢傳回修理工作與商店相關候選，明確列出 shoe 未命中；並未把部分命中描述成精準產業模板。React Native accessibility + 0.88 查詢保留指定版本，要求經官方版本索引選對 Accessibility 文件。

這種回傳能幫代理做判斷。實際方向仍需要從內容與工作決策發展，不能按第一筆搜尋結果直接收工。

證據：skill-probes/catalog-shop.txt、catalog-stack.txt。

### 完整長內容 materialize

在本 review 私有目錄，將兩筆原始 native-work 的完整 repair 與 notes 串成 meta；完整顧客與鞋款置入 title；完整 quote 與 pickup 置入 value；保留原生 stage。輸入與來源均未縮短。選擇 split/compact/zh 與 field-notes，產生十個實際檔案：DTCG tokens、CSS、intent、DESIGN、preview、SVG material 與 production helpers。

Reviewer 第一份 intent 曾把 shoe 誤寫為不存在的 item key；在開啟瀏覽器前保存 initial-intent.json，改用來源真正的 shoe 欄位。兩次 intent 的原始長內容都完整。這個映射錯誤不計為 Skill 缺陷。

HTTP 路線下，選取周以辰、開啟「編輯預覽」、讀取完整文字、套用來源原有 pending repair、再次開啟，文字逐字相等；重新載入恢復原始範例，符合它明寫的記憶體預覽行為。390px 表單可操作。

**320px 的版面問題可重現：**

| 第一筆 / 第二筆 | 第一筆 | 第二筆 |
|---|---:|---:|
| Row 寬 | 279.39px | 279.39px |
| 主文欄寬 | 69.14px | 77.89px |
| 右側值欄寬 | 174.25px | 165.50px |
| Row 高 | 1,124.38px | 1,162.06px |

完整內容仍存在；窄幅兩欄把閱讀區擠成一長條。生成的 production.css 在 container 最大 16em 時才改為單欄，這次約 279px 的容器未觸發該門檻。這個發現直接支持「沒有水平溢出」不足以作為收工判斷；應在一個真實長值讓正文失去閱讀寬度時重排值欄。

日期的原始 ISO 格式和 stage 的英文是 reviewer intent 的原樣輸入，未計為格式化或本地化缺陷。

**file URL 路線：**直接開 material-preview.html 可讀靜態內容，但 production.mjs 被 Chrome 的 file-origin CORS 擋住，選取與編輯按鈕沒有作用。保留原始錯誤後，以私有 HTTP server 25644 開啟同一批未修改檔案，互動正常。建議材料工具在輸出中明確給出 HTTP preview 路徑，或產出可直接本地開啟的預覽。

證據：skill-probes/material-result.json、material-fileurl-errors.json、material-commands.jsonl、material-1440.png、material-edit-390.png、material-applied-320.png、material-first-frame-320.png。原始生成內容在 .artifacts/novice-cold-274/skill-material/。

## 275 增補的評價

被測產品由先前 272 的 59 檔版本建成。275 仍是 59 個安裝檔，新增的是 frontend-engineering.md 對「已使用的瀏覽器、完整工作內容、尚新鮮的 HTTP cache、更新後真正執行新程式，再離線返回 pending work」的測試文字。

這段有清楚的問題機制：新 CacheStorage 名稱可能仍取得舊 HTTP cache 的資產；測試要辨認真正在跑的程式。它把修正放在精確失敗的路線上，方向正確。我的 272 產品分數與成功證據未因此增加，也沒有替 275 執行新的產品更新測試。

## 最有價值的下一輪

1. **把三個普通操作交錯列為最短驗收切片。** 狀態前進 → 編輯但不改值 → 儲存 → 撤回；修改重要資料 → 切換工作 → 回來；關閉編輯 → 用鍵盤繼續。這次第一條能重現真實缺陷。Skill 已有相近文字，重點是讓這些動作在交付前真的發生。
2. **讓生成材料從完整長值決定窄幅重排。** 對相同內容比較「值在側邊」與「值移到下一行」，保留可讀主文寬度；看正常大小的畫面，不以頁面 overflow 值決定品質。
3. **把顧客承諾放回有後果的操作附近。** 預付款、補費上限、乾燥時間、電話時段應在相應決策時容易看到；保留完整原文，避免替使用者臆測新業務資料。
4. **收斂入口，而不是再擴充相同原則。** 把本輪最重要的工作物件、完整資料、兩個替代結構、一次錯誤恢復與返回結果，組成短而明確的當前任務計畫。更長的指令目錄對這次漏掉的日常動作幫助有限。

## 閱讀範圍、獨立性與資源

完整讀取的候選 Markdown：SKILL.md，以及 frontend-engineering、interaction、quality-frontier、refinement、evaluation、art-direction、stitch-workflow、source-auditing、brand-production、apple-guidance、diagrams、publication-diagrams、schedule-networks、diagram-import、live-design、measure、motion、accessibility、design-systems。另讀 apple-guidance.py、catalog 結構，並實際操作上述工具。未將其連到其他 review 的案例報告當成自己的產品證據。

九個來源的完整 read scope 另存 source-read-scope.json。沒有跨讀其他人的 verdict/findings/score。產品與 Skill source/config/data/dependencies 保持唯讀；沒有 Git 動作、hash/checksum 機制或外部訊息發送。

資源清理結果見 evidence/v08/novice-cold-274/cleanup.json：產品與材料的 Chrome、server、worker 均已停止，25640–25644 均無 listener，沒有屬於這個 review 的執行程序殘留。私有瀏覽器 profile 與完整證據保留在允許的 review 路徑。
