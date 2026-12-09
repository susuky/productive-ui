# Productive UI 405 — 獨立 Skill 評估

封存時間：2026-12-09T19:42:36.014Z  
Reviewer：Atlas cold 412  
產品實測：Training Atlas candidate 408；Skill 文件：parent 指定的未修改 405。  
預先固定的問題、權重與門檻：[06-skill-assessment-protocol.md](06-skill-assessment-protocol.md)。

## 判決

**Skill 指令與流程品質：91.3/100。主力：Yes；唯一：No；我會安裝並把它設為既有產品改造的預設入口。普通新手交付世界級產品的驗收：未通過。**

| 問題 | 判斷 | 決定理由 |
| --- | --- | --- |
| Primary UI/UX Skill | **Yes** | 普通需求可直接進入使用、選擇構圖、實作、完整接續與實際交付；既有產品的第一步與完成條件具體。總分超過預先固定的 85。 |
| Sole UI/UX Skill | **No** | 未達固定的總分 92；初學者可用性 83 也低於各項 85。重要一般流程已有覆蓋，扣分集中在視覺選擇的可靠程度與執行負擔。 |
| Install | **Yes** | 我會為有真實記錄、草稿、歷史、附件與回訪需求的產品安裝。它對這類工作的收益明確。 |
| Switch | **切換預設工作入口：Yes** | 讓 Productive UI 統整日常改造；需要專門畫面、平台規則或輸出時，使用其按需來源路線。已熟悉的網站品牌、原生 Apple 或出版圖表工作流程可繼續按任務選用。 |
| Novice world-class acceptance | **未通過** | 本人實際操作的 408 總分 88.5、完整首頁第一印象 8.7；固定世界級門檻為總分 92 並有分項門檻。本階段完成文件與來源判讀，新增新手建置實驗為 0。 |

一般執行環境、CLI、官方文件與已連接服務是工具依賴，本評估沒有因它使用這些依賴而判定 Sole 失敗。其維護中的上游工具整合，反而是高分項。

## 評分與判定門檻

| 指令品質面向 | 固定權重 | 分數 | 加權分 |
| --- | ---: | ---: | ---: |
| 操作具體程度、可用工作流程 | 25% | 94 | 23.50 |
| 視覺判斷與回饋品質 | 25% | 88 | 22.00 |
| 真實既有產品與完整工作保留 | 20% | 97 | 19.40 |
| 初學者可用性與認知負擔 | 15% | 83 | 12.45 |
| 生態整合、可攜性、來源使用 | 15% | 93 | 13.95 |
| **總分** | **100%** |  | **91.30** |

Primary：總分至少 85，沒有必要工作流程缺口。Sole：總分至少 92、每項至少 85，而且重要 UI/design 判斷不需反覆交由另一套 Skill 補足。門檻與權重在閱讀 Skill 前已寫入 06，這次沒有更動。

### 94：操作具體程度

入口把日常需求轉成「人與目標、工作物件、下一個決定、完成結果、裝置、必須延續的工作」，並要求既有產品先完成一個實際任務。三個立即動作、先做一個完整流程、按問題讀 reference，能限制泛化的設計討論。實作與驗收也有明確動詞：輸入、儲存、切換、返回、Undo/Redo、冷啟動、匯出、由接收者繼續。

