# Productive UI

**讓 coding agent 成為能自主改進產品的設計工程師。**

直接描述使用者想完成的事。Productive UI 選擇視覺方向、實作完整介面、親自操作，並在交付前找出最值得改善的地方。

適用於 Codex、Claude Code、Cursor 與其他支援 Skills 的 agent。

[操作十六個實際作品](https://susuky.github.io/productive-ui/work/) · [目前可重播](#目前可重播的產品) · [English](README.md) · [安裝](https://susuky.github.io/productive-ui/install/) · [前後對比](https://susuky.github.io/productive-ui/cases/)

## 安裝

使用 Node.js **22.20 以上版本**與 [Skills CLI](https://github.com/vercel-labs/skills)：

~~~bash
npx skills add "susuky/productive-ui#skill" --skill productive-ui
~~~

[![Training Atlas — active Today; source atlas-layer-500](docs/cases/products/training-atlas/v08/iteration-500/after-initial-today-1440.png)](https://susuky.github.io/productive-ui/cases/training-atlas/)

安裝分支包含正式 Skill 與授權；實際作品、原始審查與[發布驗證](docs/reviews/v08/release-checks/current-refinements-456/README.md)保存在此 repo。

接著用自己的話交代需求：

> 用 $productive-ui 做一個咖啡品飲日記。我想記住豆子、風味與沖煮配方，找到值得再喝一次的組合，手機上也要好用。設計妳決定。

> 用 $productive-ui 讓這個每天使用的工具更好看、更順手。保留我原本的資料與操作。

> 這個產品已經不錯了。用 $productive-ui 自己找下一個值得做的改善，實作完成，並確認原有作品可以繼續使用。

## 從視覺方向到每天使用

Productive UI 把設計工程師在整個產品裡要做的決定接起來：

| 階段 | Agent 實際做什麼 |
| --- | --- |
| 第一眼 | 做出不同構圖，決定字體、色彩、影像與空間層級，再比較真正渲染的畫面。 |
| 日常任務 | 實作完整流程，把主要工作放在眼前，用真實內容操作編輯、復原、歷史、交付與原始附件。 |
| 下一次改進 | 親自使用產品，找出影響最大的摩擦，修正後在桌面與手機重做同一個任務。 |

<!-- selected-source-496 -->
目前 [Skill 496 完整套件](docs/reviews/v08/skill-replay-496/REPORT.md)為 **68 檔、799,148 B**。[獨立來源審查 498](docs/reviews/v08/final-skill-cold-498/REVIEW.md)選擇安裝、主力、唯一常駐入口及移除九套重疊指令，保留官方引擎、服務與授權素材。審查完整閱讀 44／68 檔，包含全部 35 份 reference 與八份實作；[精確閱讀範圍](evidence/v08/final-skill-cold-498/READ-SCOPE.json)及[最初 sole／remove-nine 的 No](docs/reviews/v08/final-skill-cold-498/FIRST-RESPONSE.md)完整保留。相較 494 只改一份 capture helper，其餘 67 檔完全相同。[實際離線回放](evidence/v08/skill-replay-496/ACTUAL-REPLAY.json)保留 390 × 568 viewport 與來源捲動位置，幾何差異由 11 降至 0，在原有 0.001 CSS px 判準下驗證 offline 為 true；[較早的 491 判斷](docs/reviews/v08/skill-cold-491/REVIEW.md)仍屬於 frozen 489。

實際工作保留各自來源：[469 的工作流程學習](docs/reviews/v08/learning-cold-469/RESULT.md)屬於 468；[477 的專業任務](docs/reviews/v08/specialties-cold-477/AUTHORING-REPORT.md)屬於 476；[完整官方 launcher 與 4.13.1 引擎操作](docs/reviews/v08/skill-toolkit-481/REPORT.md)屬於 481；[backdrop 與動態觀察](docs/reviews/v08/skill-observations-486/REPORT.md)屬於 486；[當前官方 Stitch 欄位修正](docs/reviews/v08/skill-stitch-contract-489/REPORT.md)屬於 489。兩份 486 來源判斷都保留：[482 選擇唯一常駐入口](docs/reviews/v08/kanso-cold-482/SKILL.md)，[483 因欄位名稱問題保留 Stitch 入口](docs/reviews/v08/atlas-cold-483/SKILL.md)。

較早的 [Skill 453 公開完整套件](docs/reviews/v08/skill-refinement-453/PUBLIC-PACKAGE.md) 為 **60 檔、743,908 B**。Agent 依實際任務決定構圖、互動與原生工作流程；[執行紀錄](docs/reviews/v08/skill-refinement-453/RESULT.md)包含設計素材生成、持續維護的即時調整工具、完整下載、動態圖解操作與使用真實照片的製作案例。

## 從普通需求到實際可用的產品

| 產品 | 直接操作 | 查看設計過程 |
| --- | --- | --- |
| [留白 Frame Studio](https://susuky.github.io/productive-ui/studies/frame-studio/) | 放入作品、選擇材料，做出完整裱框報價。 | [普通需求](docs/reviews/v08/novice-builder-201/README.md) · [後續改進](docs/reviews/v08/interface-refinement-319/README.md) |
| [慢日 MANRI](https://susuky.github.io/productive-ui/studies/plain-brief-photography/) | 送出原始參考影像，接續攝影詢問與跟進。 | [兩個視覺方向](docs/reviews/v08/brand-first-40/README.md) |
| [Cue Desk](https://susuky.github.io/productive-ui/apps/cue-desk/) | 執行演出、修正流程表，交接完整工作。 | [402 完整候選與前後對比](docs/reviews/v08/actual-refinement-402/README.md) |
| [履修所 Shoe Bench](https://susuky.github.io/productive-ui/apps/shoe-bench/) | 接收原始照片、記錄付款，完成修鞋與取件。 | [實際前後對比](docs/reviews/v08/cue-shoe-refinement-346/README.md) |

[操作全部十六個實際作品](https://susuky.github.io/productive-ui/work/) · [瀏覽前後對比](https://susuky.github.io/productive-ui/cases/)

## 目前可重播的產品

**[Training Atlas](https://susuky.github.io/productive-ui/cases/training-atlas/)：**同一段 3/5 組未完成訓練保留下一組 Bench Press 40.5 kg × 8。修正手機草稿選單被固定練習標題遮擋的實際問題；390 與 320 px 的原生點擊都命中選單按鈕，118 個完整控制值與 2,264 字元原稿逐值相同。 [來源與完整工作](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/atlas-layer-500/REPORT.md)。

**[Kanso](https://susuky.github.io/productive-ui/cases/kanso/)：**保留同一篇完整 1,594 字元原稿與全部 38 篇筆記的原有順序；修正桌面窄列表的 metadata 碰線，完整捲動時從 35 列降至 0，最小間距由 −3.80px 增至 9.20px。 [來源與完整工作](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/kanso-list-497/REPORT.md)。

| Kanso · writing | Kanso · collection |
| --- | --- |
| [![Kanso writing; source kanso-list-497](docs/cases/products/kanso/v08/iteration-497/after-initial-writing-1440.png)](https://susuky.github.io/productive-ui/cases/kanso/) | [![Kanso collection; source kanso-list-497](docs/cases/products/kanso/v08/iteration-497/after-overview-1440.png)](https://susuky.github.io/productive-ui/cases/kanso/) |

### 較早的完整改進

**[Training Atlas 428](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/actual-refinement-428/REPORT.md)：**同一個桌面畫面可完整看到四個動作，搜尋欄由 **32.3px 增至 911.6px**，手機的符合紀錄更靠近操作區。完整 **383 筆紀錄、七份原始附件與十二份草稿**保留，並已實際匯入空白接收端繼續使用。[前後量測](docs/reviews/v08/actual-refinement-428/REPORT.md) · [完整候選與啟動方式](docs/reviews/v08/actual-refinement-428/REVIEWER-START.md)。

**[Kanso 443](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/ordinary-refinement-443/RESULT.md)：**九組原生前後對照在 1440、390 與 320px 使用同一份完整 38 篇筆記工作區。精簡標題與原生區塊控制把閱讀、編輯與返回接在一起。作者的最終接收端為 **39 篇筆記、149 個版本**；最早 **36 篇原始筆記、144 份原始版本與 26 份原始媒體**完整保留。[來源與完整工作](docs/reviews/v08/ordinary-refinement-443/RESULT.md) · [458 獨立評審：8.7/10、日常使用 Yes](docs/reviews/v08/actual-cold-458/PRODUCT.md)。

**[Kanso 427](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/actual-refinement-427/RESULT.md)：**把筆記列表、閱讀、編輯、儲存與返回接成完整日常流程。390×400 的歷史閱讀區由 **125.8px 增至 239.8px**；手機列表由四筆完整內容增至五筆。原生復原／重做、歷史、文件搜尋與原閱讀位置都有實際操作。接收端的完整工作包含 **43 篇筆記、165 個版本、25 份附件與原本未完成的草稿**。[完整來源、build 與工作](docs/reviews/v08/actual-refinement-427/REVIEWER-START.md)。

**Cue Desk 423：**桌面可完整看到十個演出名稱，從 cue 返回時會回到原本的列表位置。原生修正、儲存、交接與接續保留 **10 場演出、34 項 cue、139 筆歷史與三份原始草稿**。[改動與原始嘗試](docs/reviews/v08/actual-refinement-423/AUTHOR-REPORT.md)。

**Kanso 419，一句普通需求：**獨立 builder 使用固定 Skill 416，實際比較兩個構圖，產出 Index 閱讀與編輯體驗。[426 獨立評審](docs/reviews/v08/kanso-novice-cold-426/PRODUCT.md)給出 **8.4/10**、願意日常使用，世界級判斷為 No。後續 427 修正了該輪指出的列表密度、空白狀態與儲存回饋。[原始任務與完整產出](docs/reviews/v08/novice-builder-419/REVIEWER-START.md)。

[較早完整產品與原始結果](docs/reviews/v08/README.md)。

## 獨立審查

Reviewer 先封存自己的標準與第一眼印象，操作完整工作，再評估 Skill 與來源。原始分數與失敗紀錄都保留在實際受測版本上。

| 實際受測產品 | 原始分數 | 日常使用 | 世界級判斷 |
| --- | ---: | --- | --- |
| [Kanso 497 · review 498 · three images](docs/reviews/v08/final-skill-cold-498/KANSO-497-FIRST-VISUAL.md) | Image-only: visual 8; try 8; daily intent 8; world-class dimension 7 | Image-only intent 8 | No |
| [Kanso 490 · review 493](docs/reviews/v08/daily-products-cold-493/KANSO-AFTER-USE.md) | Visual 7.7; try 8.0; daily 7.9; world-class dimension 7.5 | Yes | No |
| [Atlas 492 · review 493](docs/reviews/v08/daily-products-cold-493/ATLAS-AFTER-USE.md) | Visual 8.0; try 8.2; daily 8.2; world-class dimension 7.8 | Yes | No |
| [Kanso 485 · review 487](docs/reviews/v08/final-native-cold-487/KANSO-PRODUCT.md) | Visual 8.4; workflow 8.6; daily 8.6; world-class dimension 8.1 | Yes | Not yet |
| [Atlas 488 · review 487](docs/reviews/v08/final-native-cold-487/ATLAS-PRODUCT.md) | Visual 8.1; workflow 8.5; daily 8.4; world-class dimension 8.0 | Yes | Not yet |
| [Atlas 480 · review 483](docs/reviews/v08/atlas-cold-483/PRODUCT.md) | Craft 8.3; try 8.5; repeated use 8.1 | Repeated-use inclination 8.1 | No |
| [Kanso 480 · review 482](docs/reviews/v08/kanso-cold-482/PRODUCT.md) | 8.6/10 | Yes | No |
| [Atlas 473 · review 478](docs/reviews/v08/atlas-cold-478/PRODUCT.md) | 8.0/10 | Yes | No |
| [Atlas 467 · review 471](docs/reviews/v08/actual-cold-471/PRODUCT.md) | 8.2/10 | Yes | No |
| [Kanso 466 · review 470](docs/reviews/v08/actual-cold-470/PRODUCT.md) | 8.2/10 | Yes | No |
| [Atlas 463 B · review 465](docs/reviews/v08/actual-cold-465/PRODUCT.md) | 8.8/10 | Yes | No |
| [Kanso 461 · review 464](docs/reviews/v08/actual-cold-464/PRODUCT.md) | 8.2/10 | Yes | No |
| [Atlas 457 A · review 460](docs/reviews/v08/actual-cold-460/PRODUCT.md) | 7.8/10 | Yes | No |
| [Kanso 443 · review 458](docs/reviews/v08/actual-cold-458/PRODUCT.md) | 8.7/10 | Yes | No |
| [Atlas 447 · review 455](docs/reviews/v08/actual-cold-455/PRODUCT-RESULT.md) | 7.7/10 | Yes | No |
| [Kanso 433 · review 439](docs/reviews/v08/ordinary-cold-439/PRODUCT.md) | 8.04/10 | 正常比例筆電 Yes | No |
| [Atlas 437 · review 441](docs/reviews/v08/atlas-cold-441/PRODUCT.md) | 8.30/10 | 核心訓練流程 Yes | No |
| [Kanso 438 · review 442](docs/reviews/v08/kanso-cold-442/PRODUCT.md) | 85.62/100 | Yes | No |
| [Atlas 428 · review 430](docs/reviews/v08/atlas-cold-430/PRODUCT.md) | 8.87/10 | Yes | No |
| [Kanso 427 · review 431](docs/reviews/v08/kanso-cold-431/PRODUCT.md) | 89.7/100 | Yes | Not yet |
| [Kanso 419 · review 426](docs/reviews/v08/kanso-novice-cold-426/PRODUCT.md) | 8.4/10 | Yes | No |
| [Atlas 414 · review 422](docs/reviews/v08/atlas-cold-422/PRODUCT-VERDICT.md) | 85/100 | Yes | No |
| [Atlas 408 · review 412](docs/reviews/v08/atlas-cold-412/03-product-verdict-sealed.md) | 88.5/100 | Yes | No |
| [Kanso 415 · review 420](docs/reviews/v08/kanso-cold-420/PRODUCT-VERDICT.md) | 8.715/10 | Yes | No |
| [Cue 411 · review 418](docs/reviews/v08/cue-cold-418/PRODUCT-VERDICT.md) | 8.73/10 | Yes | No |

[466 第一眼](docs/reviews/v08/actual-cold-470/FIRST-GLANCE.md) 與 [467 第一眼](docs/reviews/v08/actual-cold-471/FIRST-GLANCE.md) 均維持 **8.0/10**，實際產品判斷均為 **8.2/10**。較早 [463 方向評比](docs/reviews/v08/actual-cold-465/FIRST-RESPONSE.md) 維持 **A 8.0 / B 8.4**，之後實際操作 B 為 **8.8/10**。[461 原始第一眼 8.0、產品 8.2](docs/reviews/v08/actual-cold-464/PRODUCT.md) 也維持原值；[工具列時序補充](docs/reviews/v08/actual-cold-464/TOOLBAR-TIMING-ADDENDUM.md) 保留原先立即截圖，並記錄該次評審未量測等待 400 ms 後的狀態。

後續來源判斷保留各自的套件範圍。[470](docs/reviews/v08/actual-cold-470/SKILL-COMPARISON.md) 與 [471](docs/reviews/v08/actual-cold-471/SKILL-DECISION.md) 對固定 **468** 選擇安裝與主力使用；完整九個現行專案範圍的唯一常駐與一次移除九套註冊皆為 **No**。具體缺口包含 Chrome Extensions、選定的 Jakub 工作台與自主工作方法，以及 Apple 的歷史設計與在地文案材料。對 exact **453**，[464](docs/reviews/v08/actual-cold-464/SKILL-DECISION.md) 保留 Jakub upskill；[465](docs/reviews/v08/actual-cold-465/SKILL-AND-CONTRACTS.md) 選擇唯一常駐設計指令，並保留持續維護的引擎、服務與素材。

[469 獨立工作流程學習任務](docs/reviews/v08/learning-cold-469/RESULT.md) 實際操作固定 **468**。恢復指令由 **4 → 2**、額外觀察由 **2 → 0**、受測片段由 **7 → 5 個指令**；兩個原始失敗在前後都重現（**2 → 2**），改善的是恢復工作量。有效續作與相鄰任務也通過；原始 replay 與[採用判斷](docs/reviews/v08/learning-cold-469/SKILL-EVALUATION.md) 維持 468 來源關聯。

[457 A/B 首次視覺判斷](docs/reviews/v08/actual-cold-460/FIRST-RESPONSE.md)維持 **A 7.6 / B 7.3**；後續 **7.8/10** 產品判斷屬於實際操作的 A v5 來源。第一次快速數值編輯失敗與完整原生續作保留在[原始報告](docs/reviews/v08/actual-cold-460/PRODUCT.md)。後續 [460 來源審查](docs/reviews/v08/actual-cold-460/SOURCE.md)對 exact Skill 453 選擇安裝、主力與唯一常駐設計指令，移除九套重疊常駐套件，保留持續維護的引擎。

較早的 [Skill 429 完整套件](docs/reviews/v08/skill-refinement-429/PUBLIC-PACKAGE.md) 保留原有驗證表，並把視覺比較前移到最弱的日常環節。[實際工具驗證](docs/reviews/v08/skill-refinement-429/VALIDATION.md)保留成功結果、仍存在的發現與第一次失敗。

[459 獨立審查](docs/reviews/v08/source-cold-459/REVIEW.md)對 exact 453 的首次來源評分為 **9.07/10**：安裝 Yes、主力 Yes、唯一常駐設計工程 Skill Yes，九套重疊指令套件均選擇移除；持續維護的引擎、服務、資料與製作參考保留為明確專案依賴。Reviewer 接著從普通印刷工作室需求實際製作、修正、匯出並編輯完整離線交付物，再更換資料完成下一個工作。[實際操作判斷](docs/reviews/v08/source-cold-459/RUNTIME-DECISION.json)接受專業交付與自主續作，已觀察作品的世界級判斷為 No；首次來源分數維持原值。

[439 來源審查](docs/reviews/v08/ordinary-cold-439/SKILL-REVIEW.md)評估固定 429，為 **8.77/10**（原始加權 8.765）：安裝 Yes、主力 Yes、唯一常駐 No；保留 Modern Web Guidance 與選定的 Jakub 審查工具。[450 來源審查](docs/reviews/v08/source-cold-450/REVIEW.md)評估完整 60 檔候選 445，為 **85/100**：主力 Yes、全部九套替換 No，九項決策為三項 Yes、兩項 No、四項 Conditional；依據為原始碼閱讀。[各版本完整評審對照](docs/reviews/v08/release-checks/current-refinements-456/README.md)。

[430 獨立來源審查](docs/reviews/v08/atlas-cold-430/SOURCE.md)給 exact 429 **8.8/10**：安裝 Yes、主力 Yes，並願意在日常產品設計範圍內**移除另外九套常駐 Skill，只保留 Productive UI**。需要時經既有路徑使用上游工具與資料。Reviewer 支持普通使用者從需求開始，以及自主繼續改善；其先行封存的 Atlas 產品判斷維持 8.87/10、世界級 No。

較早的固定 [Skill 416 完整套件](docs/reviews/v08/skill-refinement-416/PUBLIC-PACKAGE.md) 提前進行視覺構圖取捨，三份主要流程文字減少 **33.1%**。[418 獨立來源審查](docs/reviews/v08/cue-cold-418/SKILL-ADOPTION-VERDICT.md) 為 **8.70/10：安裝 Yes、主力 Yes、全面取代九套 No**。416 的普通需求產出 419 保留自己的完整來源與評估記錄。

[完整審查索引](docs/reviews/v08/README.md) · [比較方式](https://susuky.github.io/productive-ui/compare/) · [較早發布與原始分數](https://github.com/susuky/productive-ui/blob/6f944d746259e372a84dd3e524f0833070272821/README.zh-TW.md)。


## 使用既有來源

可以從正在使用的 app、截圖、既有品牌素材或原生圖解開始。套件包含[實際介面選取](docs/studies/live-selection/README.md)、[可編輯圖解工作流程](docs/studies/source-import/README.md)、[渲染後的無障礙量測](skills/productive-ui/references/measure.md)與 [Apple 平台入口](skills/productive-ui/references/apple-guidance.md)。

## 搜尋與 AI 可發現性

公開網站具備可直接閱讀的初始 HTML、canonical 與社群 metadata、結構化資料、sitemap，以及可追溯的原始證據。[公開觀察](docs/discoverability/README.md)。

獨立公開的 [AI Discoverability repo](https://github.com/susuky/ai-discoverability) 處理 SEO、GEO 與 LLMO；[產品案例發布實測](https://github.com/susuky/ai-discoverability/tree/main/examples/productive-ui/product-studies-436)保留六個相同網址的完整前後回應；三個正式入口各一頁的檢查均無 finding，並已確認專案 sitemap 成員資格。Google 最新留存回應為 **HTTP 429**；此前完成的觀察包含八筆 organic 結果，均未出現 owned 網站或 repo。[較早完整 app 發布案例](https://github.com/susuky/ai-discoverability/tree/main/examples/productive-ui/promotion-362) 仍保留原始路由記錄。

## 參與改進

帶來具體任務、目前產品與觀察到的改善。讓前後條件可比較，保留原始結果。

[MIT](LICENSE) · 由 [susuky](https://github.com/susuky) 建立
