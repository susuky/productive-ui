# Productive UI — Atlas cold 82 技能評估

日期：2026-12-06  
評審：atlas-cold-82 獨立 agent  
Durable task：4928fdb0b5864906a17e08fed0e8d028  
UI 判定封存時間：2026-12-06T14:11:40.897Z

## 判定

**我會以 Productive UI 作為真實產品設計與持續演進的預設主技能。Training Atlas 本輪實際成品為 95/100，我願意每天使用，並在預先登記的標準下判為世界級。**

| 問題 | 我的判斷 |
| --- | --- |
| PUI 是否主要是 Web 技能？ | **是，實際操作證據與預設工程工具以 Web 為重心。**目前文件亦包含具體的 Apple、Android、桌面、Wear、圖表與 Stitch 路徑。 |
| 我是否願意卸載其餘九個？ | **不會全部卸載。**PUI 做預設；Hallmark、Diagram Design、UI UX Pro Max 保留按需使用，理由是有用的素材、圖例與查詢資料廣度。 |
| 我是否會交由 PUI 自主進化產品體驗？ | **會。**它把選方向、改善反覆任務、完成實作、保留成果與檢查相鄰操作串成可執行的工作流。 |
| 無設計背景使用者已有世界級產出證據嗎？ | **現有日常產品已有世界級成品證據。**本輪 fresh one-prompt 的成功率未量測；此案是持續演進的真實產品，依實際成品評價。 |

這個選擇以完成產品工作的能力為中心。PUI 最強的組合，是由 agent 承擔設計決策，同時把使用者寫入的真實內容、儲存狀態、編輯位置、回復流程與輸出成果視為設計的一部分。這正符合 Training Atlas 反覆記錄、修正與隔天回來繼續使用的工作。

## 評估順序與實際範圍

Phase 1 先登記 rubric，再使用隔離空白 runtime 操作已整合的 actual build。期間未讀 PUI skill、候選 source、前輪評分或九個比較專案。全部操作完成後，先寫入 [ui-verdict.frozen.md](ui-verdict.frozen.md) 與 [ui-verdict.frozen.json](ui-verdict.frozen.json)，然後才讀目前 PUI 文件與九個官方 repository。Phase 2 不改動已封存分數。

本輪實際執行的是 Training Atlas UI、原生資料流程與瀏覽器測試。Phase 2 是目前文件與工具路徑的比較。新產品生成次數、競品生成次數、跨模型排名、遠端 Stitch 操作與原生 OS app 重播均為 0。來源及閱讀範圍保存在 [phase2-source-record.json](../../../../evidence/v08/atlas-cold-82/phase2-source-record.json)。

## 95 分背後的產品證據

我從空白資料建立自己的訓練與營養紀錄，完成六個組別的重量、次數與 RPE，操作日期切換與訓練完成狀態。筆記使用原創繁體中文與英文長文，原始 5,311 個 Unicode code points；在中段加入 70 字元後共 5,381。原生儲存、重新載入、游標中段插入、Undo、Redo 與再次儲存皆保留預期文字。營養紀錄透過原生餐點表單修改，回到所選日期後內容一致。

完整原生備份匯入另一個空白 runtime，再原生匯出並比較。12 筆資料合計 1,098 個 scalar fields：1,086 個逐值相等，12 個 userId 依目的帳戶一致轉換。使用者資料 payload、紀錄 ID、關聯與順序均保留。備份容器的建立時間、備份 ID、增量/完整模式、親代資訊及原有容器 metadata 差異均另外列出，沒有略去欄位。

響應式檢查包含 1440×960、390×844、320×568、390×480；每個尺寸各做正常與真實 2× descendant 字級/數值行高，root 16px、zoom 1、原生 appearance 保持。訓練、筆記、營養及餐點編輯共 32 個狀態都有截圖，16 個放大狀態保留 requested/actual 計量。每個狀態重新 navigation，避免倍率累積。

