# 第二階段採用評估：Productive UI 342
**Reviewer 345 · 2026-12-09**

## 決策

我會把 342 設為日常產品工作的主 Skill，保留 Stitch、Hallmark、Apple 三套專項 Skill。其餘六套可從預設指令環境卸載；Modern Web Guidance、Impeccable、Diagram Design 的維護中工具與官方資料仍可由主 Skill 調用。

| 問題 | 判定 | 實際理由 |
|---|---|---|
| 是否採用為主 Skill？ | **Yes** | 從需求、構圖、原生資料到交付檢查形成完整工作方法；本次目錄搜尋、材質取得、兩種佈局、手機編輯、文字量測、稽核與來源套用都實際跑通。 |
| 是否卸載九套、只留它？ | **No** | 我保留三種專項工作流。活躍畫面 capture 的實際輸出失真，也提高了單一入口下的判讀成本。 |
| 是否具備自主演進產品體驗的設計工程師能力？ | **Yes** | 它提供可執行的設計選擇與實作回路，涵蓋完整內容、待完成工作、來源修改與交付視角；本次工具操作已走到來源接受及重新載入。 |
| 普通無設計背景使用者，是否已在實際證據上產出世界級 UIUX？ | **No** | 本次 342 實作產物是可操作預覽，另有可重現的 active-state capture 缺口。完整成品的世界級視覺與互動品質尚未在這輪實作中成立。 |
| 是否具十萬星潛力？ | **Yes** | 最有價值的方向是把一般需求落成能保存、修正、交付的真實產品。以可重放的日常工作成果展示這個差異，具備廣泛採用的理由。這是潛力判斷，沒有估算未來星數。 |

機器可讀決策在 [adoption-decisions.json](adoption-decisions.json)。上述判定逐項依本次操作與官方來源作出。

## 來源與封存邊界

第一階段評測的是 **340 產品**。我在接觸 342 Skill 與九套比較資料之前，已完成冷啟動使用、封存 rubric、第一眼觀察、94/100，以及 daily-use Yes、first-view-wow No、world-class No。第一階段文件均保留原文。

第二階段評估的是後來的 **342 after 快照**。本地完整複本位於 [skill-342](skill-342/)，原始 60 檔共 670,961 bytes；[complete-file-reading-index.json](complete-file-reading-index.json) 保存完整檔案讀取／結構索引。評估涵蓋入口、參考指南、資產、資料目錄與程式，並依工程師實際任務深入操作相關部分。執行 Python 工具在自己的副本產生的快取，另屬本次執行產物。

340 的穩定工作流提供這類產品應達到的具體成功標準。342 的採用判斷來自這次指南、工具與產物。

九套比較資料來自各自官方 GitHub 與 raw 來源，完整保存在 [official-sources](official-sources/)。取得紀錄為 [retrieval.json](official-sources/retrieval.json) 與 [detail-retrieval.json](official-sources/detail-retrieval.json)。沒有讀其他 reviewer 的採用結論、root 改版報告或後續版本。

## 實際操作結果

所有新預覽與更動都在自己的 345 目錄。產品與被評測 Skill 的原始碼沒有修改。

| 工作 | 實際操作與結果 | 原始證據 |
|---|---|---|
| 找視覺方向 | 以 film / photography / records 搜尋 style，取得 Signal red、Carbon workshop、Ink lab 等結果，保留未匹配字詞。 | `catalog-search.stdout` |
| 找品牌材質 | 搜尋 Hallmark，實際取得 50 款主題；Darkroom 對應 photography / archive。 | `themes.json`、`theme-acquire.stdout` |
| 取得可用材料 | 下載 Darkroom 的完整參考、預覽、token 與 MIT 授權資料。 | `docs/.../phase2/darkroom/` |
| 比較構圖 | 用完全相同的兩張領件工作單內容，materialize split 與 stack 兩個預覽。 | `intent-split.json`、`intent-stack.json`、`preview-split/`、`preview-stack/` |
| 筆電與手機操作 | 1440、390、320 實際列表與編輯畫面；手機填入含開頭換行、段落與重音字的完整原文並套用，讀回相同完整值。 | `browser-tools-summary.json`、`tool-*.json/png` |
| 文字放大 | 320 活躍編輯狀態，A、B 從各自正常 baseline 開始；A root 16→32，B root 保持 16，文字與數值行高各 2 倍；量測無字級或數值行高倍率不符。 | `helper-text200-A.json`、`helper-text200-B.json` 及編輯狀態截圖 |
| 渲染與 axe | 390×844 執行 bundled audit 加 axe 4.14.1；Chrome 159，exit 0，兩引擎完成，回報 findings 0。 | `rendered-audit-first-run.json`、`rendered-audit-first.json` |
| 來源選取與接受 | 真正點選標題、Parent 到 main、預覽 Stack records、Accept；自己的 HTML `data-layout` 改為 stack，重載後確認，overlay 移除。 | `picker-selected.json`、`source-accept-decision.json`、`source-accepted-reloaded.json/png` |
| Apple 官方查詢 | 找 UIKit 字級縮放，線上實際取得官方文章，接著以 offline 模式完整讀回快取文章。 | `apple-live.stdout`、`apple-offline.stdout`、`apple-sources/uikit-font-scaling.json` |
| 圖表工具入口 | 實際執行 handoffs catalog 查詢。 | `diagram-catalog.stdout` |
| Source audit | 自己的 prefix 安裝 Impeccable 4.13.1，確認版本與 CLI help，對實際預覽執行 detect。exit 2，回報一項 flat-type-hierarchy。 | `impeccable-install.json`、`impeccable-cli-help.json`、`impeccable-source-audit.json` |
| 靜態交付 | 開啟對話框、輸入完整原文、capture，於另一個 persistent profile 首次導航前 offline 開啟實際 HTML。完整值保留，但 backdrop 與 textarea scroll 遺失。 | `operated-capture/`、`capture-repro/` |

