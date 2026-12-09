# Productive UI Skill 399 採用判斷 — 400 封存報告

**89/100；primary/default YES；sole Skill NO。普通 brief 的 Kanso 400 產出為 91/100，日常採用 YES，novice world-class NO。**

判斷於 **2026-12-09T16:29:19.034Z** 封存。這份文字報告展開同一份判斷，沒有修改原標準、權重或分數。原始 395 的產品分數 **88.75/100** 保持原封存版本。封存時沒有看過 fresh reviewer 的回饋。

封存資料：
`evidence/v08/skill-cold-400/independent-verdict-sealed.json`

## 1. 採用的範圍與門檻

我會把固定 399 版當作既有響應式 web 產品日常改善的第一份 UI/design 指引。這次的工作對象是有真實筆記、歷史、附件和未完成草稿的 Kanso；目標是讓社區工作坊的籌備、隔天續作、參考與手機使用更順。

標準在閱讀九個比較專案與 Skill 399 前封存，完整保留於：

- `docs/reviews/v08/kanso-cold-395/phase2-criteria-sealed.md`
- `docs/reviews/v08/kanso-cold-395/phase2-ordinary-brief-sealed.md`

| 決定 | 原門檻 | 實際結果 | 判斷 |
|---|---|---|---|
| Primary/default | 總分至少 85、每項至少 8，普通工作產出有效改善 | 89；最低項 8.1；完整工作可繼續 | **YES** |
| Sole UI/design Skill | 總分至少 92、每項至少 8.5，自有套件加一般平台文件足以完成 | 89；認知與操作經濟性 8.1 | **NO** |
| Novice world-class outcome | 產出至少 94、每個產品面向至少 9，改善流程沒有未解決的阻塞 | 91；檢索 8.7、包容性版面 8.8 | **NO** |

普通 brief 在 Skill 閱讀前已封存；內容只描述工作坊日常使用、清爽而有個性的畫面，以及保留現有工作。執行者為先前的 395 評閱者，既有產品經驗仍存在。這一輪是同一執行者依普通 brief 使用新 Skill 續作；另設的 fresh reviewer 有獨立入口。本報告依實際產出判斷，沒有把執行者稱為首次接觸產品的人。

## 2. 加權評分與具體扣分

| 面向 | 權重 | 分數 / 10 | 加權得分 | 主要證據與差距 |
|---|---:|---:|---:|---|
| 使用者判斷與優先順序 | 25% | 9.2 | 23.00 | 把普通需求落到「寫主文時讀來源、隔天回來繼續」；保持原工作區。關係入口的發現成本仍留在產品裡 |
| 設計品質與辨識度 | 25% | 9.1 | 22.75 | 保留深綠導覽、紙色正文、CJK 字體與既有編輯節奏；以來源對照強化用途。候選理由的中文字詞與附件後 placeholder 還有工藝差距 |
| 可執行的實作指引 | 20% | 8.8 | 17.60 | 參考、實作、渲染檢查與修訂有可用路徑，重用完整 reference editor。文字放大方法的命名與實際容器效應仍需要額外判讀 |
| 包容性與延續性 | 15% | 9.0 | 13.50 | 四種視窗、三類放大、鍵盤與焦點返回、真 cold return，以及所有原始資料與兩個接收者續作均完成；窄幅長標題辨識仍有成本 |
| 認知與操作經濟性 | 15% | 8.1 | 12.15 | 可選擇少量有價值改善，也未新增常駐次要列；主文件加七份相關 reference 仍由執行者選讀、整合與決定停止點 |
| **總計** | **100%** |  | **89.00** | **採為第一份指引；sole 門檻未達** |

這些分數採用先前封存的尺度，沒有依後續候選或 fresh review 的結果重新調整。

## 3. 為什麼我會採為 primary/default

### 3.1 它把方向綁在實際工作

主文件要求先掌握使用者、工作物件、下一個決定、完成後的結果、裝置與必須保留的工作。這次的有用方向因此是：寫作時能讀來源、原工作持續存在、窄畫面能完成相同事情。

實際修改集中在兩個結果：

1. 從關係項目閱讀另一篇筆記時，打開既有的完整參考編輯器，桌機保留主文並排可見，手機可讀完整來源再關閉返回。
2. 直接文字放大時，新增筆記維持一行，草稿入口保留在同一列，原未完成草稿繼續存在。

這些改動與工作坊的日常籌備相連，也能透過實際操作判斷價值。參考流程的 before/after、短畫面與同列控制項測量保留在 `product-outcome-sealed.md` 和對應 evidence 中。

### 3.2 它讓既有產品的視覺與行為繼續成立

`references/refinement.md`、`art-direction.md`、`typography.md` 與 `layout.md` 提供了保留有用身份、判斷內容層次、處理 CJK 文字與閱讀寬度的方向。