離線檢查先確認原瀏覽器的九個 process 全部結束，再啟動持久 profile；頁面仍為 about:blank 時先設為 offline，之後才首次導覽。訓練、長篇筆記、營養與日期切換可用。Service worker 回傳 shell/resources，真實網路請求出現離線錯誤，保留了這次測試的條件。

上述證據見 [封存 UI 報告](ui-verdict.frozen.md)、[native-roundtrip-all-fields.json](../../../../evidence/v08/atlas-cold-82/native-roundtrip-all-fields.json)、[responsive-summary.json](../../../../evidence/v08/atlas-cold-82/responsive-summary.json) 與 [offline-whole-browser-restart.json](../../../../evidence/v08/atlas-cold-82/offline-whole-browser-restart.json)。

### 扣分仍然成立的三個細節

| 扣分 | 可見影響 | 有用的下一個改進 |
| --- | --- | --- |
| −2，短畫面的資訊階層 | 320×568 與 390×480 的 2× 文字狀態中，頁首、訓練狀態與恢復資訊占去第一個完整組別前的大量空間。滾動後操作可達。 | 合併重複框頭與狀態資訊，將第一個有用的組別欄位提早呈現。 |
| −2，懸浮教練入口 | 部分 2× 營養畫面中，懸浮入口蓋到餐點名稱或營養標題所在區域。 | 使用既有工具列或保留明確空間的位置，讓入口與內容同時可見。 |
| −1，還原完成用語 | 完成畫面先強調已驗證區塊與已還原附件等技術資訊。 | 先呈現恢復了多少筆使用者紀錄與下一個可做的動作。 |

這些是已封存的具體扣分，沒有在讀完 skill 後增加或撤回。五次原始 harness 失敗另存原始輸出；selector ambiguity、已儲存後瞬間 detached 的按鈕、detail/edit 路徑假設、同 fragment 未重新掛載，以及備份格式假設都未算入產品扣分。

## 為何我會選 PUI 當主工作流

### 設計決策由 agent 完成

目前 SKILL.md 直接接受「建立」或「改善」這種普通語言請求，要求 agent 自行選字體、構圖、色彩、互動與技術實作。只有會改變產品的缺失事實才交回使用者。首次工作切片完成後，還要在首次交付前自行完成一項最有影響的產品改善。這讓沒有設計背景的人可以用目標與結果溝通。

對重要新方向，它要求用相同真實內容實際呈現兩種有差異的構圖，檢查第一個動作與 active state，選出有用且視覺完整的方案。這項要求有助於避免把既有版面當成固定答案。[P1][P8]

### 持續演進有清楚的選擇依據

PUI 要 agent 先操作 recurring journey，找出使用者仍須記住、切換、重建或反覆修正的資訊，再按頻率與後果挑下一步。實作後使用相同 native records 比較改進，重播相鄰操作；保留一份精簡 decision note，讓下一輪延續已學到的內容。

我會把目前 Training Atlas 的下一步交給這套流程：先改善短畫面第一個可操作欄位的出現位置，重播六組訓練與完整日期流程，再處理懸浮入口與還原訊息。這些工作都能從本輪可重現觀察直接出發。[P1][P8]

### 它把成果保存與編輯連續性納入體驗

目前指南涵蓋成功訊息必須對應實際寫入、未完成草稿留在所屬物件、Save 後鍵盤與游標回到工作、既有 export contract、Undo、重新載入、空白情境及 narrow layout。對日常工作工具，這類連續性會決定使用者是否敢把真正的內容放進產品。

Training Atlas 本輪完整長文、原生匯出匯入與冷啟離線驗收，提供了實際成品的支持。分數與每日使用判斷均在讀取這些 skill 指示前封存。[P1]

## Web 重心與其他平台的實際內容

