# Productive UI

**讓 coding agent 成為能自主改進產品的設計工程師。**

直接描述使用者想完成的事。Productive UI 選擇視覺方向、實作完整介面、親自操作，並在交付前找出最值得改善的地方。

適用於 Codex、Claude Code、Cursor 與其他支援 Skills 的 agent。

[操作十六個實際作品](https://susuky.github.io/productive-ui/work/) · [English](README.md) · [安裝](https://susuky.github.io/productive-ui/install/) · [前後對比](https://susuky.github.io/productive-ui/cases/)

[![使用 Productive UI 製作與持續改進的實際介面](docs/work/preview.jpg)](https://susuky.github.io/productive-ui/work/)

## 安裝

使用 Node.js **22.20 以上版本**與 [Skills CLI](https://github.com/vercel-labs/skills)：

~~~bash
npx skills add "susuky/productive-ui#skill" --skill productive-ui
~~~

安裝分支包含正式 Skill 與授權；實際作品及完整審查紀錄保存在此 repo。

接著用自己的話交代需求：

> 用 $productive-ui 做一個咖啡品飲日記。我想記住豆子、風味與沖煮配方，找到值得再喝一次的組合，手機上也要好用。設計妳決定。

> 用 $productive-ui 讓這個每天使用的工具更好看、更順手。保留我原本的資料與操作。

> 這個產品已經不錯了。用 $productive-ui 自己找下一個值得做的改善，實作完成，並確認原有作品可以繼續使用。

## 從普通需求到實際可用的產品

| 產品 | 可以實際操作什麼 | 查看改進過程 |
|---|---|---|
| [留白 Frame Studio](https://susuky.github.io/productive-ui/studies/frame-studio/) | 放入自己的作品、選裱框材料、比較價格，保存完整報價。 | [原始需求與首次交付](docs/reviews/v08/novice-builder-201/README.md) · [後續改進](docs/reviews/v08/interface-refinement-319/README.md) |
| [慢日 MANRI](https://susuky.github.io/productive-ui/studies/plain-brief-photography/) | 帶著原始參考圖準備詢問，並在攝影師工作區安排後續聯絡。 | [原始需求與兩個視覺方向](docs/reviews/v08/brand-first-40/README.md) · [最新改動](docs/reviews/v08/interface-refinement-319/README.md) |
| [頁邊書店](https://susuky.github.io/productive-ui/studies/plain-brief-bookshop/refinement-18/) | 找一本書、預約到店取書，再接著完成第二筆預約。 | [取書日期、完整資料與手機前後對比](docs/reviews/v08/bookshop-date-233/HANDOFF.md) |
| [Stillwork](https://susuky.github.io/productive-ui/demo/?scene=inbox&mode=after) | 在對話與完整文件間接續工作，保存或移轉整個工作區。 | [最新操作改善](docs/reviews/v08/interface-refinement-319/README.md) |
| [Morrow Press](https://susuky.github.io/productive-ui/studies/morrow-press/) | 使用自己的原稿，選印刷細節，在手機上準備完整生產報價。 | [最新前後對比](docs/reviews/v08/interface-refinement-319/README.md) |
| [借物所](https://susuky.github.io/productive-ui/studies/borrowed-workshop/candidate-v2/) | 借還社區工具、直接更正借用人與預約，接續草稿並完整還原。 | [普通需求與封存評估](docs/reviews/v08/sole-skill-cold-240/PRODUCT-SCORE.md) · [原生前後對比](https://susuky.github.io/productive-ui/reviews/v08/ordinary-refinement-276/comparison.html) |
| [Cue Desk](https://susuky.github.io/productive-ui/apps/cue-desk/) | 安排完整場次、演出時間、工作與交班，保留修正、草稿和歷史。 | [原生前後對照](docs/reviews/v08/cue-shoe-refinement-310/gallery-cue/index.html) |
| [履修所](https://susuky.github.io/productive-ui/apps/shoe-bench/) | 帶原始照片接件、記錄追加收款、完成修鞋與取件，保留完整單據。 | [原生前後對照](docs/reviews/v08/cue-shoe-refinement-310/gallery-shoe/index.html) |
| [銀鹽 Silver Room](https://susuky.github.io/productive-ui/cases/?case=silver-room&mode=after) | 在手機與筆電接續完整沖掃訂單，保存原始掃描、收款並交付客戶檔案。 | [啟動共享工作區](docs/reviews/v08/novice-evolution-329/README.md) · [同內容前後對比](https://susuky.github.io/productive-ui/cases/?case=silver-room&mode=compare) |

## 最新實際結果

[Skill 352](docs/reviews/v08/skill-evolution-352/README.md) 是完整 **60 檔的設計工程套件**，已實際操作保留編輯狀態的可攜擷取、可中斷動態、完整可編輯品牌材料，以及各平台的實作入口。

| 精確產品版本與獨立審查 | 分數 | 日常使用 | 第一眼 wow | 非設計者世界級 |
|---|---:|---|---|---|
| [Training Atlas 349 · review 354](docs/reviews/v08/atlas-cold-354/phase1-product-review.md) | **96/100** | Yes | Yes | Yes |
| [Kanso 344 · review 353](docs/reviews/v08/kanso-cold-353/PHASE1-REPORT-SEALED.md) | **93/100** | Yes | No | No |
| [銀鹽工作室 340 · review 345](docs/reviews/v08/novice-product-cold-345/review.md) | **94/100** | Yes | No | No |

兩位 reviewer 各自以完整 352 套件操作普通產品任務。[Review 353](docs/reviews/v08/kanso-cold-353/phase2/PHASE2-REPORT-SEALED.md) 為 **90/100**，[review 354](docs/reviews/v08/atlas-cold-354/phase2-skill-adoption-review.md) 為 **91/100**。兩位都選擇作為主要 UI Skill，並認可自主設計工程能力；卸載全部替代方案皆為 No，非設計者世界級則分別為 No 與 Yes。原始判準、初見、來源比較與實際失敗全部保留。

### 操作完整的新版本

- [Training Atlas 349](docs/reviews/v08/actual-refinement-349/README.md)：運動風格字體、可操作的訓練工作區與完整原始紀錄。後續獨立 354 審查經過真實新工作、冷啟離線、兩次空白還原，保留 183 records、3 個原始媒體與 3 份草稿。
- [Kanso 344](docs/reviews/v08/actual-refinement-344/IMPLEMENTATION.md)：原生匯出保留可見的待同步工作、穩定歷史與完整附件；353 的最終完整工作包含 20 篇筆記、59 個版本與 14 份附件。
- [Kanso 356](docs/reviews/v08/actual-refinement-356/FINAL-REPORT.md)：完整 Folio 寫作工作區、明確的檔案插入入口與連續版本／差異閱讀，最終保留 22 篇筆記、69 個版本、16 份附件及原草稿；新的獨立 reviewer 正在操作這個精確候選。
- [銀鹽工作室 351](docs/reviews/v08/novice-refinement-351/README.md)：更完整的沖掃工作區、依序處理外來更新、可續接的同步確認與建立時獨立保存的新歷史快照。實作最後包含 15 張工作單、4 份草稿、104 筆歷史、33 份原檔，最終來源完成兩次空白還原與整個 browser/server 關閉後的離線冷啟，完整值均相等。
- [Cue Desk 與履修所 346](docs/reviews/v08/cue-shoe-refinement-346/README.md)：完整維護產品、兩個實際視覺方向、原始工作與客戶交付；公開靜態產品採用實測的程式、樣式與畫面內容，並保留既有搜尋與結構化資料標記。

[完整可攜材料](docs/reviews/v08/release-checks/verified-candidates-362/README.md) 包含可執行來源、原始輸入與完整輸出。新候選保留各自證據，上表分數對應實際接受獨立審查的精確版本。

<details>
<summary>較早的原生改進與完整原始證據</summary>


[Skill 342](docs/reviews/v08/skill-evolution-342/README.md) 加入 **Apple 指引完整離線查閱、品牌素材搜尋、可編輯出版圖表，以及聚焦的批評與精修流程**。5 篇 Apple 完整文章已實際在線上與離線讀取，內容相同，離線沒有發出網路請求。實際圖表保留完整原生模型，修改後產出 SVG／PNG／PDF，最終檢查為零問題。安裝包共 60 檔，包含工具與相關指引；各專案依需要取得來源材料。

| 實際產品 | 最新操作結果 | 完整來源與證據 |
|---|---|---|
| Training Atlas 338 | 320 px 放大文字下，導覽從 225 降至 69 px；開啟及儲存未變更內容保持原歷史。所有原始紀錄與媒體經過真正新工作、全關閉冷離線與兩次空白還原後保留。 | [報告](docs/reviews/v08/actual-refinement-338/REPORT.md) |
| 底片店 340 | 同畫面的 Undo／Redo、獨立裝置未完成工作、收款交付，以及客戶作品頁。390 px 手機的第一張作品從 556 提前至 286 px；完整原生輸出保留 10 筆訂單、4 筆草稿、20 份原檔。 | [報告](docs/reviews/v08/novice-refinement-340/report.md) |
| Kanso 339 | 獨立審查 **84／100**：本機內容待同步時匯出，漏掉畫面已有的一段文字。原 profile 保留原文，完成同步後的對照匯出包含該段。 | [封存審查](docs/reviews/v08/kanso-cold-339/REVIEW.md)・[完整重現輸入](docs/reviews/v08/kanso-cold-339/PUBLIC-MATERIALS.md) |

新的獨立 reviewer 正在操作 Atlas 338 與底片店 340。Kanso 344 是第一個使用凍結版 342 Skill 的產品修復，實作與後續獨立審查正在進行；先前封存分數保留在各自實際受評版本。



[Skill330](docs/reviews/v08/skill-evolution-330/README.md) 明確要求先決定跨裝置的共享入口，並保留雙方未完成工作。全新agent的[底片店執行329](docs/reviews/v08/novice-evolution-329/report.md)完成雙獨立客戶端、完整客戶交付及兩次空白還原，保留1,051個原生值與10份原始檔。[獨立產品審查336](docs/reviews/v08/novice-product-cold-336/phase1-sealed-score.json)封存84/100，日常採用Yes、第一眼wow與世界級皆No。root貢獻與原始失敗均保留歸屬。

[六產品319](docs/reviews/v08/interface-refinement-319/README.md) 保留104張原始畫面、47份完成下載的原生檔案，以及完整前後來源。320px首用與200%文字重排、Stillwork完整多段文字、既有使用者收到新版程式均已實際修正；六項產品關閉整個Chrome及伺服器後離線冷啟，原生匯出與關閉前的完整業務資料零差異。

[Atlas314](docs/reviews/v08/actual-refinement-314/HANDOFF.md) 將進行中的訓練拉成明確主區，並保持即時儲存時的控制項可見。[Kanso323](docs/reviews/v08/actual-refinement-323/before-after-gallery.html) 保留完整筆記身份，游標與既有工具列在真Chrome200%下也能操作。兩者皆完整保留原工作，完成全新完整工作後，再經兩次真正空白還原核對。

[獨立Cue／Shoe316](docs/reviews/v08/cue-shoe-cold-316/REPORT.md) 對精確310候選封存88／89分，兩者日常採用皆Yes、世界級皆No；首見美感為20／25、21／25，門檻為22.5／25。

[獨立審查315](docs/reviews/v08/ordinary-cold-315/REPORT.md) 對精確來源309封存 Stillwork85、Borrowed90、Morrow94、MANRI90、Frame96、Bookshop97。Frame與Bookshop通過該評審事前設定的世界級門檻。[Atlas／Kanso313](docs/reviews/v08/actual-cold-313/REVIEW-COMPLETE.md) 對來源312／308封存7.91／8.32分，日常採用No／Yes、世界級皆No。後續修正沿用原始失敗證據，不改寫這些評分。

[安裝包321](docs/reviews/v08/skill-evolution-321/README.md) 將實際文字輸入、可用寬度、動畫完成畫面與新版快取驗證寫回既有工程參考，完整59個安裝檔案保持一致。另有獨立repo [AI Discoverability](https://github.com/susuky/ai-discoverability)，提供傳統SEO與AI可發現性的實際HTTP檢查；[同一批200頁案例](https://github.com/susuky/ai-discoverability/tree/main/examples/productive-ui/publication-304) 保留原始發現、索引意圖分類修正與24項通過的測試。

[六個工作產品276／277](https://susuky.github.io/productive-ui/reviews/v08/ordinary-refinement-277/) 新增 **29組原生對照**：[Stillwork與借物所276](https://susuky.github.io/productive-ui/reviews/v08/ordinary-refinement-276/comparison.html) 支援直接編輯排版文件、直接讀到當次完整借用備註；[其餘四產品277](https://susuky.github.io/productive-ui/reviews/v08/ordinary-refinement-277/) 保留放大後的完整案件身份、一次Tab即可儲存追蹤、完整原檔名，以及直接修改預留資料。完整工作、原圖、冷啟動／離線、原生移轉與真正下一筆保存均保留證據。

[可讀材料283](https://susuky.github.io/productive-ui/reviews/v08/skill-refinement-283/) 新增 **六組對照**，使用獨立評審原始完整長文字。320px兩個正文欄由69／78px擴到255px，沒有刪減文字；直接開啟預覽檔案也能原生選取與編輯。

[來源檢查與出版272](https://susuky.github.io/productive-ui/reviews/v08/capability-refinement-272/)：四組原生對照，實際執行持續維護的Impeccable來源檢查、hook協定，以及Diagram Design MCP檢查／繪製／匯出。完整維修備註保留；修復原生溢出後，圖中十二個標籤皆完整容納。Skill只在任務需要時載入這兩條路徑。

[真正收到新版介面](https://susuky.github.io/productive-ui/reviews/v08/release-checks/integration-275/cache-upgrade/)：三個既有瀏覽器更新失敗與修正。頁邊、慢日與Morrow的新Service Worker曾把HTTP快取中的舊程式放進新快取；修正後會取得當前程式，完整工作也通過更新與離線返回。

<details>
<summary>較早原生改進與原始證據</summary>

[Atlas 與 Kanso262](https://susuky.github.io/productive-ui/reviews/v08/actual-refinement-262/) 新增 **18 組原生對照**：桌面並排訓練、直接找到原始附件、可區分的同名長標題搜尋結果，以及完整匯入數量。Atlas 的 91 筆紀錄與三份原檔、Kanso 的 12 篇筆記與十份原檔，加上未完成輸入及其附件，均完成原生移轉與後續編輯。

[五產品267對照](https://susuky.github.io/productive-ui/reviews/v08/ordinary-polish-267/comparison.html) 新增 **20 組原生對照**。頁邊第一排書架提前 58px，每本書各自保留未完成編輯；Stillwork、慢日、Frame 與借物所精修既有工作畫面。完整長文與原圖均保留。這 38 組有各自的來源，原有 503 組目錄也繼續保留。

[246原生前後對比](https://susuky.github.io/productive-ui/reviews/v08/ordinary-refinement-246/)：五個作品的 18 組桌面與手機畫面，含文件大綱、書籍詳情、攝影詢問與製作工作區；refinement246 的 37 組實測已完成，前輪封存評分仍標示其確切受評版本。

[完整作品集](https://susuky.github.io/productive-ui/work/)另有影展、志工排班、專案發布工具、圖片編輯器與日用產品改造。

[生成預覽的8組原生比較](https://susuky.github.io/productive-ui/reviews/v08/material-refinement-249/)：使用原有三筆完整資料，在320px首屏由一筆提升為三筆，並可實際選取與編輯。

最新整合讓 MANRI 的家庭照片保留臉部、下一位客戶從乾淨草稿開始；Stillwork 的原圖關閉控制與 Morrow 的數量比較更清楚好用。[五組254原生比較](https://susuky.github.io/productive-ui/reviews/v08/ordinary-polish-254/)。借物所256保留取消預約前後的完整內容與更正姓名，69項業務資料比對通過，[另附三組原生比較](https://susuky.github.io/productive-ui/reviews/v08/borrowed-refinement-256/)。Atlas257 的獨立副本移除重複入口，釋出56px垂直空間；91筆紀錄與3個原始附件跨冷啟動、離線、還原及下一次編輯保留。[完整來源與實際操作](docs/reviews/v08/actual-refinement-257/HANDOFF.md)。

[報名台259](https://susuky.github.io/productive-ui/reviews/v08/skill-refinement-259/)：六組工作清單與編輯對比。[Morrow265](https://susuky.github.io/productive-ui/reviews/v08/ordinary-refinement-265/)：六組原稿與手機標題對比。[工作台268](https://susuky.github.io/productive-ui/reviews/v08/skill-refinement-268/)：九組日常更正、完成紀錄與返回工作對比。

</details>

[目前六產品完整比較284](https://susuky.github.io/productive-ui/reviews/v08/ordinary-refinement-284/) 保留206張原始畫面，實作詢問後直接追蹤、儲存後正確接續報價、完整客戶報價及大字體工作區。[Cue295](https://susuky.github.io/productive-ui/reviews/v08/cue-refinement-295/) 在390px手機將第一個未完成任務由y1297.22移到y304.75，完整內容均保留。

</details>

## 從實際使用中自主改進

Agent 承擔視覺選擇與完整使用流程：

1. **從真正的工作出發。** 確認使用者、下一個有用的動作、完成結果，以及必須保留的作品。
2. **渲染不同方向。** 使用相同真實內容比較構圖、字體與素材。
3. **完成整條流程。** 接上實際控制項、資料、保存、恢復與下一次回來的狀態。
4. **親自使用成品。** 操作桌面、手機、長內容、放大文字與被中斷的工作。
5. **改善最費力的時刻。** 找出反覆設定、遺失上下文或多餘步驟，完成最有價值的改動，再重播相鄰操作。

Productive UI 的獨立 Atlas248 副本將390 ×667手機的第一個重量欄位從 y348.77 提前到 y292.95，完成操作回到既有命令列；Kanso255 的首段正文從 y232.72 提前到 y179.39。兩者使用完整原生資料進行前後比較。[Atlas 候選與原始結果](docs/reviews/v08/actual-refinement-248/HANDOFF.md) · [Kanso 獨立整合與完整重播](docs/reviews/v08/actual-integration-255/README.md) · [503組原生前後對比](https://susuky.github.io/productive-ui/cases/)。

Skill 依需求載入視覺方向、字體、色彩、版面、互動、動態、可及性、設計系統、平台、圖表、圖解、前端工程與持續改進章節。[閱讀正式 Skill](skills/productive-ui/SKILL.md)。

## 獨立審查

全新290操作六個284完整工作區，原生匯入、日常工作、關閉瀏覽器與後端、離線重開、全新環境還原及真正新增工作均完成，六個產品都獲得日常採用 Yes。尚待改善的是大字體垂直效率、次要控制，以及交給客人的文件呈現。下表保留確切受評來源與各評審的原評分尺度。

| 確切受評版本 | 分數 | 願意日用 | 世界級判定 |
|---|---:|---|---|
| Training Atlas278 · cold287 | 76/100 | Conditional | No |
| Kanso278 · cold287 | 83/100 | Conditional | No |
| Stillwork284 · cold290 | 8.7/10 | Yes | No |
| 借物所284 · cold290 | 8.6/10 | Yes | No |
| Morrow284 · cold290 | 9.0/10 | Yes | No |
| MANRI284 · cold290 | 8.6/10 | Yes | No |
| Frame284 · cold290 | 8.9/10 | Yes | No |
| 頁邊284 · cold290 | 8.6/10 | Yes | No |
| 履修所288 · cold291 | 88.9/100 | Yes | No |
| Cue286 B · cold289 | 8.36/10 | Yes | No |

[Six products290](docs/reviews/v08/ordinary-cold-290/VERDICT-SEALED.md) · [Atlas/Kanso287](docs/reviews/v08/actual-cold-287/VERDICT.md) · [Shoe291](docs/reviews/v08/shoe-cold-291/VERDICT-SEALED.md) · [Cue A/B289](docs/reviews/v08/cue-cold-289/INDEPENDENT-REVIEW.md)。

精簡後的 Skill285 獲全新286評為 **8.84／10**：主要採用、只裝此 Skill、自主改善皆為 Yes；無設計背景做出世界級產品的判定為 No。[封存的 Skill 判定](docs/reviews/v08/novice-cold-286/SKILL-VERDICT.md) · [九個官方來源的比較](docs/reviews/v08/novice-cold-286/OFFICIAL-ADOPTION-COMPARISON.md)。

Atlas／Kanso287 保留最後原生匯出時的瀏覽器失敗。[來源未改的293重播](docs/reviews/v08/export-diagnosis-293/RESULTS.md) 改以外部啟動的已安裝 Chrome，兩次完整重開共完成四個原生下載。完整工作內容保留，原評分維持封存。

<details>
<summary>較早264／279的判定與原始受評版本</summary>

全新279先封存標準，再操作276／277的完整資料。Stillwork、借物所與頁邊通過該評審的世界級門檻；Frame在儲存中按報價會無聲失效，依事前規則封頂5.9／10。慢日的新增詢問需繞經移轉選單，日常採用為No。下表保留各份報告的原評分尺度。

| 確切受評版本 | 分數 | 願意日用 | 世界級判定 |
|---|---:|---|---|
| Training Atlas262 · cold264 | 89/100 | Yes | No |
| Kanso262 · cold264 | 95/100 | Yes | Yes |
| Stillwork276 · cold279 | 9.2/10 | Yes | Yes |
| 頁邊277 · cold279 | 9.3/10 | Yes | Yes |
| MANRI277 · cold279 | 8.9/10 | No | No |
| Frame277 · cold279 | 5.9/10 | No | No |
| 借物所276 · cold279 | 9.2/10 | Yes | Yes |
| Morrow277 · cold279 | 9.1/10 | Yes · internal production | No |

[六產品279原始判定](docs/reviews/v08/ordinary-cold-279/VERDICT.md) · [事前標準](docs/reviews/v08/ordinary-cold-279/RUBRIC.md) · [Atlas／Kanso264](docs/reviews/v08/actual-cold-264/PRODUCT-VERDICT.md)。

六個產品的完整關閉、離線先開啟、全新環境匯入與真正新增工作都完成，原有紀錄、草稿、原圖與歷史均保留。Morrow尚缺面向客人的報價輸出；初期操作失敗及稍後成功結果均保留在同一份判定。

</details>

<details>
<summary>較早264／271判斷及其確切受評版本</summary>

全新264與271評審先封存各自標準，再操作八個明確產品版本。八個均獲得日常採用，四個通過各自的世界級門檻；完整分數與扣分都公開保留，後續修改另行接受評審。

| 確切受評版本 | 分數 | 願意日用 | 世界級判定 |
|---|---:|---|---|
| Training Atlas262 · cold264 | 89/100 | Yes | No |
| Kanso262 · cold264 | 95/100 | Yes | Yes |
| Stillwork267 · cold271 | 90/100 | Yes | No |
| 頁邊267 · cold271 | 95/100 | Yes | Yes |
| MANRI267 · cold271 | 93/100 | Yes | Yes |
| Frame267 · cold271 | 96/100 | Yes | Yes |
| 借物所267 · cold271 | 91/100 | Yes | No |
| Morrow265 · cold271 | 94/100 | Yes | No |

[Atlas／Kanso264完整判定](docs/reviews/v08/actual-cold-264/PRODUCT-VERDICT.md) · [六產品271完整判定](docs/reviews/v08/ordinary-cold-271/PRODUCT-VERDICT.md)。

Atlas264指出修改中的計畫組數被記為完成，以及未送出的61kg輸入在全新移轉後回到60kg。271指出Stillwork的Markdown模式切換成本、慢日從備註到儲存需要19次向前Tab、借物所當次備註藏在歷史，以及Morrow在200%文字時隱藏案件標題。完整原始資料、媒體與初期操作／下載失敗均保留在報告中。

</details>


另一位全新建置者只用凍結Skill272完成修鞋工作台，自評89/100。額外評審先在未讀Skill及前人發現的情況下，操作同一個未修改產品：88/100、日用Yes、世界級No；再讀九個官方來源，判定凍結Skill275為86/100、主要採用Yes、唯一採用No。普通編輯／撤回與客人承諾的問題均保留；283修復其另行觀察到的材料閱讀寬度與直接開檔失敗。[新手270](docs/reviews/v08/novice-cold-270/product-verdict.md) · [獨立產品274](docs/reviews/v08/novice-cold-274/product-verdict.md) · [Skill275與九個官方來源](docs/reviews/v08/novice-cold-274/skill-adoption-review.md)。279對獨立276／277的封存結果已列在上表。

<details>
<summary>較早258／260判斷及其確切受評版本</summary>

較早258／260審查操作八個明確版本，使用完整原生資料、原始附件、關閉重開、離線與全新還原。八個產品均通過日常使用；六個通過各自評審預先訂定的世界級標準。

| 確切受評版本 | 分數 | 願意日用 | 世界級判定 |
|---|---:|---|---|
| Training Atlas257 · cold258 | 93/100 | Yes | No |
| Kanso255 · cold258 | 95.5/100 | Yes | Yes |
| Stillwork254 · cold260 | 96/100 | Yes | Yes |
| 頁邊246 · cold260 | 97/100 | Yes | Yes |
| MANRI254 · cold260 | 97/100 | Yes | Yes |
| Morrow254 · cold260 | 95/100 | Yes | No |
| Frame246 · cold260 | 97/100 | Yes | Yes |
| 借物所256 · cold260 | 96/100 | Yes | Yes |

</details>

**頁邊267後續發現：** 舊246版本在儲存另一本書時會清掉未完成的新書草稿。267改為每本書各自保留草稿；原始草稿、兩份同時未完成的編輯、全新環境還原、後續儲存與各自取消，均通過原生操作。cold260原分數繼續附在當時的來源版本。[原始失敗、修正及完整證據](docs/reviews/v08/ordinary-polish-267/HANDOFF.md)。全新264／271已針對明確262／267／265輸入封存上表分數。


[六產品 cold260](docs/reviews/v08/ordinary-cold-260/product-review.md) · [Atlas 與 Kanso cold258](docs/reviews/v08/actual-cold-258/REVIEW.md)

Atlas 的具體扣分是附件入口與桌面動作配置。Morrow 的扣分指出固定色彩原稿被錯誤描述成所選油墨；[後續265](https://susuky.github.io/productive-ui/reviews/v08/ordinary-refinement-265/)修正描述與手機標題換行，保留六組原生對比。原始分數仍屬於受評版本。

另一位新手從普通需求、使用凍結 Skill259，完成寵物工作台並封存85.7/100，主要採用 Yes、全面唯一採用 No。額外評審獨立操作相同凍結產品，封存95/100、日用 Yes、世界級 No。兩者使用不同的事前標準；實際接回時間與手機導覽是具體剩餘問題。[新手實作261](docs/reviews/v08/skill-cold-261/REPORT.md) · [獨立產品審查266](docs/reviews/v08/novice-adoption-cold-266/app-review.md)。


Cold266 採用 Productive UI 作為一般產品工作的主要方法，保留 Impeccable 的來源檢查與主機 hook，以及 Diagram Design 的品牌出版、檢查與匯出流程；也確認現有 Modern Web Guidance 可透過獨立 CLI 使用。[完整採用判斷與官方來源](docs/reviews/v08/novice-adoption-cold-266/adoption-review.md)。

[工作流程修整268](https://susuky.github.io/productive-ui/reviews/v08/skill-refinement-268/)依這些結果改進：沿用原本十二欄的接待表單，日常更正只呈現一個欄位；完成紀錄直接顯示實際接回；完整關閉重開保留原紀錄、搜尋與520px閱讀位置。保留九組原生對比、完整資料轉移及四組200%文字操作。出貨 Skill 現在先構圖與完成日常工作切片，再延伸接待與總覽；新版本驗收另行執行，保留261／266原評分。

<details>
<summary>封存250／252判斷與後續判讀修正</summary>

全新 context 的 reviewer 先操作產品並封存判斷，再閱讀 Skill 與官方替代方案。每份結果都標明確切受評版本、完整原始作品、觀察到的問題與後續修正。

| 確切受評版本 | 分數 | 願意日用 | 世界級判定 |
|---|---:|---|---|
| Training Atlas248 · cold252 | 81/100 | No | No |
| Kanso248 · cold252 | 93/100 | Yes | Yes |
| Stillwork246 · cold250 | 89/100 | Yes | No |
| 頁邊246 · cold250 | 94/100 | Yes | No |
| MANRI246 · cold250 | 88/100 | Yes | No |
| Morrow246 · cold250 | 94/100 | Yes | No |
| Frame246 · cold250 | 95/100 | Yes | No |
| 借物所243 · cold250 | 84/100 | No | No |

[六產品 cold250](docs/reviews/v08/ordinary-cold-250/product-verdict-sealed.md) · [Atlas 與 Kanso cold252](docs/reviews/v08/actual-cold-252/VERDICT.md)

Cold252 原先將兩次中途重整的觀察歸因於完成儲存。後續257的九次基準重播均保留備註，其中兩次在視窗關閉後立即重整；原觀察中的背景狀態可與仍顯示 Saving 的備註視窗同時存在。原始分數保留在封存報告。[儲存時序與判讀修正](docs/reviews/v08/actual-refinement-257/SAVE-REVIEW-QUALIFICATION.md)。Kanso248 完成原文、草稿、原始附件、離線與全新還原後的下一次編輯。Cold250 在借物所243 發現已歸還借用資料遺失；後續253修正另附原生重播，保留原評分。

Cold250 從普通課程報名 brief，只使用這個設計 Skill，完成兩種構圖、可用報名台與自主改進。成品93/100、日常使用通過；視覺25/30低於事前世界級門檻27/30。評審採用為主要 Skill；全面唯一採用與新手世界級判定未通過。[完整 Skill 採用判斷與九套官方比較](docs/reviews/v08/ordinary-cold-250/phase2-skill-verdict-sealed.md)。

</details>

<details>
<summary>較早 cold242／244 與採用判斷</summary>

| 確切受評版本 | 分數 | 願意日用 | 世界級判定 |
|---|---:|---|---|
| Stillwork238 · cold242 | 89.25/100 | Yes | No |
| 頁邊233 · cold242 | 89.25/100 | Yes | No |
| MANRI238 · cold242 | 93/100 | Yes | Yes |
| Morrow238 · cold242 | 94/100 | Yes | Yes |
| Frame238 · cold242 | 97.25/100 | Yes | Yes |
| Training Atlas241 · cold244 | 8.4/10 | Yes | No |
| Kanso239 · cold244 | 8.5/10 | 有條件：長文閱讀位置 | No |

[五產品 cold242](docs/reviews/v08/ordinary-cold-242/product-review-sealed.md) · [Atlas 與 Kanso cold244](docs/reviews/v08/actual-cold-244/03-sealed-final-review.md) · [每份歷史判決](docs/reviews/v08/README.md)。

Cold242 親自操作五個產品，並製作及改進取書工作台後，願意把 Productive UI 作為唯一日常 UIUX Skill；其獨立 [Skill 評估](docs/reviews/v08/ordinary-cold-242/skill-review-sealed.md) 為 85.75/100。從普通需求實作借物工具的 [cold240](docs/reviews/v08/sole-skill-cold-240/ADOPTION.md) 願意採用為主要 Skill，並保留四個專項套件。兩份報告都保留實際執行、官方來源比較與各自的採用理由。較早的 [cold211 唯一 Skill 判決](docs/reviews/v08/ordinary-cold-211/phase2-report.md) 仍對應其當時受評版本。

</details>

[完整審查紀錄](docs/reviews/v08/README.md) · [比較方法](https://susuky.github.io/productive-ui/compare/) · [原始 benchmark](https://susuky.github.io/productive-ui/arena/) · [前後對比目錄](https://susuky.github.io/productive-ui/cases/)。

## 接續既有來源

同一套流程支援[直接選取正在運作的介面](docs/studies/live-selection/README.md)、[原生圖解編輯](docs/studies/source-import/README.md)、[實際渲染的可及性檢查](skills/productive-ui/references/measure.md)、[Apple 平台指引](docs/reviews/v08/apple-guidance-29/report.md)與[真實攝影素材](docs/reviews/v08/skill-evolution-125/README.md)。

[Oil UI 參考研究](docs/reviews/v08/release-checks/integration-80/reference-study.md)保留實際操作的範例，以及用在作品中的視覺與互動觀察。

## 搜尋與 AI 可見性

公開網站包含可直接讀取的初始 HTML、安裝方式、原始證據、canonical 與社群 metadata、結構化資料及 sitemap。[公開驗證與搜尋觀察](docs/discoverability/README.md)。

這項工作也產出獨立的 [AI Discoverability](https://github.com/susuky/ai-discoverability) Skill，處理傳統 SEO、GEO 與 LLMO。已保存的 Google `productive-ui` 搜尋結果尚未達到第一名目標。

## 參與改進

提供具體任務、目前的產品或最小可重現案例，以及實際觀察到的改善。前後比較使用一致條件，保留原始結果。

[MIT](LICENSE) · Created by [susuky](https://github.com/susuky)