上表中的 evidence 檔案均在 `evidence/v08/novice-product-cold-345/phase2/`。完整的 browser driver 是 [browser-tools.mjs](browser-tools.mjs)，最小 capture driver 是 [repro-capture.mjs](repro-capture.mjs)。

來源接受測試證明選取、預覽、接受、寫回與重載可連成一條工作流。接受 stack 是這項協定測試的選擇；沒有把它宣稱為底片店最佳版面。

文字放大這次驗證的是 helper 的實際倍率、活躍畫面與稽核結果。第一階段的真 Chrome 200% zoom、兩套文字放大條件、各尺寸完整工作與兩次還原，仍以原有第一階段證據為準。

遠端 Stitch canvas 操作、完整圖表 publication export 與 native Apple app build 不列入實跑成果；這些專項以官方來源比較。

## 最重要的工具缺口：交出的 active-state HTML 與原畫面不同

最小重現只有一個原生 dialog、一個 textarea 與開啟按鈕。使用正常點擊、輸入與鍵盤操作，讓 textarea 停在最後一段，再交給未修改的 `captureDesign`。

| 原生欄位 | 原畫面 | 離線輸出 |
|---|---:|---:|
| Viewport / DPR / scale | 320×844 / 1 / 1 | 320×844 / 1 / 1 |
| Textarea 完整值 | 完整原文 | 完整原文，相同 |
| Textarea scrollTop | **491** | **0** |
| Selection start/end | **313 / 313** | **0 / 0** |
| Dialog bounds | 18, 289, 284, 266 | 18, 289, 284, 266 |
| Dialog `:modal` | **true** | **false** |
| `::backdrop` | **rgba(0,0,0,.5)** | **transparent** |
| Capture 結果 | **complete** | — |
| 輸出首次開啟 | — | **offline** |

原始 dialog 與離線 HTML 的幾何相同，原文也完整保留。實際收件者卻看到第一段、較明亮的背景，以及失去模態關係的構圖。這會改變對正在編輯哪個內容、何者是背景的理解。

[完整最小重現](capture-repro.md) 包含來源、完整輸入、實際指令、原始 viewport/scroll/selection 欄位、原版與輸出截圖、HTML、DESIGN.md 及工具報告。第一個在較大預覽中發現的失敗也保留，沒有以後來的簡化重現覆蓋。

來源診斷與實際觀察相符：helper 複製 computed styles、表單值及 before/after pseudo-element；它沒有保存 native dialog 的 top layer／backdrop，也沒有保存 textarea 的 scroll/selection。這次不修工具。

對採用的直接影響是：交付活躍畫面時，原始截圖與實際 HTML 必須一起檢視；complete 狀態尚不足以讓我跳過收件者畫面的確認。這一缺口降低了我把所有設計交付集中到唯一 Skill 的意願。它沒有改動 340 產品的封存分數。

## 最後一項 source audit 警告的判讀

Impeccable 4.13.1 的原始 exit 2 與警告完整保留。它把 body、h1、h2 都當作 16px，因而回報 flat-type-hierarchy。我自行檢視 `tool-split-1440.png`，並比對原始 rendered audit 中 axe 節點的字級：

| 節點 | 原始 rendered 字級 |
|---|---:|
| `h1.pui-brand`，銀鹽領件台 | 17.6px |
| `#records-heading`，領件工作單 | 21.6px |
| `#record-title`，選中工作單標題 | 24px |
| `#record-meta`，完整正文 | 16px |