PUI 最成熟的共同操作語言是瀏覽器：auditInterface、axe、rendered-audit、workspace geometry、DOM 字級量測、source watch、主流程重播與 fresh-context cold review。Training Atlas 的強證據也來自這條路徑。因此「以 Web 為主」是準確描述。

目前 references 同時提供以下具體入口：

- **Apple 與跨平台框架：**18 個聚焦條目、166 個官方 HIG 主題索引與官方文章讀取；涵蓋 SwiftUI、UIKit、AppKit、Flutter、React Native、Tauri、Electron 等，並要求實際 native consumer 重播。[P2][P3]
- **桌面、Android 與 Wear：**視窗、選單、返回、鍵盤、平台狀態與 runtime 的選擇路徑；catalog 也提供版本相關 stack guidance。[P2][P6]
- **圖表與原生圖檔：**draw.io、Excalidraw、Mermaid 及 PlantUML 的 native parsing/rendering、原始欄位保留、幾何 coverage、編輯與 Undo、另存重開，以及 HTML/SVG/PNG 的 editorial delivery。[P4][P5]
- **Stitch：**DOM 與樣式截取、DESIGN.md、資產內嵌、目前 MCP schema 的 upload/canvas 路徑，以及回到 source 後的實作與重播。[P7]

我會依這些入口把 PUI 用於更廣的平台工作。本輪的 runtime 證據範圍仍清楚記在來源紀錄中，後續驗收對應真正要交付的 native consumer。

## 九個官方專案：我的保留或替換選擇

下表比較的是目前官方文件的職責、資料與工作流。它不含競品生成分數。