400 沒有增加新的常駐介紹列或狀態卡。既有顏色、正文材料、導覽與編輯器保持一致。reference pane 使用既有 SecondaryNote 的完整能力，保存、版本與媒體繼續走原來的路徑。產品改動是四個檔案，另有一個為 overlay 執行所需的 Vite 設定。

### 3.3 參考選擇確實影響了操作

我實際閱讀 Obsidian Backlinks 的官方文件，並操作 Minutes 的 live UI。Minutes 中選取 notes 的 team-invites claim 會定位原始 source，而 notes 仍可見。這個已操作的例子支持「保持工作物件，讀取相關來源」的方向。

Kanso 的實作採用自己的完整編輯器與既有資料流。桌機關係操作不再替換主文；手機關閉參考後回到原關係項目的焦點。相關證據為：

- `evidence/v08/skill-cold-400/baseline-reference-roundtrip.json`
- `evidence/v08/skill-cold-400/screens/reference-minutes-active.png`
- `evidence/v08/skill-cold-400/screens/route-reference-settled-1440.png`
- `evidence/v08/skill-cold-400/screens/active-reference-320.png`
- `evidence/v08/skill-cold-400/screens/recipient-a-work-with-reference.png`

實際參考網址與讀取紀錄在 `READING-LEDGER.md`。

### 3.4 指引能落到可工作的結果

400 的主筆記有 1160 字元初稿，接著修訂、undo/redo、建立關係、開啟原始 CSV、原始草稿及版本歷史。瀏覽器與伺服器完整退出後，來源在首次 app 導覽前兩次得到 ECONNREFUSED，原文仍完整恢復，離線繼續寫作並在恢復伺服器後接續。

兩個實際空白接收者再各自新增工作；第二個接收者可打開第一個接收者新增的 CSV，完整內容一致。最終輸出為 **882020 B**，包含 **38 篇筆記、144 個版本、26 份附件、73 個別名、8 條關係及 1 份原始草稿**。

TypeScript、兩次建置 exit 0。實際主頁與 active reference 狀態的 rendered findings 及 axe-core 4.14.1 violations 均為 0。產品仍有可觀察的剩餘差距，已反映在 91 分，而採用 Skill 的理由來自上述實際完成的改善。

## 4. 為什麼尚未採為 sole

### 4.1 文字放大的兩種壓力需要更明確的操作路徑

本輪保留了三個不同方法：直接文字／控制項放大、包含 root 的放大，以及原生瀏覽器縮放。另保留 supplied helper 的 root-excluding 結果。

supplied helper 使用 `includeRoot:false` 時，root 保持 16 px，body 和容器字體也會放大。這次 body 成為 28 px，導覽寬度由 224 px 增加到 448 px，新增筆記看起來有足夠空間。

重跑 395 使用的直接文字／控制項方法時，root 仍為 16 px、body 仍為 14 px、導覽維持 224 px，正文變成 34 px；新增筆記四個中文字分成四行，高度 **180 px**。修正同列安排後，高度成為 **54 px**，新增筆記回到一行。

兩種方法的結果已完整保留。對普通操作者，最有用的補強是：

- 每個方法同時列出 root、body、容器字體與實際欄寬。
- 給出直接文字／控制項的可執行選項。
- 由實際主要控制項與內容回流判斷通過，避免只從「root 沒變」推測壓力。

根據本輪證據，這是執行精確度的主要扣分來源。沒有把這個 helper 當成原生瀏覽器縮放；原生 Chromium 的 200% 另以真正視窗、Ctrl+plus 與 Chrome UI 顯示完成。

原始資料：

- `evidence/v08/skill-cold-400/direct-text-before.json`
- `evidence/v08/skill-cold-400/direct-text-repair.json`
- `evidence/v08/skill-cold-400/text-and-viewport-matrix.json`
- `evidence/v08/skill-cold-400/native-browser-zoom.json`
- `evidence/v08/skill-cold-400/native-zoom-small.json`

### 4.2 小型改善仍需較多選讀與自行收斂

實際使用了主文件與七份 references：refinement、reference-examples、interaction、layout、art-direction、typography、measure。它們各有用途；普通執行者仍要決定哪些段落需要轉成行動、哪些條件已滿足、何時停止。

最有價值的後續改善是把「既有產品的小幅改善」路徑壓成一個清楚、短而可執行的序列：確認正在做的工作、選定一項行為改善與必要版面調整、操作改動前後、保存結果。其餘引用依實際未解決問題再展開。這會直接提高 8.1 的認知與操作經濟性。

本輪由 parent 明確指定的九官方比較、完整全量資料往返、兩個獨立接收者、真正 whole-browser/server cold restart 與密集證據保留，是這次審查的要求。它們的總耗時沒有直接計入 Skill 的經濟性扣分；扣分來自套件本身的選讀與整合負擔。

### 4.3 高品質產出仍留下高頻細節

91 分產品中，關係仍需從筆記操作找到「雙向連結」。候選理由有「與回」「位交接」「試走與」等碎片。320 px 直接文字 200% 的長標題佔多行，標頭只保留短前綴，捲動後辨識目前筆記有成本。插入附件後的空段落仍顯示「開始寫筆記…」。

