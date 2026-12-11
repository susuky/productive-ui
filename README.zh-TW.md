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

[![Training Atlas — active Today; source atlas-journal-522](docs/cases/products/training-atlas/v08/iteration-522/after-today-1440.png)](https://susuky.github.io/productive-ui/cases/training-atlas/)

安裝分支包含正式 Skill 與授權；實際作品、原始審查與[發布驗證](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/release-checks/review-502-followup/README.md)保存在此 repo。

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

<details>
<summary>正式 Skill 與實際驗證</summary>

<!-- selected-source-496 -->
目前 [Skill 496 完整套件](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/skill-replay-496/REPORT.md)為 **68 檔、799,148 B**。[獨立來源審查 498](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/final-skill-cold-498/REVIEW.md)選擇安裝、主力、唯一常駐入口及移除九套重疊指令，保留官方引擎、服務與授權素材。審查完整閱讀 44／68 檔，包含全部 35 份 reference 與八份實作；[精確閱讀範圍](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/final-skill-cold-498/READ-SCOPE.json)及[最初 sole／remove-nine 的 No](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/final-skill-cold-498/FIRST-RESPONSE.md)完整保留。相較 494 只改一份 capture helper，其餘 67 檔完全相同。[實際離線回放](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/skill-replay-496/ACTUAL-REPLAY.json)保留 390 × 568 viewport 與來源捲動位置，幾何差異由 11 降至 0，在原有 0.001 CSS px 判準下驗證 offline 為 true；[較早的 491 判斷](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/skill-cold-491/REVIEW.md)仍屬於 frozen 489。

實際工作保留各自來源：[469 的工作流程學習](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/learning-cold-469/RESULT.md)屬於 468；[477 的專業任務](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/specialties-cold-477/AUTHORING-REPORT.md)屬於 476；[完整官方 launcher 與 4.13.1 引擎操作](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/skill-toolkit-481/REPORT.md)屬於 481；[backdrop 與動態觀察](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/skill-observations-486/REPORT.md)屬於 486；[當前官方 Stitch 欄位修正](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/skill-stitch-contract-489/REPORT.md)屬於 489。兩份 486 來源判斷都保留：[482 選擇唯一常駐入口](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/kanso-cold-482/SKILL.md)，[483 因欄位名稱問題保留 Stitch 入口](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/atlas-cold-483/SKILL.md)。

較早的 [Skill 453 公開完整套件](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/skill-refinement-453/PUBLIC-PACKAGE.md) 為 **60 檔、743,908 B**。Agent 依實際任務決定構圖、互動與原生工作流程；[執行紀錄](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/skill-refinement-453/RESULT.md)包含設計素材生成、持續維護的即時調整工具、完整下載、動態圖解操作與使用真實照片的製作案例。

</details>

## 從普通需求到實際可用的產品

| 產品 | 直接操作 | 查看設計過程 |
| --- | --- | --- |
| [留白 Frame Studio](https://susuky.github.io/productive-ui/studies/frame-studio/) | 放入作品、選擇材料，做出完整裱框報價。 | [普通需求](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/novice-builder-201/README.md) · [後續改進](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/interface-refinement-319/README.md) |
| [慢日 MANRI](https://susuky.github.io/productive-ui/studies/plain-brief-photography/) | 送出原始參考影像，接續攝影詢問與跟進。 | [兩個視覺方向](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/brand-first-40/README.md) |
| [Cue Desk](https://susuky.github.io/productive-ui/apps/cue-desk/) | 執行演出、修正流程表，交接完整工作。 | [402 完整候選與前後對比](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/actual-refinement-402/README.md) |
| [履修所 Shoe Bench](https://susuky.github.io/productive-ui/apps/shoe-bench/) | 接收原始照片、記錄付款，完成修鞋與取件。 | [實際前後對比](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/cue-shoe-refinement-346/README.md) |

[操作全部十六個實際作品](https://susuky.github.io/productive-ui/work/) · [瀏覽前後對比](https://susuky.github.io/productive-ui/cases/)

## 目前可重播的產品

**[Training Atlas](https://susuky.github.io/productive-ui/cases/training-atlas/)：**Training Atlas 522 在日誌原有數值旁補齊每手重量語義，以「16 kg/hand × 10」保留完整重量、次數與 RPE。320 px 五組完整值仍留在首屏可讀區，卡片維持 422.14 px；409 筆紀錄、33 個控制值、7 份媒體與 11 份草稿逐值保留。首頁使用同一最終來源的新鮮 Today 桌面與手機原生畫面。 [來源與完整工作](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/atlas-journal-522/REPORT.md)。

**[Kanso](https://susuky.github.io/productive-ui/cases/kanso/)：**1024px 總覽的原始長標題不再讓分隔符獨占一行：前綴欄由 128px 調整為 144px，首列由 109.625px 降至 88.640625px，14／20px 字級保留。搜尋日期跟隨目前介面語言，繁中與英文原生路徑均實測；相同 5 筆結果、完整 38 篇筆記、148 份版本、26 份媒體及原始暫存草稿均保留。 [來源與完整工作](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/kanso-wrap-512/REPORT.md)。

| Kanso · writing | Kanso · collection |
| --- | --- |
| [![Kanso writing; source kanso-wrap-512](docs/cases/products/kanso/v08/iteration-512/after-writing-1440.png)](https://susuky.github.io/productive-ui/cases/kanso/) | [![Kanso collection; source kanso-wrap-512](docs/cases/products/kanso/v08/iteration-512/after-overview-1440.png)](https://susuky.github.io/productive-ui/cases/kanso/) |

<details>
<summary>較早的完整產品改進</summary>

[獨立實際使用審查 505](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/final-daily-cold-505/REPORT.md)：Atlas 503：桌面／手機第一眼 8.4、願試 8.7、日用 8.8；Kanso 504：桌面第一眼 8.3、手機 8.2、願試 8.5、日用 8.6，兩者世界級判定均為 No。Skill 496 作主要流程、唯一常駐 UI/UX 流程、移除九套常駐替代 Skills 均為 Yes；允許自主多輪迭代、讓無設計背景者做出世界級成果的本次驗收為 No。審查包含官方來源選讀與兩產品原生操作，新自主生成回合與同條件競品生成數均為零。

[獨立綜合審查 521](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/final-acceptance-cold-521/REPORT.md)：獨立審查 521 先操作 Atlas 520 與 Kanso 512，再閱讀正式 Skill 496 與九個官方替代來源。主要工作流程、唯一常駐 UI/UX Skill、移除九套常駐指令皆為 Yes，官方工具、服務與選中的專項配方按需保留。對非設計背景使用者經多輪自主迭代完成世界級資料型網頁產品，也以能力／採用評估回答 Yes。Atlas 520 日用 8.9／Yes、完成品 8.7／No，原因是 Journal 缺少每手單位；Kanso 512 日用 9.3／Yes、完成品 9.1／Yes，實質問題為零。本輪實際完成兩個原生產品旅程與匯出；新 AFK／新手生成、同條件競品 build、無 Skill 對照及人類偏好試驗均為零，所有原始 viewport 分數保持不變。

[獨立 Atlas 審查 507 — atlas-entry-506](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/atlas-final-cold-507/REPORT.md)：無上下文獨立實測 507 審查 Atlas 506：桌面／手機第一眼 8.5、最終願試 9、日用 9、世界級完成度 9，這段原生流程的世界級判定為 Yes。剩餘兩組記錄、完成狀態與原始日期通過手機 reload、重新開啟及新桌面 context，320px 無橫向溢出。完成後返回 Today 仍保留 Recent 篩選是一項低嚴重度待辦。此輪評估凍結產品，未執行或評分 Skill 自主生成或同條件競品生成。

[獨立 Kanso 審查 509 — kanso-collection-508](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/kanso-final-cold-509/REPORT.md)：無上下文獨立審查 509 實測 Kanso 508：桌面第一眼 8.0、手機 8.5、願試 8.5、日用 8.5、世界級完成度 8.0；願試與日用為 Yes，世界級為 No。兩項 minor 為 1024×768 前綴分隔符獨占一行，以及繁中介面搜尋日期出現英文月份／AM-PM。38 篇原始 identity、完整標題、順序與 position 保留；37 筆完全不變，1 筆明確追加 reviewer 區塊並保留原始 20 個區塊。reload 與原生匯出保留原草稿、25 份附件內容及原 148 份版本，新增 1 份版本對應實際編輯。此輪操作凍結產品，未執行 Skill 自主生成或同條件競品生成。

[獨立 Atlas 審查 511 — atlas-completion-510](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/final-product-cold-511/REPORT.md)：凍結 Atlas 510：第一眼 8.1、試用意願 8.5、日用 8.3、世界級 8.0／No。原始桌機第一眼／試用 8.2／8.6、手機 8.0／8.5 保留。Reviewer 實際記錄兩組、Finish、回 Today、重新載入並重開；409 個原紀錄身分、原日期、三組既有完整資料與七份媒體保留，實際新值 44×9、18×11 保存。三項發現是完成後 Today 留白、窄版重複欄標與歷史文字，以及記錄時的結束訓練入口。

[獨立 Atlas 審查 515 — atlas-daily-514](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/atlas-final-cold-515/REPORT.md)：凍結 Atlas 514：桌面／手機第一眼 8.5／8.0，試用意願 9.0／8.5；日用 8.5／Yes，世界級完成度 8.0／No。原生流程及匯出保留 409 個原始身分、明列新帳戶擁有者映射後的 406 筆未修改完整資料、原有三組完成紀錄、七份媒體及十一份草稿。剩餘觀察是下一個 active workout 的日期、返回原先 Today，以及完成表格的可見每手重量單位。

[獨立 Atlas 審查 517 — atlas-context-516](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/atlas-native-cold-517/REPORT.md)：凍結 Atlas 516：桌面／手機第一眼 8.2／7.8，試用意願 8.4／8.1；日用 8.6／Yes，世界級完成度 8.0／No。完整手機流程及原生匯出保留 409 個身分、明列新帳戶擁有者映射後的 406 筆未修改完整資料、原有三組完成紀錄、七份完整媒體及十一份草稿。剩餘觀察是跨畫面的預估 1RM 定義、平板紀錄查找效率與 Today 備註的視覺比重。

[獨立 Atlas 審查 519 — atlas-meaning-518](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/atlas-product-cold-519/REPORT.md)：凍結 Atlas 518：桌面／手機第一眼 8.5／8.8，試用意願 9.0／9.2；日用 9.1／Yes，世界級完成度 9.0／Yes，沒有實質產品問題。審查者自行記錄 43.5×7／RPE8.5 與每手 19×9／RPE7.5，完成、返回、重載、重開並原生匯出。409 個身分、406 筆未修改完整紀錄、三組原有完成紀錄、七份完整媒體及 metadata、十一份有序草稿，在精確擁有者映射後保留。

[獨立實際使用審查 502](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/final-daily-cold-502/REPORT.md)評估修正前的 Atlas 500 與 Kanso 497。Atlas：第一眼 8.6、試用意願 8.4、日用 7.6、世界級 7.8／No；Kanso：8.8、8.8、8.5、8.4／No。原始分數與原生操作證據完整保留。

### 較早的完整改進

**[Training Atlas 428](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/actual-refinement-428/REPORT.md)：**同一個桌面畫面可完整看到四個動作，搜尋欄由 **32.3px 增至 911.6px**，手機的符合紀錄更靠近操作區。完整 **383 筆紀錄、七份原始附件與十二份草稿**保留，並已實際匯入空白接收端繼續使用。[前後量測](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/actual-refinement-428/REPORT.md) · [完整候選與啟動方式](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/actual-refinement-428/REVIEWER-START.md)。

**[Kanso 443](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/ordinary-refinement-443/RESULT.md)：**九組原生前後對照在 1440、390 與 320px 使用同一份完整 38 篇筆記工作區。精簡標題與原生區塊控制把閱讀、編輯與返回接在一起。作者的最終接收端為 **39 篇筆記、149 個版本**；最早 **36 篇原始筆記、144 份原始版本與 26 份原始媒體**完整保留。[來源與完整工作](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/ordinary-refinement-443/RESULT.md) · [458 獨立評審：8.7/10、日常使用 Yes](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/actual-cold-458/PRODUCT.md)。

**[Kanso 427](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/actual-refinement-427/RESULT.md)：**把筆記列表、閱讀、編輯、儲存與返回接成完整日常流程。390×400 的歷史閱讀區由 **125.8px 增至 239.8px**；手機列表由四筆完整內容增至五筆。原生復原／重做、歷史、文件搜尋與原閱讀位置都有實際操作。接收端的完整工作包含 **43 篇筆記、165 個版本、25 份附件與原本未完成的草稿**。[完整來源、build 與工作](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/actual-refinement-427/REVIEWER-START.md)。

**Cue Desk 423：**桌面可完整看到十個演出名稱，從 cue 返回時會回到原本的列表位置。原生修正、儲存、交接與接續保留 **10 場演出、34 項 cue、139 筆歷史與三份原始草稿**。[改動與原始嘗試](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/actual-refinement-423/AUTHOR-REPORT.md)。

**Kanso 419，一句普通需求：**獨立 builder 使用固定 Skill 416，實際比較兩個構圖，產出 Index 閱讀與編輯體驗。[426 獨立評審](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/kanso-novice-cold-426/PRODUCT.md)給出 **8.4/10**、願意日常使用，世界級判斷為 No。後續 427 修正了該輪指出的列表密度、空白狀態與儲存回饋。[原始任務與完整產出](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/novice-builder-419/REVIEWER-START.md)。

[較早完整產品與原始結果](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/README.md)。

</details>

## 獨立審查

[獨立 Atlas 審查 523 — atlas-journal-522](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/atlas-final-cold-523/REPORT.md)：獨立原生審查 523 先操作凍結 Atlas 522，再閱讀 Skill 與替代來源。桌面第一眼／試用意願為 8.8／9.0，手機為 8.6／9.0；日常使用 9.2／Yes，受測訓練、歷史與備份流程的世界級完成品 9.0／Yes，沒有觀察到實質產品缺陷。兩組實際輸入、Finish、正常重載、原紀錄五組保存值與一次原生匯出皆成功，每手單位保持明確。所有原始身分、未操作完整紀錄、媒體與有順序的草稿均在實際 recipient 映射後保留。

[獨立 Kanso 審查 521 — kanso-wrap-512](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/final-acceptance-cold-521/REPORT.md)：獨立原生審查 521 操作凍結 Kanso 512。主流程前的桌面第一眼／試用意願為 9.0／9.2，手機為 9.1／9.3；日常使用 9.3／Yes，世界級完成品 9.1／Yes，沒有實質產品問題。原生搜尋、一次實際編輯、自動儲存、重載、關頁再開、鍵盤焦點／捲動返回與完整匯出皆成功，原始筆記、版本、附件與 capture draft 完整保留。

[獨立實際使用審查 523](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/atlas-final-cold-523/REPORT.md)：全新審查 523 先操作凍結 Atlas 522，再閱讀正式 Skill 496 與九個官方替代來源。Atlas 日用 9.2／Yes，受測訓練、歷史與備份流程的完成品 9.0／Yes，沒有觀察到實質產品缺陷。主要工作流程、唯一常駐 Skill、移除九套常駐指令並保留按需官方能力，以及非設計背景使用者經自主多輪迭代做到世界級，四項皆為 Yes；Skill 工作流程適用性為 9.1／10。這些是能力與採用判斷。本輪實際執行一次 Atlas 原生旅程與匯出；Kanso runtime、新 AFK／新手生成、同條件競品 build、無 Skill 對照及人類偏好試驗皆為零。原始 viewport 分數保持不變。

Reviewer 先封存自己的標準與第一眼印象，操作完整工作，再評估 Skill 與來源。原始分數與失敗紀錄都保留在實際受測版本上。

<details>
<summary>歷次獨立審查與原始結果</summary>

| 實際受測產品 | 原始分數 | 日常使用 | 世界級判斷 |
| --- | ---: | --- | --- |
| [Kanso 497 · review 498 · three images](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/final-skill-cold-498/KANSO-497-FIRST-VISUAL.md) | Image-only: visual 8; try 8; daily intent 8; world-class dimension 7 | Image-only intent 8 | No |
| [Kanso 490 · review 493](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/daily-products-cold-493/KANSO-AFTER-USE.md) | Visual 7.7; try 8.0; daily 7.9; world-class dimension 7.5 | Yes | No |
| [Atlas 492 · review 493](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/daily-products-cold-493/ATLAS-AFTER-USE.md) | Visual 8.0; try 8.2; daily 8.2; world-class dimension 7.8 | Yes | No |
| [Kanso 485 · review 487](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/final-native-cold-487/KANSO-PRODUCT.md) | Visual 8.4; workflow 8.6; daily 8.6; world-class dimension 8.1 | Yes | Not yet |
| [Atlas 488 · review 487](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/final-native-cold-487/ATLAS-PRODUCT.md) | Visual 8.1; workflow 8.5; daily 8.4; world-class dimension 8.0 | Yes | Not yet |
| [Atlas 480 · review 483](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/atlas-cold-483/PRODUCT.md) | Craft 8.3; try 8.5; repeated use 8.1 | Repeated-use inclination 8.1 | No |
| [Kanso 480 · review 482](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/kanso-cold-482/PRODUCT.md) | 8.6/10 | Yes | No |
| [Atlas 473 · review 478](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/atlas-cold-478/PRODUCT.md) | 8.0/10 | Yes | No |
| [Atlas 467 · review 471](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/actual-cold-471/PRODUCT.md) | 8.2/10 | Yes | No |
| [Kanso 466 · review 470](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/actual-cold-470/PRODUCT.md) | 8.2/10 | Yes | No |
| [Atlas 463 B · review 465](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/actual-cold-465/PRODUCT.md) | 8.8/10 | Yes | No |
| [Kanso 461 · review 464](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/actual-cold-464/PRODUCT.md) | 8.2/10 | Yes | No |
| [Atlas 457 A · review 460](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/actual-cold-460/PRODUCT.md) | 7.8/10 | Yes | No |
| [Kanso 443 · review 458](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/actual-cold-458/PRODUCT.md) | 8.7/10 | Yes | No |
| [Atlas 447 · review 455](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/actual-cold-455/PRODUCT-RESULT.md) | 7.7/10 | Yes | No |
| [Kanso 433 · review 439](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/ordinary-cold-439/PRODUCT.md) | 8.04/10 | 正常比例筆電 Yes | No |
| [Atlas 437 · review 441](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/atlas-cold-441/PRODUCT.md) | 8.30/10 | 核心訓練流程 Yes | No |
| [Kanso 438 · review 442](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/kanso-cold-442/PRODUCT.md) | 85.62/100 | Yes | No |
| [Atlas 428 · review 430](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/atlas-cold-430/PRODUCT.md) | 8.87/10 | Yes | No |
| [Kanso 427 · review 431](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/kanso-cold-431/PRODUCT.md) | 89.7/100 | Yes | Not yet |
| [Kanso 419 · review 426](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/kanso-novice-cold-426/PRODUCT.md) | 8.4/10 | Yes | No |
| [Atlas 414 · review 422](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/atlas-cold-422/PRODUCT-VERDICT.md) | 85/100 | Yes | No |
| [Atlas 408 · review 412](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/atlas-cold-412/03-product-verdict-sealed.md) | 88.5/100 | Yes | No |
| [Kanso 415 · review 420](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/kanso-cold-420/PRODUCT-VERDICT.md) | 8.715/10 | Yes | No |
| [Cue 411 · review 418](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/cue-cold-418/PRODUCT-VERDICT.md) | 8.73/10 | Yes | No |

[466 第一眼](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/actual-cold-470/FIRST-GLANCE.md) 與 [467 第一眼](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/actual-cold-471/FIRST-GLANCE.md) 均維持 **8.0/10**，實際產品判斷均為 **8.2/10**。較早 [463 方向評比](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/actual-cold-465/FIRST-RESPONSE.md) 維持 **A 8.0 / B 8.4**，之後實際操作 B 為 **8.8/10**。[461 原始第一眼 8.0、產品 8.2](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/actual-cold-464/PRODUCT.md) 也維持原值；[工具列時序補充](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/actual-cold-464/TOOLBAR-TIMING-ADDENDUM.md) 保留原先立即截圖，並記錄該次評審未量測等待 400 ms 後的狀態。

後續來源判斷保留各自的套件範圍。[470](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/actual-cold-470/SKILL-COMPARISON.md) 與 [471](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/actual-cold-471/SKILL-DECISION.md) 對固定 **468** 選擇安裝與主力使用；完整九個現行專案範圍的唯一常駐與一次移除九套註冊皆為 **No**。具體缺口包含 Chrome Extensions、選定的 Jakub 工作台與自主工作方法，以及 Apple 的歷史設計與在地文案材料。對 exact **453**，[464](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/actual-cold-464/SKILL-DECISION.md) 保留 Jakub upskill；[465](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/actual-cold-465/SKILL-AND-CONTRACTS.md) 選擇唯一常駐設計指令，並保留持續維護的引擎、服務與素材。

[469 獨立工作流程學習任務](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/learning-cold-469/RESULT.md) 實際操作固定 **468**。恢復指令由 **4 → 2**、額外觀察由 **2 → 0**、受測片段由 **7 → 5 個指令**；兩個原始失敗在前後都重現（**2 → 2**），改善的是恢復工作量。有效續作與相鄰任務也通過；原始 replay 與[採用判斷](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/learning-cold-469/SKILL-EVALUATION.md) 維持 468 來源關聯。

[457 A/B 首次視覺判斷](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/actual-cold-460/FIRST-RESPONSE.md)維持 **A 7.6 / B 7.3**；後續 **7.8/10** 產品判斷屬於實際操作的 A v5 來源。第一次快速數值編輯失敗與完整原生續作保留在[原始報告](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/actual-cold-460/PRODUCT.md)。後續 [460 來源審查](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/actual-cold-460/SOURCE.md)對 exact Skill 453 選擇安裝、主力與唯一常駐設計指令，移除九套重疊常駐套件，保留持續維護的引擎。

較早的 [Skill 429 完整套件](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/skill-refinement-429/PUBLIC-PACKAGE.md) 保留原有驗證表，並把視覺比較前移到最弱的日常環節。[實際工具驗證](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/skill-refinement-429/VALIDATION.md)保留成功結果、仍存在的發現與第一次失敗。

[459 獨立審查](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/source-cold-459/REVIEW.md)對 exact 453 的首次來源評分為 **9.07/10**：安裝 Yes、主力 Yes、唯一常駐設計工程 Skill Yes，九套重疊指令套件均選擇移除；持續維護的引擎、服務、資料與製作參考保留為明確專案依賴。Reviewer 接著從普通印刷工作室需求實際製作、修正、匯出並編輯完整離線交付物，再更換資料完成下一個工作。[實際操作判斷](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/source-cold-459/RUNTIME-DECISION.json)接受專業交付與自主續作，已觀察作品的世界級判斷為 No；首次來源分數維持原值。

[439 來源審查](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/ordinary-cold-439/SKILL-REVIEW.md)評估固定 429，為 **8.77/10**（原始加權 8.765）：安裝 Yes、主力 Yes、唯一常駐 No；保留 Modern Web Guidance 與選定的 Jakub 審查工具。[450 來源審查](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/source-cold-450/REVIEW.md)評估完整 60 檔候選 445，為 **85/100**：主力 Yes、全部九套替換 No，九項決策為三項 Yes、兩項 No、四項 Conditional；依據為原始碼閱讀。[各版本完整評審對照](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/release-checks/current-refinements-456/README.md)。

[430 獨立來源審查](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/atlas-cold-430/SOURCE.md)給 exact 429 **8.8/10**：安裝 Yes、主力 Yes，並願意在日常產品設計範圍內**移除另外九套常駐 Skill，只保留 Productive UI**。需要時經既有路徑使用上游工具與資料。Reviewer 支持普通使用者從需求開始，以及自主繼續改善；其先行封存的 Atlas 產品判斷維持 8.87/10、世界級 No。

較早的固定 [Skill 416 完整套件](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/skill-refinement-416/PUBLIC-PACKAGE.md) 提前進行視覺構圖取捨，三份主要流程文字減少 **33.1%**。[418 獨立來源審查](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/cue-cold-418/SKILL-ADOPTION-VERDICT.md) 為 **8.70/10：安裝 Yes、主力 Yes、全面取代九套 No**。416 的普通需求產出 419 保留自己的完整來源與評估記錄。

[完整審查索引](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/README.md) · [比較方式](https://susuky.github.io/productive-ui/compare/) · [較早發布與原始分數](https://github.com/susuky/productive-ui/blob/6f944d746259e372a84dd3e524f0833070272821/README.zh-TW.md)。

</details>


## 使用既有來源

可以從正在使用的 app、截圖、既有品牌素材或原生圖解開始。套件包含[實際介面選取](docs/studies/live-selection/README.md)、[可編輯圖解工作流程](docs/studies/source-import/README.md)、[渲染後的無障礙量測](skills/productive-ui/references/measure.md)與 [Apple 平台入口](skills/productive-ui/references/apple-guidance.md)。

## 搜尋與 AI 可發現性

公開網站具備可直接閱讀的初始 HTML、canonical 與社群 metadata、結構化資料、sitemap，以及可追溯的原始證據。[公開觀察](docs/discoverability/README.md)。

獨立公開的 [AI Discoverability repo](https://github.com/susuky/ai-discoverability) 處理 SEO、GEO 與 LLMO；[產品案例發布實測](https://github.com/susuky/ai-discoverability/tree/main/examples/productive-ui/product-studies-436)保留六個相同網址的完整前後回應；三個正式入口各一頁的檢查均無 finding，並已確認專案 sitemap 成員資格。Google 最新留存回應為 **HTTP 429**；此前完成的觀察包含八筆 organic 結果，均未出現 owned 網站或 repo。[較早完整 app 發布案例](https://github.com/susuky/ai-discoverability/tree/main/examples/productive-ui/promotion-362) 仍保留原始路由記錄。

## 參與改進

帶來具體任務、目前產品與觀察到的改善。讓前後條件可比較，保留原始結果。

[MIT](LICENSE) · 由 [susuky](https://github.com/susuky) 建立