| 官方專案 | 本次讀到的有用特點 | PUI 對應路徑與我的選擇 |
| --- | --- | --- |
| [GoogleChrome/modern-web-guidance](https://github.com/GoogleChrome/modern-web-guidance) | 最新 Web 平台知識、browser compatibility，以及 search/retrieve/legacy-scan CLI。 | PUI platforms 已明確使用上游 CLI。我願移除獨立常駐 skill 入口，保留按需調用上游資料的方式。 |
| [google-labs-code/stitch-skills](https://github.com/google-labs-code/stitch-skills) | 16 個技能涵蓋 design/build/utilities，另有 React Native、Remotion 與多頁 build loop。 | 一般 capture、DESIGN.md、upload 與實作可交給 PUI。遇到影片或 Stitch 主導的多頁製作，再載入官方專項流程。 |
| [jakubkrehel/skills](https://github.com/jakubkrehel/skills) | UI、motion、typography、colors、accessibility、layout、writing 等聚焦技能，提供精確 craft 語彙。 | PUI 主流程與專題 references 已覆蓋日常產品需要的決策。我願移出日常預設清單。 |
| [Leonxlnx/taste-skill](https://github.com/Leonxlnx/taste-skill) | 偏向公司網站的 art direction、真實圖片、browser checker 與交付前修整。 | PUI 的 art direction 與 brand production 足以作為我的通用入口；特定品牌網站需要該套強烈方向時再參考。 |
| [pbakaus/impeccable](https://github.com/pbakaus/impeccable) | critique、audit、polish、bolder 等定向命令，搭配 deterministic 規則。 | PUI 已把方向、修整、rendered audit 與冷評審接到實際產品任務。我願移出日常預設清單。 |
| [nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | 80 個可搜尋 style 中有 51 個 active，22 個 stack 路徑，另有設計系統生成與廣泛查詢資料。 | **保留按需使用。**PUI 目前有 12 個原創方向及 15 個 stack 路徑；較廣的專題查詢仍有實用價值。 |
| [Nutlope/hallmark](https://github.com/Nutlope/hallmark) | 50 個 material themes、755 張整理過授權的照片，並有 redesign/audit 與 fresh-context review。 | **保留按需使用。**PUI 有 12 個方向、3 筆內建 Met artwork 與選定媒體下載流程；Hallmark 的現成照片及主題集合能減少品牌工作的選材時間。 |
| [cathrynlavery/diagram-design](https://github.com/cathrynlavery/diagram-design) | 54 種 editorial diagrams、出版尺寸與 audience/detail 選項、匯入 fidelity ledger、輸出和檢查。 | **保留按需使用，主要用其圖例與出版構圖。**PUI 已有強原生語意保存與輸出流程，原生編輯工作可繼續由 PUI 主導。 |
| [dickwu/apple-design-skill](https://github.com/dickwu/apple-design-skill) | 基於 123 篇 HIG 的 native/cross-platform 審查資料。 | PUI 已有官方索引、聚焦條目與文章即時讀取。我願以其 Apple lookup 當預設入口，依實際平台完成 native replay。 |

### 三個值得保留的差異

**Hallmark 的現成素材集合**會在品牌題材很廣、需要快速挑出可信圖片時發揮作用。PUI 的 media acquisition 能取得更多素材；我仍重視經過整理的照片與主題組合在選擇時省下的工作。

**Diagram Design 的出版圖例**提供更多可直接檢視的構圖。PUI 的 diagram-import 特別強調完整 source model、ID、順序與 native consumer；Diagram Design 則明確提供面向出版的重畫與簡化選項。我會依「繼續編輯原生模型」或「把關係清楚出版」選擇入口。[P4][P5]

**UI UX Pro Max 的查詢資料廣度**對跨很多產業與框架的工作有價值。PUI 足以作為操作主線，再於具體缺口查詢專項。這種安排保留明確的決策責任，也避免日常每次工作都載入重複的通用指令。

## 新手與世界級成果：我給出的判定

這次 Training Atlas 已有可實際操作的世界級成品證據：獨立冷評審 95/100，主流程完成、長篇原生編輯保存、空白 runtime 往返，以及完整 browser 關閉後的離線使用都留下原始記錄。

PUI 的目前入口也明確把設計與工程決策交由 agent，讓使用者用普通語言描述目標。我會推薦沒有設計背景的使用者以它作為日常產品工作的起點。

本輪 fresh one-prompt 成功率未量測。Parent 已確認這個 Training Atlas 是長期演進的日常產品；本評審使用當下完成的 actual build，沒有執行新的生成或建立跨模型排名。正式紀錄的主張保持在實際成品、目前可讀且可執行的工作流，以及這次完成的測試範圍。[P1][P9]

## 已完成的資源收尾

23182 與 23183 均已關閉；兩個自有瀏覽器 profiles 已刪除。19544 預覽仍 listening。根磁碟使用率為 72.491%，低於 80%。原生備份、SQLite、截圖、完整原始輸出、原始 harness 失敗與報告保留在指定的三個 reviewer 目錄。

完整收尾結果：[cleanup.json](../../../../evidence/v08/atlas-cold-82/cleanup.json)。

## 本地 PUI 閱讀來源

- [P1] [目前 SKILL.md](../../../../skills/productive-ui/SKILL.md)
- [P2] [platforms.md](../../../../skills/productive-ui/references/platforms.md)
- [P3] [apple-guidance.md](../../../../skills/productive-ui/references/apple-guidance.md)
- [P4] [diagrams.md](../../../../skills/productive-ui/references/diagrams.md)
- [P5] [diagram-import.md](../../../../skills/productive-ui/references/diagram-import.md)
- [P6] [brand-production.md](../../../../skills/productive-ui/references/brand-production.md)
- [P7] [stitch-workflow.md](../../../../skills/productive-ui/references/stitch-workflow.md)
- [P8] [quality-frontier.md](../../../../skills/productive-ui/references/quality-frontier.md)
- [P9] [evaluation.md](../../../../skills/productive-ui/references/evaluation.md)

九個官方 repository 的網址、retrieval reference 與具體閱讀範圍另存於 phase2-source-record.json。這些文件在 UI verdict 封存之後才讀取。