這些是讀寫與切換經常遇到的細節。若要達到我的 sole 與 novice-world-class 門檻，Skill 的日常修整路徑應更容易引導操作者辨認這類剩餘摩擦，並在同一個真實工作循環中完成處理。

## 5. 九個官方比較如何影響採用

九個來源在讀取固定 399 前已完成文件比較。完整機制、判斷與官方連結保留在：
`docs/reviews/v08/kanso-cold-395/phase2-nine-competitors.md`。

| 官方專案 | 對這次工作的有用機制 | 對採用 399 的影響 |
|---|---|---|
| [Modern Web Guidance](https://github.com/googlechrome/modern-web-guidance) | 查詢能力、核對適用性、讀取目前平台指引 | 對實作細節可自然搭配；399 的主要價值仍是產品決定與實際工作流 |
| [Stitch Skills](https://github.com/google-labs-code/stitch-skills) | 設計生成、token 與 React 交接 | 適合已有 Stitch 服務的設計生成工作；本次小幅既有產品改善不需啟用其整套流程 |
| [Jakub Krehel Skills](https://github.com/jakubkrehel/skills) | 基於證據的 review、內容驅動版面、優先重用與簡化 | 最值得對照的是小修正的精確度與證據成本；399 已能產生有價值修正，量測定義仍有補強空間 |
| [Taste Skill](https://github.com/Leonxlnx/taste-skill) | 明確公司網站方向與完成輪次 | 日常 notes 工作的密度與延續性由 399 的產品路徑更直接處理 |
| [Impeccable](https://github.com/pbakaus/impeccable) | 依 persuade／operate／read／experience 分流，operate 保持熟悉工具行為 | 本次最接近的文件競品；399 的實際 reference 改善與保留工作能力支持 primary 採用 |
| [UI UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | 產品、樣式、字體、堆疊的本地查詢與設計紀錄 | 399 以少量有價值決定贏得本次採用，參考目錄的大小沒有作為分數 |
| [Hallmark](https://github.com/Nutlope/hallmark) | 明確 app branch、材料與排版分離、保留 wiring、rendered review | 399 達到可工作的既有產品改善；日常路徑能否更簡短仍是 sole 的主要差距 |
| [Diagram Design](https://github.com/cathrynlavery/diagram-design) | 先選語意結構，再判斷是否需要圖 | 本次 ordinary brief 不需要新增圖；399 保持筆記工作內容為主 |
| [Apple Design Skill](https://github.com/dickwu/apple-design-skill) | 平台選擇、具體量測、craft 與互動 | web 的細節修整仍有用；399 的本輪改善採用既有 web 行為與控制項 |

這些是官方文件與實際 Skill 閱讀形成的任務適配判斷。競品沒有在本輪安裝執行；沒有給它們虛構產品分數。400 的核心設計和實作使用固定 399，沒有啟用另一個競品 Skill 來救援任務。

## 6. 操作錯誤與產品扣分的處理

原始 event log 保留了搜尋控制項名稱、檔案選擇器、原生儲存視窗、版本側欄與第一次縮放嘗試的失敗。依實際介面名稱、對話框與窗口條件後，流程完成。這些操作定位錯誤沒有算成產品缺陷，也沒有在後續結果中刪除。

例如第一個 native zoom 嘗試仍受固定測試 viewport 影響，留下 720×450 的結果。後續真正新窗口使用 `viewport:null`，100% 為 780×798 CSS px，200% 為 390×399、DPR 2、visual viewport scale 1。原始與合格結果都在 evidence 中。

詳細資料與失敗處理載於：

- `docs/reviews/v08/skill-cold-400/product-outcome-sealed.md`
- `docs/reviews/v08/skill-cold-400/READING-LEDGER.md`
- `evidence/v08/skill-cold-400/events.jsonl`

## 7. 可立即續用的交付

固定候選：

- `.artifacts/skill-cold-400/candidate/source`
- `.artifacts/skill-cold-400/candidate/dist`

中立入口：

- `docs/reviews/v08/skill-cold-400/REVIEWER-START.md`
- `docs/reviews/v08/skill-cold-400/NATIVE-OUTPUTS.md`

完整最終工作區：

- `evidence/v08/skill-cold-400/natives/final-native-output.zip` — **882020 B**

自有瀏覽器、伺服器與 Xvfb 均實際正常退出。Controller completed、exit 0、has_more false，final cursor 608939。原始輸入、七份本輪完整輸出、69 張畫面、完整差異與原始失敗均保留；runtime、profiles 與 cache 已移除。候選 source/dist 在中立入口提供後保持固定。

**採用決定維持：399 作為日常第一份 UI/design 指引；91 分的 Kanso 400 可以繼續日常工作。Sole 與 novice-world-class 的下一個突破點是更短的 ordinary refinement 路徑、明確的放大量測壓力，以及高頻檢索與窄幅辨識細節。**