原始資料在 `rendered-audit-first.json → independentAudit/passes/8/nodes → any.data`。自己的 production CSS 也明確有 1.1rem、一般標題 clamp 與 detail 標題 clamp。正文到兩種內容標題的尺寸比為 1.35 與 1.5，畫面呈現相應階層。

**這一項警告不列為預覽缺陷。** 它的 16/16/16 前提與已記錄的渲染資料不符；靜態 CSS 求值差異是原因推論，這次未修 detector。原始 exit 2、完整 stdout、節點資料與我的判讀共同保留在 `impeccable-source-audit.json`、`finalization-observations.json` 及 `audit-triage.json`。

這也說明主工作流採用 source audit 加實際渲染的價值：工程師能對具體警告作出有證據的處置，保留原始結果，繼續完成產品。

## 九套官方來源：我的保留與卸載選擇

我的配置是一套主 Skill，加上按專案觸發的專項 Skill。下表的「卸載」指移除重複的指令包；保留主 Skill 會調用的 CLI、官方參考或素材來源。專項 Skill 的保留依據是其完整領域工作法。

| 官方來源 | 選擇 | 來源與本次操作帶來的判斷 |
|---|---|---|
| [Modern Web Guidance](https://github.com/googlechrome/modern-web-guidance) | **卸載 Skill；保留 CLI／官方 guides** | 官方專長是現代平台 API、相容性與採用條件，提供 search、guide 及 legacy scan。342 的 platforms 路線已明確調用這類資料。我的一般 web 工作可由主入口發現平台需求，再使用維護中的官方工具；不需要第二套常駐設計指令。 |
| [Stitch Skills](https://github.com/google-labs-code/stitch-skills) | **保留專項** | 官方目前有 16 個 skills、三個 plugins，涵蓋 remote canvas、design system 與產碼等服務操作。342 有 capture、DESIGN.md 與 Stitch route；本次 capture 的活躍畫面失真可重現。對既有 Stitch 專案，我保留官方操作契約，讓 canvas、設計系統及回流步驟有直接來源。這次沒有執行遠端服務。 |
| [Jakub Krehel Skills](https://github.com/jakubkrehel/skills) | **卸載 Skill** | 官方有聚焦 interface、type、motion、color、accessibility、layout、writing 與 viewport review 的工作法。342 的相關指南與量測覆蓋我這次日常產品需求，兩套同時常駐會重複下達相近審查指令。遇到具體 optical alignment 或 motion 問題，可再直接讀專項官方參考。 |
| [Taste Skill](https://github.com/Leonxlnx/taste-skill) | **卸載 Skill** | 目前版本已是 company-site 生產流程：商業類型、hero、全視窗 section、token、motion 與多尺寸 browser gates。這些選擇適合特定對外網站；底片接件工具的反覆工作需要保留更多有效工作高度與連續資料。342 以工作物件決定構圖，更適合作主預設。 |
| [Impeccable](https://github.com/pbakaus/impeccable) | **卸載 Skill；保留 CLI** | 官方目前包含設計／稽核／完成／live 等命令與獨立 detector。342 的 source-auditing 指南直接使用它。本次確實安裝 4.13.1、跑 detect、保留原始警告。因此移除指令包仍可保有來源診斷能力。 |
| [UI UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | **卸載 Skill** | 官方大型資料庫涵蓋 style、palette、font、chart、UX 與 22 個 stacks，含多種 Windows 路線；很適合分類探索。這次最難的是原文、未完成編輯、修正、離線與交付，342 的任務方法更直接。日後若進入 Windows 專案，這套的具體 stack 指南值得重新採用。 |
| [Hallmark](https://github.com/Nutlope/hallmark) | **保留專項** | 官方有 50 款主題與完整品牌頁製作流程，包含頁面工作、hero 審查、可見內容及 finishing gates。本次從 342 取得 50 款清單與 Darkroom 完整材料成功。我仍保留 Hallmark 的專項生產節奏，服務需要明確視覺性格的對外頁面；本次通用工作預覽尚未呈現這種完成度。 |
| [Diagram Design](https://github.com/cathrynlavery/diagram-design) | **卸載 Skill；保留專項工具／資料** | 官方具 54 類圖表、品牌 token、獨立 HTML/SVG 及 check/render/export 工具。342 的 diagram-workspace 可引到維護中的 upstream 資料，本次 handoffs catalog 入口已操作。偶爾的圖解可以從主入口調用；本次沒有把 publication export 算成通過。 |
| [Apple Design Skill](https://github.com/dickwu/apple-design-skill) | **保留專項** | 官方有完整 HIG 導向資料、framework 轉譯與 native 元件／情境審查。342 的 18 個聚焦 entries、166 個 topic links、六個 framework routes 已讓一次 UIKit 官方文章的線上與離線查詢跑通。進入 widgets、Live Activities 或複雜 native component 工作時，我保留完整專項工作法。 |

各套的能力描述依官方 README／SKILL／CLI 契約；來源完整保存。實際競品執行是 Impeccable CLI，Hallmark 的取得與 Apple 的文章查詢由 342 工具執行。表中的其他選擇依官方契約與我這次工作需求判定。

## 我為何採用它作主 Skill

第一個理由是它替使用者承擔決定。一般人說「做成每天能用的工具」，工程師需要決定資訊架構、資料生命週期、什麼應在第一屏、哪些動作值得保持在手邊，以及交付檔案如何讓收件者理解。342 把這些工作放到設計工程流程內，由工程代理整理設計規格並承擔一般設計決定。

第二個理由是完整內容與工作連續性受到具體約束。它要求原文、原始檔、pending work、歷史與修正路徑進入實際操作；冷啟動離線與真正空白還原有可檢查的結果。對底片店而言，錯一個推沖要求、丟失一個 TIFF 或覆蓋另一台裝置的未完成編輯，會直接傷害工作。這些情境比多一種色票更能決定採用。

第三個理由是一般工程師能拿工具做出可比較的東西。本次相同內容確實生成兩種構圖，手機編輯保留完整原文，文字放大 helper 能量到實際值，rendered audit 及 axe 能跑，來源接受可以回到真正檔案。這使設計討論有可操作的對象。

第四個理由是它把「交出去之後」列為工作的一部分。我在第一階段真正開啟客戶交付頁並下載原始 bytes；第二階段則真的打開產出的靜態 HTML，因此看到 capture 的問題。這個工作習慣使缺口更容易被發現，也讓後續修補有明確的收件者畫面可驗收。

## 接下來最值得投入的三個產品場景

**活躍狀態交付。** 使用者把手機上正在編輯的工作單送進 canvas，應看見同一段文字、同一個焦點關係與同一層 modal。這輪最小重現已提供修補入口與可驗收欄位。先完成這一個閉環，比擴充更多輸出格式更能提升信任。

**從通用預覽走到有辨識度的成品。** 本次領件預覽資訊清楚、手機可用，第一屏的視覺語言仍屬通用工作介面。底片店的核心物件可以在 contact sheet、底片索引、原始影像或卷與格的關係中形成辨識度；真正值得比較的是同一工作負載下的完整構圖、編輯狀態與客戶交付頁，而非只換 accent。這是下一輪設計實作的方向，沒有改動本輪成品。

**診斷結果與使用情境接合。** 來源分析、渲染分析與操作結果各自保留原始輸出，最後由實際畫面和工作結果決定修正。一般工程師若遇到互相不同的警告，主 Skill 應讓他知道是哪個具體屬性、哪個狀態與哪個檔案需要處理，而不必追逐抽象分數。

## 十萬星潛力的判斷

我給 Yes 的理由是需求規模與可展示的差異：大量工程師能寫功能，卻需要有人把一般需求轉成可用的整體體驗。342 有機會讓這類人透過單一入口完成設計選擇、實作與實際交付。

最有說服力的公開展示，是一個普通請求、一套完整可重放輸入、兩個真正不同的構圖、實際操作與收件者產物，以及清楚保留的失敗與修正。底片店這種工作比單頁 hero 更能展示耐用產品體驗；漂亮的成品畫面則決定人們是否願意點進來使用。

本次採用 Yes 來自可用的工作方式與已跑通的工具。世界級成品的判定要由實際完成的 342 產品，經同樣獨立操作與視覺比較作出。

## 證據與重放入口

- [採用決策 JSON](adoption-decisions.json)
- [capture 最小重現與雙截圖](capture-repro.md)
- [完整 browser 操作程式](browser-tools.mjs)
- [60 檔讀取／結構索引](complete-file-reading-index.json)
- [官方來源取得紀錄](official-sources/retrieval.json)
- [官方詳細契約取得紀錄](official-sources/detail-retrieval.json)
- `evidence/v08/novice-product-cold-345/phase2/browser-tools-summary.json`
- `evidence/v08/novice-product-cold-345/phase2/capture-repro/`
- `evidence/v08/novice-product-cold-345/phase2/finalization-observations.json`
- `evidence/v08/novice-product-cold-345/phase2/cleanup.json`

第二階段新檔案全部位於自己的 345 目錄。2026-12-09 02:52:40 UTC 的清場觀察為 listening=[]、ownedProcesses=[]；26760–26779 全部沒有 LISTEN，自有 Chrome、controller、server 與 npm 程序均已退出。現存 root worker 代跑自己的 finalize.py 完成最後證據整理；檢查程序自身已在結果中明列排除。第一階段 rubric、第一眼觀察、報告與 94 分封存文件均維持原樣。