各工具路線提供命令、輸入、輸出與狀態解讀；來源檢查、瀏覽器檢查、實際操作的角色也有區分。仍需執行 agent 在多個 runtime、路徑與框架範例間完成實際接線。這是強而具體的工程設計手冊，啟用後的任務規劃仍有相當裁量。依據：[入口](../../../..//skills/productive-ui/SKILL.md)；以下來源路徑以 repo 根目錄為準：skills/productive-ui/references/refinement.md、frontend-engineering.md、interaction.md、review.md、live-design.md。

### 88：視覺判斷

最有價值的部分是行為參考與 craft 參考分開、相同完整內容的兩個不同構圖、先看 desktop 與窄螢幕的閱讀和編輯狀態、真正載入字型和素材、兩案普通時改變主要表現方式。quality-frontier 還要求固定尺度的強參考與 fresh reviewer，並保留功能比較和視覺偏好兩個結果。這些指令比「做得高級一點」可執行得多。

剩餘難點是選擇強案的裁決。何時兩案都普通、何時素材真正屬於產品、哪個圖像關係值得放大，主要仍由執行 agent 判斷。大量存取與狀態要求可透過完整值、輸出和操作判定；視覺收斂的操作性較弱，容易發生兩案都合格、最後挑一個安穩選項。文件要求比較與 fresh review 是正確路線，實際是否把較弱的選擇換掉，決定了成品上限。依據：art-direction.md、quality-frontier.md、brand-production.md、reference-examples.md、typography.md。

本次 408 的視覺表現支持這個後續工作重點：完整首頁 8.7，乾淨、專業、願意回訪；尚未達到本人預先固定的驚豔門檻。首頁與 404 的相同資料、相同視窗比較也幾乎相同。這是已封存的產品觀察；本次 Skill 分數由上述文件判讀計算。

### 97：完整工作保留

這是最強項。它細到原始全文、附件原件、所有草稿、原生 Undo、選取與 caret、輸入法、空儲存、改回原值、較晚的 acknowledgment、另一個記錄的 pending input、接收端繼續編輯、真正空白 workspace、整個瀏覽器和 server 關閉後先離線再導航。這些項目直接對應「每天回來繼續做事」的信任。

圖表與 diagram 的指令也保留完整語意、原始 ID、邊與群組、原生格式，以及接收端真正打開的輸出。對保有長期內容的產品，這套方法有高度實際價值。依據：入口、interaction.md、frontend-engineering.md、diagram-import.md、publication-diagrams.md、screen-outputs.md。

408 的實際證據相當強：365 records / 6 assets / 12 drafts 的完整輸入，新增真實課程、六組訓練、長文與附件，再做冷離線續寫；完整 379 / 7 / 13 匯入獨立空白接收端並繼續 982 字元草稿，原生完整輸出已保留。

### 83：初學者與認知負擔

入口讓 agent 決定一般設計、技術與素材選擇，普通使用者不必先選模式、填設計問卷或知道哪個工具名稱。這是實際優點。

負擔出現在 agent 執行端：入口加 28 份 reference，跨章節反覆出現完整內容、接續、儲存、Undo、離線、接收端與 enlarged text 的驗收要求。按需讀取能減輕負擔；遇到跨資料、互動、可攜交付的真實任務時仍會展開多個長章節。初學者最難判斷的「這一輪已經值得收斂了嗎」又仰賴 agent 的構圖判斷與 review 執行。83 是這個文件與流程可用性判讀的分數，沒有把未執行的新手安裝或建置記作成功。

最值得降低的成本是重複要求的閱讀與優先序負擔。把共通規則集中在現有核心段落、各路線保留真正不同的操作，可比增加新章節更直接。

### 93：生態整合與來源

它用維護中的引擎做 source auditing；用 Modern Web Guidance 和原始平台文件查當前能力；用 Hallmark 的來源、圖像、token 與授權作材料；把 Stitch 的實際 schema、非同步工作、回寫現有 source 放在同一流程；Apple 有官方文章按需讀取與本地快取；出版圖表有上游工具、品牌 profile 與真實 export。這種編排能避免把每個專家包都完整載入同一上下文。

成本是跨 runtime 與上游介面的持續維護。文件已有當前版本、實際 schema、來源日期與原生 runtime 的檢查要求，降低了錯用範例的機會。本階段未啟動這些工具，所以此分數評估的是路線具體程度及與官方來源的一致性。依據：platforms.md、apple-guidance.md、source-auditing.md、stitch-workflow.md、publication-diagrams.md、brand-production.md。

## 與九個官方 repo 的對照

以下比較的是親自讀過的官方文件與 Productive UI 的路線。沒有對九套 Skill 進行同模型生成競賽。

| 官方來源 | 原方法的明確優勢 | Productive UI 405 的對應與我會如何選 |
| --- | --- | --- |
| [Modern Web Guidance](https://github.com/googlechrome/modern-web-guidance) | 當代瀏覽器 API、相容性與專項實作指引；可透過 search / retrieve / legacy-scan 按需使用。 | platforms.md 直接接入 standalone CLI 與官方文件。日常產品決策由 Productive UI 主持，具體平台 API 仍回到此維護來源。 |
| [Stitch Skills](https://github.com/google-labs-code/stitch-skills) | 已有 code→static HTML→design system→上傳與畫布流程，並有生成、框架輸出與影片等專門路線。 | stitch-workflow.md / screen-outputs.md 保留目前操作狀態，寫明 v1/v2 schemas、同一非同步工作觀察、screen/source 回取與回到原程式。需要真正 Stitch 服務時使用已連接工具；本次沒有送出服務操作。 |
| [Jakub Krehel Skills](https://github.com/jakubkrehel/skills) | 聚焦 typography、layout、UI 微細節與 motion。better-motion 對頻率、打斷、回彈與慢速觀察有直接規則。 | Productive UI 的 motion / typography / layout 已承接大量具體處理，並連到完整工作狀態。專項動態調校時，原聚焦指南較短，查詢成本較低。 |
| [Taste Skill](https://github.com/Leonxlnx/taste-skill) | 當前 README 描述公司網站的強制系統、hero layout、真照片、畫面節奏、瀏覽器 checker 與 finish gate。 | Productive UI 的品牌路線較適合依工作物件改構圖。Taste 的公司網站編排更強烈；例如每個 desktop section 一個畫面的規則適合它的網站目標。Atlas 這類高頻工具需要優先把空間給內容。 |
| [Impeccable](https://github.com/pbakaus/impeccable) | 明確的 critique / audit / polish / layout 等命令、live variants、維護中的 detector 與 host feedback。 | source-auditing.md 直接使用其引擎；live-design.md 提供自己的實際元素比較與 source acceptance。Productive UI 額外把持續工作與完整交付置於主要流程。我會保留官方引擎，不再維護第二份靜態規則。 |
| [UI UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | 可搜尋的 product/style/type/chart/UX/stack 資料、design-system 輸出與持久化、token 及 RTL 搜尋。 | Productive UI 有較小的原創材料/stack 目錄與 DTCG 路線，選擇從實際任務開始。搜尋廣度由原目錄補充；輸入、狀態與圖表語意由 Productive UI 的情境指令決定。 |
| [Hallmark](https://github.com/Nutlope/hallmark) | 多種完成頁面的材料方向、實際圖像、三層 gate、fresh-context reviewer，且從訪客要完成的工作構圖。 | brand-production.md 能搜尋並取得其完整 reference、preview、tokens 與授權，也有 Commons 素材路線。這是可重用材料的接入，不要求另外安裝 Hallmark Skill。 |
| [Diagram Design](https://github.com/cathrynlavery/diagram-design) | 54 類出版圖式、品牌 profile、HTML/SVG 與檢查/輸出工具，型別與連線構圖規則明確。 | publication-diagrams.md 按需取得原參考與維護工具；diagram-import.md 增加完整原生語意與編輯/重開操作。出版圖表可沿其工具；需要長期可編輯資料時保持原生 model。 |
| [Apple Design Skill](https://github.com/dickwu/apple-design-skill) | 123 份 HIG Markdown 與 curated guide，按平台、可及性、慣例及 craft 評閱，並有框架翻譯。 | apple-guidance.md 提供官方 topic / framework 路線、完整當前文章與離線快取，要求在真正 runtime 操作。重度 Apple review 可直接使用原包的集中式資料；一般跨平台改造由 Productive UI 按問題讀當前官方來源。 |

詳細讀取清單與實際來源頁面：[08-official-source-index.md](08-official-source-index.md)。

## 安裝與切換建議

我會安裝，並用 Productive UI 作為有既有資料的產品改造預設。使用者給普通目標與現有產品，agent 應從真實工作開始，在同一任務內完成實作、回訪、保存與交付。需要特定網站風格、精準 motion、原生 Apple 判斷或出版圖表時，再選相應來源路線。

對已經會寫程式與操作 browser 的 agent，收益在少掉手動拼九套方法的工作，以及補齊長期資料/草稿/交付的驗收。對沒有設計背景的使用者，收益在不需要自己決定 palette、type、mode 與技術規格；仍應用實際首屏、普通操作與完整輸出做接受決定。

不做「九個全部移除後效果必然更好」的切換結論。本次沒有九套同條件 build。直接可採用的決定是：Productive UI 作主力、來源能力按任務接入、現有專項工作流程保持可選。

## 為什麼新手世界級驗收沒有過

產品驗收早於本階段，原門檻與結果保持固定：

| 408 產品項目 | 已封存結果 |
| --- | ---: |
| 完整首頁第一印象 | 8.7/10；驚豔門檻 9 |
| 視覺 | 87 |
| 日常流暢度 | 86 |
| 完整延續 | 97 |
| Responsive / accessibility | 82 |
| 回訪意願 | 88 |
| 總分 | 88.5 |
| 願意日用 | Yes |
| 世界級 | No |

世界級門檻：總分至少 92、各面向至少 85、視覺與流暢度至少 90、完整延續至少 95。408 在視覺、流暢、窄螢幕/放大文字與總分仍有差距。

本次最具體的弱點是 320px、200% 文字下的 Plan 編輯：文字區 191px 寬、32px 字，單行常只有一至兩個字詞，並有多層捲動。完整內容保留得好，閱讀與編輯的身體操作成本仍高。第一眼的首頁與 secondary surfaces 也未形成一致的世界級視覺表現。完整判決與原始失敗在 [03-product-verdict-sealed.md](03-product-verdict-sealed.md)。

Skill 的 layout、typography、quality-frontier 已經明確要求處理這些問題。下一步的高價值工作是把現有構圖比較與 fresh review 流程執行到較強的畫面，再用同一完整資料、同一任務與固定門檻重看成品。若要衡量 Skill 對新手的增益，evaluation.md 已提出同模型、同資料、同預算、fresh context 的有/無 Skill 與相關競品對照；應保留每次第一結果，而非只挑最佳成品。

## 本階段實際做了什麼

- 先完成產品 408 的實際操作與封存，再正常關閉、drain 唯一 controller，之後才讀 Skill。
- 親自讀取固定 SKILL.md 與 28 份 reference。沒有因完成本評估而修改產品、Skill 或另開 controller。
- 九個指定官方 repo 均以其官方 README / 原始 Skill / CLI 文件進行對照；詳細來源在 08。
- Skill phase 是文件與來源評估，沒有新安裝、執行上游 Skill、產生新產品或新 novice trial。
- 產品封存後閱讀了專案 README；其中歷史評分可見。這些分數沒有列入本次計分依據，沒有開啟其連結的評測報告，也沒有讀 414 作者準備。
- 本文分數及 03 的產品分數各自保留。沒有改寫第一印象、刪除失敗或縮短完整工作資料。

## 交付與資源狀態

產品完整 evidence index：[04-evidence-index.md](04-evidence-index.md)。關閉狀態：[05-closeout.md](05-closeout.md)。

Controller：d7ebb682c34045e7baefbbdc0ecc646c，completed / exit 0；cursor 316340 / total 316340；has_more false、unread false。最終 drain job：9450f498fb3b4468872a8273089d746a。五個 browser contexts、所有自有 server 與 X412 已正常關閉。六個自有可重建 profile/runtime 目錄已清理，清理時 rootFS 75%，883G 可用。

保留原生完整 input、兩份完整輸出、110 張原圖、全部 result / failure JSON、完整 traces、所有執行腳本與原始長文。此 phase 沒有新增 exec process；slot 早已釋出供 root 後續工作使用。
